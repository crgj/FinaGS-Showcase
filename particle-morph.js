// Display particles sampled from actual rendered frames, not trained Gaussians.
// Model buffers/files remain immutable. Random correspondence is deterministic.
export function portraitParticles(source){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=150;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,150,150);
  const rgba=ctx.getImageData(0,0,150,150).data,points=[];
  for(let y=0;y<150;y+=2)for(let x=0;x<150;x+=2){
    const i=(y*150+x)*4;if(rgba[i+3]<80)continue;
    const alpha=rgba[i+3]/255;
    const next=(y*150+Math.min(x+2,149))*4;
    const contrast=(Math.abs(rgba[i]-rgba[next])+Math.abs(rgba[i+1]-rgba[next+1])+Math.abs(rgba[i+2]-rgba[next+2]))/3;
    const size=1.35+1.65*alpha*(1-Math.min(1,contrast/80));
    const jitter=(n)=>{const value=Math.sin(n)*43758.5453;return(value-Math.floor(value)-.5)*1.6;};
    const px=(x+jitter(x*12.9898+y*78.233))/150,py=(y+jitter(x*39.346+y*11.135))/150;
    points.push({x:px,y:py,tx:px,ty:py,r:rgba[i],g:rgba[i+1],b:rgba[i+2],alpha,size,seed:Math.random()*6.28,color:`rgb(${rgba[i]} ${rgba[i+1]} ${rgba[i+2]})`});
  }
  return points;
}
function randomGenerator(seed){
  let value=seed|0;return()=>{value+=0x6D2B79F5;let n=value;n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296;};
}
export function correspondParticles(source,target,seed=1){
  const random=randomGenerator(seed),indices=target.map((_,i)=>i);
  for(let i=indices.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]];}
  const count=Math.max(source.length,target.length),particles=[];
  for(let i=0;i<count;i++){
    const from=source[i],to=target[indices[i]],origin=from||{...to,x:random()*1.4-.2,y:random()*1.4-.2,alpha:0,size:.4};
    const destination=to||{...from,x:random()*1.4-.2,y:random()*1.4-.2,alpha:0,size:.4};
    particles.push({...origin,tx:destination.x,ty:destination.y,tr:destination.r,tg:destination.g,tb:destination.b,
      targetAlpha:destination.alpha,targetSize:destination.size,delay:random()*.14,kind:from&&to?'matched':from?'outgoing':'incoming'});
  }
  return particles;
}
export function paintMorphParticles(ctx,points,{w,h,now,finishing,reduced}){
  const elapsed=finishing?Math.max(0,(now-finishing)/1000):0;
  const crossFade=finishing?Math.max(0,1-Math.max(0,elapsed-.65)/.55):1;
  for(const p of points){
    let t=finishing?(reduced?1:Math.min(1,Math.max(0,(elapsed-(p.delay||0))/(1-(p.delay||0))))):0;
    t=t*t*(3-2*t);
    const alpha=(p.alpha??1)+((p.targetAlpha??p.alpha??1)-(p.alpha??1))*t;
    if(alpha*crossFade<.002)continue;
    const x=(p.x+(p.tx-p.x)*t)*w,y=(p.y+(p.ty-p.y)*t)*h;
    const size=((p.size??1.7)+((p.targetSize??p.size??1.7)-(p.size??1.7))*t)*Math.max(.6,Math.min(2,w/650));
    const r=Math.round(p.r+((p.tr??p.r)-p.r)*t),g=Math.round(p.g+((p.tg??p.g)-p.g)*t),b=Math.round(p.b+((p.tb??p.b)-p.b)*t);
    ctx.fillStyle=`rgb(${r} ${g} ${b})`;
    ctx.globalAlpha=alpha*crossFade*.22;ctx.beginPath();ctx.arc(x,y,size*2,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=alpha*crossFade*.85;ctx.beginPath();ctx.arc(x,y,size*.8,0,Math.PI*2);ctx.fill();
  }
}
