const fs=require('fs'),path=require('path');
const E=require('./engine.cjs'),Factory=require('./master-character.cjs'),specs=require('./cast-specs.cjs'),Soft=require('./soft-body.cjs');
const D={shape:E.shape,ellipse:E.ellipse,stroke:E.stroke,gradient:E.gradient,leaf:E.leaf,Path2D:E.Path2D,renderPose:E.renderPose};
// Each actor has its own fixed anatomy, rather than a recolor or per-frame deformation.
Object.assign(specs.father.head,{width:178,height:174});
Object.assign(specs.father.torso,{width:115,depth:96,shoulderX:51});
Object.assign(specs.neighbor.head,{width:181,height:170,neckToCenter:80});
Object.assign(specs.neighbor.torso,{width:138,length:147,depth:106,shoulderX:61,shoulderY:132,hipX:20});
Object.assign(specs.neighbor.limbs,{upperArm:76,forearm:77,thigh:80,shin:81,armWidth:10.6,legWidth:9.4});
Object.assign(specs.driver.head,{width:176,height:176,neckToCenter:83});
Object.assign(specs.driver.torso,{width:110,length:156,depth:94,shoulderX:50,shoulderY:140,hipX:18});
Object.assign(specs.driver.limbs,{upperArm:80,forearm:81,thigh:90,shin:90,armWidth:10.6,legWidth:9.6,handRadius:6.4});
const rigs=Object.fromEntries(['father','neighbor','driver'].map(r=>[r,Factory.createMaster(specs[r])]));
const width=760,height=1080,scale=1.8,baseline=1044;
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const frames=process.argv[3]==='range'?Array.from({length:Number(process.argv[5])-Number(process.argv[4])+1},(_,i)=>i+Number(process.argv[4])):process.argv[3]==='all'?Array.from({length:1462},(_,i)=>i):Array.from(new Set([...Array.from({length:25},(_,i)=>i*5),150,180,210,240,270,300,330,360,390,420,480,540,600,690,780,870,960,1050,1160,1230,1290,1349])).sort((a,b)=>a-b);
function pose(role,t,act,yaw){
 const s=specs[role],L=s.limbs,B=s.torso;const squat=act==='work'?52:0,HIP=-(L.thigh+L.shin-5)+squat,head=HIP-B.length-s.head.neckToCenter;
 const lean=act==='work'?0.34:act==='walk'?0.06:0,headX=(B.length+s.head.neckToCenter)*Math.sin(lean),headY=HIP-(B.length+s.head.neckToCenter)*Math.cos(lean);
 const r=B.shoulderX,armY=HIP-B.shoulderY,span=role==='neighbor'?34:role==='driver'?27:30;
 const v=[headX,headY,0,HIP,-span,-L.shin+4,-span,-6,span,-L.shin+4,span,-6,-r-12,armY+49,-r-14,armY+132,r+12,armY+49,r+14,armY+132,-lean*.65,Math.sin(yaw),0];
 if(act==='work'){const q=Math.sin(t*6);v[12]=-25;v[13]=HIP-42;v[14]=45;v[15]=HIP+14;v[16]=112;v[17]=HIP-35;v[18]=145+q*9;v[19]=HIP+14-q*5;v[20]=-.12}
 if(act==='walk'){const step=Math.sin(t*9);v[6]=-span+step*24;v[10]=span-step*24;v[7]=-6-Math.max(0,step)*13;v[11]=-6-Math.max(0,-step)*13;v[14]=-r-20+step*38;v[18]=r+20-step*38;}
 if(act==='point'){const q=Math.sin(t*4)*7;v[16]=r+27;v[17]=armY+26;v[18]=r+105;v[19]=armY+12+q;v[20]=.10}
 if(act==='reach'){const q=Math.sin(t*4)*3;v[16]=r+25;v[17]=armY+39;v[18]=r+83;v[19]=armY+56+q;v[20]=.06}
 if(act==='alarm'){const w=Math.sin(t*4)*9;v[14]=-r-65;v[15]=armY+43+w;v[18]=r+62;v[19]=armY+37-w;v[20]=-.18+Math.sin(t*2)*.035}
 if(act==='coil'){v[14]=-r-22;v[15]=armY+75;v[18]=r+3;v[19]=armY+90;}
 return {v,contact:[true,true],rolls:[0,0],masterYaw:yaw};
}
function shot(role,t){
 if(role==='father')return {act:t<2.85||t>=36.4&&t<41.3?'alarm':t>=5.42&&t<9.25?'point':t>=13.32&&t<17.82?'reach':'stand',face:t<1.5?'shout':t<2.85?'wideWorry':t>=5.42&&t<13.32?'halfSmile':t>=13.32&&t<17.82?'halfFlat':t>=36.4&&t<41.3?'wideWorry':'wideFlat',yaw:.12};
 if(role==='neighbor')return {act:t>=9.25&&t<13.32||t>=41.3?'reach':t>=5.42&&t<9.25?'point':'stand',face:t<9.25?'halfSmile':t<13.32?'halfFlat':t>=41.3?'happy':'halfFlat',yaw:-.10};
 return {act:'coil',face:'halfFlat',yaw:.12};
}
let count=0;const meta={width,height,scale,baseline,unit:.0038,frames:{},roles:['father','neighbor']};
for(const frame of frames){const t=frame/30;meta.frames[frame]={};
 for(const role of meta.roles){const {act,face,yaw}=shot(role,t),p=pose(role,t,act,yaw);const C=E.createCanvas(width,height),c=C.getContext('2d');c.translate(width/2,baseline);c.scale(scale,scale);let audit;
 rigs[role].resetState();const soft=Soft.sample('garbage',t,p,p.v);
 rigs[role].draw(c,t,{pose:p,soft,physicalSprite:true,identityStyle:role,masterYaw:yaw,headYaw:yaw,groundRig:true,facing:0,shoeColor:'#35323A',shoeHighlight:'#A99A87',facePerformance:{state:face,from:face,to:face,mix:0},audit:r=>audit=r},D);
 let name=role+'_'+frame+'.png';fs.writeFileSync(path.join(out,name),C.toBuffer('image/png'));
 meta.frames[frame][role]={name,hand:audit.arms[1][2],head:audit.head,armHits:audit.armTorsoHits,legError:audit.legTargetError};
 }
 if(++count%10===0)console.log('generated',count,'of',frames.length);
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(meta));console.log('complete',count,frames.length);
