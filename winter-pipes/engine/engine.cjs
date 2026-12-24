const {createCanvas,Path2D}=require('@napi-rs/canvas');const tau=2*Math.PI;
function gradient(c,x,y,x2,y2,colors){let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function ellipse(c,x,y,rx,ry,fill,stroke=null,lw=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function stroke(c,points,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.stroke()}
function shape(c,d,fill,outline=null,w=1){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke(p)}}
function leaf(c,x,y,len,w,a,color,detail=true){
 c.save();c.translate(x,y);c.rotate(a);let base=color;
 if(Array.isArray(color)){let C=color,lo=C.map(v=>Math.max(0,Math.round(v*.82))),hi=C.map(v=>Math.min(255,Math.round(v*1.12+3)));base=c.createLinearGradient(-len*.19,-w*.55,len*.17,w*.62);base.addColorStop(0,`rgb(${hi.join(',')})`);base.addColorStop(.49,`rgb(${C.join(',')})`);base.addColorStop(1,`rgb(${lo.join(',')})`)}
 const outline=detail?'#173b2acb':null;
 shape(c,`M${-len/2} 0 C${-len*.39} ${-w*.72} ${len*.22} ${-w*.80} ${len/2} 0 C${len*.30} ${w*.73} ${-len*.31} ${w*.62} ${-len/2} 0Z`,base,outline,detail?1.65:0);
 if(detail){shape(c,`M${-len*.44} 0 Q${-len*.12} ${-w*.58} ${len*.42} 0 Q0 ${-w*.25} ${-len*.44} 0Z`,'#d4eab636');stroke(c,[[-len*.42,0],[len*.39,0]],'#b8d58a70',.95);for(let k=-1;k<=1;k++){stroke(c,[[len*k*.18,0],[len*(k*.18+.15),-w*.27]],'#bfd28b26',.6);stroke(c,[[len*k*.18,0],[len*(k*.18+.15),w*.27]],'#172d274c',.65)}}
 c.restore()
}

function renderPose(){throw new Error('Explicit winter pose required')}
module.exports={createCanvas,Path2D,gradient,ellipse,stroke,shape,leaf,renderPose};
