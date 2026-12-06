import { t, setLanguage, currentLanguage, sceneText } from "./i18n.js?v=c76f914156800d38";
import { reveal, applyDisplay } from "./transitions.js?v=c76f914156800d38";
import { fitCopy } from "./layout.js?v=c76f914156800d38";
import { renderTitle, renderDescription } from "./typography.js?v=c76f914156800d38";
import { renderProfile } from "./profile.js?v=c76f914156800d38";
import { createAlbumScroller } from "./album-scroller.js?v=c76f914156800d38";
import { createSceneLoading } from "./scene-loading.js?v=c76f914156800d38";
import { createSiteInfo } from "./site-info.js?v=c76f914156800d38";
import { startup } from "./startup-loading.js?v=c76f914156800d38";
import {createAppearanceSwitcher,collectionScenes} from './appearance-switcher.js?v=c76f914156800d38';
const $ = (id) => document.getElementById(id);
const album = createAlbumScroller($("grid"), $("album-up"), $("album-down"));
const loading = createSceneLoading($("viewer"), $("canvas"));
const appearances=createAppearanceSwitcher($("viewer"));
const siteInfo=createSiteInfo(value=>{
  setLanguage(value);const url=new URL(location.href);url.searchParams.set("lang",value);history.replaceState(null,"",url);text();
});
let scenes = [],
  active = null,
  pending = null,
  selectedId = null,
  generation = 0,
  statusKey = "",
  shareTimer;
function status(key) {
  statusKey = key;
  $("status").textContent = key ? t(key) : "";
  $("status").hidden = !key;
}
function rotationHint(){
  const button=$("rotate"),state=button.dataset.rotationState;
  button.title=t(state==="dragging"?"rotationPaused":state==="waiting"?"rotationWaiting":"rotate");
}
function text() {
  setLanguage(currentLanguage());
  startup.language(currentLanguage());
  siteInfo.render(currentLanguage());
  rotationHint();
  $("count").textContent = t("count", collectionScenes(scenes).length);
  const selected = scenes.find((s) => s.id === selectedId);
  if (selected) {
    const copy = sceneText(selected);
    renderTitle($("hero-title"), copy.title, currentLanguage());
    renderDescription(
      $("hero-description"),
      selected.person?.translations?.[currentLanguage()]?.summary ||
        copy.description,
      currentLanguage(),
    );
    $("scene-title").textContent = copy.title;
    $("scene-number").textContent =
      (currentLanguage() === "zh" ? selected.subtitle : "FINAGS") || "FINAGS";
    document.title = `${copy.title} · FinaGS`;
  }
  renderProfile(selected, currentLanguage());
  appearances.render(scenes,selected,currentLanguage());
  for (const card of $("grid").children) {
    const scene = scenes.find((s) => s.id === card.dataset.id);
    const copy = sceneText(scene);
    card.title = copy.title;
    card.setAttribute("aria-label", copy.title);
    card.setAttribute("aria-current", String(scene.personId?scene.personId===selected?.personId:scene.id===selectedId));
    card.querySelector(".thumb-title").textContent = copy.title;
    const image = card.querySelector("img");
    if (image) image.alt = copy.title;
  }
  const selectedCard = [...$("grid").children].find(
    (card) => card.getAttribute('aria-current')==='true',
  );
  album.reveal(selectedCard);
  if (statusKey) status(statusKey);
  loading.wording();
  fitCopy();
}
async function route() {
  const id = new URLSearchParams(location.hash.slice(1)).get("scene");
  const scene =
    scenes.find((s) => s.id === id) ||
    (!id ? scenes.find((s) => s.id === selectedId) || scenes[0] : null);
  if (scene && selectedId === scene.id && active && !$("viewer").hasAttribute("aria-busy")) return;
  const token = ++generation;
  const started=performance.now(),timings={};
  const stage=name=>{timings[name]=+(performance.now()-started).toFixed(1);if(token===generation)$("viewer").dataset.switchTimings=JSON.stringify(timings);};
  $("viewer").hidden = !scene;
  const previous=scenes.find(s=>s.id===selectedId);
  const morph=!!(active&&previous?.appearance&&scene?.appearance&&previous.personId===scene.personId);
  const resumeRotation=!morph||$("rotate").getAttribute('aria-pressed')==='true';
  if(morph)active.rotate(false);
  const loadingToken = scene ? loading.start(scene,{morph}) : (loading.stop(), null);
  stage("feedback");
  // Let the feedback paint before destroying a graphics context or decoding.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  if (token !== generation) return;
  stage("paintYield");
  pending?.abort();
  pending = null;
  if (active) {
    active.destroy();
    active = null;
  }
  stage("disposed");
  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen();
    } catch {}
  }
  if (token !== generation) return;
  selectedId = scene?.id || null;
  $("album-error").hidden = true;
  $("viewer").hidden = !scene;
  $("stage-empty").hidden = !!scene;
  $("rotate").setAttribute("aria-pressed", "false");
  if (!scene) {
    if (id) {
      $("album-error").hidden = false;
      $("album-error").textContent = t("notFound");
    }
    await startup.ready();return;
  }
  applyDisplay(scene);
  stage("background");
  $("edge").setAttribute(
    "aria-pressed",
    String(document.body.classList.contains("edge-fade")),
  );
  text();
  stage("copy");
  reveal(document.querySelector(".stage-copy"));
  status("");
  try {
    const { createViewer } = await import("./viewer.js?v=c76f914156800d38");
    if (token !== generation) return;
    pending = new AbortController();
    const viewer = await createViewer($("canvas"), `${scene.file}?v=${scene.assetSha256 || ""}`, pending.signal, {
      ...scene.camera,
      assetBytes: scene.assetBytes,
      onStage:stage,
      onRotationState:state=>{if(token===generation){$("rotate").dataset.rotationState=state;rotationHint();}},
      onProgress: value => {loading.progress(loadingToken,value);startup.progress(value);},
      mode: scene.display?.mode,
      framing: scene.display?.framing,
      targetHeight: scene.display?.targetHeight,
    });
    if (token !== generation) {
      viewer.destroy();
      return;
    }
    pending = null;
    active = viewer;
    stage("firstFrame");
    status("");
    if(startup.active()){loading.stop();await startup.ready();}
    else await loading.finish(loadingToken);
    if (token !== generation) return;
    if (resumeRotation&&!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      active.rotate(true);
      $("rotate").setAttribute("aria-pressed", "true");
    }
  } catch (error) {
    if (token === generation) {
      loading.stop();
      status("failed");
      startup.error();
      console.error(error);
    }
  }
}
$("reset").onclick = () => active?.reset();
$("edge").onclick = () => {
  const value = document.body.classList.toggle("edge-fade");
  $("edge").setAttribute("aria-pressed", String(value));
};
$("rotate").onclick = () => {
  if (!active) return;
  const value = $("rotate").getAttribute("aria-pressed") !== "true";
  active.rotate(value);
  $("rotate").setAttribute("aria-pressed", String(value));
};
$("fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("viewer").requestFullscreen();
  } catch {
    status("fullscreenFailed");
  }
};
$("share").onclick = async () => {
  try {
    const url = new URL(location.href);
    url.searchParams.delete("author");
    url.searchParams.set("lang", currentLanguage());
    url.hash = `scene=${encodeURIComponent(selectedId || "")}`;
    await navigator.clipboard.writeText(url.href);
    $("share").textContent = t("copied");
    clearTimeout(shareTimer);
    shareTimer = setTimeout(() => ($("share").textContent = t("share")), 1800);
  } catch {
    status("copyFailed");
  }
};
for (const button of document.querySelectorAll("[data-lang]"))
  button.onclick = () => {
    setLanguage(button.dataset.lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", button.dataset.lang);
    history.replaceState(null, "", url);
    text();
    reveal(document.querySelector(".stage-copy"));
  };
if (new URLSearchParams(location.search).has("author")) {
  const compare=document.createElement("button");compare.textContent="渲染路径对照";$("reset").parentNode.append(compare);
  compare.onclick=async()=>{
    if(!active)return;compare.disabled=true;active.rotate(false);
    try{const {renderAlbumCovers}=await import("./cover-renderer.js?v=c76f914156800d38");await renderAlbumCovers(scenes.filter(s=>s.id===selectedId),true,(i,n)=>compare.textContent=`路径对照 ${i}/${n}`,true);}
    catch(e){compare.textContent="路径对照失败";console.error(e);}finally{compare.disabled=false;}
  };
  const diagnose=document.createElement("button");diagnose.textContent="画面诊断 · 8s";
  $("reset").parentNode.append(diagnose);
  diagnose.onclick=async()=>{
    if(!active)return;diagnose.disabled=true;
    try{const r=await active.diagnose();diagnose.textContent=r.noVisibleOutput?`${r.backend} 无有效画面`:`${r.backend} 空帧${r.blanks} 暗跳${r.staticDark} 错配${r.synchronization?.mismatches??"?"} / ${r.frames}`;
      const a=document.createElement("a");a.download="finags-frame-diagnostics.json";
      a.href=URL.createObjectURL(new Blob([JSON.stringify(r)],{type:"application/json"}));a.textContent="保存画面诊断";diagnose.after(a);
    }catch(e){diagnose.textContent="画面诊断失败";console.error(e);}finally{diagnose.disabled=false;}
  };
  const benchmark=document.createElement("button");benchmark.textContent="渲染基准 · 6s";
  $("reset").parentNode.append(benchmark);
  benchmark.onclick=async()=>{
    if(!active)return;benchmark.disabled=true;
    try {const result=await active.benchmark();benchmark.textContent=`${result.backend} ${result.fps.toFixed(1)}fps · P95 ${result.p95.toFixed(1)}ms`;
      console.info("FinaGS render benchmark",result);
    } catch(error){benchmark.textContent="基准未完成";console.error(error);}
    finally {benchmark.disabled=false;}
  };
  const capture = document.createElement("button");
  capture.dataset.i18n = "capture";
  capture.textContent = t("capture");
  $("reset").parentNode.append(capture);
  capture.onclick = () => {
    if (!active) return;
    const link = document.createElement("a");
    link.download = `${selectedId}.png`;
    link.href = $("canvas").toDataURL("image/png");
    link.click();
  };
  for (const [draft,key] of [[true,"coverDraft"],[false,"coverFinal"]]) {
    const button=document.createElement("button");button.textContent=t(key);button.dataset.i18n=key;
    $("reset").parentNode.append(button);
    button.onclick=async()=>{
      button.disabled=true;active?.rotate(false);$("rotate").setAttribute("aria-pressed","false");
      let failed=false;
      try {
        const {renderAlbumCovers}=await import("./cover-renderer.js?v=c76f914156800d38");
        const subset=new URLSearchParams(location.search).get("cover")==="current"?scenes.filter(s=>s.id===selectedId):scenes;
        await renderAlbumCovers(subset,draft,(i,n)=>button.textContent=`${t(key)} ${i}/${n}`);
      } catch(error) { console.error(error);failed=true; }
      finally {button.disabled=false;button.textContent=failed?t("coverFailed"):t(key);}
    };
  }
}
addEventListener("hashchange", route);
setLanguage(currentLanguage());
try {
  const response = await fetch("./scenes.json?v=c76f914156800d38");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  scenes = await response.json();
  $("empty").hidden = scenes.length > 0;
  for (const scene of collectionScenes(scenes)) {
    const card = document.createElement("a");
    card.className = "thumbnail";
    card.dataset.id = scene.id;
    card.href = `#scene=${encodeURIComponent(scene.id)}`;
    if (scene.poster) {
      const img = document.createElement("img");
      img.src = `${scene.poster}?v=${scene.posterSha256 || scene.assetSha256}`;
      img.alt = scene.title;
      card.append(img);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "placeholder";
      placeholder.textContent = "◌";
      card.append(placeholder);
    }
    const title = document.createElement("span");
    title.className = "thumb-title";
    card.append(title);
    $("grid").append(card);
  }
  text();
  await route();
} catch (error) {
  $("album-error").hidden = false;
  $("album-error").textContent = t("albumFailed");
  startup.error();
  console.error(error);
}
