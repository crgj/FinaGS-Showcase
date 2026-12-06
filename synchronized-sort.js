import * as pc from "./vendor/playcanvas.mjs?v=12c3ac022d95ab5c";
// Admit a camera pose only when the previous pose's order has been displayed.
// Worker sorting and framebuffer presentation share one pose; no splats are edited.
export function synchronizeSort(app,entity,camera){
  const instance=entity.gsplat.instance,sorter=instance?.sorter;
  if(!sorter)throw Error("Synchronized rendering requires a CPU sorter");
  let busy=false,disposed=false,first=true,lastPosition=new pc.Vec3(),lastDirection=new pc.Vec3();
  let submitted=0,ready=0,presented=0,started=0;
  const stats={sorts:0,presented:0,mismatches:0,maxSortMs:0};
  app.autoRender=false;
  const sorted=()=>{
    if(disposed)return;
    instance.update();ready=submitted;
    stats.sorts++;stats.maxSortMs=Math.max(stats.maxSortMs,performance.now()-started);
    app.renderNextFrame=true;
  };
  const shown=()=>{
    if(ready!==submitted)stats.mismatches++;
    presented=ready;stats.presented++;busy=false;
  };
  // The sorter also emits updated on device restore with its OLD order.
  // Only an actual worker reply acknowledges the pending camera transaction.
  const worker=sorter.worker;
  worker.addEventListener("message",sorted);
  const restored=()=>{if(!busy&&!disposed){instance.update();app.renderNextFrame=true;}};
  app.graphicsDevice.on("devicerestored",restored);
  app.on("postrender",shown);
  return {
    submit(probe){
      if(disposed||busy)return;
      const matrix=probe.getWorldTransform(),inverse=entity.getWorldTransform().clone().invert();
      const position=inverse.transformPoint(matrix.getTranslation(new pc.Vec3()));
      const direction=inverse.transformVector(matrix.getZ(new pc.Vec3()));
      // The engine worker ignores component-wise changes below 1e-3.
      const delta=Math.max(...["x","y","z"].flatMap(k=>[Math.abs(position[k]-lastPosition[k]),Math.abs(direction[k]-lastDirection[k])]));
      if(!first&&delta<.0011)return;
      first=false;busy=true;submitted++;started=performance.now();app.renderNextFrame=false;
      lastPosition.copy(position);lastDirection.copy(direction);
      camera.setPosition(probe.getPosition());camera.setRotation(probe.getRotation());
      instance.sort(camera);
    },
    snapshot(){return {...stats,submitted,ready,presented};},
    refresh(){if(!disposed&&!busy)app.renderNextFrame=true;},
    destroy(){disposed=true;worker.removeEventListener("message",sorted);app.graphicsDevice.off("devicerestored",restored);app.off("postrender",shown);},
  };
}
