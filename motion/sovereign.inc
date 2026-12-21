// Articulated bosses. Direction +X, vertical +Z. Shared walk, wing and jaw cycles.
void sovereignRig(int id,double p){
 const int metal=0x272238,edge=0xffcd78,bone=0xffebc6;
 const int skins[]={0x9c2527,0x284387,0x49202a,0xe19629,0x563982,0x9c532e,0x1c6868,0x611728,0x531932,0x51266e};
 const int lights[]={0x1ff8128,cyan,hot,0x1ffffab,0x1c5aaff,fire,mint,hot,0x1ff2345,0x1fd80ff};
 int a=skins[id-55],e=lights[id-55],trim=id==56||id==59||id==64?0xadceff:gold;
 double w=sn(p),u=co(p);
 V c{0,0,.40+.033*sn(p*2)},head=c+V{.082,0,.246};
 auto ray=[&](V q,V v,double r,int col){
  rod(q,q+v*.58,r,r*.62,col,5);rod(q+v*.58,q+v,r*.62,.001,e,5);
 };
 auto mask=[&](V q,double k,bool dragon){
  poly(q,V{.151,.165,.166}*k,a,.18,0,8,6,.75);
  plate(q+X*(.121*k),V{.062,.138,.089}*k,ink);
  for(int s:{-1,1}){
   V cheek=q+V{.126,.126*s,.024}*k;
   rod(cheek+Z*.062*k,q+X*.182*k,.048*k,.022*k,trim);
   rod(cheek+X*.035*k,q+V{.184,.04*s,-.019}*k,.021*k,.016*k,e);
   V h=q+V{-.018,.106*s,.078}*k;
   claw(h,h+V{-.095,.128*s,.045}*k,h+V{-.115,.148*s,.237}*k,.066*k,trim,bone);
  }
  if(dragon){
   plate(q+V{.19,0,-.055}*k,V{.114,.088,.047}*k,a);
   plate(q+V{.184,0,-.135+.028*sn(p+q.y)}*k,V{.104,.078,.027}*k,metal);
   for(int s:{-1,1})for(int j=0;j<3;j++){
    V t=q+V{.14+j*.062,.067*s,-.077}*k;
    rod(t,t-Z*.057*k,.018*k,.001,bone);
   }
   orb(q+V{.157,0,-.101}*k,.055*k,e);
  }else ray(q+V{.164,0,-.031}*k,{.025*k,0,-.098*k},.052*k,trim);
 };
 auto halo=[&](V center,double r,int count){
  for(int j=0;j<count;j++){
   auto v=[&](int k){double t=k/double(count)+p*.0;return V{0,co(t),sn(t)};};
   V d=v(j),o=center+d*r;
   rod(o,center+v(j+1)*r,.017,.017,trim);
   ray(o,d*(.075+.082*(j%2)+.015*w),.030,a);
  }
 };
 auto wings=[&](V root,double size){
  for(int s:{-1,1}){
   V prev=root;
   for(int j=0;j<8;j++){
    const double flap=.128*sn(p-j*.026);
    V v=root+V{-.18-.038*j,s*(.81-.043*j),.413-.084*j+flap}*size;
    V joint=root+V{-.052*j,.36*s,.15-.037*j+flap*.5}*size;
    quad(root,joint,v,prev,j%2?metal:a);
    rod(joint,v,.054*size,.006,trim);
    rod(joint+Z*.019,v+Z*.015,.019,.001,e);prev=v;
   }
  }
 };
 auto legs=[&](int n){
  for(int s:{-1,1})for(int j=0;j<n;j++){
   double x=(j-(n-1)*.5)*(.58/n);
   auto f=step(p+(s>0?.5:0)+j*.45,.26,.115);V q{x+f.x*.35,s*(n==1?.18:.41),.235+f.z},z{x*1.45+f.x,s*(n==1?.214:.58),.04+f.z};
   rod(c,q,.126,.082,metal);plate(q,{.12,.097,.123},a);claw(q,q*.5+z*.5+X*.09,z,n==1?.114:.076,a,trim);
  }
 };
 if(id==55){
  legs(4);poly(c,{.32,.37,.214},a);mask(c+X*.19,1.2,false);
  for(int s:{-1,1}){
   V q=c+V{.256+.08*w*s,.469*s,.041+.059*u};
   rod(c,q,.143,.108,metal);poly(q,{.19,.145,.162},a);
   for(int j:{-1,1}){
    V mid=q+V{.128,.123*j,.13},end=q+V{.245,j*(.044+.039*u),.244};
    claw(q,mid,end,.117,a,edge);rod(q+Z*.096,mid+Z*.04,.018,.011,fire);
   }
   for(int j=0;j<4;j++)ray(c+V{-.19+j*.11,s*.213,.09},{-.11,s*.103,.24+.025*j},.064,trim);
  }return;
 }
 if(id==61){
  V o=c+Z*(.093+.03*w);
  orb(o,.306,metal);orb(o+X*.138,.235,e);orb(o+X*.183,.177,0x10b399);poly(o+X*.341,{.038,.041,.151},ink);
  orb(o+V{.357,.05,.062},.027,white);
  for(int j=0;j<18;j++){
   V v{.21*sn(j*.33),co(j/18.),sn(j/18.)};
   ray(o+v*.207,v*(.26+.15*(j%2)+.05*sn(j/6.+p)),.095,j%2?a:sea);
  }
  for(int j=0;j<24;j++){
   auto path=[&](double k){double t=k/24.+p;return o+V{.53*sn(t),.62*co(t),.195*sn(t)};};
   rod(path(j),path(j+1),.012,.012,trim);if(j%6==0)orb(path(j),.05,e);
  }return;
 }
 if(id==62){
  legs(3);poly(c,{.29,.28,.21},a);wings(c,.99);
  for(int j=-2;j<=2;j++){
   V q=c+V{.177+.078*sn(p+j*.18),j*.231,.454-.141*abs(j)+.044*co(p+j*.23)};
   V last=c;
   for(int h=1;h<=6;h++){
    double k=h/6.;V z=c*(1-k)+q*k-X*(.142*sin(k*PI));
    rod(last,z,.116-.009*h,.114-.009*h,h%2?a:metal);
    ray(z-X*.046,{-.13,0,.06},.034,trim);last=z;
   }
   mask(q,j?.69:.94,true);
  }return;
 }
 if(id==56){
  wings(c+Z*.12,1);poly(c,{.24,.185,.26},a);
  mask(head,1.09,false);ray(head+X*.124,{.193,0,-.122},.076,trim);
  for(int j=-2;j<=2;j++)ray(c-X*.13,{-.38,.085*j,-.231+.072*u},.068,a);
  for(int s:{-1,1})claw(c,c+V{0,s*.189,-.189},c+V{.181,s*.16,-.24},.077,trim,bone);
  return;
 }
 bool caster=id==58||id==59||id==64;
 if(!caster)legs(1);else{
  c.z+=.08*w;head.z+=.08*w;halo(head-X*.22,.283,16);
  for(int j=0;j<12;j++){
   V v=X.yaw(j*TAU/12);
   V b=c+v*.175+Z*.03;
   rod(b,c+v*(.24+.054*sn(p+j*.25))-Z*.38,.09,.023,j%2?metal:a);
  }
 }
 if(id==64||id==63)wings(c,id==64?1:.89);
 poly(c,{.21,caster?.184:.286,.258},metal);
 for(int j=0;j<4;j++)plate(c+V{.084,0,.12-j*.066},{.14,.258-.029*j,.048},j%2?a:0x403247);
 mask(head,caster?.96:1.14,false);
 for(int s:{-1,1}){
  V sh=c+V{0,s*(caster?.226:.314),.125},el=sh+V{.061,s*.114,-.151+.066*s*w},f=el+V{.189+.057*s*u,s*.042,(caster?.153:-.103)+.097*w*s};
  rod(sh,el,.105,.084,a);rod(el,f,.092,.109,metal);
  if(caster){
   poly(sh,{.131,.139,.088},trim);
   orb(f,.064,metal);orb(f+Z*.097,.065+.013*w,e);
   for(int j=0;j<4;j++)ray(sh+Y*(s*j*.045),{-.113,s*.155,.208-.029*j},.043,trim);
  }else{
   plate(sh,{.202,.164,.148},a);
   for(int j=0;j<3;j++)ray(sh+V{.032*j,.06*j*s,.041},{-.113,.113*s,.341-.057*j},.086,id==57?metal:a);
   plate(f,{.143,.141,.159},a);for(int j=-1;j<=1;j++)claw(f+Y*.089*j,f+V{.137,.089*j,0},f+V{.157,.094*j,-.18},.045,metal,edge);
   if(id==60)for(int j=0;j<5;j++)plate(sh+V{-.092,.023*j*s,.09*j-.205},{.117,.224-.025*j,.044},j%2?a:trim);
   if(id==63)claw(head,head+V{-.183,.393*s,.014},head+V{.099,.45*s,.333},.121,a,bone);
   if(id==57)for(int j=0;j<3;j++)ray(sh+V{.15,.052*s*j,0},{.03,s*.018,.21},.034,fire);
  }
 }
 if(id==64||id==60)for(int j=-3;j<=3;j++)ray(head+V{.03,.044*j,.118},{-.047,.03*j,.218-.042*abs(j)},.036,trim);
 if(id==59)for(int j=0;j<5;j++)ray(c+V{-.13,.061*j-.12,.184},{-.414,.08*j-.16,-.33+.098*sn(p+j*.2)},.069,a);
 orb(c+X*.215,.093,trim);orb(c+X*.247,.071,e);
}
