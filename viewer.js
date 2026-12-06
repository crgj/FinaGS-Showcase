import * as pc from "./vendor/playcanvas.mjs?v=8d42fd3fa3af7d4d";
import { synchronizeSort } from "./synchronized-sort.js?v=8d42fd3fa3af7d4d";
import { configureSplatSampling } from "./splat-material.js?v=8d42fd3fa3af7d4d";
import { readScene } from "./scene-source.js?v=8d42fd3fa3af7d4d";
import { viewerSession } from "./viewer-session.js?v=8d42fd3fa3af7d4d";
import { createRotationPause } from "./rotation-pause.js?v=8d42fd3fa3af7d4d";
import { createPortraitOrbit } from "./portrait-orbit.js?v=8d42fd3fa3af7d4d";
let loadSequence = 0;
export async function createViewer(canvas, url, signal, view) {
  const rotationPause=createRotationPause();
  const portraitOrbit=createPortraitOrbit();
  let rotationState;
  const contents = await readScene(url, signal, view?.onProgress, view?.assetBytes);
  view?.onStage?.("downloaded");
  const requested = new URLSearchParams(location.search).get("renderer");
  const { app, device } = await viewerSession(canvas, !!view?.cover, requested);
  view?.onStage?.("device");
  if (signal.aborted) { if(view?.cover)app.destroy(); throw new Error("加载已取消"); }
  let destroyed = false;
  let camera, entity, asset;
  const cleanup = [];
  let observer;
  let synchronized;
  let resizeView = () => {};
  const dispose = () => {
    if (destroyed) return;
    destroyed = true;
    observer?.disconnect();
    synchronized?.destroy();
    for(const off of cleanup)off();
    entity?.destroy(); camera?.destroy();
    if(asset){asset.unload();app.assets.remove(asset);}
    if(view?.cover)app.destroy();
    else {app.autoRender=false;app.renderNextFrame=false;}
  };
  try {
    app.setCanvasFillMode(pc.FILLMODE_NONE);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);
    app.graphicsDevice.maxPixelRatio = view?.cover ? 1 : Math.min(devicePixelRatio, 2);
    const fov = Number.isFinite(view?.fov)
      ? Math.max(8, Math.min(90, view.fov))
      : 50;
    camera = new pc.Entity("camera");
    camera.addComponent("camera", {
      clearColor: new pc.Color(0, 0, 0, 0),
      fov,
    });
    app.root.addChild(camera);
    const container = canvas.parentElement;
    observer = new ResizeObserver(() => {
      if (!destroyed) {
        app.resizeCanvas(container.clientWidth, container.clientHeight);
        resizeView();
        if(synchronized)synchronized.refresh();else app.renderNextFrame=true;
      }
    });
    observer.observe(container);
    // A cancelled decode must not absorb a later request for the same model.
    // Byte caching remains content-keyed; only the engine request is unique.
    const instanceUrl = `${url}${url.includes("?")?"&":"?"}instance=${++loadSequence}`;
    asset = new pc.Asset("scene", "gsplat", { url: instanceUrl, contents });
    app.assets.add(asset);
    const loaded = new Promise((resolve, reject) => {
      asset.once("load", () => {
        if(destroyed){asset.unload();return;}
        resolve();
      });
      asset.once("error", (error) => reject(new Error(String(error))));
      const aborted = () => {
          dispose();
          reject(new Error("加载已取消"));
      };
      signal.addEventListener("abort", aborted, {once:true});
      cleanup.push(()=>signal.removeEventListener("abort",aborted));
    });
    app.assets.load(asset);
    await loaded;
    view?.onStage?.("decoded");
    signal.throwIfAborted();
    if(!asset.resource)throw Error("Scene decoder returned no resource");
    entity = new pc.Entity("splat");
    const unified=view?.comparisonPipeline==="unified"||(!view?.cover&&(requested==="webgpu"||requested==="unified"));
    app.autoRender = unified;
    entity.addComponent("gsplat", { asset, unified });
    app.root.addChild(entity);
    if(!unified)configureSplatSampling(entity.gsplat.instance.material,asset.resource,app.scene.gsplat.antiAliasFilterSize);
    view?.onStage?.("component");
    if(view?.comparisonPipeline==="unfiltered"){
      entity.gsplat.instance.material.setDefine("GSPLAT_AA",false);
      entity.gsplat.instance.material.update();
    }
    const probe=new pc.Entity("requested-camera");
    if(!unified)synchronized=synchronizeSort(app,entity,camera);
    const bounds = asset.resource.aabb;
    const center = bounds.center.clone(),
      originalCenter = center.clone();
    if (Array.isArray(view?.target) && view.target.length === 3 &&
        view.target.every(Number.isFinite)) center.set(...view.target);
    const radius = Math.max(bounds.halfExtents.length(), 0.01);
    const outward = view?.back
      ? new pc.Vec3(...view.back).normalize()
      : new pc.Vec3(0, 0, 1);
    const orbitUp = view?.up
      ? new pc.Vec3(...view.up).normalize()
      : new pc.Vec3(0, 1, 0);
    const right = new pc.Vec3().cross(orbitUp, outward).normalize();
    orbitUp.cross(outward, right).normalize();
    // Presentation camera only: keep the face prominent without changing splats.
    const targetHeight = Number.isFinite(view?.targetHeight)
      ? Math.max(-0.5, Math.min(0.5, view.targetHeight))
      : 0;
    center.add(orbitUp.clone().mulScalar(radius * targetHeight));
    originalCenter.copy(center);
    function fitDistance() {
      const aspect = Math.max(
        0.1,
        canvas.clientWidth / Math.max(1, canvas.clientHeight),
      );
      const half = Math.min(
        (fov * Math.PI) / 360,
        Math.atan(Math.tan((fov * Math.PI) / 360) * aspect),
      );
      // A calibrated reference view keeps long-lens portraits in proportion.
      // Expand distance only when a narrow canvas would crop its square frame.
      if (Number.isFinite(view?.distance) && view.distance > 0)
        return view.distance * Math.tan((fov * Math.PI) / 360) / Math.tan(half);
      const framing = { bust: 0.6, portrait: 0.74, fullbody: 1.08 };
      const factor = Number.isFinite(view?.framing)
        ? Math.max(0.2, Math.min(2, view.framing))
        : framing[view?.mode] || 0.74;
      return (radius / Math.sin(half)) * factor;
    }
    let yaw = 0,
      pitch = 0,
      distance = fitDistance(),
      spin = false;
    let fittedDistance = distance;
    resizeView = () => {
      const next = fitDistance();
      distance *= next / fittedDistance;
      fittedDistance = next;
    };
    camera.camera.nearClip = Math.max(radius / 10000, 0.00001);
    camera.camera.farClip = radius * 1000;
    function update(dt) {
      const state=spin?rotationPause.state():"off";
      if(state!==rotationState){
        if(state==='running')portraitOrbit.restart(yaw,pitch);
        rotationState=state;view?.onRotationState?.(state);
      }
      if (spin && rotationPause.allowsRotation()) ({yaw,pitch}=portraitOrbit.step(dt));
      const offset = outward
        .clone()
        .mulScalar(Math.cos(pitch) * Math.cos(yaw))
        .add(right.clone().mulScalar(Math.cos(pitch) * Math.sin(yaw)))
        .add(orbitUp.clone().mulScalar(Math.sin(pitch)))
        .mulScalar(distance);
      probe.setPosition(center.clone().add(offset));
      probe.lookAt(center,orbitUp);
      if(synchronized)synchronized.submit(probe);
      else {camera.setPosition(probe.getPosition());camera.setRotation(probe.getRotation());}
    }
    app.on("update", update);
    cleanup.push(()=>app.off("update",update));
    let drag = null;
    const down = (e) => {
      if(drag)return;
      rotationPause.begin();
      canvas.setPointerCapture(e.pointerId);
      drag = { id:e.pointerId,type:e.pointerType||"mouse",x: e.clientX, y: e.clientY, button: e.button };
    };
    const move = (e) => {
      if (!drag || e.pointerId!==drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (drag.button === 2 || e.shiftKey) {
        const scale = distance * 0.0015;
        center
          .add(camera.right.clone().mulScalar(-dx * scale))
          .add(camera.up.clone().mulScalar(dy * scale));
      } else {
        yaw -= dx * 0.006;
        pitch = Math.max(-1.5, Math.min(1.5, pitch + dy * 0.006));
      }
    };
    const up = (event) => { if(!drag||event.pointerId!==drag.id)return;drag=null;rotationPause.end(); };
    const releaseMouse=()=>{if(drag?.type==="mouse"){drag=null;rotationPause.end();}};
    const blur=()=>{if(drag){drag=null;rotationPause.end();}};
    const wheel = (e) => {
      e.preventDefault();
      distance = Math.max(
        radius * 0.03,
        Math.min(radius * 100, distance * Math.exp(e.deltaY * 0.001)),
      );
    };
    const context = (e) => e.preventDefault();
    // Loading ends on a genuinely presented, sorted frame, not file download.
    await new Promise((resolve, reject) => {
      const abort = () => { app.off("postrender", shown); reject(signal.reason || Error("Loading cancelled")); };
      const shown = () => {
        if (synchronized && synchronized.snapshot().presented < 1) return;
        app.off("postrender", shown); signal.removeEventListener("abort", abort); resolve();
      };
      signal.addEventListener("abort", abort, { once: true });
      app.on("postrender", shown);
      update(0);
    });
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("lostpointercapture", up);
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("contextmenu", context);
    // Release can land outside the canvas if pointer capture is interrupted.
    window.addEventListener("pointerup",up);
    window.addEventListener("pointercancel",up);
    window.addEventListener("mouseup",releaseMouse);
    window.addEventListener("blur",blur);
    cleanup.push(()=>{
      window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);
      window.removeEventListener("mouseup",releaseMouse);window.removeEventListener("blur",blur);
    });
    return {
      async diagnose() {
        const saved={yaw,pitch,spin};spin=false;
        try {const {diagnoseFrames}=await import("./frame-diagnostics.js?v=8d42fd3fa3af7d4d");
          const result=await diagnoseFrames(app,canvas,offset=>{yaw=saved.yaw+offset;update(0);synchronized?.refresh();});
          return {backend:device.isWebGPU?"WebGPU":"WebGL2",synchronization:synchronized?.snapshot(),...result};
        }finally{yaw=saved.yaw;pitch=saved.pitch;spin=saved.spin;update(0);}
      },
      async benchmark() {
        const saved = { yaw, pitch, spin }; spin = false;
        const intervals=[];let last=performance.now();
        const sample=()=>{const now=performance.now();intervals.push(now-last);last=now;};
        app.on("postrender",sample);
        try {
          const start=performance.now();
          await new Promise(resolve=>{
            const orbit=()=>{
              const elapsed=performance.now()-start;
              yaw=saved.yaw+Math.sin(elapsed/650)*.55;
              pitch=saved.pitch+Math.sin(elapsed/1100)*.10;
              if(elapsed<6000&&!destroyed)requestAnimationFrame(orbit);else resolve();
            };requestAnimationFrame(orbit);
          });
          const measured=intervals.slice(20).sort((a,b)=>a-b);
          if(!measured.length)throw Error("No rendered frames measured");
          return {backend:device.isWebGPU?"WebGPU":"WebGL2",requestedSort:app.scene.gsplat.currentRenderer===pc.GSPLAT_RENDERER_RASTER_GPU_SORT?"GPU":"CPU",frames:measured.length,
            fps:1000/(measured.reduce((a,b)=>a+b,0)/measured.length),p95:measured[Math.floor(measured.length*.95)]};
        } finally {app.off("postrender",sample);yaw=saved.yaw;pitch=saved.pitch;spin=saved.spin;update(0);}
      },
      pose(yawValue = 0, pitchValue = 0) {
        if(!Number.isFinite(yawValue)||!Number.isFinite(pitchValue))throw Error("Invalid cover pose");
        yaw = yawValue; pitch = pitchValue; update(0);
      },
      frameFace(box, target = { x: .5, y: .415, height: .31 }) {
        if(![box.x,box.y,box.height,target.x,target.y,target.height].every(Number.isFinite) || box.height<=0 || target.height<=0)
          throw Error("Invalid measured face framing");
        const scale = target.height / box.height;
        distance /= scale;
        update(0);
        const span = 2 * distance * Math.tan(fov * Math.PI / 360);
        const nextX = .5 + (box.x - .5) * scale;
        const nextY = .5 + (box.y - .5) * scale;
        center.add(camera.right.clone().mulScalar((nextX - target.x) * span));
        center.add(camera.up.clone().mulScalar((target.y - nextY) * span));
        update(0);
      },
      reset() {
        center.copy(originalCenter);
        yaw = 0;
        pitch = 0;
        portraitOrbit.restart();
        distance = fitDistance();
      },
      rotate(value) {
        if(value&&!spin)portraitOrbit.restart(yaw,pitch);
        spin = value;
      },
      destroy() {
        for (const [event, fn] of [
          ["pointerdown", down],
          ["pointermove", move],
          ["pointerup", up],
          ["pointercancel", up],
          ["lostpointercapture", up],
          ["wheel", wheel],
          ["contextmenu", context],
        ])
          canvas.removeEventListener(event, fn);
        dispose();
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
