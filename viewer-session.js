import * as pc from "./vendor/playcanvas.mjs?v=8d42fd3fa3af7d4d";
// Keep the normal viewer's graphics context and compiled shaders across scenes.
// Offscreen cover renderers retain isolated lifetimes.
const sessions = new WeakMap();
export async function viewerSession(canvas, isolated, requested) {
  async function create() {
    const device = await pc.createGraphicsDevice(canvas, {
      deviceTypes: !isolated && requested === "webgpu"
        ? [pc.DEVICETYPE_WEBGPU, pc.DEVICETYPE_WEBGL2] : [pc.DEVICETYPE_WEBGL2],
      antialias: false, alpha: true, preserveDrawingBuffer: true,
    });
    const app = new pc.Application(canvas, { graphicsDevice: device });
    canvas.dataset.graphicsContexts=String(Number(canvas.dataset.graphicsContexts||0)+1);
    app.scene.gsplat.renderer = device.isWebGPU
      ? pc.GSPLAT_RENDERER_RASTER_GPU_SORT : pc.GSPLAT_RENDERER_RASTER_CPU_SORT;
    app.autoRender = false; app.renderNextFrame = false; app.start();
    return { app, device };
  }
  if (isolated) return create();
  if (!sessions.has(canvas)) {
    const pending = create(); sessions.set(canvas, pending);
    pending.catch(() => { if (sessions.get(canvas) === pending) sessions.delete(canvas); });
  }
  return sessions.get(canvas);
}
