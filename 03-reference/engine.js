/* Tidewell. Deterministic vertical platformer. Inputs are a bit mask of left, right and jump. */
(function(make) {
  if (typeof module === 'object') module.exports=make(require('./level.js'),require('./lift.js'));
  else globalThis.Tidewell=make(WellLevel,WellLift);
})(function(L,F) {
  'use strict';
  const D=L.platforms,P=L.player,W=L.tide,dt=F.dt, H=L.viewport[1];
  const LEFT=1,RIGHT=2,JUMP=4;
  const clamp=(a,x,b)=>Math.max(a,Math.min(b,x));
  const top=(id,k)=>D[id].kind==='lift'?F.deck(k,D[id]):D[id].base;
  const center=i=>(D[i].left+D[i].right)/2;
  const easeTo=(v,w,q)=>v+clamp(-q,w-v,q);
  const within=(d,x)=>x>=d.left-P.halfFoot && x<=d.right+P.halfFoot;
  const cameraGoal=y=>clamp(L.cameraTop,y-350,L.depth-H);
  const swell=k=>W.amplitude*Math.sin(k*Math.PI*2/W.period);
  const tags=['','A','B'];
  function create(){
    return {k:0,x:P.spawnX,y:top(P.spawnDeck,0),vx:0,vy:0,face:1,on:P.spawnDeck,checkpoint:P.spawnDeck,
      gates:0,best:0,waterBase:W.start,water:W.start,waterPause:0,restore:0,deaths:0,won:false,
      cam:L.depth-H,last:0,jumpQueue:0,grace:P.coyote,notice:'',noticeLeft:0,blocked:false,
      lastLand:-100, lastJump:-100,lastEvent:null,events:[],gateTicks:[-1,-1],safeTicks:0};
  }
  function event(s,type,detail={}){
    const data={type,tick:s.k,...detail};
    s.events.push(data);s.lastEvent=data;
  }
  function say(s,text,ticks=146){s.notice=text;s.noticeLeft=ticks}
  function anchorX(id){
    const d=D[id];
    if(d.kind==='gate')return d.switchX+(d.bit===1?47:-47);
    return id===0?P.spawnX:center(id);
  }
  function restore(s,id,reason){
    s.on=id;s.checkpoint=id;s.x=anchorX(id);s.y=top(id,s.k);s.vx=0;s.vy=0;
    s.jumpQueue=0;s.grace=P.coyote;s.last=0;s.cam=cameraGoal(s.y);s.blocked=false;
    s.waterBase=Math.max(s.waterBase,s.y+W.safeClearance-swell(s.k));
    s.water=s.waterBase+swell(s.k);s.waterPause=W.freezeTicks;s.safeTicks=120;
    s.restore=reason==='water'?28:0;
    if(reason==='water'){s.deaths++;say(s,'回到干台 · 重新起跳',152)}
    else say(s,'靠近铜轮，关闭 '+tags[D[id].bit]+' 闸',215);
    event(s,reason,{id,water:+s.water.toFixed(4),y:s.y});
  }
  function returnToGate(s){
    if(s.won||!s.blocked||s.gates===3)return false;
    const d=D.find(q=>q.bit&&!(q.bit&s.gates));restore(s,d.id,'return');return true;
  }
  function checkMarkers(s){
    if(s.on<0)return;
    const d=D[s.on];
    if(d.kind==='gate' && !(s.gates&d.bit) && Math.abs(s.x-d.switchX)<=d.range){
      s.gates|=d.bit;s.gateTicks[d.bit-1]=s.k;s.blocked=false;
      s.waterBase+=W.gateDrop;s.water=s.waterBase+swell(s.k);s.waterPause=60;
      say(s,s.gates===3?'双闸已闭 · 向井口出发':tags[d.bit]+' 闸已闭 · 潮水回落',180);
      event(s,'gate',{id:d.id,bit:d.bit,gates:s.gates});
    }
    if(d.kind==='exit'&&Math.abs(s.x-d.doorX)<=d.range){
      if(s.gates===3){s.won=true;s.vx=0;s.vy=0;s.blocked=false;s.noticeLeft=0;event(s,'win',{id:d.id});}
      else if(!s.blocked){s.blocked=true;say(s,'出口上锁 · 还有水闸未关',250);event(s,'locked',{gates:s.gates})}
    }
  }
  function step(s,mask=0){
    if(s.won)return s;
    s.k++;s.lastEvent=null;
    if(s.noticeLeft>0)s.noticeLeft--;
    if(s.safeTicks>0)s.safeTicks--;
    if(s.waterPause>0)s.waterPause--;
    else s.waterBase-=(W.rise+(s.waterBase-D[s.best].base>W.catchupGap?W.catchupRate:0))*dt;
    s.water=s.waterBase+swell(s.k);
    if(s.restore>0){s.restore--;s.last=mask&~JUMP;return s}
    const dir=Number(!!(mask&RIGHT))-Number(!!(mask&LEFT));
    if(dir)s.face=dir;
    if((mask&JUMP)&&!(s.last&JUMP))s.jumpQueue=P.buffer;
    else if(s.jumpQueue>0)s.jumpQueue--;
    s.last=mask;
    if(s.on>=0)s.grace=P.coyote;
    else if(s.grace>0)s.grace--;
    const prevX=s.x,prevY=s.y;
    s.vx=easeTo(s.vx,dir*P.maxSpeed,dt*(dir?P.acceleration:P.braking));
    s.x=clamp(L.shaft[0]+P.halfFoot,s.x+s.vx*dt,L.shaft[1]-P.halfFoot);
    if(s.x===L.shaft[0]+P.halfFoot||s.x===L.shaft[1]-P.halfFoot)s.vx=0;
    if(s.jumpQueue&&s.grace){
      event(s,'jump',{id:s.on});s.on=-1;s.vy=-P.jumpSpeed;s.grace=0;s.jumpQueue=0;s.lastJump=s.k;
    }
    if(s.on>=0&&!within(D[s.on],s.x))s.on=-1;
    if(s.on>=0){s.y=top(s.on,s.k);s.vy=0}
    else {
      s.vy=Math.min(P.maxFall,s.vy+P.gravity*dt);
      const ny=prevY+s.vy*dt;
      let first=2,best=-1;
      for(const d of D){
        const t=F.crossing(prevY,ny,top(d.id,s.k-1),top(d.id,s.k));
        if(t!==null && t<first && within(d,prevX+(s.x-prevX)*t) && within(d,s.x)){
          first=t;best=d.id;
        }
      }
      if(best>=0){
        s.on=best;s.y=top(best,s.k);s.vy=0;s.grace=P.coyote;s.lastLand=s.k;
        s.best=Math.max(s.best,best);
        if(D[best].kind!=='lift'&&s.y+20<s.water)s.checkpoint=best;
        event(s,'land',{id:best});
      }else s.y=ny;
    }
    if(s.y>=s.water && s.safeTicks===0){restore(s,s.checkpoint,'water');return s}
    checkMarkers(s);
    if(s.on>=0&&D[s.on].kind==='gate'&&!s.noticeLeft&&!(s.gates&D[s.on].bit))say(s,'走到铜轮旁关闭水闸',90);
    s.cam=clamp(L.cameraTop,s.cam+(cameraGoal(s.y)-s.cam)*.065,L.depth-H);
    if(Math.abs(cameraGoal(s.y)-s.cam)<.001)s.cam=cameraGoal(s.y);
    return s;
  }
  function snapshot(s){
    return [s.k,s.last,s.on,+s.x.toFixed(4),+s.y.toFixed(4),+s.water.toFixed(4),s.gates,s.checkpoint,s.deaths,s.won?1:0];
  }
  return {LEFT,RIGHT,JUMP,D,L,P,W,dt,top,center,clamp,create,step,snapshot,returnToGate};
});
