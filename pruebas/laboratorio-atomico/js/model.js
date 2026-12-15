// State and electronic populations. JMB, 2026.
let p=6,n=6,e=6,target=null;const $=id=>document.getElementById(id);const caps=[2,8,18,32,32,18,8];const orbitals=[[1,2],[2,2],[2,6],[3,2],[3,6],[4,2],[3,10],[4,6],[5,2],[4,10],[5,6],[6,2],[4,14],[5,10],[6,6],[7,2],[5,14],[6,10],[7,6]];const exceptions={24:[3,4,1],29:[3,4,1],41:[4,5,1],42:[4,5,1],44:[4,5,1],45:[4,5,1],46:[4,5,2],47:[4,5,1],78:[5,6,1],79:[5,6,1]};function shells(){if((p===e&&p>0)||simpleIon(p,e))return configLevels(electronConfig(e));let left=e,s=Array(7).fill(0);for(const [k,c] of orbitals){let t=Math.min(left,c);s[k-1]+=t;left-=t}if(p===e&&exceptions[p]){let [a,b,c]=exceptions[p];s[a-1]+=c;s[b-1]-=c}return s}
const defs=[['p','Protones','+','#db514b',118],['n','Neutrones','0','#788798',220],['e','Electrones','−','#287ed2',118]];function val(k){return k==='p'?p:k==='n'?n:e}function set(k,v){let x=Math.max(0,Math.min(defs.find(d=>d[0]===k)[4],Math.trunc(Number(v)||0)));if(k==='p')p=x;else if(k==='n')n=x;else e=x;render()}function load(P,A,E=P){p=P;n=A-P;e=E;render()}function charge(q){return q===0?'0':(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':'−')}
function elementPosition(z){for(let i=0;i<rows.length;i++){let j=rows[i].indexOf(z);if(j>=0&&z)return {period:i<7?i+1:i===7?6:7,group:i<7?j+1:null};}return {period:null,group:null}}
function electronConfig(z){let remaining=z,occ={};for(let [orb,cap] of [['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6],['5s',2],['4d',10],['5p',6],['6s',2],['4f',14],['5d',10],['6p',6],['7s',2],['5f',14],['6d',10],['7p',6]]){occ[orb]=Math.min(remaining,cap);remaining-=occ[orb]};let exceptions={24:{'4s':1,'3d':5},29:{'4s':1,'3d':10},41:{'5s':1,'4d':4},42:{'5s':1,'4d':5},44:{'5s':1,'4d':7},45:{'5s':1,'4d':8},46:{'5s':0,'4d':10},47:{'5s':1,'4d':10},57:{'4f':0,'5d':1},58:{'4f':1,'5d':1},64:{'4f':7,'5d':1},78:{'6s':1,'5d':9},79:{'6s':1,'5d':10},89:{'5f':0,'6d':1},90:{'5f':0,'6d':2},91:{'5f':2,'6d':1},92:{'5f':3,'6d':1},93:{'5f':4,'6d':1},96:{'5f':7,'6d':1},103:{'6d':0,'7p':1}};return Object.assign(occ,exceptions[z]||{})}
function configLevels(occ){let a=Array(7).fill(0);for(let [k,v] of Object.entries(occ))a[+k[0]-1]+=v;return a}
function simpleIon(z,E){return z>=1&&z<=20&&E<=20&&((z===E)||({1:[0,2],3:[2],4:[2],7:[10],8:[10],9:[10],11:[10],12:[10],13:[10],15:[18],16:[18],17:[18],19:[18],20:[18]}[z]||[]).includes(E))}

const rows=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],[3,4,0,0,0,0,0,0,0,0,0,0,5,6,7,8,9,10],[11,12,0,0,0,0,0,0,0,0,0,0,13,14,15,16,17,18],[19,20,...Array.from({length:16},(_,i)=>21+i)],[37,38,...Array.from({length:16},(_,i)=>39+i)],[55,56,0,...Array.from({length:15},(_,i)=>72+i)],[87,88,0,...Array.from({length:15},(_,i)=>104+i)],[0,0,...Array.from({length:15},(_,i)=>57+i),0],[0,0,...Array.from({length:15},(_,i)=>89+i),0]];

// Neutral ground state only. The period is tabulated even when ns is empty (Pd).
function analyzeNeutral(z) {
  const {group, period} = elementPosition(z);
  const occ = electronConfig(z);
  const levels = configLevels(occ);
  const outer = levels.findLastIndex(v => v > 0) + 1;
  const external = levels[outer - 1];
  const block = !group ? 'f' : group >= 3 && group <= 12 ? 'd' : 'representative';
  const candidates = block === 'representative'
    ? [period+'s', period+'p']
    : [period+'s', (period-1)+'d'];
  if (block === 'f') candidates.push((period-2)+'f', period+'p');
  const orbitals = candidates.filter(k => occ[k]);
  const valence = block === 'f' ? null : orbitals.reduce((sum,k) => sum + occ[k], 0);
  return {z, group, period, block, outer, external, orbitals, valence};
}
