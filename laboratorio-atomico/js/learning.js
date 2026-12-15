// Shared educational rules, question generation and explicit source notes. JMB, 2026.
const families={1:'Alcalinos',2:'Alcalinotérreos',13:'Familia del boro',14:'Carbonoideos',15:'Nitrogenoideos',16:'Calcógenos (anfígenos)',17:'Halógenos',18:'Gases nobles'};
const familyColors={1:'#bd783a',2:'#9271a8',13:'#3a8b8b',14:'#6d8d45',15:'#697ac0',16:'#b15e78',17:'#a78a28',18:'#4c799a'};
function decorateFamilies(grid,legend){for(const b of grid.querySelectorAll('.cell')){const z=+b.dataset.z,g=elementPosition(z).group;if(z===1||!families[g])continue;b.classList.add('familyCell');b.style.setProperty('--family',familyColors[g]);b.title+=` · Grupo ${g}: ${families[g]}`;} legend.innerHTML=Object.entries(families).map(([g,name])=>`<span style="--family:${familyColors[g]}"><b>${g}</b> ${name}</span>`).join('')+'<small>H: grupo 1, no es un metal alcalino.</small>';}
const traceNuclides={'6-14':{note:'Carbono-14: natural y radiactivo, presente en trazas. Su proporción depende de la muestra y de su edad; no se incluye en el reparto representativo de C-12 y C-13.',source:'https://ciaaw.org/carbon.htm'},'1-3':{note:'Tritio: existe en trazas naturales; la proporción depende de la muestra.',source:'https://ciaaw.org/hydrogen.htm'}};
function naturalLabel(z,a,known=true){const v=D[z]?.ab[a];return v>0?pct(v):traceNuclides[z+'-'+a]?'Presente en trazas':!known?'No consta en el catálogo':'Presencia natural no determinada · sin porcentaje registrado';}
function fillingHelp(occ,analysis){const order=Object.keys(electronConfig(0));return `<details id="fillingDetails" class="filling"><summary>¿Cómo se llenan los niveles?</summary><p class="hint">Orden habitual de Aufbau (regla de las diagonales). Los números indican electrones ocupados / capacidad del subnivel. No es una escala de energías ni una secuencia temporal real.</p><div class="fillOrder">${order.map((orb,i)=>{const cap={s:2,p:6,d:10,f:14}[orb[1]],v=occ[orb]||0;return `<div class="fillOrb ${v?'occupied':''}"><small>${i+1} · nivel ${orb[0]}</small><b>${formatOrbital(orb,null,analysis)}</b><span>${v}/${cap}</span></div>`}).join('')}</div><p class="hint">El 4s aparece antes del 3d en la regla habitual. Las ocupaciones muestran la configuración calculada, incluidas las excepciones contempladas por el modelo; el orden no predice todas las configuraciones ni los iones.</p><a href="https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations" target="_blank" rel="noopener">Fuente: OpenStax</a></details>`}
const commonCharges={1:[1,-1],3:[1],4:[2],7:[-3],8:[-2],9:[-1],11:[1],12:[2],13:[3],15:[-3],16:[-2],17:[-1],19:[1],20:[2],26:[2,3],29:[1,2],30:[2],35:[-1],47:[1],53:[-1],56:[2]};
function randomItem(a){return a[Math.floor(Math.random()*a.length)]}
function makeQuestion(mode,max,pool,unequal=false){const candidates=[];for(let z=1;z<=Math.min(max,['shell','position'].includes(mode)?20:118);z++){let d=D[z],as=pool==='reference'?[d.a]:pool==='known'?d.iso.filter(a=>masses[z+'-'+a]!==undefined&&nuclear?.[z+'-'+a]?.status!=='estimated'):d.iso.filter(a=>d.ab[a]>0||traceNuclides[z+'-'+a]);if(!as.length&&pool==='reference')as=[d.a];as=as.filter(a=>a>=z&&a-z<=220&&(!unequal||a!==2*z));if(as.length)candidates.push({z,as});}if(!candidates.length&&unequal)return makeQuestion(mode,max,pool,false);if(!candidates.length)throw Error('No hay isótopos para esa selección');const {z,as}=randomItem(candidates),a=randomItem(as);let q=['shell','position'].includes(mode)?0:randomItem([0,...(commonCharges[z]||[])].filter(q=>z-q>=0&&z-q<=118));return {mode,z,a,E:z-q,q,N:a-z};}
function makeBatch(pool,length,max,isotopes){const out=[];for(let i=0;i<length;i++){let mode=randomItem(pool),q=makeQuestion(mode,max,isotopes,i%2===0);for(let attempt=0;attempt<20&&out.some(t=>JSON.stringify(t)===JSON.stringify(q));attempt++)q=makeQuestion(mode,max,isotopes,i%2===0);out.push(q)}for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}

function formatOrbital(k, count, analysis) {
  const label = count === null ? k : `${k}<sup>${count}</sup>`;
  return analysis?.orbitals.includes(k) ? `<mark class="valence">${label}</mark>` : label;
}

function positionReasons({z, group, period, outer, external, block}) {
  if (block !== 'representative') {
    return {
      groupReason: group ? `Grupo ${group} según la tabla.` : 'Sin grupo asignado en esta tabla.',
      periodReason: `Período ${period} según la tabla. El nivel más alto ocupado (n = ${outer}) no siempre indica el período.`
    };
  }
  const groupReason = z === 2 ? 'El helio completa su primera capa con dos electrones y pertenece al grupo 18.'
    : external <= 2 ? `Con ${external} e⁻ en la última capa, el grupo coincide con ese número (${group}).`
    : `A los ${external} e⁻ externos se suman los diez grupos del bloque d: ${external} + 10 = ${group}.`;
  return {groupReason, periodReason: `El mayor nivel ocupado es n = ${outer}, por eso el período es ${period}.`};
}

function describeNeutral(a) {
  const {groupReason, periodReason} = positionReasons(a);
  const count = a.valence === null ? '' : ` · Valencia: <b>${a.valence} e⁻</b>`;
  const detail = {
    representative: 'Los subniveles destacados de la última capa contienen los electrones de valencia.',
    d: 'Recuento s + d: se destacan los subniveles ns y (n−1)d ocupados. No todos los electrones d participan en cada enlace. Este recuento no es un número de oxidación.',
    f: 'Se destacan subniveles que pueden intervenir en la valencia. Su participación depende del elemento y del compuesto, sin un recuento único.'
  }[a.block];
  return `<p class="hint">Átomo neutro en estado fundamental · Última capa (n = ${a.outer}): <b>${a.external} e⁻</b>${count}</p>
    <p class="hint">${detail}</p><p class="hint">${groupReason} ${periodReason}</p>`;
}

function tableAxes() {
  const axis = (kind, label, value, row, col) =>
    `<span class="axis" data-${kind}="${value}" style="grid-row:${row};grid-column:${col}"><span class="axisName">${label} </span>${value}</span>`;
  return Array.from({length:18}, (_,i) => axis('group','Grupo',i+1,1,i+2)).join('') +
    rows.map((row,i) => axis('period','Período',elementPosition(row.find(Boolean)).period,i+2,1)).join('');
}

function highlightAxes(z) {
  const {group,period} = elementPosition(z);
  for (const axis of $('ptable').querySelectorAll('.axis')) {
    axis.classList.toggle('current', +axis.dataset.group === group || +axis.dataset.period === period);
  }
}

// El constructor, el selector de respuesta y la consulta comparten las posiciones.
function periodicGrid(use) {
  const nonmetals = [1,6,7,8,9,15,16,17,34,35,53];
  const noble = [2,10,18,36,54,86,118];
  const metalloids = [5,14,32,33,51,52];
  return tableAxes() + rows.flatMap((row,i) => row.map((z,j) => {
    if (!z) return '';
    const {name,s} = D[z];
    const style = `grid-row:${i+2};grid-column:${j+2}`;
    const content = `<small>${z}</small>${s}`;
    if (use === 'answer')
      return `<button class="cell" style="${style}" data-answer="${z}" aria-label="${name}">${content}</button>`;
    const kind = nonmetals.includes(z) ? 'nonmetal' : noble.includes(z) ? 'noble' :
      metalloids.includes(z) ? 'metalloid' : '';
    const attrs = `class="cell ${kind}" style="${style}" data-z="${z}" title="${name}"`;
    return use === 'reference'
      ? `<div ${attrs}>${content}<span>${name}</span></div>`
      : `<button ${attrs}>${content}</button>`;
  })).join('');
}

function buildPrompt(t,help) {
  const chargeText = t.q ? 'con carga '+charge(t.q) : 'neutro';
  return `Construye ${D[t.z].name}-${t.a} ${chargeText}.` + (help === 'guided' ? ` Número atómico: Z = ${t.z}.` : '');
}

function particleReasons(t) {
  const electrons = t.q === 0 ? 'Sin carga, hay tantos electrones como protones.' :
    t.q > 0 ? 'La carga positiva indica que faltan electrones.' :
      'La carga negativa indica que hay electrones de más.';
  const op = t.q < 0 ? '+' : '−';
  return [
    ['Protones', `El número atómico Z = ${t.z} indica cuántos protones hay.`],
    ['Neutrones', `El número másico A cuenta protones y neutrones. A − Z = ${t.a} − ${t.z} = ${t.N}.`],
    ['Electrones', `${electrons} Z − carga = ${t.z} ${op} ${Math.abs(t.q)} = ${t.E}.`]
  ];
}
