'use strict';
// Local integration test for the browser adapter. It exercises event handlers on
// in-memory controls and uses a no-op canvas. Real painting is reviewed separately.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'..');
const src=f=>fs.readFileSync(path.join(base,f),'utf8');
const html=src('index.html');
const scriptNames=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(scriptNames,['level.js','lift.js','engine.js','replay.js','art.js','main.js']);
assert.ok(html.includes('href="style.css"'));
for(const name of [...scriptNames,'style.css']) {
  assert.ok(fs.existsSync(path.join(base,name)));
  assert.doesNotMatch(src(name),/\bfetch\s*\(|\bXMLHttpRequest\b|https?:\/\/|@import\s|url\(\s*['"]?\/\//);
}
assert.doesNotMatch(html,/(?:src|href)\s*=\s*["'](?:https?:|\/\/|data:)/);
const listeners=new Map(), elements=new Map();
function node(label){
  if(elements.has(label))return elements.get(label);
  const attrs=new Map(),classes=new Set();
  const el={label,dataset:{},style:{},hidden:false,textContent:'',
    setAttribute(k,v){attrs.set(k,v)},getAttribute:k=>attrs.get(k),
    addEventListener(ev,fn){listeners.set(label+'/'+ev,fn)},
    querySelector(q){return node(label+'/'+q)},setPointerCapture(){},
    classList:{remove:k=>classes.delete(k),toggle(k,set){if(set)classes.add(k);else classes.delete(k)},contains:k=>classes.has(k)},
    closest:()=>null,matches:()=>false
  };
  elements.set(label,el);return el;
}
const ids=new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
const byId=id=>{assert.ok(ids.has(id),'missing control '+id);return node('#'+id)};
const pad=[...html.matchAll(/data-key="([124])"/g)].map(([,v])=>{const b=node('pad'+v);b.dataset.key=v;return b});
assert.equal(pad.length,3);
const canvas=node('canvas');canvas.width=960;canvas.height=1280;
const gradient={addColorStop(){}};
const context=new Proxy({canvas,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(obj,k)=>obj[k]??(()=>{})});
canvas.getContext=()=>context;
let now=0,frame;
const document=Object.assign(node('document'),{hidden:false,documentElement:{},getElementById:byId,querySelector:node,querySelectorAll:q=>q==='[data-key]'?pad:[]});
const box=vm.createContext({document,location:{hash:''},performance:{now:()=>now},matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>{frame=fn},addEventListener:(k,f)=>listeners.set('window/'+k,f)});
for(const file of scriptNames)vm.runInContext(src(file),box,{filename:file});
const stepMasks=[],poses=[];
const simulation=box.Tidewell,step=simulation.step;
simulation.step=(state,mask)=>{stepMasks.push(mask);const result=step(state,mask);poses.push(simulation.snapshot(state));return result};
function dispatch(where,type,params={}) {
  const fn=listeners.get(where+'/'+type);assert.ok(fn,where+' needs '+type);
  fn({preventDefault(){},target:canvas,...params});
}
const advance=n=>{for(let i=0;i<n;i++){now+=1000/120;frame(now)}};
const action=id=>byId(id).onclick();
const mode=()=>node('main').dataset.state;
assert.equal(mode(),'ready');advance(5);assert.equal(stepMasks.length,0);
dispatch('pad2','pointerdown',{pointerId:11});
dispatch('pad4','pointerdown',{pointerId:12});
advance(1);assert.equal(stepMasks.at(-1),6);assert.ok(poses.at(-1)[3]>108&&poses.at(-1)[4]<1510);
dispatch('pad4','pointerup',{pointerId:12});advance(1);assert.equal(stepMasks.at(-1),2);
dispatch('pad2','pointercancel',{pointerId:11});advance(1);assert.equal(stepMasks.at(-1),0);
dispatch('pad1','pointerdown',{pointerId:13});advance(1);assert.equal(stepMasks.at(-1),1);
dispatch('pad1','lostpointercapture',{pointerId:13});advance(1);assert.equal(stepMasks.at(-1),0);
console.log('PASS input | local script order / no remote assets / multi-pointer masks 6,2,0,1,0');
action('lang');assert.equal(document.documentElement.lang,'en');
const count=stepMasks.length;dispatch('window','keydown',{code:'KeyP'});advance(15);
assert.equal(mode(),'paused');assert.equal(stepMasks.length,count);
action('modalBtn');advance(1);assert.equal(stepMasks.length,count+1);
dispatch('window','blur');assert.equal(mode(),'paused');
action('mainBtn');document.hidden=true;dispatch('document','visibilitychange');assert.equal(mode(),'paused');document.hidden=false;
dispatch('window','keydown',{code:'KeyR'});assert.equal(mode(),'ready');assert.equal(byId('clock').textContent,'00:00');
action('demoBtn');advance(3);assert.equal(byId('demoTag').hidden,false);
dispatch('window','keydown',{code:'ArrowLeft'});advance(1);
assert.equal(byId('demoTag').hidden,true);assert.equal(stepMasks.at(-1),1);assert.equal(poses.at(-1)[0],4);
dispatch('window','keyup',{code:'ArrowLeft'});action('reset');advance(3);assert.equal(mode(),'ready');
console.log('PASS adapter | language / pause / resume / blur / hidden / restart / demo takeover at step 4');
