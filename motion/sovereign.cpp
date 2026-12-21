#define FALL_POSE
#include "menagerie.cpp"
V fallPose(V v){return v;}
#include "sovereign.inc"
int main(){
 Atlas a(136,32,24);
 for(int j=0;j<10;j++)for(int d=0;d<8;d++)for(int k=0;k<8;k++){
  frame.reset(136,1.92,d*TAU/8);sovereignRig(55+j,k/8.);
  a.finish(j%4*8+k,j/4*8+d);
 }
 a.save("motion/royals.webp");
}
