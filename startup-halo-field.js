// Original soft-light cursor field, independently implemented with Canvas 2D.
export function createStartupHalo(ctx) {
  let width=1,height=1,last=0,trail=[],lastEmission=0;
  const dust=Array.from({length:230},()=>({x:Math.random(),y:Math.random(),seed:Math.random()*6.28,size:.5+Math.random()*1.3}));
  const colors=[[153,112,236],[101,186,208],[226,169,145]];
  function bloom(x,y,radius,alpha,color) {
    const [r,g,b]=color,gradient=ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,`rgba(${r},${g},${b},${alpha})`);
    gradient.addColorStop(.35,`rgba(${r},${g},${b},${alpha*.55})`);gradient.addColorStop(1,`rgba(${r},${g},${b},0)`);
    ctx.fillStyle=gradient;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  return {
    frame(time,{w,h,ratio,reduced,pointer}) {
      if(width!==w||height!==h||ctx.canvas.width!==Math.round(w*ratio)) {
        width=w;height=h;ctx.canvas.width=Math.round(w*ratio);ctx.canvas.height=Math.round(h*ratio);
      }
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
      const dt=Math.min(50,time-(last||time))/1000;last=time;
      const moving=!reduced&&pointer&&pointer.age<1300;
      const x=moving?pointer.x:w*(.5+Math.sin(time/3100)*.23),y=moving?pointer.y:h*(.49+Math.cos(time/3900)*.18);
      if(!reduced&&time-lastEmission>28) {
        trail.push({x,y,born:time,seed:Math.random()*6.28,color:colors[Math.floor(time/420)%3]});lastEmission=time;
      }
      trail=trail.filter(p=>time-p.born<1800);
      ctx.globalCompositeOperation='screen';
      bloom(w*.42,h*.45,Math.min(w,h)*.55,.12,colors[0]);
      bloom(w*.65,h*.58,Math.min(w,h)*.48,.09,colors[1]);
      if(!reduced)for(const p of trail) {
        const age=(time-p.born)/1800,drift=age*30;
        bloom(p.x+Math.cos(p.seed)*drift,p.y-Math.sin(p.seed)*drift,35+age*95,(1-age)**2*.16,p.color);
      }
      ctx.globalCompositeOperation='source-over';
      for(const p of dust) {
        let px=p.x*w,py=p.y*h;
        if(!reduced){p.x=(p.x+Math.sin(time/4000+p.seed)*dt*.003+1)%1;p.y=(p.y-dt*.004+1)%1;}
        const dx=px-x,dy=py-y,d=Math.hypot(dx,dy),influence=moving?Math.max(0,1-d/190):0;
        px+=dy/(d||1)*influence*26;py-=dx/(d||1)*influence*26;
        ctx.fillStyle=`rgba(220,210,236,${.18+influence*.5})`;
        ctx.beginPath();ctx.arc(px,py,p.size+influence*.7,0,Math.PI*2);ctx.fill();
      }
    }
  };
}
