// Distinct upper-body rigs. The squad shares the captain's stride and blade contact timing.
int job=0;bool emptyHands=false;
void ally(double p,double swing){
 int coat[]={0,0x184966,0x9e3421,0x3353b3,0x412859,0xe6f4f5},trim[]={0,0x58d5d8,0xffb044,0xa1e3ff,0xb482de,0xc18f38},gem[]={0,0x161fff2,0x1ffbf30,0x18defff,0x189ff9b,0x14bffdb};
 int C=coat[job],T=trim[job],G=gem[job];
 double pulse=.032*sn(p);
 V h{.014,0,.843},chest{.01,0,.587};
 poly(chest,{.18,.19,.189},C,.07);
 for(int s:{-1,1}){
  V sh{.012,s*.181,.647},hand{.32,s*.114,.559+pulse*.25},el{.114,s*.243,.496};
  if(swing>=0&&s<0){hand={.075,-.304,.523};el={-.104,-.31,.537};}
  if(swing==-2){} else if(swing>=0&&s>0)sword(swing);
  else {rod(sh,el,.094,.074,C);rod(el,hand,.086,.061,T);orb(hand,.079,navy);}
  plate(sh,{.141,.11,.097},T,.21);
  plate(sh+Z*.04,{.136,.099,.088},C,.21);
  V tip{-.43+.062*sn(p+.24*s),s*(.22+.047*sn(p)),.35+.066*co(p+.18*s)};
  quad({-.1,0,.73},{-.1,.19*s,.688},tip,tip-Y*(s*.22),C);
  rod({-.094,.19*s,.693},tip,.029,.014,T);
  rod(chest+V{.1,.158*s,.087},chest+V{.165,0,-.039},.026,.023,T);
 }
 orb(chest+X*.17,.042,G);
 if(job==5){
  poly(h,{.19,.18,.192},0xdca273);
  orb(h+V{-.037,0,.083},.19,0xecffff);
  orb(h+V{-.061,0,.234},.096,0xfaffff);
  rod(h+V{-.06,-.226,.217},h+V{-.06,.226,.217},.021,.016,T);
  orb(h+V{-.06,.215,.217},.043,G);
  for(int s:{-1,1}){
   V ear=h+V{.012,.144*s,.033};
   rod(ear,ear+V{-.08,.033*s,-.28},.058,.035,0xffffff);
   rod(ear+V{-.08,.033*s,-.28},V{-.52,.18*s+pulse,.48},.043,.009,0xefedef);
   rod(h+V{.174,.015*s,.055},h+V{.157,.114*s,.089},.024,.014,0xffffff);
   rod(h+V{.18,.004*s,-.069},h+V{.211,.112*s,-.166},.034,.009,0xffffff);
   rod({.22,s*.19,.52},{.142,s*.25,.275},.097,.127,C);
   rod({.142,s*.25,.275},{.128,s*.26,.254},.128,.128,T);
  }
  eyes(h+X*.18,.067,.023,ink);
  rod(h+V{.142,0,-.108},V{.26,pulse,.35},.119,.019,0xfaffff);
  if(!emptyHands&&swing<0){
   rod({.3,.16,.18},{.33,.16,.9},.022,.022,T);
   orb({.33,.16,.91},.062,G);
   for(int j=0;j<5;j++)rod({.32,-.13,.566},V{.64,-.232+j*.05,.625+pulse},.036,.043,j%2?0xf8faf1:T);
  }
 }else if(job==1){
  plate(h,{.196,.178,.163},C);plate(h+Z*.094,{.168,.163,.082},T);
  plate(h+X*.147,{.078,.169,.092},ink);plate(h+V{.202,0,.014},{.025,.148,.021},G);
  rod(h+V{-.078,-.16,0},h+V{-.185,-.181,.302},.018,.008,T);
  for(int s:{-1,1})rod(h+V{0,s*.154,.075},h+V{-.245,.215*s,.197},.058,0,T);
  if(!emptyHands&&swing<0){plate({.413,0,.619},{.23,.065,.063},steel);rod({.36,0,.65},{.706,0,.65},.045,.024,C);rod({.35,0,.744},{.51,0,.744},.047,.043,C);orb({.516,0,.744},.036,G);}
 }else if(job==2){
  plate(h,{.201,.203,.168},C);plate(h+X*.145,{.097,.163,.116},ink);
  eyes(h+X*.221,.079,.036,G);
  plate(h+V{.109,0,.119},{.149,.171,.052},T,-.14);
  for(int s:{-1,1}){
   claw(h+Y*(.145*s),h+V{-.08,.277*s,.089},h+V{.053,.281*s,.282},.074,T,0xffeca1);
   plate({0,.253*s,.67},{.164,.109,.13},C);
   plate({0,.296*s,.695},{.159,.07,.093},T);
   if(!emptyHands&&swing<0)plate({.354,.16*s,.54},{.116,.111,.127},C);
  }
  if(!emptyHands&&swing<0){rod({.32,-.14,.31},{.32,-.14,.847},.029,.026,steel);plate({.32,-.14,.818},{.149,.093,.109},T);plate({.32,-.14,.82},{.097,.104,.066},red);}
 }else{
  bool soul=job==4;
  poly(h,{.199,.207,.2},C);poly(h+X*.116,{.107,.162,.133},ink);eyes(h+X*.206,.068,.033,G);
  if(soul){
   plate(h+V{.203,0,-.071},{.045,.109,.064},tooth);
   for(int j=-1;j<=1;j++)rod(h+V{.25,j*.04,-.047},h+V{.25,j*.04,-.111},.009,.008,ink);
   for(int s:{-1,1}){
    claw(h+Y*(s*.15),h+V{-.132,s*.29,.16},h+V{-.028,s*.19,.311},.081,T,tooth);
    orb({-.128,s*.313,.75+pulse*s},.056,G);
   }
  }else{
   plate(h+Z*.09,{.31,.31,.043},T,.103);
   rod(h+Z*.112,h+V{-.129,0,.351},.209,.066,C);
   rod(h+V{-.129,0,.351},h+V{-.29,0,.345},.071,.009,T);orb(h+V{.17,0,.149},.048,G);
  }
  if(!emptyHands&&swing<0){
   V q{.32,.151,.859+pulse};
   rod(q-Z*.657,q,.027,.024,T);
   for(int s:{-1,1})claw(q-Z*.11,q+Y*(.095*s),q+V{0,.058*s,.109},.029,T);
   orb(q,.074,G);orb({.411,-.135,.692-pulse},.061,G);
  }
 }
}
