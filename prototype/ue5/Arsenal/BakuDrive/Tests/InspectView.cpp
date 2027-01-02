// Engine-independent checks for the local inspection camera and clip framing.
#include "../Source/QalaQapisi/QalaInspectView.h"
#include "../Source/QalaQapisi/QalaMesh.h"
#include <fstream>
#include <iostream>
#include <iterator>
#include <stdexcept>

static void require(bool ok,const std::string& why){if(!ok)throw std::runtime_error(why);}
static std::vector<uint8_t> read(const std::string& path)
{
    std::ifstream in(path,std::ios::binary);
    require(in.good(),path);
    return std::vector<uint8_t>(std::istreambuf_iterator<char>(in),{});
}
struct Screen
{
    double axis[3][3],center[3];
    explicit Screen(QalaInspect::Pose p) : center{p.x,p.y,p.z}
    {
        constexpr auto degree=3.141592653589793/180.;
        double cp=std::cos(degree*p.pitch),sp=std::sin(degree*p.pitch);
        double cy=std::cos(degree*p.yaw),sy=std::sin(degree*p.yaw);
        double cr=std::cos(degree*p.roll),sr=std::sin(degree*p.roll);
        const double r[3][3]={
            {cp*cy, sr*sp*cy-cr*sy, -(cr*sp*cy+sr*sy)},
            {cp*sy, sr*sp*sy+cr*cy, cy*sr-cr*sp*sy},
            {sp,-sr*cp,cr*cp}
        };
        for(int i=0;i<3;i++)for(int j=0;j<3;j++)axis[i][j]=r[i][j]*p.scale;
    }
    double camera(int i,const Qala::Vertex& v)const{
        return center[i]+axis[i][0]*v.x+axis[i][1]*v.y+axis[i][2]*v.z;
    }
};
int main()
{
    for(const auto hz:{24,30,60,90,120,144}){
        QalaInspect::View orbit;
        for(int i=0;i<hz;++i){
            if(i%(hz/6)==0)orbit.toggle();
            const double before=orbit.angle.position;
            orbit.advance(1./hz);
            require(std::abs(orbit.angle.position-before)<.22,"angular jump");
        }
        for(int i=0;i<hz;++i)orbit.advance(1./hz);
        require(std::abs(orbit.arm.position-double(orbit.profile))<.001,"not settled");
    }
    for(const std::string key:{"akm","ak74","svd","rpk","ppsh","pm"}){
        const auto stem="Content/Scene/"+key;
        const auto data=read(stem+".qgm"),anim=read(stem+".anim");
        Qala::Mesh mesh;
        require(mesh.load(data.data(),data.size()) && mesh.animate(anim.data(),anim.size()),key);
        const bool current=key=="akm" || key=="rpk";
        if(current)for(int hz:{24,30,60,90,120,144}){
            QalaInspect::Preview p;
            const double dt=1./hz;
            for(int i=1;i<=4;++i){
                require(p.advance(mesh,dt,true,false) && p.mode==i && p.weight()==0.,"preview select");
                for(int n=0;n<hz/4;++n){
                    p.advance(mesh,dt,false,false);
                    require(p.phase(mesh)>=0 && p.phase(mesh)<1,"phase");
                }
                require(p.weight()>.9999,"fade");
            }
            for(int n=0;n<hz;++n)p.advance(mesh,dt,false,false);
            require(p.mode==0,"switch should finish");
            p.advance(mesh,dt,true,false);
            require(p.advance(mesh,dt,false,true) && p.mode==0,"replay cancels preview");
        }
        mesh.pose("idle",0);
        double left=0,right=0;
        for(auto& s:mesh.sections)for(const auto& v:s.vertices){
            left=std::min(left,double(v.x));
            right=std::max(right,double(v.x));
        }
        const double scale=std::clamp(55./std::max(1.,right-left),.52,1.34);
        const double offset=std::clamp(-.46*(right+left)*scale+2.,-8.,.0);
        double nearest=1e4,minimum=1.;
        for(const std::string clip:{"reload","idle","walk","run","switch"}){
            if(clip!="reload" && !current)continue;
            const int end=int(std::lround(mesh.length(clip.c_str())*30));
            for(int frame=0;frame<=end;frame+=clip=="reload"?4:2){
                mesh.pose(clip.c_str(),float(frame)/end);
                if(clip=="switch"){
                    const auto lift=QalaInspect::Preview::switchLift(double(frame)/end);
                    for(auto& part:mesh.sections)for(auto& v:part.vertices)v.z+=float(lift);
                }
                for(double blend:{0.,.25,.5,.75,1.}){
                    QalaInspect::View orbit;
                    orbit.angle.position=blend;
                    orbit.arm.position=blend-.32*blend*(1.-blend);
                    for(double aspect:{4./3.,16./9.,21./9.}){
                        auto pose=orbit.frame(2.+frame/30.,clip=="reload"?double(frame)/end:0.,aspect,key=="pm",scale,offset);
                        Screen screen(pose);
                        int body=0,inside=0;
                        for(const auto& s:mesh.sections)for(size_t i=0;i<s.vertices.size();i+=19){
                            const auto& v=s.vertices[i];
                            const double x=screen.camera(0,v),y=screen.camera(1,v),z=screen.camera(2,v);
                            bool primary=s.bind[i].joint[0]==1;
                            if(primary)++body;
                            if(std::abs(y)<x*.6494 && std::abs(z)*aspect<x*.6494){
                                nearest=std::min(nearest,x);
                                if(primary)++inside;
                            }
                        }
                        if(body)minimum=std::min(minimum,inside/double(body));
                    }
                }
            }
        }
        std::cout<<key<<" visible near depth "<<nearest<<" min body fraction "<<minimum<<std::endl;
        require(nearest>4.3 && nearest<1e4,key+" camera near plane");
        require(minimum>.08,key+" no visible body");
    }
}
