const labels={zh:'形象',en:'Looks',ja:'スタイル',ko:'스타일'};
export function collectionScenes(scenes){
  const seen=new Set();return scenes.filter(scene=>{const key=scene.personId||scene.id;if(seen.has(key))return false;seen.add(key);return true;});
}
export function createAppearanceSwitcher(viewer){
  const nav=document.createElement('nav');nav.className='appearance-switcher';nav.hidden=true;viewer.append(nav);
  return {
    render(scenes,selected,language){
      const variants=selected?.appearance?scenes.filter(s=>s.personId===selected.personId&&s.appearance):[];
      nav.hidden=variants.length<2;if(nav.hidden)return;
      const hadFocus=nav.contains(document.activeElement);
      nav.setAttribute('aria-label',labels[language]||labels.zh);nav.replaceChildren();
      const heading=document.createElement('h2');heading.textContent=labels[language]||labels.zh;nav.append(heading);
      for(const scene of variants){
        const label=scene.appearance.labels[language]||scene.appearance.labels.zh;
        const link=document.createElement('a');link.href=`#scene=${encodeURIComponent(scene.id)}`;link.className='appearance-card';
        link.setAttribute('aria-label',label);link.setAttribute('aria-current',String(scene.id===selected.id));link.title=label;
        if(scene.poster){const image=document.createElement('img');image.src=`${scene.poster}?v=${scene.posterSha256}`;image.alt='';link.append(image);}
        const caption=document.createElement('span');caption.textContent=label;link.append(caption);nav.append(link);
        if(hadFocus&&scene.id===selected.id)link.focus({preventScroll:true});
      }
    }
  };
}
