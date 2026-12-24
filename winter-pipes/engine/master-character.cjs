/* A single immutable character identity. All per-shot controls are intent, never dimensions. */
const Action=require("./action-tracks.cjs"),Soft=require("./soft-body.cjs"),Face=require("./face-performance.cjs"),Material=require("./reference-material.json");
const Ink=require('./ink.cjs');const Design=require('./cast-style.cjs');
function createMaster(SPEC){
const deepFreeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(deepFreeze);Object.freeze(o)}return o};deepFreeze(SPEC);
const mixColor=(a,b,u)=>{const rgb=x=>x.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16));let x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*u).toString(16).padStart(2,'0')).join('')};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},lerp=(a,b,u)=>a+(b-a)*u;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mag=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(mag(a),1e-8)),dist=(a,b)=>mag(sub(a,b)),mix=(a,b,u)=>add(a,mul(sub(b,a),u));
const S=SPEC.torso,L=SPEC.limbs,H=SPEC.head;let scope=null;const states=new Map();function setContext(id,t){scope={id,t}}function resetState(){states.clear();scope=null;}
const change=(a,b)=>a&&b?Math.max(...a.map((p,i)=>dist(p,b[i]))):0;
function frame(v,opts){
 let hip=[v[2],v[3]],up=unit([v[0]-hip[0],v[1]-hip[1]]);
 if(mag(up)<.1)up=[0,-1];let right=[-up[1],up[0]];
 // All callers may specify a common camera/character scale; intrinsic widths/heights never change.
 const yaw=Number.isFinite(opts.masterYaw)?opts.masterYaw:Number.isFinite(opts.pose?.masterYaw)?opts.pose.masterYaw:clamp(v[21]||0,-1,1)*1.12;
 const co=Math.cos(yaw),si=Math.sin(yaw);
 // Hip-to-neck axis foreshortens when the same physical rig leans into depth
 // during a seated pose. This is projection, never head/torso/bone resizing.
 const pitch=opts.groundRig?.68*smooth(((opts.pose?.seatingIntent||0)-.30)/.70):0,cy=Math.cos(pitch);
 const toPlane=p=>[dot(sub(p,hip),right),dot(sub(p,hip),up)/cy];
 const toBody=(screen,depth=0)=>{const[a,y]=toPlane(screen);return [a*co-depth*si,y,a*si+depth*co]};
 const plane=p=>[p[0]*co+p[2]*si,p[1],-p[0]*si+p[2]*co];
 const project=p=>{let [x,y]=plane(p);return add(hip,add(mul(right,x),mul(up,y*cy)))};
 const soft=opts.soft??{strain:0,width:1,shear:0,headStretch:1,headWidth:1,bulge:0,shiver:0,phase:0};
 const warp=p=>{let n=clamp(p[1]/S.length,0,1),sh=soft.shear*n;return [p[0]*soft.width+sh*co,p[1]*(1+soft.strain),p[2]*soft.width+sh*si]};
 const unwarp=p=>{let y=p[1]/(1+soft.strain),n=clamp(y/S.length,0,1),sh=soft.shear*n;return [(p[0]-sh*co)/soft.width,y,(p[2]-sh*si)/soft.width]};
 return {hip,up,right,yaw,co,si,cy,pitch,toPlane,toBody,plane,project,warp,unwarp,soft,bodyAngle:Math.atan2(up[0],-up[1])}
}
function ik3(root,target,l1,l2,pole){
 let d=sub(target,root),raw=mag(d);if(raw<1e-5)d=[0,-1,0],raw=1;
 const u=unit(d),r=clamp(raw,Math.abs(l1-l2)+.25,l1+l2-.08),end=add(root,mul(u,r)),along=(l1*l1-l2*l2+r*r)/(2*r),off=Math.sqrt(Math.max(0,l1*l1-along*along));
 let side=sub(pole,mul(u,dot(pole,u)));if(mag(side)<1e-4)side=sub([0,0,1],mul(u,u[2]));if(mag(side)<1e-4)side=sub([1,0,0],mul(u,u[0]));
 return [root,add(add(root,mul(u,along)),mul(unit(side),off)),end]
}
function radiusAt(y){
 y=y*166/S.length;
 if(y< -18||y>165)return null;
 const x=y>145?lerp(43,30,clamp((y-145)/20)):y<7?lerp(35,46,clamp((y+18)/25)):47+3*Math.sin(Math.PI*y/145);
 return [x*S.width/102,S.depth*.50+2*Math.sin(Math.PI*clamp(y/165))]
}
function clearance(p,F){if(F)p=F.unwarp(p);let rr=radiusAt(p[1]);if(!rr)return 100;let d=Math.hypot(p[0]/(rr[0]+L.armWidth*.38),p[2]/(rr[1]+L.armWidth*.48));return (d-1)*Math.min(...rr)}
// Test depth against the *visible* front of the torso shell at the projected point.
 // This separates a truly hidden far arm from a forearm that crosses in front of the shirt.
function frontGap(p,F){
 const uu=F.unwarp(p),rr=radiusAt(uu[1]);if(!rr)return 100;const [aa,,d]=F.plane(p),a=aa-F.soft.shear*clamp(uu[1]/S.length,0,1),rx=rr[0]*F.soft.width,rz=rr[1]*F.soft.width,co=F.co,si=F.si;
 const A=si*si/(rx*rx)+co*co/(rz*rz),B=2*a*si*co*(1/(rz*rz)-1/(rx*rx)),C=a*a*(co*co/(rx*rx)+si*si/(rz*rz))-1,D=B*B-4*A*C;
 if(D<0)return 100;return d-(-B+Math.sqrt(D))/(2*A);
}
function bodyHits(chain,F){
 let min=100,hits=0,p=0;
 for(let j=0;j<2;j++)for(let i=1;i<=13;i++){let u=i/13;if(j===0&&u<.16)continue;let c=clearance(mix(chain[j],chain[j+1],u),F);min=Math.min(min,c);if(c<-.25){hits++;p+=(-c)**2}}
 return {min,hits,pen:p}
}
function pairGap(A,B){
 let d=100; // sample capsule center lines, excluding torso shoulder attachment itself.
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let i=1;i<=7;i++)for(let j=1;j<=7;j++)d=Math.min(d,dist(mix(A[a],A[a+1],i/7),mix(B[b],B[b+1],j/7)));
 return d
}
function armCandidates(v,F,opts,i,front,prev){
 const s=i?1:-1,root=F.warp([s*S.shoulderX,S.shoulderY,0]),hand=[v[14+i*4],v[15+i*4]],elbow=[v[12+i*4],v[13+i*4]];
 if(prev){let delta=sub(root,prev[0]);prev=prev.map(p=>add(p,delta));} const p=F.plane(root),mustFront=!!opts.referenceFront?.[i],preferredDepth=mustFront?Math.max(58,p[2]+S.depth*.54):p[2]+(front?S.depth*.68:-S.depth*.68),elbowHint=F.toBody(elbow,preferredDepth);
 const screenTarget=F.toPlane(hand),targetY=clamp(screenTarget[1],-40,300);
 const pole=unit(add(sub(elbowHint,root),[s*19,-4,front?12:-12]));
 const options=[];
 // Exact direction retarget of the approved motion's upper and lower arm.
 const source=opts.pose?.sourceArmVectors?.[i];
 if(source&&!opts.referenceAction){const c0=[root,add(root,mul(unit(source[0]),L.upperArm))];c0.push(add(c0[1],mul(unit(source[1]),L.forearm)));const b=bodyHits(c0,F);let screen=c0.map(F.project);options.push({chain:c0,score:b.pen*1900+b.hits*8000,source:true,hits:b.hits,clearance:b.min,screen,depth:F.plane(c0[2])[2],actual:dist(screen[2],hand)})}
 // Fixed depth shells keep crossed hands outside chest, not inside its mesh. 
 const depths=[...(prev?[F.plane(prev[2])[2]]:[]),preferredDepth,preferredDepth+(front?12:-12),preferredDepth+(front?26:-26),preferredDepth+(front?44:-44),front?68:-68,front?48:-48,front?18:-18,...(opts.referenceAction?[45,65,85,-45,-65,-85]:[])];
 const poles=[...(prev?[unit(sub(prev[1],root))]:[]),pole,unit(add(pole,[s*.6,0,front?.6:-.6])),unit([s*1,-.35,front?.75:-.75]),unit([s*.45,-.7,front?1:-1]),...(opts.referenceAction?[[s,.3,.7],[s,.2,-.7],[s,.9,0],[s,-.9,0],[s,.2,0],[s,-.2,1],[s,-.2,-1]].map(unit):[])];
 // Last-resort small lateral displacement only if the requested screen wrist is unreachable safely.
 for(let displacement of [0,12,25,40,58,78]){
  if(displacement&&options.filter(o=>!o.hits).length>=5)break;
  const t2=add(F.hip,add(mul(F.right,screenTarget[0]+s*displacement),mul(F.up,targetY)));
  for(let depth of depths)for(let k=0;k<poles.length;k++){
   const target=F.toBody(t2,depth),chain=ik3(root,target,L.upperArm,L.forearm,poles[k]),b=bodyHits(chain,F);
   const end=F.project(chain[2]),e=F.project(chain[1]),score=(opts.referenceAction?4:1)*dist(end,hand)**2+(opts.referenceAction?.65:.22)*dist(e,elbow)**2+.07*(depth-preferredDepth)**2+displacement*displacement*.4+k*1.5+b.pen*1900+b.hits*8000;
   options.push({chain,score,hits:b.hits,clearance:b.min,screen:chain.map(F.project),depth,actual:dist(end,hand)});
  }
 }
 // For a visible cross-body hand, solve the actual visible torso shell first.
 // Sample an elbow circle around the shoulder-to-wrist vector instead of assuming
 // the far-side arm always stays behind the costume.
 if(mustFront){
  for(let dx of [0,-8,8,-16,16])for(let dy of [0,8,-8]){
   if(dx||dy){if(options.some(o=>!o.hits&&o.actual<3&&frontGap(o.chain[2],F)>0))continue;}
   let targetScreen=add(F.hip,add(mul(F.right,screenTarget[0]+dx),mul(F.up,targetY+dy)));
   const surface=frontGap(F.toBody(targetScreen,0),F),z0=surface===100?32:Math.max(0,-surface);
   for(let dep of [z0+5,z0+13,z0+24,z0+35]){
    const target=F.toBody(targetScreen,dep);
    for(let j=0;j<18;j++){const a=j*Math.PI/9,pole=[Math.cos(a),j%2?.3:-.3,Math.sin(a)],chain=ik3(root,target,L.upperArm,L.forearm,pole),b=bodyHits(chain,F),screen=chain.map(F.project),err=dist(screen[2],hand);
     options.push({chain,score:err*err+.35*dist(screen[1],elbow)**2+b.pen*1900+b.hits*8000,hits:b.hits,clearance:b.min,screen,depth:F.plane(chain[2])[2],actual:err});
    }
   }
  }
 }
 // An always-external rest solution is retained as a hard safety fallback; no intersection is silently accepted.
 for(let yy of [7,35,75,120])for(let zz of [0,front?38:-38,front?60:-60]){
  let target=[s*72,yy,zz],chain=ik3(root,target,L.upperArm,L.forearm,[s,0,front?.4:-.4]),b=bodyHits(chain,F),end=F.project(chain[2]),e=F.project(chain[1]);
  options.push({chain,score:dist(end,hand)**2+.20*dist(e,elbow)**2+2400+b.pen*1900+b.hits*8000,hits:b.hits,clearance:b.min,screen:chain.map(F.project),depth:F.plane(chain[2])[2],actual:dist(end,hand),fallback:true})
 }
 if(prev){
  // A safe prior pose provides a continuous route; reseed IK with the previous elbow hemisphere.
  let base=options.slice().sort((a,b)=>a.score-b.score).slice(0,8);
  for(let o of base)for(let u of [.22,.42,.63,.82]){let target=mix(prev[2],o.chain[2],u),pole=unit(mix(sub(prev[1],root),sub(o.chain[1],root),u)),chain=ik3(root,target,L.upperArm,L.forearm,pole),b=bodyHits(chain,F),end=F.project(chain[2]),e=F.project(chain[1]);options.push({chain,score:(opts.referenceAction?4:1)*dist(end,hand)**2+.65*dist(e,elbow)**2+b.pen*1900+b.hits*8000,hits:b.hits,clearance:b.min,screen:chain.map(F.project),depth:F.plane(chain[2])[2],actual:dist(end,hand)})}
  let b=bodyHits(prev,F),end=F.project(prev[2]),e=F.project(prev[1]);options.push({chain:prev,score:(opts.referenceAction?4:1)*dist(end,hand)**2+.22*dist(e,elbow)**2+350+b.pen*1900+b.hits*8000,hits:b.hits,clearance:b.min,screen:prev.map(F.project),depth:F.plane(prev[2])[2],actual:dist(end,hand),hold:true});
  for(let o of options){let d=change(prev,o.chain);o.step=d;o.score+=(opts.referenceAction?.32:2.4)*d*d+(d>(opts.referenceAction?45:32)?15000+(d-32)**2*250:0);if(o.source&&!o.hits&&d<=32)o.score-=12000}
 }
  // All collision-free candidates outrank any intersecting candidates: hard constraint.
 if(opts.referenceAction){
  // When the torso material flexes, retain the current elbow hemisphere.
  // A depth branch must not flip just because the shirt moves 1–2 units.
  const continuity=opts.referenceAction==='shiver'||opts.referenceAction==='belly'||opts.referenceAction==='bellyLeaf'||opts.referenceAction==='singleBelly'||opts.referenceAction==='fold'||opts.referenceAction==='warm';
  let travel=prev?dist(F.project(prev[2]),hand):0,limit=Math.max(20,travel*1.15+9);
  if(prev){
   const pp=unit(sub(prev[1],root)),base=prev[2];
   for(let dx of [0,-6,6,-12,12])for(let dz of [0,-7,7,-14,14]){
    const desired=add(base,[dx,0,dz]),chain=ik3(root,desired,L.upperArm,L.forearm,pp),b=bodyHits(chain,F),screen=chain.map(F.project);
    options.push({chain,score:0,hits:b.hits,clearance:b.min,screen,depth:F.plane(chain[2])[2],actual:dist(screen[2],hand)});
   }
   const screenTarget=F.toPlane(hand);
   for(let dep of [F.plane(base)[2]-8,F.plane(base)[2]-4,F.plane(base)[2],F.plane(base)[2]+4,F.plane(base)[2]+8]){
    let target=F.toBody(hand,dep);
    for(let a of [-.16,-.08,0,.08,.16]){
     const po=unit(add(pp,[a,0,-a*.6])),chain=ik3(root,target,L.upperArm,L.forearm,po),b=bodyHits(chain,F),screen=chain.map(F.project);
     options.push({chain,score:0,hits:b.hits,clearance:b.min,screen,depth:F.plane(chain[2])[2],actual:dist(screen[2],hand)});
    }
   }
  }
  for(let o of options){
   const wrist=dist(o.screen[2],hand),elbowError=dist(o.screen[1],elbow),d=prev?change(prev,o.chain):0;
   const handOcclusion=mustFront?Math.max(0,-frontGap(o.chain[2],F)+2):0;
   const localRefine=['recognize_tree','leaf_mistake','run_under_tree','campfire','next_morning','water_relief'].includes(scope?.id);
   const rateLimit=localRefine?Math.min(32,Math.max(11,travel*.92+7)):limit;
   const depthJump=prev?Math.max(Math.abs(o.chain[1][2]-prev[1][2]),Math.abs(o.chain[2][2]-prev[2][2])):0;
   const temporal=prev?((continuity?3.2:1.5)*d*d+(localRefine?225:continuity?105:45)*Math.max(0,d-rateLimit)**2+(localRefine?95*Math.max(0,depthJump-Math.min(27,travel*.68+9))**2:0)):0;
   o.score=10*wrist*wrist+.75*elbowError*elbowError+12*handOcclusion*handOcclusion+.035*(o.depth-preferredDepth)**2+temporal+(o.fallback?350:0)+(o.hold?120:0)+o.hits*12000;
  }
  options.sort((a,b)=>(a.hits?1:0)-(b.hits?1:0)||a.score-b.score);
  // Keep diverse depth shells; seven near-identical candidates could make crossing gestures impossible.
  const picked=[],bins=new Set();for(let o of options){let k=Math.round(o.depth/14)+'_'+Math.round(o.chain[1][2]/30);if(!bins.has(k)){picked.push(o);bins.add(k)}if(picked.length>=12)break}return picked;
 }
 if(!prev)for(let o of options)if(o.source&&!o.hits)o.score-=12000;options.sort((a,b)=>(a.hits?1:0)-(b.hits?1:0)||a.score-b.score);return options.slice(0,Math.min(7,options.length));
}
function solveArms(v,F,opts,prior){
 // Near/far selected by camera depth unless a scene explicitly asks to hold a visible prop in one hand.
 let near=opts.frontArm??(F.plane(F.warp([S.shoulderX,S.shoulderY,0]))[2]>F.plane(F.warp([-S.shoulderX,S.shoulderY,0]))[2]?1:0);
 const a=armCandidates(v,F,opts,0,near===0,prior?.arms?.[0]),b=armCandidates(v,F,opts,1,near===1,prior?.arms?.[1]);let best;
 for(const u of a)for(const w of b){let gap=pairGap(u.chain,w.chain),score=u.score+w.score+(u.hits+w.hits)*1e7+Math.max(0,8-gap)**2*3000+(gap<6.5?1e7:0);if(!best||score<best.score)best={arms:[u,w],gap,score,near};}
 return best
}
function solveLegs(v,F,opts,prior){
 const candidates=[0,1].map(i=>{
  const sign=i?1:-1,seatedPitch=opts.groundRig?smooth((108-Math.abs(v[3]))/96):0,root=[sign*S.hipX,S.hipY,0],screenRoot=F.project(root),f=[v[6+i*4],v[7+i*4]],k=[v[4+i*4],v[5+i*4]];
  const d=dist(F.toPlane(screenRoot),F.toPlane(f)),rd=F.plane(root)[2],maxDepth=Math.sqrt(Math.max(0,(L.thigh+L.shin-.12)**2-d*d));
  const desired=opts.pose?.footDepth?.[i]??rd+sign*Math.sin(F.yaw)*(-9),out=[],prev=prior?.legs?.[i],seatIntent=opts.pose?.seatingIntent||0;
  let poleHint=F.toBody(k,rd);
  for(let z of [...(prev?[F.plane(prev[2])[2]]:[]),desired,rd,desired+sign*14,desired-sign*14,desired+sign*29,desired-sign*29,...(opts.xray?[desired+sign*45,desired-sign*45,rd+sign*85,rd-sign*85]:[])]){
   let depth=rd+clamp(z-rd,-maxDepth,maxDepth),target=F.toBody(f,depth);
   // Knees bend toward anatomical forward, not an arbitrary left/right screen normal.
   const upPole=unit(F.toBody([F.hip[0],F.hip[1]-100],sign*16)),priorPole=prev?unit(sub(prev[1],root)):[sign*.1,0,1],seatPole=unit(mix(priorPole,upPole,smooth(seatIntent)*.48+.04));
   for(let pole of [...(opts.pose?.crouch?[unit(sub(F.toBody(k,desired),root)),unit(add(sub(F.toBody(k,desired),root),[0,.1,.65]))]:[]),...(seatIntent>.001?[seatPole,unit(mix(seatPole,upPole,.35)),unit(sub(F.toBody(k,desired),root)),unit(add(sub(F.toBody(k,desired),root),[0,.4,.3])),[sign*.04,1,0],[sign*.1,.7,-.4],[sign*.1,.7,.4]]:[]),...(prev?[priorPole]:[]),opts.xray?[sign*.12,0,sign*.93]:[sign*.11,lerp(.04,.85,seatedPitch),lerp(1,.6,seatedPitch)],unit(add(sub(poleHint,root),[sign*.10,0,.70])),[sign*.28,.05,.95],[sign*.08,.8,.6]]){
    let chain=ik3(root,target,L.thigh,L.shin,pole),screen=chain.map(F.project),err=dist(screen[2],f),score=err*err*1000+(opts.pose?.crouch?9:seatIntent>.1?5.5:opts.pose?.approvedMotionFrame!=null?2.1:.24)*dist(screen[1],k)**2+.19*(depth-desired)**2;if(opts.groundRig&&seatedPitch>.001){let kneeY=screen[1][1];score+=Math.max(0,kneeY+2+10*seatedPitch)**2*1500*seatedPitch;
     if(seatIntent>.25&&Math.abs(v[3])<90&&k[1]<-32){const wanted=Math.min(-18,k[1]*.5);score+=Math.max(0,kneeY-wanted)**2*60*seatIntent;}
   }  if(prev){let d=change(prev,chain),kd=dist(prev[1],chain[1]);score+=2.7*d*d+(d>34?(d-34)**2*130:0)+(kd>32?(kd-32)**2*1800:0)}
    out.push({chain,screen,target:f,error:err,reach:d,score})
   }
  }
  out.sort((a,b)=>a.score-b.score);if(opts.xray){let picked=[],bins=new Set();for(let o of out){let k=Math.round(o.chain[2][2]/12)+'_'+Math.round(o.chain[1][2]/12);if(!bins.has(k)){picked.push(o);bins.add(k)}if(picked.length>=26)break}return picked;}return out.slice(0,opts.id==='final'?18:8)
 });
 let best;
 for(let a of candidates[0])for(let b of candidates[1]){let gap=pairGap(a.chain,b.chain),score=a.score+b.score+Math.max(0,7-gap)**2*2500+(gap<5.5?1e6:0);if(!best||score<best.score)best={legs:[a,b],gap,score}}
 best.legs.pairGap=best.gap;return best.legs
}
function evaluate(v,opts={}){
 const key=scope?.id??opts.id,now=scope?.t,stored=key?states.get(key):null,prior=stored&&Number.isFinite(now)&&now>=stored.t-1e-6&&now-stored.t<.075?stored:null;
 opts={...opts,soft:opts.soft??Soft.sample(scope?.id,scope?.t??0,opts.pose,v)};let F=frame(v,opts);const leg0=solveLegs(v,F,opts,prior);let displacement=0;
 // If a planted foot is barely beyond reach, lower the complete body without translating feet.
 // Source growth/stretch is never permitted. IK itself remains length invariant.
 if(opts.groundRig&&leg0.some(l=>l.error>.1)){
  for(let j=0;j<2;j++)if(leg0[j].error>.1){let a=leg0[j].screen[0],f=leg0[j].target,dx=f[0]-a[0],dy=f[1]-a[1];if(dy>0)displacement=Math.max(displacement,dy-Math.sqrt(Math.max(1,(L.thigh+L.shin-.5)**2-dx*dx)))}
  if(displacement>0){v=v.slice();for(let j of [1,3,13,15,17,19])v[j]+=displacement;F=frame(v,opts)}
 }
 const A=solveArms(v,F,opts,prior),legs=solveLegs(v,F,opts,prior);if(key&&Number.isFinite(now))states.set(key,{t:now,arms:A.arms.map(a=>a.chain),legs:legs.map(l=>l.chain)});
 const head=add(F.project(F.warp([0,S.length,0])),mul(F.up,H.neckToCenter*F.cy*F.soft.headStretch));
 const headAngle=clamp((v[20]||0)*.86+F.bodyAngle*.23+F.soft.shiver*.018*Math.sin(F.soft.phase-.7),-1.3,1.3);
 const widthProjection=Math.sqrt(Math.pow(S.width*F.co,2)+Math.pow(S.depth*F.si,2));
 return {F,v,soft:F.soft,arms:A.arms,near:A.near,pairGap:A.gap,legs,head,headAngle,widthProjection,headWidth:H.width,headHeight:H.height,torsoLen:S.length,headCenterDistance:S.length+H.neckToCenter,hip:F.hip,displacement,dimensions:SPEC};
}
function draw(c,t,opts,D){
 const {shape,ellipse,stroke,gradient,leaf,Path2D,renderPose}=D;
 let pose=opts.pose||renderPose(t); if(scope){const a=Action.apply(scope.id,t,pose,opts,SPEC);pose=a.pose;opts=a.opts;} if(opts.propContact){const k=opts.propContact, v=pose.v.slice(), i=14+(k.side||0)*4;v[i]=lerp(v[i],k.x,k.weight);v[i+1]=lerp(v[i+1],k.y,k.weight);pose={...pose,v};} opts={...opts,pose,facePerformance:opts.facePerformance??(scope?Face.sample(scope.id,t):null)};const v=pose.v,q=evaluate(v,{...opts,pose}),F=q.F;
 const night=!!opts.night,sunset=!!opts.sunset,light=opts.fireLight||0,sick=opts.sick||0,heat=opts.heat||0;
 const xray=!!opts.xray,dark=xray?'#c5f5ff':night?'#151d38':SPEC.palette.ink,edge=xray?'#52b9d8':night?'#59648a':sunset?'#c8a476':'#b9a38a';
 const grd=opts.groundRig,shade=night?'#151a338c':'#81634975';
 const lean=q.F.bodyAngle;
 const ground=grd?0:Math.max(...q.legs.map(l=>l.screen[2][1]))+6;
 function limb(p,w,far){const [a,b,d]=p,pre=mix(b,a,.13),post=mix(b,d,.13);if(xray){c.save();c.shadowColor='#55def3';c.shadowBlur=7;shape(c,`M${a} L${pre} Q${b} ${post} L${d}`,null,'#b5edfa',w*.86);ellipse(c,b[0],b[1],w*.50,w*.50,'#def8ff');c.restore();return}shape(c,`M${a} L${pre} Q${b} ${post} L${d}`,null,far?(night?'#252c45':'#453541'):dark,w);shape(c,`M${a[0]-w*.20} ${a[1]} L${pre[0]-w*.20} ${pre[1]} Q${b[0]-w*.20} ${b[1]} ${post[0]-w*.20} ${post[1]} L${d[0]-w*.20} ${d[1]}`,null,edge,opts.identityStyle?w*.065:w*.18)}
 function shadow(x,y,r,a){c.save();c.translate(x,y);c.scale(1,.18);c.globalAlpha=a;let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,shade);g.addColorStop(1,'#6f563200');ellipse(c,0,0,r,r,g);c.restore()}
 if(!xray&&!opts.physicalSprite)shadow(F.hip[0],ground,98,.75);
 for(let i=0;i<2;i++){const l=q.legs[i],p=l.screen[2],air=grd?Math.max(0,-p[1]-6):0;if(!xray&&!opts.physicalSprite)shadow(p[0],ground,27,.95/(1+air*.06))}
 function shoe(l,i){const p=l.screen[2];if(xray){stroke(c,[[p[0]-10,p[1]+4],[p[0]+12,p[1]+4]],'#b8effb',4);return}c.save();c.translate(...p);let yaw=opts.facing===0?(i?1:-1):(opts.facing??Math.sign(F.si||1)),roll=opts.footRotByLeg?.[i]??pose.rolls?.[i]??0; const seated=clamp(pose.seatingIntent||0);if(seated>.12){c.scale(yaw<0?-1:1,1);c.translate(-10,6);c.rotate(-.40*seated*(i?.8:1));c.translate(10,-6)}else{c.rotate(roll);c.scale(yaw<0?-1:1,1)}shape(c,'M-10 -3 Q-12 -4 -12 2 L-10 6 L18 6 Q23 4 20 0 L4 -4Z',night?'#777d86':opts.shoeColor||'#e5ce8e',dark,2.8);stroke(c,[[-9,2],[18,3]],night?'#687588':opts.shoeHighlight||'#f6e6be',1.4);c.restore()}
 c.lineCap='round';c.lineJoin='round'
 // Extend the artwork inside the pelvis and shoulder, without altering any joint.
 if(opts.identityStyle&&!xray){
  for(let i of [0,1]){
   const hip=q.legs[i].screen[0],shoulder=q.arms[i].screen[0]
   stroke(c,[hip,F.project(F.warp([i?12:-12,17,0]))],dark,L.legWidth)
   stroke(c,[shoulder,F.project(F.warp([(i?1:-1)*S.shoulderX*.62,S.shoulderY-4,0]))],dark,L.armWidth)
  }
 }
 const far=1-q.near;
 const legNear=F.plane(q.legs[0].chain[0])[2]>F.plane(q.legs[1].chain[0])[2]?0:1;for(let i of [1-legNear,legNear]){limb(q.legs[i].screen,L.legWidth,i===far);shoe(q.legs[i],i)}
 function drawArm(i){const a=q.arms[i];if(opts.referenceAction&&!xray){stroke(c,a.screen,i===far?(night?'#252c45':'#453541'):dark,L.armWidth);stroke(c,a.screen.map(p=>[p[0]-L.armWidth*.20,p[1]]),edge,opts.identityStyle?L.armWidth*.065:L.armWidth*.18)}else limb(a.screen,L.armWidth,i===far);const p=a.screen[2];if(xray){for(let j=0;j<4;j++)stroke(c,[p,[p[0]+(j-1.5)*4,p[1]+10]],'#bdeefa',1.7);return}ellipse(c,p[0],p[1],L.handRadius*1.48,L.handRadius*1.46,dark);ellipse(c,p[0]-.6,p[1]-.6,1.15,1.1,'#fae7dd');if(!opts.identityStyle)ellipse(c,p[0]-.9,p[1]-.8,1.65,1.35,edge)}
 drawArm(far);if(opts.referenceAction&&!xray)drawArm(q.near);
 // Soft shirt envelope and permanent pelvis. Each pant cuff follows its own
 // fixed thigh origin, rather than sliding independently when the actor turns/sits.
 const bulge=q.soft.bulge,bias=Math.sin(F.yaw)*3.2;
 const shirt=`M-37 -166 Q-47 -165 -48 -153 C${-50-bulge+bias} -115 ${-52-bulge+bias} -74 -49 -35 Q-48 -13 -29 -9 Q3 -5 29 -10 Q49 -12 50 -33 C${53+bulge+bias} -78 ${51+bulge+bias} -122 47 -151 Q45 -165 35 -166 Q0 -169 -37 -166Z`;
 const shorts=opts.identityStyle==='neighbor'?'M-46 -20 Q0 -25 46 -20 L49 8 Q0 13 -49 8Z':opts.identityStyle?'M-45 -17 Q0 -20 45 -17 L40 3 Q0 12 -40 3Z':'M-35 -15 Q0 -19 35 -15 L33 8 Q0 16 -33 8Z';
 if(opts.identityStyle&&!xray&&opts.thermal===undefined){
  c.save();c.translate(...F.hip);c.rotate(lean);
  c.transform(q.widthProjection/102*q.soft.width,0,-q.soft.shear/S.length,F.cy*(1+q.soft.strain)*S.length/166,0,0);
  Ink.cloth(c,q,opts,D);c.restore();
 }else{
 c.save();if(grd&&opts.seated){c.beginPath();c.rect(-5000,-5000,10000,5002);c.clip()}
 if(!xray&&!opts.identityStyle){
  for(let i of [1-legNear,legNear]){
   const root=q.legs[i].screen[0],knee=q.legs[i].screen[1],d=unit(sub(knee,root)),angle=Math.atan2(-d[0],d[1]);
   c.save();c.translate(...root);c.rotate(angle);
   const w=13.7+3.4*Math.abs(F.co),base=i===legNear?SPEC.palette.shorts:['#233b64','#2e4b74','#17283f'];
   shape(c,`M${-w} -7 Q${-w-2} 2 ${-w+1} 19 L${-w+3} 25 Q0 28 ${w-2} 24 L${w} 18 Q${w+2} 7 ${w} -7Z`,gradient(c,-w,5,w,12,base),dark,3.3);
   stroke(c,[[-w+3,20],[w-3,20]],night?'#465b91':'#7295ba',1.7);c.restore();
  }
 }
 c.translate(...F.hip);c.rotate(lean);c.scale(q.widthProjection/102,F.cy*Math.min(1,S.length/166));
 if(xray){shape(c,shorts,'#509fcf27','#bdeefa',2.0);ellipse(c,-18,2,16,15,null,'#c8f5ff',2);ellipse(c,18,2,16,15,null,'#c8f5ff',2)}else{shape(c,shorts,gradient(c,-34,0,37,11,opts.identityStyle==='neighbor'?['#7a4564','#59304e','#462638']:SPEC.palette.shorts),dark,opts.identityStyle?5.0:3.5)}
 c.restore();
 c.save();c.translate(...F.hip);c.rotate(lean);
 // Affine soft-body material coordinates preserve neck/shoulder contact. Hips remain undeformed.
 c.transform(q.widthProjection/102*q.soft.width,0,-q.soft.shear/S.length,F.cy*(1+q.soft.strain)*S.length/166,0,0);
 let colors=light>.05?['#9f795b','#d58e48','#f3ae64']:night?SPEC.palette.nightShirt:sunset?['#ffdca1','#f58d36','#c96c29']:SPEC.palette.shirt;
 const sourceMaterial=Material[opts.materialReference??scope?.id];if(sourceMaterial?.shirt&&light<.05)colors=colors.map((x,i)=>mixColor(x,sourceMaterial.shirt[i],night?.78:.48));
 if(scope?.id==='eye_irritation')colors=['#bd713f','#94502d','#e08f4d'];
 if(opts.rescuer)colors=['#ffd276','#ea8130','#a74827'];if(opts.streetCloth)colors=opts.streetCloth;
 shape(c,shirt,xray?'#15597042':opts.thermal!==undefined?'#66226e':gradient(c,-48,-92,48,-78,colors),dark,opts.identityStyle?5.8:4.8);
 c.save();c.clip(new Path2D(shirt));
 // Deterministic clothing artwork in material coordinates; no random pattern or stretch per shot.
 if(xray){
  // The spine and ribs are bound to the same torso transform as the costume.
  stroke(c,[[0,-164],[0,-12]],'#bdefff',4.3);
  for(let i=0;i<13;i++){let y=-151+i*11;ellipse(c,0,y,5.5,2.4,'#d6f6ff','#6eb7d2',.5)}
  for(let i=0;i<10;i++){let y=-143+i*9,w=42-5*Math.abs(i-4)/5;for(let a of [-1,1])shape(c,`M0 ${y} Q${w*a} ${y-12} ${w*a} ${y+2} Q${w*a*.5} ${y+19} ${a*6} ${y+16}`,null,'#b6ebfa',2.0)}
  shape(c,'M5 -119 Q-2 -96 16 -85 Q34 -88 30 -108 Q22 -127 5 -119Z','#ec9aaa60','#ffb1cb',1.7);
  for(let i=0;i<5;i++){let y=-79+i*10;shape(c,`M-23 ${y} Q28 ${y-6} 23 ${y+4} T-22 ${y+10}`,null,'#ffc3d0',3.6)}
  let y=opts.gut?-52:-102;const g=c.createRadialGradient(10,y,0,10,y,37);g.addColorStop(0,'#fff9c9');g.addColorStop(.3,'#ffb940ab');g.addColorStop(1,'#f8813400');ellipse(c,10,y,37,37,g);ellipse(c,10,y,6,6,'#fff0ab');
 }else if(opts.thermal!==undefined){
  const u=clamp(opts.thermal),col=u<.34?'#f63288':u<.7?'#ff9b28':'#fff05c';
  for(let a of [-1,1]){let d=`M${a*3} -138 Q${a*34} -160 ${a*43} -114 Q${a*52} -77 ${a*38} -24 Q${a*21} -12 ${a*6} -34 Q${a*2} -78 ${a*3} -138Z`;
   shape(c,d,gradient(c,0,-146,0,-23,[col,u>.7?'#ffd034':'#f9487f']),'#f5a3a2',1.4);
   c.save();c.clip(new Path2D(d));for(let i=0;i<39;i++){let r=2+Math.abs(Math.sin(i*66.3))*3,x=a*(7+Math.abs(Math.sin(i*21.1))*40),y=-145+Math.abs(Math.sin(i*9.31))*118;ellipse(c,x,y,r,r*.75,u>.7?'#ff902d95':'#ffcf6d8a')};c.restore();
   for(let i=0;i<4;i++)stroke(c,[[a*6,-103+i*17],[a*31,-112+i*23]],'#fff2b5ad',1.2)}
  stroke(c,[[0,-165],[0,-112],[-16,-90]],col,4);stroke(c,[[0,-112],[17,-90]],col,4);ellipse(c,2,-71,10,15,'#ff872a9a');
 }else if(opts.rescuer){
 // Same underlying torso rig; a rescue uniform is a costume, not a different skeleton.
 shape(c,'M-44 -156 Q-30 -169 -14 -160 L-5 -140 L-7 -15 L-39 -20Z',gradient(c,-40,-145,12,-42,['#fbbf57','#ef7d2d','#9e492d']),'#7c4529',2.3);
 shape(c,'M44 -156 Q30 -169 14 -160 L5 -140 L7 -15 L39 -20Z',gradient(c,40,-145,-12,-42,['#fcc76b','#f08b31','#ad512d']),'#7c4529',2.3);
 shape(c,'M-10 -157 L10 -157 L9 -16 L-9 -16Z','#273c52');
 for(let y of [-123,-63]){stroke(c,[[-46,y],[46,y]],'#344454',11);stroke(c,[[-43,y-2],[43,y-2]],'#e6e4c2',5);}
 for(let x of [-26,26]){shape(c,`M${x-13} -104 h26 v27 h-26Z`,'#bd612d','#8d4a2d',2);stroke(c,[[x-12,-96],[x+12,-96]],'#ffcf7a',2);}
 ellipse(c,26,-144,9,9,'#eff2e6','#6b6c5a',2);stroke(c,[[20,-144],[32,-144]],'#df5a3e',3);stroke(c,[[26,-150],[26,-138]],'#df5a3e',3);
 }else if(opts.identityStyle){
 Design.cloth(c,opts.identityStyle,D,{night,sunset,light,dark,yaw:F.yaw});
 // Material envelope follows the same stable torso transform.
 const clothShade=c.createLinearGradient(-52,-70,52,-70);clothShade.addColorStop(0,night?'#b7c9ed25':'#fff4d52e');clothShade.addColorStop(.42,'#fff8dc00');clothShade.addColorStop(.72,'#271b2200');clothShade.addColorStop(1,night?'#14193678':'#38232b42');c.fillStyle=clothShade;c.fillRect(-62,-177,124,184);
 shape(c,'M-39 -151 C-47 -132 -50 -62 -39 -24',null,night?'#cddcff60':'#fff2cc95',2.6);shape(c,'M40 -145 Q53 -78 42 -25',null,night?'#10192f99':'#3c232935',2.8);
 }else{
 const pattern=[[-31,-153,12],[27,-137,11],[-7,-110,14],[34,-81,10],[-28,-67,13],[12,-36,12],[-34,-20,7]];
 for(let [x,y,r] of (opts.streetCloth?[]:pattern)){r*=1.40;const petals=[];for(let j=0;j<40;j++){let a=j*Math.PI*2/40,rr=r*(.79+.22*Math.cos(5*a+.8));petals.push([x+rr*Math.cos(a),y+rr*Math.sin(a)]);}shape(c,'M'+petals.join(' L')+'Z',night?'#adacc7':'#f0e7d9');ellipse(c,x,y,r*.27,r*.27,night?'#985d75':'#d66574');leaf(c,x+10,y+5,15,7,.25,night?'#496985':'#319397',false);leaf(c,x-10,y+4,13,6,-.4,night?'#4a7289':'#369a9b',false)}
 const clothShade=c.createLinearGradient(-52,-70,52,-70);clothShade.addColorStop(0,night?'#cbd7ff22':'#fff2bb45');clothShade.addColorStop(.27,'#ffffff00');clothShade.addColorStop(.68,'#271b2200');clothShade.addColorStop(1,night?'#14193685':'#59382a60');c.fillStyle=clothShade;c.fillRect(-60,-180,120,190);
 for(let i=0;i<78;i++){const x=-49+((i*57.31)%98),y=-161+((i*37.17)%150);ellipse(c,x,y,.46,.7,night?'#96aec119':'#ffebcf37')}
 if(Math.cos(F.yaw)>.12)stroke(c,[[0,-161],[2,-16]],night?'#5f4651':'#986638',2.1);
 shape(c,'M-39 -151 C-47 -132 -50 -62 -39 -24',null,night?'#cedcff68':'#fff2cbe0',4.0);shape(c,'M40 -145 Q53 -78 42 -25',null,night?'#10192f99':'#5333287b',4.2);
 }
 c.restore();c.restore();
 }
 // Render the true near portions of BOTH arms in front of the cloth. A far shoulder
 // can still have a near wrist/forearm (crossed hands, belly clutch, holding objects).
 if(opts.referenceAction&&!xray){
  for(let i of [far,q.near]){
   const ar=q.arms[i],pts=[];
   for(let seg=0;seg<2;seg++)for(let j=0;j<=20;j++){if(seg&&j===0)continue;const p=mix(ar.chain[seg],ar.chain[seg+1],j/20);pts.push({p:F.project(p),front:frontGap(p,F)>-L.armWidth*.24});}
   let run=[];const flush=()=>{if(run.length>1){stroke(c,run,dark,L.armWidth);stroke(c,run.map(p=>[p[0]-L.armWidth*.20,p[1]]),edge,opts.identityStyle?L.armWidth*.065:L.armWidth*.18)}run=[]};
   for(let j=0;j<pts.length;j++){if(pts[j].front){if(!run.length&&j>0)run.push(pts[j-1].p);run.push(pts[j].p);}else if(run.length){run.push(pts[j].p);flush();}}flush();
   if(frontGap(ar.chain[2],F)>-L.armWidth*.24){let p=ar.screen[2];ellipse(c,p[0],p[1],L.handRadius,L.handRadius*.96,dark);if(!opts.identityStyle)ellipse(c,p[0]-.9,p[1]-.8,1.65,1.35,edge)}
  }
 }else drawArm(q.near);
 drawFace(c,t,q,opts,D,{night,sunset,light,sick,heat,dark});
 const mx=c.getTransform(),sp=p=>[mx.a*p[0]+mx.c*p[1]+mx.e,mx.b*p[0]+mx.d*p[1]+mx.f];
 const audit={t,screenHead:sp(q.head),screenHeadWidth:H.width*q.soft.headWidth*Math.hypot(mx.a,mx.b),screenScale:Math.hypot(mx.a,mx.b),screenLegs:q.legs.map(l=>l.screen.map(sp)),screenFeetTarget:q.legs.map(l=>sp(l.target)),roots:q.arms.map(a=>a.screen[0]),arms:q.arms.map(a=>a.screen),legs:q.legs.map(l=>l.screen),head:q.head,hip:q.hip,bodyTop:S.length,mood:opts.mood??v[22],upperArm:L.upperArm,lowerArm:L.forearm,legLength:L.thigh,front:q.near,
  faceState:opts.facePerformance?.state??null,soft:q.soft,hipRoots:q.legs.map(l=>l.chain[0]),shoulderAnchors:q.arms.map(a=>a.chain[0]),referenceAction:pose.referenceAction??null,microPerformance:pose.microPerformance??null,targetArms:[[v[14],v[15]],[v[18],v[19]]],master:true,model:SPEC.id,dimensions:[H.width,H.height,S.length,H.neckToCenter,S.width,L.upperArm,L.forearm,L.thigh,L.shin],armWorld:q.arms.map(a=>a.chain),legWorld:q.legs.map(a=>a.chain),armTorsoHits:q.arms.reduce((s,a)=>s+a.hits,0),minTorsoClearance:Math.min(...q.arms.map(a=>a.clearance)),armPairGap:q.pairGap,legTargetError:Math.max(...q.legs.map(l=>l.error)),legPairGap:q.legs.pairGap,armTargetError:Math.max(...q.arms.map(a=>a.actual)),approvedMotionFrame:pose.approvedMotionFrame??null,approvedArmPass:q.arms.every(a=>a.source===true),headCenterDistance:q.headCenterDistance};
 if(opts.audit)opts.audit(audit);D.auditHook?.(audit);
}
function drawFace(c,t,q,opts,D,lightState){
 if(opts.identityStyle&&!opts.xray)return Ink.head(c,q,opts,D);
 const {shape,ellipse,stroke,gradient,Path2D}=D,{night,sunset,light,sick,heat,dark}=lightState,v=q.v;
 c.save();c.translate(...q.head);c.rotate(q.headAngle);c.scale(q.soft.headWidth*(H.width/174),q.soft.headStretch*(H.height/166));
 // Exact same contour across all scenes, including side/rear; no squash, no rescale.
 if(opts.xray){c.save();c.shadowColor='#54dce9';c.shadowBlur=8;shape(c,H.outer,'#114c6045','#c8f4ff',2.7);shape(c,H.inner,null,'#7ed7df',1.9);c.shadowBlur=0;ellipse(c,-27,-4,20,18,'#051a29','#b9ebf5',2);ellipse(c,27,-4,20,18,'#051a29','#b9ebf5',2);shape(c,'M0 17 l-7 11 h14Z','#0b2734','#a8e8f3',1);for(let i=-4;i<=4;i++){ellipse(c,i*5,38,2.1,4.2,'#d2f7fa');ellipse(c,i*5,48,2.0,3.7,'#d2f7fa')}shape(c,'M-48 24 Q-38 63 0 64 Q41 61 48 24',null,'#b9e8f1',1.7);c.restore();c.restore();return}
 const yaw=Number.isFinite(opts.headYaw)?opts.headYaw:Number.isFinite(opts.pose?.masterLook)?opts.pose.masterLook:q.F.yaw*.82;
 const rear=Math.cos(yaw)<-.26,side=Math.abs(Math.sin(yaw));if(opts.identityStyle)c.scale(1-.13*side,1);let col=light>.05?['#bfc3dc','#d0b7b3','#e6b17b']:night?SPEC.palette.nightFace:sunset?SPEC.palette.sunsetFace:sick>.5?['#d0dfc2','#b2c5a1','#86a493']:SPEC.palette.dayFace;
 const mat=Material[opts.materialReference??scope?.id];if(mat?.face&&sick<.3&&heat<.1&&light<.05)col=col.map((x,i)=>mixColor(x,mat.face[i],.92));
 if(scope?.id==='eye_irritation'){const g=.06*Math.sin(t*17)+.03*Math.sin(t*27);col=['#756676','#b5978f','#e0b18b'].map((v,i)=>mixColor(v,['#826575','#c9a28e','#f4b77d'][i],Math.max(0,.45+g)))}
 shape(c,H.outer,night?'#18213c':dark);
 c.save();shape(c,H.inner,gradient(c,-62,-55,68,72,col));
 if(heat>.001){c.save();c.clip(new Path2D(H.inner));let edge=82-168*heat;shape(c,`M-100 ${edge} Q-50 ${edge-6} 0 ${edge+1} T100 ${edge} V100 H-100Z`,gradient(c,-55,edge,70,84,['#ffae98','#f07567','#cf4b50']));c.restore()}
 shape(c,'M-79 -15 C-77 -48 -56 -73 -24 -78 C-51 -70 -70 -46 -74 -14 C-76 19 -61 44 -41 60 C-65 45 -78 15 -79 -15Z',night?'#bdc9f350':scope?.id==='eye_irritation'?'#e4ae8d63':'#fff9ec6b');c.restore();
 // Three clearly visible, tapered scalp tufts with a tiny lag during impacts.
 const hair=q.soft.shear*.48+q.soft.shiver*.8*Math.sin(q.soft.phase);
 if(opts.identityStyle){Design.hair(c,opts.identityStyle,D,{night,dark,hair,yaw});}else{
 shape(c,`M-23 -79 Q-24 -92 ${-36+hair} -104 Q-23 -98 -15 -87 L-12 -80Z`,dark);
 shape(c,`M-10 -81 Q-8 -92 ${-16+hair} -107 Q-1 -101 2 -88 L1 -80Z`,dark);
 shape(c,`M4 -82 Q6 -91 ${2+hair} -98 Q13 -93 15 -83 L12 -80Z`,dark);
 shape(c,`M-25 -96 Q-17 -90 -17 -81`,null,night?'#7787bd':'#d6cbbb',1.4);}
 if(opts.rescuer){
  const brim=gradient(c,-70,-96,65,-60,['#fff2b7','#e7c867','#b99a4e']);
  shape(c,'M-75 -43 Q-84 -94 -40 -102 Q0 -114 42 -98 Q82 -89 79 -44 Q0 -62 -75 -43Z',brim,dark,4);
  shape(c,'M-81 -51 Q0 -72 84 -54 L89 -46 Q0 -58 -89 -43Z','#f0e3b0',dark,3.5);
  stroke(c,[[-49,-91],[-25,-101],[12,-103]],'#fff6d5',3.3);
 }
 
 if(rear){shape(c,'M-71 35 Q-44 70 -10 76 Q45 76 70 31 Q42 67 -10 62 Q-45 61 -71 35Z','#483c5220');c.restore();return}
 if(opts.blisters){for(let [x,y,r] of [[-48,-48,8],[0,-67,9],[46,-49,10],[62,-3,8],[37,57,10]]){ellipse(c,x,y,r,r*.94,'#b991bc','#26284b',2.3);ellipse(c,x-2,y-3,r*.36,r*.29,'#e5a4c477')}}
 if(opts.sweat){shape(c,'M61 -47 Q77 -25 65 -14 Q48 -9 48 -22 Q52 -36 61 -47Z','#84b3ee',night?'#192a63':'#375a90',2.5);ellipse(c,59,-26,3,6,'#d4efff')}
 if(opts.sting)shape(c,'M9 -77 L24 -87 L45 -80 L53 -67 L39 -56 L18 -60Z','#c9d6ff','#445685',2);
 if(opts.facePerformance){
  Face.draw(c,opts.facePerformance,yaw,{...opts,shiverAmount:q.soft.shiver,shiverPhase:q.soft.phase},D,lightState);
  if(opts.identityStyle)Design.accessories(c,opts.identityStyle,D,{night,dark,yaw});
  if(opts.anger){c.save();c.translate(52,-49);for(let i=0;i<4;i++){c.rotate(Math.PI/2);shape(c,'M-19 -2 Q-4 -2 -4 -18',null,'#ef5f42',4.5)}c.restore()}
  if(opts.blush){ellipse(c,-34+Math.sin(yaw)*25,20,11,6,'#de829755');ellipse(c,34+Math.sin(yaw)*25,20,11,6,'#de829755')}
  c.restore();return;
 }
 c.translate(Math.sin(yaw)*32,-7);c.globalAlpha*=smooth((Math.cos(yaw)+.26)/.43);
 const ink=night?'#19223d':'#30303c',mood=opts.mood??Math.round(v[22]||0),expr=opts.expression;
 let blink=opts.blink??Math.exp(-Math.pow((((t+1.13)%3.43)-1.71)/.065,2));
 // While changing an expression, move the eyelid before switching eye style.
 if(expr&&expr.from!==expr.to&&expr.mix>0&&expr.mix<1){const close=m=>[1,2,6,11,12,17].includes(m);if(close(expr.from)!==close(expr.to))blink=Math.max(blink,Math.sin(Math.PI*expr.mix)*.66);}

 const [gazeX,gazeY]=opts.gaze||[0,0],browLift=opts.browLift||0;
 const wide=[4,7,9,10,16].includes(mood),closed=[1,2,11,12,17].includes(mood);
 for(let sign of [-1,1]){
  c.save();if(Math.sign(Math.sin(yaw))!==sign)c.globalAlpha*=1-smooth((side-.68)/.27);
  const x=sign*(wide?18:22)*(1-.12*side),browY=m=>(m===5||m===8)?(sign<0?-18:-27):-26,by=(expr?lerp(browY(expr.from),browY(expr.to),expr.mix):browY(mood))-browLift;
  if(expr&&expr.from!==expr.to&&expr.mix>0&&expr.mix<1){let slope=m=>[6,12,13,17].includes(m)?sign*5:0,sl=lerp(slope(expr.from),slope(expr.to),expr.mix);shape(c,`M${x-13} ${by-sl} Q${x} ${by-7} ${x+13} ${by+sl}`,null,ink,4.6)}
 else if([6,12,13,17].includes(mood))shape(c,`M${x-13} ${by-sign*5} Q${x} ${by-8} ${x+13} ${by+sign*5} L${x+12} ${by+sign*5+4} Q${x} ${by-3} ${x-12} ${by-sign*5+4}Z`,ink);
  else shape(c,`M${x-13} ${by} Q${x} ${by-7} ${x+13} ${by}`,null,ink,4.6);
  if(mood===3){stroke(c,[[x-8,-7],[x+8,10]],ink,3.8);stroke(c,[[x+8,-7],[x-8,10]],ink,3.8)}
  else if(closed||blink>.5){shape(c,[2,11].includes(mood)?`M${x-10} 5 Q${x} -8 ${x+10} 5`:`M${x-10} 2 Q${x} 6 ${x+10} 2`,null,ink,3.8)}
  else if(wide){ellipse(c,x,3,14.7,15.5,night?'#adbbf5':'#dedfe6',ink,4);ellipse(c,x+Math.sin(yaw)*2+gazeX*5,3+gazeY*5,4.8,5.0,ink)}
  else if([5,8,13,14].includes(mood)){stroke(c,[[x-11,-1],[x+11,-1]],ink,4.4);ellipse(c,x+gazeX*2.8,4+gazeY*2.0,5.8,6.8,ink)}
  else if(mood===6)stroke(c,[[x-10,-6],[x+7,2],[x-10,10]],ink,3.6);
  else ellipse(c,x+gazeX*3.2,1+gazeY*2.8,6.2,8.1*Math.max(.15,1-.85*blink),ink);c.restore();
 }
 if(expr&&expr.from!==expr.to&&expr.mix>0&&expr.mix<1){
 const mouth=m=>[4,5,7,8,10,12,3].includes(m)?[13,33,25,0]:[6,13,16].includes(m)?[14,25,21,13]:[9,11].includes(m)?[18,23,29,16]:[12,25,32,4];
 const a=mouth(expr.from),b=mouth(expr.to),[w,y,center,h]=a.map((v,i)=>lerp(v,b[i],expr.mix)),d=`M${-w} ${y} Q0 ${center} ${w} ${y}`;
 if(h<2)shape(c,d,null,ink,4);else shape(c,d+` Q${w*.45} ${y+h} 0 ${y+h} Q${-w*.45} ${y+h} ${-w} ${y}Z`,ink);
 }
 else if(mood===14)shape(c,'M-13 29 Q-2 35 14 23 Q9 37 -4 37Z',ink);
 else if([1,4,5,7,8,10,12,17].includes(mood))shape(c,'M-13 33 Q-5 33 0 25 Q5 33 13 33',null,ink,4);
 else if([6,13,16].includes(mood)){shape(c,'M-14 25 Q0 18 14 25 L12 39 L-12 39Z','#e3e7f4',ink,2.9);stroke(c,[[-10,32],[10,32]],ink,1.4);for(let x=-6;x<=6;x+=6)stroke(c,[[x,24],[x,37]],ink,1.3)}
 else if(mood===3)shape(c,'M-12 35 Q-6 24 1 31 Q7 38 14 30',null,ink,3.8);
 else if([9,11].includes(mood)){shape(c,'M-18 23 Q0 29 18 23 Q14 41 0 43 Q-14 39 -18 23Z',ink);shape(c,'M-13 27 Q0 32 13 27L11 33Q0 35 -11 33Z','#f4eee8')}
 else shape(c,'M-12 25 Q0 31 12 24 Q6 36 0 36 Q-7 35 -12 25Z',ink);
 if(opts.anger){c.save();c.translate(52,-49);for(let i=0;i<4;i++){c.rotate(Math.PI/2);shape(c,'M-19 -2 Q-4 -2 -4 -18',null,'#ef5f42',4.5)}c.restore()}
 if(opts.blush){ellipse(c,-34,20,11,6,'#de829755');ellipse(c,34,20,11,6,'#de829755')}
 if(mood===10)for(let x of [-18,18])shape(c,`M${x-3} 13 Q${x-1} 35 ${x-9} 45 Q${x+2} 52 ${x+4} 30 L${x+4} 13Z`,'#74d9f5');
 c.restore()
}
return {SPEC,evaluate,draw,ik3,bodyHits,pairGap,frame,setContext,resetState};
}
module.exports={...createMaster(require('./character-spec.json')),createMaster};
