/* Browser controls and fixed-step clock. The simulation and painter are stand-alone modules. */
(() => {
'use strict';
const E=Tidewell,$=id=>document.getElementById(id),canvas=document.querySelector('canvas'),cab=document.querySelector('main');
const ctx=canvas.getContext('2d',{alpha:false}),view=WellArt.artist(ctx);
const copy={
 title:['潮井','Tidewell'], intro:['借金色浮台向上跳，靠近铜轮关闭两道水闸，再从发光的井口逃离。','Ride the brass lifts. Walk up to both valve wheels, then climb out through the lit arch.'],
 a:['水闸 A','Gate A'],b:['水闸 B','Gate B'],climb:['攀升','Climb'],time:['用时','Time'],drops:['落水','Falls'],
 move:['移动','Move'],jump:['跳跃','Jump'],pause:['暂停','Pause'],start:['开始攀登','Start'],resume:['继续','Resume'],retry:['再爬一次','Play again'],
 tip:['落水后会回到最近落脚的干台，已关的闸会保留。','Water returns you to the last dry ledge. Closed gates stay shut.'],
 playDemo:['通关演示','Demo'],take:['接手操作','Take over'],demoTag:['演示中 · 按键接手','Demo · move to take over'],back:['返回未关的水闸','Go to missing valve'],
 locked:['待关闭','Open'],closed:['已关闭','Closed'],won:['登顶成功','Out of the well'],demoWon:['演示完成','Demo complete'],
 pauseTitle:['已暂停','Paused'],pauseText:['水位和浮台都已暂停，继续时从原处出发。','The tide and lifts are still. Continue from this exact step.'],
 resumeDemo:['继续演示','Resume demo'],again:['自己试试','Your turn'],reset:['重新开始','Restart'],snap:['保存游戏画面','Save a frame'],
 padL:['向左移动','Move left'],padR:['向右移动','Move right'],area:['竖井平台跳跃。左右移动，空格跳跃，P 暂停。','Climb the well. Use arrows to move, Space to jump and P to pause.'],
 desk:['游戏仪表','Game status'],game:['潮井游戏区','Tidewell stage'],controls:['触屏操作','Touch controls']
};
const notes={'回到干台 · 重新起跳':'Dry ledge · try again','靠近铜轮，关闭 A 闸':'Walk to valve A','靠近铜轮，关闭 B 闸':'Walk to valve B','双闸已闭 · 向井口出发':'Both shut · reach the arch','A 闸已闭 · 潮水回落':'A shut · water recedes','B 闸已闭 · 潮水回落':'B shut · water recedes','出口上锁 · 还有水闸未关':'Exit locked · close both gates','走到铜轮旁关闭水闸':'Walk up to the valve wheel'};
let en=false,mode='ready',demo=false,s=E.create(),bank=0,previous=performance.now(),kept=0,jumpEdge=false;
let lastHud='',lastPose='',lastDraw=0;
const keys=new Map(),fingers=new Map(),pad=[...document.querySelectorAll('[data-key]')];
const expand=route=>route.segments.flatMap(([n,b])=>Array(n).fill(b));
const primary=expand(WellReplay);
let replay=primary;
const tr=k=>copy[k][Number(en)],pick=(a,b)=>en?b:a;
const codes=new Map([['ArrowLeft',1],['KeyA',1],['ArrowRight',2],['KeyD',2],['Space',4],['ArrowUp',4],['KeyW',4]]);
function face(name,icon,word){
 const b=$(name);b.querySelector('use').setAttribute('href','#'+icon);b.querySelector('span').textContent=word;
}
function fixedText(){
 document.documentElement.lang=en?'en':'zh-CN';document.title=pick('潮井 · TIDEWELL','Tidewell · 潮井');
 for(const el of document.querySelectorAll('[data-t]'))el.textContent=tr(el.dataset.t);
 $('lang').textContent=pick('EN','中');$('lang').setAttribute('aria-label',pick('Switch to English','切换为中文'));
 for(const k of ['reset','snap']){$(k).setAttribute('aria-label',tr(k));$(k).title=tr(k)}
 pad.forEach((b,i)=>b.setAttribute('aria-label',tr(['padL','padR','jump'][i])));
 for(const [el,k]of [[canvas,'area'],[document.querySelector('.desk'),'desk'],[document.querySelector('.stage'),'game'],[document.querySelector('.touch'),'controls']])el.setAttribute('aria-label',tr(k));
 $('demoTag').textContent=tr('demoTag');$('backGate').textContent=tr('back');lastHud='';lastPose='';
}
function clock(k){const sec=Math.floor(k/120);return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
function hud(){
 const token=[mode,demo,en,s.gates,s.deaths,s.blocked,!!s.noticeLeft,s.notice].join('/');
 if(lastHud!==token){
  lastHud=token;cab.dataset.state=mode;
  for(const [id,bit] of [['valveA',1],['valveB',2]]){
   const el=$(id),closed=!!(s.gates&bit);
   el.classList.toggle('closed',closed);
   el.querySelector('use').setAttribute('href',closed?'#check':'#gear');
   el.querySelector('span').textContent=tr(closed?'closed':'locked');
   el.setAttribute('aria-label',tr(bit===1?'a':'b')+' '+tr(closed?'closed':'locked'));
  }
  $('fails').textContent=s.deaths;
  const playing=mode==='play',paused=mode==='paused',won=mode==='won';
  face('mainBtn',playing?'pause':'play',tr(playing?'pause':paused?'resume':won?'retry':'start'));
  face('demoBtn',demo&&!won?'play':'demo',tr(demo&&!won?'take':'playDemo'));
  $('demoTag').hidden=!(demo&&playing);$('overlay').hidden=!(paused||won);
  $('backGate').hidden=!(playing&&s.blocked&&s.gates!==3);
  $('notice').hidden=!(s.noticeLeft&&playing);
  $('notice').textContent=en?(notes[s.notice]||s.notice):s.notice;
  if(paused||won){
   $('modalTitle').textContent=tr(paused?'pauseTitle':demo?'demoWon':'won');
   const elapsed=(s.k/120).toFixed(3);
   $('modalText').textContent=paused?tr('pauseText'):pick('两道闸门全部关闭\n'+elapsed+' 秒  ·  落水 '+s.deaths+' 次','Both gates closed\n'+elapsed+' s  ·  '+s.deaths+' falls');
   $('modalBtn').textContent=tr(paused?(demo?'resumeDemo':'resume'):demo?'again':'retry');
  }
 }
 const signature=Math.floor(s.k/120)+'/'+s.best;
 if(signature!==lastPose){
  lastPose=signature;$('clock').textContent=clock(s.k);
  const rise=E.D[0].base-E.D[s.best].base;
  $('alt').textContent=(rise/100).toFixed(1)+' m';$('progress').style.width=(100*rise/(E.D[0].base-E.D.at(-1).base))+'%';
 }
}
function clear(){keys.clear();fingers.clear();kept=0;jumpEdge=false;for(const el of pad)el.classList.remove('held')}
function held(){let m=0;for(const x of keys.values())m|=x;for(const x of fingers.values())m|=x;kept=m;
 for(const el of pad)el.classList.toggle('held',!!(m&+el.dataset.key))}
function sync(){previous=performance.now();bank=0;lastHud='';lastPose='';hud();paint(previous)}
function fresh(autoplay=false,watch=false,route=primary){replay=route;s=E.create();mode=autoplay?'play':'ready';demo=watch;clear();sync()}
function toggle(){
 if(mode==='play'){mode='paused';clear();sync()}
 else if(mode==='paused'){mode='play';sync()}
 else fresh(true,false);
}
function take(){demo=false;if(mode==='paused')mode='play';sync()}
function begin(bit){
 if(mode==='paused'||mode==='won')return false;
 if(mode==='ready'){mode='play';sync()}
 if(demo)take();
 if(bit===E.JUMP)jumpEdge=true;
 return true;
}
function paint(now){
 const idle=mode==='ready'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 view.paint(s,idle?now/1000:s.k/120,{ready:mode==='ready',en});
}
function loop(now){
 const seconds=Math.max(0,Math.min(.2,(now-previous)/1000));previous=now;
 if(mode==='play'){
  bank+=seconds*120;
  while(bank+1e-8>=1&&mode==='play'){
   const bits=demo?(replay[s.k]??0):kept|(jumpEdge?E.JUMP:0);jumpEdge=false;
   E.step(s,bits);bank-=1;
   if(s.won){mode='won';clear();bank=0}
   else if(demo&&s.k>=replay.length){demo=false;mode=s.blocked?'play':'paused';clear()}
  }
  hud();paint(now);
 }else if(mode==='ready'&&now-lastDraw>40){paint(now);lastDraw=now}
 requestAnimationFrame(loop)
}
$('mainBtn').onclick=toggle;$('modalBtn').onclick=toggle;$('reset').onclick=()=>fresh(false,false);
$('demoBtn').onclick=()=>{if(demo&&mode!=='won')take();else fresh(true,true)};
$('lang').onclick=()=>{en=!en;fixedText();hud();paint(performance.now())};
$('backGate').onclick=()=>{if(E.returnToGate(s)){clear();sync()}};
$('snap').onclick=()=>{
 const name='tidewell-'+String(s.k).padStart(5,'0')+'.png';
 canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)},'image/png')
};
addEventListener('keydown',ev=>{
 if(ev.ctrlKey||ev.altKey||ev.metaKey)return;
 if(['KeyP','Escape'].includes(ev.code)){if(!ev.repeat&&(mode==='play'||mode==='paused'))toggle();ev.preventDefault();return}
 if(ev.code==='KeyR'){if(!ev.repeat)fresh(false,false);ev.preventDefault();return}
 if(ev.code==='KeyG'&&s.blocked&&mode==='play'){E.returnToGate(s);clear();sync();return}
 const b=codes.get(ev.code);if(!b)return;
 if(ev.code==='Space'&&ev.target.closest('button')&&(mode==='paused'||mode==='won'||(mode==='ready'&&ev.target.matches(':focus-visible'))))return;
 ev.preventDefault();if(ev.repeat)return;
 if(begin(b)){keys.set(ev.code,b);held()}
});
addEventListener('keyup',ev=>{if(codes.has(ev.code)){keys.delete(ev.code);held()}});
for(const el of pad){
 el.addEventListener('pointerdown',ev=>{
  ev.preventDefault();const b=+el.dataset.key;
  if(begin(b)){el.setPointerCapture(ev.pointerId);fingers.set(ev.pointerId,b);held()}
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,ev=>{fingers.delete(ev.pointerId);held()});
 el.addEventListener('contextmenu',e=>e.preventDefault());
}
function inactive(){clear();if(mode==='play')toggle()}
addEventListener('blur',inactive);document.addEventListener('visibilitychange',()=>{if(document.hidden)inactive()});
fixedText();sync();
// An evidence link chooses a sequence of keys only. It cannot change the simulation state.
const example=location.hash.slice(1);
if(Object.hasOwn(WellReplay.cases,example))fresh(true,true,expand(WellReplay.cases[example]));
else if(example==='demo')fresh(true,true);
requestAnimationFrame(loop);
})();
