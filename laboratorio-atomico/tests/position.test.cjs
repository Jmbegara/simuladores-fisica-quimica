const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const context = vm.createContext({});
for (const name of ['model', 'learning']) {
  vm.runInContext(fs.readFileSync(__dirname + '/../js/' + name + '.js', 'utf8'), context);
}
const {analyzeNeutral, positionReasons, elementPosition} = context;
for (const [z,g,r,n,external,valence,keys] of [
  [5,13,2,2,3,3,'2s 2p'], [2,18,1,1,2,2,'1s'], [19,1,4,4,1,1,'4s'],
  [21,3,4,4,2,3,'4s 3d'], [31,13,4,4,3,3,'4s 4p'],
  [46,10,5,4,18,10,'4d'], [58,null,6,6,2,null,'6s 5d 4f'],
  [92,null,7,7,2,null,'7s 6d 5f']
]) {
  const a = analyzeNeutral(z);
  assert.deepEqual([a.group,a.period,a.outer,a.external,a.valence,a.orbitals.join(' ')],
    [g,r,n,external,valence,keys], 'Z='+z);
}
assert.match(positionReasons(analyzeNeutral(5)).groupReason,/3 \+ 10 = 13/);
assert.match(positionReasons(analyzeNeutral(2)).groupReason,/helio.*18/);
assert.equal(context.simpleIon(17,18),true);
assert.equal(elementPosition(17).group,17);
for(let z=1;z<=118;z++) {
  const a=analyzeNeutral(z);
  assert.ok(a.period);
  if(a.block==='representative') {
    assert.equal(a.outer,a.period);
    assert.equal(a.group,z===2?18:a.external+(a.external>2?10:0));
  } else assert.match(positionReasons(a).periodReason,/tabla/);
}
console.log('OK: posiciones, niveles y valencia');
