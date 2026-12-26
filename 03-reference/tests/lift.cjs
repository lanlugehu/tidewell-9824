'use strict';
const {deck,crossing,carry,hz}=require('../lift.js');
const A = require('node:assert/strict');
A.equal(crossing(374,344,360,359),null);
A.equal(crossing(348,370,360,358),.5);
A.equal(crossing(361,363,360,360),null);
A.equal(crossing(360,360,360,360),null);
const ref=[360,312,360,408,360];
ref.forEach((y,i)=>A.ok(Math.abs(y-deck(i*hz))<1e-7));
function run(rate) {
  let p = {y:360,v:0,on:true}, k=0, deviation=0, landing=[], peak=Infinity;
  for(let frame=1;frame<=8*rate;frame++) {
    while(k<Math.floor(frame*hz/rate)) {
      const old=p;
      p=carry(p,k,k===120);
      k++;
      if(p.on) deviation=Math.max(deviation,Math.abs(p.y-deck(k)));
      if(k===121) A.ok(!p.on&&p.y<deck(k));
      if(!old.on&&p.on)landing.push([k,Number(p.t.toFixed(6)),Number(p.y.toFixed(4))]);
      if(k>=120)peak=Math.min(peak,p.y);
    }
  }
  A.equal(landing.length,1);A.equal(deviation,0);
  A.equal(landing[0][0],248,'landing tick');A.equal(landing[0][2],365.0174,'landing height');
  A.equal(k,960);A.equal(p.on,true);
  return {k, landing, peak:Number(peak.toFixed(4)),deviation, end:p};
}
const logs = [30,60,120].map(run);
A.deepEqual(logs[0],logs[1]);A.deepEqual(logs[1],logs[2]);
console.log(JSON.stringify({ref, upward:'passed through',downward:'hit at 0.5', rates:[30,60,120],...logs[0]},null,2));
