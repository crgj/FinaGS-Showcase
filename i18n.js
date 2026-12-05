const messages = {
  zh: {
    rotationPaused:"拖动中，自动旋转已暂停",rotationWaiting:"松开后3秒恢复自动旋转",
    loadingRead:"读取人物 · 粒子汇聚", loadingPrepare:"正在准备三维场景", loadingForm:"由粒子，凝聚成形", loadingWait:"即将进入可交互三维",
    technologySlogan:"从 AI 影像，到可探索的三维",
    coverDraft: "封面草稿", coverFinal: "统一封面", coverFailed: "封面失败，可重试",
    coverDownloadDraft:"下载封面草稿", coverDownloadFinal:"下载统一封面",
    albumUp: "向上浏览", albumDown: "向下浏览", albumBrowse: "滚轮或拖拽浏览相册",
    collection: "相册",
    contributions: "成就",
    readProfile: "人物事迹与资料",
    sources: "资料来源",
    close: "关闭",
    intro: "影像凝结为空间，细节在转动间浮现。",
    share: "分享场景",
    copied: "已复制",
    controls: "拖动旋转 / 滚轮缩放 / 右键平移",
    rotate: "自动旋转",
    edge: "边缘渐隐",
    reset: "重置视角",
    fullscreen: "全屏",
    capture: "保存封面",
    empty: "第一件作品，正在成形。",
    loading: "正在加载三维场景…",
    notFound: "找不到此场景，请从相册重新选择。",
    failed: "场景加载失败，请检查文件或 WebGL2 支持。",
    albumFailed: "相册加载失败，请刷新重试。",
    fullscreenFailed: "当前浏览器无法进入全屏。",
    copyFailed: "无法复制，请复制浏览器地址栏中的链接。",
    count: (n) => `${n} 件作品`,
    portraitTitle: "影像肖像",
    portraitDescription:
      "由 AI 生成的多视角影像重建。拖动探索形态、光影与细节。",
  },
  en: {
    rotationPaused:"Auto rotation paused while dragging",rotationWaiting:"Auto rotation resumes 3 seconds after release",
    loadingRead:"Loading portrait · gathering particles", loadingPrepare:"Preparing the 3D scene", loadingForm:"Particles become presence", loadingWait:"Preparing your interactive view",
    technologySlogan:"AI imagery. Spatial presence.",
    coverDraft: "Cover drafts", coverFinal: "Render covers", coverFailed: "Cover failed · retry",
    coverDownloadDraft:"Download cover drafts", coverDownloadFinal:"Download rendered covers",
    albumUp: "Browse up", albumDown: "Browse down", albumBrowse: "Scroll or drag to browse the collection",
    collection: "Collection",
    contributions: "Achievements",
    readProfile: "Life, achievements & sources",
    sources: "Sources",
    close: "Close",
    intro: "Images become space. Details emerge with every turn.",
    share: "Share scene",
    copied: "Copied",
    controls: "Drag to orbit / Scroll to zoom / Right-drag to pan",
    rotate: "Auto rotate",
    edge: "Soft edge",
    reset: "Reset view",
    fullscreen: "Fullscreen",
    capture: "Save cover",
    empty: "The first scene is taking shape.",
    loading: "Loading 3D scene…",
    notFound: "Scene not found. Choose one from the collection.",
    failed: "Could not load the scene. Check the file and WebGL2 support.",
    albumFailed: "Could not load the collection. Please refresh.",
    fullscreenFailed: "Fullscreen is unavailable in this browser.",
    copyFailed: "Copy the link from the browser address bar.",
    count: (n) => `${n} ${n === 1 ? "SCENE" : "SCENES"}`,
    portraitTitle: "Portrait",
    portraitDescription:
      "Reconstructed from AI-generated multiview imagery. Drag to explore form, light and detail.",
  },
  ja: {
    rotationPaused:"ドラッグ中は自動回転を一時停止",rotationWaiting:"操作を離して3秒後に自動回転を再開",
    loadingRead:"肖像を読み込み中 · 粒子が集まります", loadingPrepare:"3Dシーンを準備中", loadingForm:"粒子から、ひとつの姿へ", loadingWait:"操作できる3D表示を準備しています",
    technologySlogan:"AIの映像から、探索できる立体へ",
    coverDraft: "カバー下書き", coverFinal: "カバー生成", coverFailed: "生成失敗・再試行",
    coverDownloadDraft:"下書きを保存", coverDownloadFinal:"カバーを保存",
    albumUp: "上へスクロール", albumDown: "下へスクロール", albumBrowse: "ホイールまたはドラッグで作品を閲覧",
    collection: "コレクション",
    contributions: "主な業績",
    readProfile: "人物と功績・参考資料",
    sources: "参考資料",
    close: "閉じる",
    intro: "映像から空間へ。視点を変えるたびに、細部が現れます。",
    share: "シーンを共有",
    copied: "コピーしました",
    controls: "ドラッグで回転 / ホイールで拡大縮小 / 右ドラッグで移動",
    rotate: "自動回転",
    edge: "輪郭フェード",
    reset: "視点をリセット",
    fullscreen: "全画面",
    capture: "カバーを保存",
    empty: "最初の作品を準備しています。",
    loading: "3Dシーンを読み込み中…",
    notFound: "シーンが見つかりません。コレクションから選択してください。",
    failed: "読み込みに失敗しました。ファイルとWebGL2対応をご確認ください。",
    albumFailed: "コレクションを読み込めません。再読み込みしてください。",
    fullscreenFailed: "このブラウザでは全画面表示を利用できません。",
    copyFailed: "アドレスバーのリンクをコピーしてください。",
    count: (n) => `${n} 作品`,
    portraitTitle: "ポートレート",
    portraitDescription:
      "AIが生成した多視点映像から再構成。ドラッグして形、光、細部を探索できます。",
  },
  ko: {
    rotationPaused:"드래그 중 자동 회전 일시 정지",rotationWaiting:"놓은 뒤 3초 후 자동 회전 재개",
    loadingRead:"초상 불러오는 중 · 입자 모으기", loadingPrepare:"3D 장면 준비 중", loadingForm:"입자가 모여 초상이 됩니다", loadingWait:"인터랙티브 3D 화면을 준비합니다",
    technologySlogan:"AI 영상에서, 탐색하는 입체로",
    coverDraft: "표지 초안", coverFinal: "표지 생성", coverFailed: "생성 실패 · 재시도",
    coverDownloadDraft:"표지 초안 저장", coverDownloadFinal:"생성 표지 저장",
    albumUp: "위로 스크롤", albumDown: "아래로 스크롤", albumBrowse: "휠 또는 드래그로 컬렉션 탐색",
    collection: "컬렉션",
    contributions: "주요 업적",
    readProfile: "생애·업적·참고 자료",
    sources: "참고 자료",
    close: "닫기",
    intro: "이미지가 공간이 됩니다. 시점을 바꿀 때마다 디테일이 드러납니다.",
    share: "장면 공유",
    copied: "복사됨",
    controls: "드래그: 회전 / 휠: 확대·축소 / 오른쪽 드래그: 이동",
    rotate: "자동 회전",
    edge: "가장자리 페이드",
    reset: "시점 초기화",
    fullscreen: "전체 화면",
    capture: "표지 저장",
    empty: "첫 번째 작품을 준비하고 있습니다.",
    loading: "3D 장면을 불러오는 중…",
    notFound: "장면을 찾을 수 없습니다. 컬렉션에서 선택해 주세요.",
    failed: "장면을 불러올 수 없습니다. 파일과 WebGL2 지원을 확인해 주세요.",
    albumFailed: "컬렉션을 불러올 수 없습니다. 새로고침해 주세요.",
    fullscreenFailed: "이 브라우저에서는 전체 화면을 사용할 수 없습니다.",
    copyFailed: "주소창의 링크를 복사해 주세요.",
    count: (n) => `작품 ${n}개`,
    portraitTitle: "포트레이트",
    portraitDescription:
      "AI가 생성한 다중 시점 영상으로 재구성했습니다. 드래그하여 형태와 빛, 디테일을 살펴보세요.",
  },
};
let saved;
try {
  saved = localStorage.getItem("finags-gallery-language");
} catch {}
let language = Object.hasOwn(
  messages,
  new URLSearchParams(location.search).get("lang"),
)
  ? new URLSearchParams(location.search).get("lang")
  : Object.hasOwn(messages, saved)
    ? saved
    : "zh";
export const currentLanguage = () => language;
export function t(key, ...args) {
  const value = messages[language][key] ?? messages.en[key] ?? key;
  return typeof value === "function" ? value(...args) : value;
}
export function setLanguage(value) {
  if (!Object.hasOwn(messages, value)) return;
  language = value;
  try {
    localStorage.setItem("finags-gallery-language", value);
  } catch {}
  document.documentElement.lang = value;
  for (const element of document.querySelectorAll("[data-i18n]"))
    element.textContent = t(element.dataset.i18n);
  for (const element of document.querySelectorAll("[data-i18n-label]")) {
    const label = t(element.dataset.i18nLabel);
    element.setAttribute("aria-label", label);
    element.title = label;
  }
  for (const button of document.querySelectorAll("[data-lang]"))
    button.setAttribute("aria-pressed", String(button.dataset.lang === value));
}
export function sceneText(scene) {
  const translated = scene.i18n?.[language];
  if (translated)
    return {
      title: translated.title || scene.title,
      description: translated.description || scene.description,
    };
  if (scene.id.startsWith("portrait-"))
    return {
      title: `${t("portraitTitle")} ${scene.id.split("-").at(-1)}`,
      description: t("portraitDescription"),
    };
  return { title: scene.title, description: scene.description };
}
