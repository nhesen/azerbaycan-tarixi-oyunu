// Execute the very same search inserted by adapter.py, with controlled substitutes
// for engine queries. Nothing here loads Unreal, meshes or a city package.
#include <algorithm>
#include <cassert>
#include <cmath>
#include <functional>
#include <iostream>
#include <vector>

using int32 = int;
constexpr int NAME_None=0, ECC_Pawn=1;
struct AActor {};
struct FQuat {
    double x=1,y=0;
    static const FQuat Identity;
};
const FQuat FQuat::Identity{};
struct FVector {
    double X=0,Y=0,Z=0;
    static const FVector ZeroVector;
    FVector operator+(FVector b) const {return {X+b.X,Y+b.Y,Z+b.Z};}
    FVector operator*(double n) const {return {X*n,Y*n,Z*n};}
    FQuat ToOrientationQuat() const {return {X,Y};}
    static double Dist2D(FVector a,FVector b){return std::hypot(a.X-b.X,a.Y-b.Y);}
    static double Dist(FVector a,FVector b){return std::hypot(Dist2D(a,b),a.Z-b.Z);}
};
const FVector FVector::ZeroVector{};
struct FTransform { FQuat facing; FVector at; };
struct FCollisionQueryParams {
    const AActor* ignored=nullptr;
    FCollisionQueryParams(int,bool,const AActor* host){assert(host);}
    void AddIgnoredActor(const AActor* person){ignored=person;}
};
struct FCollisionShape {
    static int MakeCapsule(float r,float h){assert(r==30 && h==90);return 1;}
};
struct Scene {
    const AActor* expected=nullptr;
    std::function<bool(FVector)> occupied=[](FVector){return false;};
    std::function<bool(FVector,FVector)> wall=[](FVector,FVector){return false;};
    bool OverlapBlockingTestByChannel(FVector p,FQuat,int ch,int,const FCollisionQueryParams& q) const {
        assert(ch==ECC_Pawn && expected==q.ignored);
        return occupied(p);
    }
    bool SweepTestByChannel(FVector a,FVector b,FQuat,int ch,int,const FCollisionQueryParams& q) const {
        assert(ch==ECC_Pawn && expected==q.ignored);
        return wall(a,b);
    }
};
struct ABakuDrivePawn: AActor {
    Scene world;
    std::function<bool(FVector&)> ground=[](FVector&){return true;};
    bool RoomBeside(const FTransform& frame,FVector local,FVector& at,const AActor* ignored, bool foot=false) const {
        assert(foot);
        assert(ignored==world.expected);
        at=frame.at+FVector{frame.facing.x*local.X-frame.facing.y*local.Y,
                           frame.facing.y*local.X+frame.facing.x*local.Y,51};
        return ground(at);
    }
};
template<class T> const T* Cast(const AActor* p){return static_cast<const T*>(p);}
struct SegmentData {FVector At; FVector Way{1,0,0}; double Aside=0; FVector QalaDelta{};};
struct Segments: std::vector<SegmentData> {
    using std::vector<SegmentData>::operator=;
    int Num() const {return static_cast<int>(size());}
};
struct UBakuHelp {
    Segments Lanes;
    ABakuDrivePawn host;
    const Scene* GetWorld() const {return &host.world;}
    const AActor* GetOwner() const {return &host;}
    bool QalaFootAhead(const FTransform&, const FVector&, const FVector&, const AActor*, double) const;
    bool QalaFootNear(const FVector&, FTransform&, const AActor*) const;
};
#include "../UE_Baki/QalaFoot.inl"

int main(){
    int count=0;
    auto check=[&](bool value){assert(value); ++count;};
    UBakuHelp h;
    FTransform out{{},{-1,0,0}};
    auto find=[&](){return h.QalaFootNear({},out,nullptr);};
    check(!find() && out.at.X==-1);
    // Preserve the old maximum of 256 centres plus both sides.
    for(double width : {0.,100.}){
        int attempts=0;
        h.host.ground=[&](FVector&){++attempts;return false;};
        h.Lanes.clear();
        for(int i=0;i<800;++i)h.Lanes.push_back({{10.*i,0,0},{1,0,0},width});
        check(!find() && attempts==768 && out.at.X==-1);
    }
    h.host={};
    h.Lanes={{{100,0,0}},{{200,0,0}}};
    h.host.ground=[](FVector& p){return p.X!=100;};
    check(find() && out.at.X==200 && out.at.Z==96);
    h.host={};
    h.Lanes={{{100,0,0}}};
    // A wall can be inside a sweep or exactly at a shared endpoint.
    for (const double wall : {249.0, 250.0, 251.0}) {
        h.host.world.wall=[wall](FVector a,FVector b){return a.X<wall && b.X>=wall;};
        check(find() && out.facing.x==-1);
    }
    h.host.world.wall=[](FVector,FVector){return true;};
    check(!find());
    h.host={};
    h.host.ground=[](FVector& p){return std::abs(p.X-100)<150;};
    check(!find()); // Drop at the second metre, in both directions.
    h.host.ground=[](FVector& p){if(p.X!=100)p.Z+=46;return true;};
    check(!find());
    h.host={};
    h.Lanes={{{0,0,0},{0,1,0},120}};
    h.host.world.occupied=[](FVector p){return p.X<=0;};
    check(find() && out.at.X==120 && out.facing.y==1);
    h.host={};
    h.Lanes={{{0,39950,0},{1,0,0},100}};
    h.host.world.occupied=[](FVector p){return p.Y<=39950;};
    check(!find()); // The only free side is outside the entrance radius.
    h.host={};
    h.Lanes={{{40000,0,0}},{{0,0,40500}},{{1,2,3},{0,0,0}}};
    check(!find());
    h.Lanes={{{999,0,0}},{{0,399,0}},{{0,400,0}}};
    check(find() && out.at.Y==399);
    AActor walking;
    h.host.world.expected=&walking;
    check(h.QalaFootNear({},out,&walking) && out.at.Y==400);
    h.Lanes={{{0,399,0}},{{4500,0,0}}};
    check(!h.QalaFootNear({},out,&walking) && out.at.Y==400);
    h.host={};
    h.Lanes.clear();
    for(int i=350;i>=1;--i)h.Lanes.push_back({{double(i),0,0}});
    check(find() && out.at.X==1);
    for(const FVector at: {FVector{-44767,42818,0},FVector{-76786,42473,0},FVector{-49481,-8861,0},
                           FVector{-94911,63394,0},FVector{654047,-666573,0}}){
        h.Lanes={{at+FVector{200,0,0}},{at+FVector{0,300,0}}};
        h.host.world.occupied=[&](FVector p){return p.X>at.X;};
        check(h.QalaFootNear(at,out,nullptr) && out.at.Y==at.Y+300);
        // Looking towards the pin, W is clear at the nearest street but
        // the first S, A or D step hits a wall. The next lane is 1 m farther.
        Scene saved = h.host.world;
        for(const FVector blocked : {FVector{0,25,0},FVector{-25,0,0},FVector{25,0,0}}){
            h.host.world={};
            const FVector first=at+FVector{0,700,0}, second=at+FVector{800,0,0};
            h.Lanes={{first},{second}};
            h.host.world.wall=[=](FVector,FVector b){
                return FVector::Dist2D(b,first+blocked)<.01;
            };
            check(h.QalaFootNear(at,out,nullptr) && out.at.X==second.X &&
                  out.at.Y==second.Y && out.facing.x==-1);
            // Never trade a safe forward route for one outside the local search.
            h.Lanes[1].At=at+FVector{901,0,0};
            check(h.QalaFootNear(at,out,nullptr) && out.at.Y==first.Y && out.facing.y==-1);
            h.Lanes[1].At=second;
            h.host.world.wall=[](FVector,FVector){return false;};
            h.host.ground=[=](FVector& v){return FVector::Dist2D(v, first+blocked)>.01;};
            check(h.QalaFootNear(at,out,nullptr) && out.at.X==second.X);
            h.host.ground=[](FVector&){return true;};
            check(h.QalaFootNear(at,out,nullptr) && out.at.Y==first.Y);
        }
        h.host.world=saved;
        // One-way streets contribute only one position per start. The
        // first clear one may lie just beyond 256 blocked centre points.
        h.Lanes.clear();
        for(int i=0;i<256;++i)h.Lanes.push_back({at+FVector{10.*(i+1),0,0}});
        h.Lanes.push_back({at+FVector{0,2600,0}});
        check(h.QalaFootNear(at,out,nullptr) && out.at.Y==at.Y+2600);
    }
    h.host={};
    h.Lanes={{{0,0,0}}};
    h.host.ground=[](FVector& p){return std::abs(p.X)<20 || std::abs(p.X)>80;};
    check(!find()); // Both exit directions have a gap between old 1 m samples.
    h.host.ground=[](FVector& p){return p.X<120 || p.X>180;};
    check(find() && out.facing.x==-1);
    h.host.ground=[](FVector& p){if(std::abs(p.X)==50)p.Z-=65;return true;};
    check(!find()); // A hidden step down, even though 1 and 2 m are level.
    h.host.ground=[](FVector& p){p.Z+=.17*p.X;return true;};
    check(find() && out.facing.x==1); // Uniform incline.
    h.host.ground=[](FVector& p){p.Z+=.52*p.X;return true;};
    check(!find()); // Preserve the maximum rise over a metre.
    h.host={};
    h.Lanes={{{0,400,0}},{{0,650,0}}};
    h.host.world.expected=&walking;
    h.host.ground=[](FVector& p){return p.Y>500 || std::abs(p.X)!=150;};
    check(h.QalaFootNear({},out,&walking) && out.at.Y==650);
    // An intermediate dip and rise can each be <45 cm from their own
    // endpoints but together exceed the allowed variation in half a metre.
    h.host={};
    h.Lanes={{{0,0,0}}};
    h.host.ground=[](FVector& p){
        if(std::abs(p.X)==75)p.Z-=32;
        if(std::abs(p.X)==125)p.Z+=32;
        return true;
    };
    check(!find());
    h.host.ground=[](FVector& p){
        if(p.X==75)p.Z-=32;
        if(p.X==125)p.Z+=32;
        return true;
    };
    check(find() && out.facing.x==-1);
    h.host.ground=[](FVector& p){p.Z+=.45*p.X;return true;};
    check(find()); // Exactly the inclusive 45 cm limit.
    h.host={};
    h.host.world.expected=&walking;
    // More than 256 lane starts inside the exclusion circle cannot
    // exhaust the rescue search. A valid lateral offset still counts.
    h.Lanes.clear();
    for(int i=1;i<=270;i++)h.Lanes.push_back({{double(i),0,0},{1,0,0},100});
    h.Lanes.push_back({{550,0,0}});
    check(h.QalaFootNear({},out,&walking) && out.at.X==550);
    h.Lanes.push_back({{0,300,0},{1,0,0},100});
    check(h.QalaFootNear({},out,&walking) && out.at.Y==400);
    // A narrow street remains usable. Avoid scanning the entire district
    // for an optional side exit. R still takes the first safe lane directly.
    h.host={};
    h.Lanes.clear();
    int candidates=0;
    for(int i=0;i<50;++i) h.Lanes.push_back({{0,700.+i,0}});
    h.host.world.occupied=[&](FVector){++candidates;return false;};
    h.host.world.wall=[](FVector a,FVector b){return b.Y>a.Y;};
    check(find() && out.at.Y==700 && out.facing.y==-1 && candidates==9);
    candidates=0;
    h.host.world.expected=&walking;
    check(h.QalaFootNear({},out,&walking) && out.at.Y==700 && out.facing.x==1 && candidates==1);
    h.host={};
    h.host.world.expected=&walking;
    // Each centre is at least 3 m away, but the 1 m offset is
    // perpendicular. Neither sidewalk clears the 4 m rescue minimum.
    h.Lanes.clear();
    for(int i=0;i<256;++i)h.Lanes.push_back({{300.+i*.25,0,0},{1,0,0},100});
    h.Lanes.push_back({{550,0,0}});
    check(h.QalaFootNear({},out,&walking) && out.at.X==550);
    h.Lanes.push_back({{240,0,0},{1,0,0},320});
    check(h.QalaFootNear({},out,&walking) && out.at.X==240 && out.at.Y==320);
    h.Lanes={{{0,-300,0},{1,0,0},100}};
    check(h.QalaFootNear({},out,&walking) && out.at.Y==-400);
    // The helper checks a 28 x 86 capsule at each sample, the walker needs
    // 30 x 90. A shallow crest fits under a 204 cm soffit only for the former:
    // 96 + 20 + 86 = 202, while the real top reaches 206 cm.
    h.host={};
    h.Lanes={{{0,0,0}}};
    h.host.ground=[](FVector& p){
        if(std::abs(p.X)==50)p.Z+=20;
        return true;
    };
    h.host.world.wall=[](FVector a,FVector b){
        return b.X>0 && std::max(a.Z,b.Z)+90>204;
    };
    check(find() && out.facing.x==-1);
    h.host.world.wall=[](FVector a,FVector b){return std::max(a.Z,b.Z)+90>204;};
    check(!find()); // Both approaches are too low above the crest.
    h.host.world.wall=[](FVector a,FVector b){return std::max(a.Z,b.Z)+90>210;};
    check(find() && out.facing.x==1); // Enough room for the walker.
    h.host={};
    int sweeps=0;
    h.host.world.wall=[&](FVector a,FVector b){
        ++sweeps;
        return std::abs(b.X-a.X)>25;
    };
    check(find() && sweeps==8);
    // Final placement on the left of a northbound host. The centre lane
    // stays open, but W at this offset would encounter a gap or a wall.
    h.host={};
    const FTransform frame{{0,-1},{0,0,45}};
    const FVector side{0,-155,0}, safe{-155,0,96};
    h.host.ground=[](FVector& p){return !(p.X==-155 && p.Y==-75);};
    check(!h.QalaFootAhead(frame,side,safe,nullptr,1.));
    check(h.QalaFootAhead(frame,side,safe,nullptr,-1.));
    h.host={};
    h.host.world.wall=[](FVector a,FVector b){return a.X==-155 && b.Y<=-100;};
    check(!h.QalaFootAhead(frame,side,safe,nullptr,1.));
    check(h.QalaFootAhead(frame,{},{0,0,96},nullptr,1.));
    // Reversed one-way direction must not reverse the street geometry.
    // The nearest point on this slope is (0, 700, 25), 25 cm higher
    // than the segment start. A different road starts only 7.1 m away.
    h.host={};
    h.Lanes={{{-250,700,0},{-1,0,0},0,{500,0,50}},{{0,710,0}}};
    check(find() && out.at.X==0 && out.at.Y==700 && out.at.Z==121);
    check(out.facing.x==0 && out.facing.y==-1); // Face the site on arrival.
    // An obstacle on the way to the landmark leaves a safe road heading.
    h.host.world.wall=[](FVector,FVector b){return b.Y<600;};
    check(find() && out.at.X==0 && out.at.Y==700 && out.facing.x==-1);
    h.host={};
    h.host.world.occupied=[](FVector p){return p.X==0;};
    check(find() && out.at.X==-250 && out.at.Y==700); // Keep the original fallback.
    // Beyond the last sample, clamp to the end. Never spawn on an extension.
    h.host={};
    h.Lanes={{{-300,400,50},{1,0,0},0,{200,0,-30}}};
    check(find() && out.at.X==-100 && out.at.Y==400 && out.at.Z==116);
    // An R rescue too near the street centre cannot use that projection.
    h.host.world.expected=&walking;
    h.Lanes={{{-400,100,0},{1,0,0},0,{500,0,0}}};
    check(h.QalaFootNear({},out,&walking) && out.at.X==-400 && out.at.Y==100);
    // At R the selected footpath must still point along the road, even
    // though the original position is reachable across the street.
    h.Lanes={{{-250,500,0},{-1,0,0},0,{500,0,0}}};
    check(h.QalaFootNear({},out,&walking) && out.at.X==0 && out.at.Y==500 && out.facing.x==-1);
    // A true 1:1 starting position uses horizontal distance to the map pin,
    // even when the nearest street is not near sea level.
    h.host={};
    h.Lanes={{{300,0,1600}},{{450,0,0}}};
    check(find() && out.at.X==300 && out.at.Z==1696);
    // The closest point can be in range even when the start is outside.
    h.Lanes={{{40100,0,0},{-1,0,0},0,{-400,0,0}}};
    check(find() && out.at.X==39700);
    h.Lanes={{{39900,0,3000},{1,0,0},0,{400,0,0}}};
    check(find() && out.at.X==39900 && out.at.Z==3096);
    h.Lanes={{{-40100,700,100},{1,0,0},0,{80200,0,400}}};
    check(find() && out.at.X==0 && out.at.Y==700 && out.at.Z==396);
    h.Lanes={{{40100,0,0},{-1,0,0},0,{-100,0,0}}};
    check(!find()); // The radius is strict.
    h.Lanes={{{-40100,0,45000},{1,0,0},0,{80200,0,-2000}}};
    check(!find()); // A projection cannot hide a bogus lane height.
    h.host.world.expected=&walking;
    h.Lanes={{{4400,0,2100},{1,0,0},0,{400,0,0}}};
    check(!h.QalaFootNear({},out,&walking)); // Rescue uses ground-relative 3D distance.
    std::cout<<count<<" synthetic pedestrian search checks passed. No engine run.\n";
}
