import { lankaoOutline } from "./lankao-outline.js?v=8d42fd3fa3af7d4d";
import { pavilion, bridgePanorama, timberSection, ricePanicles, fieldContours,
  paulownia, opticalBench, prismSpectrum, operaFan, waterSleeves, plumBranch, peaceDove,
  wheatHeads, cityWall, conferenceTable, neuralConnections, processorCircuit,cinemaReel,filmRibbon,magnoliaBranch } from "./illustrations.js?v=8d42fd3fa3af7d4d";
// Large narrative drawings and softer supporting details; every path is text-free.
const mural=(main,landscape,detail,accent)=>[
  {path:main,placement:[.47,.42,.33,-.035],opacity:1},
  {path:landscape,placement:[.59,.91,.74,0],stretch:.43,opacity:.68},
  {path:detail,placement:[.96,.36,.30,.08],opacity:.64},
  {path:accent,placement:[.23,.15,.19,-.12],opacity:.30},
  {path:accent,placement:[.09,.82,.24,-.20],opacity:.35},
  {path:detail,placement:[.79,.10,.17,.10],opacity:.30},
  {path:accent,placement:[.96,.81,.21,.12],opacity:.40},
];
export const personMotifs = {
  "liu-yifei":mural(cinemaReel(),filmRibbon(),magnoliaBranch(),magnoliaBranch()),
  "liang-wenfeng":mural(neuralConnections(),processorCircuit(),processorCircuit(),neuralConnections()),
  "lin-huiyin":mural(pavilion(),bridgePanorama(),timberSection(),timberSection()),
  "jiao-yulu":mural(lankaoOutline,fieldContours(),paulownia(),wheatHeads()),
  "yuan-longping":mural(ricePanicles(),fieldContours(),ricePanicles(),ricePanicles()),
  "zhu-yuanzhang":mural(cityWall(),cityWall(),pavilion(),timberSection()),
  "zhou-enlai":mural(conferenceTable(),peaceDove(),peaceDove(),plumBranch()),
  "wang-daheng":mural(opticalBench(),prismSpectrum(),prismSpectrum(),opticalBench()),
  "mei-lanfang":mural(operaFan(),waterSleeves(),plumBranch(),operaFan()),
};
