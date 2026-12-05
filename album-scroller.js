// Album scrolling owns only its viewport; dragging never changes the active scene.
export function createAlbumScroller(viewport, up, down) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let drag = null, suppressClickUntil = 0, presenceFrame = 0;
  const maximum = () => Math.max(0, viewport.scrollHeight - viewport.clientHeight);
  function refresh() {
    viewport.classList.toggle("is-scrollable",maximum()>1);
    up.disabled = viewport.scrollTop <= 1;
    down.disabled = viewport.scrollTop >= maximum() - 1;
    if(!presenceFrame) presenceFrame=requestAnimationFrame(()=>{
      presenceFrame=0;
      const box=viewport.getBoundingClientRect();
      const cards=[...viewport.children].map(card=>({card,rect:card.getBoundingClientRect()}));
      for(const {card,rect} of cards){
        const visible=Math.max(0,Math.min(rect.bottom,box.bottom)-Math.max(rect.top,box.top));
        card.style.setProperty("--album-presence",String(.25+.75*Math.min(1,visible/Math.max(1,rect.height))));
      }
    });
  }
  function step(direction) {
    viewport.scrollBy({
      top: direction * Math.max(40, viewport.clientHeight * 0.8),
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }
  up.addEventListener("click", () => step(-1));
  down.addEventListener("click", () => step(1));
  viewport.addEventListener("scroll", refresh, { passive: true });
  viewport.addEventListener("dragstart", (event) => event.preventDefault());
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = { id: event.pointerId, y: event.clientY, scroll: viewport.scrollTop, moved: false };
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const delta = event.clientY - drag.y;
    if (!drag.moved && Math.abs(delta) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add("is-dragging");
    }
    event.preventDefault();
    viewport.scrollTop = Math.max(0, Math.min(maximum(), drag.scroll - delta));
  });
  function finish(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const id = drag.id;
    if (drag.moved) suppressClickUntil = performance.now() + 350;
    drag = null;
    viewport.classList.remove("is-dragging");
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
    refresh();
  }
  viewport.addEventListener("pointerup", finish);
  viewport.addEventListener("pointercancel", finish);
  viewport.addEventListener("lostpointercapture", finish);
  viewport.addEventListener("pointerleave", () => {
    if (drag && !drag.moved) drag = null;
  });
  viewport.addEventListener("click", (event) => {
    if (event.detail !== 0 && performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClickUntil = 0;
    }
  }, true);
  new ResizeObserver(refresh).observe(viewport);
  refresh();
  return {
    refresh,
    reveal(card) {
      if (!card) return;
      const box = viewport.getBoundingClientRect(), item = card.getBoundingClientRect();
      let next = viewport.scrollTop;
      if (item.top < box.top + 3) next -= box.top + 3 - item.top;
      else if (item.bottom > box.bottom - 3) next += item.bottom - box.bottom + 3;
      viewport.scrollTop = Math.max(0, Math.min(maximum(), next));
      refresh();
    },
  };
}
