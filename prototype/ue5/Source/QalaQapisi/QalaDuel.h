#pragma once
// Qala Qapisi: deterministic courtyard simulation, no engine objects or allocations.
// Axes are Unreal forward/right/up in metres. Angles in radians, positive pitch up.
// One tick per 1/60 s of simulated time. Stop ticking on pause, call cancel() on blur.
#include <cmath>

namespace Qala {
struct Body { double x=0, y=0, z=0, yaw=0, speed=0; };
struct Input {
    double forward=0, right=0, yaw=0, pitch=0;
    bool run=false, jump=false, mount=false, attack=false, block=false;
    int weapon=1;
};
struct Arrow {
    double x=0,y=0,z=0,vx=0,vy=0,vz=0;
    int life=0, damage=0;
};
struct Duel {
    Body player{-7,-.47}, horse{-6.53,-2.27}, enemy{9,.03,0,3.141592653589793};
    Arrow arrows[2]{};
    bool mounted=false, blocking=false, enemyBlock=false, contested=false;
    int hp=140, enemyHp=94, ammo=8, owner=0, weapon=1;
    double draw=0, swing=0, enemySwing=0, elapsed=0, hold=0;
    int result=0; // 1 victory, 2 defeat, 3 capture, 4 lost court, 5 timeout, 6 mutual defeat
    void reset() { *this=Duel{}; }
    void cancel() { draw=0; blocking=false; }

    // Outer walls, gate opening and two cylindrical towers in assemble_yard.gd.
    static bool clear(double x, double y, double radius) {
        const double a=std::abs(y), b=std::abs(x);
        if (b+radius>18 || a+radius>14) return false;
        if (b<1+radius && a+radius>1.6) return false;
        return distance(x+.536,a-5.163)>=2.4+radius;
    }
    // Sweep the shoulder camera from the eyes, in metres. A parked horse
    // blocks sight up to saddle height. Ignore it when the focus itself
    // moves through the saddle during boarding or dismounting.
    double cameraLimit(const Body& focus,const Body& arm,bool boarding) const {
        for(int i=1;i<=64;++i) {
            const double u=i/64.;
            const Body p{focus.x+arm.x*u,focus.y+arm.y*u,focus.z+arm.z*u};
            if(p.z<.18 || !clear(p.x,p.y,.105) || (std::abs(p.x)<1.08 && p.z>3.40) ||
               (!mounted && !boarding && p.z<1.85 &&
                (gap(horse,p)<.715 || spine(horse,p)<.595))) return (i-1)/64.;
        }
        return 1.;
    }
    static double cameraFraction(double previous,double safe,double dt) {
        // Retract immediately. Limit the return to a full arm in 1/4 s.
        return limit(previous+4.*dt,0.,safe);
    }
    bool canMount() const {
        return !result && !mounted && !seat && !sword && draw==0 && player.z==0 &&
               gap(player,horse)<=2.35 && footPath(player,horse) && fits(horse,enemy);
    }
    bool bowAim() const {return weapon==2 && !blocking && ammo>0 && !result;}
    bool canDismount() const { Body out; return exitPoint(out); }

    void tick(const Input& controls) {
        if (result) return;
        Input c=controls;
        if (seat>0) --seat;
        if (reload>0) --reload;
        if (!sword && c.weapon!=weapon) { weapon=c.weapon==2?2:1; cancel(); }
        if (c.mount && toggle()) {
            cancel(); c.attack=c.block=c.jump=false;
        }
        move(c);
        guard();
        blocking=c.block && !sword;
        if (c.block || weapon!=2) draw=0;
        if (!sword && !reload && !c.block) {
            if (weapon==1 && c.attack) {
                sword=33; attackYaw=player.yaw; reload=37;
            } else if (weapon==2 && ammo>0) {
                if (c.attack) draw=limit(draw+step,0,1);
                else if (draw>0) shoot(c);
            }
        }
        // Resolve both contacts before declaring a winner, including the last arrow.
        int hurtGuard=fly(), hurtHero=0;
        if (sword && --sword==18 && hit(player,enemy,attackYaw,mounted,false,enemyBlock))
            hurtGuard+=mounted?39:29;
        if (guardSword && --guardSword==31 && hit(enemy,player,enemy.yaw,false,mounted,blocking))
            hurtHero=29;
        swing=sword*step; enemySwing=guardSword*step;
        hp=hp<=hurtHero?0:hp-hurtHero;
        enemyHp=enemyHp<=hurtGuard?0:enemyHp-hurtGuard;
        judge();
    }
private:
    static constexpr double step=1./60.;
    int frame=0, capture=0, reload=0, seat=0, sword=0, guardSword=0, shield=0, reaction=0;
    double vx=0, vy=0, vz=0, attackYaw=0;
    Body lastSeen{};
    int memory=0;

    static double limit(double v,double lo,double hi) { return v<lo?lo:v>hi?hi:v; }
    static double distance(double x,double y) { return std::sqrt(x*x+y*y); }
    static double gap(const Body& a,const Body& b){ return distance(a.x-b.x,a.y-b.y); }
    static Body offset(const Body& b,double f,double r=0) {
        const double co=std::cos(b.yaw), si=std::sin(b.yaw);
        return {b.x+co*f-si*r,b.y+si*f+co*r,b.z,b.yaw};
    }
    // Distance to the horizontal spine of the horse's 2.35 m long capsule.
    static double spine(const Body& h, const Body& b) {
        const double t=(b.x-h.x)*std::cos(h.yaw)+(b.y-h.y)*std::sin(h.yaw);
        return gap(b,offset(h,limit(t,-.685,.685)));
    }
    static bool apart(const Body& h,const Body& b) {
        return gap(h,b)>=1.0 && spine(h,b)>=.88;
    }
    static bool fits(const Body& h,const Body& foe) {
        if (!clear(h.x,h.y,.61) || !apart(h,foe)) return false;
        for (int k=-2;k<=2;k++) {
            const Body p=offset(h,.3425*k);
            if (!clear(p.x,p.y,.49)) return false;
        }
        return true;
    }
    bool footPath(const Body& a,const Body& b) const {
        for(int i=1;i<=24;i++) {
            Body p{a.x+(b.x-a.x)*i/24.,a.y+(b.y-a.y)*i/24.};
            if (!clear(p.x,p.y,.39) || gap(p,enemy)<.78) return false;
        }
        return true;
    }
    bool exitPoint(Body& out) const {
        if (result || !mounted || seat || sword || draw>0 || player.z>0 || std::abs(player.speed)>.8) return false;
        Body points[]={offset(player,0,1.32),offset(player,0,-1.32),offset(player,-1.85),offset(player,1.85)};
        for (const Body& p:points) {
            if (footPath(player,p)) { out=p; return true; }
        }
        return false;
    }
    bool toggle() {
        if (mounted) {
            Body p;
            if (!exitPoint(p)) return false;
            horse=player; horse.speed=0; player=p;
        } else {
            if (!canMount()) return false;
            player=horse;
        }
        vx=vy=vz=0; seat=24; mounted=!mounted;
        return true;
    }
    bool freeFor(const Body& p,bool hero) const {
        if (hero && mounted) return fits(p,enemy);
        if (!clear(p.x,p.y,.39) || !apart(horse,p)) return false;
        return (!hero && mounted) || gap(p,hero?enemy:player)>=.78;
    }
    bool slide(Body& p,double x,double y,bool hero) {
        const Body dest{p.x+x,p.y+y,p.z,p.yaw,p.speed};
        if (freeFor(dest,hero)) { p=dest; return true; }
        Body axis=p; axis.x+=x;
        if (freeFor(axis,hero)) p=axis;
        axis=p; axis.y+=y;
        if (freeFor(axis,hero)) p=axis;
        return false;
    }
    void move(const Input& c) {
        const double pace=c.block?.48:(weapon==2&&(c.attack||draw>0))?.56:1.;
        const bool ground=player.z==0;
        if (mounted) {
            if (ground) {
                // Throttle and steering are independent axes, not a strafe vector.
                const double f=limit(c.forward,-1.,1.), r=limit(c.right,-1.,1.);
                double& v=player.speed;
                const double target=f*(f>=0?(c.run?10.5:5.9):2.35)*pace;
                const double dv=(target*v<0||std::abs(target)<std::abs(v)?9.5:5.)*step;
                v+=limit(target-v,-dv,dv);
                Body turning=player;
                turning.yaw+=r*step*(2.15-1.17*std::abs(v)/10.5);
                if (fits(turning,enemy)) player.yaw=turning.yaw;
                vx=std::cos(player.yaw)*v; vy=std::sin(player.yaw)*v;
            }
        } else {
            const double n=distance(c.forward,c.right);
            const double f=c.forward/(n>1?n:1), r=c.right/(n>1?n:1);
            const double paceMax=(c.run?5.55:3.45)*pace;
            const double dx=paceMax*(f*std::cos(c.yaw)-r*std::sin(c.yaw));
            const double dy=paceMax*(f*std::sin(c.yaw)+r*std::cos(c.yaw));
            const double delta=distance(dx-vx,dy-vy), accel=(ground?25.:5.)*step;
            const double a=delta>accel?accel/delta:1.;
            vx+=(dx-vx)*a; vy+=(dy-vy)*a;
            if (sword) player.yaw=attackYaw;
            else if (c.attack||c.block||weapon==2) player.yaw=c.yaw;
            else if (n>.001) {
                const double angle=std::atan2(dy,dx)-player.yaw;
                player.yaw+=limit(std::atan2(std::sin(angle),std::cos(angle)),-12*step,12*step);
            }
        }
        if (ground) vz=c.jump?(mounted?5.4:5.):0;
        else vz-=15.*step;
        player.z+=vz*step;
        if (player.z<0) player.z=vz=0;
        // Keep the rider below the underside of the gate during a jump.
        const Body prior=player;
        if (!slide(player,vx*step,vy*step,true)) {
            if (mounted) player.speed=vx=vy=0;
            else {
                // Discard blocked momentum without stopping a slide along the wall.
                if (player.x==prior.x) vx=0;
                if (player.y==prior.y) vy=0;
            }
        }
        if (std::abs(player.x)<1.5 && player.z>(mounted?.65:1.2)) {
            player.z=mounted?.65:1.2; vz=0;
        }
        if (mounted) horse=player;
        else player.speed=gap(player,prior)/step;
    }

    static bool visible(const Body& a,const Body& b) {
        const int count=1+int(gap(a,b)*10);
        for(int i=1;i<count;i++) {
            if (!clear(a.x+(b.x-a.x)*i/count,a.y+(b.y-a.y)*i/count,0)) return false;
        }
        return true;
    }
    void guard() {
        enemy.speed=0; enemyBlock=false;
        if (reaction>0) --reaction;
        if (memory>0) --memory;
        const bool seen=gap(enemy,player)<=22 && visible(enemy,player);
        if (seen && frame%12==0) { lastSeen=player; memory=150; }
        if (guardSword || !memory) return;
        const double dx=lastSeen.x-enemy.x, dy=lastSeen.y-enemy.y;
        const double d=distance(dx,dy);
        if (d>.01) enemy.yaw=std::atan2(dy,dx);
        if (shield>0) { --shield; enemyBlock=true; return; }
        // Only react to an already visible windup and commit to a heading through recovery.
        if (seen && d<=3.2 && !reaction && (sword>18 || draw>.25)) {
            shield=20; reaction=105; enemyBlock=true; return;
        }
        const bool detour=(d<=2.05 || gap(enemy,horse)<=2.05) && !bladeClear(enemy,lastSeen);
        if (seen && d<=2.05 && lastSeen.z<=1.1 && !detour) { guardSword=57; return; }
        if (d<.2) return;
        const double stride=(seen?limit(.9+d-2.05,.8,3.1):1.6)*step;
        const Body start=enemy;
        // The sight line fits a narrower gap than the guard's shoulders.
        // Steer through the clear part of the arch, using only the last
        // observed position. Keep the real target for facing and contact.
        double heading=enemy.yaw;
        if(!detour && enemy.x*lastSeen.x<0 && std::abs(enemy.x)>=1.39){
            const double edge=std::copysign(1.39,enemy.x);
            const double crossing=enemy.y+dy*(edge-enemy.x)/dx;
            if(std::abs(crossing)>1.20)
                heading=std::atan2(limit(crossing,-1.12,1.12)-enemy.y,edge-enemy.x);
        }
        // When a parked horse occupies the approach, move around the nearer flank.
        const double flank=std::sin(enemy.yaw)*(horse.x-enemy.x)-std::cos(enemy.yaw)*(horse.y-enemy.y)>0?1.:-1.;
        // Near the broad side, forward-only attempts oscillate against the capsule.
        const double turns[]={0,.75*flank,1.4*flank,1.8*flank,2.2*flank,-.75*flank,-1.4*flank};
        for (double turn:turns) {
            if (!detour && std::abs(turn)>1.4) continue;
            Body next=enemy;
            next.x+=stride*std::cos(heading+turn); next.y+=stride*std::sin(heading+turn);
            if (freeFor(next,false)) { enemy=next; break; }
        }
        enemy.speed=gap(start,enemy)/step;
    }
    static double facing(const Body& a,const Body& b,double yaw) {
        const double d=gap(a,b);
        return d>.00001?((b.x-a.x)*std::cos(yaw)+(b.y-a.y)*std::sin(yaw))/d:0.;
    }
    bool hit(const Body& a,const Body& b,double yaw,bool rides,bool targetRides,bool shieldUp) const {
        const double reach=(rides?2.22:1.65)+(targetRides?.61:.39)+.19;
        if (gap(a,b)>reach || std::abs(a.z-b.z+(rides?.88:0)-(targetRides?.88:0))>1.56 ||
            facing(a,b,yaw)<.64 || (shieldUp && facing(b,a,b.yaw)>.32) || !visible(a,b)) return false;
        return bladeClear(a,b);
    }
    bool bladeClear(const Body& a,const Body& b) const {
        if (!mounted) for(int i=1;i<24;i++) {
            Body point{a.x+(b.x-a.x)*i/24.,a.y+(b.y-a.y)*i/24.};
            if (spine(horse,point)<.49 || gap(horse,point)<.61) return false;
        }
        return true;
    }
    void shoot(const Input& c) {
        for (auto& a:arrows) {
            if (a.life) continue;
            const double velocity=18+10*draw, flat=velocity*std::cos(c.pitch);
            a={player.x,player.y,player.z+(mounted?2.33:1.41),
               std::cos(c.yaw)*flat,std::sin(c.yaw)*flat,velocity*std::sin(c.pitch),
               87,34+int(std::round(30*draw))};
            --ammo; reload=52; draw=0; return;
        }
    }
    int fly() {
        int damage=0;
        for(auto& a:arrows) {
            if (!a.life) continue;
            // At most 4 cm between probes. World and horse precede the target.
            const double h=step/12.;
            for(int i=0;i<12;i++) {
                a.x+=a.vx*h; a.y+=a.vy*h; a.z+=a.vz*h-.5*9.81*h*h; a.vz-=9.81*h;
                const Body p{a.x,a.y,a.z};
                if (a.z<0 || !clear(a.x,a.y,0) ||
                    (!mounted && a.z<1.85 && (gap(horse,p)<.61 || spine(horse,p)<.49))) {
                    a.life=0; break;
                }
                if (distance(gap(enemy,p),a.z-limit(a.z,.39,1.45))<=.39) {
                    if (!enemyBlock || a.vx*std::cos(enemy.yaw)+a.vy*std::sin(enemy.yaw)>=-.32*distance(a.vx,a.vy))
                        damage+=a.damage;
                    a.life=0; break;
                }
            }
            if (a.life) --a.life;
        }
        return damage;
    }
    static bool inside(const Body& b) {
        return b.z<1.1 && b.x>=5 && b.x<=13 && std::abs(b.y)<=5;
    }
    void judge() {
        elapsed=++frame*step;
        if (!hp || !enemyHp) result=hp?1:enemyHp?2:6;
        else {
            const bool a=inside(player), b=inside(enemy);
            contested=a&&b;
            const int side=int(a)-int(b);
            capture=side?(side==owner?capture+1:1):0;
            hold=capture*step; owner=side;
            if (capture>=1800) result=side==1?3:4;
            else if (frame>=21600) result=5;
        }
        if (result) { cancel(); for(auto& a:arrows) a.life=0; }
    }
};
} // namespace Qala
