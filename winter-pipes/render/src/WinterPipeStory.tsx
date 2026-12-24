import React,{useMemo,useEffect,useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,staticFile,delayRender,continueRender} from 'remotion';
import {LitCard,LightPost,setCardLights} from './lightkit';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {ct,plankTex} from './tex2';
import {stoneTex,canvasTex} from './tex3';
import manifest from './ak-winter-manifest.json';
type V=[number,number,number]; type Role='father'|'neighbor'|'driver';
const M=manifest as any, frames=Object.keys(M.frames).map(Number);
const clamp=(v:number)=>Math.max(0,Math.min(1,v)),smooth=(v:number)=>{v=clamp(v);return v*v*(3-2*v)}, mix=(a:number,b:number,c:number)=>a+(b-a)*c;
const Vmix=(a:V,b:V,c:number):V=>[mix(a[0],b[0],c),mix(a[1],b[1],c),mix(a[2],b[2],c)];
const rnd=(n:number)=>{const x=Math.sin(n*123.745+7.21)*43758.5453;return x-Math.floor(x)};
const mat=(c:string,rough=.76,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const mats=new Map<string,THREE.MeshStandardMaterial>();const mm=(c:string,rough=.76,metal=0)=>{const k=c+rough+metal;if(!mats.has(k))mats.set(k,mat(c,rough,metal));return mats.get(k)!};
const wood=(key:string,c:string)=>{const k='wood'+key+c;if(!mats.has(k)){const t=ct('finegrain'+key+c,256,1024,(g,r)=>{g.fillStyle=c;g.fillRect(0,0,256,1024);for(let i=0;i<420;i++){let x=r()*256;g.strokeStyle=i%3===0?'rgba(243,224,203,.10)':'rgba(52,31,24,.09)';g.lineWidth=.35+r()*1.4;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+(r()-.5)*6,300,x+(r()-.5)*5,700,x+(r()-.5)*4,1024);g.stroke()}for(let i=0;i<6500;i++){g.fillStyle=i%2?'rgba(255,255,240,.025)':'rgba(50,30,20,.025)';g.fillRect(r()*256,r()*1024,1,2+r()*8)}});mats.set(k,new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.004,roughness:.57}));}return mats.get(k)!};
const noise=(key:string,c:string,rough=.85)=>{const k='noise'+key+c;if(!mats.has(k)){const t=ct(key,256,256,(g,r)=>{g.fillStyle=c;g.fillRect(0,0,256,256);for(let i=0;i<26000;i++){g.fillStyle=i%2?'rgba(255,255,255,.045)':'rgba(15,16,22,.045)';g.fillRect(r()*256,r()*256,1+r()*2,1+r()*2)}});mats.set(k,new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.002,roughness:rough}));}return mats.get(k)!};
const Box:React.FC<{p:V;s:V;c?:string;m?:THREE.Material;r?:V;bevel?:number;shadow?:boolean}>=({p,s,c='#fff',m,r=[0,0,0],bevel=0,shadow=true})=>{const geo=useMemo(()=>bevel?new RoundedBoxGeometry(...s,2,bevel):new THREE.BoxGeometry(...s),[s[0],s[1],s[2],bevel]);return <mesh geometry={geo} position={p} rotation={r} material={m??mm(c)} castShadow={shadow} receiveShadow/>};
const Ball:React.FC<{p:V;s:number;c:string;em?:boolean}>=({p,s,c,em})=><mesh position={p} castShadow><sphereGeometry args={[s,14,9]}/>{em?<meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.8} roughness={.32}/>:<meshStandardMaterial color={c} metalness={.42} roughness={.23}/>}</mesh>;
const Tube:React.FC<{a:V;b:V;r:number;m:THREE.Material}>=({a,b,r,m})=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);return <mesh position={A.addScaledVector(d,.5).toArray()} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())} material={m} castShadow receiveShadow><cylinderGeometry args={[r,r,d.length(),12]}/></mesh>};
const SnowTree:React.FC<{p:V;s:number;holiday?:boolean}>=({p,s,holiday=false})=><group position={p} scale={s}>
 <mesh position={[0,.5,0]} castShadow><cylinderGeometry args={[.09,.15,1,8]}/><meshStandardMaterial color="#66432D"/></mesh>
 {[0,1,2,3,4].map((i)=><group key={i} position={[0,.65+i*.37,0]}><mesh castShadow receiveShadow><coneGeometry args={[.72-i*.105,1.0,14,1]}/><meshStandardMaterial color={i%2?'#305C4D':'#3C6A57'} roughness={.92}/></mesh>{!holiday&&<mesh position={[0,.04,0]} castShadow receiveShadow><coneGeometry args={[.67-i*.098,.90,14]}/><meshStandardMaterial color="#E4EDF2" roughness={.92}/></mesh>}</group>)}
 {holiday&&Array.from({length:35},(_,i)=>{const y=.6+rnd(i+4)*1.7,a=i*2.399,r=.70-(y-.6)*.27;return <Ball key={i} p={[Math.cos(a)*r,y,Math.sin(a)*r]} s={i%3?.055:.075} c={['#D62E33','#F1C559','#E4ECE8','#99B1CA'][i%4]} em={i%4===1}/>})}
 {holiday&&<mesh position={[0,2.62,0]}><octahedronGeometry args={[.16,0]}/><meshStandardMaterial color="#F5CB6A" emissive="#FFBD55" emissiveIntensity={1.4}/></mesh>}
 </group>;
const Window:React.FC<{p:V;w:number;h:number;night?:boolean;rot?:number}>=({p,w,h,night=false,rot=0})=><group position={p} rotation={[0,rot,0]}>
 <Box p={[0,0,0]} s={[w+.14,h+.14,.12]} c="#E9DFD1"/>
 <Box p={[0,0,.071]} s={[w,h,.025]} c={night?'#2C466D':'#A8CBDF'}/>
 <mesh position={[0,0,.087]}><planeGeometry args={[w-.055,h-.055]}/><meshStandardMaterial map={ct('winterWindow'+night,512,512,(g,r)=>{const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,night?'#1D3456':'#6FA3D2');gr.addColorStop(.8,night?'#607993':'#D0E4F2');gr.addColorStop(1,night?'#859AAE':'#F0F5F7');g.fillStyle=gr;g.fillRect(0,0,512,512);for(let j=0;j<8;j++){const x=r()*512,y=280+r()*100;g.fillStyle=night?'#344D5D':'#547582';g.beginPath();g.moveTo(x,y-100-r()*70);g.lineTo(x-33,y+100);g.lineTo(x+33,y+100);g.closePath();g.fill();g.fillStyle='#A9BFCDB0';g.fillRect(x-14,y+25,28,4)}for(let i=0;i<200;i++){g.fillStyle='#F5FAFF80';g.beginPath();g.arc(r()*512,r()*512,1+r()*2,0,Math.PI*2);g.fill()}})} metalness={.05} roughness={.30} emissive={night?'#243952':'#A3C4DE'} emissiveIntensity={night?.12:.23}/></mesh>
 <Box p={[0,0,.115]} s={[.06,h,.05]} c="#E8E5DC"/><Box p={[0,0,.115]} s={[w,.06,.05]} c="#E8E5DC"/>
 <Box p={[0,-h/2-.08,.14]} s={[w+.22,.10,.32]} c="#D5D0C5"/>
 </group>;
const Lamp:React.FC<{p:V;on?:boolean}>=({p,on=true})=><group position={p}><Tube a={[0,0,0]} b={[0,1.05,0]} r={.025} m={mm('#6B5140',.34,.55)}/><mesh position={[0,1.12,0]}><cylinderGeometry args={[.16,.26,.36,32]}/><meshStandardMaterial color="#E3D0AE" emissive="#E8B75F" emissiveIntensity={on?.42:0} side={THREE.DoubleSide} roughness={.88}/></mesh><mesh position={[0,.025,0]}><cylinderGeometry args={[.20,.22,.05,24]}/><meshStandardMaterial color="#6B5140" metalness={.6} roughness={.4}/></mesh>{on&&<pointLight position={[0,1.04,0]} color="#FFD59A" intensity={17} distance={5}/>}</group>;
const Rug:React.FC<{p:V;s?:V}>=({p,s=[2.65,.028,1.75]})=>{const t=useMemo(()=>ct('winterrug',512,336,(g,r)=>{g.fillStyle='#776B68';g.fillRect(0,0,512,336);for(let i=0;i<14000;i++){g.fillStyle=i%2?'#BBAAA128':'#332A2A22';g.fillRect(r()*512,r()*336,2+r()*4,1.3)}g.strokeStyle='#BDB2A0';g.lineWidth=8;g.strokeRect(15,15,482,306);g.strokeStyle='#544D4E';g.lineWidth=2;g.strokeRect(27,27,458,282);for(let i=40;i<480;i+=56){g.beginPath();g.moveTo(i,48);g.lineTo(i+25,80);g.lineTo(i,112);g.lineTo(i-25,80);g.closePath();g.stroke();g.beginPath();g.moveTo(i,224);g.lineTo(i+25,256);g.lineTo(i,288);g.lineTo(i-25,256);g.closePath();g.stroke()}}),[]);return <Box p={p} s={s} m={new THREE.MeshStandardMaterial({map:t,roughness:1,bumpMap:t,bumpScale:.005})} bevel={.008}/>};
const Sofa:React.FC<{p:V}>=({p})=><group position={p}>
 <Box p={[0,.31,0]} s={[2.85,.49,.96]} m={noise('sofa','#6E8894')} bevel={.13}/>
 <Box p={[0,.82,-.39]} s={[2.82,.75,.24]} m={noise('sofabr','#67828C')} bevel={.10}/>
 {[-.9,0,.9].map((x,i)=><group key={i}><Box p={[x,.59,.08]} s={[.86,.20,.73]} m={noise('seat','#849BA3')} bevel={.08}/><Box p={[x,.92,-.24]} s={[.86,.65,.18]} m={noise('backseat','#78919D')} bevel={.07}/></group>)}
 {[-1.37,1.37].map((x,i)=><Box key={i} p={[x,.70,0]} s={[.26,.64,.92]} m={noise('arms','#6B8591')} bevel={.11}/>)}
 {[-1.1,1.1].map((x,i)=><Box key={i} p={[x,.12,.31]} s={[.13,.24,.13]} m={wood('sofaL','#63462F')}/>)}
 <Box p={[-.94,1.0,-.13]} s={[.43,.43,.12]} r={[0,0,.30]} m={noise('pillowRed','#A34F49')} bevel={.075}/><Box p={[.80,.98,-.10]} s={[.44,.41,.12]} r={[0,0,-.22]} m={noise('pillowCream','#D0C1AA')} bevel={.075}/>
 </group>;
const Drops:React.FC<{t:number;p:V;strength?:number}>=({t,p,strength=1})=>{const w=useMemo(()=>new THREE.MeshStandardMaterial({color:'#7291A0',transparent:true,opacity:.23,roughness:.13,metalness:.20,depthWrite:false}),[]);const hi=useMemo(()=>new THREE.MeshStandardMaterial({color:'#CADBE4',transparent:true,opacity:.28,roughness:.15,depthWrite:false}),[]);const puddle=useMemo(()=>ct('floodpuddle',512,512,(g,r)=>{const gr=g.createRadialGradient(256,256,24,256,256,248);gr.addColorStop(0,'#425B6595');gr.addColorStop(.5,'#425D6C6C');gr.addColorStop(.8,'#6F8C9A46');gr.addColorStop(1,'#6F8C9A00');g.fillStyle=gr;g.fillRect(0,0,512,512);g.strokeStyle='#BED5DF45';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.ellipse(256,256,20+i*25,14+i*17,.05,0,Math.PI*2);g.stroke()}}),[]);
 return <group position={p}>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,.017,0]} renderOrder={1}><planeGeometry args={[3.3+.25*Math.min(t,3),2.7+.2*Math.min(t,3)]}/><meshStandardMaterial map={puddle} transparent depthWrite={false} roughness={.12} metalness={.21}/></mesh>
 {Array.from({length:34},(_,i)=>{const a=i*2.399,r=.05+rnd(i+4)*.31,x=Math.cos(a)*r,z=Math.sin(a)*r;const pts=Array.from({length:9},(_,j)=>{const k=j/8;return new THREE.Vector3(x+.05*Math.sin(k*13+t*12+i)*k,3.26-k*3.17,z+.04*Math.sin(k*17-t*8+i)*k)});const curve=new THREE.CatmullRomCurve3(pts);return <mesh key={i} material={i%4?w:hi}><tubeGeometry args={[curve,20,.0035+rnd(i+40)*.012,5,false]}/></mesh>})}
 {Array.from({length:115},(_,i)=>{const phase=(t*(.80+rnd(i)*.5)+rnd(i+91))%1,y=3.15*(1-phase*phase),a=i*2.399,r=.13+rnd(i+1)*.30+phase*.37;return <mesh key={i} position={[Math.cos(a)*r,y,Math.sin(a)*r]} scale={[.006+rnd(i)*.007,.016+phase*.028,.006+rnd(i)*.007]} material={i%3?w:hi}><sphereGeometry args={[1,8,6]}/></mesh>})}
 {Array.from({length:19},(_,i)=>{const a=i*2.399,ph=(t*1.8+rnd(i))%1,r=.25+ph*.95;return <mesh key={i} position={[Math.cos(a)*r,.04+Math.sin(ph*Math.PI)*.3,Math.sin(a)*r]} scale={[.009,.020,.009]} material={hi}><sphereGeometry args={[1,8,6]}/></mesh>})}
 </group>};
const Debris:React.FC<{p:V;r:V;seed:number;s:number;m:THREE.Material}>=({p,r,seed,s,m})=>{const g=useMemo(()=>{const shape=new THREE.Shape();for(let j=0;j<6;j++){const a=j*Math.PI/3,k=(.62+rnd(seed*11+j)*.55)*s;const px=Math.cos(a)*k,py=Math.sin(a)*k;if(j===0)shape.moveTo(px,py);else shape.lineTo(px,py)}shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false});g.center();return g},[seed,s]);return <mesh position={p} rotation={r} geometry={g} material={m} castShadow receiveShadow/>};
const Ceiling:React.FC<{broken:boolean;t:number}>=({broken,t})=>{const c=noise('plaster','#DAD6CC');const x=.75,z=.1;return <group>
 {!broken?<Box p={[0,3.39,-.4]} s={[8.5,.18,7.6]} m={c}/>:<>
 <Box p={[-2,3.39,-.4]} s={[4.5,.18,7.6]} m={c}/><Box p={[2.95,3.39,-.4]} s={[2.65,.18,7.6]} m={c}/>
 <Box p={[x,3.39,-2.55]} s={[1.3,.18,3.23]} m={c}/><Box p={[x,3.39,2.40]} s={[1.3,.18,3.1]} m={c}/>
 <Box p={[x,3.58,z]} s={[1.4,.09,1.65]} c="#594940"/>
 {[-.41,.02,.43].map((n,i)=><Box key={i} p={[x+n,3.49,z]} s={[.13,.22,1.67]} m={wood('joist','#7D5B3C')}/>)}
 {Array.from({length:15},(_,i)=><Debris key={i} seed={i} p={[x+(rnd(i)-.5)*1.4,3.29-(i%3)*.045,z+(rnd(i+33)-.5)*1.65]} s={.08+rnd(i)*.17} m={c} r={[(rnd(i+8)-.5)*.7,0,(rnd(i+17)-.5)*.6]}/>)}
 {Array.from({length:8},(_,i)=>{const y=3.21-((t*.64+rnd(i+42))%1)*2.7;return <Debris key={i} seed={i+20} p={[x+(rnd(i+5)-.5)*1.1,y,z+(rnd(i+9)-.5)*1.1]} s={.06+rnd(i)*.10} m={c} r={[t+i,.4*i,t*.5+i]}/>})}
 </>}
 </group>};
const Living:React.FC<{broken:boolean;t:number}>=({broken,t})=><group>
 <Box p={[0,-.13,-.35]} s={[8.6,.25,10]} c="#7D604E"/>
 {Array.from({length:26},(_,i)=><Box key={i} p={[-4.05+i*.32,-.018,-.35]} s={[.315,.055,9.8]} m={wood('livingfloor'+i%4,['#9A806A','#A08771','#947A65','#9B816D'][i%4])}/>)}{Array.from({length:26},(_,i)=>Array.from({length:5},(_,j)=><Box key={i+'s'+j} p={[-4.05+i*.32,.011,-4.2+j*1.95+(i%3)*.61]} s={[.315,.002,.009]} c='#5B4C43' shadow={false}/>))}
 <Box p={[0,1.7,-3.63]} s={[8.5,3.4,.18]} m={noise('wallLiving','#C4C5BC')}/>
 <Box p={[-4.26,1.7,-.4]} s={[.18,3.4,6.6]} m={noise('wallSide','#ADB6B2')}/>
 <Box p={[4.26,1.7,-.4]} s={[.18,3.4,6.6]} m={noise('wallSideR','#CFCCC0')}/>
 <Box p={[0,.12,-3.49]} s={[8.35,.22,.10]} c="#F0E4D1"/>
 <Box p={[0,3.21,-3.49]} s={[8.35,.11,.12]} c="#DCD6C7"/>
 <Window p={[2.05,2.04,-3.48]} w={2.25} h={1.62}/>
 {[.93,3.17].map((x,i)=><group key={i} position={[x,2.06,-3.32]}>{Array.from({length:7},(_,j)=><Box key={j} p={[(j-3)*.085,0,Math.sin(j*1.6)*.035]} s={[.105,1.95,.05]} m={noise('curtain','#B7A48D')} bevel={.017}/>)}</group>)}
 <Tube a={[.67,3.05,-3.27]} b={[3.4,3.05,-3.27]} r={.024} m={mm('#80664E',.45,.5)}/>
 <Sofa p={[-1.95,0,-2.35]}/><Rug p={[-1.75,.015,-.77]}/>
 <group position={[-2.0,0,-.66]}><Box p={[0,.48,0]} s={[1.09,.085,.63]} m={wood('tabletop','#A17B55')} bevel={.035}/>{[-.44,.44].flatMap((x,i)=>[-.2,.2].map((z,j)=><Box key={i+':'+j} p={[x,.255,z]} s={[.07,.46,.07]} m={wood('tblleg','#674631')}/>))}<Box p={[.16,.54,.07]} s={[.31,.03,.22]} c="#6A4540"/><Box p={[.16,.56,.07]} s={[.31,.015,.22]} c="#E2D5C3"/></group>
 <Lamp p={[-3.48,0,-2.80]}/>
 <SnowTree p={[3,0,-2.6]} s={.88} holiday/>
 {[[-.32,.15,.4],[.25,.13,.24],[-.08,.16,.57]].map(([x,y,z],i)=><group key={i} position={[3+x,y,-2.4+z]}><Box p={[0,0,0]} s={[.31,.26,.25]} c={['#B64E4A','#37796D','#B78D53'][i]}/><Box p={[0,.002,0]} s={[.06,.263,.253]} c="#EBD3A0"/></group>)}
 <Box p={[-.4,2.19,-3.49]} s={[.75,.52,.085]} m={wood('picture','#86674D')}/><Box p={[-.4,2.19,-3.43]} s={[.65,.42,.025]} c="#B8C7CD"/><Box p={[-.4,2.05,-3.40]} s={[.65,.14,.02]} c="#728C82"/>
 <group position={[-3.4,1.93,-3.43]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.22,.22,.045,32]}/><meshStandardMaterial color="#5C5146"/></mesh><mesh position={[0,0,.03]}><circleGeometry args={[.193,32]}/><meshStandardMaterial color="#DED4C5"/></mesh><Box p={[0,.065,.052]} s={[.013,.13,.018]} c="#53453B"/><Box p={[.048,-.01,.054]} s={[.105,.012,.018]} c="#53453B"/></group>
 <group position={[2.55,.13,-.55]}><Box p={[0,.13,0]} s={[.38,.28,.33]} c="#A75D55" bevel={.02}/><Box p={[0,.14,0]} s={[.07,.29,.35]} c="#E4CBA2"/><Box p={[.28,.08,.10]} s={[.30,.19,.29]} c="#527D72" bevel={.018}/></group>
 <Ceiling broken={broken} t={t}/>{broken&&<Drops p={[.75,0,.10]} t={t}/>}
 </group>;
const House:React.FC<{p:V;c:string;night:boolean}>=({p,c,night})=><group position={p}>
 <Box p={[0,1.5,0]} s={[4.8,3,4]} m={noise('house'+c,c)}/>
 {Array.from({length:13},(_,i)=><Box key={i} p={[0,.1+i*.23,2.02]} s={[4.8,.025,.04]} c="#BCC0BA"/>)}
 <Box p={[0,.2,0]} s={[4.9,.45,4.1]} m={new THREE.MeshStandardMaterial({map:stoneTex('foundation','#96928C'),roughness:.9})}/>
 <mesh position={[0,3.00,2.03]} rotation={[0,0,0]}><shapeGeometry args={[(()=>{const sh=new THREE.Shape();sh.moveTo(-2.4,0);sh.lineTo(0,1.25);sh.lineTo(2.4,0);sh.closePath();return sh})()]}/><meshStandardMaterial color={c} side={THREE.DoubleSide} roughness={.85}/></mesh><Box p={[0,3.03,0]} s={[5.3,.14,4.48]} c="#53616B"/>
 {[-1,1].map((i)=><group key={i} position={[i*1.34,3.63,0]} rotation={[0,0,-i*.44]}><Box p={[0,0,0]} s={[2.95,.18,4.6]} c="#48515D"/><Box p={[0,.14,0]} s={[3.03,.13,4.7]} m={noise('roofSnow','#E8EFF2')} bevel={.035}/></group>)}
 <Box p={[-1.2,4.13,-.8]} s={[.46,1.04,.48]} c="#896355"/><Box p={[-1.2,4.68,-.8]} s={[.58,.13,.58]} c="#DFE8EA"/>
 <Box p={[0,1.0,2.08]} s={[.91,2.0,.12]} c="#755143"/>
 <Box p={[0,2.18,2.12]} s={[1.14,.13,.17]} c="#E1D5C1"/>
 {[-1.45,1.45].map((x,i)=><group key={i} position={[x,1.6,2.12]}><Box p={[0,0,0]} s={[1.18,1.33,.08]} c="#E1D7C5"/><mesh position={[0,0,.06]}><planeGeometry args={[1.04,1.19]}/><meshStandardMaterial color={night?'#F6C787':'#A7C9DA'} emissive={night?'#E5A861':'#739BB3'} emissiveIntensity={night?1.15:.2} roughness={.25}/></mesh><Box p={[0,0,.08]} s={[.045,1.19,.03]} c="#DEDBC9"/><Box p={[0,0,.08]} s={[1.04,.045,.03]} c="#DEDBC9"/></group>)}
 <Box p={[0,.10,2.72]} s={[1.6,.20,1.1]} c="#B6B4AC"/><Box p={[0,.23,2.72]} s={[1.68,.08,1.15]} c="#EBF1F0"/>
 <Tube a={[0,2.47,2.35]} b={[0,2.25,2.35]} r={.03} m={mm('#4C4C43')}/><Ball p={[0,2.22,2.36]} s={.085} c="#FFCC84" em={night}/>
 {Array.from({length:21},(_,i)=><Ball key={i} p={[-2.35+i*.235,3.12,2.21]} s={.035} c={['#F2CF8C','#C97B62','#C6E7D1'][i%3]} em={night}/>)}
 </group>;
const Neighborhood:React.FC<{t:number;night:boolean}>=({t,night})=><group>
 <Box p={[0,-.2,0]} s={[50,.36,50]} m={noise('snowGround','#DFEAF0')}/>
 <Box p={[0,-.01,6.1]} s={[50,.06,4.5]} m={noise('asphalt','#6D7983')}/>
 <Box p={[0,.025,3.46]} s={[50,.11,1.0]} m={noise('sidewalk','#B3C7CD')}/>
 {[-3.3,3.2].map((x,i)=><group key={i}><House p={[x,0,-1.7]} c={i?'#BEC6C4':'#B2A99E'} night={night}/><Box p={[x,.025,1.6]} s={[1.23,.06,2.6]} m={noise('walk'+i,'#ABBAC1')}/><SnowTree p={[x+(i?-2.4:2.4),0,-3.1]} s={1.55}/></group>)}
 {[-12,-8,9,14].map((x,i)=><SnowTree key={i} p={[x,0,-6-i]} s={1.4+i*.12}/>)}
 {[-9,9].map((x,i)=><House key={i} p={[x,0,-5.2]} c="#AAB7B9" night={night}/>)}
 {Array.from({length:60},(_,i)=>{const a=rnd(i+1)*20-10,z=rnd(i+4)*10-4;if(Math.abs(a)<5.5&&z<1)return null;return <mesh key={i} position={[a,.01,z]} scale={[.18+rnd(i)*.50,.04+rnd(i+5)*.05,.2+rnd(i+6)*.55]}><sphereGeometry args={[1,18,9]}/><meshStandardMaterial color="#E8F1F4" roughness={1}/></mesh>})}
 {Array.from({length:85},(_,i)=>{const y=((rnd(i+77)*6-t*.42)%6+6)%6;return <mesh key={i} position={[rnd(i+3)*19-9.5+Math.sin(t+i)*.14,y,rnd(i+5)*14-5]}><sphereGeometry args={[.014+rnd(i+13)*.012,5,4]}/><meshBasicMaterial color="#F1F6FA"/></mesh>})}
 </group>;
const Kitchen:React.FC<{t:number;drip:boolean;owner?:boolean}>=({t,drip,owner=false})=><group>
 <Box p={[0,-.075,0]} s={[6.8,.15,8]} m={wood('kitchenFloor','#AD9277')}/>
 <Box p={[0,1.7,-2.8]} s={[6.8,3.4,.17]} m={noise('kitchenWall','#C5C4B7')}/>
 <Box p={[-3.4,1.7,0]} s={[.17,3.4,6]} m={noise('kitchenWallL','#B5B9AE')}/>
 <Box p={[3.4,1.7,0]} s={[.17,3.4,6]} m={noise('kitchenWallR','#D3C9B6')}/>
 <Box p={[0,3.45,0]} s={[6.8,.14,6]} c="#EBE0CE"/>
 <Window p={[.05,2.2,-2.67]} w={1.65} h={1.25} night/>
 {[-2.15,-1.2,-.25,.7,1.65,2.6].map((x,i)=><group key={i} position={[x,.0,-2.08]}><Box p={[0,.47,0]} s={[.93,.94,.7]} m={noise('cabinet'+owner,owner?'#9A8075':'#899C8D')} bevel={.018}/><Box p={[0,.45,.37]} s={[.77,.73,.055]} c={owner?"#8E6D60":"#768C82"} bevel={.012}/><Box p={[0,.49,.41]} s={[.61,.58,.025]} c={owner?"#AE8A7C":"#8FA199"}/><Tube a={[-.12,.74,.445]} b={[.12,.74,.445]} r={.018} m={mm('#C3B79D',.25,.65)}/></group>)}
 <Box p={[-1.52,1.01,-2.08]} s={[2.85,.11,.85]} m={new THREE.MeshStandardMaterial({map:stoneTex('counter','#C1B8A9'),roughness:.36})} bevel={.025}/>
 <Box p={[1.52,1.01,-2.08]} s={[2.85,.11,.85]} m={new THREE.MeshStandardMaterial({map:stoneTex('counter','#C1B8A9'),roughness:.36})} bevel={.025}/>
 <group position={[.0,1.07,-2.04]}><Box p={[0,-.075,0]} s={[.80,.12,.58]} c="#56656B" bevel={.04}/><Box p={[0,.015,-.28]} s={[.88,.07,.07]} m={mm('#C6D0D4',.22,.72)}/><Box p={[0,.015,.28]} s={[.88,.07,.07]} m={mm('#C6D0D4',.22,.72)}/><Box p={[.405,.015,0]} s={[.07,.07,.58]} m={mm('#C6D0D4',.22,.72)}/><Box p={[-.405,.015,0]} s={[.07,.07,.58]} m={mm('#C6D0D4',.22,.72)}/>
 <Tube a={[0,.025,-.33]} b={[0,.36,-.33]} r={.035} m={mm('#CBD4D7',.20,.85)}/><Tube a={[0,.36,-.33]} b={[0,.36,-.08]} r={.033} m={mm('#CBD4D7',.20,.85)}/><Tube a={[0,.36,-.08]} b={[0,.27,-.08]} r={.032} m={mm('#CBD4D7',.20,.85)}/>{drip&&Array.from({length:4},(_,i)=><mesh key={i} position={[0,.27-((t*1.7+i*.25)%1)*.32,-.08]} scale={[.014,.025,.014]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color="#B1E1F3" transparent opacity={.85} roughness={.1}/></mesh>)}
 </group>
 {[-2.2,2.15].map((x,i)=><group key={i}><Box p={[x,2.3,-2.42]} s={[1.36,.84,.60]} c="#8F9C90" bevel={.025}/><Box p={[x,2.3,-2.07]} s={[1.19,.67,.055]} c="#A8B1A0" bevel={.016}/><Tube a={[x-.13,2,-2.02]} b={[x+.13,2,-2.02]} r={.017} m={mm('#BEAC91',.3,.65)}/><Box p={[x,1.83,-2.05]} s={[1.30,.04,.05]} c="#F6D9A3"/><pointLight position={[x,1.8,-1.89]} intensity={7} color="#FFD49A" distance={3}/></group>)}
 <group position={[1.25,1.07,-2.08]}><Box p={[0,.02,0]} s={[.45,.035,.28]} m={wood('chop','#B18B61')}/><Ball p={[-.08,.085,0]} s={.066} c="#B84B42"/><Ball p={[.07,.08,-.035]} s={.061} c="#C79B47"/></group>
 <group position={[-1.26,1.11,-2.07]}><mesh position={[0,.08,0]}><cylinderGeometry args={[.085,.07,.16,24]}/><meshStandardMaterial color="#E0CFB8" roughness={.6}/></mesh><mesh position={[.095,.08,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.055,.017,8,20]}/><meshStandardMaterial color="#E0CFB8"/></mesh></group>
 </group>;
const PipeCutaway:React.FC<{t:number}>=({t})=>{const ice=useMemo(()=>noise('icepipe','#C8EAF7',.23),[]);const metal=new THREE.MeshStandardMaterial({color:'#B88760',roughness:.27,metalness:.62,side:THREE.DoubleSide});const water=new THREE.MeshStandardMaterial({color:'#448AAE',roughness:.22,metalness:.03,side:THREE.DoubleSide});const phase=clamp((t-18.0)/17.4),iceGrow=smooth((t-18.1)/6.5),crack=smooth((t-33.2)/2.1);return <group>
 <Box p={[0,1.3,-.52]} s={[6.5,2.6,.23]} m={noise('cutwall','#838C94')}/><Box p={[-1.98,1.3,-.32]} s={[1.6,2.5,.13]} m={new THREE.MeshStandardMaterial({map:stoneTex('cutbrick','#7E8790'),roughness:.9})}/>
 {[-2.8,2.8].map((x,i)=><Box key={i} p={[x,1.3,-.12]} s={[.17,2.5,.34]} m={wood('stud','#AD8B67')}/>)}
 <group position={[0,1.4,.28]} scale={[1.15,.44,1.15]}>
 <mesh material={metal}><cylinderGeometry args={[.30,.30,5.65,32,1,true,Math.PI/2,Math.PI]}/></mesh>
 <mesh material={water}><cylinderGeometry args={[.225,.225,5.58,32,1,true,Math.PI/2,Math.PI]}/></mesh><Box p={[-.28,0,0]} s={[.045,5.6,.065]} m={metal}/><Box p={[.28,0,0]} s={[.045,5.6,.065]} m={metal}/>
 <Box p={[0,-1.55,0]} s={[.395*iceGrow+.025,.05+1.12*iceGrow,.38*iceGrow+.02]} m={ice} bevel={.09}/>
 {Array.from({length:12},(_,i)=><mesh key={i} position={[(rnd(i)-.5)*.22,-1.55+(rnd(i+19)-.5)*(.05+iceGrow*1.15),.18]} rotation={[rnd(i)*2,0,rnd(i+10)*3]}><octahedronGeometry args={[.065+rnd(i+7)*.06,0]}/><meshStandardMaterial color="#DEF2FA" roughness={.29} transparent opacity={.8}/></mesh>)}
 {[-2.74,2.74].map((y,i)=><mesh key={i} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.295,.038,12,32]}/><meshStandardMaterial color="#BD9167" metalness={.7} roughness={.28}/></mesh>)}
 {Array.from({length:7},(_,i)=>{const pos=-.7+i*.40;return <mesh key={i} position={[0,pos,.18]} scale={[.044,.08+.06*phase,.038]}><coneGeometry args={[1,1,10]}/><meshStandardMaterial color={phase>.7?'#E07B59':'#B5E4F6'} emissive={phase>.7?'#B44830':'#358CBC'} emissiveIntensity={.2}/></mesh>})}
 </group>
 <Tube a={[0,2.63,.28]} b={[.59,2.63,.28]} r={.14} m={metal}/><Tube a={[.59,2.63,.28]} b={[.59,2.42,.28]} r={.14} m={metal}/><Tube a={[.59,2.63,.28]} b={[.59,2.91,.28]} r={.055} m={metal}/><Box p={[.59,2.95,.28]} s={[.4,.06,.11]} c="#A74645" bevel={.025}/><Box p={[0,.035,-.05]} s={[6.4,.07,2.5]} m={noise('cutfloor','#8E8D87')}/>
 {crack>.05&&<><mesh position={[.28,1.94,.315]} rotation={[0,0,.35]}><boxGeometry args={[.045,.23,.045]}/><meshStandardMaterial color="#3D1F19"/></mesh>{Array.from({length:18},(_,i)=>{const u=(t*2+rnd(i))%1;return <mesh key={i} position={[.2+(rnd(i+7)-.5)*u*.6,1.90-u*.84,.44+u*.8*crack]} scale={[.025,.04,.025]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#C2E4F6" transparent opacity={.72}/></mesh>})}</>}
 </group>};
type Shot={from:number;to:number;set:'flood'|'exterior'|'kitchen'|'ownerKitchen'|'pipe'|'ending';a:V;b:V;look:V;look2:V;fov:number;night?:boolean};
const shots:Shot[]=[
 {from:0,to:2.85,set:'flood',a:[2.35,1.35,5.15],b:[3.5,1.83,6.2],look:[.25,1.78,.09],look2:[.10,1.80,-.12],fov:48},
 {from:2.85,to:5.42,set:'exterior',a:[1.6,2.0,9.2],b:[2.9,2.05,8.7],look:[.9,1.6,.7],look2:[2.1,1.55,.3],fov:57},
 {from:5.42,to:9.25,set:'exterior',a:[1.35,1.57,7.6],b:[.35,1.58,6.7],look:[.0,1.28,2.0],look2:[-.1,1.32,2.2],fov:48,night:true},
 {from:9.25,to:13.32,set:'kitchen',a:[1.6,1.85,3.65],b:[1.05,1.63,2.5],look:[-.48,1.27,-1.58],look2:[-.22,1.35,-1.91],fov:50,night:true},
 {from:13.32,to:17.82,set:'ownerKitchen',a:[1.8,1.8,3.4],b:[1.08,1.58,2.38],look:[-.42,1.24,-1.58],look2:[-.10,1.30,-1.92],fov:50,night:true},
 {from:17.82,to:23.10,set:'pipe',a:[1.7,1.75,5.8],b:[.95,1.48,4.8],look:[.14,1.40,.10],look2:[.1,1.0,.2],fov:45},
 {from:23.10,to:29.65,set:'pipe',a:[.95,1.48,4.8],b:[.72,1.65,4.1],look:[.10,1.0,.2],look2:[.07,1.58,.2],fov:45},
 {from:29.65,to:36.40,set:'pipe',a:[.72,1.65,4.1],b:[.65,1.72,3.5],look:[.07,1.58,.2],look2:[.15,1.84,.2],fov:45},
 {from:36.40,to:41.30,set:'flood',a:[3.65,1.8,6.25],b:[2.55,1.47,5.6],look:[.18,1.76,.0],look2:[.2,1.72,.0],fov:48},
 {from:41.30,to:48.74,set:'ending',a:[1.35,1.76,3.55],b:[1.1,1.55,2.35],look:[-.50,1.30,-1.57],look2:[-.14,1.34,-1.85],fov:50}
];
function state(f:number){const t=f/30,shot=shots.find(s=>t<s.to)??shots[shots.length-1],u=smooth((t-shot.from)/(shot.to-shot.from));return {...shot,t,cam:Vmix(shot.a,shot.b,u),target:Vmix(shot.look,shot.look2,u)}}
const CastCard:React.FC<{role:Role;tex:THREE.Texture;cam:V;p:V;scale?:number}>=({role,tex,cam,p,scale=1})=>{const blob=useMemo(()=>ct('winterContact',128,128,(g)=>{const a=g.createRadialGradient(64,64,1,64,64,64);a.addColorStop(0,'rgba(0,0,0,.65)');a.addColorStop(.55,'rgba(0,0,0,.24)');a.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=a;g.fillRect(0,0,128,128)}),[]),unit=M.unit*scale/M.scale;return <><LitCard id={'winter-'+role} tex={tex} base={p} cam={cam} w={M.width*unit} h={M.height*unit} yOff={-(M.height-M.baseline)*unit} texPx={[M.width,M.height]} shadow pivot={scale}/><mesh position={[p[0],p[1]+.02,p[2]]} rotation={[-Math.PI/2,0,0]} renderOrder={2}><planeGeometry args={[.68*scale,.39*scale]}/><meshBasicMaterial map={blob} transparent depthWrite={false} opacity={.63}/></mesh></>};
const WinterSky:React.FC<{cam:V}>=({cam})=>{const m=useMemo(()=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float y=normalize(v).y;vec3 sky=mix(vec3(.66,.76,.83),vec3(.22,.35,.55),smoothstep(-.04,.85,y));gl_FragColor=vec4(sky,1.);}'}),[]);return <mesh position={cam} material={m} renderOrder={-20}><sphereGeometry args={[85,32,16]}/></mesh>};
const Stage:React.FC<{s:ReturnType<typeof state>;tex:Record<Role,THREE.Texture>;quality:boolean}>=({s,tex,quality})=>{
 const {gl,scene,camera}=useThree(),c=camera as THREE.PerspectiveCamera;
 c.position.set(...s.cam);c.lookAt(...s.target);c.fov=s.fov;c.near=.04;c.far=150;c.updateProjectionMatrix();gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.08;
 useMemo(()=>{const pm=new THREE.PMREMGenerator(gl);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose()},[gl,scene]);scene.environmentIntensity=.23;
 const outdoor=s.set==='exterior',kitchen=s.set==='kitchen'||s.set==='ownerKitchen'||s.set==='ending',night=!!s.night;
 const sun:V=outdoor?[-.45,.72,.56]:[-.52,.68,.37];
 const lead:V=outdoor?[-1.30,.06,1.9]:kitchen?[-.82+.10*smooth((s.t-s.from)/1.4),.02,-1.28-.10*smooth((s.t-s.from)/1.4)]:[-.62-.32*smooth((s.t-s.from)/1.6),.04,.45+.16*smooth((s.t-s.from)/1.6)];
 setCardLights([{dir:sun,col:night?'#D7E8FF':'#FFF1D8',i:night?1.9:2.6,rim:night?.25:.16},{pos:kitchen?[1.4,2.6,-.4]:[-2.6,2.4,1.2],col:'#FFD6A7',i:22,rim:.22}],{amb:'#F2F2FA',ambI:.65,at:lead,level:1.13});
 const target=useMemo(()=>new THREE.Object3D(),[]),spotTarget=useMemo(()=>new THREE.Object3D(),[]),d=new THREE.Vector3(...s.cam).distanceTo(new THREE.Vector3(...s.target));
 return <>
 <color attach="background" args={[outdoor?'#6F8EAD':'#B6B8BD']}/>{outdoor&&<><fog attach="fog" args={['#94A9BD',22,65]}/><WinterSky cam={s.cam}/></>}
 <hemisphereLight args={[night?'#C1D8F4':'#E2EBFF','#918176',night?.58:.63]}/>
 <primitive object={target} position={s.target}/><directionalLight target={target} position={[s.target[0]+sun[0]*12,s.target[1]+sun[1]*12,s.target[2]+sun[2]*12]} color={night?'#CFDFF5':'#F8F1E6'} intensity={night?1.85:2.8} castShadow shadow-mapSize-width={quality?2048:1024} shadow-mapSize-height={quality?2048:1024} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-near={.2} shadow-camera-far={32} shadow-normalBias={.023} shadow-bias={-.00035}/>
 {!outdoor&&<><primitive object={spotTarget} position={[.0,.3,-1]}/><spotLight target={spotTarget} position={[2.1,2.85,3.6]} color={night?'#FFE0B2':'#D8E8F7'} intensity={night?50:70} distance={11} angle={.9} penumbra={.68} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.00025}/><pointLight position={[2.3,2.65,1.6]} color={night?'#FFD39B':'#FFE6C2'} intensity={night?15:10} distance={7}/><pointLight position={[-2.8,2.45,-.1]} color="#D7E7FF" intensity={6} distance={6}/></>}
 {s.set==='flood'&&<><Living broken t={s.t}/><CastCard role="father" p={lead} tex={tex.father} cam={s.cam}/></>}
 {s.set==='exterior'&&<><Neighborhood t={s.t} night={night}/><CastCard role="father" p={[-.85+.05*Math.sin(s.t*2),.04,2.62]} cam={s.cam} tex={tex.father}/><CastCard role="neighbor" p={[.32,.04,2.43]} cam={s.cam} tex={tex.neighbor}/></>}
 {kitchen&&<><Kitchen t={s.t} drip={s.set!=='ownerKitchen'||s.t<15.48} owner={s.set==='ownerKitchen'}/><CastCard role={s.set==='ownerKitchen'?'father':'neighbor'} p={lead} tex={s.set==='ownerKitchen'?tex.father:tex.neighbor} cam={s.cam}/></>}
 {s.set==='pipe'&&<PipeCutaway t={s.t}/>}
 <LightPost fd={d} ap={quality?5:3} bloom={night?.18:.085} expo={1.04} metal={1.0}/>
 </>;
};
export const WinterPipeStory:React.FC<{quality?:boolean}>=({quality=true})=>{const f=useCurrentFrame(),{width,height}=useVideoConfig(),s=state(f),sample=M.frames[f]?f:frames.reduce((x,y)=>Math.abs(x-f)<=Math.abs(y-f)?x:y);
 const handle=useMemo(()=>delayRender('Winter rig '+sample),[sample]);const[data,setData]=useState<{sample:number;tex:Record<Role,THREE.Texture>}|null>(null);
 useEffect(()=>{let active=true;Promise.all(M.roles.map(async(role:Role)=>{const t=await new THREE.TextureLoader().loadAsync(staticFile('ak_winter3/'+M.frames[sample][role].name));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return [role,t]})).then(rows=>{if(active)setData({sample,tex:Object.fromEntries(rows) as Record<Role,THREE.Texture>});else continueRender(handle)});return()=>{active=false}},[sample,handle]);useEffect(()=>{if(data?.sample===sample)continueRender(handle)},[data,handle]);useEffect(()=>()=>{if(data)Object.values(data.tex).forEach(t=>t.dispose())},[data]);return <AbsoluteFill style={{background:'#111'}}>{data&&<ThreeCanvas width={width} height={height} dpr={1} gl={{antialias:false,preserveDrawingBuffer:true}} shadows camera={{fov:48,position:[0,1,5]}}><Stage s={s} tex={data.tex} quality={quality}/></ThreeCanvas>}</AbsoluteFill>};
