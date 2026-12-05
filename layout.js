export function fitCopy() {
  const panel = document.querySelector(".stage-copy"),
    title = document.getElementById("hero-title"),
    description = document.getElementById("hero-description");
  title.style.fontSize = "";
  description.style.fontSize = "";
  panel.classList.remove("copy-compact", "copy-ultra-compact");
  const landscape = matchMedia(
    "(max-height:500px) and (min-aspect-ratio:1/1)",
  ).matches;
  const narrow = matchMedia("(max-width:600px)").matches && !landscape;
  const minHeading=landscape?23:narrow?32:40;
  const stage = document.getElementById("stage").getBoundingClientRect();
  const viewer = document.getElementById("viewer");
  const limit = narrow
    ? Math.min(
        stage.top + stage.height * 0.36,
        stage.bottom -
          stage.height * 0.22 -
          Math.min(140, stage.height * 0.3) -
          18,
      )
    : document.getElementById("collection").getBoundingClientRect().top - 18;
  if (panel.getBoundingClientRect().bottom > limit)
    panel.classList.add("copy-compact");
  let heading = parseFloat(getComputedStyle(title).fontSize),
    body = parseFloat(getComputedStyle(description).fontSize);
  for (let i = 0; i < 16 && panel.getBoundingClientRect().bottom > limit; i++) {
    heading = Math.max(minHeading, heading * 0.91);
    body = Math.max(narrow ? 11.5 : 12.5, body * 0.96);
    title.style.fontSize = `${heading}px`;
    description.style.fontSize = `${body}px`;
  }
  if (panel.getBoundingClientRect().bottom > limit) {
    panel.classList.add("copy-ultra-compact");
    // Once the long summary moves to the reading layer, reclaim space for the title.
    title.style.fontSize = "";
    heading = parseFloat(getComputedStyle(title).fontSize);
    for (
      let i = 0;
      i < 16 && panel.getBoundingClientRect().bottom > limit;
      i++
    ) {
      heading = Math.max(minHeading, heading * 0.91);
      title.style.fontSize = `${heading}px`;
    }
  }
  viewer.style.top = narrow
    ? `${Math.ceil(panel.getBoundingClientRect().bottom - stage.top + 14)}px`
    : "";
}
addEventListener("resize", fitCopy);
document.fonts.ready.then(fitCopy);
