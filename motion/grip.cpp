// All six torsos use a free shoulder. Both arms and equipped models are animated in JS.
#define main originalAtlasMain
#include "render.cpp"
#undef main
int main(){
 Atlas body(112,16,12);
 emptyHands=true;
 for(job=0;job<6;job++)for(int d=0;d<32;d++){
  frame.reset(112,1.98,d*TAU/32);ranger(.25,-2);
  body.finish(d%16,job*2+d/16);
 }
 body.save("motion/grip.webp");
}
