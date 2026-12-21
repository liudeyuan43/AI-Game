// Use the same orthographic lighting, skeleton coordinates and antialiasing as the player.
#define main originalAtlasMain
#include "render.cpp"
#undef main
const int mint=0x173ffd2,gold=0xf2ad43,pearl=0xe1e9ef,berry=0xce386d,sky=0x52bef1,sea=0x148981,lav=0xaf76ee,hot=0x1ff4a20;
void species(int i,double p){
 double w=sn(p),b=co(p),h=sn(p*2);
 V c{0,0,.34+.032*h},up{0,0,.52+.07*w};
 auto legsN=[&](int n,double width,int col,double height=.32){
  for(int s:{-1,1})for(int j=0;j<n;j++){
   double x=(j-(n-1)*.5)*(.64/n);
   auto f=step(p+(s>0?.5:0)+j*.45,.32,.14);
   V a{x,s*.105,height},k{x*1.4+.48*f.x,s*width*.77,height*.95+f.z},z{x*1.65+f.x,s*width,.02+f.z};
   rod(a,k,.085,.06,col);orb(k,.068,steel);claw(k,k*.6+z*.4+Y*(s*.08),z,.069,col);
  }
 };
 auto face=[&](V a,int col,int eye=fire,double r=.16){
  poly(a,{r,r*1.14,r*.94},col);eyes(a+X*(r*.78),r*.55,r*.34,eye);
 };
 auto spikes=[&](V a,int n,int col,double len){
  for(int k=0;k<n;k++){
   V v=X.yaw(TAU*k/n+.21*w);
   rod(a+v*.14,a+v*len+Z*(.13+.05*sn(p+k*.37)),.087,.001,col);
  }
 };
 auto wings=[&](V a,int n,int col,double len){
  for(int s:{-1,1})for(int j=0;j<n;j++){
   double f=sn(p+.13*j);V q=a+V{.1-j*.16,0,0},u=q+V{-.19*j+.07,s*len,.31*f};
   rod(q,u,.094,.008,col);
   quad(q,q-X*.2,u-X*.17-Z*.055,u,j%2?steel:col);
   rod(q,u,.024,.008,pearl);
  }
 };
 auto coil=[&](V a,double r,int n,int col,double tilt){
  for(int j=0;j<n;j++){
   auto v=[&](int k){double u=p+double(k)/n;return a+V{co(u),sn(u)*cos(tilt),sn(u)*sin(tilt)}*r;};
   rod(v(j),v(j+1),.033,.033,col);
   if(j%3==0)orb(v(j),.062,cyan);
  }
 };
 auto tentacles=[&](V a,int n,double len,int col){
  for(int j=0;j<n;j++){
   V v=X.yaw(j*TAU/n),q=a+v*.14;
   for(int k=0;k<4;k++){
    V z=q+v.yaw(.8*sn(p-j*.16-k*.13))*(len*.25)+Z*(-.09+.044*sn(p-j*.17-k*.2));
    rod(q,z,.069-k*.011,.058-k*.011,col);q=z;
   }orb(q,.035,mint);
  }
 };
 auto arms=[&](V a,int col,int end,double r){
  for(int s:{-1,1}){
   V k=a+V{.045,.36*s,.04+w*.08*s},q=k+V{.24+s*.1*b,.047*s,-.09+.15*s*w};
   rod(a,k,.11,.08,navy);rod(k,q,.095,.079,col);orb(q,r,end);
  }
 };
 auto stalk=[&](V a,int col){
  V z{0,0,.026};for(int j=1;j<=5;j++){V q=a*(.2*j)+X*(.096*sin(j*.97+p*TAU));rod(z,q,.125,.105,col);z=q;}
 };
 auto blades=[&](V a,int n,int col,double r){
  for(int j=0;j<n;j++){
   V v=X.yaw(p*TAU+j*TAU/n),u=v.yaw(PI/2);
   claw(a+v*.11,a+v*r*.68+u*.09,a+v*r-u*.14,.115,col,pearl);
  }
 };
 auto horns=[&](V a,int col,double z){
  for(int s:{-1,1})claw(a+Y*(s*.11),a+V{-.11,.26*s,z*.6},a+V{.14,.29*s,z},.084,col);
 };
 switch(i){
 case 11:{
  legsN(4,.39,0x935136);poly(c,{.32,.21,.14},gold);face(c+X*.24,orange);
  V a=c-X*.21;for(int j=0;j<6;j++){V z=a+V{-.123+.051*j,.027*w,.14-.025*j};rod(a,z,.08,.062,gold);orb(z,.069,orange);a=z;}
  rod(a,a+V{.16,0,-.12},.084,0,hot);arms(c,orange,red,.098);break;}
 case 12:
  c.z+=.12*(1+b);poly(c,{.39,.14,.13},0x62a34b,.25*w);face(c+X*.27,0x98ce39);
  for(int s:{-1,1}){V k=c+V{-.21,s*.24,.23};claw(c,k,V{-.39+.21*w,.32*s,.02},.105,0x598a43,0xb9ff6a);rod(c+X*.31,c+V{.48,s*.17,.26},.022,0,tooth);}break;
 case 13: legsN(2,.24,red);poly(c,{.41,.25,.23},0x8b3546);face(c+X*.3,0xd9594b,fire,.203);horns(c+X*.38-Z*.12,tooth,.25);for(int j=-2;j<2;j++)rod(c+X*(j*.11),c+V{j*.11-.13,0,.39+w*.04},.117,0,ink);break;
 case 14: legsN(3,.39,sea);poly(c,{.39,.34,.265},0x199992);face(c+X*.29,sea,mint);claw(c+X*.32,c+V{.495,0,.08},c+V{.48+.09*w,0,.39},.099,pearl);for(int s:{-1,1})plate(c+V{-.07,s*.15,.15},{.33,.14,.103},0x61d2a8,.12*w,.11*s);break;
 case 15: poly(up,{.34,.22,.11},sky);wings(up,2,0x457bb9,.57);face(up+X*.26,navy,cyan,.12);claw(up,up+V{-.38,.1*w,0},up+V{-.73,.23*b,.08},.065,sky);break;
 case 16:for(int j=0;j<8;j++){V a{.46-.136*j,.126*sn(p-j*.14),.184+.055*co(p-j*.17)};orb(a,.145,j%2?0x673047:red);for(int s:{-1,1})claw(a,a+V{0,s*.18,.04},a+V{-.09,s*.26,.01-a.z},.048,orange);if(!j)face(a,orange);}break;
 case 17:for(int j=0;j<6;j++){V a{.38-j*(.146+.023*b),.034*sn(p-.2*j),.13+.14*(1-abs(j-2.5)/3)*(1+w)};orb(a,.14+.038*sn(p-.15*j),j?0xa82562:ink);if(!j)for(int k=0;k<9;k++){V v{0,sn(k/9.),co(k/9.)};rod(a+v*.14,a+v*.06+X*.18,.037,0,tooth);}}break;
 case 18: blades(up,7,orange,.495);plate(up,{.25,.25,.1},steel);orb(up+Z*.09,.122,hot);break;
 case 19:up.x=.17*w;up.z+=.14;stalk(up,sea);poly(up-X*.08,{.102,.31,.26},0x298252,.27);face(up+X*.09,0x6ab343);for(int s:{-1,1})rod(up+V{.21,s*.083,-.05},up+V{.23,s*.07,-.22},.038,0,tooth);break;
 case 20:c.z+=.18*max(w,0.);legsN(2,.2,pearl,c.z);poly(c,{.27,.19,.2},steel);face(c+X*.19,pearl,hot);for(int s:{-1,1})poly(c+V{.086,.099*s,.265},{.079,.056,.24},pearl,.26*w+.38);orb(c-X*.28,.117,cyan);break;
 case 21:legsN(2,.24,navy);poly(c,{.4,.24,.24},pearl);face(c+X*.26,navy,cyan,.205);for(int s:{-1,1})for(int j=0;j<9;j++){double a=j*.095;orb(c+V{.25+.19*co(a),s*(.21+j*.021),.055+.19*sn(a)},.105-.006*j,gold);}break;
 case 22:legsN(3,.51,red);plate(c,{.256,.35,.175},0xda4237);eyes(c+V{.227,0,.075},.13,.071);for(int s:{-1,1}){
 V a=c+V{.28+.065*s*w,.395*s,.04+s*.06*b};rod(c,a,.087,.064,orange);orb(a,.123,red);for(int d:{-1,1})claw(a,a+V{.108,d*(.092+.041*w),.025},a+V{.21,d*.052,.07},.072,orange);}break;
 case 23: wings(up,2,0xabccee,.43);poly(up-X*.17,{.27,.147,.15},gold);for(int j=0;j<2;j++)poly(up-X*(.13+j*.15),{.038,.155,.157},ink);face(up+X*.14,0x59362d,fire,.18);rod(up-X*.36,up-X*.62,.068,0,tooth);break;
 case 24:poly(c-Z*.17,{.48,.21,.139},0x799555);orb(c-X*.085+Z*.086,.32,0x854e99);for(int s:{-1,1}){orb(c+V{-.09,.265*s,.09},.133,lav);claw(c+X*.25,c+X*.37,c+V{.46,s*.16,.22+.08*w},.092,sea);orb(c+V{.46,s*.16,.22+.08*w},.064,mint);}break;
 case 25:stalk(up,sea);for(int n=0;n<7;n++){V v=X.yaw(n*TAU/7);poly(up+v*(.225+.04*w),{.22,.105,.064},berry,.55+.42*w,n*TAU/7);}orb(up,.16,gold);spikes(V{0,0,.07},6,sea,.48);break;
 case 26: for(int j=0;j<5;j++){V a{.31-j*.168,.08*sn(p+j*.16),.15};poly(a,{.16,.245-j*.025,.16+.08*sn(p-j*.13)},0x479039);orb(a+Z*(.16+.08*sn(p-j*.13)),.097,0x1daff43);}eyes(V{.41,0,.18},.11,.062);break;
 case 27:for(int j=0;j<6;j++){V a=up+V{.3-j*.15,.13*sn(p-.126*j),0};orb(a,.086,steel);if(!j)face(a,pearl,hot,.185);else for(int s:{-1,1})claw(a,a+V{-.043,s*.145,.096},a+V{-.084,s*.17,-.137},.053,pearl);}rod(up-X*.47,up+V{-.62,w*.23,.24},.117,0,sky);break;
 case 28:legsN(1,.325,steel,.46);plate(up,{.213,.26,.142},navy);eyes(up+X*.18,.09,.073,hot);for(int s:{-1,1})plate(up+Y*(s*.22),{.26,.07,.087},gold,s*.24*w);break;
 case 29:legsN(2,.325,sea,.22);c.z=.235;poly(c,{.32,.159,.132},0x267954);face(c+X*.31,0x5cad68);claw(c-X*.2,c+V{-.38,.18*w,0},c+V{-.61,.24*b,-.11},.115,sea,0x5ad672);for(int j=-2;j<3;j++)rod(c+X*(j*.086),c+V{j*.095-.11,0,.31},.079,0,gold);break;
 case 30:tentacles(up,5,.28,sea);poly(up,{.24,.24,.19},0x76e9ad);coil(up+Z*.14,.32,12,pearl,.2);orb(up+Z*.17,.093,mint);break;
 case 31:legsN(2,.31,navy);face(c,steel);for(int s:{-1,1})plate(c+V{.21,s*.192,.04},{.083,.21,.29},sky,.15*w,-s*.35);plate(c+X*.295,{.024,.048,.24},cyan);break;
 case 32:legsN(3,.39,0x85562e);plate(c,{.29,.231,.14},gold);for(int j=0;j<3;j++){V q=c+V{-.07,.16*(j-1),.179+.03*sn(p+j*.23)};orb(q,.112,ink);orb(q+Z*.085,.054,hot);}face(c+X*.24,orange);break;
 case 33:tentacles(up,3,.19,lav);plate(up,{.15,.14,.29},0x7244bc);horns(up,lav,.35);for(int s:{-1,1})orb(up+V{0,.37*s,.13*w*s},.113,0x1f199ff);eyes(up+X*.135,.068,.055,cyan);break;
 case 34:orb(up,.211,ink);coil(up,.35,12,lav,.91);coil(up,.36,12,0xe677fa,-.91);orb(up+X*.196,.074,0x1ef83ff);break;
 case 35:legsN(2,.22,berry);orb(c,.232,0x892f6b);spikes(c,10,berry,.48);for(int k=0;k<5;k++)rod(c,c+V{.23*co(k*.2),.23*sn(k*.2),.39+.06*b},.094,0,0xff99a9);break;
 case 36:poly(up,{.14,.14,.31},sky,.24*w);blades(up,3,sky,.51);rod(up,up+Z*.384,.14,0,pearl);break;
 case 37:face(up,ink,mint,.179);for(int s:{-1,1})for(int j=0;j<3;j++)claw(up,up+V{-.045,s*(.23+j*.066),.19-j*.135},up+V{-.447,s*(.33+.09*w),.31-j*.23},.121,lav,0x77aaff);break;
 case 38:legsN(4,.415,0x6b4272);poly(c,{.32,.271,.214},0x894681);for(int k=0;k<7;k++){V q=c+V{.166*co(k/7.),.166*sn(k/7.),.216+.044*sn(p+k*.24)};orb(q,.101,0xf398ac);}face(c+X*.31,red);break;
 case 39:legsN(1,.22,sea,.43);face(up,0x376886,mint);for(int s:{-1,1})claw(up+X*.24,up+V{.13,s*.29,.05*w},up+V{-.073,s*.495,.124*w},.056,gold);rod(up,up+X*.555,.065,0,mint);break;
 case 40: legsN(4,.525,steel);orb(c-X*.133,.226,pearl);face(c+X*.177,navy,hot);for(int k=-1;k<2;k++)claw(c-X*.19,c+V{-.33,k*.117,.233},c+V{-.166,k*.105,.34+.07*w},.072,steel);break;
 case 41:legsN(2,.3,0x854522);plate(c,{.207,.22,.21},0xb84729);for(int j=-1;j<2;j++){V q=c+V{0,j*.166,.369-.113*abs(j)+.035*w};rod(c,q,.045,.094,gold);orb(q,.069,fire);}eyes(c+X*.194,.094,.047);break;
 case 42:for(int s:{-1,1}){V q=up+Y*(s*(.205+.056*w));plate(q,{.094,.139,.27},s==1?lav:sky,s*.39*b);rod(q-Z*.15,q+X*.108-Z*.42,.107,0,pearl);orb(q+X*.093,.055,white);}orb(up,.116,cyan);break;
 case 43:tentacles(up,7,.37,berry);poly(up,{.184,.184,.212},red);orb(up+Z*.153,.092,hot);for(int s:{-1,1})rod(up+Y*(.089*s),up+V{.125,.13*s,.324},.085,0,tooth);break;
 case 44:coil(up,.39,12,gold,1.26);for(int s:{-1,1})rod(up,up+Z*(s*.253),.032,.168,sky);orb(up,.095,fire);break;
 case 45:legsN(3,.34,0x754a26);plate(c,{.31,.28,.242},gold);horns(c+X*.182,ink,.35);face(c+X*.28,0xb27034);rod(c+X*.27,c+X*.65+Z*(.19+.08*w),.11,0,tooth);break;
 case 46:wings(up,3,pearl,.48);face(up,navy,hot,.184);for(int s:{-1,1})claw(up,up+V{.16,s*.24,-.19},up+V{.34,s*.19,-.21+w*.074},.07,gold);rod(up+X*.15,up+X*.414-Z*.08,.089,0,gold);break;
 case 47:legsN(1,.26,navy,.43);plate(up,{.175,.25,.25},0x7449b6);arms(up,lav,0xff93da,.138);face(up+Z*.21,pearl,hot,.124);horns(up,lav,.38);break;
 case 48:stalk(up,0x1b6c82);for(int j=-1;j<2;j++){V q=up+V{.13+.05*sn(p+j*.25),j*.305,.18-.1*abs(j)};rod(c,q,.096,.077,sea);face(q,sky,mint,.126);}break;
 case 49:legsN(3,.43,steel);plate(c,{.27,.25,.172},navy);for(int s:{-1,1}){V q=c+V{-.1,.174*s,.137};rod(q,q+V{.34,0,.13+.07*s*w},.101,.067,orange);orb(q,.12,steel);}coil(c,.34,9,gold,0);break;
 case 50:blades(up,2,berry,.57);wings(up,1,red,.42);face(up,0xb0204e,hot,.213);rod(up,up-Z*.435,.141,0,pearl);break;
 case 51:legsN(2,.33,sea);for(int j=-2;j<=2;j++){V q=c+V{-.045,.123*j,.13};rod(q,q+V{-.14,0,.34-.075*abs(j)+.04*b},.103,0,sky);}face(c+X*.211,pearl,cyan,.201);break;
 case 52:tentacles(up,6,.31,lav);orb(up,.22,navy);coil(up,.315,9,lav,.23*w);for(int j=0;j<3;j++)orb(up+V{.19*co(p+j/3.),.19*sn(p+j/3.),.211},.085,0x1f08aff);break;
 case 53:legsN(2,.29,red);arms(c,gold,red,.165);face(up,ink,hot);for(int j=-1;j<=1;j++)rod(up,up+V{-.28,.16*j,.37+.052*sn(p+j*.2)},.13,0,orange);break;
 case 54:plate(up,{.21,.19,.21},steel,.3*w);coil(up,.33,12,pearl,1.57);blades(up,4,sky,.48);eyes(up+X*.17,.093,.051,cyan);break;
 case 55:legsN(4,.44,red);poly(c,{.29,.35,.21},0x922e37);face(c+X*.235,orange);spikes(c+Z*.094,8,gold,.398);for(int s:{-1,1}){V q=c+V{.28+.09*s*w,.436*s,.087};rod(c,q,.137,.11,red);plate(q,{.156,.113,.135},orange);for(int j:{-1,1})claw(q,q+V{.089,.081*j,.133},q+V{.198,.035*j,.21+.06*w},.077,red);}break;
 case 56:wings(up,3,0x5585cd,.585);tentacles(up,4,.25,sea);face(up,pearl,cyan,.202);horns(up,sky,.37);coil(up,.35,12,sky,.93);break;
 case 57:legsN(2,.38,0x633652);arms(c,red,orange,.149);orb(c,.233,0x661c29);for(int j=0;j<5;j++){V q=c+V{.162*co(j*.2),.162*sn(j*.2),.38+.08*sn(p+j*.2)};rod(c,q,.122,.063,0xb73315);orb(q,.083,fire);}eyes(c+X*.2,.1,.06);break;
 case 58:coil(up,.43,12,gold,.93);plate(up,{.14,.19,.28},pearl,.25*b);for(int s:{-1,1})claw(up,up+V{0,.325*s,.076},up+V{.196,.47*s,.24*w},.106,gold,0x1fff2ab);eyes(up+X*.124,.09,.052,fire);break;
 case 59:coil(up,.416,12,berry,-.88);tentacles(up,5,.32,0x8737ae);face(up,ink,hot,.236);blades(up,3,lav,.535);horns(up,berry,.349);break;
 case 60:legsN(3,.424,navy);plate(c,{.307,.31,.205},0x993e2a);arms(c,0x9f412c,gold,.16);face(c+X*.248,0x722a2f,fire,.2);for(int s:{-1,1})for(int k=0;k<3;k++){V q=c+V{-.18+k*.12,s*.19,.15};claw(q,q+V{-.086,s*.113,.193},q+V{.03,s*.16,.35+.056*sn(p+k/3.)},.11,orange,gold);}break;
 case 61:tentacles(up,8,.39,0x496da0);orb(up,.22,0x5561b4);orb(up+X*.19,.091,mint);for(int j=0;j<7;j++){V v=X.yaw(TAU*j/7);rod(up+v*.137,up+v*(.38+.058*w)+Z*(.27+.085*co(j/7.+p)),.113,0,sky);}coil(up,.4,12,steel,.24);break;
 case 62:legsN(3,.381,berry);poly(c,{.294,.259,.21},red);for(int j=-2;j<3;j++){V q=c+V{.246+.1*sn(p+j*.15),j*.201,.35-.098*abs(j)+.05*co(p+j*.24)};claw(c,q-X*.17-Z*.053,q,.127,0x822339,orange);face(q,j?red:gold,fire,j?.112:.157);}wings(c,2,0xaa3346,.53);break;
 }
}
#ifndef FALL_POSE
int main(){
 Atlas fauna(52,48,64),gates(100,32,16);
 for(int i=11;i<63;i++)for(int d=0;d<8;d++)for(int f=0;f<8;f++){
  bool boss=i>=55;int j=i-(boss?55:11),cols=boss?4:6;
  frame.reset(boss?100:52,1.78,d*TAU/8);species(i,f/8.);
  (boss?gates:fauna).finish(j%cols*8+f,j/cols*8+d);
 }
 fauna.save("motion/fauna.webp");gates.save("motion/gates.webp");
}
#endif
