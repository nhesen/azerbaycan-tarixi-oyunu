#pragma once
#include <algorithm>
#include <cmath>

// Local, visual-only presentation. All translation is in camera-space cm.
// +X is camera forward, +Y is frame right. No aim or gameplay state.
namespace QalaInspect
{
struct Pose {
    double pitch,yaw,roll,x,y,z,scale;
};

inline double ease(double t)
{
    t=std::clamp(t,0.,1.);
    return t*t*(3.-2.*t);
}

struct Blend
{
    double position=0.,speed=0.;
    void advance(double target,double dt,double rate)
    {
        // Exact critically damped step preserves angular velocity if V
        // reverses halfway through a transition or the frame rate changes.
        const double d=position-target,v=speed+rate*d,e=std::exp(-rate*dt);
        position=target+(d+v*dt)*e;
        speed=(speed-v*dt*rate)*e;
    }
};

// These four authored clips apply the same rigid motion to the entire
// display prop. Sample the body basis instead of uploading a new skinned
// vertex buffer every frame. The articulated reload still uses mesh.pose.
struct Preview
{
    int mode=0;
    double seconds=0.,fade=0.;
    static constexpr double transition=.14;
    const char* clip()const
    {
        static constexpr const char* names[]={"","idle","walk","run","switch"};
        return names[mode];
    }
    template<class Mesh> static bool available(const Mesh& mesh)
    {
        return mesh.length("idle")>0 && mesh.length("walk")>0 &&
               mesh.length("run")>0 && mesh.length("switch")>0;
    }
    template<class Mesh> bool advance(const Mesh& mesh,double dt,bool cycle,bool cancel)
    {
        seconds+=dt;
        fade=std::max(0.,fade-dt);
        const bool finished=mode==4 && seconds>=mesh.length(clip());
        if(!cycle && !finished && !(cancel && mode))return false;
        mode=cancel || finished?0:(mode+1)%5;
        seconds=0.;
        fade=transition;
        return true;
    }
    // Follow the low point of the change gesture so it stays in the
    // inspection frame, especially in first person on wide screens.
    static double switchLift(double phase)
    {
        return 10.*ease(phase/.4)*ease((1.-phase)/.4);
    }
    double weight()const{return ease(1.-fade/transition);}
    template<class Mesh> float phase(const Mesh& mesh)const
    {
        const double duration=mesh.length(clip());
        return duration>0.?float(std::fmod(seconds,duration)/duration):0.f;
    }
    struct Basis
    {
        float p[3],x[3],y[3];
        template<class Mesh> bool sample(const Mesh& mesh,const char* name,float t)
        {
            constexpr float o[]={0,0,0},a[]={10,0,0},b[]={0,10,0};
            if(!mesh.point(name,t,1,o,p) || !mesh.point(name,t,1,a,x) ||
               !mesh.point(name,t,1,b,y))return false;
            float xx=0,yy=0,xy=0;
            for(int i=0;i<3;++i){
                x[i]=(x[i]-p[i])*.1f;
                y[i]=(y[i]-p[i])*.1f;
                xx+=x[i]*x[i];yy+=y[i]*y[i];xy+=x[i]*y[i];
            }
            return std::abs(xx-1)<.025f && std::abs(yy-1)<.025f && std::abs(xy)<.025f;
        }
    };
};

struct View
{
    Blend angle,arm;
    bool profile=false;
    void toggle(){profile=!profile;}
    void advance(double dt)
    {
        angle.advance(profile?1.:0.,dt,13.);
        arm.advance(profile?1.:0.,dt,11.);
    }
    Pose frame(double age,double phase,double aspect,bool shortModel,
               double profileScale,double profileOffset)const
    {
        const double wide=std::clamp(1.84/std::max(.2,aspect),.55,1.);
        const double breath=std::sin(1.52*age)+.17*std::sin(3.04*age-.48);
        const double drift=std::sin(1.1*age+.72)+.28*std::sin(.57*age);
        const double lift=ease(phase/.225)*ease((1.-phase)/.204);
        const double arc=ease((phase-.018)/.23)*ease((1.-phase)/.245);
        const double settle=std::exp(-9.*age);
        const double shoulder=angle.position-arm.position;
        // The first person pose leaves the rear outside the lower right
        // of the picture. During the clip the gloves roll into view.
        Pose hand{
            (shortModel?-3.:-4.4)+2.2*arc+.24*breath-9.*settle,
            (shortModel?-13.:-16.5)-(shortModel?15.:23.)*arc+.52*drift,
            -4.8+14.*lift+.49*std::sin(1.28*age-.55)+6.*settle,
            (shortModel?33.:35.)+8.8*lift+.08*breath,
            (shortModel?6.5:10.1)-3.6*lift+.12*drift,
            ((shortModel?-8.8:-11.1)+(shortModel?4.3:6.2)*lift+.15*breath-4.2*settle)*wide,
            (shortModel?.88:.725)*(.35+.65*wide)
        };
        Pose side{3.+.44*breath+1.7*arc,73.+1.9*drift-4.*arc,
                  -5.-3.*arc,46.,profileOffset*wide,
                  (-3.6+.17*breath+2.9*arc-4.2*settle)*wide,profileScale*wide};
        const auto mix=[](double a,double b,double f){return a+(b-a)*f;};
        return {
            mix(hand.pitch,side.pitch,angle.position)-7.*shoulder,
            mix(hand.yaw,side.yaw,angle.position),
            mix(hand.roll,side.roll,angle.position)+23.*shoulder,
            mix(hand.x,side.x,arm.position),
            mix(hand.y,side.y,arm.position)+6.*shoulder,
            mix(hand.z,side.z,arm.position)-7.*std::abs(shoulder),
            mix(hand.scale,side.scale,arm.position)
        };
    }
};
}
