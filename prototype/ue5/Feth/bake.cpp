// Offline, build-only diffuse irradiance probes for the 6v6 court.
// Requires Embree 4 and a C++17 compiler with OpenMP.
// For each grid point we fit first order spherical harmonics to incoming
// radiance from the actual scene. Trace two diffuse bounces and a shadow
// ray at each hit. Projecting on a clamped cosine at runtime lets moving
// soldiers and the ground use the same compact, directional irradiance field.
#include <embree4/rtcore.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <vector>
#include <omp.h>

struct Vec {
    float x,y,z;
    float dot(Vec q) const {return x*q.x+y*q.y+z*q.z;}
    Vec operator+(Vec v) const {return {x+v.x,y+v.y,z+v.z};}
    Vec operator*(float a) const {return {x*a,y*a,z*a};}
    Vec normalized() const {return *this * (1.f/std::sqrt(std::max(dot(*this),1.e-20f)));}
};
struct Triangle { Vec a,b,c; float reflectance; };
constexpr float pi=3.14159265358979323846f;
Vec sun;
RTCScene scene;
std::vector<Triangle> triangles;

void setup(RTCDevice device){
    scene=rtcNewScene(device);
    auto mesh=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
    size_t n=triangles.size();
    auto positions=static_cast<Vec*>(rtcSetNewGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,3*n));
    auto ids=static_cast<unsigned*>(rtcSetNewGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,n));
    for(size_t i=0;i<n;i++){
        const auto& face=triangles[i];
        positions[3*i]=face.a;
        positions[3*i+1]=face.b;
        positions[3*i+2]=face.c;
        for(int j=0;j<3;j++)ids[3*i+j]=3*i+j;
    }
    rtcCommitGeometry(mesh);
    rtcAttachGeometry(scene,mesh);
    rtcReleaseGeometry(mesh);
    rtcCommitScene(scene);
}

RTCRay ray(Vec p,Vec d){
    return {p.x,p.y,p.z,.0025f, d.x,d.y,d.z,0, 88.f,~0u,0,0};
}

float sample(Vec p,Vec d,Vec diffuse){
    float throughput=1.f, luminance=0.f;
    for(int i=0;i<3;i++){
        RTCRayHit q{};
        q.ray=ray(p,d);
        q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
        rtcIntersect1(scene,&q);
        if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID){
            // The upper and lower hemispheres represent sky and distant city.
            return luminance+throughput*(d.y<0?.18f:.84f+.32f*d.y);
        }
        if(i==2)return luminance+throughput*.18f;
        const auto& h=q.hit;
        Vec n=Vec{h.Ng_x,h.Ng_y,h.Ng_z}.normalized();
        if(n.dot(d)>0)n=n*(-1.f);
        p=p+d*q.ray.tfar+n*.003f;
        throughput*=triangles[h.primID].reflectance;
        float incidence=n.dot(sun);
        if(incidence>0){
            auto r=ray(p,sun);
            rtcOccluded1(scene,&r);
            if(r.tfar>0)luminance+=throughput*incidence*1.37f;
        }
        // Normal plus a uniform unit vector gives a cosine distribution.
        d=(n+diffuse).normalized();
    }
    return luminance;
}

int main(int argc,char** argv){
    if(argc!=5)return 2;
    std::ifstream input(argv[1],std::ios::binary|std::ios::ate);
    if(!input || input.tellg()<=0 || size_t(input.tellg())%sizeof(Triangle))return 3;
    triangles.resize(size_t(input.tellg())/sizeof(Triangle));
    input.seekg(0);
    if(!input.read(reinterpret_cast<char*>(triangles.data()),sizeof(Triangle)*triangles.size()))return 4;
    int samples=std::atoi(argv[4]);
    if(samples<4 || samples>65536)return 5;
    const float azimuth=(-43.f-std::atof(argv[3]))*pi/180, altitude=33.f*pi/180;
    sun={std::cos(altitude)*std::sin(azimuth),std::sin(altitude),std::cos(altitude)*std::cos(azimuth)};
    auto device=rtcNewDevice(nullptr);
    if(!device)return 6;
    setup(device);
    if(rtcGetDeviceError(device)!=RTC_ERROR_NONE)return 7;
    constexpr int width=160, height=48, depth=256;
    constexpr int plane=width*height;
    std::vector<uint8_t> data(width*height*depth*4);
    std::vector<Vec> paths(samples), bounce(samples);
    for(int k=0;k<samples;k++){
        float y=2*(k+.5f)/samples-1, a=k*2.39996323f;
        float r=std::sqrt(1-y*y);
        paths[k]={r*std::cos(a),y,r*std::sin(a)};
        auto random=[state=uint32_t(k+333)]() mutable {
            state=state*747796405u+2891336453u;
            uint32_t w=((state>>((state>>28)+4))^state)*277803737u;
            return ((w>>22)^w)*(1.f/4294967296.f);
        };
        y=2*random()-1;
        a=2*pi*random();
        r=std::sqrt(std::max(0.f,1-y*y));
        bounce[k]={r*std::cos(a),y,r*std::sin(a)};
    }
    std::fprintf(stderr,"%zu faces, %d probes x %d directions\n",triangles.size(),width*height*depth,samples);
    double t=omp_get_wtime();
    for(int z=0;z<depth;z++){
        #pragma omp parallel for schedule(dynamic,16)
        for(int i=0;i<plane;i++){
            Vec p={-14+(i%width+.5f)*.25f,(i/width+.5f)*.25f,-33+(z+.5f)*.25f};
            float average=0;
            Vec m{};
            for(int k=0;k<samples;k++){
                Vec d=paths[k];
                float value=sample(p,d,bounce[k]);
                average+=value;
                m=m+d*value;
            }
            // RGB = first moment, A = DC. Quantise to seven significant bits.
            auto pack=[](float v){return uint8_t(std::clamp(std::round(v*128.f),0.f,127.f)*2);};
            int offset=(z*plane+i)*4;
            data[offset]=pack(.5f+1.5f*m.x/samples);
            data[offset+1]=pack(.5f+1.5f*m.y/samples);
            data[offset+2]=pack(.5f+1.5f*m.z/samples);
            data[offset+3]=pack(average/samples);
        }
        if(z==0 || (z+1)%8==0)std::fprintf(stderr,"plane %d/%d  %.1fs\n",z+1,depth,omp_get_wtime()-t);
    }
    rtcReleaseScene(scene);
    rtcReleaseDevice(device);
    std::ofstream output(argv[2],std::ios::binary);
    output.write(reinterpret_cast<char*>(data.data()),data.size());
    return output?0:8;
}
