#include "QalaStage.h"
#include <fstream>
#include <cstdio>
#include <cstdlib>
using namespace Qala;
using Data=std::vector<uint8_t>;
static Data readFile(const std::string& path) {
    std::ifstream stream(path,std::ios::binary|std::ios::ate);
    if(!stream.good()) std::abort();
    Data d(static_cast<size_t>(stream.tellg()));
    stream.seekg(0);
    stream.read(reinterpret_cast<char*>(d.data()),std::streamsize(d.size()));
    if(!stream.good())std::abort();return d;
}
static Mesh load(const std::string& name,bool skin){
 auto d=readFile("../ue5dev/QalaQapisi/Content/Scene/"+name+".qgm");Mesh m;
 if(!m.load(d.data(),d.size()))std::abort();
 if(skin){
   auto a=readFile("../ue5dev/QalaQapisi/Content/Scene/"+name+".anim");
   if(!m.animate(a.data(),a.size()))std::abort();
 }
 return m;
}
int main(){
 Mesh horse=load("horse",true),rider=load("rider",true),enemy=load("enemy",true);
 Motion motion; Duel d; Input cmd;cmd.mount=true; Body where;
 for(int k=0;k<42;++k){
  auto prev=d.player; d.tick(cmd);cmd.mount=false; motion.advance(d,prev,1./60.);
 }
 if(!d.mounted)std::abort();
 motion.act(d,rider,horse,enemy,where);
 FILE* f=fopen("posed.bin","wb");
 auto write=[&](const Mesh& m,Body b,int kind){
    std::printf("role=%d x %.3f y %.3f yaw %.4f\n",kind,b.x,b.y,b.yaw);
    for(const auto& s:m.sections){
      if(s.tag==2 || (s.tag==3&&kind!=1)) continue;
      int hdr[]={s.material,int(s.vertices.size()),int(s.indices.size()),kind}; fwrite(hdr,16,1,f);
      float tr[]={float(b.x),float(b.y),float(b.z),float(b.yaw)};fwrite(tr,16,1,f);
      fwrite(s.vertices.data(),52,s.vertices.size(),f);
      fwrite(s.indices.data(),4,s.indices.size(),f);
    }
 };
 write(horse,d.horse,0);write(rider,where,1);write(enemy,d.enemy,2);write(load("yard",false),{},3); fclose(f);
}
