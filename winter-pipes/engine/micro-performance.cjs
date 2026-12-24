// Reference observation pass: every visible character scene has individual attention,
// blink, reaction and held-pose detail. No random per-frame changes and no constant bob.
const tracks=require('./head-tracks.json'),measured=require('./reference-performance.json');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,u)=>a+(b-a)*u;
// Eye target x/y, brow lift, small body/head reaction. Seconds in original timeline.
const cues={
 opening:{blinks:[.23,1.28,1.83],gaze:[[0,-.65,.0],[.55,-.7,.15],[.92,.1,-.05],[1.6,.3,-.15],[2.06,.2,-.25],[2.22,0,0]],pulses:[[.59,.15,.025,.05],[1.05,.28,-.022,.025],[2.13,.10,-.05,.08]],breath:[.8,2.12,.007]},
 recognize_tree:{blinks:[8.33,9.09,10.12,10.73,11.35,13.02,13.63,14.78],gaze:[[7.6,.03,0],[8.9,.12,-.12],[9.15,.52,-.67],[9.48,.8,-.92],[9.8,.56,-.6],[10.1,.14,-.02],[10.55,0,0],[11.68,-.65,-.1],[12.03,.62,-.46],[12.39,-.62,-.13],[12.72,-.25,0],[13.8,-.08,.0],[14.13,.32,-.2],[14.48,.0,.0],[15.26,.04,0]],pulses:[[9.22,.18,-.018,.045],[9.48,.21,-.018,.032],[11.78,.12,.022,-.035],[12.12,.11,-.026,.07],[12.36,.16,-.026,.055],[13.54,.27,.014,-.015],[14.25,.13,-.02,.075]],breath:[7.6,15.26,.005]},
 run_under_tree:{blinks:[18.47,19.32],gaze:[[17.27,.8,.0],[18.17,.67,.18],[18.5,.0,.12],[18.76,.56,-.12],[19.28,.75,-.35],[19.69,.85,-.61],[20.26,.82,-.8]],pulses:[[18.33,.16,.015,.06],[18.77,.12,.02,-.05],[19.33,.20,-.012,.05],[19.87,.18,-.02,.065]],breath:[18.4,20.3,.011]},
 sap_contact:{blinks:[24.48,25.08],gaze:[[24.2,.2,-.72],[24.42,.45,-.82],[24.6,.04,0],[25.03,-.15,.1],[25.36,.3,-.35]],pulses:[[24.46,.09,-.026,.07],[24.73,.12,.028,-.055],[25.03,.21,.01,.025]],breath:[24.2,25.7,.006]},
 painful_rain:{blinks:[27.44,28.17],gaze:[[27.13,-.2,.25],[27.5,-.35,.1],[27.9,-.2,.20],[28.63,-.02,.10]],pulses:[[27.32,.15,.012,-.045],[27.67,.15,-.012,.05],[28.27,.21,.012,-.035]],breath:[27.13,28.63,.013]},
 next_morning:{blinks:[30.87,31.48,31.84,32.34,33.24,34.37],gaze:[[30.2,-.7,.02],[31.25,-.8,-.1],[31.55,-.12,.1],[32.02,0,.12],[32.46,-.15,.46],[32.76,.0,.58],[33.45,-.5,.15],[33.8,-.7,-.3],[34.23,-.8,-.55],[34.63,-.89,-.55],[35.32,-.7,-.3]],pulses:[[30.36,.19,-.023,-.08],[31.37,.15,.02,.02],[32.44,.15,.022,.055],[32.89,.22,.024,.04],[33.19,.19,.025,.035],[33.61,.22,-.022,-.025],[34.42,.20,-.018,-.04]],breath:[30.2,34.73,.008]},
 bite_reaction:{blinks:[35.58,36.1,37.21,37.69,38.46,39.38,40.15],gaze:[[35.32,.78,.0],[35.56,.7,.05],[35.75,.35,.02],[36.12,.1,-.1],[37.47,.34,.05],[37.82,.46,.29],[38.23,.7,.45],[38.65,0,.03],[39.03,.07,.0],[40.72,.0,.0]],pulses:[[35.59,.12,.024,.03],[35.86,.15,-.012,-.03],[36.4,.25,-.012,-.015],[37.65,.18,.014,.04],[38.5,.15,.019,.075],[38.94,.13,-.02,.055],[39.39,.19,.013,.02],[40.03,.16,.012,-.02]],breath:[35.32,40.72,.006]},
 digestive_xray:{blinks:[],gaze:[[40.72,0,0],[43.15,0,0]],pulses:[[41.93,.19,.01,.02],[42.26,.19,-.017,.02],[42.54,.22,.01,-.015]],breath:[40.72,43.15,.004]},
 leaf_mistake:{blinks:[43.82,44.49,45.15,46.43,47.11,47.63,48.45,48.89],gaze:[[43.15,.0,.5],[43.95,.02,.4],[44.52,.0,.3],[45.1,.25,-.35],[45.58,.6,-.8],[46.04,.85,-.9],[46.50,.55,-.25],[47.03,.59,.1],[47.72,.74,.18],[48.15,.8,.23],[48.59,.7,.20],[49.17,.34,.1]],pulses:[[44.33,.18,.025,.045],[44.68,.2,-.02,-.04],[45.65,.18,-.018,-.035],[46.22,.18,.014,.042],[46.65,.22,-.014,-.03],[47.9,.13,.018,.07],[48.6,.13,-.025,.065],[48.95,.12,.025,-.045]],breath:[43.15,49.17,.007]},
 water_relief:{blinks:[49.64,50.44,50.69],gaze:[[49.17,.85,.1],[50.21,.3,.4],[50.48,0,.0],[50.79,.0,.0]],pulses:[[50.30,.19,.025,.06],[50.51,.20,-.013,-.04]],breath:[50.4,50.79,.01]},
 campfire:{blinks:[51.28,51.85,52.32,52.9,53.6,54.43,55.76,56.15,57.28,57.91,58.61,59.12,59.66],gaze:[[50.79,.15,.05],[51.35,0,.1],[52.07,.15,.15],[53.0,.52,.25],[54.3,.75,.28],[55.05,.75,.18],[55.8,.72,.2],[56.5,.6,.3],[57.24,.72,.38],[58.15,.55,.25],[58.76,.28,.22],[59.12,.1,.1],[59.83,.0,0]],pulses:[[51.7,.22,.012,.018],[52.31,.12,-.018,.03],[52.62,.14,.02,-.04],[54.89,.17,.02,.06],[55.56,.15,-.018,-.03],[56.72,.17,.02,.035],[57.4,.21,-.015,.025],[58.33,.18,.014,-.02],[58.9,.12,-.025,.05],[59.42,.13,.023,-.03]],breath:[50.79,59.83,.008]},
 eye_irritation:{blinks:[60.06,60.37,60.68],gaze:[[59.83,0,.03],[60.22,0,.1],[60.85,0,0]],pulses:[[60.16,.12,.02,.035],[60.48,.13,-.022,-.05],[60.73,.09,.02,.05]],breath:[59.83,60.85,.004]},
 thermal_lungs:{blinks:[62.49,63.39,63.95,64.61],gaze:[[62.28,0,.1],[63.0,0,.0],[63.65,-.1,.03],[64.96,0,0]],pulses:[[62.64,.13,-.02,.04],[63.09,.16,.024,.05],[63.67,.12,-.018,-.035],[64.47,.12,.019,.05]],breath:[62.28,64.96,.008]},
 safe_sand:{blinks:[65.42,66.1,66.92,67.36,67.86],gaze:[[64.96,.03,0],[65.9,.04,.0],[66.51,.18,.2],[67.02,.15,.25],[67.47,.55,.34],[67.9,.84,.65],[68.1,.85,.64]],pulses:[[66.69,.24,-.018,-.045],[67.1,.17,.015,.025],[67.6,.2,.02,.038],[67.9,.13,-.01,.035]],breath:[64.96,68.1,.007]}
};
function interp(t,a){if(t<=a[0][0])return a[0].slice(1);if(t>=a.at(-1)[0])return a.at(-1).slice(1);let j=a.findIndex(r=>r[0]>=t),u=ease((t-a[j-1][0])/(a[j][0]-a[j-1][0]));return a[j-1].slice(1).map((v,k)=>lerp(v,a[j][k+1],u))}
const heads={recognize_tree:'day',run_under_tree:'night',next_morning:'dawn',bite_reaction:'eat'};
function residual(id,t){let tr=tracks[heads[id]];if(!tr)return [0,0];let i=Math.round(t*30)-tr.start;if(i<4||i>=tr.keys.length-4)return [0,0];
 // Remove slow camera movement. Smooth the sampled center before reading local acceleration.
 const k=d=>tr.keys[clamp(i+d,0,tr.keys.length-1)];
 let fast=[0,1].map(j=>(k(-1)[j]+2*k(0)[j]+k(1)[j])/4),slow=[0,1].map(j=>(k(-4)[j]+k(-2)[j]+k(0)[j]+k(2)[j]+k(4)[j])/5);
 return fast.map((v,j)=>clamp((v-slow[j])/Math.max(.3,k(0)[2]),-5,5));
}
function sample(id,t){
 let q=cues[id];if(!q)return null;
 let [gx,gy]=interp(t,q.gaze),blink=Math.max(0,...q.blinks.map(b=>Math.exp(-Math.pow((t-b)/.062,2))));
 let [start,end,amp]=q.breath,w=ease((t-start)/.22)*ease((end-t)/.20),breath=amp*Math.sin((t-start)*2*Math.PI/1.7)*w,lean=breath,tilt=breath*.8,brow=0,wrists=0;
 for(let [at,width,l,h] of q.pulses){const u=(t-at)/width;if(Math.abs(u)>2.5)continue;let g=Math.exp(-u*u*1.8);lean+=l*g;tilt+=h*g;brow+=h*g*52;wrists+=g*4*Math.sign(h);}
 const r=residual(id,t);tilt+=r[0]*.0032;lean+=r[0]*.0012;brow+=r[1]*.16;
 let f=Math.round(t*30),m=measured[f],bodyTrack=null,eyeLook=null,shift=[0,0],measuredEye=false;
 if(m?.id===id){
  if(m.bodyConf>.33)bodyTrack={angle:m.bodyLean,weight:clamp(m.bodyConf*.82,0,.82)};
  // For the actual source center, remove slow camera pan/zoom. Retain only small per-frame body
  // corrections, with a capped amplitude; the actor remains a live rigid-body model.
  const near=[];for(let d=-7;d<=7;d++){const n=measured[f+d];if(n?.id===id)near.push(n.head)}
  if(near.length>5){const avg=[0,1].map(k=>near.reduce((a,v)=>a+v[k],0)/near.length);shift=m.head.slice(0,2).map((v,k)=>clamp((v-avg[k])/Math.max(.35,m.head[2])*.5,-7,7));}
  if(m.eyeConf>.8&&Math.abs(m.eyeX)<.30){
   measuredEye=true;eyeLook={angle:Math.asin(clamp(m.eyeX/.43,-.86,.86)),weight:.60};
   if(Math.abs(m.eyeRoll)<.38)tilt=lerp(tilt,m.eyeRoll*.60,.66);
   const open=clamp(m.eyeOpen,0,1.5);blink=Math.max(blink*.42,clamp((.45-open)/.22)*.90);
   gy=lerp(gy,clamp(m.eyeY*3,-1,1),.35);
  }
 }
 return {lean,tilt,blink,gaze:[gx,gy],brow:clamp(brow,-4,4),wrists,breath,bodyTrack,eyeLook,shift,measuredEye};
}
module.exports={cues,sample};
