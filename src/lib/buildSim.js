const GAME = `<!doctype html><html><head><meta charset="utf-8"><title>Vesper Drift</title>
<style>html,body{margin:0;background:#07080d;overflow:hidden;font-family:system-ui,sans-serif;color:#e8eaff}canvas{display:block}#hud{position:fixed;left:14px;top:10px;font-size:14px;opacity:.85}</style></head>
<body><div id="hud"></div><canvas id="c"></canvas><script>
var c=document.getElementById('c'),x=c.getContext('2d'),hud=document.getElementById('hud');
function fit(){c.width=innerWidth;c.height=innerHeight}fit();onresize=fit;
var S=[],B=[],E=[],U=[],keys={},mx=null,pause=false,score=0,lives=3,wave=1,flash=0,multi=0,shield=0,speed=0,hi=0,i;
for(i=0;i<120;i++)S.push({x:Math.random()*c.width,y:Math.random()*c.height,z:0.3+Math.random()*1.7});
var P={x:c.width/2,y:c.height-80};
function shoot(){if(pause)return;var n=multi>0?3:1;for(var k=0;k<n;k++)B.push({x:P.x+(k-(n-1)/2)*14,y:P.y-18,vx:(k-(n-1)/2)*1.2});flash=5}
function spawn(){var n=4+wave*2;for(var k=0;k<n;k++)E.push({x:(k+1)*(c.width/(n+1)),y:-30-Math.random()*200,vy:.6+wave*.15})}
spawn();
onkeydown=function(e){keys[e.key]=1;if(e.key==='p'||e.key==='Escape')pause=!pause;if(e.key===' ')shoot()};
onkeyup=function(e){keys[e.key]=0};onmousemove=function(e){mx=e.clientX};onmousedown=shoot;
function upd(){if(pause)return;
S.forEach(function(s){s.y+=s.z;if(s.y>c.height){s.y=0;s.x=Math.random()*c.width}});
var sp=speed>0?1.6:1,dir=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);
if(dir)P.x+=dir*7*sp;else if(mx!==null)P.x+=(mx-P.x)*.15*sp;
P.x=Math.max(20,Math.min(c.width-20,P.x));
B.forEach(function(b){b.y-=11;b.x+=b.vx});
E.forEach(function(e){e.y+=e.vy;if(e.y>c.height+20){e.dead=1;lives--}
 if(Math.abs(e.x-P.x)<24&&Math.abs(e.y-P.y)<24){e.dead=1;if(shield>0)shield=0;else lives--}
 B.forEach(function(b){if(!b.dead&&!e.dead&&Math.abs(b.x-e.x)<18&&Math.abs(b.y-e.y)<18){b.dead=1;e.dead=1;score+=10;if(Math.random()<.18)U.push({x:e.x,y:e.y,t:Math.floor(Math.random()*3)})}})});
U.forEach(function(u){u.y+=2;if(Math.abs(u.x-P.x)<22&&Math.abs(u.y-P.y)<22){u.dead=1;if(u.t==0)multi=600;else if(u.t==1)shield=600;else speed=600}if(u.y>c.height)u.dead=1});
B=B.filter(function(b){return !b.dead&&b.y>-20});E=E.filter(function(e){return !e.dead});U=U.filter(function(u){return !u.dead});
multi--;shield--;speed--;
if(!E.length){wave++;spawn()}
if(lives<=0){hi=Math.max(hi,score);score=0;lives=3;wave=1;E=[];B=[];U=[];spawn()}}
function draw(){x.fillStyle='#07080d';x.fillRect(0,0,c.width,c.height);
S.forEach(function(s){x.fillStyle='rgba(180,190,255,'+(.25+s.z*.3)+')';x.fillRect(s.x,s.y,s.z*1.4,s.z*1.4)});
B.forEach(function(b){x.fillStyle='#9ad';x.fillRect(b.x-2,b.y,4,12)});
E.forEach(function(e){x.fillStyle='#e0566b';x.beginPath();x.moveTo(e.x,e.y+16);x.lineTo(e.x-16,e.y-12);x.lineTo(e.x+16,e.y-12);x.fill()});
U.forEach(function(u){x.fillStyle=['#fbbf24','#6ee7b7','#60a5fa'][u.t];x.beginPath();x.arc(u.x,u.y,8,0,7);x.fill()});
x.fillStyle='#7C83DB';x.beginPath();x.moveTo(P.x,P.y-20);x.lineTo(P.x-16,P.y+14);x.lineTo(P.x+16,P.y+14);x.fill();
if(flash>0){x.fillStyle='rgba(255,240,170,.9)';x.beginPath();x.arc(P.x,P.y-24,7,0,7);x.fill();flash--}
if(shield>0){x.strokeStyle='#6ee7b7';x.beginPath();x.arc(P.x,P.y,26,0,7);x.stroke()}}
(function f(){upd();draw();hud.textContent='Score '+score+'   Best '+hi+'   Lives '+lives+'   Wave '+wave+(multi>0?'   MULTI':'')+(pause?'   PAUSED':'');requestAnimationFrame(f)})();
<\/script></body></html>`;

export function runBuild(prompt, emit, speed = 1) {
  let n = 0;
  const id = () => 's' + (++n);
  const img = (t) => 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="#0b0c12"/><rect x="170" y="40" width="300" height="320" rx="16" fill="#12141d" stroke="#2a2d3d"/><text x="320" y="130" fill="#fff" font-family="sans-serif" font-size="34" text-anchor="middle">' + t + '</text><text x="320" y="165" fill="#8b90a8" font-family="sans-serif" font-size="13" text-anchor="middle">Break each wave before it breaks you.</text><rect x="200" y="290" width="240" height="34" rx="17" fill="#f2f2f2"/><text x="320" y="312" fill="#111" font-family="sans-serif" font-size="14" text-anchor="middle">Start</text></svg>');
  const step = (o) => ({ type: 'step', step: { id: id(), ...o } });
  const child = (to, o) => ({ type: 'child', to, step: { id: id(), ...o } });
  const files = (f) => ({ type: 'files', files: f });
  const Q = [
    [800, step({ kind: 'note', label: "I'll build this: " + prompt.slice(0, 90) + ". First I'm checking the project setup so the live preview works." })],
    [700, files({ 'AGENTS.md': { content: '# App Builder Workspace\n\nThe single source of truth for the sandbox contract. Read it fully before writing code.\n\n## Skills\n\nOpen the matching SKILL.md before you build.' } })],
    [100, step({ kind: 'read', label: 'Read file', detail: 'AGENTS.md', path: 'AGENTS.md' })],
    [1200, step({ kind: 'note', label: "This is a full game, so I'm reading the game, controls and UI skills before I scaffold it." })],
    [900, step({ kind: 'list', label: 'Listed 2 directories' })],
    [800, files({ '.grok/skills/building-games/SKILL.md': { content: '# building-games\n\nGame loop, waves, power-ups, score and pause.' }, '.grok/skills/controls/SKILL.md': { content: '# controls\n\nKeyboard and pointer controls with smooth ship movement.' } })],
    [100, { ...step({ id: 'g1', kind: 'skill', label: 'Loaded 2 skills', children: [] }) }],
    [500, child('g1', { kind: 'skill', label: 'Loaded skill', detail: 'building-games', path: '.grok/skills/building-games/SKILL.md' })],
    [500, child('g1', { kind: 'skill', label: 'Loaded skill', detail: 'controls', path: '.grok/skills/controls/SKILL.md' })],
    [1300, step({ id: 'e1', kind: 'explore', label: 'Explored', detail: '11 files, 1 directories, 2 searches', children: [] })],
    [500, child('e1', { kind: 'read', label: 'Read file', detail: 'scaffold.md' })],
    [500, child('e1', { kind: 'read', label: 'Read file', detail: 'audio.md' })],
    [500, child('e1', { kind: 'read', label: 'Read file', detail: 'game-feel-juice.md' })],
    [500, child('e1', { kind: 'read', label: 'Read file', detail: 'package.json', path: 'package.json' })],
    [600, files({ 'package.json': { content: '{\n  "name": "vesper-drift",\n  "private": true,\n  "scripts": { "dev": "vite" }\n}' } })],
    [900, step({ kind: 'note', label: 'Scaffolding the game config and HUD, then writing the main loop.' })],
    [700, files({ 'src/game/config.js': { content: '// Vesper Drift tuning\nexport const CONFIG = {\n  lives: 3,\n  waveGrowth: 2,\n  powerUpChance: 0.18,\n  powerUpFrames: 600,\n  shipSpeed: 7,\n};' } })],
    [100, step({ kind: 'edit', label: 'Edited', detail: 'src/game/config.js', add: 8, del: 0, path: 'src/game/config.js' })],
    [1600, files({ 'src/ui/hud.js': { content: '// HUD text\nexport function hudText(s) {\n  return "Score " + s.score + "   Best " + s.hi + "   Lives " + s.lives + "   Wave " + s.wave;\n}' } })],
    [100, step({ kind: 'edit', label: 'Edited', detail: 'src/ui/hud.js', add: 4, del: 0, path: 'src/ui/hud.js' })],
    [2200, files({ 'index.html': { content: GAME } })],
    [100, step({ kind: 'edit', label: 'Edited', detail: 'index.html', add: 62, del: 0, path: 'index.html' })],
    [1500, step({ kind: 'cmd', label: 'Ran command', detail: 'Run smoke test for waves and lives' })],
    [2000, step({ kind: 'cmd', label: 'Ran command', detail: 'Measure screenshot luminance for contrast' })],
    [1800, step({ kind: 'cmd', label: 'Ran command', detail: 'Crop menu cards from smoke screenshots' })],
    [900, files({ 'screenshots/menu-crop.png': { src: img('Vesper Drift') }, 'screenshots/menu-mobile-crop.png': { src: img('Vesper Drift') } })],
    [100, step({ id: 'v1', kind: 'image', label: 'Viewed 2 images', children: [] })],
    [500, child('v1', { kind: 'image', label: 'Viewed image', detail: 'menu-crop.png', path: 'screenshots/menu-crop.png' })],
    [500, child('v1', { kind: 'image', label: 'Viewed image', detail: 'menu-mobile-crop.png', path: 'screenshots/menu-mobile-crop.png' })],
    [1800, step({ kind: 'cmd', label: 'Ran command', detail: 'Verify movement, shooting and pause' })],
    [1400, step({ kind: 'cmd', label: 'Ran command', detail: 'Check power-ups: multi-shot, shield, speed' })],
    [1500, step({ kind: 'gen', label: 'Generated 2 images' })],
    [900, { type: 'done', message: 'Building Vesper Drift: a top-down shooter with waves, power-ups and a local high score board. The overlay stays quiet; the canvas carries the action.' }],
  ];
  let i = 0;
  let timer;
  const next = () => {
    if (i >= Q.length) return;
    const [d, o] = Q[i++];
    timer = setTimeout(() => { emit(o); next(); }, d / speed);
  };
  next();
  return () => clearTimeout(timer);
}