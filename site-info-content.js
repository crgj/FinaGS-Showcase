export const social={name:"春日",account:"1826967643",url:"http://xhslink.com/m/5JsyXw4cv3A",image:"./assets/social/xiaohongshu.jpg"};
export const siteInfoCopy={
  zh:{title:"从影像，走进三维",label:"技术说明",close:"关闭",social:"小红书",visit:"访问我的小红书",scan:"扫描二维码，或点击链接找到我",account:"小红书号",languages:"说明语言",
    intro:"FinaGS 将多视角影像重建为可以转动、探索的三维肖像。AIGC 提供创作素材，3D Gaussian Splatting 将影像中的形态与光影表达为空间。",
    steps:[
      ["01 / 多视角输入","从用户提供或 AI 生成的环绕视频提取图像，通过前景分割、特征匹配与 SfM 估计相机。AI 生成的视角未必天然一致，需由重建算法处理。"],
      ["02 / 三维重建与校正","原生计算流程优化高斯的位置、协方差、透明度与视角相关颜色。FINA 使用锚点网格形成微小形变场，逐视角进行非刚性对齐；视角索引并不代表真实运动时间。"],
      ["03 / 实时呈现","模型编码为 SOG，由浏览器实时绘制，可旋转、缩放和平移。形象切换以实际画面采样的显示粒子过渡；粒子聚拢与边缘渐隐属于展示效果，不改变模型，也不代表重建质量提高。"]],
    note:"人物肖像是用户提供影像的三维艺术表达，不应视作历史影像、本人扫描或人物背书。各作品的具体来源说明与事实资料见人物详情。"},
  en:{title:"From imagery to spatial presence",label:"How it works",close:"Close",social:"Xiaohongshu",visit:"Visit my Xiaohongshu",scan:"Scan the code or follow the link",account:"Account",languages:"Explanation language",
    intro:"FinaGS reconstructs multiview imagery as portraits you can turn and explore. AIGC supplies creative imagery; 3D Gaussian Splatting expresses its form and light in space.",
    steps:[
      ["01 / Multiview input","Frames from supplied or AI-generated orbit videos are segmented and matched. Structure from Motion estimates cameras. AI-generated views may be inconsistent and require algorithmic alignment."],
      ["02 / Reconstruction & alignment","The native pipeline optimizes Gaussian positions, covariances, opacity and view-dependent color. FINA uses an anchor grid to apply small non-rigid corrections for each view. View indices do not imply physical motion over time."],
      ["03 / Interactive rendering","SOG models are rendered in your browser with orbit, zoom and pan controls. Look transitions use display particles sampled from rendered frames. Particle gathering and edge fades neither change the model nor demonstrate reconstruction improvements."]],
    note:"These portraits are artistic reconstructions of supplied imagery, not historical footage, scans or endorsements by their subjects. Individual provenance and factual sources appear in each profile."},
  ja:{title:"映像から、探索できる立体へ",label:"技術について",close:"閉じる",social:"小紅書",visit:"小紅書のプロフィールへ",scan:"QRコードを読み取るか、リンクからアクセス",account:"アカウント",languages:"説明の言語",
    intro:"FinaGSは多視点映像を、回して探索できる三次元の肖像へ再構成します。AIGCによる創作素材と、形や光を空間に表す3D Gaussian Splattingをつなぎます。",
    steps:[
      ["01 / 多視点の入力","提供映像やAI生成の周回映像からフレームを抽出し、前景分離、特徴点照合、SfMでカメラを推定します。AI生成の視点間には不整合が生じるため、アルゴリズムによる補正が必要です。"],
      ["02 / 再構成と位置合わせ","ネイティブ処理でガウシアンの位置、共分散、不透明度、視点依存の色を最適化します。FINAはアンカー格子の微小変形場を用いて視点ごとに非剛体補正を行います。視点の番号は実際の運動時刻を意味しません。"],
      ["03 / リアルタイム表示","SOGモデルをブラウザーで描画し、回転・拡大縮小・移動ができます。スタイルの切替には実際の描画から抽出した表示粒子を使います。粒子の集合や輪郭のフェードはモデルの変更や再構成精度の向上を意味しません。"]],
    note:"肖像は提供映像からの芸術的な再構成であり、歴史映像、本人のスキャン、本人による推薦ではありません。各作品の来歴と参考資料は人物詳細をご覧ください。"},
  ko:{title:"영상에서, 탐색하는 입체로",label:"기술 소개",close:"닫기",social:"샤오홍슈",visit:"내 샤오홍슈 방문하기",scan:"QR 코드를 스캔하거나 링크를 눌러 주세요",account:"계정",languages:"설명 언어",
    intro:"FinaGS는 다중 시점 영상을 돌려 보고 탐색할 수 있는 3D 초상으로 재구성합니다. AIGC의 창작 영상과 형태·빛을 공간에 표현하는 3D Gaussian Splatting을 연결합니다.",
    steps:[
      ["01 / 다중 시점 입력","제공 영상이나 AI 생성 회전 영상에서 프레임을 추출하고 전경 분리, 특징점 매칭, SfM으로 카메라를 추정합니다. AI 생성 시점은 서로 일치하지 않을 수 있어 알고리즘 보정이 필요합니다."],
      ["02 / 재구성과 정렬","네이티브 연산으로 가우시안의 위치, 공분산, 불투명도와 시점 의존 색상을 최적화합니다. FINA는 앵커 격자의 미세 변형장으로 각 시점을 비강체 정렬합니다. 시점 번호가 실제 움직임의 시간을 뜻하지는 않습니다."],
      ["03 / 실시간 표현","SOG 모델을 브라우저에서 렌더링하며 회전·확대·이동할 수 있습니다. 스타일 전환은 실제 렌더링에서 추출한 표시 입자를 사용합니다. 입자 모으기와 가장자리 페이드는 모델을 바꾸거나 재구성 품질 향상을 입증하지 않습니다."]],
    note:"이 초상은 제공 영상을 재구성한 예술 표현이며 역사 영상, 본인 스캔 또는 본인의 추천을 뜻하지 않습니다. 작품별 출처와 사실 자료는 인물 상세에서 확인하세요."}
};
