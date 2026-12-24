// V7 reference performance tracks. Coordinates are normalized to the master pelvis:
// [elbowX, elbowY-up, wristX, wristY-up], in camera-facing torso plane.
// Distinct anticipation, contact, follow-through and rests are authored from the reference.
const Micro=require('./micro-performance.cjs');
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},lerp=(a,b,u)=>a+(b-a)*u;
const P={
 rest:[[-63,73,-65,0],[63,73,65,0]], hips:[[-106,113,-67,35],[106,113,67,35]],
 sideRest:[[-35,75,-48,3],[39,72,50,6]],
 belly:[[-93,79,-8,67],[-39,84,31,47]], singleBelly:[[-51,74,-46,5],[12,79,-14,24]], swingAcross:[[-51,74,-46,5],[-4,83,33,42]],
 fold:[[-93,83,22,72],[79,92,-22,76]], bellyLeaf:[[-73,77,18,61],[35,86,-8,48]],
 pointL:[[-101,139,-154,202],[57,75,55,6]],
 reachR:[[-50,72,-54,5],[102,164,116,246]], raiseMid:[[-56,85,-58,12],[106,116,96,138]],
 pointR:[[-65,91,-13,78],[94,156,141,201]], branchReach:[[-48,72,-51,4],[102,163,124,242]],
 recoil:[[-76,100,-62,174],[68,99,48,157]],
 wristsDown:[[-52,73,-46,5],[54,73,51,5]],
 seated:[[-52,77,-76,1],[47,71,108,77]], sitRest:[[-48,73,-80,-4],[40,70,50,13]], dead:[[-36,80,-25,30],[46,77,30,22]],
 seatedKnee:[[-37,64,42,45],[29,67,90,48]], seatedKneeLeft:[[-29,67,-90,48],[37,64,-42,45]],
 leaning:[[-60,76,-85,-2],[44,70,84,63]],
 runBrace:[[-67,100,-8,109],[76,102,13,101]],
 shiver:[[-35,76,25,104],[48,74,-8,89]],
 warm:[[-15,90,92,82],[40,82,60,70]],
 fruitHigh:[[-49,74,-53,0],[93,102,143,149]],
 fruitBite:[[-50,75,-52,1],[76,109,82,205]],
 fruitLow:[[-49,74,-53,0],[62,72,126,101]],
 leafReach:[[-55,70,-55,0],[102,153,138,244]],
 leafHeld:[[-49,74,-53,0],[90,102,120,170]],
 leafLow:[[-66,74,-52,4],[64,70,119,127]]
};
// time, pose, body yaw rad, body lean rad (positive tilts head to right), head look rad, head tilt, optional mood
const T={
 opening:[[0,'sideRest',-1.12,-.05,-.9,0,0],[.53,'rest',.55,-.08,.12,-.04,0],[.68,'sitRest',.84,-.21,.48,-.12,1],[.85,'sitRest',.82,-.20,.37,-.10,2],[1.7,'sitRest',.9,-.18,.35,-.06,2],[2.03,'sitRest',.9,-.25,.4,-.12,2],[2.14,'sitRest',.8,-.31,.4,-.2,3],[2.46,'dead',.65,-1.05,.1,-.20,3],[2.68,'dead',.65,-1.43,0,-.08,3],[6.1,'dead',.65,-1.43,0,-.08,3]],
 recognize_tree:[[7.6,'hips',.15,0,0,-.03,2],[8.99,'hips',.18,.03,.15,-.01,2],[9.26,'raiseMid',.23,.02,.24,0,14],[9.40,'reachR',.48,-.04,.36,.09,14],[9.51,'reachR',.52,-.045,.39,.10,14],[9.62,'reachR',.56,-.055,.47,.115,0],[9.68,'reachR',.58,-.06,.49,.12,0],[9.77,'branchReach',.62,-.05,.48,.06,0],[10.12,'swingAcross',.94,.035,.4,-.03,0],[10.18,'swingAcross',.59,.03,.16,-.02,0],[10.32,'hips',.12,0,.02,0,0],[10.90,'hips',.11,-.04,.04,-.03,2],[11.50,'hips',.18,0,.12,0,2],[11.77,'sideRest',-.94,.06,-.39,.02,14],[12.04,'recoil',-.72,.11,-.12,-.05,4],[12.17,'recoil',-.71,-.07,-.10,.04,4],[12.32,'pointR',-.74,-.16,-.02,-.17,4],[12.77,'singleBelly',-.92,-.06,-.13,-.04,5],[13.95,'singleBelly',-.9,.04,-.15,.025,5],[14.16,'sideRest',-.85,-.04,-.13,-.04,16],[14.49,'wristsDown',.18,.03,.0,0,7],[15.23,'wristsDown',.12,0,0,0,7]],
 run_under_tree:[[17.27,'runBrace',1,.1,.85,.05,4],[18.15,'runBrace',1,.18,.83,.02,4],[18.32,'seatedKnee',1.06,.17,.85,.04,1],[18.52,'seatedKnee',1.08,.18,.58,.025,1],[18.78,'seatedKnee',1.0,.19,.84,.04,4],[19.18,'seatedKnee',1.05,.18,.82,.02,4],[19.43,'seatedKnee',1.05,.14,.84,.05,4],[19.8,'seatedKnee',1.03,.18,.86,.08,4],[20.3,'seatedKnee',1.0,.20,.91,.1,4]],
 sap_contact:[[24.2,'sideRest',.66,.0,.28,0,4],[24.45,'sideRest',.55,-.025,.17,-.10,6],[24.57,'sideRest',.48,.015,.16,.025,6],[24.92,'sideRest',.33,0,.03,-.01,5],[25.7,'rest',.21,.0,0,0,5]],
 painful_rain:[[27.13,'seatedKneeLeft',-.83,-.10,-.36,.12,6],[27.43,'seatedKneeLeft',-.9,-.12,-.23,-.09,12],[27.78,'seatedKneeLeft',-.94,-.10,-.2,-.05,5],[28.2,'seatedKneeLeft',-.9,-.11,-.14,.01,5],[28.63,'seatedKneeLeft',-.89,-.10,-.12,0,5]],
 next_morning:[[30.2,'pointL',-.85,-.12,-.41,-.1,13],[31.12,'pointL',-.84,-.10,-.39,-.04,13],[31.61,'singleBelly',-.81,-.06,-.24,.025,13],[31.80,'wristsDown',-.29,0,-.17,0,17],[32.04,'hips',-.03,.01,-.04,-.03,17],[32.43,'hips',.08,.03,-.1,.05,17],[32.64,'belly',-.66,.14,-.34,.03,5],[33.36,'belly',-.65,.17,-.31,.055,5],[33.62,'singleBelly',-.84,.08,-.3,.02,5],[33.92,'sideRest',-.86,-.04,-.42,-.03,5],[34.28,'sideRest',-.84,-.03,-.38,-.02,5],[34.50,'sideRest',-.75,-.07,-.4,-.05,2],[34.73,'sideRest',-.86,-.02,-.49,-.04,2],[35.32,'sideRest',-1.04,-.09,-.5,-.05,2]],
 bite_reaction:[[35.32,'fruitHigh',.68,.0,.32,-.03,9],[35.48,'fruitHigh',.65,.015,.42,0,9],[35.60,'fruitBite',.73,.075,.52,.025,11],[35.73,'fruitBite',.72,.045,.5,0,11],[35.91,'fruitHigh',.65,-.015,.42,-.045,2],[37.44,'fruitHigh',.61,-.01,.38,-.045,2],[37.69,'fruitHigh',.64,.035,.38,.03,5],[38.16,'fruitLow',.81,.05,.48,.035,5],[38.55,'fruitLow',.84,.055,.43,.01,5],[38.69,'fruitLow',.82,.015,.35,-.01,4],[39.12,'fruitLow',.82,-.035,.33,-.025,10],[40.72,'fruitLow',.78,.03,.36,.025,10]],
 digestive_xray:[[40.72,'rest',0,0,0,0,0],[41.73,'rest',0,.01,0,.01,0],[42.10,'rest',0,0,0,0,0],[42.42,'wristsDown',0,-.015,0,-.015,0],[43.15,'wristsDown',0,.01,0,0,0]],
 leaf_mistake:[[43.15,'bellyLeaf',.67,.02,.24,.06,4],[44.1,'bellyLeaf',.72,.10,.27,.03,4],[44.36,'bellyLeaf',.67,.04,.25,-.02,13],[44.70,'singleBelly',.80,.02,.33,-.03,1],[45.25,'sideRest',.76,-.02,.47,0,5],[45.34,'sideRest',.7,-.02,.46,-.03,0],[45.84,'leafReach',.82,-.06,.78,-.07,0],[46.20,'leafReach',.88,-.06,.89,-.06,0],[46.46,'leafHeld',.7,-.015,.58,.02,2],[46.80,'leafHeld',.68,.03,.44,-.03,5],[47.55,'leafHeld',.69,.025,.44,-.01,5],[47.89,'leafHeld',.8,.025,.56,.01,4],[48.27,'leafHeld',.78,.02,.45,-.01,4],[48.51,'leafLow',.76,.02,.4,.03,5],[48.8,'leafLow',.76,-.06,.35,-.06,6],[49.17,'leafLow',.72,.04,.32,.04,6]],
 water_relief:[[49.17,'sideRest',1.07,.08,.54,.05,13],[50.21,'sideRest',.8,.08,.38,.02,6],[50.43,'seatedKnee',.6,.05,.22,0,1],[50.79,'seatedKnee',.5,0,.13,-.02,1]],
 campfire:[[50.79,'sideRest',.4,0,.26,0,0],[51.45,'sideRest',.5,.05,.29,0,1],[52.07,'shiver',.3,.05,.22,-.02,1],[52.22,'shiver',.34,-.04,.21,.02,1],[52.38,'shiver',.34,.045,.2,-.04,1],[52.55,'shiver',.34,-.04,.22,.035,1],[52.78,'shiver',.3,.025,.25,-.02,0],[54.6,'shiver',.35,.02,.3,0,0],[54.98,'shiver',.42,-.03,.38,0,4],[55.48,'shiver',.5,.035,.37,.02,4],[55.96,'shiver',.55,.03,.35,0,5],[56.65,'shiver',.59,.01,.38,0,5],[57.12,'warm',.97,.25,.6,.025,5],[57.35,'warm',1.05,.22,.62,.025,5],[58.50,'warm',1.02,.19,.54,0,1],[58.78,'warm',1.0,.16,.42,-.03,1],[59.04,'warm',1.05,.1,.46,-.08,6],[59.38,'warm',1.0,.18,.4,.02,6],[59.83,'warm',.99,.15,.38,0,6]],
 eye_irritation:[[59.83,'rest',.16,0,.02,0,6],[59.99,'rest',.12,.02,.02,.02,10],[60.25,'rest',.14,.01,.04,-.01,10],[60.48,'rest',.16,-.025,.04,-.02,10],[60.65,'rest',.15,.0,.02,.01,6],[60.85,'rest',.15,.0,.02,.01,6]],
 thermal_lungs:[[62.28,'rest',.08,0,0,0,6],[62.73,'rest',.08,-.03,.02,.015,6],[63.0,'rest',.08,.025,0,-.01,10],[63.55,'rest',.08,0,0,0,10],[63.89,'rest',.08,.01,0,.02,5],[64.25,'rest',.08,-.017,.02,-.015,5],[64.65,'rest',.08,.03,0,.035,6],[64.96,'rest',.08,0,0,0,6]],
 safe_sand:[[64.96,'sideRest',.78,0,.22,-.03,2],[65.9,'sideRest',.81,.02,.23,.01,2],[66.34,'sideRest',.65,-.04,.16,-.03,2],[66.64,'leaning',.75,-.13,.27,-.08,2],[66.97,'sitRest',.85,-.23,.32,-.11,2],[67.32,'sitRest',.83,-.23,.37,-.08,2],[67.65,'sitRest',.88,-.19,.43,.01,5],[68.10,'sitRest',.89,-.19,.46,.02,5]]
};
function sample(id,t){
 let rows=T[id];if(!rows)return null;
 let i=rows.findIndex(r=>r[0]>t);if(i<0)i=rows.length-1;let a=rows[Math.max(0,i-1)],b=rows[i];if(t>=rows.at(-1)[0])a=b=rows.at(-1);if(t<=rows[0][0])a=b=rows[0];
 let u=a===b?0:smooth((t-a[0])/(b[0]-a[0]));
 const mid=(a[0]+b[0])*.5,em=a[6]===b[6]?0:smooth((t-mid+.055)/.11);
 const mapped=r=>{const p=P[r[1]],swap=(id==='leaf_mistake'&&r[1]==='singleBelly');return swap?p.slice().reverse():p};
 const aa=mapped(a),bb=mapped(b);
 return {expression:{from:a[6],to:b[6],mix:em},arms:aa.map((p,i)=>p.map((v,j)=>lerp(v,bb[i][j],u))),yaw:lerp(a[2],b[2],u),lean:lerp(a[3],b[3],u),look:lerp(a[4],b[4],u),tilt:lerp(a[5],b[5],u),mood:u<.5?a[6]:b[6],label:u<.5?a[1]:b[1]};
}
function apply(id,t,pose,opts,SPEC){
 const q=sample(id,t),micro=Micro.sample(id,t);if(!q)return {pose,opts};
 // Do not overwrite original locked locomotion. Gestures control stationary/settling beats.
 const walking=pose.approvedMotionFrame!=null && !((id==='opening'&&t>.50)||(id==='run_under_tree'&&t>18.15)||(id==='next_morning'&&t<34.76)||(id==='water_relief'&&t>50.21)||(id==='campfire'&&t>57.30));
 const startWalkBlend=walking&&id==='next_morning'&&t<34.91;
 if(walking&&!startWalkBlend){const v=pose.v.slice();v[20]+=(micro?.tilt||0)*.30;return {pose:{...pose,v,microPerformance:micro},opts:micro?{...opts,blink:micro.blink,gaze:micro.gaze,browLift:micro.brow}:opts};}
 if(micro){if(micro.bodyTrack)q.lean=lerp(q.lean,micro.bodyTrack.angle,micro.bodyTrack.weight);
 if(micro.eyeLook)q.look=lerp(q.look,micro.eyeLook.angle,micro.eyeLook.weight);
 q.lean+=micro.lean*.55;q.tilt+=micro.tilt;q.look+=micro.gaze[0]*.07;q.arms=q.arms.map((p,i)=>[p[0]+micro.wrists*.3*(i?1:-1),p[1]+micro.wrists*.3,p[2]+micro.wrists*(i?1:-1)*.45,p[3]+micro.wrists]);}
 const v=pose.v.slice();
 if(micro?.shift&&pose.contact?.every(Boolean)&&v[3]<-55&&Math.abs(q.lean)<.65){
  v[2]+=micro.shift[0]*.72;v[3]+=micro.shift[1]*.75;
 }
 const hip=[v[2],v[3]];
 const co=Math.cos(q.lean),si=Math.sin(q.lean),distance=SPEC.torso.length+SPEC.head.neckToCenter;
 // Preserve the planted pelvis and the fixed rig dimensions. Only animate orientation and limbs.
 v[0]=hip[0]+si*distance;v[1]=hip[1]-co*distance;v[20]=q.tilt;v[21]=q.yaw/1.12;v[22]=q.mood;
 // Opening intentional collapse uses its own ground-contact tilt, authored above.
 
 for(let i=0;i<2;i++){
  const [ex,ey,wx,wy]=q.arms[i],pr=(x,y)=>[hip[0]+x*co+y*si,hip[1]+x*si-y*co];
  [v[12+i*4],v[13+i*4]]=pr(ex,ey);[v[14+i*4],v[15+i*4]]=pr(wx,wy);
 }
 // Preserve the source-to-pose hand path during the sit-down; do not switch from
 // the last running arm sample straight into the seated pose on a single frame.
 let weight=1;
 if(id==='opening'&&t>.50&&t<.94)weight=smooth((t-.50)/.44);
 if(id==='run_under_tree'&&t>18.15&&t<18.52)weight=smooth((t-18.15)/.37);
 if(id==='water_relief'&&t>50.21&&t<50.59)weight=smooth((t-50.21)/.38);
 if(startWalkBlend)weight=1-smooth((t-34.76)/.15);
 if(weight<1){for(let k of [0,1,12,13,14,15,16,17,18,19,20])v[k]=lerp(pose.v[k],v[k],weight);
 q.yaw=lerp(pose.masterYaw??pose.v[21]*1.12,q.yaw,weight);q.look=lerp(pose.masterLook??pose.v[21],q.look,weight);}
 let p={...pose,v,masterYaw:q.yaw,masterLook:q.look,referenceAction:q.label,microPerformance:micro};delete p.sourceArmVectors;
 // Both wrists may move in front of the shirt during crossed gestures; depth is solved by IK.
 const frontBoth=['fold','seatedKnee','seatedKneeLeft','warm','runBrace'].includes(q.label);
 const refFront=frontBoth?[true,true]:q.label==='pointL'||q.label==='shiver'||q.label==='bellyLeaf'||(id==='leaf_mistake'&&q.label==='singleBelly')?[true,false]:['belly','singleBelly','swingAcross','pointR','branchReach','reachR','raiseMid','fruitHigh','fruitBite','fruitLow','leafReach','leafHeld','leafLow','recoil'].includes(q.label)?[false,true]:[false,false];
 return {pose:p,opts:{...opts,referenceFront:refFront,expression:q.expression,...(micro?{blink:micro.blink,gaze:micro.gaze,browLift:micro.brow}:{}),mood:q.mood,facing:q.yaw<-.28?-1:q.yaw>.28?1:0,referenceAction:q.label}};
}

const stepsByScene={
 recognize_tree:[[[9.80,9.98,-23,-12],[10.09,10.24,-12,-23],[11.65,11.85,-23,-13],[14.22,14.43,-13,-23]],[[9.65,9.79,23,13],[10.00,10.08,13,23],[11.87,12.02,23,11],[14.45,14.62,11,23]]],
 next_morning:[[[31.7,31.87,-14,-32],[32.48,32.63,-32,-26],[33.47,33.65,-26,-23]],[[31.89,32.03,14,30],[32.64,32.79,30,18],[33.67,33.84,18,23]]]
};
function stance(id,t,pose){
 const sets=stepsByScene[id];if(!sets)return pose;
 const p={...pose,v:pose.v.slice(),contact:[true,true],rolls:[0,0]};
 for(let i=0;i<2;i++){let spread=id==='next_morning'?14:23,x=i?spread:-spread,y=-6;
  for(let k of sets[i]){if(t<k[0])break;if(t>=k[1])x=k[3];else{let u=(t-k[0])/(k[1]-k[0]);x=lerp(k[2],k[3],smooth(u));y=-6-6*Math.sin(Math.PI*u);p.contact[i]=false;break;}}
  p.v[6+i*4]=x;p.v[7+i*4]=y;
 }
 return p;
}
module.exports={T,P,sample,apply,stance};

