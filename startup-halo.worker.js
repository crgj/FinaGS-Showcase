import {createStartupHalo} from './startup-halo-field.js?v=8eba900599215921';
let field,state,clock=0,timer,running=false;
function frame(){
  if(!running)return;
  const now=performance.now();
  field.frame(now,{...state,pointer:state.pointer?{...state.pointer,age:now-clock}:null});
  if(!state.reduced)timer=setTimeout(frame,32);
}
self.onmessage=({data})=>{
  if(data.type==='init'){field=createStartupHalo(data.canvas.getContext('2d'));state=data.state;running=true;frame();}
  if(data.type==='state'){Object.assign(state,data.state);clearTimeout(timer);if(running)frame();}
  if(data.type==='pointer'){state.pointer=data.pointer;clock=performance.now();}
  if(data.type==='visibility'){clearTimeout(timer);running=data.visible;if(running)frame();}
  if(data.type==='stop'){running=false;clearTimeout(timer);self.close();}
};
