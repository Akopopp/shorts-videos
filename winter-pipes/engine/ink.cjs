// Artwork in local joint coordinates. All paths are authored here.
// Y down. Head origin at skull centre, cloth origin at pelvis.
const {STATES}=require('./face-performance.cjs')
const {DOMMatrix,PathOp}=require('@napi-rs/canvas')
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t
function brush(c,D,o){
 c.lineJoin=c.lineCap='round'
 const path=(d,col,edge,w)=>D.shape(c,d,col,edge,w)
 const line=(d,col,w)=>path(d,null,col,w)
 const dot=(x,y,w,h,col,edge,s)=>D.ellipse(c,x,y,w,h,col,edge,s)
 const clip=d=>c.clip(new D.Path2D(d))
 const ramp=(x,y,X,Y,stops)=>{let g=c.createLinearGradient(x,y,X,Y);for(let [t,v] of stops)g.addColorStop(t,v);return g}
 const light=o.night?'night':o.shade?'shade':o.sunset?'warm':'sun'
 return {path,line,dot,clip,ramp,light,k:o.night?'#16122b':'#21131e'}
}
const coats={
 father:'M-39 -159 Q-26 -170 20 -167 Q43 -166 46 -151 C48 -126 51 -81 49 -56 L50 -41 Q48 -13 36 -6 Q11 0 -27 -4 Q-48 -5 -50 -29 L-49 -44 C-52 -86 -48 -136 -39 -159Z',
 driver:'M-35 -165 Q-4 -171 35 -164 Q45 -162 46 -139 C48 -117 52 -80 51 -42 L49 -32 Q52 -13 43 -6 Q35 2 0 2 C-34 1 -47 -2 -48 -20 L-47 -31 Q-54 -76 -42 -144Z',
 neighbor:'M-32 -166 L24 -168 Q40 -166 43 -148 C47 -124 47 -88 50 -58 L49 -48 L51 -20 Q50 -1 31 0 L-20 2 Q-46 1 -47 -20 Q-53 -73 -45 -120 Q-42 -160 -32 -166Z',
 child:'M-33 -162 Q-2 -174 33 -162 L45 -141 L42 -121 Q48 -103 46 -86 L49 -66 L46 -54 Q53 -12 34 -5 C10 3 -29 1 -40 -9 Q-50 -20 -47 -57 L-44 -69 Q-49 -98 -43 -117 L-45 -143Z'
}
const dye={
 father:['#a7df57','#45952a','#408f28','#22491d'],
 driver:['#fff483','#ffce0a','#f4c30b','#ab7906'],
 neighbor:['#fffefd','#fffaf6','#f7f2f1','#bcb9c8'],
 child:['#ffdca5','#ffbd81','#f39c67','#ad6151']
}
// Locked AK silhouette and joints. New harbor clothing in the supplied Claude palette.
function cloth(c,q,o,D){
 const {path,line,dot,clip,ramp,light,k}=brush(c,D,o);
 const id=o.identityStyle,d=coats[id],a=q.F.si,b=q.F.co;
 const C=id==='father'?['#A6889D','#77465D','#61354B','#402537']:id==='neighbor'?['#C0C9D0','#718B9D','#527486','#304C63']:['#C8A984','#947555','#78583D','#4C3728'];
 const [hi,mid,deep,sh]=C,ink='#21131e';
 path(d,ink,ink,5.3);c.save();clip(d);
 path(d,ramp(-50,-64,50,-55,[[0,hi],[.23,mid],[.64,mid],[.91,deep],[1,sh]]));
 // Woven material only as a subtle, consistent graphic pattern.
 for(let i=-135;i<25;i+=9)line('M-57 '+i+' l90 -84','#1B140F0F',1.5);
 path('M-55 -23 Q0 -15 55 -23 L55 8 H-55Z','#343D4A',ink,2.2);
 line('M-45 -24 Q0 -18 45 -24','#63717A',1.6);
 c.save();c.translate(46*a,0);c.scale(Math.max(.045,Math.abs(b)),1);
 if(b>0){
  if(id==='father'){
   // Wool pullover, dark burgundy, neat knit shoulder and narrow cream undershirt.
   path('M-29 -169 Q0 -129 29 -169 L17 -177 H-17Z','#E3D7C7',ink,1.9);
   path('M-38 -149 Q0 -133 38 -149 L36 -161 Q0 -147 -36 -161Z','#542E46',ink,2);
   for(const x of [-27,-14,0,14,27]){line('M'+x+' -136 q-5 10 0 21 t0 21 t0 21 t0 21','#C392A169',1.6)}
   path('M-43 -31 Q0 -25 43 -31 L46 -8 Q0 1 -46 -8Z','#5F354C',ink,2);
   for(let x=-36;x<40;x+=7)line('M'+x+' -28 v14','#A36F852B',1.1);
  }else if(id==='neighbor'){
   // Soft slate-blue knit cardigan, cream shawl collar and small wood buttons.
   path('M-25 -167 L0 -134 L25 -167 L13 -177 H-13Z','#D2C1A5',ink,2.1);
   path('M-8 -139 L8 -139 L8 -27 L-8 -27Z','#526D80',ink,1.8);
   for(const y of [-122,-99,-76,-53])dot(0,y,3.2,3.4,'#D1AC77',ink,1.1);
   for(const x of [-34,34]){line('M'+x+' -131 v81','#BCD2DF45',2);path('M'+(x-10)+' -72 h20 v23 q-10 5 -20 0Z','#688598',ink,1.7)}
  }else{
   // Plumber: canvas work jacket, contrast placket and stitched pockets.
   path('M-27 -167 L0 -142 L27 -167 L16 -178 H-16Z','#D7BF93',ink,2.1);
   line('M0 -144 V-27','#4E392B',2.8);
   path('M-37 -126 H-16 V-104 H-37Z M17 -126 H37 V-104 H17Z','#AC8C65',ink,1.8);
   path('M-38 -63 H-17 V-37 H-38Z M17 -63 H38 V-37 H17Z','#79583D',ink,1.7);
   for(const y of [-132,-97,-65])dot(0,y,3.5,3.7,'#D1AE84',ink,1.2)
  }
 }else{line('M-48 -140 Q0 -130 48 -140','#30252B42',1.8);line('M0 -141 V-26','#30252B42',1.4)}
 c.restore();
 path('M45 -166 Q39 -103 40 -56 L37 -23 L55 -18 V-167Z','#17131D2A');
 path('M-46 -147 Q-42 -103 -44 -61 L-40 -25 L-48 -20Z','#FFFFFF20');
 line('M-39 -145 Q-46 -105 -43 -79 M-36 -51 Q-26 -45 -18 -46','#FFF0C048',2);
 c.restore();line(d,ink,4.4);
}
const skulls={
 father:['M-86 -8 C-83 -50 -43 -85 -5 -86 C38 -88 80 -54 86 -11 Q93 29 62 61 C43 81 9 91 -24 83 Q-57 77 -72 47 Q-88 13 -86 -8Z','M-84 -7 C-80 -49 -42 -81 -4 -82 C34 -83 73 -51 78 -12 C85 15 64 56 33 69 Q13 78 -25 75 Q-56 71 -71 44 Q-85 14 -84 -7Z'],
 driver:['M-87 -1 C-86 -37 -50 -79 -13 -85 Q23 -91 60 -60 Q87 -33 87 3 C85 44 54 76 10 85 Q-38 93 -62 58 Q-83 24 -87 -1Z','M-83 -1 C-83 -36 -51 -74 -12 -81 Q24 -85 54 -56 Q80 -31 79 1 C75 42 45 68 5 75 Q-34 83 -58 55 Q-78 25 -83 -1Z'],
 neighbor:['M-86 0 Q-84 -43 -46 -70 Q-8 -99 36 -78 Q85 -55 87 -4 C89 39 63 78 17 85 Q-26 91 -48 68 Q-84 31 -86 0Z','M-83 -1 Q-80 -42 -43 -67 Q-8 -95 34 -74 Q78 -52 79 -4 C80 35 57 69 14 76 Q-25 82 -45 63 Q-80 30 -83 -1Z'],
 child:['M-86 -1 C-84 -59 -40 -85 0 -85 Q50 -86 77 -40 C100 9 74 61 35 78 Q-11 96 -52 67 C-77 48 -87 23 -86 -1Z','M-82 -1 C-81 -53 -39 -81 0 -81 Q46 -81 70 -35 C90 7 66 55 31 70 Q-11 86 -49 60 C-73 43 -82 22 -82 -1Z']
}
const hair={
 father:['#AD795B','#6E473B','#3D2D2B','M-91 10 L-76 5 Q-69 4 -63 -2 Q-48 -34 -39 -35 L-18 -38 L-12 -37 L0 -40 L9 -37 L16 -41 L29 -39 L41 -41 Q57 -46 62 -31 L82 -4 L95 10','M-26 -38 Q-25 -66 -13 -77 L-19 -58 M-14 -40 Q-17 -60 -8 -75 M-5 -71 Q2 -55 3 -45 M9 -73 L18 -50 M19 -72 Q34 -64 39 -48 M38 -69 L47 -54'],
 driver:['#807060','#54463A','#342923','M-96 7 L-79 8 Q-68 -23 -48 -37 Q-41 -35 -29 -41 Q-12 -49 10 -44 L23 -42 L18 -48 Q49 -45 63 -25 L83 7 L93 8','M-48 -42 Q-15 -65 25 -55 M-41 -46 Q-21 -62 1 -60 M23 -71 Q31 -62 31 -50'],
 neighbor:['#D4C1A5','#A8957C','#68584B','M-96 5 Q-63 20 -49 -6 L-20 -53 Q-10 -39 2 -51 L11 -48 L23 -51 L35 -49 Q51 -55 64 -34 L85 6 L94 8','M-74 -19 L-68 1 M-67 -34 L-58 -9 M-57 -48 L-48 -21 M-49 -57 L-38 -34 M-32 -64 L-23 -53 M-26 -73 Q-9 -51 1 -51 M-15 -75 L3 -58 M4 -71 L18 -55 M17 -70 L29 -57'],
 child:['#e1975d','#87422a','#42202a','M-95 41 L-70 36 Q-64 -16 -54 -33 Q-37 -44 -20 -38 Q-4 -34 7 -45 Q20 -37 42 -41 Q61 -43 65 -13 L74 34 L95 37','M-48 -49 Q-23 -65 14 -53 M-28 -46 Q-13 -46 -6 -51 M43 -60 L52 -47']
}
function head(c,q,o,D){
 const {path,line,dot,clip,ramp,light,k}=brush(c,D,o),id=o.identityStyle,H=q.dimensions.head
 const yaw=o.headYaw??q.F.yaw,co=Math.cos(yaw),si=Math.sin(yaw),side=Math.abs(si),dir=si<0?-1:1
 c.save();c.translate(...q.head);c.rotate(q.headAngle);c.scale(H.width/174*q.soft.headWidth*(1-.035*side*side),H.height/172*q.soft.headStretch)
 const [outer,inner]=skulls[id]
 const tone={sun:['#fffdf9','#fff9f3','#e8e1e8'],shade:['#eceafa','#d3cfee','#a7a6d3'],warm:['#fffaf3','#fff7ee','#e3dce5'],night:['#e0e1ff','#b8bde3','#8684b2']}[light]
 let g=c.createRadialGradient(-15,-15,3,-16,-13,102)
 ;[0,.58,.84,1].forEach((x,i)=>g.addColorStop(x,tone[[0,1,2,2][i]]))
 path(outer,k);path(inner,g)
 c.save();clip(inner)
 const [hi,m,lo,bang,lock]=hair[id]
 // Preserve front/rear identity; the side cap should not eat the exposed cheek.
 const back=sat((-co-.035)/.63),part=si*31
 const h=ramp(-81,-19,67,-69,[[0,hi],[.25,m],[.51,m],[.96,lo]])
 // Draw the front fringe and side wrap as one geometric union. The old
 // stacked filled-and-stroked paths left a false internal division across
 // the head. Preserve the exact outer face and previously fixed coverage.
 const cap=bang+' V-110 H-96Z',offsetY=id==='father'?4:0
 let wrapEdge=null;
 if(side>.001||back>0){
  let u=-91+side*52+back*206
  wrapEdge='M-111 -112 H'+(u+10)+' V-65 Q'+(u-9)+' -10 '+(u+1)+' 69 L'+(u+11)+' 103 H-111Z'
  const crown=new D.Path2D();crown.addPath(new D.Path2D(cap),new DOMMatrix([1,0,0,1,part,offsetY]))
  const wrap=new D.Path2D();wrap.addPath(new D.Path2D(wrapEdge),new DOMMatrix([dir,0,0,1,0,0]))
  crown.op(wrap,PathOp.Union);
  // One continuous gradient and ONLY the external perimeter outlines.
  c.fillStyle=h;c.fill(crown);c.strokeStyle=k;c.lineWidth=2.2;c.stroke(crown)
  c.save();c.clip(crown);
  c.save();c.translate(part,offsetY);c.clip(new D.Path2D(cap));c.globalAlpha*=1-back
  line(lock,id==='neighbor'?'#604c4b88':'#270f1277',1.25)
  if(id==='driver')line('M22 -73 Q29 -67 30 -51','#f7c5a4',1.6)
  c.restore();
  // Curved strand texture, not a second outlined silhouette. Keep the
  // nearest vertical strand away from the former overlap seam.
  c.save();c.scale(dir,1);c.clip(new D.Path2D(wrapEdge))
  for(let i=-64;i<80;i+=23){
   if(back<.88&&(Math.abs(i-(u+1))<12||Math.abs(i-(dir*part-63))<11))continue;
   line('M'+i+' -49 q-17 66 3 105',id==='neighbor'?'#73575a38':'#2a121335',1.25)
  }
  c.restore();c.restore();
 }else{
  // Straight-on front stays byte-for-byte the approved drawing.
  c.save();c.translate(part,offsetY);path(cap,h,k,2.2);line(lock,id==='neighbor'?'#604c4baa':'#270f1299',1.4)
  if(id==='driver')line('M22 -73 Q29 -67 30 -51','#f7c5a4',1.6)
  c.restore();
 }
 line('M-78 -20 Q-57 -71 -8 -78',light==='warm'?'#D7BCA4':'#D8BE9A',1.7)
 line('M-76 -22 Q-70 -40 -55 -52','#E0CEB2',1.15)
 if(light==='warm')line('M53 51 Q78 22 75 -10','#ffba61',2.6)
 const p=o.facePerformance||{state:'halfSmile'},A=STATES[p.from||p.state]||STATES.neutral,B=STATES[p.to||p.state]||A,t=p.mix||0
 const interp=f=>mix(f(A,p.from||p.state),f(B,p.to||p.state),t)
 const eye=interp(([e])=>({flat:0,arc:0,half:1,narrow:.65,dot:1,ring:1.5}[e]??1))
 const ring=interp(([e])=>+(e==='ring')),ang=interp(([,m,b])=>+(b==='angry')),wor=interp(([,m,b])=>+(b==='worried'))
 const gap={father:20.5,driver:22.3,neighbor:19,child:21}[id],z=si*43
 if(co>-.45){
  c.save();
  // At the rear-quarter transition, the hair occludes the facial art.
  // This stops a shrinking eye or mouth from appearing printed on the hair.
  if(wrapEdge){c.scale(dir,1);c.clip(new D.Path2D('M-125 -125 H125 V125 H-125Z '+wrapEdge),'evenodd');c.scale(dir,1)}
  c.translate(z,id==='neighbor'?-6:id==='driver'?-8:id==='child'?-4:0)
  const vis=sat((co+.45)/.42)
  for(let i of [-1,1]){
   let far=i*si>0,v=vis*(far?sat((co-.02)/.52):1)
   if(v<.02)continue
   let x=i*gap*(far?Math.max(.44,co):.98-.65*side**3),y=3+i*(id==='father'?1.3:-.55)
   c.save();c.translate(x,y);c.scale(i*v*(far?1:1-.16*side),v)
   const [mode]=t>.5?B:A
   if(mode==='squeeze'||mode==='cross'){
    line('M14 -11 L-11 0 L14 11',k,4)
    if(mode==='cross')line('M-11 -11 L14 11 M-11 11 L14 -11',k,3)
   }else if(eye<.16){line(mode==='arc'?'M-12 3 Q0 -10 12 3':'M-13 0 Q1 2 12 -1',k,4)}
   else{
    if(ring>.03)dot(0,0,17*ring,16*ring,'#fffdfb',k,3.7*ring)
    dot(0,0,(8-ring*4)*(id==='neighbor'?.86:1.05),eye*((id==="neighbor"?9.0:10.5)-ring*7.5),k)
    if(ring<.95&&mode!=='dot'){
     c.save();c.translate(0,-eye*8.1);c.rotate(-ang*.45+wor*.08)
     line('M-14 1 Q-4 -1 14 0',k,4.8*(1-ring));c.restore()
    }
   }
   c.translate(0,-19-ring*5+ang*1-wor*2+(i===1?1:-1))
   c.rotate(ang*(-.69)+wor*.22+i*.05)
   path(id==='neighbor'?'M-17 2 Q-7 -8 12 -3 L16 2 Q-1 0 -17 4Z':'M-15 2 Q-9 -6 5 -5 Q15 -4 15 3 Q2 1 -14 4Z',k)
   if(interp(a=>a[3]||0)>.4)path('M5 9 Q7 26 1 48 Q7 55 11 48 L12 10Z','#82c6ecd9')
   c.restore()
  }
  if(id==='neighbor'){
   c.save();c.globalAlpha=.92;line('M-9 4 Q0 -1 9 4','#4A4541',1.9);dot(-24,5,20,20,null,'#4A4541',1.8);dot(24,5,20,20,null,'#4A4541',1.8);c.restore();
  }
  // Small role-specific facial hair, painted inside the existing approved face.
  // No changes to skull, jaw, eyes, brows, face dimensions, or head scale.
  if(id==='neighbor'){
   path('M-2 20 Q-9 12 -19 17 Q-23 20 -22 25 Q-13 27 -3 23 Q0 22 3 23 Q13 27 22 25 Q23 20 19 17 Q9 12 2 20Z','#A18870','#695342',1.65);
   line('M-18 21 Q-11 19 -5 21 M5 21 Q11 19 18 21','#D1C7BB',1.15);
  }
  if(id==='driver'){
   path('M-42 49 Q-33 51 -24 57 Q-12 63 0 63 Q12 63 24 57 Q33 51 42 49 L56 85 Q0 96 -56 85Z',ramp(-30,49,32,75,[[0,'#8C725C'],[.5,'#6B5140'],[1,'#46372E']]),'#554235',1.55);
   for(const x of [-30,-24,-18,-12,-6,0,6,12,18,24,30])line('M'+x+' '+(65-Math.abs(x)*.17)+' l1.5 7','#A38A72',.8);
  }
  let open=interp(([,m],s)=>s==='halfSpeak'?.41:({shout:1,grin:.57,teeth:.51,flat:.12,worry:.04,smile:.02,smirk:.03}[m]||.08))
  let smile=interp(([,m])=>['smile','smirk','grin'].includes(m)?1:m==='worry'?-.78:0)
  let teeth=interp(([,m])=>+(m==='teeth'||m==='grin'))
  let w=id==='neighbor'?10:id==='child'?30:id==='driver'?12:20
  let h=open*(id==='child'?25:id==='driver'?17:16)
  c.save();c.translate(si*4-(id==='child'?dir*side**4*10:0),id==='neighbor'?34:id==='driver'?38:id==='child'?43:36);c.scale((1-.4*side-(id==='child'?.16*side:0))*vis,vis)
  if(open<.11)line('M-12 0 Q0 '+(smile*13)+' 12 -1',k,3.6)
  else{
   let d=id==='child'&&open>.7?'M-29 -15 Q-29 -24 -13 -23 L17 -23 Q32 -22 28 -7 Q23 24 -2 23 Q-24 22 -29 -15Z':'M'+(-w)+' -2 C'+(-w+1)+' '+(-h*1.35)+' '+(w-2)+' '+(-h*1.3)+' '+w+' -1 C'+(w-1)+' '+(h*1.35)+' '+(-w+3)+' '+(h*1.45)+' '+(-w)+' -2Z'
   path(d,'#31131b','#130d14',2);clip(d)
   if(open>.45){dot(0,h*.93,w*.66,h*.48,'#c45969');path('M-32 -40 H32 V-14 Q0 -12 -32 -14Z','#fff7e8')}
   if(teeth>.4){path(d,'#fff9ea');line('M-33 0 Q0 3 33 0 M0 -14 V0 M-8 1 V16 M8 1 V16',k,1.4)}
  }
  c.restore();c.restore()
 }
 c.restore();
 if(id==='driver'&&co>-.38){
   c.save();c.translate(si*10,-4);
   path('M-82 -44 Q-79 -88 -37 -98 Q2 -109 40 -95 Q75 -84 81 -42 Q0 -54 -82 -44Z',ramp(-72,-99,72,-41,[[0,'#789AB1'],[.35,'#547A95'],[1,'#314B61']]),k,4);
   path('M-82 -44 Q0 -55 81 -42 L84 -33 Q0 -43 -84 -33Z','#344F67',k,3.4);
   for(let x=-55;x<=60;x+=19)line('M'+x+' -50 Q'+(x*.85)+' -76 '+(x*.62)+' -90','#1F354754',1.7);
   line('M-67 -71 Q-47 -91 -17 -96','#AAC0CD',2);c.restore();
 }
 c.restore()
}
module.exports={head,cloth}
