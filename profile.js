import { t } from "./i18n.js?v=c76f914156800d38";
export function renderProfile(scene, language) {
  const content = scene?.person?.translations?.[language];
  const section = document.getElementById("person-contributions"),
    list = document.getElementById("contribution-list"),
    open = document.getElementById("profile-open");
  section.hidden = !content;
  open.hidden = !content;
  list.replaceChildren();
  const full = document.getElementById("profile-body");
  full.replaceChildren();
  if (!content) {
    const dialog = document.getElementById("profile-dialog");
    if (dialog.open) dialog.close();
    return;
  }
  for (const item of content.achievements) {
    const li = document.createElement("li");
    li.textContent = item.title;
    list.append(li);
  }
  const heading = document.createElement("h2");
  heading.textContent = scene.i18n?.[language]?.title || scene.title;
  heading.id = "profile-title";
  full.append(heading);
  const summary = document.createElement("p");
  summary.textContent = content.summary;
  full.append(summary);
  const sub = document.createElement("h3");
  sub.textContent = t("contributions");
  full.append(sub);
  const details = document.createElement("ul");
  for (const item of content.achievements) {
    const li = document.createElement("li"),
      strong = document.createElement("strong"),
      p = document.createElement("p");
    strong.textContent = item.title;
    p.textContent = item.detail;
    li.append(strong, p);
    details.append(li);
  }
  full.append(details);
  const origin = document.createElement("p");
  origin.className = "profile-origin";
  origin.textContent = scene.i18n?.[language]?.description || scene.description;
  full.append(origin);
  const sources = document.createElement("div");
  sources.className = "profile-sources";
  const label = document.createElement("h3");
  label.textContent = t("sources");
  sources.append(label);
  for (const source of scene.person.sources || []) {
    const url = new URL(source.url);
    if (!["https:", "http:"].includes(url.protocol)) continue;
    const a = document.createElement("a");
    a.href = url.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = source.title;
    sources.append(a);
  }
  full.append(sources);
}
const dialog = document.getElementById("profile-dialog");
document.getElementById("profile-open").onclick = () => dialog.showModal();
document.getElementById("profile-close").onclick = () => dialog.close();
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
