import { compiledMotifs as personMotifs } from "./samples.js?v=8d42fd3fa3af7d4d";
function compile(drawing){
  const samples=drawing.samples;
  if(!samples)throw Error("Rebuild showcase to sample new background paths");
  return {...drawing,shape:new Path2D(drawing.path),samples,hover:0};
}
export function createMotifPainter(ctx){
  let current=[],previous=[],started=0;
  const cache=new Map();
  function theme(id){
    if(!cache.has(id))cache.set(id,(personMotifs[id]||[]).map(compile));
    return cache.get(id).map(item=>({...item,hover:0}));
  }
  function drawSet(items,alpha,time,pointer,width,height,reduced,color){
    if(alpha<=0)return;
    for(const item of items){
      const [px,py,fraction,angle]=item.placement;
      const size=Math.max(100,Math.min(1100,width*fraction)),k=size/100,stretch=item.stretch||1;
      const x=width*px,y=height*py,dx=pointer.x-x,dy=pointer.y-y;
      const c=Math.cos(angle),s=Math.sin(angle),hx=(dx*c+dy*s)/k+50,hy=(-dx*s+dy*c)/k/stretch+50;
      let distance=Infinity;
      if(Math.abs(hx-50)<75&&Math.abs(hy-50)<75)
        for(const [sx,sy]of item.samples)distance=Math.min(distance,Math.hypot((hx-sx)*k,(hy-sy)*k*stretch));
      const proximity=Math.max(0,1-distance/115);
      item.hover=reduced?proximity:item.hover+(proximity-item.hover)*.12;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k*stretch);ctx.translate(-50,-50);
      ctx.globalAlpha=alpha*(item.opacity??1);ctx.lineCap="round";ctx.lineJoin="round";
      const ink=ctx.createLinearGradient(8,5,84,95);
      ink.addColorStop(0,`rgba(${color},.035)`);ink.addColorStop(.35,`rgba(${color},.15)`);
      ink.addColorStop(.72,`rgba(${color},.11)`);ink.addColorStop(1,`rgba(${color},.025)`);
      ctx.strokeStyle=ink;ctx.lineWidth=.8/k;ctx.stroke(item.shape);
      if(item.hover>.01){
        const light=ctx.createRadialGradient(hx,hy,0,hx,hy,Math.min(100,125/k));
        light.addColorStop(0,`rgba(${color},${.85*item.hover})`);light.addColorStop(.4,`rgba(${color},${.4*item.hover})`);light.addColorStop(1,`rgba(${color},0)`);
        ctx.strokeStyle=light;ctx.lineWidth=1.2/k;ctx.shadowColor=`rgba(${color},.6)`;ctx.shadowBlur=12;ctx.stroke(item.shape);
        if(!reduced){
          ctx.setLineDash([14/k,95/k]);ctx.lineDashOffset=-time*.035/k;ctx.lineWidth=1.9/k;ctx.stroke(item.shape);
          ctx.setLineDash([.7/k,30/k]);ctx.lineDashOffset=time*.016/k;ctx.lineWidth=2.7/k;ctx.stroke(item.shape);
        }
      }
      ctx.restore();
    }
  }
  return {
    setScene(scene){previous=current;current=theme(scene.personId);started=performance.now();},
    draw(time,pointer,width,height,reduced,color){
      const t=reduced?1:Math.min(1,(time-started)/850),eased=t*t*(3-2*t);
      drawSet(previous,1-eased,time,pointer,width,height,reduced,color);
      drawSet(current,eased,time,pointer,width,height,reduced,color);
      if(t===1)previous=[];
    },
  };
}
