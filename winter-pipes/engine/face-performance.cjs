/* Reference acting: observed expression changes at source-frame boundaries.
   These are semantic controls, not raster sprites. The same rig draws each expression. */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const STATES={
 shout:['ring','shout','worried'], smile:['dot','smile','soft'], neutral:['dot','flat','soft'], happy:['arc','smile','soft'],
 relief:['flat','smile','soft'], blinkSmile:['flat','smile','soft'], sleepy:['flat','flat','soft'],
 halfSmile:['half','smile','soft'], halfGrin:['half','grin','soft'], smug:['half','smirk','soft'],
 halfFlat:['half','flat','soft'], halfWorry:['half','worry','worried'], halfSpeak:['half','flat','worried'], angrySpeak:['half','shout','angry'], narrowWorry:['narrow','worry','worried'],
 wideWorry:['ring','worry','worried'], wideFlat:['ring','flat','worried'], wideTeeth:['ring','teeth','worried'],
 wideGrin:['ring','grin','soft'], closedGrin:['arc','grin','soft'], closedWorry:['flat','worry','worried'],
 angryTeeth:['half','teeth','angry'], angryClosed:['flat','worry','angry'],
 squintTeeth:['squeeze','teeth','angry'], squintWorry:['squeeze','worry','angry'],
 halfTeeth:['half','teeth','worried'], closedTeeth:['flat','teeth','worried'],
 dead:['cross','worry','worried'], deadGrin:['cross','grin','soft'],
 cryWide:['ring','worry','worried',1], cryHalf:['narrow','worry','worried',1], cryClosed:['flat','worry','worried',1],
 crySqueeze:['squeeze','worry','angry',1], crySqueezeTeeth:['squeeze','teeth','angry',1]
};
// Observed at 30 fps, including held expressions and one-to-three-frame eyelid changes.
const F={
 opening:[[0,'smile'],[7,'blinkSmile'],[13,'smile'],[19,'relief'],[32,'happy'],[64,'deadGrin'],[69,'dead']],
 recognize_tree:[[228,'happy'],[273,'halfSmile'],[288,'smile'],[318,'happy'],[350,'halfSmile'],[355,'halfGrin'],[359,'wideWorry'],[374,'narrowWorry'],[379,'halfFlat'],[389,'sleepy'],[394,'halfFlat'],[424,'wideTeeth'],[443,'wideFlat']],
 run_under_tree:[[519,'wideWorry'],[553,'relief'],[559,'closedGrin'],[564,'wideWorry'],[569,'closedWorry'],[574,'wideWorry']],
 sap_contact:[[726,'wideWorry'],[732,'squintWorry'],[738,'squintTeeth'],[749,'halfWorry']],
 painful_rain:[[814,'squintTeeth'],[824,'angryClosed'],[829,'halfWorry'],[839,'halfFlat']],
 next_morning:[[906,'angryTeeth'],[949,'angryClosed'],[976,'halfWorry'],[1009,'closedWorry'],[1014,'halfFlat'],[1034,'happy']],
 bite_reaction:[[1060,'wideGrin'],[1069,'closedGrin'],[1074,'happy'],[1129,'halfFlat'],[1154,'closedWorry'],[1159,'wideWorry'],[1174,'cryWide'],[1175,'cryClosed'],[1179,'cryWide']],
 leaf_mistake:[[1295,'wideTeeth'],[1327,'angryTeeth'],[1349,'closedGrin'],[1354,'smile'],[1384,'relief'],[1388,'happy'],[1404,'sleepy'],[1409,'halfFlat'],[1429,'narrowWorry'],[1434,'wideWorry'],[1453,'narrowWorry'],[1459,'squintTeeth']],
 water_relief:[[1476,'angryTeeth'],[1498,'squintTeeth'],[1513,'relief']],
 campfire:[[1524,'neutral'],[1559,'closedTeeth'],[1564,'halfTeeth'],[1584,'closedGrin'],[1588,'smile'],[1644,'narrowWorry'],[1648,'wideWorry'],[1678,'halfWorry'],[1684,'halfFlat'],[1720,'relief'],[1760,'closedWorry'],[1764,'squintWorry']],
 eye_irritation:[[1795,'crySqueeze'],[1800,'cryClosed'],[1803,'cryWide'],[1814,'cryHalf'],[1818,'crySqueeze']],
 thermal_lungs:[[1869,'crySqueeze'],[1879,'cryWide'],[1899,'cryClosed'],[1904,'cryWide'],[1919,'cryHalf'],[1924,'crySqueezeTeeth']],
 safe_sand:[[1949,'happy'],[2013,'sleepy'],[2019,'smug'],[2039,'relief']]
};
function sample(id,t){
 const rows=F[id];if(!rows)return null;
 let f=t*30,j=rows.findIndex(r=>r[0]>f);if(j<0)j=rows.length;
 const i=Math.max(0,j-1),b=rows[i],a=rows[Math.max(0,i-1)];
 const u=a===b?1:smooth((f-b[0]+1.25)/2.5);
 if(j<rows.length&&f>rows[j][0]-1.25){return {from:b[1],to:rows[j][1],mix:smooth((f-rows[j][0]+1.25)/2.5),state:f<rows[j][0]?b[1]:rows[j][1]};}
 return {from:a[1],to:b[1],mix:u,state:u<.5?a[1]:b[1]};
}
const eyeH={dot:1,half:.68,flat:.02,arc:.02,ring:1,narrow:.28,squeeze:.04,cross:1};
function draw(c,face,yaw,opts,D,light){
 const {shape,ellipse,stroke}=D,{night,heat,dark}=light; const A=STATES[face.from]||STATES.smile,B=STATES[face.to]||A,u=face.mix,active=u<.5?A:B;
 const ink=night?'#172039':dark,side=Math.abs(Math.sin(yaw)),ring=active[0]==='ring'||active[0]==='narrow',tear=mix(A[3]||0,B[3]||0,u);
 // Eye and eyebrow positions are independently shaped; two eyes remain visible in a 3/4 pose.
 c.save();c.translate(Math.sin(yaw)*32,-1);if(opts.identityStyle)c.scale(1.22,1.12);c.globalAlpha*=smooth((Math.cos(yaw)+.30)/.42);
 const sx=(ring?19.3:21.5)*(1-.15*side);
 const [gx,gy]=opts.gaze||[0,0],lift=opts.browLift||0;
 const brow=(state,sign)=>{const x=state[2];return x==='angry'?[sign*-7,0,-1]:x==='worried'?[sign*3,sign===-1?0:1.2,1]:[0,0,0]};
 for(const sign of [-1,1]){
  const x=sign*sx,y=0;
  const b1=brow(A,sign),b2=brow(B,sign),s=mix(b1[0],b2[0],u),by=-29-lift+mix(b1[1],b2[1],u),arc=6+mix(b1[2],b2[2],u);
  c.save();if(side>.9&&Math.sign(Math.sin(yaw))!==sign)c.globalAlpha*=1-.42*smooth((side-.9)/.1);
  // Variable-thickness drawn brow, not a generic line.
  shape(c,`M${x-14} ${by-s} Q${x-4} ${by-arc} ${x+12} ${by+s-1} Q${x+16} ${by+s+2} ${x+12} ${by+s+4.8} Q${x-2} ${by-arc+6.5} ${x-13} ${by-s+5.7} Q${x-16} ${by-s+2} ${x-14} ${by-s}Z`,ink);
  if(opts.shiverAmount>.01){c.save();c.globalAlpha*=opts.shiverAmount*.5;for(let j=0;j<3;j++){let z=x-9+j*9;stroke(c,[[z,by+5],[z+Math.sin(opts.shiverPhase+j)*3,by-3],[z+4,by+3]],ink,1.6)}c.restore();}
  if(tear>.18){c.save();c.globalAlpha*=tear*.78;ellipse(c,x,y+4,18.5,14.2,heat>.35?'#a8403c55':'#d56c7460');c.restore()}
  const mode=active[0],opening=mix(eyeH[A[0]],eyeH[B[0]],u),ww=mix(A[0]==='ring'||A[0]==='narrow'?15.8:12,B[0]==='ring'||B[0]==='narrow'?15.8:12,u);
  if(mode==='cross'){stroke(c,[[x-9,y-9],[x+9,y+9]],ink,4.4);stroke(c,[[x+9,y-9],[x-9,y+9]],ink,4.4)}
  else if(mode==='squeeze'){
   // Original expression squeezes INWARD: left > and right <.
   stroke(c,[[x+sign*9,y-8],[x-sign*8,y],[x+sign*9,y+8]],ink,4.7);
  }else if(mode==='flat'||mode==='arc'){
   if(opening>.18){ellipse(c,x+gx*2,y+gy*1.6,5.8,Math.max(1.3,8.0*opening),ink);}
   else if(mode==='arc')shape(c,`M${x-10} ${y+4} Q${x} ${y-10} ${x+10} ${y+4}`,null,ink,4.4);
   else shape(c,`M${x-11} ${y} Q${x} ${y+3.7} ${x+10} ${y}`,null,ink,4.1);
  }else if(mode==='half'){
   stroke(c,[[x-12,y-3],[x+12,y-3]],ink,4.6);ellipse(c,x+gx*2.3,y+3.2+gy,7.3,9.7*Math.max(.32,opening),ink);
  }else if(mode==='ring'||mode==='narrow'){
   let hh=mode==='narrow'?6.8:15.7;hh=Math.max(3,hh*clamp(opening,.27,1));
   const eyeFill=tear>.4?(heat>.3?'#fac4b9':night?'#b8b7ed':'#f4c5bc'):night?'#8da1e8':'#deddea';
   ellipse(c,x,y,ww,hh,eyeFill,ink,4.6);
   ellipse(c,x+gx*4,y+gy*Math.min(4,hh*.6),4.9,Math.min(5.0,hh*.57),ink);
   if(tear>.45&&hh>8){for(let j=0;j<3;j++){let a=(j*2.3+1.3+sign*.18);stroke(c,[[x+Math.cos(a)*ww*.64,y+Math.sin(a)*hh*.64],[x+Math.cos(a)*ww*.96,y+Math.sin(a)*hh*.94]],'#d4787e',.9);}}
  }else ellipse(c,x+gx*2.7,y+gy*2.3,7.1,Math.max(1.3,10.2*opening),ink);
  if(tear>.03){c.save();c.globalAlpha*=tear;shape(c,`M${x-3} 11 Q${x-7} 28 ${x-4} 44 L${x+3} 45 Q${x+1} 30 ${x+4} 12Z`,'#66b9eb');shape(c,`M${x} 14 Q${x-2} 31 ${x} 42`,null,'#a1e8ff99',1.7);c.restore()}
  c.restore();
 }
 const mouth=active[1],mouthParams={shout:[20,21,25,29],smile:[16,24,32,9],flat:[13,30,30,9],smirk:[17,25,34,9],worry:[17,34,26,0],teeth:[20,24,22,16],grin:[27,23,29,21]};
 const a=mouthParams[A[1]],b=mouthParams[B[1]],w=mix(a[0],b[0],u),y=mix(a[1],b[1],u),cy=mix(a[2],b[2],u),h=mix(a[3],b[3],u);
 if(A[1]==='shout'||B[1]==='shout'){const opening=Math.max(1.1,h*.57);ellipse(c,0,y+opening*.77,w,opening,ink);if(opening>5){c.save();c.globalAlpha*=clamp((opening-5)/6);ellipse(c,0,y+opening*1.20,w*.62,Math.max(1.5,opening*.24),'#b16b71');stroke(c,[[-w*.65,y+opening*.22],[w*.65,y+opening*.22]],'#eeeae9',Math.min(3,opening*.3));c.restore()}}
 else if(mouth==='teeth'){
  shape(c,`M${-w} ${y+3} Q${-w-2} ${y} ${-w+3} ${y-1} L${w-4} ${y-1} Q${w+1} ${y} ${w} ${y+4} L${w-1} ${y+h-2} Q0 ${y+h+2} ${-w+1} ${y+h-2}Z`,'#eeeae9',ink,3.5);
  stroke(c,[[-w+3,y+h*.55],[w-3,y+h*.55]],ink,1.6);for(let i of [-1,1])stroke(c,[[i*w*.42,y+1],[i*w*.42,y+h*.5]],ink,1.3);
 }else if(mouth==='grin'){
  shape(c,`M${-w} ${y} Q0 ${cy+1} ${w} ${y} Q${w*.62} ${y+h} 0 ${y+h} Q${-w*.62} ${y+h} ${-w} ${y}Z`,ink);
  shape(c,`M${-w+5} ${y+3} Q0 ${cy+3} ${w-5} ${y+3} L${w-8} ${y+8} Q0 ${cy+8} ${-w+8} ${y+8}Z`,'#f8f1e9');for(let i=-1;i<=1;i++)stroke(c,[[i*w*.34,y+4],[i*w*.34,y+10]],ink,1.5);
 }else if(mouth==='worry')shape(c,`M${-w} ${y} Q${-w*.55} ${y} 0 ${cy} Q${w*.52} ${y} ${w} ${y}`,null,ink,4.0);
 else if(mouth==='flat')ellipse(c,0,y,w,Math.max(1.7,h*.55),ink);
 else shape(c,`M${-w} ${y} Q0 ${cy} ${w} ${mouth==='smirk'?y-4:y} Q${w*.56} ${y+h+2} 0 ${y+h+3} Q${-w*.6} ${y+h+1} ${-w} ${y}Z`,ink);
 c.restore();
}
module.exports={F,STATES,sample,draw};
