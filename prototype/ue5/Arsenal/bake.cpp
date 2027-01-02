// Tangent-space detail transfer and weathering for the two Qala Qapisi art props.
// Data convention: Blender metres, +V up. The loose and inserted magazines share one UV set.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstring>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>
#include <stdexcept>
using namespace std;
struct Vec{
 float x,y,z;
 float operator[](int i)const{return i==0?x:i==1?y:z;}
 Vec operator+(Vec b)const{return{x+b.x,y+b.y,z+b.z};}
 Vec operator-(Vec b)const{return{x-b.x,y-b.y,z-b.z};}
 Vec operator*(float b)const{return{x*b,y*b,z*b};}
 Vec operator*(Vec b)const{return{x*b.x,y*b.y,z*b.z};}
};
float dot(Vec a,Vec b){return a.x*b.x+a.y*b.y+a.z*b.z;}
Vec cross(Vec a,Vec b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
Vec unit(Vec a){return a*(1/sqrtf(1.e-21f+dot(a,a)));}
Vec lo(Vec a,Vec b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
Vec hi(Vec a,Vec b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
float sat(float a){return clamp(a,0.f,1.f);}
template<class T> vector<T> readfile(string path){
 ifstream in(path,ios::binary|ios::ate);if(!in)throw runtime_error(path);
 auto n=size_t(in.tellg());if(n%sizeof(T))throw runtime_error(path);
 vector<T> a(n/sizeof(T));in.seekg(0);in.read((char*)a.data(),n);return a;
}
struct High{Vec p,n;float m;};
struct Low{Vec p,n,t;float s,u,v,m,cavity,ao;};
struct Tri{High a,b,c;Vec mid;};
struct Box{Vec mn,mx;int a,b;bool leaf;};
vector<Tri> tris;vector<Box> boxes;
int build(int a,int b){
 Vec mn{10,10,10},mx{-10,-10,-10};int ix=boxes.size();boxes.push_back({});
 for(int j=a;j<b;j++){auto &q=tris[j];mn=lo(mn,lo(q.a.p,lo(q.b.p,q.c.p)));mx=hi(mx,hi(q.a.p,hi(q.b.p,q.c.p)));}
 bool leaf=b-a<=6;
 if(!leaf){
  Vec v=mx-mn;int axis=v.x>v.y?0:1;if(v.z>v[axis])axis=2;
  int h=(a+b)/2;nth_element(tris.begin()+a,tris.begin()+h,tris.begin()+b,[axis](const Tri& i,const Tri& j){return i.mid[axis]<j.mid[axis];});
  a=build(a,h);b=build(h,b);
 }
 boxes[ix]={mn,mx,a,b,leaf};return ix;
}
struct Ray{
 Vec p,n,inv,hit;float distance=0.00135f;int m;
 void visit(int i){
  const Box &b=boxes[i];Vec aa=(b.mn-p)*inv,bb=(b.mx-p)*inv;Vec v=lo(aa,bb),w=hi(aa,bb);
  if(max(max(v.x,v.y),max(v.z,-distance))>min(min(w.x,w.y),min(w.z,distance)))return;
  if(!b.leaf){visit(b.a);visit(b.b);return;}
  for(int j=b.a;j<b.b;j++){
   const Tri &q=tris[j];if(int(q.a.m)!=m)continue;
   Vec e=q.b.p-q.a.p,g=q.c.p-q.a.p,h=cross(n,g);float det=dot(h,e);
   if(det>-1e-13f)continue;
   Vec s=p-q.a.p;float u=dot(s,h)/det;if(u<0||u>1)continue;
   Vec r=cross(s,e);float f=dot(n,r)/det;if(f<0||u+f>1)continue;
   float t=abs(dot(g,r)/det);
   if(t<distance){Vec x=unit(q.a.n*(1-u-f)+q.b.n*u+q.c.n*f);if(dot(x,n)>.54f){hit=x;distance=t;}}
  }
 }
};
using U=unsigned char;
struct Map{U value,r,x,y;};
vector<Map> mats[8];
Map sample(int i,float u,float v){
 int n=i>=2&&i<=4?4096:1024;return mats[i][((int((16+v)*n)&(n-1))*n)+(int((16+u)*n)&(n-1))];
}
float noise(int a,int b){
 unsigned x=unsigned(a)*19349663u+unsigned(b)*73856093u;
 x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;
 return x/4294967295.f-.5f;
}
float wave(float x,float y){
 x+=13560;y+=17720;int a=int(x),b=int(y);x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y);
 return (noise(a,b)*(1-x)+noise(a+1,b)*x)*(1-y)+(noise(a,b+1)*(1-x)+noise(a+1,b+1)*x)*y;
}
struct Pixel{U ar,ag,ab,nx,ny,nz,ao,r,m,used;};
struct Mark{float x,y,ux,uy,len,width,intensity;};
vector<Mark> marks;
Vec pigments[]={{52,56,59},{36,38,40},{81,83,86},{129,132,131},{97,96,93},{15,15,15},{33,31,29},{122,62,28},{128,68,32},{98,48,26},{82,35,25},{57,40,45},{151,134,89},{219,204,162},{27,78,83},{92,65,47},{123,113,89},{84,56,59},{119,64,33}};
U quant8(float c){return U(clamp(c+.5f,0.f,255.f));}
static bool rpk=false;
void shade(Pixel &dst,Vec p,Vec n,Vec t,float handed,float ao,float curve,int id, long long& hits){
 Vec bit=unit(cross(n,t))*(handed<0?-1:1);t=unit(cross(bit,n))*(handed<0?-1:1);
 Ray ray{p,n,{1/(n.x+1e-18f),1/(n.y+1e-18f),1/(n.z+1e-18f)},n,.00135f,id};ray.visit(0);
 if(ray.distance<.00135f)++hits;
 Vec N=ray.hit;
 // Procedural dirt and patina are in object space. UV island rotation has no effect on grain.
 float x=p.x+.109f*p.y+(rpk?.12f:0),y=p.z+.3f*p.y;
 if(abs(n.x)>.78f){x=p.y+.53f;y=p.z+.117f;}
 else if(abs(n.z)>.78f){x=p.x;y=p.y+.49f;}
 float wide=wave(25*x,25*y),sm=wave(125*x,119*y),grit=wave(x*3220,y*3170);
 float fade=sat(.55f+1.1f*wide+.57f*sm+.67f*grit),sun=sat(n.z*.4f+.54f);
 float edge=sat((curve-.022f)*5.1f)*fade;
 float oil=sat(2.6f*wave(x*42+sm*.17f,y*34)-.27f);
 float dust=(.37f+.66f*sun)*sat((1-ao)*1.38f+.78f*sm+.64f*grit-.22f);
 float scratches=sat(6.f*(wave(x*57,y*3080+100*x)-.367f))*sat(sm+wide+.45f);
 scratches+=sat(9.f*(wave((x-y)*111,(y+x*.47f)*4210)-.38f))*fade;
 float finger=0;
 if(id<=4){
  for(const auto& k:marks){
   float u=(x-k.x)*k.ux+(y-k.y)*k.uy;
   float v=(y-k.y)*k.ux-(x-k.x)*k.uy;
   if(abs(u)>k.len||abs(v)>k.width)continue;
   if(k.intensity<0){
    float z=u*u/(k.len*k.len)+v*v/(k.width*k.width);
    finger+=sat((1-z)*1.8f)*sat(.66f+grit+sm)*(.42f+.58f*sinf(sqrtf(z)*91.f+u*400.f+sm));
   }else scratches+=k.intensity*(1-abs(u)/k.len)*(1-abs(v)/k.width);
  }
 }
 // Brush and wear follow the object. Every island gets the same physical finish.
 Vec rgb=pigments[id];float rough=.58f,metal=0;
 float du=0,dv=0;
 float broad=wave(11.8f*p.x+3.7f*p.y,16.f*p.z+10.f*p.y);
 float rub=sat(.36f+1.55f*broad+.94f*wide+.13f*sm);
 float pits=sat((wave(x*698,y*682)+.5f*sm+.19f*grit-.421f)*8);
 float chipped=sat(1.31f*wave(x*467,y*497)+.29f*grit+.42f*sm+.4f);
 float highlight=sat((curve-.019f)*5.2f)*(.36f+.64f*chipped)*(.61f+.39f*rub);
 float fine=wave(75*x+5*y,2270*y+18*x);
 if(id<=4||id==16){
  Map a=sample(0,x*2.41f,y*2.41f),b=sample(1,x*4.06f,-y*4.06f);
  float patina=(a.value-62.8f)*.0029f+(b.value-189.9f)*.0013f;
  float dry=sat(1.45f*sm+wave(249*x,185*y)+.33f*grit-.09f);
  float blue=sat(.32f+wave(54*x+3*y,42*y)+.59f*broad+.38f*rub);
  float milled=wave(48*x,2700*y+19*x)*.68f+fine*.48f;
  float peeling=sat((wave(240*x,340*y)+.55f*sm+.4f*wide-.31f)*5.f);
  float wear=sat(.98f*highlight+.80f*scratches+.06f*rub+.13f*peeling);
  float tone=clamp(1.f+.10f*wide+.16f*sm+.084f*grit+patina+.11f*broad+.08f*milled,.66f,1.36f);
  float rim=(id==2||id==3)?.58f:1.f;
  rgb=(rgb+Vec{6,8,12}*blue)*tone+Vec{97,94,88}*(wear*rim)+Vec{19,12,6}*(peeling*dry);
  rgb=rgb*(1.f-.19f*pits-.12f*sat(-5*curve));
  metal=clamp((id==1?.72f:.88f)+.11f*wear-.37f*dust-.14f*dry,.24f,.99f);
  rough=(id==1?.539f:id==3?.313f:.437f)+(a.r-90)*.0017f+(b.r-70)*.0011f+.111f*wide+.082f*sm+.049f*grit+.052f*dry-.109f*wear-.078f*oil-.115f*finger-.053f*rub+.059f*pits+.035f*milled;
  du=(a.x-128)*.0037f+(b.x-128)*.0021f+.016f*grit+.028f*pits;
  dv=(a.y-128)*.0037f+(b.y-128)*.0021f+.021f*grit-.072f*scratches+.028f*milled-.03f*pits;
 }else if(id>=7&&id<=9){
  // Continuous lengthwise grain, including the spine of the stock and both sides of the fore-end.
  const float u=p.x+(rpk?.30f:0.f);
  float g=p.z+.087f*p.y+.0019f*sinf(p.y*62.f)+.0065f*wave(u*6.f,p.z*14.f+p.y*6.f);
  g+=.006f*sinf(u*18.f+g*31.f)+.0028f*wave(u*23.f,g*58.f)+.0005f*wave(87*u,149*g);
  float w=g+.013f*u+.0016f*sinf(u*9.f+p.y*165.f+g*87.f);
  float sw=wave(u*6.f,w*99.f);
  float line=wave(29*u,880.f*w)+.36f*wave(60*u,w*1470.f);
  float pore=sat((line-.355f)*6.f)*sat(.67f+.7f*wide+.4f*grit);
  Map a=sample(2,u*1.06f+.315f,w*2.32f+.21f),b=sample(3,u*1.51f,w*1.95f+.061f),c=sample(4,w*1.84f,u*.88f);
  float d=(a.value-32)*.0053f+(b.value-55)*.0067f+(c.value-64)*.0029f;
  float amber=.5f+.5f*sinf(370.f*w+.76f*line+1.4f*sw);
  float fadeout=sat(1.07f*highlight+.55f*scratches+.48f*sat(rub+sat(.43f+.79f*sw+.76f*sm+.42f*grit)-1.15f));
  float tone=clamp(.904f+d+.072f*sm+.098f*wide+.057f*grit+.219f*sw-.12f*line-.129f*pore+.073f*amber,.39f,1.54f);
  rgb=rgb*Vec{tone,tone*tone*.37f+.60f*tone,tone*tone*.33f+.61f*tone}+Vec{57,54,41}*fadeout;
  rgb=rgb+Vec{16,6,2}*(.53f+sw);
  rough=.411f+clamp((a.r-66)*.0016f+(b.r-153)*.0011f,-.08f,.14f)+.082f*sw+.059f*sm+fadeout*.171f+grit*.041f+.146f*pore-.082f*rub;
  du=(a.x-128)*.0026f+(b.x-128)*.0019f+.014f*grit;
  dv=(a.y-128)*.0027f+(b.y-128)*.0024f+.022f*grit-.064f*scratches+.035f*line+.021f*pore;
 }else{
  auto a=sample(6,x*4.f,y*4.f);rgb=rgb*(1+.12f*sm+.15f*wide+.06f*grit)+Vec{38,37,36}*highlight;
  rough=(id==5||id==6?.69f:id==14?.154f:.44f)+.12f*sm+.082f*grit-.051f*rub;
  du=(a.x-128)*.00153f;dv=(a.y-128)*.00153f;
 }
 rgb=rgb*(.79f+.21f*ao-.056f*oil)+Vec{30,26,21}*dust;
 Vec grainU=unit(Vec{1,0,0}-n*n.x);
 if(abs(n.x)>.88f)grainU=unit(Vec{0,1,0}-n*n.y);
 Vec grainV=unit(cross(n,grainU));if(grainV.z<0.f)grainV=grainV*-1.f;
 Vec local=unit(N+grainU*du+grainV*dv);
 rough+=.124f*dust;N=unit(Vec{dot(local,t),dot(local,bit),max(.5f,dot(local,n))});

 dst={quant8(rgb.x),quant8(rgb.y),quant8(rgb.z),quant8(127.5f*(N.x+1)),quant8(127.5f*(N.y+1)),quant8(127.5f*(N.z+1)),quant8(255*ao),quant8(255*clamp(rough,.12f,.94f)),quant8(255*metal),1};
}


int main(int argc,char**argv){
 if(argc<2)return 2;const string folder="cache/"+string(argv[1])+"/";rpk=string(argv[1])=="rpk";
 const int n=argc>2?stoi(argv[2]):4096;
 for(int i=0;i<8;i++){mats[i]=readfile<Map>("cache/mat"+to_string(i)+".bin");int k=i>=2&&i<=4?4096:1024;if(int(mats[i].size())!=k*k)throw runtime_error("invalid map size");}
 auto h=readfile<High>(folder+"source.bin");auto a=readfile<Low>(folder+"surface.bin");
 for(int i=0;i<(int)h.size();i+=3)tris.push_back({h[i],h[i+1],h[i+2],(h[i].p+h[i+1].p+h[i+2].p)*(1/3.f)});
 build(0,int(tris.size()));
 marks={{.121f,.046f,.8f,.6f,.013f,.008f,-1},{.073f,.068f,.72f,-.69f,.009f,.006f,-1},{.142f,-.059f,.82f,.57f,.011f,.005f,-1}};
 for(int i=0;i<49;i++){
  float ang=noise(i,2)*1.35f;marks.push_back({noise(i,1)*.256f+.075f,noise(i,3)*.131f+.047f,cosf(ang),sinf(ang),.009f+.011f*noise(i,7),.00024f+.00019f*noise(i,4),.52f+.6f*noise(i,8)});
 }
 vector<Pixel> pixels(n*n);
 vector<vector<int>> lines(n);
 for(int i=0;i<(int)a.size();i+=3){
  float v=a[i].v,w=a[i+1].v,z=a[i+2].v;
  for(int j=max(0,int(min({v,w,z})*n));j<n&&j<=int(max({v,w,z})*n);j++)lines[j].push_back(i);
 }
 long long hits=0,used=0,over=0;
 #pragma omp parallel for schedule(dynamic,8) reduction(+:hits,used,over)
 for(int y=0;y<n;y++){
  for(int i:lines[y]){
   Low A=a[i],B=a[i+1],C=a[i+2];
   float det=(B.u-A.u)*(C.v-A.v)-(C.u-A.u)*(B.v-A.v);if(abs(det)<1.e-17f)continue;
   float v=(y+.5f)/n-A.v;
   for(int x=max(0,int(min({A.u,B.u,C.u})*n));x<n&&x<=int(max({A.u,B.u,C.u})*n);x++){
    float u=(x+.5f)/n-A.u;
    float b=(u*(C.v-A.v)-v*(C.u-A.u))/det,c=(v*(B.u-A.u)-u*(B.v-A.v))/det,d=1-b-c;
    if(min({b,c,d})<-.000001f)continue;
    Pixel &px=pixels[(n-1-y)*n+x];
    if(px.used){if(min({b,c,d})>.00001f)over++;continue;}
    used++;
    shade(px,A.p*d+B.p*b+C.p*c,unit(A.n*d+B.n*b+C.n*c),unit(A.t*d+B.t*b+C.t*c),A.s,A.ao*d+B.ao*b+C.ao*c,A.cavity*d+B.cavity*b+C.cavity*c,int(A.m),hits);
   }
  }
 }
 cout<<folder<<" pixels "<<used<<" projected "<<hits<<" overlaps "<<over<<endl;
 if(used<n*n/5||hits<used*.76)throw runtime_error("projection failure");
 // Ring-by-ring dilation prevents black seams in streamed mip levels.
 for(int r=1;r<=12;r++)for(int i=0;i<n*n;i++){
  if(pixels[i].used)continue;
  for(int j:{i-1,i+1,i-n,i+n})if(j>=0&&j<n*n&&pixels[j].used&&pixels[j].used<=r&&abs(i%n-j%n)<=1){
   pixels[i]=pixels[j];pixels[i].used=r+1;break;
  }
 }
 for(auto &p:pixels)if(!p.used)p={58,60,63,128,128,255,255,120,174,0};
 ofstream stream(folder+"atlas.bin",ios::binary);stream.write((const char*)pixels.data(),pixels.size()*sizeof(Pixel));
}

