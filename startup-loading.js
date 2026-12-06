import {createStartupHalo} from './startup-halo-field.js?v=c76f914156800d38';
const copy={
  zh:{catalog:'正在读取相册',read:'正在读取三维人物',prepare:'正在准备三维场景',ready:'即将进入相册',failed:'加载未完成，请重试',retry:'重新加载',hint:'移动鼠标，让微光在指尖晕开'},
  en:{catalog:'Loading collection',read:'Loading 3D portrait',prepare:'Preparing the 3D scene',ready:'Opening the collection',failed:'Loading failed. Please try again.',retry:'Reload',hint:'Move the cursor to stir the light'},
  ja:{catalog:'コレクションを読み込み中',read:'3D肖像を読み込み中',prepare:'3Dシーンを準備中',ready:'コレクションを開きます',failed:'読み込みを完了できませんでした',retry:'再読み込み',hint:'カーソルを動かして、光の広がりを'},
  ko:{catalog:'컬렉션 불러오는 중',read:'3D 초상 불러오는 중',prepare:'3D 장면 준비 중',ready:'컬렉션 여는 중',failed:'불러오지 못했습니다. 다시 시도해 주세요.',retry:'새로 고침',hint:'커서를 움직여 빛을 피워 보세요'}
};
const layer=document.getElementById('startup-loading');
const label=layer.querySelector('.startup-label'),detail=layer.querySelector('.startup-detail'),bar=layer.querySelector('.startup-progress'),retry=layer.querySelector('button');
let language='zh',phase='catalog',progress=null,finished=false,completion;
try{language=new URLSearchParams(location.search).get('lang')||localStorage.getItem('finags-gallery-language')||'zh';}catch{}
let canvas=layer.querySelector('canvas'),worker,field,raf,pointer,lastPointer=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dimensions=()=>({w:innerWidth,h:innerHeight,ratio:Math.min(devicePixelRatio,1,1100/innerWidth),reduced:reduced.matches});
function fallback(){
  if(worker){worker.terminate();worker=null;const next=document.createElement('canvas');next.setAttribute('aria-hidden','true');canvas.replaceWith(next);canvas=next;}
  field=createStartupHalo(canvas.getContext('2d'));tick();
}
function tick(time=performance.now()){
  if(finished||document.hidden)return;
  field.frame(time,{...dimensions(),pointer:pointer?{...pointer,age:time-lastPointer}:null});
  if(!reduced.matches)raf=requestAnimationFrame(tick);
}
try{
  if(!canvas.transferControlToOffscreen||typeof Worker==='undefined')fallback();
  else{
    worker=new Worker(new URL('./startup-halo.worker.js?v=c76f914156800d38',import.meta.url),{type:'module'});
    const offscreen=canvas.transferControlToOffscreen();worker.postMessage({type:'init',canvas:offscreen,state:dimensions()},[offscreen]);worker.onerror=fallback;
  }
}catch{fallback();}
function move(event){
  if(reduced.matches)return;
  pointer={x:event.clientX,y:event.clientY};lastPointer=performance.now();worker?.postMessage({type:'pointer',pointer});
}
function resize(){worker?.postMessage({type:'state',state:dimensions()});if(field&&reduced.matches)tick();}
function visibility(){worker?.postMessage({type:'visibility',visible:!document.hidden});cancelAnimationFrame(raf);if(field&&!document.hidden)tick();}
function motion(){cancelAnimationFrame(raf);resize();if(field&&!reduced.matches)tick();}
addEventListener('pointermove',move,{passive:true});addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',motion);
retry.onclick=()=>location.reload();
function text(){
  const words=copy[language]||copy.zh;label.textContent=words[phase];retry.textContent=words.retry;
  layer.querySelector('.startup-hint').textContent=words.hint;
  bar.setAttribute('aria-label',words[phase]);
  const fraction=progress?.total>0?Math.min(1,progress.received/progress.total):null;
  const determinate=phase==='read'&&fraction!==null;
  bar.classList.toggle('is-determinate',determinate);
  bar.style.setProperty('--startup-progress',`${determinate?fraction*100:35}%`);
  if(determinate)bar.setAttribute('aria-valuenow',String(Math.floor(fraction*100)));else bar.removeAttribute('aria-valuenow');
  detail.textContent=phase==='read'&&progress?`${(progress.received/1048576).toFixed(1)} MB${determinate?` · ${Math.floor(fraction*100)}%`:''}`:'';
}
text();
export const startup={
  active:()=>!finished,
  language(value){language=value;text();},
  progress(value){if(finished)return;progress=value;phase=value.phase==='read'?'read':'prepare';text();},
  error(){if(finished)return;phase='failed';retry.hidden=false;bar.hidden=true;text();},
  ready(){
    if(completion)return completion;if(finished)return Promise.resolve();
    finished=true;phase='ready';text();document.body.dataset.startup='ready';document.body.removeAttribute('aria-busy');
    for(const element of document.querySelectorAll('body > header,body > main'))element.inert=false;
    layer.classList.add('is-complete');
    completion=new Promise(resolve=>setTimeout(()=>{
      layer.hidden=true;cancelAnimationFrame(raf);worker?.postMessage({type:'stop'});worker?.terminate();
      removeEventListener('pointermove',move);removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',motion);resolve();
    },reduced.matches?0:550));return completion;
  }
};
