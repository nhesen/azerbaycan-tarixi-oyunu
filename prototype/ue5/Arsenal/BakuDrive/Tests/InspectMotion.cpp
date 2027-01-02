// Build from project root with g++ -O2 -std=c++20 Tests/InspectMotion.cpp.
// A single optional argument can point to a folder of cues for sound-only checks.
#include "../Source/QalaQapisi/QalaFoley.h"
#include "../Source/QalaQapisi/QalaMesh.h"
#include "../Source/QalaQapisi/QalaInspectView.h"
#include <algorithm>
#include <array>
#include <cstring>
#include <iostream>
#include <fstream>
#include <iterator>
#include <stdexcept>

static void require(bool ok,const std::string& reason){if(!ok)throw std::runtime_error(reason);}
static std::vector<uint8_t> bytes(const std::string& path)
{
    std::ifstream in(path,std::ios::binary);
    require(in.good(),path);
    return std::vector<uint8_t>(std::istreambuf_iterator<char>(in),{});
}
// Verify the single rigid transform used by the viewer against every
// animated joint, including both gloves and both copies of the magazine.
static float projected(const QalaInspect::Preview::Basis& b,int row,int col)
{
    if(col==0)return b.x[row];
    if(col==1)return b.y[row];
    int i=(row+1)%3,j=(row+2)%3;
    return b.x[i]*b.y[j]-b.x[j]*b.y[i];
}
struct Rig
{
    std::array<bool,64> weighted{};
    std::array<bool,64> glove{};
    int palette=0,blended=0,maxInfluences=0;
};
// Mesh::animate has already validated the packet. Check authoring expectations
// independently, including the number of samples in the articulated grip clip.
static Rig inspectRig(const Qala::Mesh& mesh,const std::vector<uint8_t>& anim,
                      const std::string& key,bool current)
{
    auto read=[&](size_t offset){
        require(offset+4<=anim.size(),"short animation");
        uint32_t value;
        std::memcpy(&value,anim.data()+offset,4);
        return value;
    };
    Rig rig;
    rig.palette=int(read(4));
    const auto count=read(8);
    require(current ? (rig.palette>11 && rig.palette<=64 && count==6)
                    : (rig.palette==11 && count==2),key+" palette or clip count");
    size_t offset=12;
    for(uint32_t i=0;i<count;++i){
        const auto frames=read(offset+36);
        const std::string name(reinterpret_cast<const char*>(anim.data()+offset));
        if(name=="grip" || name=="reload")require(frames==97,key+" "+name+" sample count");
        offset+=40+size_t(48)*rig.palette*frames;
    }
    require(offset==anim.size(),"animation size");
    for(const auto& section:mesh.sections){
        require(section.vertices.size()==section.bind.size(),key+" missing skin");
        for(const auto& point:section.bind){
            int total=0,used=0;
            for(int k=0;k<4;++k){
                const auto joint=point.joint[k];
                const int weight=point.weight[k];
                if(!weight)continue;
                require(joint<rig.palette,"joint outside animation palette");
                rig.weighted[joint]=true;
                if(section.material>=68)rig.glove[joint]=true;
                total+=weight;
                ++used;
            }
            require(total==255,"skin normalization");
            if(used>1)++rig.blended;
            rig.maxInfluences=std::max(rig.maxInfluences,used);
        }
    }
    const auto active=std::count(rig.weighted.begin(),rig.weighted.end(),true);
    if(current)require(active>10 && rig.blended>0,key+" no articulated skin");
    std::cout<<key<<" joints "<<rig.palette<<", active "<<active
             <<", blended vertices "<<rig.blended<<", max weights "<<rig.maxInfluences<<"\n";
    return rig;
}

// Compare the native skin pass against independent per-joint samples at
// fractional frames. Catch accidental use of only the strongest weight.
static void grip(Qala::Mesh& mesh,const Rig& rig,const std::string& key)
{
    require(std::abs(mesh.length("grip")-3.2f)<.00001f,key+" grip duration");
    float error=0.f,difference=0.f,deformation=0.f;
    constexpr float origin[]={0.f,0.f,0.f};
    auto distance=[](const float* a,const float* b){
        float sum=0;
        for(int k=0;k<3;++k)sum+=(a[k]-b[k])*(a[k]-b[k]);
        return std::sqrt(sum);
    };
    for(int n=0;n<=96;++n){
        const float phase=(n+(n%2?.5f:0.f))/96.f;
        float gun[3],rest[3];
        require(mesh.point("grip",phase,1,origin,gun) && mesh.point("idle",0,1,origin,rest),"weapon origin");
        for(int j=0;j<rig.palette;++j)if(rig.glove[j]){
            constexpr float marks[][3]={{0,0,0},{5,0,0},{0,5,0},{0,0,5}};
            for(const auto& mark:marks){
                float g[3],r[3],idle[3];
                require(mesh.point("grip",phase,j,mark,g) && mesh.point("reload",phase,j,mark,r)
                        && mesh.point("idle",0,j,mark,idle),"glove samples");
                difference=std::max(difference,distance(g,r));
                deformation=std::max(deformation,std::abs(distance(g,gun)-distance(idle,rest)));
            }
        }
        mesh.pose("grip",phase);
        for(const auto& s:mesh.sections){
            for(size_t i=0;i<s.bind.size();++i){
                const auto& v=s.vertices[i];
                require(std::isfinite(v.x+v.y+v.z+v.nx+v.ny+v.nz+v.tx+v.ty+v.tz),"non-finite grip");
                const auto& b=s.bind[i];
                if(b.weight[0]==255 || (n%16 && i%127))continue;
                float expected[3]={};
                for(int k=0;k<4;++k)if(b.weight[k]){
                    float point[3];
                    require(mesh.point("grip",phase,b.joint[k],b.p,point),"blend sample");
                    for(int a=0;a<3;++a)expected[a]+=point[a]*(b.weight[k]/255.f);
                }
                const float actual[]={v.x,v.y,v.z};
                error=std::max(error,distance(actual,expected));
            }
        }
    }
    require(difference>.001f && deformation>.001f,key+" grip missing independent articulation");
    require(error<.001f,key+" native skin blend");
    std::cout<<key<<" grip and weighted skin, max error (cm) "<<error<<"\n";
}
static void motion(Qala::Mesh& mesh,const Rig& rig,const std::string& key)
{
    using Preview=QalaInspect::Preview;
    require(Preview::available(mesh),key+" incomplete preview set");
    Preview::Basis rest;
    require(rest.sample(mesh,"idle",0),"rest");
    float worst=0;
    struct Track { const char* name; int intervals; };
    for(auto clip:{Track{"idle",120},Track{"walk",32},Track{"run",22},Track{"switch",26}}){
        require(std::abs(mesh.length(clip.name)-clip.intervals/30.f)<1.e-5f,"duration");
        for(int n=0;n<=clip.intervals;++n){
            const float phase=float(n)/clip.intervals;
            Preview::Basis b;
            require(b.sample(mesh,clip.name,phase),"basis");
            constexpr float marks[][3]={{0,0,0},{10,0,0},{0,10,0},{0,0,10}};
            for(int j=0;j<rig.palette;++j)if(rig.weighted[j])for(auto& mark:marks){
                float idle[3],actual[3],local[3]={};
                require(mesh.point("idle",0,j,mark,idle) && mesh.point(clip.name,phase,j,mark,actual),"joint");
                for(int i=0;i<3;++i)for(int k=0;k<3;++k)
                    local[i]+=projected(rest,k,i)*(idle[k]-rest.p[k]);
                for(int i=0;i<3;++i){
                    float predicted=b.p[i];
                    for(int k=0;k<3;++k)predicted+=projected(b,i,k)*local[k];
                    worst=std::max(worst,std::abs(predicted-actual[i]));
                }
            }
        }
    }
    require(worst<.001f,key+" motion is no longer rigid");
    std::cout<<key<<" four preview clips, max joint sample error (cm) "<<worst<<"\n";
}
int main(int argc,char** argv)
{
    for(const std::string key:{"akm","ak74","svd","rpk","ppsh","pm"}){
        const auto path=(argc>1 ? std::string(argv[1])+"/" : "Content/Scene/")+key;
        auto sound=bytes(path+".wav");
        const auto pcm=QalaFoley::read(sound.data(),int(sound.size()));
        require(pcm.bytes && pcm.count==564480,key+": expected 3.2 s stereo");
        require(!QalaFoley::read(sound.data(),int(sound.size())-1).bytes,"bad length");
        sound[0]=0;
        require(!QalaFoley::read(sound.data(),int(sound.size())).bytes,"header");
        if(argc>1){std::cout<<key<<" PCM OK\n";continue;}
        const auto data=bytes(path+".qgm"),anim=bytes(path+".anim");
        Qala::Mesh mesh;
        require(mesh.load(data.data(),data.size()) && mesh.animate(anim.data(),anim.size()),key);
        require(mesh.length("idle")>0.f && mesh.length("reload")>0.f,key+": clip");
        mesh.pose("idle",0);
        float left=0,right=0;
        int pbr=0;
        const bool current=key=="akm" || key=="rpk";
        const Rig rig=inspectRig(mesh,anim,key,current);
        bool atlas=false,leather=false,cloth=false,suede=false;
        for(auto& s:mesh.sections){
            require(!s.tag && s.material>=0 && s.material<(current?71:66),key+": section");
            bool varied=false;
            for(const auto& v:s.vertices){
                if(s.material>=56){
                    const auto& p=s.vertices.front();
                    varied=varied || std::abs(p.u-v.u)>.0001f || std::abs(p.v-v.v)>.0001f;
                    const float dot=v.nx*v.tx+v.ny*v.ty+v.nz*v.tz;
                    require(std::isfinite(v.u+v.v) && std::abs(dot)<.002f,"invalid tangent frame");
                }
                left=std::min(left,v.x);
                right=std::max(right,v.x);
            }
            if(s.material>=56 && varied)++pbr;
            if(s.material>=66){
                require(varied,key+" flat UV");
                if(s.material==68)leather=true;
                else if(s.material==69)cloth=true;
                else if(s.material==70)suede=true;
                else {
                    require(s.material==(key=="akm"?66:67),key+" wrong material");
                    atlas=true;
                }
            }
        }
        if(current){
            require(atlas && leather && cloth && suede,key+" missing v5 materials");
            require(std::abs(mesh.length("reload")-3.2f)<.00001f,"reload duration");
            motion(mesh,rig,key);
            grip(mesh,rig,key);
        }else require(!QalaInspect::Preview::available(mesh),key+" unexpected preview");
        float low=0.f,high=0.f;
        for(int i=0;i<=96;i+=2){
            mesh.pose("reload",i/96.f);
            for(const auto& s:mesh.sections)for(const auto& v:s.vertices){
                require(std::isfinite(v.x+v.y+v.z+v.nx+v.ny+v.nz),"NaN or infinity");
                low=std::min(low,v.z);
                high=std::max(high,v.z);
            }
        }
        std::cout<<key<<" PCM + clips OK, textured sections "<<pbr<<", X "<<left<<" to "<<right<<" / Z "<<low<<" to "<<high<<"\n";
    }
}
