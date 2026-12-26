'use strict';
// Replays drive the same engine as the canvas. No coordinates, gates or times are injected.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../engine.js');
const F = require('../lift.js');
const main = require('../replay.js');
const negatives = require('./locked.json');
const input = require('../../02-input/level.json');
const evidence = path.join(__dirname,'../../evidence');
const emit = process.argv.includes('--write');
const hz = input.tickRate;
const fmt = n => Number(n.toFixed(4));
function check(label, value) { assert.ok(value,label); }
function close(a,b,label,tol=1e-6){ check(label+' ('+a+' vs '+b+')',Math.abs(a-b)<=tol) }
function log(label,fields){console.log('PASS '+label+' | '+fields)}
function decode(route) {
  const masks=[];
  for(const [n,mask] of route.segments) {
    check('valid repeat',Number.isInteger(n)&&n>0&&n<=5000);
    check('valid input',Number.isInteger(mask)&&mask>=0&&mask<=7);
    for(let i=0;i<n;i++)masks.push(mask);
  }
  assert.equal(masks.length,route.ticks);
  return masks;
}
assert.deepEqual(E.L,input,'offline level must match the supplied design');
assert.deepEqual(main.cases,negatives,'browser and command-line negative controls must agree');
assert.equal(hz,120); assert.equal(E.dt,1/hz);
assert.deepEqual(input.viewport,[480,640]); assert.equal(input.depth,1632);
assert.equal(E.D.length,17);assert.deepEqual(E.D.map(d=>d.id),Array.from({length:17},(_,i)=>i));
assert.deepEqual(E.D.filter(d=>d.kind==='lift').map(d=>d.id),[3,7,13]);
assert.deepEqual(E.D.filter(d=>d.kind==='gate').map(d=>[d.id,d.bit]),[[4,1],[10,2]]);
assert.deepEqual(E.snapshot(E.create()),[0,0,0,108,1510,1591,0,0,0,0]);
for(const d of E.D)check('deck bounds',d.left>=28&&d.right<=452&&d.left<d.right);
log('level','17 decks / lifts 3,7,13 / gates 4,10 / exit 16 / JSON matches');

const keys=decode(main);
function until(tick) {
  const s=E.create();
  for(let i=0;i<tick;i++)E.step(s,keys[i]);
  return s;
}
function run(masks,rate) {
  const s=E.create(),rows=[],traces=[],riding=[0,0,0];
  const lifted=[3,7,13];
  let bank=0,frame=0,consumed=0,maxError=0;
  while(consumed<masks.length) {
    bank+=hz/rate; frame++;
    while(bank>=1 && consumed<masks.length) {
      const old=s.on,oldY=s.y,mask=masks[consumed++];
      E.step(s,mask);bank--;
      assert.equal(s.k,consumed,'early terminal state');
      check('shaft boundary',s.x>=37&&s.x<=443);
      check('camera range',s.cam>=-104&&s.cam<=992);
      check('player in view on recorded route',s.y-s.cam>=54&&s.y-s.cam<=640);
      if(lifted.includes(s.on)) {
        riding[lifted.indexOf(s.on)]++;
        assert.notEqual(s.checkpoint,s.on,'a moving deck cannot be a checkpoint');
        maxError=Math.max(maxError,Math.abs(s.y-E.top(s.on,s.k)));
      }
      if(lifted.includes(old)&&(mask&E.JUMP)) {
        assert.equal(s.on,-1,'launch must detach from a lift immediately');
        close(s.y,oldY+(-485+1000/120)/120,'first free-flight step');
      }
      const row=E.snapshot(s);
      rows.push(row);
      traces.push([...row,s.x,s.y,s.vx,s.vy,s.water,s.cam,s.waterPause,s.safeTicks,s.best]);
    }
  }
  return {s,rows,traces,frame,riding,maxError};
}
const run30=run(keys,30),run60=run(keys,60),run120=run(keys,120);
for(const [rate,result] of [[30,run30],[60,run60],[120,run120]]) {
  assert.deepEqual(result.traces,run120.traces);
  assert.deepEqual(result.s.events,run120.s.events);
  const {s,frame}=result;
  assert.equal(s.k,2803);assert.equal(s.won,true);assert.equal(s.on,16);
  assert.equal(s.gates,3);assert.equal(s.deaths,0);assert.deepEqual(s.gateTicks,[838,1914]);
  assert.deepEqual(s.events.filter(e=>e.type==='jump').map(e=>e.id),Array.from({length:16},(_,i)=>i));
  assert.deepEqual(s.events.filter(e=>e.type==='land').map(e=>e.id),Array.from({length:16},(_,i)=>i+1));
  assert.deepEqual(s.events.at(-1),{type:'win',tick:2803,id:16});
  log(rate+' Hz','frames='+frame+' steps='+s.k+' time='+(s.k/hz).toFixed(3)+'s jumps=16 gates='+s.gateTicks+' falls='+s.deaths+' win='+s.won);
}
const {s:win,riding,maxError,rows}=run120;
check('real lift rides',riding.every(n=>n>30)); assert.equal(maxError,0);
const final=E.snapshot(win);
E.step(win,7);assert.deepEqual(E.snapshot(win),final);assert.equal(E.returnToGate(win),false);
log('trajectory','all 2803 steps identical / camera in [-104,992] / lift ticks='+riding+' max foot error='+maxError+' px');
assert.equal(F.crossing(374,344,360,359),null);
assert.equal(F.crossing(348,370,360,358),0.5);
assert.equal(F.crossing(360,360,360,360),null);
for(const [i,expected] of [360,312,360,408,360].entries())close(E.top(13,i*120),expected,'lift 13');
log('one-way decks','upward pass / first downward intersection 0.5 / jump detaches');

const locked=[];
for(const [name,gates,tick,target,dir] of [['locked',0,2804,4,E.LEFT],['skipA',2,2803,4,E.LEFT],['skipB',1,2803,10,E.RIGHT]]) {
  const {s}=run(decode(negatives[name]),60);
  assert.equal(s.on,16);assert.equal(s.won,false);assert.equal(s.blocked,true);
  assert.deepEqual(s.events.at(-1),{type:'locked',tick,gates});
  locked.push({name,exit:E.snapshot(s),event:s.events.at(-1)});
  for(let i=0;i<20;i++)E.step(s,0);
  assert.equal(s.events.filter(e=>e.type==='locked').length,1,'do not repeat the warning every step');
  assert.equal(E.returnToGate(s),true);assert.equal(s.on,target);assert.equal(s.gates,gates);
  check('return leaves dry clearance',s.water-s.y>=154-1e-6);
  assert.equal(E.returnToGate(s),false);
  for(let i=0;i<20;i++)E.step(s,dir);
  assert.equal(s.gates,gates|E.D[target].bit,'the returned gate must be playable');
  for(let i=0;i<80;i++)E.step(s,0);
  assert.equal(s.events.filter(e=>e.type==='gate'&&e.id===target).length,1);
  locked.at(-1).afterReturn=E.snapshot(s);
  log(name,'exit tick='+tick+' gates='+gates+' locked=true return='+target+' then gates='+s.gates);
}
const repeat=until(838);
const waterAfterGate=repeat.waterBase;
for(let i=0;i<60;i++)E.step(repeat,0);
close(repeat.waterBase,waterAfterGate,'gate grants a single drop, followed by a 60-tick pause');
assert.equal(repeat.events.filter(e=>e.type==='gate').length,1);
const from=until(837);
close(waterAfterGate-from.waterBase+((from.waterBase-E.D[from.best].base>300?47:0)+11.5)/120,90,'gate water drop');
log('valve latch','one event / 90 px relief / 60 ticks of base pause');
const recoveries=[];
for(const [start,tick,deck,gates] of [[0,956,0,0],[858,4219,4,1],[1925,5490,10,3]]) {
  const s=until(start);
  while(!s.deaths&&s.k<7000)E.step(s,0);
  assert.equal(s.k,tick);assert.equal(s.deaths,1);assert.equal(s.on,deck);
  assert.equal(s.gates,gates);assert.equal(s.waterPause,90);assert.equal(s.safeTicks,120);
  assert.equal(s.restore,28);assert.equal(s.vx,0);assert.equal(s.vy,0);
  close(s.water-s.y,154,'dry respawn');
  const base=s.waterBase, revived=E.snapshot(s);
  for(let i=0;i<90;i++)E.step(s,0);
  close(s.waterBase,base,'restored tide pause');
  for(let i=0;i<31;i++)E.step(s,0);
  assert.equal(s.deaths,1);assert.equal(s.gates,gates);assert.equal(s.safeTicks,0);
  E.step(s,E.JUMP);assert.equal(s.on,-1);check('jump after recovery',s.vy<0);
  recoveries.push({start,revived,afterJump:E.snapshot(s)});
  log('respawn','tick='+tick+' deck='+deck+' clearance=154 gates='+gates+' next jump=true');
}
const tide=E.create();
for(let k=1;k<=720;k++) {
  E.step(tide,0);
  close(tide.water,1591-11.5*k/120+12*Math.sin(2*Math.PI*k/720),'undisturbed tide');
}
const hold=E.create();
for(let k=0;k<240;k++)E.step(hold,E.JUMP);
assert.equal(hold.events.filter(x=>x.type==='jump').length,1,'holding jump must not cause automatic hopping');
assert.equal(E.returnToGate(hold),false);
log('controls','720 tide samples / held jump produces one impulse / no early return');
const csv=['tick,mask,deck,x,footY,waterY,gates,checkpoint,falls,won',...rows.map(x=>x.join(','))].join('\n')+'\n';
const json=JSON.stringify({version:1,events:win.events,terminal:final,locked,recoveries},null,2)+'\n';
for(const [file,body] of [['run.csv',csv],['events.json',json]]) {
  const dest=path.join(evidence,file);
  if(emit)fs.writeFileSync(dest,body);
  else assert.equal(fs.readFileSync(dest,'utf8').replace(/\r\n/g,'\n')===body,true,file+' differs from live simulation');
}
log('evidence',emit?'wrote run.csv and events.json':'run.csv and events.json match live simulation');
console.log('ALL CHECKS PASSED');
