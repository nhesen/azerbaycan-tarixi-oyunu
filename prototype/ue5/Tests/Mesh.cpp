#include "../Source/QalaQapisi/QalaMesh.h"
#include <fstream>
#include <cstdio>
#include <cstdlib>
#include <chrono>

using Qala::Mesh;
using Qala::Vertex;
using Data=std::vector<uint8_t>;
static int passed=0;
static void expect(bool ok,const char* what) {
    if(!ok) { std::fprintf(stderr,"FAIL %s\n",what);std::exit(1); }
    ++passed;
}
static Data readFile(const std::string& path) {
    std::ifstream stream(path,std::ios::binary|std::ios::ate);
    expect(stream.good(),"missing input");
    Data d(static_cast<size_t>(stream.tellg()));
    stream.seekg(0);
    stream.read(reinterpret_cast<char*>(d.data()),std::streamsize(d.size()));
    expect(stream.good(),"short input");
    return d;
}
static bool geometry(const Mesh& m) {
    for(const auto& s:m.sections) for(const auto& v:s.vertices) {
        if(!std::isfinite(v.x+v.y+v.z)||
           !(std::abs(v.nx*v.nx+v.ny*v.ny+v.nz*v.nz-1)<1.e-4f)||
           !(std::abs(v.tx*v.tx+v.ty*v.ty+v.tz*v.tz-1)<1.e-4f)||
           !(std::abs(v.nx*v.tx+v.ny*v.ty+v.nz*v.tz)<1.e-4f)) return false;
    }
    return true;
}
static bool height(const Mesh& m,bool ride) {
    float low=1000,high=-1000;
    for (const auto& s:m.sections) if (s.tag!=2 && (ride || s.tag!=3))
        for (const auto& v:s.vertices) {
            if (low>v.z) low=v.z;
            if (high<v.z) high=v.z;
        }
    std::printf(" z range %.3f..%.3f cm\n",low,high);
    return ride ? low>70&&low<95&&high>270&&high<310 :
                  low>-1.5f&&low<1.5f&&high>180&&high<220;
}
static bool same(const Vertex& a,const Vertex& b) {return !std::memcmp(&a,&b,sizeof(a));}
int main(int argc,char** argv) {
    if(argc!=2) {std::fprintf(stderr,"Usage: mesh-test path/to/Content/Scene\n"); return 2;}
    const std::string root=std::string(argv[1])+"/";
    struct Counts {const char* id;int sections, boxes, vertices, triangles;};
    const Counts all[]={{"yard",25,8,1392519,906808},{"quarter",7,66,618303,361444},
        {"lane",2,16,215836,107020},{"horse",18,0,59623,80338},{"rider",14,0,67945,82245},
        {"enemy",14,0,67381,81737}};
    Mesh horse, rider;
    for (const auto& a:all) {
        const std::string name=a.id;
        std::printf("%s\n",a.id);
        auto data=readFile(root+name+".qgm"); Mesh m;
        expect(m.load(data.data(),data.size()),"load QGM");
        expect(m.sections.size()==size_t(a.sections) && m.boxes.size()==size_t(a.boxes),"groups and boxes");
        size_t nv=0,ni=0,nb=0;
        for (const auto& s:m.sections) {nv+=s.vertices.size();ni+=s.indices.size();nb+=s.bind.size();}
        expect(nv==size_t(a.vertices)&&ni==size_t(a.triangles)*3,"mesh counts");
        expect(nb==(a.boxes?0:nv),"bind storage");
        if (a.boxes) {
            expect(!m.animate(data.data(),data.size()),"static mesh refuses animation");
            if (name=="lane") {
                expect(std::abs(m.boxes.front().y+12.4f)<1.e-5f,"metre units");
                expect(std::abs(m.boxes.front().hx-2.25f)<1.e-5f,"half extents");
            }
            continue;
        }
        auto d=readFile(root+name+".anim");
        expect(m.animate(d.data(),d.size()),"load QAN");
        expect(m.length("idle")>3 && m.length("bogus")==0 && m.length(nullptr)==0,"durations");
        m.pose("idle",0); expect(height(m,false),"idle dimensions");
        const bool isHorse=name=="horse";
        if (isHorse) expect(m.seat()[11]>150&&m.seat()[11]<170,"saddle height");
        else {
            m.pose("ride",0,horse.seat()); expect(height(m,true),"rider height");
            const Vertex before=m.sections[0].vertices[0];
            m.pose("ride",0); const Vertex after=m.sections[0].vertices[0];
            const float* seat=horse.seat();
            expect(std::abs(before.z-(seat[8]*after.x+seat[9]*after.y+seat[10]*after.z+seat[11]))<1.e-3f,"seat on left");
        }
        const char* names[]={"walk","jump","idle","run","ride","fall","guard","sword","bow","mount","ride_bow","ride_sword","ride_guard","trot","gallop"};
        int clipCount=0;
        for (const char* clip:names) if (m.length(clip)>0) {
            ++clipCount;
            m.pose(clip,0); const Vertex bind=m.sections[0].vertices[0];
            m.pose(clip,.3375f); expect(geometry(m),"finite orthonormal skin");
            m.pose(clip,1); expect(geometry(m),"endpoint");
            m.pose(clip,0); expect(same(bind,m.sections[0].vertices[0]),"immutable bind and repeatability");
        }
        expect(clipCount==(isHorse?5:13),"all clips");
        m.pose("idle",0);
        // Linearly interpolated palette must also interpolate position, without accumulating drift.
        uint32_t frameCount=0;
        std::memcpy(&frameCount,d.data()+48,4);
        const char* first=reinterpret_cast<const char*>(d.data()+12);
        m.pose(first,0);const Vertex a0=m.sections[0].vertices[0];
        m.pose(first,1.f/float(frameCount-1));const Vertex a1=m.sections[0].vertices[0];
        m.pose(first,.5f/float(frameCount-1));const Vertex mid=m.sections[0].vertices[0];
        expect(std::abs(a0.x+a1.x-2*mid.x)<1.e-4f && std::abs(a0.y+a1.y-2*mid.y)<1.e-4f &&
               std::abs(a0.z+a1.z-2*mid.z)<1.e-4f,"half-frame interpolation");
        expect(mid.u==a0.u && mid.v==a0.v && mid.sign==a0.sign && !std::memcmp(mid.color,a0.color,4),"attributes preserved");
        m.pose(first,-3); expect(same(a0,m.sections[0].vertices[0]),"negative phase clamps");
        m.pose(first,1); const Vertex aEnd=m.sections[0].vertices[0];
        m.pose(first,2); expect(same(aEnd,m.sections[0].vertices[0]),"large phase clamps");
        m.pose("idle",0);
        if (isHorse) horse=std::move(m);
        if (name=="rider") rider=std::move(m);
        if (name!="enemy") continue;
        const Vertex v=m.sections[0].vertices[0];
        expect(!m.load(nullptr,16)&&!m.animate(nullptr,12),"null pointers");
        expect(!m.animate(d.data(),d.size()-1)&&!m.load(data.data(),data.size()-1),"truncation");
        d.push_back(0); data.push_back(0);
        expect(!m.animate(d.data(),d.size())&&!m.load(data.data(),data.size()),"trailing data");
        d.pop_back(); data.pop_back();
        auto corrupt=[&](size_t off,uint8_t value) {
            const auto was=data[off];data[off]=value;
            const bool ok=m.load(data.data(),data.size());
            data[off]=was;return ok;
        };
        expect(!corrupt(0,0)&&!corrupt(7,255)&&!corrupt(12,5),"header flags");
        expect(!corrupt(27,255)&&!corrupt(data.size()-1,255),"vertex and index ranges");
        expect(!corrupt(32+52,255)&&!corrupt(32+56,64),"invalid weights and joints");
        const uint32_t nanBits=0x7fc00000u;
        auto poison=[&](Data& asset,size_t offset) {
            uint32_t was=0;
            std::memcpy(&was,asset.data()+offset,4);
            std::memcpy(asset.data()+offset,&nanBits,4);
            const bool ok=&asset==&data ? m.load(data.data(),data.size()) : m.animate(d.data(),d.size());
            std::memcpy(asset.data()+offset,&was,4);
            return ok;
        };
        expect(!poison(data,32)&&!poison(d,44)&&!poison(d,52),"NaN rejection");
        const auto foreign=readFile(root+"horse.anim");
        expect(!m.animate(foreign.data(),foreign.size()),"wrong skeleton");
        d[4]=1;
        expect(!m.animate(d.data(),d.size()),"too few transforms");
        d[4]=26; d[51]=255;
        expect(!m.animate(d.data(),d.size()),"frame overflow");
        m.pose("idle",0); expect(same(v,m.sections[0].vertices[0]),"atomic failures");
    }
    const auto start=std::chrono::steady_clock::now();
    for (int i=0;i<60;++i) {
        const float t=float(i)/59.f;
        horse.pose("gallop",t);rider.pose("ride",t,horse.seat());
    }
    const auto dt=std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count();
    std::printf("%d checks passed. Horse + rider CPU skinning (without engine): %.3f ms/pose\n",passed,dt*1000./60.);
}
