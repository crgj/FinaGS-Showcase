// Language-specific structure; source copy remains intact and screen-reader named.
export function renderTitle(element, text, language) {
  element.replaceChildren();
  element.setAttribute("aria-label", text);
  if (language === "zh" && !text.includes("·")) {
    element.textContent = text;
    return;
  }
  const parts = text.split(/\s*·\s*/u);
  const name=language==="en"?parts[0]:parts[1]||parts[0];
  const epithet=language==="en"?parts.slice(1).join(" · "):parts.length>1?parts[0]:"";
  if(epithet){const label=document.createElement("span");label.className="title-epithet";label.textContent=epithet;element.append(label);}
  const lines=language==="en"?name.trim().split(/\s+/u):[name];
  for (const line of lines) {
    const span = document.createElement("span");
    span.className = "title-line title-name";
    span.textContent = line;
    element.append(span);
  }
}
export function renderDescription(element, text, language) {
  element.replaceChildren();
  if (language === "zh") {
    element.textContent = text;
    return;
  }
  let sentences;
  try {
    sentences = [
      ...new Intl.Segmenter(language, { granularity: "sentence" }).segment(
        text,
      ),
    ].map((s) => s.segment.trim());
  } catch {
    sentences = text.match(/[^。.!?]+[。.!?]?/gu) || [text];
  }
  if (sentences.length < 2) {
    element.textContent = text;
    return;
  }
  const lead = document.createElement("span");
  lead.className = "description-lead";
  lead.textContent = sentences[0];
  const detail = document.createElement("span");
  detail.className = "description-detail";
  detail.textContent = sentences.slice(1).join(language === "ja" ? "" : " ");
  element.append(lead, detail);
}
