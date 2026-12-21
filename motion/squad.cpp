#define main originalAtlasMain
#include "render.cpp"
#undef main
int main(){
 Atlas crew(112,16,30),cut(112,24,48),portraits(256,6,1);
 for(job=0;job<6;job++){
  frame.reset(256,1.93,.99);legs(.3,true);ranger(.24);portraits.finish(job,0);
  if(!job)continue;
  for(int d=0;d<16;d++){
   for(int k=0;k<6;k++){
    frame.reset(112,1.98,d*TAU/16);ranger(k/6.);crew.finish(d,(job-1)*6+k);
   }
   for(int k=0;k<12;k++){
    double u=k/11.,yaw=.6+.99*ease(u/.23)-3.21*ease((u-.23)/.51)+1.05*ease((u-.74)/.26);
    frame.reset(112,4.68,d*TAU/16+yaw*.55);ranger(.86*u,u);cut.finish(k+(job-1)%2*12,d+(job-1)/2*16);
   }
  }
 }
 crew.save("motion/crew.webp");cut.save("motion/duel.webp");portraits.save("motion/portraits.webp");
}
