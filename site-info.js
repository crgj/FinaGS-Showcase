import { siteInfoCopy, social } from "./site-info-content.js?v=8d42fd3fa3af7d4d";
export function createSiteInfo(onLanguage) {
  const trigger=document.getElementById("technology-open");
  const dialog=document.createElement("dialog");dialog.id="site-info-dialog";dialog.setAttribute("aria-labelledby","site-info-title");
  dialog.innerHTML='<div class="site-info-toolbar"><div class="site-info-languages" role="group"></div><button class="site-info-close" type="button"></button></div><div class="site-info-grid"><article><p class="site-info-eyebrow">AIGC × 3D Gaussian Splatting</p><h2 id="site-info-title"></h2><p class="site-info-intro"></p><div class="site-info-steps"></div><p class="site-info-note"></p></article><aside class="site-social"><img width="256" height="350"/><h3></h3><p class="site-social-account"></p><p class="site-social-hint"></p><a target="_blank" rel="noopener noreferrer"></a></aside></div>';
  document.body.append(dialog);
  const languages=dialog.querySelector(".site-info-languages");
  for(const [lang,label] of [["zh","中文"],["en","EN"],["ja","日本語"],["ko","한국어"]]) {
    const button=document.createElement("button");button.type="button";button.lang=lang;button.dataset.infoLang=lang;button.textContent=label;
    button.onclick=()=>onLanguage(lang);languages.append(button);
  }
  dialog.querySelector(".site-info-close").onclick=()=>dialog.close();
  trigger.onclick=()=>dialog.showModal();
  const socialTrigger=document.createElement("button");socialTrigger.type="button";socialTrigger.className="social-open";
  socialTrigger.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#e84755"/><path d="M5.5 7.2c2.3-.9 4-.5 6.5.8 2.5-1.3 4.2-1.7 6.5-.8v10c-2.3-.9-4-.5-6.5.8-2.5-1.3-4.2-1.7-6.5-.8zM12 8v10" fill="none" stroke="white" stroke-width="1.4" stroke-linejoin="round"/></svg><span></span>';
  socialTrigger.setAttribute("aria-haspopup","dialog");socialTrigger.onclick=()=>dialog.showModal();
  document.querySelector("header nav").append(socialTrigger);
  const image=dialog.querySelector(".site-social img");image.src=social.image;
  dialog.querySelector(".site-social h3").textContent=social.name;
  const link=dialog.querySelector(".site-social a");link.href=social.url;
  return {
    render(language) {
      const copy=siteInfoCopy[language]||siteInfoCopy.zh;
      trigger.setAttribute("aria-label",`FinaGS · ${copy.label}`);trigger.title=copy.label;
      socialTrigger.querySelector("span").textContent=`${copy.social} @${social.name}`;
      languages.setAttribute("aria-label",copy.languages);
      for(const button of languages.children)button.setAttribute("aria-pressed",String(button.dataset.infoLang===language));
      dialog.querySelector(".site-info-close").textContent=copy.close;
      dialog.querySelector("h2").textContent=copy.title;
      dialog.querySelector(".site-info-intro").textContent=copy.intro;
      dialog.querySelector(".site-info-note").textContent=copy.note;
      const steps=dialog.querySelector(".site-info-steps");steps.replaceChildren();
      for(const [title,body] of copy.steps) {
        const section=document.createElement("section"),heading=document.createElement("h3"),p=document.createElement("p");
        heading.textContent=title;p.textContent=body;section.append(heading,p);steps.append(section);
      }
      image.alt=`${copy.social} · ${social.name} · ${social.account}`;
      dialog.querySelector(".site-social-account").textContent=`${copy.account} · ${social.account}`;
      dialog.querySelector(".site-social-hint").textContent=copy.scan;
      link.textContent=copy.visit;
    }
  };
}
