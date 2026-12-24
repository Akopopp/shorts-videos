// Original character costumes, informed by measured style principles.
// No reference pixels are reused. All artwork follows the immutable rig's local coordinate frame.
function cloth(c,role,D,{night,dark,yaw=0}){
 const {shape,ellipse,stroke,gradient}=D;
 const ink=night?'#1b253a':'#30252b';
 // stable woven threads, subtle variation rather than noisy per-frame speckles.
 for(let i=0;i<145;i++){
  let x=-55+(i*53.17)%110,y=-166+(i*27.39)%158;
  stroke(c,[[x,y],[x+.7,y+.8]],i%2?'#f2e6c721':'#122b3430',.48)
 }
 // Real backside garment geometry when turned away. The front placket and accessories
 // are occluded instead of remaining printed on the back.
 if(Math.cos(yaw)<-.22){
  if(role==='father'){
   for(let x=-54;x<=54;x+=12)stroke(c,[[x,-171],[x+1,-8]],'#c4d7d32b',1.6);
   for(let y=-161;y<-5;y+=11)stroke(c,[[-60,y],[60,y+1]],'#183e4f39',1.5);
   shape(c,'M-45 -151 Q0 -143 45 -151 L45 -136 Q0 -128 -45 -136Z','#477578',ink,1.2);
   stroke(c,[[0,-136],[0,-20]],'#264c5675',1.3);
  }else if(role==='driver'){
   shape(c,'M-50 -168 L50 -168 L53 -13 Q0 -6 -53 -13Z',gradient(c,-50,-100,50,-88,['#ffc85d','#ed9420','#a45f18']),ink,1.3);
   for(let y of [-109,-56]){stroke(c,[[-57,y],[57,y]],'#ddd9c6',11);stroke(c,[[-57,y-3],[57,y-3]],'#ffffe9',2)}
   shape(c,'M-20 -145 h40 v18 h-40Z','#3b4954',ink,1.1);
  }else if(role==='neighbor'){
   for(let x=-46;x<48;x+=9)for(let y=-163;y<-13;y+=9)shape(c,`M${x-2} ${y} q6 4 0 8 M${x+2} ${y} q-6 4 0 8`,null,'#c58eab60',1.0);
   stroke(c,[[-48,-23],[49,-23]],'#623c54',10);
  }else if(role==='child'){
   for(let y=-164;y<-15;y+=18)stroke(c,[[-58,y],[58,y]],'#f6bca3',8);
   shape(c,'M-50 -73 Q0 -83 50 -73 L49 -12 Q0 0 -49 -12Z','#466b9b',ink,2.3);
   shape(c,'M-35 -167 L-15 -167 L32 -73 L12 -73Z','#628ab3',ink,1.3);shape(c,'M35 -167 L15 -167 L-32 -73 L-12 -73Z','#628ab3',ink,1.3);
  }
  return
 }
 if(role==='father'){
  // Bright olive polo with restrained seam/knit. Strong graphic shape,
  // no metallic texture grid. The garment front reads at thumbnail scale.
  shape(c,'M-38 -165 L-18 -146 L0 -160 L-15 -174Z','#b0ce6a',ink,2.1);
  shape(c,'M38 -165 L18 -146 L0 -160 L15 -174Z','#659b39',ink,2.1);
  shape(c,'M-6 -159 H6 V-116 H-6Z','#467929',ink,1.7);
  for(let y of [-150,-132])ellipse(c,0,y,3.6,3.6,'#f1e0bd',ink,1.2);
  shape(c,'M18 -113 H39 V-92 Q28 -86 18 -92Z','#70a544',ink,1.7);
  stroke(c,[[19,-112],[39,-112]],'#c4d994',1.5);
  shape(c,'M-51 -20 Q0 -11 51 -20 L48 -7 Q0 2 -48 -7Z','#343138',ink,2.2);
  shape(c,'M-8 -22 H9 V-8 H-8Z','#d8bc83',ink,2);
  shape(c,'M-3 -18 H4 V-12 H-3Z','#534233');
 }else if(role==='driver'){
  // Saturated safety vest with two thick reflective strips, not a complex grid.
  shape(c,'M-50 -168 L-18 -149 L-12 -12 L-50 -13Z',gradient(c,-48,-100,-12,-100,['#ffc14c','#ec9429','#b56820']),ink,2.6);
  shape(c,'M50 -168 L18 -149 L12 -12 L50 -13Z',gradient(c,12,-100,50,-100,['#fcb13a','#ec9429','#a25918']),ink,2.6);
  shape(c,'M-13 -158 H13 V-13 H-13Z','#263b49');
  for(let y of [-111,-57]){stroke(c,[[-52,y],[-13,y]],'#e9e3ca',10);stroke(c,[[13,y],[52,y]],'#d8d5c6',10)}
  shape(c,'M19 -135 h26 v14 h-26Z','#eee4ba',ink,1.5);
  stroke(c,[[23,-128],[40,-128]],'#47525a',2.1);
  stroke(c,[[0,-149],[0,-19]],'#a7a9a5',1.7);
 }else if(role==='neighbor'){
  // Cardigan over light blouse, rounded neck, small buttons and a low pocket.
  shape(c,'M-23 -166 L-13 -126 L13 -126 L23 -166Z','#e8d7bf',ink,1.9);
  shape(c,'M-36 -166 L-17 -132 L-5 -149 L-16 -173Z','#cb8bad',ink,2.0);
  shape(c,'M36 -166 L17 -132 L5 -149 L16 -173Z','#ad638b',ink,2.0);
  stroke(c,[[0,-127],[0,-15]],'#61324e',5.5);
  for(let y of [-116,-87,-58,-32])ellipse(c,0,y,4,4,'#dfbc89',ink,1.4);
  shape(c,'M20 -87 H42 V-65 Q31 -61 20 -65Z','#924c75',ink,1.9);
  stroke(c,[[-48,-20],[49,-20]],'#682f50',7);
 }else if(role==='child'){
  // Bright broad colored stripes and a simple denim bib.
  for(let y=-160;y<-15;y+=22)stroke(c,[[-58,y],[58,y]],'#ffe0ad',9);
  shape(c,'M-48 -83 Q0 -88 48 -83 L49 -9 Q0 0 -49 -9Z',gradient(c,-48,-74,48,-31,['#73a6d6','#3978ac','#24496b']),ink,2.5);
  for(let sign of [-1,1]){
   shape(c,`M${sign*35} -167 L${sign*16} -167 L${sign*20} -79 L${sign*39} -79Z`,'#3f7cae',ink,2);
   ellipse(c,sign*29,-84,4.6,4.6,'#e8c46e',ink,1.2)
  }
  shape(c,'M-17 -64 H17 V-42 Q0 -33 -17 -42Z','#6398c4',ink,1.6);
 }

}
function hair(c,role,D,{night,dark,hair,yaw}){
 const {shape,ellipse,stroke,gradient}=D;const ink=night?'#1f2536':'#302229'
 if(Math.cos(yaw)<-.26){
  // True back of head. Hair silhouette, back cap strap and child braids rotate
  // with the identity; facial features are naturally occluded.
  if(role==='father'){
   shape(c,'M-85 -7 C-90 -45 -56 -84 -17 -88 Q43 -95 75 -46 C94 -15 88 34 65 55 Q37 79 -17 73 Q-71 61 -80 21Z',gradient(c,-60,-82,66,62,['#d58e50','#9b5a31','#362322']),ink,2.8);
   for(let i=0;i<9;i++)shape(c,`M${-65+i*14} -50 Q${-53+i*13} -70 ${-55+i*14} 57`,null,i%2?'#bc815781':'#56332355',1.15);
  }else if(role==='driver'){
   shape(c,'M-81 -2 C-90 -40 -60 -79 -16 -82 Q42 -85 80 -33 Q89 6 67 48 Q25 79 -58 55Z','#563b2e',ink,2.5);
   shape(c,'M-85 -25 Q-90 -90 -30 -101 Q32 -115 78 -65 Q91 -44 85 -24 Q0 -40 -85 -25Z',gradient(c,-60,-100,65,-25,['#f5cb69','#d68b32','#8d5625']),ink,3.3);
   shape(c,'M-17 -39 Q0 -50 17 -39 L17 -27 H-17Z','#38454a',ink,1.8);
   stroke(c,[[-23,-32],[24,-32]],'#e9c584',4);
  }else if(role==='neighbor'){
   shape(c,'M-84 -10 Q-95 -60 -42 -83 Q9 -99 55 -73 Q93 -40 82 12 Q64 56 25 71 Q-24 83 -64 49Z',gradient(c,-66,-85,62,60,['#f0eadc','#acaeab','#666672']),ink,2.5);
   ellipse(c,5,-32,26,26,gradient(c,-20,-55,25,-7,['#eee6da','#85858b']),ink,2.6);
   for(let i=-16;i<=16;i+=6)shape(c,`M${i} -52 q18 19 0 37`,null,'#66667385',1.2)
  }else if(role==='child'){
   shape(c,'M-81 -5 C-91 -46 -62 -76 -23 -85 C27 -97 66 -70 81 -36 Q99 13 73 55 Q22 94 -35 69 Q-83 48 -81 -5Z',gradient(c,-60,-87,60,60,['#e1a96f','#a36740','#69402c']),ink,2.8);
   for(let x of [-77,77]){ellipse(c,x,0,17,31,'#865536',ink,2.5);ellipse(c,x,17,8,9,'#f4a6a4',ink,1.5)}
   for(let i=0;i<7;i++)shape(c,`M${-42+i*14} -69 Q${-32+i*11} -22 ${-47+i*15} 63`,null,'#be865c95',1.0)
  }
  return
 }
 if(role==='father'){
  // Swooped chestnut haircut, asymmetrical top edge and individually lit locks.
  shape(c,'M-85 -8 C-91 -54 -51 -91 3 -90 C46 -91 84 -52 86 -15 Q70 -24 59 -43 Q17 -58 -16 -45 Q-49 -39 -68 -13 L-79 3Z',gradient(c,-65,-89,62,-12,['#d58e50','#9b5a31','#362322']),ink,3.1)
  shape(c,'M-73 -40 Q-40 -78 -6 -78 Q-35 -60 -60 -29Z','#e3b97967')
  for(let i=0;i<5;i++)shape(c,`M${-57+i*14} ${-45-i*5} Q${-36+i*15} ${-77+i*2} ${-13+i*15} -50`,null,i%2?'#e8b47e90':'#603923c2',2.1)
  shape(c,'M55 -43 Q79 -24 84 -8 L75 4 L65 -16Z','#573425',ink,2.4)
 }else if(role==='driver'){
  // Practical municipal cap and a side fringe, different silhouette from father.
  shape(c,'M-83 -24 Q-94 -84 -28 -99 Q22 -112 65 -83 Q86 -66 83 -28 Q5 -48 -83 -24Z',gradient(c,-66,-100,69,-28,['#f4c565','#d68a32','#88501f']),ink,3.8)
  shape(c,'M-83 -25 Q0 -46 88 -27 Q108 -25 104 -17 Q15 -24 -93 -13Z','#a26528',ink,3.2)
  stroke(c,[[-55,-82],[-25,-97],[14,-100]],'#ffe6a5',3.3)
  shape(c,'M-13 -79 h29 v23 h-29Z','#354959',ink,2);stroke(c,[[-8,-68],[11,-68]],'#e7d6a9',2.5)
  for(let x=-44;x<51;x+=13)shape(c,`M${x} -91 Q${x+4} -70 ${x+4} -48`,null,'#a9703d70',1)
 }else if(role==='neighbor'){
  // Gray side-swept hair and bun; no generic male tufts.
  ellipse(c,70,-47,23,24,'#a7a19b',ink,3)
  shape(c,'M-84 -1 Q-88 -52 -49 -77 Q0 -99 46 -79 Q80 -62 86 -20 Q64 -24 45 -53 Q22 -38 1 -58 Q-21 -44 -42 -53 Q-60 -27 -76 -13Z',gradient(c,-70,-81,60,-20,['#eee7d9','#b7b6b1','#6c6a72']),ink,2.9)
  for(let i=0;i<6;i++)shape(c,`M${-60+i*15} -34 Q${-32+i*10} -72 ${-10+i*11} -70`,null,i%2?'#eff0e7b0':'#66667293',1.3)
 }else if(role==='child'){
  // Rounded bob, twin braids and clips; child remains part of same visual family.
  ellipse(c,-78,-7,18,32,'#6f432b',ink,3);ellipse(c,78,-7,17,31,'#6f432b',ink,3)
  shape(c,'M-85 -3 Q-94 -65 -47 -85 Q3 -106 55 -81 Q90 -58 84 -6 Q62 -18 48 -51 Q20 -33 -9 -52 Q-36 -28 -58 -48 Q-69 -21 -84 -3Z',gradient(c,-60,-87,62,-13,['#e1a96f','#a36740','#69402c']),ink,3.0)
  for(let x of [-80,80]){ellipse(c,x,7,8,9,'#f4a6a4',ink,1.5);ellipse(c,x,19,6,7,'#985837',ink,1.7)}
  shape(c,'M42 -62 Q60 -66 64 -52 L45 -50Z','#e8a1a1',ink,1.8)
  shape(c,'M-57 -62 Q-28 -85 4 -83',null,'#fce2b6ac',2)
 }
}
function accessories(c,role,D,{night,dark,yaw}){
 const {shape,ellipse,stroke,gradient}=D;const x=Math.sin(yaw)*28;const ink=night?'#263148':'#30242b'
 if(role==='driver'){
  shape(c,`M${x-25} 15 Q${x-15} 2 ${x} 12 Q${x+15} 2 ${x+25} 15 Q${x+13} 24 ${x} 18 Q${x-13} 24 ${x-25} 15Z`,gradient(c,x-25,7,x+25,24,['#86532e','#482e24']),ink,2.1)
  for(let q=-16;q<=16;q+=6)stroke(c,[[x+q,10],[x+q+1,18]],'#b17b4b82',.9)
 }
 if(role==='neighbor'){
  for(let sign of [-1,1]){ellipse(c,x+sign*27,-2,23,19,null,ink,2.7);stroke(c,[[x+sign*49,-7],[x+sign*59,-15]],'#5e4952',2.4)}
  shape(c,`M${x-4} -3 Q${x} -8 ${x+4} -3`,null,ink,2.7)
  for(let sign of [-1,1])shape(c,`M${x+sign*41} 25 q${sign*4} -4 ${sign*8} -1`,null,'#9b7a7a99',1.5)
 }
 if(role==='father'){
  // a little stubble, not a second mustache or identical face.
  
 }
 if(role==='child'){
  for(let sign of [-1,1])ellipse(c,x+sign*32,18,10,5,'#e9989d77')
 }
}
module.exports={cloth,hair,accessories}
