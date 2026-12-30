#include "../Source/QalaQapisi/QalaStage.h"
#include <fstream>
#include <iostream>
#include <cstdlib>
using namespace Qala;
static int passed=0;
static void need(bool ok,const char* name) {
    if(!ok){std::cerr<<"FAIL "<<name<<"\n";std::exit(1);}
    ++passed;
}
static std::vector<uint8_t> get(const std::string& file) {
    std::ifstream f("Content/Scene/"+file,std::ios::binary|std::ios::ate);
    if(!f)return {};
    auto n=f.tellg();f.seekg(0);std::vector<uint8_t> bytes(static_cast<size_t>(n));
    f.read(reinterpret_cast<char*>(bytes.data()),n);return bytes;
}
static Mesh read(const std::string& name,bool rig=false) {
    Mesh m;auto bytes=get(name+".qgm");
    need(m.load(bytes.data(),bytes.size()),"QGM scene");
    if(rig){bytes=get(name+".anim");need(m.animate(bytes.data(),bytes.size()),"QAN scene");}
    return m;
}
static void walktest(bool lane) {
    Mesh m=read(lane?"lane":"quarter");Walk w;w.start(lane);
    need(w.fits(m,w.x,w.y),"spawn clearance");
    const auto go=[&](double f,double r,int n){for(int i=0;i<n;++i)w.tick(m,f,r,true);};
    go(1,0,180);
    need(lane?w.y>3:w.x>4,"through arch");
    go(1,0,250);
    std::cout<<"Walk "<<lane<<" far "<<w.x<<", "<<w.y<<"\n";
    need(lane?w.y>11.65:std::abs(w.x-21.36)<.1,"far wall");
    go(-1,0,490);
    need(lane?w.y<-11.75:std::abs(w.x+14.21)<.1,"rear wall");
    w.start(lane);
    if(!lane){
        w.x=15.1;go(0,-1,150);need(std::abs(w.y+7.865)<.1,"tree");
        w.x=10.31;w.y=0;go(0,-1,150);need(std::abs(w.y+2.715)<.1,"pottery");
    }
    w.start(lane);go(0,1,190);
    need(w.fits(m,w.x,w.y),"side stop");
}
int main(){
    walktest(true);walktest(false);
    auto rider=read("rider",true),horse=read("horse",true),enemy=read("enemy",true);
    Duel d;Motion s;Body pos;Input in;
    titleTake(d,s);
    s.act(d,rider,horse,enemy,pos);
    need(d.mounted && std::abs(pos.y+2.27)<.001 && s.change==0,"title scene");
    need(std::abs(d.enemy.x-6.853)<.002,"title guard");
    // Follow a stationary heading for 200 ms after releasing free look.
    for(int fps:{30,60,120,240}){
        double yaw=0;
        for(int i=0;i<fps/5;++i)yaw=Motion::followYaw(yaw,1.,1./fps);
        need(std::abs(yaw-(1.-std::pow(11./12.,12)))<1e-10,"mounted camera follows at equal rates");
    }
    need(Motion::followYaw(3.13,-3.13,1./60.)>3.13,"follow across yaw wrap by shortest arc");
    // Switching weapon used to cut 278 cm and 19.5 degrees in one tick.
    {
        Duel mounted=d;
        Motion camera=s;
        Input aim;aim.weapon=2;
        auto changeWeapon=[&](){
            const Body before=mounted.player;
            mounted.tick(aim);
            camera.advance(mounted,before,1./60.);
        };
        double reach=camera.chase().reach;
        for(int i=1;i<=12;++i){
            changeWeapon();
            const auto view=camera.chase();
            if(view.reach>=reach || reach-view.reach>35.)need(false,"mounted bow camera cut");
            if(i==6)need(std::abs(view.reach-389.)<.001 && std::abs(view.shoulder-46.)<.001 &&
                         std::abs(view.fov-82.75)<.001,"shoulder, lens and distance blend together");
            reach=view.reach;
        }
        need(std::abs(reach-250.)<.001 && camera.chase().fov==73.,"bow framing");
        aim.weapon=1;
        for(int i=0;i<4;++i)changeWeapon();
        const double partial=camera.chase().reach;
        aim.weapon=2;changeWeapon();
        need(partial>250. && camera.chase().reach<partial && camera.chase().reach>250.,
             "reverse a partial zoom without restarting");
    }
    // Accelerate through both gait changes, then meet the wall. Compare
    // each hoof in horse space so forward travel cannot hide a clip cut.
    Input sprint;sprint.forward=1;sprint.run=true;
    // Include the last idle pose. Compare only consecutive grounded
    // samples in world space, allowing a hoof to advance during swing.
    double anchor[4]={},slip=0,lift=0;
    bool planted[4]={};
    double lastHoof[4]={},peak=0,top=0;
    for(int i=0;i<=100;++i){
        if(i){
            const Body before=d.player;
            d.tick(sprint);s.advance(d,before,1./60.);
            s.act(d,rider,horse,enemy,pos);
        }
        top=std::max(top,d.horse.speed);
        double x[4]={},count[4]={},z[4]={100,100,100,100};
        for(const auto& part:horse.sections)for(size_t k=0;k<part.bind.size();++k){
            const auto* b=part.bind[k].p;
            if(b[2]>6)continue;
            const int foot=2*(b[0]>0)+(b[1]>0);
            const auto& v=part.vertices[k];
            x[foot]+=v.x;++count[foot];
            z[foot]=std::min(z[foot],double(v.z));
        }
        for(int k=0;k<4;++k){
            if(!count[k])need(false,"missing hoof");
            if(z[k]<-.7 || horse.seat()[11]<120)need(false,"ground and saddle during gait change");
            x[k]/=count[k];
            if(i)peak=std::max(peak,std::abs(x[k]-lastHoof[k]));
            lastHoof[k]=x[k];
            if(i<=18){
                const double worldX=d.horse.x*100+x[k];
                if(z[k]<=0 && planted[k])slip=std::max(slip,std::abs(worldX-anchor[k]));
                else anchor[k]=worldX;
                planted[k]=z[k]<=0;
                if(k==2)lift=std::max(lift,z[k]);
            }
        }
    }
    std::cout<<"Peak hoof shift (cm/tick): "<<peak<<"\n";
    need(top>6.2 && peak<20,"no hoof snap on acceleration or wall stop");
    std::cout<<"First step slip and LF lift (cm): "<<slip<<", "<<lift<<"\n";
    need(slip<2.5 && lift>4 && planted[2],"lift the leading hoof before advancing it");
    titleTake(d,s);
    sprint.block=true;
    double maxGap=0;
    for(int i=0;i<72;++i){
        const Body before=d.player;
        d.tick(sprint);s.advance(d,before,1./60.);
        s.act(d,rider,horse,enemy,pos);
        // Measure the actual deformed rein end and palm, independently
        // of the socket coordinates used to drive the pose.
        auto center=[](const Mesh& model,bool tip){
            Body result;int n=0;
            for(const auto& part:model.sections)for(size_t k=0;k<part.bind.size();++k){
                const auto& b=part.bind[k];
                if(b.joint[0]!=7 || (tip && (b.p[0]>=50 || b.p[1]>=-16)))continue;
                const auto& v=part.vertices[k];
                result.x+=v.x;result.y+=v.y;result.z+=v.z;++n;
            }
            if(!n)need(false,"missing grip geometry");
            return Body{result.x/n,result.y/n,result.z/n};
        };
        const auto hand=center(rider,false),rein=center(horse,true);
        maxGap=std::max(maxGap,std::hypot(hand.x-rein.x,hand.y-rein.y,hand.z-rein.z));
    }
    std::cout<<"Guard grip gap (cm): "<<maxGap<<"\n";
    need(d.blocking && maxGap<2,"rein stays in left hand while guarding");
    // At 60 Hz the simulation can end a mount between 30 Hz mesh updates.
    for(int parity:{0,1}){
        d.reset();s=Motion{};
        for(int i=0;i<=30;++i){
            if(i){
                const Body last=d.player;
                Input controls;controls.mount=i==1;
                d.tick(controls);s.advance(d,last,1./60.);
            }
            s.present(d,rider,horse,enemy,pos,i==0 || i%2==parity);
            if(i==12){
                const Body focus=s.eye(d);
                need(std::abs(focus.z-2.035)<.001 && std::abs(focus.y+1.37)<.001,
                     "chase camera halfway between foot and saddle");
            }
            if(i>=22){
                double sole=1000;
                for(const auto& part:rider.sections)if(!part.tag)
                    for(const auto& v:part.vertices)sole=std::min(sole,v.z+pos.z*100.);
                need(sole>75 && sole<95,"mounted boots stay beside stirrups between skin updates");
            }
        }
    }
    d.reset();s=Motion{};
    need(!d.mounted && !d.elapsed && d.owner==0 && d.enemy.x==9.,"fresh start after title");
    auto step=[&](){const Body old=d.player;d.tick(in);s.advance(d,old,1./60.);s.act(d,rider,horse,enemy,pos);};
    in.mount=true;step();need(d.mounted&&s.riding,"mount");
    need(std::abs(pos.y+.47)<.04,"mount starts beside horse");
    in.mount=false;in.forward=1;
    for(int i=0;i<44;++i)step();
    need(d.player.x>-6. && d.hp>0 && horse.seat()[11]>120,"smoke movement");
    need(std::abs(pos.y-d.horse.y)<.01 && std::abs(pos.x-d.horse.x)<.01,"boarded");
    in.forward=0;
    for(int i=0;i<45;++i)step();
    in.mount=true;step();in.mount=false;
    need(!d.mounted,"dismount");
    for(int i=0;i<30;++i)step();
    need(pos.z==0&&s.change==0,"land");
    in.weapon=2;in.attack=true;
    for(int i=0;i<16;++i)step();
    need(d.draw>0,"draw");
    in.attack=false;step();need(d.ammo==7,"shot");
    std::cout<<passed<<" stage checks passed\n";
}
