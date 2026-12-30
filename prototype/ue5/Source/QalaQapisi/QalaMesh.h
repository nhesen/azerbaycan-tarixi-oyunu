#pragma once
// QGM1/QAN1 produced by Tools/Convert.py and Anim.py. Little-endian binary32.
// Vertex positions in UE cm, nav boxes in game metres. Only the actors retain a bind pose.
#include <cstddef>
#include <cstdint>
#include <cmath>
#include <cstring>
#include <string>
#include <utility>
#include <vector>

namespace Qala {
struct Vertex {
    float x,y,z,nx,ny,nz,tx,ty,tz,sign,u,v;
    uint8_t color[4];
};
struct BindPoint {
    float p[9];
    uint8_t joint[4], weight[4];
};
struct Section {
    int material=0, tag=0;
    std::vector<Vertex> vertices;
    std::vector<int32_t> indices;
    std::vector<BindPoint> bind;
};
struct Box { float x,y,hx,hy; };
static_assert(sizeof(Vertex)==52 && sizeof(Box)==16 && sizeof(float)==4, "QGM1 layout mismatch");
struct Mesh {
    std::vector<Section> sections;
    std::vector<Box> boxes;

    bool load(const uint8_t* data, size_t size) {
        if (!data || size<16 || size>512u*1024u*1024u || std::memcmp(data,"QGM1",4)) return false;
        Bytes src{data+4,size-4};
        uint32_t groups=0, nbox=0, skinned=0;
        if (!src.get(groups)||!src.get(nbox)||!src.get(skinned)||
            !groups || groups>4096 || nbox>65536 || skinned>1 || nbox>src.left/16) return false;
        Mesh next;
        next.boxes.resize(nbox);
        if (nbox && !src.take(next.boxes.data(),nbox*16u)) return false;
        for (const auto& b:next.boxes)
            if (!bounded(b.x)||!bounded(b.y)||!bounded(b.hx)||!bounded(b.hy)||b.hx<=0||b.hy<=0) return false;
        next.sections.resize(groups);
        for (auto& s:next.sections) {
            uint32_t mid=0,tag=0,nv=0,ni=0;
            if (!src.get(mid)||!src.get(tag)||!src.get(nv)||!src.get(ni)||
                mid>65535 || tag>3 || !nv || !ni || ni%3u || nv>8000000 || ni>24000000 ||
                uint64_t(nv)*(skinned?60u:52u)+uint64_t(ni)*4u>src.left) return false;
            s.material=int(mid); s.tag=int(tag);
            s.vertices.resize(nv);
            if (!skinned) {
                if (!src.take(s.vertices.data(),size_t(nv)*sizeof(Vertex))) return false;
            } else {
                s.bind.resize(nv);
                for (uint32_t i=0;i<nv;++i) {
                    auto& b=s.bind[i];
                    if (!src.get(s.vertices[i]) || !src.take(b.joint,4) || !src.take(b.weight,4)) return false;
                    std::memcpy(b.p,&s.vertices[i],sizeof(b.p));
                    int sum=0;
                    for (int j=0;j<4;++j) {
                        const int ix=int(b.joint[j])+1;
                        if (ix>64) return false;
                        if (ix>next.required) next.required=ix;
                        sum+=b.weight[j];
                    }
                    if (sum!=255) return false;
                }
            }
            for (const auto& v:s.vertices) {
                if (!bounded(v.x)||!bounded(v.y)||!bounded(v.z)||!bounded(v.nx)||!bounded(v.ny)||
                    !bounded(v.nz)||!bounded(v.tx)||!bounded(v.ty)||!bounded(v.tz)||
                    !(v.sign==1.f||v.sign==-1.f)||!bounded(v.u)||!bounded(v.v)) return false;
            }
            s.indices.resize(ni);
            if (!src.take(s.indices.data(),size_t(ni)*4u)) return false;
            for (int32_t index:s.indices) if (uint32_t(index)>=nv) return false;
        }
        if (src.left) return false;
        *this=std::move(next);
        return true;
    }

    bool animate(const uint8_t* data, size_t size) {
        if (!required || !data || size<12 || size>64u*1024u*1024u || std::memcmp(data,"QAN1",4)) return false;
        Bytes src{data+4,size-4};
        uint32_t joints=0, count=0;
        if (!src.get(joints)||!src.get(count) || !count || count>256 ||
            joints<uint32_t(required) || joints>uint32_t(required)+1) return false;
        std::vector<Clip> fresh;
        fresh.reserve(count);
        for (uint32_t i=0;i<count;++i) {
            char name[32];
            Clip c;
            if (!src.get(name) || !src.get(c.seconds) || !src.get(c.frames) ||
                name[0]==0 || name[31]!=0 || !bounded(c.seconds) || c.seconds<=0 ||
                c.frames<2 || c.frames>src.left/(joints*48u)) return false;
            c.name=name;
            for (const auto& old:fresh) if (old.name==c.name) return false;
            c.values.resize(size_t(c.frames)*joints*12u);
            if (!src.take(c.values.data(),c.values.size()*4u)) return false;
            for (float x:c.values) if (!bounded(x)) return false;
            fresh.push_back(std::move(c));
        }
        if (src.left) return false;
        paletteSize=int(joints);
        clips=std::move(fresh);
        return true;
    }
    float length(const char* clip) const {
        const Clip* c=find(clip);
        return c?c->seconds:0.f;
    }
    const float* seat() const { return socket; }

    struct LegPhases { float phase[4],weight[4]; };
    struct Sample { const char* clip; float phase,weight; const LegPhases* legs=nullptr; };
    struct Pin {
        int joint;
        float origin[3],target[3];
    };
    // Sample one point in actor space without a second skin pass.
    bool point(const char* clip,float phase,int joint,const float* bind,float* out) const {
        const Clip* c=find(clip);
        if(!c || joint<0 || joint>=required || !bounded(phase) || !bind || !out)return false;
        const float cursor=(phase<0?0.f:phase>1?1.f:phase)*float(c->frames-1);
        const uint32_t lo=uint32_t(cursor), hi=lo+1<c->frames?lo+1:lo;
        const float* a=c->values.data()+(size_t(lo)*paletteSize+joint)*12;
        const float* b=c->values.data()+(size_t(hi)*paletteSize+joint)*12;
        for(int row=0;row<3;++row,a+=4,b+=4){
            const float start=dot3(a,bind)+a[3],end=dot3(b,bind)+b[3];
            out[row]=start+(end-start)*(cursor-float(lo));
        }
        return true;
    }
    void pose(const char* clip, float phase, const float* extra=nullptr,const Pin* pin=nullptr) {
        const Sample sample{clip,phase,1.f};
        blend(&sample,1,extra,pin);
    }
    // Interpolate the small joint palette (including the saddle socket)
    // before skinning. Even interrupted transitions visit each vertex once.
    void blend(const Sample* samples,int count,const float* extra=nullptr,const Pin* pin=nullptr) {
        if (!samples || !paletteSize) return;
        if (extra) for (int k=0;k<12;++k) if (!bounded(extra[k])) return;
        float palette[65][12];
        float total=0;
        const size_t stride=size_t(paletteSize)*12u;
        for(int i=0;i<count;++i){
            const auto& s=samples[i];
            if(!bounded(s.weight)||s.weight<0||s.weight>1)return;
            if(!s.weight)continue;
            const Clip* c=find(s.clip);
            if(!c || !bounded(s.phase))return;
            total+=s.weight;
            const float amount=s.weight/total;
            auto mix=[&](int first,int end,float t,float alphaMix){
                const float cursor=(t<0?0.f:t>1?1.f:t)*float(c->frames-1);
                const uint32_t lo=uint32_t(cursor), hi=lo+1<c->frames?lo+1:lo;
                const float alpha=cursor-float(lo);
                const float* a=c->values.data()+lo*stride+first*12;
                const float* b=c->values.data()+hi*stride+first*12;
                for(int j=first;j<end;++j){
                    float* m=palette[j];
                    for(int k=0;k<12;++k){
                        const float value=a[k]+(b[k]-a[k])*alpha;
                        m[k]=alphaMix==1.f?value:m[k]+(value-m[k])*alphaMix;
                    }
                    a+=12;b+=12;
                }
            };
            if(s.legs){
                // horse.anim: four chains of five bones, separate from the saddle.
                if(required<28)return;
                mix(0,8,s.phase,amount);
                for(int j=0;j<4;++j){
                    const float w=s.legs->weight[j];
                    if(!bounded(s.legs->phase[j]) || !bounded(w) || w<0 || w>1)return;
                    // Keep the existing idle/trot contribution (1-amount)
                    // while sharing the walk weight between two phases.
                    const float alt=amount*w;
                    if(alt<1)mix(8+j*5,13+j*5,s.phase,(amount-alt)/(1-alt));
                    if(alt>0)mix(8+j*5,13+j*5,s.legs->phase[j],alt);
                }
                mix(28,paletteSize,s.phase,amount);
            }else mix(0,paletteSize,s.phase,amount);
        }
        if(!total)return;
        for (int j=0;j<paletteSize;++j) {
            float* m=palette[j];
            if (extra) {
                float tmp[12];
                for (int row=0;row<12;row+=4) for(int col=0;col<4;++col) {
                    tmp[row+col]=extra[row]*m[col]+extra[row+1]*m[col+4]+extra[row+2]*m[col+8]+
                                 (col==3?extra[row+3]:0.f);
                }
                std::memcpy(m,tmp,sizeof(tmp));
            }
        }
        if (paletteSize>required) std::memcpy(socket,palette[paletteSize-1],sizeof(socket));
        // Pin target is relative to the saddle. Joint weights spread the
        // correction along the leather without moving the bridle or socket.
        if(pin && paletteSize>required && pin->joint>=0 && pin->joint<required){
            for(int row=0;row<12;row+=4){
                float* m=palette[pin->joint]+row;
                m[3]=dot3(socket+row,pin->target)+socket[row+3]-dot3(m,pin->origin);
            }
        }
        for (auto& s:sections) {
            for (size_t i=0;i<s.bind.size();++i) {
                const BindPoint& p=s.bind[i];
                // Most vertices, including both human meshes, use a single transform.
                const float* m=palette[p.joint[0]];
                float weighted[12];
                if (p.weight[0]!=255) {
                    for (int k=0;k<12;++k) weighted[k]=0;
                    for (int j=0;j<4;++j) if (p.weight[j]) {
                        const float w=float(p.weight[j])*(1.f/255.f);
                        const float* part=palette[p.joint[j]];
                        for(int k=0;k<12;++k) weighted[k]+=w*part[k];
                    }
                    m=weighted;
                }
                Vertex& v=s.vertices[i];
                v.x=dot3(m,p.p)+m[3]; v.y=dot3(m+4,p.p)+m[7]; v.z=dot3(m+8,p.p)+m[11];
                v.nx=dot3(m,p.p+3); v.ny=dot3(m+4,p.p+3); v.nz=dot3(m+8,p.p+3);
                if (!unit(v.nx,v.ny,v.nz)) {v.nx=0; v.ny=0; v.nz=1;}
                v.tx=dot3(m,p.p+6); v.ty=dot3(m+4,p.p+6); v.tz=dot3(m+8,p.p+6);
                const float d=v.tx*v.nx+v.ty*v.ny+v.tz*v.nz;
                v.tx-=v.nx*d; v.ty-=v.ny*d; v.tz-=v.nz*d;
                if (!unit(v.tx,v.ty,v.tz)) {
                    if (std::abs(v.nz)<.8f) {v.tx=-v.ny; v.ty=v.nx; v.tz=0;}
                    else {v.tx=v.nz; v.ty=0; v.tz=-v.nx;}
                    unit(v.tx,v.ty,v.tz);
                }
            }
        }
    }
private:
    struct Bytes {
        const uint8_t* ptr;
        size_t left;
        bool take(void* out,size_t n) {
            if (left<n) return false;
            std::memcpy(out,ptr,n); ptr+=n; left-=n; return true;
        }
        template<class T> bool get(T& t) { return take(&t,sizeof(t)); }
    };
    struct Clip {
        std::string name;
        float seconds=0;
        uint32_t frames=0;
        std::vector<float> values;
    };
    std::vector<Clip> clips;
    int required=0, paletteSize=0;
    float socket[12]={1,0,0,0,0,1,0,0,0,0,1,0};
    const Clip* find(const char* name) const {
        if (name) for (const auto& clip:clips) if (clip.name==name) return &clip;
        return nullptr;
    }
    static bool bounded(float x) {
        // Inspect exponent bits so a build with fast-math still rejects NaNs.
        uint32_t bits;
        std::memcpy(&bits,&x,4);
        return (bits&0x7fffffffu)<0x4b800000u;
    }
    static float dot3(const float* a,const float* b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
    static bool unit(float& x,float& y,float& z) {
        const float d=x*x+y*y+z*z;
        if (!(d>1.e-12f)) return false;
        const float f=1.f/std::sqrt(d); x*=f; y*=f; z*=f; return true;
    }
};
} // namespace Qala
