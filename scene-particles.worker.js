import { paintParticles, particleSprite } from "./scene-particle-field.js?v=8eba900599215921";
let ctx, sprite, points=[], state={}, running=false, timer, last=0, sequence=0;
function draw() {
  if(!running)return;
  const now=performance.now();
  paintParticles(ctx,sprite,points,{...state,now,dt:now-(last||now)}); last=now;
  timer=setTimeout(draw,16);
}
self.onmessage=({data})=>{
  if(data.type==="init") {
    ctx=data.canvas.getContext("2d");sprite=particleSprite(new OffscreenCanvas(24,24));
  } else if(data.type==="start") {
    clearTimeout(timer);sequence=data.sequence;points=data.points;state=data.state;
    running=true;last=0;draw();self.postMessage({type:"painted",sequence});
  } else if(data.sequence===sequence) {
    if(data.type==="state")Object.assign(state,data.state);
    if(data.type==="finish") {
      points=data.points;state.finishing=performance.now();
    }
    if(data.type==="stop"){running=false;points=[];clearTimeout(timer);}
    if(data.type==="visibility") {
      running=data.visible;clearTimeout(timer);last=0;if(running)draw();
    }
  }
};
