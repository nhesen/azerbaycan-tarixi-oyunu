#include "../Source/QalaQapisi/QalaDuel.h"
#include <cstdio>
#include <cstdlib>
#include <random>
using Qala::Duel;
using Qala::Input;
static int checks=0;
static void check(bool ok,const char* what) {
    if(!ok){ std::fprintf(stderr,"FAIL %s\n",what); std::exit(1); }
    ++checks;
}
static void run(Duel& d,const Input& c,int ticks){
    for(int i=0;i<ticks;i++)d.tick(c);
}
int main() {
    Duel d; Input c;
    check(d.canMount() && !d.canDismount() && d.hp==140 && d.ammo==8,"start");
    // Turn right at spawn. The original wall-only sweep passed through
    // the saddle and put the horse between the hero and the camera.
    const double yaw=112.*std::acos(-1.)/180.;
    const Qala::Body eyes{d.player.x,d.player.y,1.55};
    const Qala::Body arm{-4.1*std::cos(yaw)-.53*std::sin(yaw),-4.1*std::sin(yaw)+.53*std::cos(yaw)};
    const double stop=d.cameraLimit(eyes,arm,false);
    check(stop>0.23 && stop<.32,"camera stops ahead of parked horse");
    check(d.cameraLimit(eyes,arm,true)==1 && d.cameraLimit({eyes.x,eyes.y,2.52},arm,false)==1,
          "saddle transfer and elevated camera remain clear");
    check(d.cameraLimit({-2,0,2.5},{4,0,3},false)<.4 &&
          d.cameraLimit(eyes,{0,0,-4},false)<.35,"gate and ground limit the arm");
    double extension=Duel::cameraFraction(1.,stop,1./60.);
    check(extension==stop && Duel::cameraFraction(stop,1.,0)==stop,"camera retracts immediately and freezes on pause");
    for(int i=0;i<12;++i)extension=Duel::cameraFraction(extension,1.,1./120.);
    check(std::abs(extension-stop-.4)<1e-8 && Duel::cameraFraction(extension,1.,.1)==1.,
          "camera returns progressively after clearing horse");
    c.mount=true; d.tick(c); check(d.mounted && d.player.x==d.horse.x,"saddle");
    d.tick(c); check(d.mounted,"seat lock");
    c={}; c.forward=1; c.run=true;
    run(d,c,50); check(d.player.speed>4 && !d.canDismount(),"unsafe dismount");
    run(d,{},42); check(d.canDismount(),"safe dismount");
    c={}; c.mount=true; d.tick(c); check(!d.mounted && d.horse.speed==0,"leave");
    d.reset(); c={}; c.jump=true; d.tick(c); check(d.player.z>0 && !d.canMount(),"jump");
    run(d,{},42); check(d.player.z==0 && d.canMount(),"land");
    d.reset(); c={}; c.forward=1;
    run(d,c,150); check(d.player.x>1,"through gate");
    d.reset(); d.player.y=9; run(d,c,175); check(d.player.x<=-1.39,"gate wall");
    d.reset(); d.player.y=9; c.run=true; run(d,c,150);
    const double wallX=d.player.x;
    check(d.player.speed==0 && wallX<=-1.39,"sprint stopped by gate wall");
    c.forward=-1; d.tick(c);
    check(d.player.x<wallX,"reverse immediately after sprinting into wall");
    d.reset(); d.player={-1.391,9}; c.forward=c.right=1; run(d,c,20);
    check(d.player.x<=-1.39 && d.player.y>9 && d.player.speed>0,"wall slide keeps tangential foot motion");
    c={};
    check(!Duel::clear(-.536,5.163,.39) && Duel::clear(0,1.2,.39) &&
          !Duel::clear(0,1.3,.39) && !Duel::clear(17.9,0,.39),"arena bounds");
    d.reset(); run(d,{},700); check(d.result==2 && !d.hp,"guard wins");
    Duel returned=d;
    returned.reset();
    check(!returned.result && returned.elapsed==0 && returned.hp==140,"return must wait for first tick");
    returned.tick({});
    check(!returned.result && returned.elapsed>0 && returned.canMount(),"first live duel after return");
    double end=d.elapsed; d.tick(c); check(d.elapsed==end,"freeze");
    d.reset(); c={}; c.block=true; run(d,c,600); check(d.hp==140,"guard frontal");
    c.yaw=3.14159; run(d,c,120); check(d.hp<140,"flanked");
    d.reset(); c={}; c.attack=true;
    run(d,c,650); std::printf("Duel %d/%d\n",d.hp,d.enemyHp);
    check(d.result==1 && d.enemyHp==0 && d.hp>0,"player wins");
    d.reset(); c={}; c.weapon=2; c.attack=true; run(d,c,60);
    check(d.ammo==8 && d.draw>.99,"draw");
    c.block=true; d.tick(c); check(d.ammo==8 && d.draw==0,"cancel");
    check(d.weapon==2 && !d.bowAim(),"block cancels bow sight without switching weapons");
    c.block=false; run(d,c,30);
    check(d.bowAim() && d.draw>0,"bow sight resumes after guard");
    c.weapon=1; c.attack=false; d.tick(c);
    check(!d.draw && d.ammo==8 && d.swing==0,"switch");
    d.reset(); c={}; c.weapon=2; c.attack=true; c.yaw=.0325; run(d,c,60);
    c.attack=false; d.tick(c); check(d.ammo==7 && d.arrows[0].life>0,"release");
    run(d,c,38); check(d.enemyHp==30 && !d.arrows[0].life,"ballistic hit");
    d.reset(); d.horse={-4,-.47}; c.attack=true; run(d,c,60);
    c.attack=false; run(d,c,40); check(d.enemyHp==94 && !d.arrows[0].life,"horse intercept");
    d.reset(); d.player={-6,1.01}; d.enemy={-6,-1.01}; d.horse={-6,0};
    d.tick({});
    check(!d.enemySwing && d.enemy.speed>0,"guard approaches instead of striking through parked horse");
    run(d,{},300);
    check(d.hp<140 && std::abs(d.enemy.x-d.horse.x)>1.17,"guard flanks parked horse to land hit");
    for(double side:{-1.,1.}){
        d.reset(); d.player={-1.8,1.7*side}; d.enemy.y=.03*side;
        d.tick({});
        check(d.enemy.speed>0,"target initially visible through arch");
        run(d,{},400);
        check(d.hp<140 && d.enemy.x<1.39,"guard clears gate jamb to reach visible target");
    }
    d.reset(); d.player.y=8; d.enemy.y=8; c.attack=true; c.yaw=0; run(d,c,60);
    c.attack=false; run(d,c,40); check(d.enemyHp==94 && !d.arrows[0].life && d.enemy.x==9,"wall intercept and occlusion");
    d.reset(); d.player={9,4}; d.enemy={-8,10}; run(d,{},1799);
    check(d.hold<30 && d.owner==1 && !d.result,"before capture");
    d.tick({}); check(d.result==3 && d.hold==30,"capture");
    d.reset(); d.player={-8,10}; run(d,{},1800); check(d.result==4,"lost court");
    d.reset(); d.player={8,1}; d.tick({}); check(d.contested && d.hold==0,"contest");
    d.reset(); d.player={-12,-8}; d.enemy={12,8}; run(d,{},21600);
    check(d.result==5 && d.elapsed==360,"timeout");
    d.reset(); check(!d.result && !d.elapsed && !d.hold && !d.mounted && !d.draw && !d.arrows[0].life,"reset");
    d.reset(); d.enemy={-5.15,-.47}; d.enemyHp=d.hp=29;
    run(d,{},11); c={}; c.attack=true; run(d,c,15);
    check(!d.enemyHp && !d.hp && d.result==6,"simultaneous contact");
    d.reset(); d.enemy={-5.15,-.47}; run(d,{},3); c.yaw=3.14159; run(d,c,15);
    check(d.enemyHp==94,"sword facing");
    d.reset(); d.enemy={-5.15,-.47}; d.tick({}); c.yaw=0; d.tick(c);
    c.yaw=3.14159; run(d,c,14); check(d.enemyHp==65,"sword direction locked");
    d.reset(); c={}; c.mount=true; d.tick(c); c={}; c.right=1; run(d,c,12);
    check(d.mounted && d.player.yaw>.4 && d.horse.yaw==d.player.yaw,"horse turning");
    // Mounted A/D steer the horse, they do not contribute lateral speed.
    for (double direction:{-1.,1.}) {
        d.reset(); c={}; c.mount=true; d.tick(c);
        c={}; c.forward=direction; run(d,c,72);
        const double speed=d.horse.speed;
        c.right=direction; run(d,c,6);
        check(std::abs(d.horse.speed-speed)<1e-8 && d.horse.yaw*direction>0,
              "steering does not brake a moving horse");
    }
    d.reset(); c={}; c.forward=c.right=1; run(d,c,16);
    check(std::abs(d.player.speed-3.45)<1e-8,"foot diagonal stays normalized");
    d.reset(); c={}; c.mount=true; d.tick(c); c={}; c.run=true; c.forward=1;
    run(d,c,100); check(d.player.x<-1.6 && d.mounted,"horse blocked by wall");
    d.reset(); c={}; c.weapon=2; c.attack=true; run(d,c,20); d.cancel(); c.attack=false;
    d.tick(c); check(d.ammo==8 && !d.draw,"pause cancels string");
    d.reset(); d.ammo=0; c.attack=true; run(d,c,20); c.attack=false; d.tick(c);
    check(!d.ammo && !d.draw && !d.arrows[0].life,"empty quiver");
    std::mt19937 generator(1453);
    for(int i=0;i<40000;i++){
        if(d.result) d.reset();
        const auto bits=generator();
        c.forward=int(bits%3)-1;c.right=int((bits/3)%3)-1;
        c.yaw=(int(bits%100)-50)/16.; c.pitch=(int(bits%61)-30)/50.;
        c.mount=bits%71==0;c.jump=bits%67==0;c.weapon=1+(bits%9==0);
        c.run=(bits&32)!=0;c.attack=(bits&1)!=0;c.block=(bits&2)!=0;
        d.tick(c);
        if(!Duel::clear(d.player.x,d.player.y,.39) || !Duel::clear(d.enemy.x,d.enemy.y,.39) ||
           d.ammo<0 || d.ammo>8 || d.hp<0 || d.enemyHp<0 || !std::isfinite(d.player.x+d.player.y+d.player.z)||
           (d.mounted && (d.horse.x!=d.player.x || d.horse.y!=d.player.y))) check(false,"fuzz");
    }
    std::printf("%d checks passed, 40000 deterministic stress ticks\n",checks);
}
