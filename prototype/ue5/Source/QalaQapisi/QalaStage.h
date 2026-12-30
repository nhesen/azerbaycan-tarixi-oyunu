#pragma once
#include "QalaMesh.h"
#include "QalaDuel.h"
#include <algorithm>
#include <cmath>

namespace Qala {
struct Walk {
    double x=-8., y=0, height=1.65, yaw=0, pitch=0;
    bool lane=false;
    void start(bool narrow) {
        lane=narrow;
        x=narrow?-.22:-8.; y=narrow?-11.99:0.; height=narrow?1.40:1.65;
        yaw=narrow?std::atan2(12.99,.72):0.;
        pitch=narrow?std::atan2(2.75,std::hypot(.72,12.99)):0.;
    }
    bool fits(const Mesh& env,double a,double b) const {
        if (!lane && (a<-16.1||a>23.1||std::abs(b)>12.65)) return false;
        if (lane && (std::abs(a)>1.5||std::abs(b)>12.03)) return false;
        for(const auto& z:env.boxes){
            const double dx=std::max(std::abs(a-z.x)-z.hx,0.);
            const double dy=std::max(std::abs(b-z.y)-z.hy,0.);
            if(dx*dx+dy*dy<.29*.29)return false;
        }
        return true;
    }
    void tick(const Mesh& env, double f,double r,bool fast) {
        const double stride=(fast?5.15:2.65)/60./std::max(1.,std::hypot(f,r));
        const double dx=(f*std::cos(yaw)-r*std::sin(yaw))*stride;
        const double dy=(f*std::sin(yaw)+r*std::cos(yaw))*stride;
        if(fits(env,x+dx,y))x+=dx;
        if(fits(env,x,y+dy))y+=dy;
    }
};

struct Motion {
    double playerStep=0,guardStep=0,hoof=0,air=0,clock=0,fallen=0;
    double gait[4]={1,0,0,0};
    double departure=1.;
    double zoom=0;
    Body from{};
    bool riding=false;
    double change=0;
    void advance(const Duel& d,const Body& previous,double dt) {
        clock+=dt;
        // One reversible 0.2 s transition for the lens and shoulder arm.
        zoom=std::clamp(zoom+(d.weapon==2?5.:-5.)*dt,0.,1.);
        if (d.result) fallen+=dt;
        if (d.mounted!=riding) {
            from=previous;
            riding=d.mounted;
            change=.40;
        }
        change=std::max(0.,change-dt);
        air=d.player.z>.0?air+dt:0.;
        const double v=std::abs(d.horse.speed);
        // Transfer weight over ten ticks. A wall can interrupt a transition
        // directly from gallop to idle, without playing intermediate gaits.
        const int target=v>6.2?3:v>2.75?2:v>.06?1:0;
        if(target==1 && gait[0]>=1. && d.horse.speed>0){
            departure=0;
            hoof=0;
        }
        const double left=1.-gait[target];
        if(left>0){
            const double amount=std::min(left,6.*dt);
            for(int i=0;i<4;++i)if(i!=target)gait[i]*=(left-amount)/left;
            gait[target]+=amount;
        }
        if(riding)hoof+=dt*d.horse.speed/(v>6.2?5.25:v>2.75?3.54:1.44);
        // A reversal still retires the departure correction.
        if(departure<.55)departure+=dt*v/1.44;
        playerStep+=dt*d.player.speed/(d.player.speed>4.1?2.775:1.955);
        guardStep+=dt*d.enemy.speed/1.955;
    }
    static float phase(double v) {return float(v-std::floor(v));}
    static float frac(double v) {return float(std::clamp(v,0.,1.));}
    double progress() const {
        const double u=1.-change/.40;
        return u*u*(3.-2.*u);
    }
    double seatWeight() const {return riding?progress():1.-progress();}
    static double followYaw(double yaw,double target,double dt) {
        // Preserve the 60 Hz response for any display refresh rate.
        const double angle=target-yaw;
        const double gain=1.-std::pow(11./12.,60.*dt);
        return yaw+std::atan2(std::sin(angle),std::cos(angle))*gain;
    }
    struct Chase {double reach,shoulder,fov;};
    Chase chase() const {
        const double w=zoom*zoom*(3.-2.*zoom);
        const double farReach=410.+118.*seatWeight();
        return {farReach+(250.-farReach)*w,53.-14.*w,92.5-19.5*w};
    }
    Body eye(const Duel& d) const {
        Body focus=d.player;
        if(change>0){
            focus.x=from.x+(focus.x-from.x)*progress();
            focus.y=from.y+(focus.y-from.y)*progress();
        }
        focus.z+=1.55+.97*seatWeight();
        return focus;
    }
    // The mount clip needs an elevated origin. Never move a cached mount
    // mesh back to the player origin before switching to the saddle pose.
    bool displayedChange=false, displayedMounted=false;
    bool present(const Duel& d,Mesh& rider,Mesh& horse,Mesh& enemy,Body& where,bool due) {
        const bool update=due || displayedChange!=(change>0) || displayedMounted!=d.mounted;
        if(update){
            act(d,rider,horse,enemy,where);
            displayedChange=change>0;
            displayedMounted=d.mounted;
        }else if(change<=0)where=d.player;
        return update;
    }
    void act(const Duel& d,Mesh& rider,Mesh& horse,Mesh& enemy,Body& where) const {
        const double v=std::abs(d.horse.speed);
        const bool leap=air>0 && riding;
        // Hand_L and ReinHold are both joint 7 in their respective QANs.
        // Bind-space centres (cm) from rider.qgm and horse.qgm.
        constexpr float palm[]={49.81f,-20.03f,31.14f};
        Mesh::Pin grip{7,{48.98f,-18.45f,190.97f},{}};
        const float guardPhase=phase(clock/1.2);
        const bool guarding=riding && d.hp && change<=0 && d.swing<=0 && d.blocking;
        const auto* pin=guarding && rider.point("ride_guard",guardPhase,7,palm,grip.target)?&grip:nullptr;
        if(leap)horse.pose("jump",frac(air/.733),nullptr,pin);
        else {
            // Align support legs across the authored cycles. Each successive
            // clip leads by about a quarter cycle in the shipped horse.anim.
            Mesh::LegPhases legs{};
            const bool starting=departure<.55;
            if(starting){
                // The idle hooves sit at +57.8 and -68 cm. At walk phase
                // zero the near forefoot is already 46 cm ahead. Start LF
                // and RH in swing, keeping LH and RF at their idle contact
                // points. Fade each chain back during its first swing.
                legs={{phase(hoof-.15),phase(hoof+.071),phase(hoof-.179),phase(hoof+.09)},
                      {frac((.13-departure)/.13),frac((.55-departure)/.20),
                       frac((.53-departure)/.325),frac((.23-departure)/.15)}};
            }
            const Mesh::Sample samples[]={
                {"idle",phase(clock/4.),float(gait[0])},
                {"walk",phase(hoof),float(gait[1]),starting?&legs:nullptr},
                {"trot",phase(hoof-.26),float(gait[2])},
                {"gallop",phase(hoof-.52),float(gait[3])}
            };
            horse.blend(samples,4,nullptr,pin);
        }
        const char* clip="idle";float t=phase(clock/3.2);
        const float* saddle=riding?horse.seat():nullptr;
        where=d.player;
        if(!d.hp) {clip="fall";t=frac(fallen/1.133);saddle=nullptr;}
        else if(change>0) {
            const double u=1.-change/.40;
            const double a=progress();
            const double h=riding?u:1.-u;
            where.x=from.x+(where.x-from.x)*a;
            where.y=from.y+(where.y-from.y)*a;
            const double turn=where.yaw-from.yaw;
            where.yaw=from.yaw+std::atan2(std::sin(turn),std::cos(turn))*a;
            where.z+=1.60*std::clamp((h-.05)/.8,0.,1.);
            clip="mount";t=frac(h);saddle=nullptr;
        }
        else if(d.swing>0){clip=riding?"ride_sword":"sword";t=frac(1.-d.swing/.55);}
        else if(d.blocking){clip=riding?"ride_guard":"guard";t=guardPhase;}
        else if(d.weapon==2){clip=riding?"ride_bow":"bow";t=frac(d.draw);}
        else if(riding){clip="ride";t=phase(v>.05?hoof:clock/1.067);}
        else if(air>0){clip="jump";t=frac(air/.68);}
        else if(d.player.speed>.07){clip=d.player.speed>4.1?"run":"walk";t=phase(playerStep);}
        rider.pose(clip,t,saddle);
        if(!d.enemyHp)enemy.pose("fall",frac(fallen/1.133));
        else if(d.enemySwing>0)enemy.pose("sword",frac(1.-d.enemySwing/.95));
        else if(d.enemyBlock)enemy.pose("guard",phase(clock/1.2));
        else if(d.enemy.speed>.07)enemy.pose("walk",phase(guardStep));
        else enemy.pose("idle",phase((clock+.4)/3.2));
    }
};

// Matching proof frame. Simulate the mount instead of arranging a duplicate scene.
// Starting a duel resets every clock, HP value and input before the first tick.
inline void titleTake(Duel& d,Motion& motion) {
    d.reset();motion=Motion{};
    Input in;in.mount=true;
    for(int i=0;i<42;++i) {
        const Body last=d.player;
        d.tick(in);
        in.mount=false;
        motion.advance(d,last,1./60.);
    }
}
}
