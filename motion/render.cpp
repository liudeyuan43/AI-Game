// Offline orthographic renderer. All rigs are posed in model space; +X forward, +Z up.
#include <cmath>
#include <algorithm>
#include <vector>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <string>
using namespace std;
extern "C" size_t WebPEncodeRGBA(const uint8_t*,int,int,int,float,uint8_t**);
extern "C" void WebPFree(void*);
constexpr double TAU=6.28318530718, PI=TAU*.5;
struct V{
 double x=0,y=0,z=0;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(double a)const{return {x*a,y*a,z*a};}
 double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 double len()const{return sqrt(dot(*this));}
 V norm()const{return *this*(1/max(1e-10,len()));}
 V yaw(double a)const{return {x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z};}
 V pitch(double a)const{return {x*cos(a)-z*sin(a),y,z*cos(a)+x*sin(a)};}
};
constexpr V X{1,0,0},Y{0,1,0},Z{0,0,1};
constexpr int dark=0x15142a, ink=0x0a0a17, white=0xfbf4dc, tooth=0xffda9b, steel=0x8098c6,
 blue=0x415b93, navy=0x253457, red=0xc4293e, orange=0xff7730, glow=0x1000000, fire=0x1ff9125,cyan=0x141eaff;
V rgb(int c){return {double(c>>16&255),double(c>>8&255),double(c&255)};}
double sn(double n){return sin(TAU*n);}
double co(double n){return cos(TAU*n);}
double unit(double n){return clamp(n,0.,1.);}
double fract(double t){return t-floor(t);}
double ease(double n){n=unit(n);return n*n*(3-2*n);}
struct Pixel{double depth=-10000;V color;bool lit=false;};
const int SS=2;
#ifdef FALL_POSE
V fallPose(V);
#endif
struct Frame{
 int n; double unitPx,ca,sa;vector<Pixel> buf;
 void reset(int size,double width,double angle){
  n=size*SS;unitPx=n/width;ca=cos(angle);sa=sin(angle);buf.assign(n*n,{});
 }
 V project(V v){
  #ifdef FALL_POSE
  v=fallPose(v);
  #endif
  double x=ca*v.x-sa*v.y, y=sa*v.x+ca*v.y,z=v.z-.4;
  return {n*.5+x*unitPx,n*.5+(y*.56-z*.82849)*unitPx,(y*.82849+z*.56)*unitPx};
 }
 V shade(int col,V normal){
  if(col&glow)return rgb(col);
  V N=normal.norm();
  if(N.z<0)N=N*(-1);
  double up=max(0.,-N.y),key=N.dot({-.49,-.78,.39}),rim=max(0.,N.dot({.83,-.44,.1}));
  double diffuse=.48+.61*max(0.,key)+.13*up+.11*rim;
  double gloss=pow(max(0.,N.dot({-.34,-.56,.756})),18.);
  V C=rgb(col)*diffuse+V{4,6,16}*(1-max(0.,key))+V{75,94,102}*gloss+V{83,59,43}*pow(rim,5.);
  return C;
 }
 void tri(V a,V b,V c,int col){
  a=project(a);b=project(b);c=project(c);
  V u=b-a,v=c-a,N=u.cross(v);
  if(abs(N.z)<1e-6)return;
  int l=max(0,(int)min({a.x,b.x,c.x})),r=min(n-1,(int)max({a.x,b.x,c.x})),
      t=max(0,(int)min({a.y,b.y,c.y})),d=min(n-1,(int)max({a.y,b.y,c.y}));
  V color=shade(col,N);
  double inv=1/N.z;
  for(int y=t;y<=d;y++)for(int x=l;x<=r;x++){
   double px=x+.5-a.x,py=y+.5-a.y;
   double f=(px*v.y-py*v.x)*inv,g=(u.x*py-u.y*px)*inv;
   if(f>=-1e-7&&g>=-1e-7&&f+g<=1.0000001){
    double z=a.z+f*u.z+g*v.z;auto& p=buf[y*n+x];
    if(z>=p.depth)p={z,color,bool(col&glow)};
   }
  }
 }
 void resolve(uint8_t* dst,int stride){
  for(int y=0;y<n;y+=SS)for(int x=0;x<n;x+=SS){
   V c{};int k=0;
   for(int j=y;j<y+SS;j++)for(int i=x;i<x+SS;i++){
    Pixel p=buf[j*n+i];bool empty=p.depth<-100;
    if(i<2||i>=n-2||j<2||j>=n-2)continue;
    double occ=0,bright=0,edge=0;
    for(int d:{-2,2,-2*n,2*n}){
     const Pixel& q=buf[j*n+i+d];double diff=q.depth-p.depth;
     if(diff>3)occ+=1;
     if(diff<-6)edge+=1;
     if(q.lit)bright+=1;
    }
    if(empty&&occ==0)continue;
    if(empty)c=c+V{8,8,17};
    else if(p.lit)c=c+p.color*1.12;
    else c=c+p.color*(1-.18*occ)+V{9,10,15}*(edge*.7)+V{24,16,10}*bright;
    k++;
   }
   auto out=dst+stride*(y/SS)+(x/SS)*4;
   if(k){out[0]=clamp(c.x/k,0.,255.);out[1]=clamp(c.y/k,0.,255.);out[2]=clamp(c.z/k,0.,255.);out[3]=(k*255)/(SS*SS);}
  }
 }
} frame;
void quad(V a,V b,V c,V d,int col){frame.tri(a,b,c,col);frame.tri(a,c,d,col);}
void poly(V o,V size,int col,double pitch=0,double yaw=0,int n=9,int h=6,double cut=1){
 V prev[24]{};
 auto bend=[cut](double v){return cut==1?v:copysign(pow(abs(v),cut),v);};
 for(int j=0;j<=h;j++){
  double phi=(j/(double)h-.5)*PI;
  V row[24];
  for(int k=0;k<n;k++){
   double a=(k+.5)/n*TAU;
   V q{size.x*bend(cos(a)*cos(phi)),size.y*bend(sin(a)*cos(phi)),size.z*bend(sin(phi))};
   row[k]=o+q.pitch(pitch).yaw(yaw);
  }
  if(j)for(int k=0;k<n;k++){int b=(k+1)%n;quad(prev[k],prev[b],row[b],row[k],col);}
  copy(row,row+n,prev);
 }
}
void plate(V o,V r,int col,double tilt=0,double yaw=0){poly(o,r,col,tilt,yaw,8,6,.47);}
void orb(V o,double r,int col){poly(o,{r,r,r},col,0,0,8,5);}
void rod(V a,V b,double r,double s,int col,int n=7){
 V u=(b-a).norm(),v=u.cross(abs(u.z)>.95?Y:Z).norm(),w=u.cross(v);
 V last=v;
 for(int k=1;k<=n;k++){
  V next=v*co(k/double(n))+w*sn(k/double(n));
  quad(a+last*r,a+next*r,b+next*s,b+last*s,col);
  if(s>.001)frame.tri(b,b+last*s,b+next*s,col);
  frame.tri(a,a+last*r,a+next*r,col);last=next;
 }
}
void claw(V a,V b,V c,double r,int color,int tip=tooth){
 rod(a,b,r,.62*r,color);rod(b,c,.65*r,0,tip);
}
void eyes(V o,double sep,double size,int c=fire,double slant=-.2){
 for(int s:{-1,1}){
  V at=o+Y*(sep*s);
  poly(at,{size*.67,size*1.2,size*.83},ink,slant,.8*s,7,5);
  poly(at+V{.34,.27*s,0}*size,{size*.55,size,size*.54},c,slant,.8*s,8,4);
 }
}
// Stance has a constant ground speed. Swing lifts the heel before extending the foot.
struct Step{double x,z,tilt;};
Step step(double phase,double travel,double lift,double stance=.46){
 double p=fract(phase);
 if(p<stance)return {travel*(.5-p/stance),0,0};
 double u=(p-stance)/(1-stance);
 return {travel*(ease(u)-.5-.15*sin(TAU*u)),lift*sin(PI*u)*(.94+.25*cos(PI*u)),sin(PI*u)*(-.32-.57*cos(PI*u))};
}
V knee(V hip,V ankle,V forward,double length){
 V u=(ankle-hip).norm();
 return (hip+ankle)*.5+(forward-u*forward.dot(u)).norm()*sqrt(max(.0004,length*length-(ankle-hip).dot(ankle-hip)*.25));
}
double gaitBob(double p){return .032*cos(TAU*2*p+.35);}
void legs(double p,bool idle){
 double bob=idle?0:gaitBob(p);
 V center{0,0,.398+bob};
 for(int s:{-1,1}){
  Step f=idle?Step{.085*s,0,.0}:step(p+(s==1?.5:0),.455,.154,.42);
  V hip=center+V{0,s*.081,0};
  V ankle{f.x,s*(idle?.127:.086),.078+f.z};
  V mid=knee(hip,ankle,{1,s*.18,0},.219);
  rod(hip,mid,.084,.073,navy);
  rod(hip*.8+mid*.2,mid*.75+hip*.25,.088,.08,blue);
  rod(mid,ankle,.082,.064,dark);
  rod(mid*.85+ankle*.15,ankle*.8+mid*.2,.087,.075,blue);
  plate(mid+X*.047,{.057,.079,.068},steel,-.28);
  plate(ankle+V{.039,0,-.024}.pitch(f.tilt),{.118,.077,.053},navy,f.tilt);
  plate(ankle+V{.087,0,-.024}.pitch(f.tilt),{.077,.076,.043},steel,f.tilt);
  plate(ankle+V{.04,0,-.064}.pitch(f.tilt),{.124,.079,.018},ink,f.tilt);
 }
 poly(center,{.126,.172,.09},navy);
 plate(center+Z*.038,{.12,.17,.042},dark);
 plate(center+V{.12,0,.037},{.03,.062,.032},steel);
}
#include "strike.inc"
#include "squad.inc"
void ranger(double p,double swing=-1){
 if(job){ally(p,swing);return;}
 // Two tails of the scarf ripple after the helmet, behind a raised collar.
 for(int s:{-1,1}){
  V prev{-.065,s*.065,.725};
  for(int i=1;i<=7;i++){
   double u=i/7.;
   V next{-.065-u*(s>0?.59:.49),s*.065+u*(s*.043+.09*sn(p-u*.6)),.725-u*(s>0?.18:.31)+u*.072*sn(p-u*.82)};
   V thick=Z*(.058*(1-.8*u*u));
   quad(prev+thick,prev-thick,next-thick,next+thick,s>0?0xe02a38:0xa11436);
   rod(prev+thick,next+thick,.012,.01,0xff4839,4);prev=next;
  }
 }
 plate({-.09,0,.605},{.118,.143,.157},navy);
 plate({-.19,0,.606},{.048,.125,.128},blue);
 for(int i=-1;i<2;i++)plate({-.24,0,.6+i*.055},{.012,.084,.013},fire);
 poly({.008,0,.583},{.164,.19,.176},blue,.06,0,10,7,.65);
 plate({.126,0,.623},{.052,.163,.094},steel,.1);
 plate({.18,0,.618},{.018,.069,.022},cyan);
 for(int s:{-1,1}){
  V shoulder{.012,s*.182,.651},elbow{.103,s*.239,.507},hand{s>0?.25:.36,s>0?.132:.02,.576};
  if(swing>=0&&s<0){elbow={-.104,-.31,.537};hand={.075,-.304,.523};}
  if(swing==-2){} else if(swing>=0&&s>0)sword(swing);
  else{
  rod(shoulder,elbow,.088,.076,navy);orb(elbow,.079,dark);
  rod(elbow,hand,.085,.067,blue);orb(hand,.071,dark);
  }
  plate(shoulder,{.128,.091,.104},blue,.18);
  plate(shoulder+V{0,s*.013,.056},{.132,.096,.065},steel,.1);
  plate(shoulder+Y*(s*.095),{.053,.018,.047},navy);
  plate(shoulder+Y*(s*.11),{.033,.01,.012},white);
 }
 poly({.004,0,.745},{.19,.194,.067},red);
 poly({.015,0,.849},{.166,.172,.162},steel,.05,0,12,8,.72);
 plate({.092,0,.853},{.119,.164,.118},navy,.11);
 plate({.018,0,.959},{.117,.14,.065},0xabc8f3);
 for(int s:{-1,1}){
  rod({.02,s*.128,.845},{.02,s*.19,.845},.087,.075,blue);
  rod({.02,s*.19,.845},{.02,s*.195,.845},.045,.04,cyan);
 }
 plate({.171,0,.865},{.065,.16,.081},ink,.08);
 plate({.195,0,.873},{.053,.15,.05},fire,.06);
 plate({.236,0,.88},{.017,.107,.018},0x1fff890);
 plate({.194,0,.777},{.045,.108,.038},blue);
 if(swing>=0||emptyHands)return;
 plate({.333,.095,.656},{.196,.074,.072},dark);
 plate({.346,.095,.697},{.165,.075,.05},steel);
 plate({.36,.095,.637},{.148,.078,.031},blue);
 for(int k=0;k<3;k++)plate({.318+k*.047,.095,.653},{.014,.08,.022},cyan);
 rod({.476,.095,.666},{.62,.095,.666},.059,.05,navy);
 rod({.565,.095,.666},{.629,.095,.666},.071,.066,steel);
 rod({.627,.095,.666},{.637,.095,.666},.052,.049,dark);
}
void crawler(double p,int kind){
 bool spider=kind==0,acid=kind==3;
 int shell=spider?0x394a91:acid?0x688431:0x9e3031, trim=spider?0x608ce1:acid?0xbbce35:0xe65325;
 int sac=spider?0x4d78be:acid?0xa2ee12:0xff7d19;
 double bob=.022*sn(2*p);
 V back{-.139,.025*co(p),.329+bob},head{.214,-.026*co(p),.255-bob};
 for(int s:{-1,1})for(int k=0;k<4;k++){
  double u=(k-1.5)/1.5;
  Step f=step(p+.5*(k+(s>0))+.07*k,.27,.137,.53);
  V hip{.17*u,.15*s,.254+bob};
  V mid{.36*u+f.x*.58,s*(.453-.105*abs(u)),.405+f.z*.8-.05*u};
  V toe{.46*u+f.x,s*(.625-.23*abs(u)),.01+f.z};
  rod(hip,mid,.068,.052,navy);
  orb(mid,.055,trim);
  claw(mid,mid*.57+toe*.43+Y*(s*.073),toe,.071,shell,spider?steel:tooth);
 }
 poly(back,{.334,.289,.236},shell);
 for(int k=0;k<3;k++){
  double u=k-1.;
  V c=back+V{u*.155,0,.098-.027*u*u};
  if(spider){
   poly(c,{.189,.27-.04*u*u,.11},k==1?trim:shell,-.34);
   rod(c+Z*.052,c+V{-.19,0,.184},.083,.003,trim);
  }else for(int s:{-1,1}){
   V o=c+V{0,.126*s,.035};
   orb(o,.14,sac);orb(o+V{.025,s*.055,.095},.045,acid?0x1deff45:0x1ffb12e);
   if(!acid)rod(o+Y*(s*.019),o+V{-.105,s*.11,.233},.073,0,0x732236);
  }
 }
 poly(head,{.2,.209,.168},shell,-.19);
 eyes(head+V{.15,0,.035},.092,.061,acid?0x1bfff22:fire);
 for(int s:{-1,1}){
  V jaw=head+V{.138,s*.099,-.049};
  claw(jaw,jaw+V{.119,s*.035,-.023},jaw+V{.165,s*(-.065+.055*sn(p)),-.145},.061,trim);
  if(spider)orb(head+V{.09,s*.165,.04},.028,fire);
 }
}
void raptor(double p){
 V hip{-.087,0,.381+.05*co(p*2)},chest=hip+V{.168,-.035*sn(p),.117};
 V tail=hip;
 for(int j=1;j<=7;j++){
  double u=j/7.;V q=hip+V{-.628*u,u*.199*sn(p-.38*u),.109*sn(u*.89)-.096*u};
  rod(tail,q,.107*(1.1-u),.107*(1.02-u),0xb02b41);tail=q;
 }
 for(int s:{-1,1}){
  Step f=step(p+(s>0?.5:0),.422,.175,.375);
  V h=hip+Y*(s*.094),foot{f.x,s*.119,.054+f.z},heel=foot+V{-.104,0,.128},joint=knee(h,heel,X,.202);
  rod(h,joint,.112,.078,red);orb(h,.116,red);
  rod(joint,heel,.073,.046,0x761931);rod(heel,foot,.049,.064,red);
  poly(foot+X*.046,{.13,.075,.057},0xab2636,f.tilt);
  for(int k:{-1,1})rod(foot+V{.1,k*.036,0},foot+V{.227,k*.052,-.04}.pitch(f.tilt),.032,0,tooth);
  V elbow=chest+V{-.057+.066*sn(p)*s,.152*s,-.117},hand=elbow+V{.136,.01*s,-.031};
  rod(chest+Y*(s*.083),elbow,.067,.038,red);claw(elbow,hand,hand+V{.046,0,-.09},.04,0xd94433);
 }
 poly(hip+V{.089,0,.082},{.263,.144,.139},red,.45);
 V h=chest+V{.186,0,.095+.019*sn(p)};
 rod(chest,h,.121,.125,red);
 for(int j=0;j<6;j++){
  V q=h+V{-.094*j,0,.059-.053*j};rod(q,q+V{-.165,0,.14},.064,0,0xee6030);
 }
 poly(h,{.196,.143,.127},0xd9333a,-.2);
 plate(h+V{.105,0,-.051},{.137,.116,.061},red,-.21);
 rod(h+V{.028,0,-.07},h+V{.211,0,-.175+.035*co(2*p)},.071,.044,0x751834);
 eyes(h+V{.076,0,.032},.106,.043);
 for(int s:{-1,1})for(int k=0;k<3;k++){
  V q=h+V{.104+.052*k,s*.093,-.089};rod(q,q-Z*.061,.018,0,tooth);
 }
}
void brute(double p,bool boss){
 int scale=boss?0xa61e37:0x67627b,base=boss?0x5c142c:0x3f4058,edge=boss?0xe83a32:0x9a91a7;
 V b{0,.043*sn(p),.455+.038*co(p*2)},h=b+V{.195,0,.178};
 poly(b,{.23,.26,.252},base);
 for(int s:{-1,1}){
  double phase=p+(s>0?.5:0);
  Step f=step(phase,.318,.11,.57);
  V hip=b+V{-.088,.136*s,-.121},toe{-.14+f.x,.182*s,.082+f.z},k=knee(hip,toe,X,.189);
  rod(hip,k,.113,.097,base);orb(k,.113,scale);rod(k,toe,.111,.097,base);
  plate(toe,{.139,.12,.088},scale,f.tilt);
  V shoulder=b+V{-.035+.053*sn(phase),s*.276,.114+.048*sn(phase)};
  Step g=step(phase+.5,.39,.19,.52);
  V fist{.205+g.x,s*(.372+.031*sn(phase)),.143+g.z};
  V elbow=shoulder*.53+fist*.47+V{-.125,.075*s,0};
  rod(shoulder,elbow,.141,.105,base);rod(elbow,fist,.132,.139,scale);
  plate(shoulder,{.207,.188,.157},scale,.34);
  plate(shoulder+Z*.091,{.181,.152,.074},edge,.29);
  rod(elbow*.8+fist*.2,elbow*.7+fist*.3,.14,.14,fire);
  plate(fist,{.157,.136,.132},base,.15);
  for(int j=-1;j<2;j++){
   V o=fist+V{.083,.081*j,.026};
   plate(o,{.091,.047,.095},scale,-.27);
   if(boss)claw(o,o+V{.112,0,.016},o+V{.181,0,-.141},.054,orange);
  }
  if(boss){
   V root=h+V{-.058,s*.113,.046};
   claw(root,root+V{-.149,s*.118,.122},root+V{-.07,s*.2,.301},.087,0x5c2336,0xffab72);
   for(int j=0;j<2;j++)rod(shoulder+X*(j*.105),shoulder+V{-.158+.129*j,s*.14,.288},.084,0,0xe84539);
  }
  for(int j=0;j<3;j++)plate(b+V{.199,s*.079,.052-.067*j},{.046,.103,.022},j==0?edge:fire,-.27,.45*s);
 }
 for(int j=0;j<3;j++)plate(b+V{-.156,0,-.041+.1*j},{.142,.213,.085},j==1?base:scale);
 plate(h,{.147,.157,.142},scale,-.23);
 plate(h+V{.12,0,-.04},{.092,.117,.095},base);
 eyes(h+V{.135,0,.044},.078,.05);
 for(int s:{-1,1})rod(h+V{.212,s*.076,-.088},h+V{.239,s*.096,.017},.035,0,tooth);
}
void floater(double p){
 V head{.032,0,.574+.044*sn(p)};
 for(int j=0;j<9;j++){
  double a=j/9.;V prev=head+V{co(a),sn(a),0}*.157;
  for(int k=1;k<=8;k++){
   double u=k/8.,amp=.159+.23*u+.101*sn(p-.71*u+2*a),phase=a+.1*u*sn(p+a);
   V q=head+V{co(phase)*amp-.108*u,sn(phase)*amp,-.435*u+.091*u*sn(2*a+p-u*.52)};
   rod(prev,q,.066*(1.12-u),.066*(1.04-u),k==5?0xec75ee:0x9933b0,6);prev=q;
  }
 }
 poly(head,{.26,.241,.212},0x812993);
 for(int j=0;j<3;j++)poly(head+V{-.091*j,0,.056},{.097,.246-.019*j,.193-.019*j},j%2?0xc554e9:0x9831c9,-.38);
 V o=head+X*.182;
 orb(o,.178,ink);orb(o+X*.035,.154,0x1ff65e3);
 poly(o+X*.172,{.036,.039,.122},dark);
}
void mantis(double p){
 V b{-.077,0,.375+.026*sn(2*p)},c=b+V{.159,0,.178},h=c+V{.104,0,.145};
 poly(b-X*.114,{.244,.134,.147},0x226680,.46);
 rod(b,c,.079,.122,0x59c0d0);
 for(int s:{-1,1}){
  for(int j=0;j<2;j++){
   Step f=step(p+.5*(j+(s>0)),.34,.14);
   V mid=b+V{-.23+.336*j,.228*s,.091+f.z*.3};
   V toe{-.324+.556*j+f.x,.36*s,.01+f.z};
   rod(b,mid,.054,.045,0x489cb9);claw(mid,mid*.53+toe*.47,toe,.056,0x69cfe2,navy);
  }
  V elbow=c+V{-.075+.066*s*co(p),s*.229,.099},blade=elbow+V{.193,s*.067,.026+.072*sn(p)*s};
  rod(c,elbow,.062,.067,0x246da3);rod(elbow,blade,.057,.099,0x4189bb);
  V mid=blade+V{.166,.029*s,-.192},end=blade+V{.124+.113*co(p)*s,.012*s,-.445};
  claw(blade,mid,end,.106,0x6aeeff,0x97faff);
  rod(blade+X*.048,mid+X*.061,.049,.024,white);
  rod(h,h+V{-.237,.124*s,.172},.064,0,0x56bcea);
 }
 poly(h,{.121,.154,.113},0x3785af,-.18);eyes(h+X*.092,.077,.051,cyan);
}
void worm(double p){
 V head{},prev{};
 for(int j=0;j<=8;j++){
  double u=j/8.;V q{-.457+.754*u-.047*sn(p-u),.086*sn(p-.73*u),.163+.343*u*u+.078*u*sn(p-.72*u)};
  double r=.123+.107*u+.019*sn(p-u);
  poly(q,{r*.83,r,r},j%2?0x9b574d:0xb57957,.65);
  if(j<7)for(int s:{-1,1}){
   orb(q+V{0,s*r*.7,r*.69},.045,0xb0dc29);
   rod(q,q+V{-.088,s*r*1.32,0},.048,.003,0x602738);
  }
  head=q;
 }
 V mouth=head+X*.134;
 poly(mouth,{.108,.197,.191},0x45112c);
 for(int j=0;j<13;j++){
  V a{0,co(j/13.),sn(j/13.)};rod(mouth+a*.187+X*.039,mouth+a*(.068+.028*sn(p))+X*.139,.048,0,tooth);
 }
}
void bat(double p){
 V b{0,0,.461+.053*sn(p)};
 poly(b,{.169,.134,.165},0x702285,.49);
 for(int s:{-1,1}){
  V root=b+V{0,s*.081,.044},elbow=root+V{.047,s*.188,.201*co(p)},wrist=elbow+V{.014,s*.094,.182*co(p-.12)};
  V last=b-X*.115;
  for(int j=0;j<=4;j++){
   double u=j*.25;
   V tip=wrist+V{-.369+.465*u,s*(.031+u*.285),-.199+.211*co(p-.23)+.177*u};
   V sag=(last+tip)*.5+V{.045,-.044*s,.061};
   quad(wrist,last,sag,tip,j%2?0xbd2368:0xed4288);
   rod(wrist,tip,.026,.006,0x661854);
   last=tip;
  }
  rod(root,elbow,.049,.039,0x89297a);rod(elbow,wrist,.039,.028,0x943056);
  rod(b+X*.104,b+V{.092,s*.142,.273},.063,0,0xb13383);
  rod(b,b+V{-.101,s*.081,-.186},.041,.012,navy);
 }
 V h=b+X*.14;orb(h,.134,0x8d257a);eyes(h+V{.106,0,.018},.074,.048,0x1ff527c);
 for(int s:{-1,1})rod(h+V{.1,s*.061,-.057},h+V{.13,s*.045,-.164},.031,0,white);
}
void rhino(double p){
 V b{-.093,0,.341+.052*co(2*p)};
 for(int s:{-1,1})for(int j:{-1,1}){
  Step f=step(p+(s==j?.5:0),.323,.119,.46);
  V h=b+V{j*.211,s*.128,0},toe{-.093+j*.229+f.x,s*.178,.075+f.z},mid=knee(h,toe,X*j,.178);
  rod(h,mid,.106,.077,0x785445);rod(mid,toe,.067,.083,navy);
  plate(toe,{.102,.09,.082},0x765740,f.tilt);orb(h,.129,0xcd8523);
 }
 poly(b,{.375,.248,.215},0x975e32);
 for(int i=0;i<4;i++){
  V c=b+V{-.227+.143*i,0,.066+.014*i};
  plate(c,{.12,.23+.017*i,.132+.018*i},0xefab33,-.48);
  rod(c,c+V{-.137,0,.236},.068,0,0xffdd64);
 }
 V h=b+V{.404,0,.014+.057*sn(2*p)};
 plate(h,{.155,.189,.164},0xc37d26,-.35);
 plate(h+V{.129,0,-.055},{.122,.145,.092},0x8d5942);
 eyes(h+V{.147,0,.043},.116,.046,fire);
 claw(h+X*.148,h+V{.251,0,.191},h+V{.345,0,.389},.103,0xffc857,white);
}
void ghost(double p){
 V b{-.034,.038*sn(p),.403+.052*co(2*p)},c=b+V{.155,0,.23};
 rod(b,c,.071,.126,0x9f8ba9);
 for(int s:{-1,1}){
  Step f=step(p+(s>0?.5:0),.455,.18,.38);
  V h=b+Y*(s*.077),toe{f.x-.029,s*.114,.054+f.z},k=knee(h,toe,X,.24);
  rod(h,k,.082,.049,0xdbcddd);rod(k,toe,.051,.031,0x8e7eac);
  poly(toe,{.101,.051,.045},0xd0bace,f.tilt);
  V sh=c+Y*(s*.113),elbow=sh+V{-.113+.173*sn(p)*s,.086*s,-.188},hand=elbow+V{.203,.014*s,-.091-.117*sn(p)*s};
  rod(sh,elbow,.062,.036,0xd2c6ea);rod(elbow,hand,.048,.034,0xb7a4c5);
  for(int j=-1;j<=1;j++)claw(hand,hand+V{.064,.043*j,-.029},hand+V{.092,.057*j,-.173},.022,white,0x99c6e6);
  for(int j=0;j<3;j++)rod(sh-Z*(.081*j),sh+V{-.269,.041*s,.109-.112*j+.059*s*sn(p)},.052,0,0xe3dbfa);
 }
 V h=c+V{.115,0,.111};poly(h,{.133,.122,.152},0xe8e0f1,-.59);eyes(h+V{.108,0,-.014},.066,.046,cyan);
}
void enemy(int i,double p){
 switch(i){
 case 0:case 3:case 5:crawler(p,i);break;
 case 1:raptor(p);break;
 case 2:case 11:brute(p,i==11);break;
 case 4:floater(p);break;
 case 6:mantis(p);break;
 case 7:worm(p);break;
 case 8:bat(p);break;
 case 9:rhino(p);break;
 case 10:ghost(p);break;
 }
}
struct Atlas{
 int size,w,h;vector<uint8_t> data;
 Atlas(int cell,int cols,int rows):size(cell),w(cell*cols),h(cell*rows),data(w*h*4){}
 void finish(int x,int y){frame.resolve(&data[(y*w+x)*size*4],w*4);}
 void save(const char* name){
  uint8_t* out=nullptr;auto len=WebPEncodeRGBA(data.data(),w,h,w*4,88,&out);
  FILE* f=fopen(name,"wb");fwrite(out,1,len,f);fclose(f);WebPFree(out);
 }
};
#include "eclipse.inc"
int main(int argc,char**){
 Atlas swing(192,16,16),end(144,12,12);
 for(int d=0;d<16;d++)for(int k=0;k<16;k++){
  double u=k/15.,yaw=.6+.99*ease(u/.23)-3.21*ease((u-.23)/.51)+1.05*ease((u-.74)/.26);
  frame.reset(192,4.68,d*TAU/16+yaw*.55);ranger(.86*u,u);swing.finish(k,d);
 }
 swing.save("motion/slash.webp");
 for(int d=0;d<12;d++)for(int k=0;k<12;k++){
  frame.reset(144,1.82,d*TAU/12);warden(k/12.);end.finish(k,d);
 }
 end.save("motion/eclipse.webp");
 if(argc>1)return 0;
 Atlas hero(96,17,32),bugs(64,48,36),lord(128,12,12);
 for(int d=0;d<16;d++)for(int k=0;k<=16;k++){
  frame.reset(96,1.55,d*TAU/16);legs(k/16.,k==16);hero.finish(k,d);
 }
 for(int d=0;d<32;d++)for(int k=0;k<8;k++){
  frame.reset(96,1.55,d*TAU/32);ranger(k/8.);hero.finish(k+(d%2)*8,16+d/2);
 }
 hero.save("motion/hero.webp");
 for(int i=0;i<12;i++)for(int d=0;d<12;d++)for(int k=0;k<12;k++){
  bool boss=i==11;
  frame.reset(boss?128:64,1.72,d*TAU/12);enemy(i,k/12.);
  if(boss)lord.finish(k,d);else bugs.finish(i%4*12+k,i/4*12+d);
 }
 bugs.save("motion/bugs.webp");lord.save("motion/boss.webp");return 0;
}
