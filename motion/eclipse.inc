// Astral warden. Segmented floating wings revolve around a crowned central eye.
void warden(double p){
 V b{0,0,.46+.048*sn(p)};
 int gold=0xffb039,violet=0x793ccc,hot=0x1fb66ff;
 for(int s:{-1,1}){
  for(int j=0;j<4;j++){
   V base=b+V{-.105,.114*s,.082};
   V hook=base+V{-.112,.24*s,.156-.078*j+.043*sn(p-.09*j)};
   V tip=hook+V{-.233,(.19+j*.028)*s,.305-.135*j+.054*co(p-.1*j)};
   claw(base,hook,tip,.078,0x553181,j%2?gold:violet);
   rod(hook,tip,.028,.001,hot);
  }
  V elbow=b+V{.12,.342*s,-.018+.062*co(p)},palm=elbow+V{.164,.03*s,-.104};
  rod(b,elbow,.079,.063,0x432674);rod(elbow,palm,.098,.077,gold);
  orb(palm,.099,violet);
  for(int j=-1;j<=1;j++){
   V r=palm+Y*(j*.064);claw(r,r+V{.078,0,-.049},r+V{.141,.024*j,-.199},.038,gold,0x1ffe9b1);
  }
  for(int j=0;j<2;j++){
   V a=b+V{-.052,s*.113,-.089};
   V c=a+V{-.115*j,s*(.177+.049*sn(p+j)),-.186};
   claw(a,c,c+V{.115,s*.077*sn(p+j),-.157},.086,0x7e4bc7,gold);
  }
 }
 poly(b,{.227,.245,.251},0x382058);
 for(int j=0;j<9;j++){
  double a=j/9.+p*.111;
  V root=b+V{.067,co(a)*.237,sn(a)*.237};
  rod(root,root+V{.03,co(a)*.141,sn(a)*.141},.05,0,gold);
 }
 V eye=b+V{.146,0,.005};
 orb(eye,.203,gold);orb(eye+X*.034,.186,ink);orb(eye+X*.081,.148,hot);
 poly(eye+X*.206,{.042,.038,.119},ink);
 orb(eye+V{.231,.046,.069},.027,0x1ffffff);
 for(int i=-2;i<=2;i++){
  V a=b+V{0,.083*i,.194};
  rod(a,a+V{-.057,.053*i,.291-.052*abs(i)},.057,.003,gold);
  orb(a+Z*.078,.04,hot);
 }
}
