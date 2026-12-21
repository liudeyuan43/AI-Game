// Repose the original geometry in object space, before the depth and lighting passes.
#define FALL_POSE
#include "menagerie.cpp"
double tilt,lean,ground,fold,spinZ;
V fallPose(V v){
 const double foot=unit((.29-v.z)*3.5)*fold;
 v.y*=1+foot*.27;
 v.z+=foot*.104;
 v.z-=.38;
 v=v.pitch(tilt);
 const double y=v.y;
 v.y=y*cos(lean)-v.z*sin(lean);
 v.z=max(.012,(v.z*cos(lean)+y*sin(lean))*(1-.28*fold)+ground);
 return v.yaw(spinZ);
}
#include "sovereign.inc"
int main(){
 for(int big=1;big<2;big++){
  const int size=big?104:50,cols=big?3:6;
  Atlas a(size,cols*9,big?16:40);
  for(int i=big?55:0;i<(big?65:55);i++)for(int d=0;d<4;d++)for(int k=0;k<9;k++){
   const double u=k/8.,down=ease(u/.73),bounce=k==7?.07:0;
   const int side=(i%2)?1:-1;
   fold=ease(u/.68);
   tilt=(.7+.23*(i%4))*down-.18*sin(PI*u*2.0)+bounce;
   lean=side*(.86+.22*(i%3))*down;
   spinZ=side*down*.26;
   ground=.38+.12*sin(PI*unit(u/.7))-.18*down+bounce;
   const int j=i-(big?55:0);
   frame.reset(size,1.98,d*TAU/4);
   double p=.22+.37*ease(u/.65)+.036*sin(PI*u*3);
   if(big)sovereignRig(i,p);else if(i<11||i==63)enemy(i==63?11:i,p);
   else if(i==64)warden(p);
   else species(i,p);
   a.finish((j%cols)*9+k,j/cols*4+d);
  }
  a.save(big?"motion/royalfall.webp":"motion/fallen.webp");
 }
}
