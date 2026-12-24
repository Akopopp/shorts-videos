import chrome from '@sparticuz/chromium';
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import os from 'node:os';
import {syncBuiltinESMExports} from 'node:module';
const old=os.networkInterfaces;os.networkInterfaces=()=>{try{return old()}catch{return {lo:[{address:'127.0.0.1',netmask:'255.0.0.0',family:'IPv4',mac:'00:00:00:00:00:00',internal:true,cidr:'127.0.0.1/8'}]}}};syncBuiltinESMExports();
const {selectComposition,renderMedia,renderStill}=await import('@remotion/renderer');
const root=path.resolve(import.meta.dirname,'..'),start=Number(process.argv[2]||0),end=Number(process.argv[3]||1461),step=Number(process.env.WINTER_CHUNK||90),out=path.join(root,'out/winterNative2K');
fs.mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(root,'src/winter-entry.tsx')});
const browserExecutable=await chrome.executablePath(),chromiumOptions={gl:'swangle',disableWebSecurity:true};
const composition=await selectComposition({serveUrl,id:'Winter2K',browserExecutable,chromiumOptions,timeoutInMilliseconds:180000});
console.log('Native 2K',composition.width,composition.height,'fps',composition.fps,'total',composition.durationInFrames);
const begin=Date.now();let done=0;
for(let a=start;a<=end;){
 const b=Math.min(end,a+(a===0?29:step-1)),name='part_'+String(a).padStart(4,'0')+'_'+String(b).padStart(4,'0')+'.mp4',outputLocation=path.join(out,name);
 if(fs.existsSync(outputLocation)){console.log('SKIP already present',name);done+=b-a+1;a=b+1;continue}
 const tmp=outputLocation.replace('.mp4','.partial.mp4');let last=-1;
 console.log('CHUNK',a,b);
 await renderMedia({serveUrl,composition,codec:'h264',outputLocation:tmp,frameRange:[a,b],browserExecutable,chromiumOptions,timeoutInMilliseconds:180000,concurrency:Number(process.env.WINTER_CONCURRENCY||3),muted:true,crf:17,onProgress:({renderedFrames,encodedFrames})=>{let n=renderedFrames;if(n!==last&&(n%5===0||n===b-a+1)){last=n;console.log('FRAMES',done+n,'/',end-start+1,'chunk',a,b,'encoded',encodedFrames,'elapsed',((Date.now()-begin)/1000).toFixed(1))}}});
 fs.renameSync(tmp,outputLocation); done+=b-a+1;console.log('SEALED',name,'TOTAL',done,'elapsed',((Date.now()-begin)/1000).toFixed(1));a=b+1;
}
console.log('RENDER_COMPLETE',done);
