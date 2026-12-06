import {paintMorphParticles} from './particle-morph.js?v=8d42fd3fa3af7d4d';
export function particleSprite(surface) {
  surface.width = surface.height = 24;
  const ctx = surface.getContext("2d");
  const gradient = ctx.createRadialGradient(12,12,0,12,12,12);
  gradient.addColorStop(0,"#f5e4cc"); gradient.addColorStop(.22,"#e7cbb5b0"); gradient.addColorStop(1,"#e7cbb500");
  ctx.fillStyle=gradient; ctx.fillRect(0,0,24,24);
  return surface;
}
export function paintParticles(ctx, sprite, points, state) {
  const {w,h,ratio,now,dt,finishing,fraction,reduced} = state;
  const canvas=ctx.canvas;
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)) {
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  if(state.morph){paintMorphParticles(ctx,points,state);return;}
  const gather=reduced?1:1-Math.exp(-Math.min(dt,50)/(finishing?95:420));
  const spread=finishing?0:.07*(1-fraction*.8);
  for(const p of points) {
    p.x+=(p.tx-p.x)*gather;p.y+=(p.ty-p.y)*gather;
    const drift=reduced?0:Math.sin(now/1100+p.seed)*spread;
    ctx.globalAlpha=finishing?Math.max(0,1-Math.max(0,now-finishing-400)/500):reduced?.5:.3+.25*Math.sin(now/1700+p.seed)**2;
    if(!finishing) {
      const size=3+(1+Math.sin(p.seed))*3;
      ctx.drawImage(sprite,(p.x+drift)*w-size/2,(p.y+drift*.7)*h-size/2,size,size);
    } else {
      ctx.fillStyle=p.color;ctx.beginPath();
      ctx.arc((p.x+drift)*w,(p.y+drift*.35)*h,reduced?1:1.25,0,Math.PI*2);ctx.fill();
    }
  }
}
