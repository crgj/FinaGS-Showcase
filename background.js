// Decorative particles are separate from the measured 3D scene.
import { createMotifPainter } from "./motifs/renderer.js?v=8eba900599215921";
const canvas = document.getElementById("particles"),
  ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motifs = createMotifPainter(ctx);
let accent = "224,208,220", sparks = [], lastSpark = 0;
export function setBackgroundScene(scene) {
  const hex = scene.display?.palette?.[1];
  if (/^#[\da-f]{6}$/i.test(hex || ""))
    accent = [1,3,5].map(i => Math.round(parseInt(hex.slice(i,i+2),16)*.5+127.5)).join(",");
  motifs.setScene(scene);
  if (reduced.matches) draw();
}
let width = 0,
  height = 0,
  points = [],
  pointer = { x: -1000, y: -1000 },
  frame = 0;
function resize() {
  width = innerWidth;
  height = innerHeight;
  const ratio = Math.min(devicePixelRatio, 1.5);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  points = Array.from({ length: Math.min(70, Math.floor(width / 20)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.2 + 0.3,
    speed: Math.random() * 0.1 + 0.03,
  }));
  if (reduced.matches) draw();
}
function draw(time=performance.now()) {
  ctx.clearRect(0, 0, width, height);
  motifs.draw(time,pointer,width,height,reduced.matches,accent);
  for (const p of points) {
    if (!reduced.matches) p.y = (p.y - p.speed + height) % height;
    const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
    ctx.fillStyle = `rgba(${accent},${d<170?.55:.17})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    if (d < 150 && !reduced.matches) {
      ctx.strokeStyle = `rgba(${accent},${0.13 * (1 - d / 150)})`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(pointer.x, pointer.y);
      ctx.stroke();
    }
  }
  if(!reduced.matches){
    sparks=sparks.filter(p=>time-p.born<700);
    for(const p of sparks){
      const age=(time-p.born)/700;
      ctx.fillStyle=`rgba(${accent},${(1-age)*.38})`;
      ctx.beginPath();ctx.arc(p.x+p.vx*age,p.y+p.vy*age,1.3*(1-age)+.2,0,Math.PI*2);ctx.fill();
    }
  }
}
function tick() {
  draw();
  frame = requestAnimationFrame(tick);
}
addEventListener("resize", resize);
addEventListener("pointermove", (e) => {
  pointer = { x: e.clientX, y: e.clientY };
  const now=performance.now();
  if(!reduced.matches && now-lastSpark>24){
    sparks.push({x:e.clientX,y:e.clientY,vx:(Math.random()-.5)*18,vy:-8-Math.random()*14,born:now});
    if(sparks.length>32)sparks.shift();lastSpark=now;
  }
  if(reduced.matches)draw();
  if (!reduced.matches)
    document.querySelector(".purple").style.transform =
      `translate(${(e.clientX / width - 0.5) * 45}px,${(e.clientY / height - 0.5) * 35}px)`;
});
document.addEventListener("pointerleave",()=>{pointer={x:-1000,y:-1000};if(reduced.matches)draw();});
document.addEventListener("visibilitychange", () => {
  cancelAnimationFrame(frame);
  if (!document.hidden && !reduced.matches) tick();
});
reduced.addEventListener("change", () => {
  cancelAnimationFrame(frame);
  if (!reduced.matches) tick();
  else draw();
});
resize();
if (!reduced.matches) tick();
