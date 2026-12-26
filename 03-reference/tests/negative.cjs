'use strict';
// Demonstrate a failing test without changing any file in the release.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'tidewell-check-'));
try {
  const original=fs.readFileSync(path.join(__dirname,'../lift.js'),'utf8');
  fs.mkdirSync(path.join(scratch,'tests'));
  fs.copyFileSync(path.join(__dirname,'lift.cjs'),path.join(scratch,'tests/lift.cjs'));
  function run(source){
    fs.writeFileSync(path.join(scratch,'lift.js'),source);
    return spawnSync(process.execPath,['tests/lift.cjs'],{cwd:scratch,encoding:'utf8',windowsHide:true});
  }
  const control=run(original);assert.equal(control.status,0,control.stderr);
  const badPeriod=run(original.replace('cycles=480','cycles=360'));
  const badGravity=run(original.replace('+ 1000 * dt','+ 900 * dt'));
  for(const r of [badPeriod,badGravity]){
    assert.equal(r.status,1,'a modified copy must fail');
    assert.match(r.stderr,/AssertionError/);
  }
  console.log('PASS negative controls | baseline exit='+control.status+' / period 360 exit='+badPeriod.status+' / gravity 900 exit='+badGravity.status+' / both AssertionError');
} finally {
  for(const f of ['lift.js','tests/lift.cjs']){
    const p=path.join(scratch,f);if(fs.existsSync(p))fs.unlinkSync(p);
  }
  if(fs.existsSync(path.join(scratch,'tests')))fs.rmdirSync(path.join(scratch,'tests'));
  fs.rmdirSync(scratch);
}
