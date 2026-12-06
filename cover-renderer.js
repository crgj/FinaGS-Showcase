import { createViewer } from "./viewer.js?v=8d42fd3fa3af7d4d";
import { t } from "./i18n.js?v=8d42fd3fa3af7d4d";
const angles = { "zhu-yuanzhang": -.06, "yuan-longping": .1, "lin-huiyin": 0, "jiao-yulu": -.3, "zhou-enlai": -.12, "wang-daheng": .08, "mei-lanfang": 0 };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitForPortrait(canvas) {
  const probe = document.createElement("canvas"); probe.width=64;probe.height=64;
  const ctx=probe.getContext("2d",{willReadFrequently:true});
  for(let i=0;i<50;i++){
    await sleep(100);
    ctx.clearRect(0,0,64,64);ctx.drawImage(canvas,0,0,64,64);
    const rgba=ctx.getImageData(0,0,64,64).data;
    let count=0;for(let p=3;p<rgba.length;p+=4)if(rgba[p]>128)count++;
    if(count>100){await sleep(450);return;}
  }
  throw Error("Cover rendering did not produce a visible portrait");
}
export async function renderAlbumCovers(scenes, draft, progress, compare=false) {
  const framing = draft ? null : await fetch("./cover-framing.json?v=8d42fd3fa3af7d4d").then(r=>{
    if(!r.ok)throw Error("Prepare cover framing before rendering final covers");return r.json();
  });
  const stage=document.createElement("div");
  stage.style.cssText="position:fixed;left:-12000px;top:0;width:1024px;height:1024px;pointer-events:none;opacity:0";
  stage.setAttribute("aria-hidden","true");document.body.append(stage);
  const images=[];
  try {
    const jobs=scenes.flatMap(scene=>compare?["unfiltered","synchronized","unified"].map(pipeline=>({scene,pipeline})):[{scene}]);
    for(const [index,{scene,pipeline}] of jobs.entries()){
      if(!draft && framing.scenes[scene.id]?.assetSha256!==scene.assetSha256)
        throw Error(`Cover framing belongs to another model; render new drafts: ${scene.id}`);
      progress(index+1,jobs.length);
      const canvas=document.createElement("canvas");canvas.style.cssText="width:1024px;height:1024px";
      stage.replaceChildren(canvas);
      const controller=new AbortController();
      const viewer=await createViewer(canvas,`${scene.file}?v=${scene.assetSha256 || ""}`,controller.signal,{
        ...scene.camera,mode:scene.display?.mode,framing:scene.display?.framing,
        targetHeight:scene.display?.targetHeight,cover:true,comparisonPipeline:pipeline,
      });
      try {
        viewer.pose(compare?0:angles[scene.personId] || 0);
        await waitForPortrait(canvas);
        if(!draft){
          const face=framing.scenes[scene.id]?.face;
          if(!face)throw Error(`Missing measured face framing: ${scene.id}`);
          viewer.frameFace(face,framing.target);
          await sleep(650);
        }
        images.push({id:scene.id,pipeline,assetSha256:scene.assetSha256,yaw:compare?0:angles[scene.personId] || 0,width:canvas.width,height:canvas.height,png:canvas.toDataURL("image/png")});
      } finally { viewer.destroy(); }
    }
    const bundle={kind:draft?"draft":"final",images};
    let saved=false;
    try {const response=await fetch("http://127.0.0.1:4176/covers",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(bundle),signal:AbortSignal.timeout(3000)});saved=response.ok;}
    catch { /* Static GitHub deployments keep the ordinary download fallback. */ }
    const blob=new Blob([JSON.stringify(bundle)],{type:"application/json"});
    const url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download=`finags-covers-${draft?"draft":"final"}.json`;
    link.dataset.i18n=draft?"coverDownloadDraft":"coverDownloadFinal";
    link.textContent=t(link.dataset.i18n);
    link.dataset.coverBundle=draft?"draft":"final";
    const previous=document.querySelector(`a[data-cover-bundle="${link.dataset.coverBundle}"]`);
    if(previous){URL.revokeObjectURL(previous.href);previous.remove();}
    document.getElementById("reset").parentNode.append(link);
    if(saved){const notice=document.createElement("span");notice.textContent="✓ "+t(link.dataset.i18n);link.after(notice);}else link.click();
  } finally { stage.remove(); }
}
