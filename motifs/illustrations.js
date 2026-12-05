// Original vector drawings, made in code. No text, logos or raster substitutions.
const n=v=>Number(v.toFixed(3));
const line=(...p)=>`M${p.map(v=>v.map(n).join(' ')).join('L')}`;
export function pavilion() {
  const p=["M4 47Q20 45 29 36L49 20 69 36Q80 45 96 47L91 51H9ZM15 51V80H85V51M9 80H91M6 84H94M3 88H97M22 80V54H78V80M43 80V60H57V80M47 60V80M53 60V80"];
  for(let i=0;i<13;i++){const x=13+i*6;p.push(`M${x} 49Q${50+(x-50)*.52} 37 ${50+(x-50)*.2} 28`);}
  for(let x=20;x<=80;x+=10)p.push(`M${x} 51V56M${x-3} 53H${x+3}M${x-2} 56H${x+2}`);
  for(let x=26;x<40;x+=4)p.push(`M${x} 60V74M${x+36} 60V74`);
  p.push("M25 59H39V75H25ZM61 59H75V75H61ZM25 64H39M25 69H39M61 64H75M61 69H75M29 36Q50 33 69 36M35 31Q50 29 65 31M47 21Q50 17 53 21");
  return p.join('');
}
export function bridgePanorama(){
  const p=["M2 58Q50 18 98 58M2 61Q50 23 98 61M3 61V69H97V61M4 69H96M7 69Q18 40 29 69M31 69Q50 24 69 69M71 69Q82 40 93 69"];
  for(let i=0;i<=18;i++){let x=5+i*5,y=25+Math.pow((x-50)/45,2)*31;p.push(line([x,y],[x,y+6]));if(i<18)p.push(line([x,y],[x+5,25+Math.pow((x+5-50)/45,2)*31]));}
  for(let i=0;i<5;i++){let y=75+i*3;p.push(`M${4+i*3} ${y}Q27 ${y-3} 50 ${y}T${96-i*2} ${y}`);}
  for(let x=13;x<95;x+=9)p.push(`M${x} 65L${x+2} 68`);
  return p.join('');
}
export function timberSection(){
 const p=["M12 62L50 18 88 62M18 62L50 25 82 62M16 63H84M21 69H79M26 76H74M30 76V94M70 76V94M25 94H75M36 76V94M64 76V94M30 81H70M30 87H70M50 25V63"];
 for(let i=0;i<5;i++){let y=36+i*6,w=8+i*6;p.push(line([50-w,y],[50+w,y]));}
 for(let x=27;x<78;x+=10)p.push(`M${x-4} 63V67H${x+4}V63M${x-2} 69V73H${x+2}V69`);
 return p.join('');
}
export function ricePanicles(){
 const p=[];
 for(let j=0;j<4;j++){
  const x=18+j*19,top=16+(j%2)*7;
  p.push(`M${x-6} 99Q${x+9} 59 ${x} ${top}Q${x+12} ${top-12} ${x+23} ${top+10}`);
  for(let i=0;i<7;i++){
   const y=top+4+i*5,a=x+6+i*.65,b=y-3;
   p.push(`M${x+2} ${y}Q${a+6} ${b-3} ${a+13} ${b+5}M${a+8} ${b+1}q-4 5 0 9q5-3 3-7ZM${x+2} ${y+3}Q${a} ${y+7} ${a+3} ${y+12}M${a+2} ${y+10}q-4 5 0 8q5-3 3-6Z`);
  }
  p.push(`M${x-2} 79Q${x-17} 58 ${x-15} 48Q${x-3} 59 ${x-2} 79M${x-3} 87Q${x+15} 62 ${x+23} 64Q${x+10} 83 ${x-3} 87`);
 }
 return p.join('');
}
export function fieldContours(){
 const p=[];
 for(let i=0;i<13;i++){const y=26+i*5;p.push(`M-8 ${y+20}C15 ${y-25} 41 ${y+19} 62 ${y-2}S91 ${y-15} 108 ${y+1}`);}
 p.push("M21 19Q34 44 29 71T41 104M78 8Q67 30 77 46T72 89");return p.join('');
}
export function paulownia(){
 const p=["M49 100Q49 64 58 29M51 76Q28 56 18 35M54 59Q75 42 86 18M56 45L44 16"];
 for(const [x,y,s] of [[22,40,1],[40,63,.85],[70,44,1],[58,29,.75],[84,20,.7]]){
  p.push(`M${x} ${y+18*s}C${x-25*s} ${y+13*s} ${x-20*s} ${y-11*s} ${x} ${y-18*s}C${x+20*s} ${y-11*s} ${x+25*s} ${y+13*s} ${x} ${y+18*s}ZM${x} ${y+18*s}V${y-14*s}`);
  for(let i=-1;i<=1;i++)p.push(`M${x} ${y+i*7*s}l${-11*s} ${-5*s}M${x} ${y+i*7*s}l${11*s} ${-5*s}`);
 }return p.join('');
}
export function opticalBench(){
 const p=["M3 78H97M8 82H92M15 78V89M85 78V89M11 27V65H23V27ZM14 32H20M14 38H20M14 44H20M14 50H20M14 56H20M17 65V78M37 25Q27 46 37 67Q47 46 37 25ZM37 67V78M62 30Q70 46 62 62Q54 46 62 30ZM62 62V78M88 27V66M84 27H92M84 66H92M88 66V78"];
 for(let y=34;y<=58;y+=6)p.push(line([1,y],[37,y],[62,46+(y-46)*.4],[88,46-(y-46)*.5],[99,46-(y-46)*.7]));
 for(let x=9;x<95;x+=4)p.push(line([x,78],[x,80]));
 return p.join('');
}
export function prismSpectrum(){
 const p=["M28 77L49 19 77 77ZM49 19L54 70 77 77M28 77L54 70M2 42L39 42M2 47L37 47M2 52L35 52"];
 for(let i=0;i<7;i++)p.push(line([38-i*.5,42+i*1.7],[60+i,44+i*2.4],[103,20+i*10]));
 return p.join('');
}
export function operaFan(){
 const p=["M50 88L3 34Q50-6 97 34ZM5 35Q50 1 95 35M10 41Q50 12 90 41M45 88Q50 81 55 88L53 94H47Z"];
 for(let i=0;i<=14;i++){const a=Math.PI*(1.15+i*.7/14),x=50+59*Math.cos(a),y=87+59*Math.sin(a);p.push(line([50,88],[x,y]));}
 p.push("M18 35Q28 24 35 34T51 28T68 30T83 34M25 39Q32 34 36 40M66 39Q73 33 79 39");return p.join('');
}
export function waterSleeves(){
 return "M-5 17C17 1 14 69 40 60S61 13 83 25S96 71 111 68M-6 21C15 5 11 76 40 66S63 18 83 31S97 78 111 73M-5 27C11 14 11 83 41 73S65 26 84 38S98 84 111 80M-5 33C8 23 11 91 42 81S67 35 85 47S100 91 111 88M12 36Q12 63 26 73M52 61Q62 35 76 35M82 47Q90 51 94 69";
}
export function plumBranch(){
 const p=["M4 96Q30 74 44 45T87 8M27 76Q18 55 21 34M42 50Q68 56 88 45M59 25Q51 17 49 4"];
 for(const [x,y,r]of [[22,34,5],[44,46,6],[72,20,5],[86,9,4],[66,54,5],[87,45,5],[50,6,4]]){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,cx=x+Math.cos(a)*r*.75,cy=y+Math.sin(a)*r*.75;p.push(`M${cx+r*.6} ${cy}a${r*.6} ${r*.6} 0 1 0 ${-r*1.2} 0a${r*.6} ${r*.6} 0 1 0 ${r*1.2} 0`);}
  p.push(`M${x+1} ${y}a1 1 0 1 0 -2 0a1 1 0 1 0 2 0`);
 }return p.join('');
}
export function peaceDove(){
 return "M16 63Q33 56 34 34Q35 9 57 10Q45 23 48 36Q66 18 86 24Q74 30 68 47Q65 60 54 64Q65 72 85 70Q72 82 55 74L38 68 22 79 27 65ZM48 36Q42 49 48 58M53 64Q40 66 34 60M30 67L12 56 24 56M77 74Q85 65 95 63M87 67Q83 56 90 54M88 66Q96 58 99 65";
}
export function wheatHeads(){
 const p=[];
 for(let j=0;j<4;j++){
  const x=18+j*20,top=12+(j%2)*11;
  p.push(`M${x-3} 100Q${x+2} 68 ${x} ${top}`);
  for(let i=0;i<7;i++){
   let y=top+8+i*5;
   p.push(`M${x} ${y}Q${x-12} ${y-2} ${x-9} ${y-10}Q${x} ${y-8} ${x} ${y}M${x-9} ${y-10}L${x-12} ${y-17}`);
   p.push(`M${x} ${y+2}Q${x+12} ${y} ${x+9} ${y-8}Q${x} ${y-6} ${x} ${y+2}M${x+9} ${y-8}L${x+12} ${y-15}`);
  }
  p.push(`M${x} 87Q${x-17} 74 ${x-16} 64Q${x-5} 68 ${x} 87`);
 }return p.join('');
}
export function cityWall(){
 const p=["M-4 82H104M-4 60H104M-4 64H104M-4 60V54H5V59H13V54H22V59H30V54H39M61 54H70V59H78V54H87V59H95V54H104V60M36 82V49H64V82M43 82V69A7 7 0 0 1 57 69V82M33 49H67M30 45Q50 42 70 45L65 49H35ZM38 43V29H62V43M34 29Q50 26 66 29L62 33H38M42 27L50 19 58 27M42 36H58M46 36V42M54 36V42"];
 for(let y=68;y<=80;y+=4){p.push(`M-4 ${y}H35M65 ${y}H104`);for(let x=0;x<104;x+=9)if(x<32||x>65)p.push(line([x+(y%8?0:4),y-4],[x+(y%8?0:4),y]));}
 return p.join('');
}
export function conferenceTable(){
 const p=["M13 53C13 30 87 30 87 53S13 76 13 53ZM13 53V59C13 82 87 82 87 59V53M22 71L19 87M78 71L81 87"];
 for(let i=0;i<9;i++){const a=Math.PI*2*i/9,x=50+43*Math.cos(a),y=46+24*Math.sin(a);p.push(`M${x-3} ${y-4}q3-3 6 0v6h-6ZM${x} ${y+2}v4`);}
 p.push("M40 48Q50 43 60 48Q50 54 40 48M49 48L44 39M51 48L56 39");return p.join('');
}
export function neuralConnections(){
 const p=[],nodes=[];
 for(let c=0;c<5;c++)for(let r=0;r<5;r++)nodes.push([10+c*20,18+r*16+(c%2?5:0)]);
 for(let c=0;c<4;c++)for(let r=0;r<5;r++)for(let d=0;d<2;d++){
  const [x,y]=nodes[c*5+r],[a,b]=nodes[(c+1)*5+(r+d)%5];p.push(`M${x+2} ${y}C${x+11} ${y} ${a-11} ${b} ${a-2} ${b}`);
 }
 for(const[x,y]of nodes)p.push(`M${x+2} ${y}a2 2 0 1 0 -4 0a2 2 0 1 0 4 0`);return p.join('');
}
export function processorCircuit(){
 const p=["M28 27H72V73H28ZM33 32H67V68H33ZM40 40H60V60H40ZM44 44H56V56H44Z"];
 for(let i=0;i<9;i++){let v=30+i*5;p.push(`M${v} 27V${10+i%3*4}M${v} 73V${90-i%3*4}M28 ${v}H${10+i%3*4}M72 ${v}H${90-i%3*4}`);}
 p.push("M6 8H23V18M77 18V8H94M6 92H23V82M77 82V92H94");return p.join('');
}
export function cinemaReel(){
 const p=["M85 46A35 35 0 1 0 15 46A35 35 0 1 0 85 46ZM57 46A7 7 0 1 0 43 46A7 7 0 1 0 57 46ZM73 73Q89 76 96 97M11 91H93M18 87H86"];
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=50+21*Math.cos(a),y=46+21*Math.sin(a);p.push(`M${x+8} ${y}a8 8 0 1 0 -16 0a8 8 0 1 0 16 0`);}
 return p.join('');
}
export function filmRibbon(){
 const p=["M-8 34C23 2 72 73 108 35M-8 59C23 27 72 98 108 60"];
 for(let x=-4;x<110;x+=7){const y=45+Math.sin(x/18)*10;p.push(`M${x} ${y}v4h3v-4ZM${x} ${y+18}v4h3v-4Z`);}
 return p.join('');
}
export function magnoliaBranch(){
 const p=["M10 100Q45 76 51 40T83 3M31 81Q18 62 14 45M48 51Q66 55 87 30"];
 for(const [x,y] of [[17,46],[40,63],[56,29],[82,20]]){
  p.push(`M${x} ${y}q-15-4-10-17q10 0 12 13q1-15 11-17q8 12-4 21q12-5 17 2q-4 12-18 5q-12 8-17-1q3-8 9-6Z`);
 }
 return p.join('');
}
