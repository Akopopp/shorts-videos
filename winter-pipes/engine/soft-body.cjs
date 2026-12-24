/* Subtle material elasticity around a fixed anatomical pelvis. The character's
 * canonical dimensions and bones do not change. Only the shirt/head envelopes,
 * and the material shoulder attachments, receive bounded secondary motion. */
const measured=require('./reference-shape-performance.json');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const pulses={
 rescue_hook:[[.18,.12,-.026],[.61,.13,.023],[1.08,.14,-.032],[1.71,.13,.026],[2.20,.15,-.033],[2.70,.18,.018],[3.18,.14,-.022],[4.52,.15,.02],[5.57,.18,-.028]],
 rescue_run:[[.13,.12,-.018],[.61,.12,-.025],[1.12,.13,-.012]],
 rescue_warning:[[.26,.12,.022],[.55,.11,-.038],[.83,.12,.018],[1.43,.14,-.028],[1.82,.13,.020],[2.24,.13,-.019],[2.65,.16,.016]],
 rescue_resolve:[[.44,.16,.016],[1.03,.15,-.024],[1.58,.16,.012]],
 opening:[[.52,.12,-.038],[.71,.12,-.047],[.88,.14,.020],[2.14,.10,.035],[2.48,.13,-.046],[2.69,.11,.01]],
 recognize_tree:[[9.28,.12,.024],[9.82,.15,.021],[11.79,.13,-.03],[12.12,.12,-.046],[12.38,.16,.03],[14.20,.18,-.022]],
 run_under_tree:[[18.19,.12,-.045],[18.38,.15,.019],[18.78,.14,.018]],sap_contact:[[24.46,.09,-.037],[24.60,.12,.022],[24.93,.12,-.013]],
 painful_rain:[[27.36,.12,-.025],[27.69,.12,.017]],
 next_morning:[[30.43,.15,.02],[31.45,.14,-.022],[32.62,.17,-.046],[33.18,.20,-.016],[34.50,.18,.018],[34.83,.12,-.024]],
 bite_reaction:[[35.60,.11,.024],[35.79,.13,-.016],[37.70,.18,-.012],[38.60,.14,.025],[39.06,.14,-.037],[39.35,.17,.02]],
 leaf_mistake:[[43.53,.18,-.015],[44.43,.15,-.029],[45.82,.17,.029],[46.15,.14,.039],[46.47,.14,-.020],[47.92,.15,.016],[48.70,.15,-.042]],
 water_relief:[[50.25,.11,-.040],[50.49,.14,.020]],
 campfire:[[52.05,.18,-.022],[54.98,.14,.02],[56.72,.14,-.04],[57.23,.16,.014],[58.90,.14,-.024],[59.32,.15,-.016]],
 eye_irritation:[[60.05,.12,-.02],[60.20,.14,.02],[60.65,.10,-.03]],
 thermal_lungs:[[62.69,.14,.016],[63.8,.15,-.014],[64.25,.15,-.032]],
 safe_sand:[[66.67,.15,-.027],[67.02,.15,-.04],[67.25,.16,.015],[67.91,.14,-.014]]
};
const aspectByScene={};
for(let v of Object.values(measured)){if(!Number.isFinite(v.faceAspect))continue;(aspectByScene[v.id]??=[]).push(v.faceAspect);}
for(let id in aspectByScene){const a=aspectByScene[id].sort((a,b)=>a-b);aspectByScene[id]=a[Math.floor(a.length/2)]}
function sample(id,t,pose={},v=[]){
 const f=t*30,m=pose.microPerformance,base=aspectByScene[id]||1.04,near=[];
 for(let j=-3;j<=3;j++){const q=measured[Math.round(f)+j];if(q?.id===id&&q.faceWidth>1.1&&q.faceHeight>1.1)near.push(q.faceAspect)}
 let headTrack=near.length>=3?clamp(-Math.log(near.reduce((a,b)=>a+b,0)/near.length/base)*.22,-.025,.025):0;
 let strain=0,shear=0,head=0,bulge=0;
 for(let [at,w,a] of pulses[id]||[]){let z=(t-at)/w;if(Math.abs(z)>3)continue;let g=Math.exp(-z*z*1.7);strain+=a*g;head+=a*.51*g;shear+=Math.sign(a)*1.6*z*g;}
 if(m){strain+=clamp((m.shift?.[1]||0)*-.0014,-.009,.009);shear+=clamp((m.shift?.[0]||0)*.45,-2.9,2.9);strain+=(m.breath||0)*.60;head+=(m.breath||0)*.25;}
 if(pose.approvedMotionFrame!=null){
  // Source stance cycle drives elastic compression, not a generic oscillation.
  const phase=pose.approvedMotionFrame;
  const run=pose.approvedMotionClip==='run_latest_arms',cycle=run?15.5:20;
  let w=Math.sin(phase*2*Math.PI/cycle),k=Math.cos(phase*2*Math.PI/cycle);
  strain+=(run?.026:.014)*w;head+=(run?.014:.008)*Math.sin(phase*2*Math.PI/cycle-.55);shear+=(run?2.3:1.3)*k;
 }
 let shiver=0,phase=t*2*Math.PI*7.2;
 if(id==='campfire'){shiver=smooth((t-51.75)/.30)*(1-smooth((t-56.5)/.32));strain+=shiver*.020*Math.sin(phase);head+=shiver*.011*Math.sin(phase-.7);shear+=shiver*2.4*Math.sin(phase+.65);}
 if(id==='opening'&&t>2.78){strain*=0;head*=0;shear*=0;headTrack=0;}
 strain=clamp(strain,-.060,.045);head=clamp(head+headTrack,-.043,.035);shear=clamp(shear,-4.5,4.5);bulge=clamp(-strain*30+shiver*.55*Math.sin(phase),-1.4,2.2);
 return {strain,width:1/Math.sqrt(1+strain),shear,headStretch:1+head,headWidth:1/Math.sqrt(1+head),bulge,shiver,phase,measuredShape:near.length>=3,faceAspect:near.length?near.reduce((a,b)=>a+b,0)/near.length:null};
}
module.exports={sample};
