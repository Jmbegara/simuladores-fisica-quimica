// Question generation, scoring and feedback.
const modes=[['element','⌕','Detective de elementos','Identifica el elemento en la tabla periódica.'],['build','⚛','Arquitecto de átomos','Construye un átomo o ion con las partículas correctas.'],['ion','ϟ','El desafío de los iones','Calcula la carga y distingue cationes y aniones.'],['iso','◉','El misterio de los isótopos','Calcula neutrones y distingue isótopos.'],['symbol','✎','Descifra el símbolo','Completa Z, A y carga eléctrica.'],['shell','◎','Capas electrónicas','Distribuye electrones en las primeras capas.'],['position','▦','Encuentra su lugar','Deduce el grupo y período a partir de las capas.'],['mixed','★','Maestro de la materia','Combina los contenidos que elijas.']];$('missions').innerHTML=modes.map(([k,i,t,d])=>`<button class="mission" data-mode="${k}"><em>${i}</em><strong>${t}</strong><span>${d}</span></button>`).join('');$('topics').innerHTML=modes.slice(0,-1).map(([k,i,t])=>`<label style="display:block;padding:6px"><input type="checkbox" value="${k}" checked> ${t}</label>`).join('');document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>begin(b.dataset.mode));
let game=null,clockId=null;function stopClock(){if(clockId!==null){clearInterval(clockId);clockId=null}}function startClock(){stopClock();if(!game||!$('timer').checked)return;let tick=()=>{$('clock').textContent='⏱ '+Math.floor((Date.now()-game.started)/1000)+' s'};tick();clockId=setInterval(tick,1000)}function pick(a){return a[Math.floor(Math.random()*a.length)]}function generate(mode){return makeQuestion(mode,+$('scope').value,$('isotopePool').value)}
function begin(mode){if(game)quit();let pool=mode==='mixed'?[...$('topics').querySelectorAll('input:checked')].map(x=>x.value):[mode];if(!pool.length){alert('Selecciona al menos un contenido en Ajustes.');tab('settings');return}let length=+$('gameLength').value;game={mode,items:makeBatch(pool,length,+$('scope').value,$('isotopePool').value),index:0,score:0,started:Date.now(),done:false};$('gameMenu').hidden=true;$('gamePlay').hidden=false;$('clock').textContent='';startClock();showQuestion()}
function gameTable(){
  return `<div class="tablewrap"><div class="ptable gameTable">${periodicGrid('answer')}</div></div>`;
}

function refreshGameHelp() {
  const item = game?.items[game.index];
  const prompt = $('gameBody').querySelector('.gamePrompt');
  $('openReference').hidden = !item || !prompt || game.answered || prefs.gameHelp !== 'table';
  if (prompt && item?.mode === 'build' && !game.answered)
    prompt.textContent = buildPrompt(item, prefs.gameHelp);
}

$('openReference').onclick = () => {
  const grid = $('referenceGrid');
  if (!grid.childElementCount) {
    grid.innerHTML = periodicGrid('reference');
    decorateFamilies(grid, $('referenceLegend'));
  }
  $('reference').showModal();
};
$('closeReference').onclick = () => $('reference').close();

function field(k,l,min=0,max=340){return `<label>${l}<input type="number" id="answer${k}" min="${min}" max="${max}" step="1" autocomplete="off"></label>`}function gameAtom(z,N,E){return `<div class="gameAtom"><svg viewBox="0 0 500 430" aria-label="Modelo atómico">${atomMarkup(z,N,E).replace(/id="g([pne])"/g,'id="jg$1"').replace(/url\(#g([pne])\)/g,'url(#jg$1)')}</svg><div class="particleCounts"><span>🟠 ${z} p⁺</span><span>⚪ ${N} n</span><span>🔵 ${E} e⁻</span></div></div>`}
function showQuestion(){let t=game.items[game.index],d=D[t.z];game.answered=false;game.choice=null;$('gameName').textContent=modes.find(x=>x[0]===game.mode)[2];$('gameProgress').textContent=`Reto ${game.index+1} de ${game.items.length}`;$('gameScore').textContent=`★ ${game.score} / ${game.items.length*2}`;$('progressFill').style.width=100*game.index/game.items.length+'%';$('checkGame').hidden=false;$('checkGame').disabled=false;$('nextGame').hidden=true;$('gameFeedback').innerHTML='';let prompt='',fields='',visual=gameAtom(t.z,t.N,t.E);if(t.mode==='element'){prompt='¿A qué elemento pertenece?';fields=gameTable()}if(t.mode==='build'){prompt=buildPrompt(t,prefs.gameHelp);visual='<div id="buildGameAtom"></div>';fields=`<div class="gameFields">${field('P','Protones',0,118)}${field('N','Neutrones',0,220)}${field('E','Electrones',0,118)}</div><p class="hint">Añade o retira partículas con los contadores.</p>`}if(t.mode==='ion'){prompt='¿Cuál es su carga y qué tipo de especie es?';fields=`<div class="gameFields">${field('Q','Carga (con signo)',-118,118)}</div><div class="gameFields" style="margin-top:12px">${['Catión','Anión','Neutro'].map(x=>`<button data-answer="${x}">${x}</button>`).join('')}</div>`}if(t.mode==='iso'){prompt=`El isótopo ${d.name}-${t.a} tiene Z = ${t.z}. ¿Cuántos neutrones contiene?`;visual=`<div class="gameAtom" style="text-align:center;padding:40px"><span style="font-size:25px;vertical-align:top">${t.a}</span><strong style="font-size:85px">${d.s}</strong><p>Z = ${t.z}</p></div>`;fields=`<div class="gameFields">${field('N','Neutrones')}</div>`}if(t.mode==='symbol'){prompt=`Completa el símbolo de este átomo o ion (${d.s}).`;fields=`<div class="gameFields">${field('A','A · número másico')}${field('Z','Z · número atómico')}${field('Q','Carga',-118,118)}</div>`}if(t.mode==='shell'){prompt=`Distribuye los ${t.z} electrones de ${d.name} neutro en sus capas.`;visual=`<div class="gameAtom" style="text-align:center;padding:35px"><strong style="font-size:75px">${d.s}</strong><p>${t.z} electrones</p></div>`;fields=`<div class="gameFields">${['K','L','M','O'].map((k,i)=>field(k,'Nivel '+(i+1)+' ('+(i===3?'N':k)+')',0,32)).join('')}</div>`}if(t.mode==='position'){let sh=configLevels(electronConfig(t.z)).filter(v=>v>0);prompt='¿En qué grupo y período se encuentra este elemento neutro?';visual=`<div class="gameAtom" style="padding:25px"><h3>Electrones por capas</h3><div class="electronLevels">${sh.map((v,i)=>`<div class="electronLevel"><small>Nivel ${i+1} (${'KLMNOPQ'[i]})</small><b>${v}</b></div>`).join('')}</div></div>`;fields=`<div class="gameFields">${field('G','Grupo (1–18)',1,18)}${field('R','Período (1–7)',1,7)}</div>`} $('gameBody').innerHTML=`<div class="gameSplit">${visual}<div><h2 class="gamePrompt">${prompt}</h2>${fields}</div></div>`;document.querySelectorAll('#gameBody [data-answer]').forEach(b=>b.onclick=()=>{game.choice=b.dataset.answer;document.querySelectorAll('#gameBody [data-answer]').forEach(x=>x.classList.toggle('chosen',x===b))});if(t.mode==='build'){let update=()=>{$('buildGameAtom').innerHTML=gameAtom(...['P','N','E'].map((k,i)=>Math.max(0,Math.min([118,220,118][i],Math.trunc(+$('answer'+k).value||0)))))};['P','N','E'].forEach(k=>{$('answer'+k).value=0;$('answer'+k).oninput=update});update()}
  refreshGameHelp();
  atomQuiz.question(t, prompt);
}
function num(k){let el=$('answer'+k);return el&&el.value.trim()!==''?Number(el.value):NaN}function checkGame(){if(!game||game.answered||!atomQuiz.canAnswer())return;let t=game.items[game.index],d=D[t.z],ok=false,explanation='',required=[];switch(t.mode){case 'element':if(!game.choice)return message('Selecciona un elemento.');ok=+game.choice===t.z;explanation=`${t.z} protones → Z = ${t.z} → ${d.name} (${d.s}).`;break;case 'build':
  required=['P','N','E'];
  ok=num('P')===t.z&&num('N')===t.N&&num('E')===t.E;
  explanation=particleReasons(t).map(([label,reason],i)=>
    fieldResult(label,num(required[i]),[t.z,t.N,t.E][i],reason)).join('<br>');
  break;
case 'ion':
  required=['Q'];
  if(!game.choice)return message('Selecciona el tipo de especie.');
  let type=t.q>0?'Catión':t.q<0?'Anión':'Neutro';
  ok=num('Q')===t.q&&game.choice===type;
  explanation=fieldResult('Carga',num('Q'),t.q,`Protones − electrones = ${t.z} − ${t.E}.`) +
    '<br>'+fieldResult('Especie',game.choice,type,'Carga positiva: catión. Negativa: anión. Cero: especie neutra.');
  break;
case 'iso':
  required=['N'];
  ok=num('N')===t.N;
  explanation=`N = A − Z = ${t.a} − ${t.z} = ${t.N}.`;
  break;
case 'symbol':
  required=['A','Z','Q'];
  ok=num('A')===t.a&&num('Z')===t.z&&num('Q')===t.q;
  explanation=[
    fieldResult('A',num('A'),t.a,`Protones + neutrones = ${t.z} + ${t.N}.`),
    fieldResult('Z',num('Z'),t.z,'Z cuenta los protones.'),
    fieldResult('Carga',num('Q'),t.q,`Protones − electrones = ${t.z} − ${t.E}.`)
  ].join('<br>');
  break;
case 'position': {
  required=['G','R'];
  const atom=analyzeNeutral(t.z);
  const {groupReason,periodReason}=positionReasons(atom);
  ok=num('G')===atom.group&&num('R')===atom.period;
  explanation=`${d.name} · átomo neutro en estado fundamental<br>` +
    fieldResult('Grupo',num('G'),atom.group,groupReason)+'<br>'+
    fieldResult('Período',num('R'),atom.period,periodReason);
  break;
}
case 'shell': {
  required=['K','L','M','O'];
  const occ=electronConfig(t.z);
  const sh=configLevels(occ);
  ok=required.every((k,i)=>num(k)===sh[i]);
  explanation=required.map((k,i)=>{
    const parts=Object.entries(occ).filter(([orb,v])=>v && +orb[0]===i+1)
      .map(([orb,v])=>orb+'<sup>'+v+'</sup>');
    return fieldResult('Nivel '+'KLMN'[i],num(k),sh[i],parts.join(' + ')||'Nivel vacío.');
  }).join('<br>');
  break;
}
}
if(required.some(k=>!Number.isInteger(num(k))))return message('Completa todos los campos con números enteros.');if(!atomQuiz.answer(t,ok,required))return;game.answered=true;refreshGameHelp();if(ok)game.score+=2;$('gameScore').textContent=`★ ${game.score} / ${game.items.length*2}`;$('gameFeedback').innerHTML=`<div class="${ok?'correct':'wrong'}"><b>${ok?'¡Correcto! +2 puntos':'No es correcto esta vez'}</b><br>${explanation}</div>`;document.querySelectorAll('#gameBody input,#gameBody button').forEach(b=>b.disabled=true);$('checkGame').hidden=true;$('nextGame').hidden=false;$('nextGame').textContent=game.index===game.items.length-1?'Ver resultado':'Siguiente reto';$('progressFill').style.width=100*(game.index+1)/game.items.length+'%'}function message(t){$('gameFeedback').textContent=t}function finish(){$('openReference').hidden=true;atomQuiz.close();game.done=true;stopClock();$('gameBody').innerHTML=`<div class="gameSummary"><h2>¡Misión completada!</h2><strong>${game.score} / ${game.items.length*2}</strong><p>${game.score===game.items.length*2?'¡Pleno de aciertos!':'Cada intento te ayuda a mejorar.'}</p><button id="again" class="primary">Otra partida</button><button id="menuAgain">Elegir misión</button></div>`;$('gameFeedback').innerHTML='';$('nextGame').hidden=true;$('again').onclick=()=>begin(game.mode);$('menuAgain').onclick=quit}function quit(){atomQuiz.close();stopClock();game=null;$('gamePlay').hidden=true;$('gameMenu').hidden=false}$('checkGame').onclick=checkGame;$('nextGame').onclick=()=>{if(!game?.answered)return;if(++game.index>=game.items.length)finish();else showQuestion()};$('quitGame').onclick=quit;

function fieldResult(label, answer, expected, reason) {
  const match = answer === expected;
  return `<span class="${match?'correct':'wrong'}"><b>${label}: ${match?'acierto':'error'}.</b> ${expected}. ${reason}</span>`;
}
