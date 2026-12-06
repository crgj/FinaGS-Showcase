import { t } from "./i18n.js?v=c76f914156800d38";
import { paintParticles, particleSprite } from "./scene-particle-field.js?v=c76f914156800d38";
import {portraitParticles,correspondParticles} from './particle-morph.js?v=c76f914156800d38';
// Decorative particles sample real rendered previews; never alter model data.
export function createSceneLoading(viewer, liveCanvas) {
  const layer = document.createElement("div");
  layer.className = "scene-loading"; layer.hidden = true;
  layer.innerHTML = '<canvas aria-hidden="true"></canvas><div class="scene-loading-caption" role="status"><span class="scene-loading-label"></span><span class="scene-loading-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></span><span class="scene-loading-detail"></span></div>';
  viewer.append(layer);
  let canvas = layer.querySelector("canvas"), ctx, worker;
  let transferred=false;
  function mainThreadFallback(){
    worker?.terminate();worker=null;
    if(transferred){const replacement=document.createElement("canvas");replacement.setAttribute("aria-hidden","true");canvas.replaceWith(replacement);canvas=replacement;transferred=false;}
    ctx=canvas.getContext("2d");layer.dataset.engine="main";
  }
  try {if(canvas.transferControlToOffscreen && typeof Worker!=="undefined") {
    worker=new Worker(new URL("./scene-particles.worker.js?v=c76f914156800d38",import.meta.url),{type:"module"});
    const offscreen=canvas.transferControlToOffscreen();transferred=true;
    worker.postMessage({type:"init",canvas:offscreen},[offscreen]);
    worker.onerror=mainThreadFallback;
  } else mainThreadFallback();} catch {mainThreadFallback();}
  const label = layer.querySelector(".scene-loading-label"), detail = layer.querySelector(".scene-loading-detail");
  const track = layer.querySelector(".scene-loading-track"), bar = track.firstElementChild;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sprite = particleSprite(document.createElement("canvas"));
  let sequence = 0, frame = 0, points = [], fraction = 0, phase = "read", bytes = 0;
  let finishing = 0, lastTime = 0, finishResolve;
  let morph=false,morphSeed=1;
  let started=0,maxGap=0;
  const dimensions=()=>({w:Math.max(1,viewer.clientWidth),h:Math.max(1,viewer.clientHeight),ratio:Math.min(devicePixelRatio,1.5)});
  if(worker)worker.onmessage=({data})=>{
    if(data.sequence===sequence&&data.type==="painted")layer.dataset.particlePaintMs=(performance.now()-started).toFixed(1);
  };
  document.addEventListener("visibilitychange",()=>worker?.postMessage({type:"visibility",sequence,visible:!document.hidden&&!layer.hidden}));
  function wording() {
    label.textContent = t(phase === "read" ? "loadingRead" : phase === "form" ? "loadingForm" : "loadingPrepare");
    track.setAttribute("aria-label", label.textContent);
    detail.textContent = phase === "read"
      ? `${(bytes / 1048576).toFixed(1)} MB${fraction > 0 ? ` · ${Math.floor(fraction * 100)}%` : ""}` : t("loadingWait");
  }
  function sample(source) {
    const surface = document.createElement("canvas"); surface.width = 150; surface.height = 150;
    const c = surface.getContext("2d", { willReadFrequently: true });
    c.drawImage(source, 0, 0, 150, 150);
    const rgba = c.getImageData(0, 0, 150, 150).data, next = [];
    for (let y = 0; y < 150; y += 2) for (let x = 0; x < 150; x += 2) {
      const i = (y * 150 + x) * 4;
      if (rgba[i + 3] < 80) continue;
      const tx = x / 150;
      const ty = y / 150;
      const old = points[next.length];
      next.push({ tx, ty, x: old?.x ?? .5 + (Math.random() - .5) * 1.5,
        y: old?.y ?? Math.random(), seed: Math.random() * 6.28,
        color: `rgb(${rgba[i]} ${rgba[i+1]} ${rgba[i+2]})` });
    }
    points = next;
  }
  function draw(now) {
    if (layer.hidden) return;
    const dt=now-(lastTime||now);lastTime=now;
    if(!document.hidden)maxGap=Math.max(maxGap,dt);
    layer.dataset.mainFrameGapMs=maxGap.toFixed(1);
    const state={...dimensions(),now,dt,finishing,fraction,reduced:reduced.matches,morph};
    if(worker)worker.postMessage({type:"state",sequence,state:{...dimensions(),fraction,reduced:reduced.matches}});
    else if(!document.hidden)paintParticles(ctx,sprite,points,state);
    if (finishing && (reduced.matches || now - finishing >= (morph?1200:950))) { stop(); return; }
    frame = requestAnimationFrame(draw);
  }
  function stop() {
    worker?.postMessage({type:"stop",sequence});
    sequence++; cancelAnimationFrame(frame); layer.hidden = true; viewer.removeAttribute("aria-busy");
    viewer.querySelectorAll(".viewer-bottom button").forEach(button=>button.disabled=false);
    liveCanvas.style.opacity = ""; finishResolve?.(); finishResolve = null; finishing = 0;
    points=[];
  }
  return {
    start(scene,options={}) {
      const source=options.morph?portraitParticles(liveCanvas):null;
      stop(); const token = sequence;
      morph=!!source?.length;morphSeed=parseInt(scene.assetSha256?.slice(0,8)||'1',16);
      for (const animation of liveCanvas.getAnimations()) animation.cancel();
      liveCanvas.style.opacity = "0";
      layer.hidden = false; viewer.setAttribute("aria-busy", "true");
      viewer.querySelectorAll(".viewer-bottom button").forEach(button=>button.disabled=true);
      points = source?.length?source:Array.from({length:1600},()=>{
        const x=Math.random(),y=Math.random();
        return {x,y,tx:x,ty:y,seed:Math.random()*6.28,color:"#e7cbb5"};
      }); fraction = 0; bytes = 0; phase = "read"; lastTime = 0;
      started=performance.now();maxGap=0;
      layer.dataset.particlePaintMs="";layer.dataset.engine=worker?"worker":"main";
      worker?.postMessage({type:"start",sequence,points,state:{...dimensions(),finishing:0,fraction:0,reduced:reduced.matches,morph}});
      layer.dataset.transition=morph?'appearance-morph':'gather';
      layer.dataset.phase = phase; bar.style.width = "0"; track.removeAttribute("aria-valuenow"); wording();
      draw(performance.now());
      return token;
    },
    progress(token, value) {
      if (sequence !== token) return;
      phase = value.phase; bytes = value.received;
      fraction = value.total > 0 ? Math.min(1, bytes / value.total) : 0;
      layer.dataset.phase = phase; bar.style.width = `${fraction * 100}%`;
      if (phase === "read" && value.total > 0) track.setAttribute("aria-valuenow", String(Math.floor(fraction * 100)));
      else track.removeAttribute("aria-valuenow");
      wording();
    },
    async finish(token) {
      if (sequence !== token) return;
      phase = "form"; wording();
      if(morph){
        points=correspondParticles(points,portraitParticles(liveCanvas),morphSeed);
        for(const kind of ['matched','outgoing','incoming'])layer.dataset[kind]=String(points.filter(p=>p.kind===kind).length);
      } else sample(liveCanvas);
      finishing = performance.now();
      worker?.postMessage({type:"finish",sequence,points});
      liveCanvas.style.opacity = "1";
      if (!reduced.matches) liveCanvas.animate([{ opacity: 0 }, { opacity: 1 }], { delay: morph?650:400, duration: 550, fill:"backwards", easing: "ease-in-out" });
      return new Promise(resolve => { finishResolve = resolve; });
    },
    stop, wording,
  };
}
