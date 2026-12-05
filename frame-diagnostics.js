// Read-only framebuffer diagnosis: no scene, splat or training data changes.
export async function diagnoseFrames(app,canvas,orbit){
  const probe=document.createElement("canvas");probe.width=96;probe.height=64;
  const ctx=probe.getContext("2d",{willReadFrequently:true}),samples=[];
  const start=performance.now();let tick=0,lastPresentation=start,maxPresentationGapMs=0,presentedFrames=0;
  const sample=()=>{
    const now=performance.now();maxPresentationGapMs=Math.max(maxPresentationGapMs,now-lastPresentation);lastPresentation=now;presentedFrames++;
    const time=performance.now()-start;
    if(time<900||++tick%3)return;
    ctx.clearRect(0,0,96,64);ctx.drawImage(canvas,0,0,96,64);
    const rgba=ctx.getImageData(0,0,96,64).data;let alpha=0,light=0;
    for(let i=0;i<rgba.length;i+=4){const a=rgba[i+3]/255;alpha+=a;light+=(rgba[i]*.2126+rgba[i+1]*.7152+rgba[i+2]*.0722)*a;}
    samples.push({ms:Math.round(time),phase:time<3500?"static":"orbit",alpha:alpha/(96*64),luma:alpha?light/alpha:0,opacity:getComputedStyle(canvas).opacity});
  };
  app.on("postrender",sample);
  try{await new Promise(resolve=>{
    const move=()=>{const t=performance.now()-start;orbit(t<3500?0:Math.sin((t-3500)/650)*.65);
      if(t<8500)requestAnimationFrame(move);else resolve();};requestAnimationFrame(move);
  });}finally{app.off("postrender",sample);maxPresentationGapMs=Math.max(maxPresentationGapMs,performance.now()-lastPresentation);}
  const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)]||0;
  const mid=median(samples.map(s=>s.alpha));
  const blanks=samples.filter(s=>s.alpha<Math.max(.002,mid*.3));
  const staticSamples=samples.filter(s=>s.phase==="static");
  const staticLuma=median(staticSamples.map(s=>s.luma));
  const dark=staticSamples.filter(s=>s.luma<staticLuma*.65);
  return {samples,frames:samples.length,presentedFrames,maxPresentationGapMs,noVisibleOutput:!samples.some(s=>s.alpha>=.002),blanks:blanks.length,staticDark:dark.length,medianAlpha:mid,staticLuma};
}
