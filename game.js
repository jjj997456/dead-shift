const cv=document.getElementById('c'),g=cv.getContext('2d'),dark=document.createElement('canvas'),d=dark.getContext('2d');
dark.width=960;dark.height=600;g.imageSmoothingEnabled=false;
const sheet=new Image();sheet.src='assets/sheet.png';
const W=1600,H=1100,HOUR=30;
const rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function spr(n,x,y,s=1,flip){const [sx,sy,w,h]=SPR[n];g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(sheet,sx,sy,w,h,-w*s/2,-h*s/2,w*s,h*s);g.restore()}
function load(){try{return JSON.parse(localStorage.deadshift)}catch(e){}}
function store(){try{localStorage.deadshift=JSON.stringify({night,up,inv,best})}catch(e){}}

const NOTES=[
'Смена 1. «Если свет погаснет, не стой на месте. Оно не любит фонари».',
'Смена 2. «Генератор глохнет не сам. Я видел следы на крышке».',
'Смена 3. «Ключ от склада прячу у машины. Хозяину не говорите».',
'Смена 4. «Оно носило мою куртку. Мою старую синюю куртку».',
'Смена 5. «Колонки пустые двадцать лет. Кто тогда приезжает в 3:00?»',
'Смена 6. «Охранники не увольняются. Они остаются за забором».'];
const GEN={x:330,y:620},SHOP={x:800,y:330},SHED={x:1330,y:300};
const solids=[[630,230,340,210],[250,580,150,90],[740,610,70,70],[900,610,70,70],[1080,800,170,70],[1285,250,90,110]];
const trees=[];for(let x=40;x<W;x+=130){trees.push([x,60+rnd(-20,20)],[x,H-90+rnd(-20,20)])}
for(let y=200;y<H-150;y+=140)trees.push([50,y],[W-50,y]);
const lamps=[[560,520],[1060,520]];

let night,up,inv,best,p,foes,items,t,power,broken,battery,lit,mode='menu',msg='',msgT=0,event,eventDone;
const keys={},mouse={x:600,y:300};
const say=(s,sec=4)=>{msg=s;msgT=sec};
function newGame(cont){const s=cont&&load();night=s?s.night:1;up=s?s.up:0;best=load()?.best||0;inv=s?s.inv:{fuel:1,food:1,med:0,gear:0,metal:0};startNight()}
function spot(){let o;do o={x:rnd(120,W-120),y:rnd(160,H-160)};while(solids.some(([x,y,w,h])=>o.x>x-40&&o.x<x+w+40&&o.y>y-40&&o.y<y+h+40));return o}
function startNight(){
 p={x:800,y:540,hp:4,st:100,inv:0,dir:0,walk:0,key:false};foes=[];items=[];t=0;power=70;broken=false;battery=100;lit=true;eventDone=false;
 event=['blackout','supply','pair','fog'][Math.random()*4|0];
 for(const [type,n] of [['fuel',3],['food',3],['med',1],['gear',2],['metal',3],['light',2]])for(let i=0;i<n;i++)items.push({type,...spot()});
 items.push({type:'key',x:1170,y:910},{type:'note',...spot()});
 mode='play';store();say('Ночь '+night+'. Следи за генератором и доживи до 06:00.',6)}
function addFoe(){const side=Math.random()<.5;foes.push({x:side?100:W-100,y:rnd(150,H-150),stun:0,away:0,a:0})}

function use(){
 const near=items.find(i=>dist(p,i)<50);
 if(near){items.splice(items.indexOf(near),1);
  if(near.type==='light'){battery=Math.min(100,battery+50);say('Батарея фонаря заряжена')}
  else if(near.type==='key'){p.key=true;say('Ключ от склада (дверь справа вверху)')}
  else if(near.type==='note')say(NOTES[(night-1)%NOTES.length],9);
  else{inv[near.type]++;say('Подобрано: '+{fuel:'топливо',food:'еда',med:'аптечка',gear:'шестерня',metal:'металл'}[near.type],2)}
  return}
 if(dist(p,GEN)<130){
  if(broken){if(inv.gear){inv.gear--;broken=false;say('Генератор починен')}else say('Нужна шестерня')}
  else if(inv.fuel){inv.fuel--;power=Math.min(100,power+45);say('Генератор заправлен')}else say('Нет топлива. Ищи красные канистры')}
 else if(dist(p,SHED)<110){if(p.key){p.key=false;inv.fuel+=2;inv.med++;inv.gear++;say('Склад открыт: 2 канистры, аптечка, шестерня')}else say('Заперто. Нужен ключ')}
 else if(dist(p,{x:800,y:450})<110){const cost=3+up*2;if(up>=3)say('Заправка улучшена полностью');else if(inv.metal>=cost){inv.metal-=cost;up++;say('Улучшение '+up+': свет ярче, расход топлива меньше')}else say('Для улучшения нужно металла: '+cost)}}

onkeydown=e=>{keys[e.code]=true;if(e.code==='Space')e.preventDefault();
 if(mode==='menu'){if(e.code==='Enter')newGame(false);if(e.code==='KeyC'&&load())newGame(true);return}
 if(mode==='dead'){if(e.code==='Enter')mode='menu';return}
 if(mode==='win'){if(e.code==='Enter')startNight();return}
 if(e.code==='KeyP')mode=mode==='pause'?'play':'pause';
 if(mode!=='play'||e.repeat)return;
 if(e.code==='KeyE')use();
 if(e.code==='KeyF')lit=!lit;
 if(e.code==='Digit1'&&inv.food){inv.food--;p.st=100;p.hp=Math.min(4,p.hp+1);say('Перекус: силы восстановлены',2)}
 if(e.code==='Digit2'&&inv.med){inv.med--;p.hp=4;say('Здоровье восстановлено',2)}};
onkeyup=e=>keys[e.code]=false;onblur=()=>{for(const k in keys)keys[k]=false;if(mode==='play')mode='pause'};
onmousemove=e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)*960/r.width;mouse.y=(e.clientY-r.top)*600/r.height};

const cam=()=>({x:Math.max(0,Math.min(W-960,p.x-480)),y:Math.max(0,Math.min(H-600,p.y-300))});
function move(o,dx,dy){for(const [ax,ay] of [[dx,0],[0,dy]]){const x=o.x+ax,y=o.y+ay;if(x>80&&x<W-80&&y>110&&y<H-110&&!solids.some(([sx,sy,w,h])=>x>sx-15&&x<sx+w+15&&y>sy-15&&y<sy+h+15)){o.x=x;o.y=y}}}
const powered=()=>!broken&&power>0&&!(event==='blackout'&&t>HOUR*3&&t<HOUR*3+20);
function update(dt){
 t+=dt;msgT-=dt;p.inv-=dt;
 if(t>=HOUR*6){best=Math.max(best,night);night++;mode='win';store();return}
 let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
 const moving=dx||dy,run=moving&&(keys.ShiftLeft||keys.ShiftRight)&&p.st>1,l=Math.hypot(dx,dy)||1,v=(run?250:150)*dt;
 p.st=Math.max(0,Math.min(100,p.st+(run?-30:12)*dt));
 if(moving){move(p,dx/l*v,dy/l*v);p.walk+=dt*(run?14:9);p.dir=dx>0?1:dx<0?3:dy<0?2:0}
 if(!broken)power=Math.max(0,power-dt*(1+night*.12-up*.2));
 if(lit)battery=Math.max(0,battery-dt*.7);
 if(!broken&&Math.random()<dt*(.006+night*.002)&&t>25){broken=true;say('Генератор сломался!')}
 if(!eventDone&&t>HOUR*3){eventDone=true;
  if(event==='supply'){for(const type of['fuel','food','gear'])items.push({type,x:800+rnd(-200,200),y:540});say('Кто-то оставил припасы у заправки...')}
  else if(event==='pair'){addFoe();say('Ты слышишь шаги. Их двое.')}
  else say(event==='fog'?'Сгущается туман':'Всё гаснет на 20 секунд!')}
 if(t>15&&foes.length<1+(night>2)+(night>5))addFoe();
 const c=cam(),aim=Math.atan2(mouse.y+c.y-p.y,mouse.x+c.x-p.x);
 for(const f of foes){
  const a=Math.atan2(p.y-f.y,p.x-f.x),r=dist(f,p);
  const da=Math.atan2(Math.sin(a+Math.PI-aim),Math.cos(a+Math.PI-aim));
  const beam=lit&&battery>0&&r<270&&Math.abs(da)<.45;
  if(beam){f.stun+=dt;battery=Math.max(0,battery-dt*3)}else f.stun=Math.max(0,f.stun-dt);
  if(f.stun>1.5){f.away=5;f.stun=0;say('Существо отступает от света',2)}
  f.away-=dt;
  let s=(65+night*9)*(powered()?1:1.35)*(beam?.3:1),h=a;
  if(f.away>0){h=a+Math.PI;s=170}
  f.a=h;move(f,Math.cos(h)*s*dt,0);move(f,0,Math.sin(h)*s*dt);
  if(r<34&&p.inv<=0&&f.away<=0){p.hp--;p.inv=1.5;f.away=2.5;
   if(p.hp<=0){best=Math.max(best,night-1);mode='dead';store()}}}}

function text(s,x,y,size=18,col='#d8ccdc',al='left'){g.font=`bold ${size}px monospace`;g.textAlign=al;g.fillStyle='#000';g.fillText(s,x+2,y+2);g.fillStyle=col;g.fillText(s,x,y)}
function tile(n,x,y,w,h){const [sx,sy,sw,sh]=SPR[n];for(let i=0;i<w;i+=96)for(let j=0;j<h;j+=96){const cw=Math.min(96,w-i),ch=Math.min(96,h-j);g.drawImage(sheet,sx,sy,sw*cw/96,sh*ch/96,x+i,y+j,cw,ch)}}
function world(){
 const c=cam();g.save();g.translate(-c.x|0,-c.y|0);
 tile('dirt',0,0,W,H);tile('grass',0,0,W,192);tile('grass',0,H-192,W,192);tile('stone',480,440,640,288);tile('road',0,768,W,96);tile('floor',1248,360,192,96);
 for(const i of items)spr(i.type,i.x,i.y+Math.sin(t*3+i.x)*3,.6);
 const list=[[440,()=>spr('gas',800,318)],[360,()=>spr('door',SHED.x,SHED.y,.8)],[670,()=>spr('gen',GEN.x,GEN.y)],[680,()=>spr('pump',775,572)],[680,()=>spr('pump',935,572)],[870,()=>spr('car',1165,815)],[520,()=>spr('sign',450,473)]];
 for(const [x,y] of trees)list.push([y+100,()=>spr('pine',x,y,.9)]);
 for(const [x,y] of lamps)list.push([y+70,()=>spr('lamp',x,y)]);
 for(const f of foes){const fr=Math.abs(Math.cos(f.a))>.6?['e1','e2','e3'][(t*5|0)%3]:'e0';list.push([f.y+20,()=>spr(fr,f.x,f.y-30,.85,Math.cos(f.a)<0&&fr!=='e0')])}
 const moving=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>keys[k]);
 const side=moving&&(p.dir===1||p.dir===3);
 if(p.inv<=0||(p.inv*10|0)%2)list.push([p.y+20,()=>spr(side?'r'+(p.walk|0)%5:'h'+p.dir,p.x,p.y-22,.8,side&&p.dir===3)]);
 list.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());g.restore();
 // темнота и свет
 d.globalCompositeOperation='source-over';d.clearRect(0,0,960,600);d.fillStyle=`rgba(3,2,8,${event==='fog'&&t>HOUR*3?.96:.92})`;d.fillRect(0,0,960,600);
 d.globalCompositeOperation='destination-out';
 const glow=(x,y,r)=>{x-=c.x;y-=c.y;const q=d.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#000');q.addColorStop(1,'transparent');d.fillStyle=q;d.beginPath();d.arc(x,y,r,0,7);d.fill()};
 glow(p.x,p.y-20,110);
 if(powered()){for(const [x,y] of lamps)glow(x+10,y-30,190+up*40);glow(800,380,230+up*40);glow(GEN.x,GEN.y,130)}
 if(lit&&battery>0){const x=p.x-c.x,y=p.y-c.y-10,a=Math.atan2(mouse.y-y,mouse.x-x),q=d.createRadialGradient(x,y,20,x,y,320);q.addColorStop(0,'#000');q.addColorStop(1,'transparent');d.fillStyle=q;d.beginPath();d.moveTo(x,y);d.arc(x,y,320,a-.45,a+.45);d.fill()}
 g.drawImage(dark,0,0);
 g.fillStyle='#ff2b3a';for(const f of foes){g.fillRect(f.x-c.x-8,f.y-c.y-66,4,4);g.fillRect(f.x-c.x+4,f.y-c.y-66,4,4)}}
function hud(){
 for(let i=0;i<4;i++)spr(i<p.hp?'heart':'noheart',34+i*42,32,.8);
 const bar=(y,v,col,n)=>{g.fillStyle='#1b1826';g.fillRect(14,y,160,12);g.fillStyle=col;g.fillRect(14,y,1.6*v,12);text(n,182,y+11,14)};
 bar(62,p.st,'#e0a530','силы');bar(82,battery,'#cfd8ff','фонарь');bar(102,power,powered()?'#4fb06a':'#b8303c',broken?'СЛОМАН':'генератор');
 text(`0${t/HOUR|0}:${String((t%HOUR*2)|0).padStart(2,'0')}`,940,36,30,'#d8ccdc','right');text('Ночь '+night,940,60,16,'#9a8aa4','right');
 [['fuel','E'],['food','1'],['med','2'],['gear','E'],['metal','E']].forEach(([n,k],i)=>{const x=322+i*66;g.fillStyle='#14111dcc';g.fillRect(x,530,60,60);spr(n,x+30,558,.6);text(inv[n],x+56,586,16,'#fff','right');text(k,x+4,543,11,'#9a8aa4')});
 if(p.key)spr('key',690,560,.8);
 if(msgT>0)text(msg,480,510,16,'#ffe2a8','center')}
function screen(title,lines){g.fillStyle='#07060ae8';g.fillRect(0,0,960,600);text(title,480,130,56,'#c92f3c','center');lines.forEach((s,i)=>text(s,480,210+i*34,18,'#d8ccdc','center'))}
let last=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(mode==='menu'){g.clearRect(0,0,960,600);screen('DEAD SHIFT',['Ты ночной охранник заброшенной заправки. Доживи до 06:00.','','WASD: ходить    Shift: бежать    мышь: светить    F: фонарь','E: взять, заправить, чинить, улучшить (у двери магазина)','1: еда    2: аптечка    P: пауза','',"Enter: новая игра"+(load()?'    C: продолжить':''),'Рекорд пережитых ночей: '+(load()?.best||0)]);spr('e0',120,450,1.5);spr('h0',840,460,1.5)}
 else{if(mode==='play')update(dt);world();hud();
  if(mode==='pause')screen('Пауза',['P: продолжить']);
  if(mode==='dead')screen('Смена окончена',['Оно добралось до тебя на ночи '+night,'','Enter: в меню']);
  if(mode==='win')screen('06:00',['Ты пережил ночь '+(night-1),'Следующая будет тяжелее.','','Enter: начать ночь '+night])}
 requestAnimationFrame(loop)}
sheet.onload=()=>requestAnimationFrame(loop);
