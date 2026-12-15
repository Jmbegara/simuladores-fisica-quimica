// Run: node tests/model.test.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..');const ctx=vm.createContext({});
for(const f of ['data/elements.js','data/isotope-masses.js','data/nuclear-selection.js','js/model.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
vm.runInContext(`for(let z=1;z<=118;z++){if(Object.values(electronConfig(z)).reduce((a,b)=>a+b,0)!==z)throw Error('Incorrect electron count Z='+z)}`,ctx);
assert.equal(vm.runInContext('D.length',ctx),119);assert.equal(vm.runInContext('stable[25].includes(55)',ctx),true);assert.equal(vm.runInContext('charge(-1)',ctx),'−');assert.equal(vm.runInContext('electronConfig(24)["3d"]',ctx),5);assert.equal(vm.runInContext('configLevels(electronConfig(18)).slice(0,3).join(",")',ctx),'2,8,8');console.log('OK: 118 neutral configurations, manganese, charge, Cr, Ar');
