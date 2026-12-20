// Animated right arm, split guard and energy blade. Body yaw is in camera space.
void sword(double u){
 double prep=ease(u/.23),cut=ease((u-.23)/.51),relax=ease((u-.74)/.26);
 double yaw=.6+prep*.99-cut*3.21+relax*1.05;
 double torso=yaw*.55, a=yaw-torso;
 double h=.63+.235*prep-.37*cut+.117*relax;
 V shoulder{.012,.182,.651};
 V hand=V{.39+.115*sin(cut*PI)-.116*relax, .044, h}.yaw(a*.86);
 V elbow=knee(shoulder,hand,{-.27,.83,-.63},.243);
 V blade=X.pitch(.27+.53*prep-.96*cut+.31*relax).yaw(a),side=Y.yaw(a),edge=blade.cross(side);
 rod(shoulder,elbow,.089,.077,navy);orb(elbow,.084,dark);
 rod(elbow,hand,.091,.066,steel);rod(elbow*.46+hand*.54,hand,.083,.066,blue);
 rod(hand-blade*.198,hand+blade*.18,.041,.044,ink);
 orb(hand,.079,navy);
 V root=hand+blade*.143;
 plate(root,{.095,.065,.07},steel,0,a);
 rod(root-edge*.183,root+edge*.183,.029,.03,0xffb036);
 orb(root-edge*.181,.032,cyan);orb(root+edge*.181,.032,cyan);
 V bottom=root+blade*.017,mid=root+blade*1.13+edge*.056,tip=root+blade*1.51+edge*.169;
 for(int s:{-1,1}){
  V p=bottom+side*(.054*s),q=mid+side*(.035*s);
  quad(bottom+edge*.109,p,q,mid+edge*.092,0x179fff9);
  quad(bottom-edge*.106,p,q,mid-edge*.073,0x1199fca);
  frame.tri(q,mid+edge*.092,tip,0x1dbffff);
  frame.tri(q,mid-edge*.073,tip,cyan);
  rod(p,q,.027,.022,0x1eaffff);rod(q,tip,.021,.003,0x1eaffff);
 }
 rod(bottom-edge*.107,mid-edge*.075,.022,.018,navy);
 rod(mid-edge*.075,tip,.018,.004,0x167fff9);
 rod(bottom+edge*.105,mid+edge*.094,.028,.019,0x1ffffff);
 rod(mid+edge*.094,tip,.019,.001,0x1ffffff);
}
