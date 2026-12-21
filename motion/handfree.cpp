// Base bodies for the interchangeable weapon layer. Strike atlas keeps its animated blade.
#define main originalAtlasMain
#include "render.cpp"
#undef main
int main(){
 Atlas hero(96,17,32),crew(112,16,30);
 emptyHands=true;
 for(int d=0;d<16;d++)for(int k=0;k<=16;k++){
  frame.reset(96,1.55,d*TAU/16);legs(k/16.,k==16);hero.finish(k,d);
 }
 for(int d=0;d<32;d++)for(int k=0;k<8;k++){
  frame.reset(96,1.55,d*TAU/32);ranger(k/8.);hero.finish(k+(d%2)*8,16+d/2);
 }
 hero.save("motion/hero.webp");
 for(job=1;job<6;job++)for(int d=0;d<16;d++)for(int k=0;k<6;k++){
  frame.reset(112,1.98,d*TAU/16);ranger(k/6.);crew.finish(d,(job-1)*6+k);
 }
 crew.save("motion/crew.webp");
}
