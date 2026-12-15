// Worksheet and answer key are generated from the same immutable question set.
let worksheet=[];
let worksheetHelp = 'table'; // Fijada al generar, también para el solucionario y la impresión.
function sheetInstructions() {
  if (worksheetHelp === 'none') return 'Resuelve los ejercicios sin consultar la tabla periódica.';
  const build = worksheet.some(t=>t.mode==='build');
  const identify = worksheet.some(t=>t.mode==='element' || t.mode==='symbol');
  const hints = [];
  if (build && worksheetHelp === 'table')
    hints.push('Consulta la tabla periódica para buscar el número atómico Z al calcular las partículas.');
  if (identify && worksheetHelp === 'table')
    hints.push('Consulta la tabla periódica para relacionar el número de protones con el elemento y su símbolo.');
  if (build && worksheetHelp === 'guided')
    hints.push('En los ejercicios de construcción se indica el número atómico Z.');
  return hints.join(' ');
}
$('worksheetTopics').className='worksheetTopics';$('worksheetTopics').innerHTML=modes.slice(0,-1).map(([k,i,t])=>`<label><input type="checkbox" value="${k}" checked> ${t}</label>`).join('');
function sheetItem(t){let d=D[t.z],pos=elementPosition(t.z),sh=configLevels(electronConfig(t.z)).filter(v=>v>0),type=t.q>0?'catión':t.q<0?'anión':'átomo neutro',q=t.q>0?'+'+t.q:String(t.q),data=`${t.z} protones, ${t.N} neutrones y ${t.E} electrones`;switch(t.mode){case 'element':return [`Una especie contiene ${data}. Identifica el elemento y su número atómico.`,`${d.name} (${d.s}); Z = ${t.z}, igual al número de protones.`];case 'build':
  return [buildPrompt(t,worksheetHelp)+' Indica el número de protones, neutrones y electrones.',
    particleReasons(t).map(([label,reason])=>label+': '+reason).join('<br>')];
case 'ion':return [`Una especie tiene ${t.z} protones y ${t.E} electrones. Calcula la carga e indica si es neutra, catión o anión.`,`Carga = protones − electrones = ${t.z} − ${t.E} = ${q}. ${t.q>0?'Al perder electrones queda un catión.':t.q<0?'Al ganar electrones se forma un anión.':'Al haber tantos protones como electrones, el átomo es neutro.'}`];case 'iso':return [`El isótopo ${d.name}-${t.a} tiene Z = ${t.z}. Calcula el número de neutrones.`,`Resta los protones del total de nucleones. N = A − Z = ${t.a} − ${t.z} = ${t.N}.`];case 'symbol':return [`Una especie posee ${data}. Escribe su símbolo con Z, A y carga.`,`<sup>${t.a}</sup><sub>${t.z}</sub>${d.s}<sup>${t.q?Math.abs(t.q)===1?(t.q>0?'+':'−'):Math.abs(t.q)+(t.q>0?'+':'−'):''}</sup>. Z = ${t.z} protones. A = ${t.z} + ${t.N} = ${t.a}. Carga = ${t.z} − ${t.E} = ${q}.`];case 'shell':return [`Distribuye los ${t.z} electrones de ${d.name} neutro por niveles.`,`Agrupa los electrones de los subniveles con el mismo número de nivel: ${sh.join(', ')}. Configuración: ${Object.entries(electronConfig(t.z)).filter(([k,v])=>v).map(([k,v])=>k+'<sup>'+v+'</sup>').join(' ')}.`];case 'position': {
  const {groupReason,periodReason}=positionReasons(analyzeNeutral(t.z));
  return [`Un átomo neutro representativo en estado fundamental tiene la distribución ${sh.join(', ')}. Deduce grupo y período y justifica.`,
    `Grupo ${pos.group}, período ${pos.period}. ${groupReason} ${periodReason}`];
}}}
function sheetMarkup(answers=false){return `<article class="worksheetPaper"><h2>Física y Química · Estructura atómica</h2><p>${answers?'Solucionario':'Nombre: ____________________________  Curso: ______  Fecha: ______'}</p><p>Ficha de ${worksheet.length} ejercicios · Laboratorio atómico · JMB</p>${sheetInstructions() ? `<p class="sheetInstructions">${sheetInstructions()}</p>` : ''}<ol>${worksheet.map(t=>{let [q,a]=sheetItem(t);return `<li>${q}${answers?`<div class="answer"><b>Solución:</b> ${a}</div>`:'<div class="sheetLine"></div><div class="sheetLine"></div>'}</li>`}).join('')}</ol></article>`}
function previewSheet(){if(worksheet.length)$('sheetPreview').innerHTML=sheetMarkup($('showAnswers').checked)}
$('generateSheet').onclick=()=>{let pool=[...$('worksheetTopics').querySelectorAll('input:checked')].map(x=>x.value);if(!pool.length){worksheet=[];$('printQuestions').disabled=$('printAnswers').disabled=true;$('sheetPreview').textContent='Selecciona al menos un contenido.';return}worksheetHelp=$('sheetHelp').value;worksheet=makeBatch(pool,+$('worksheetCount').value,+$('worksheetScope').value,$('isotopePool').value);$('printQuestions').disabled=$('printAnswers').disabled=false;previewSheet()};$('showAnswers').onchange=previewSheet;
function printSheet(answers){let root=document.createElement('div');root.id='printSheetRoot';root.innerHTML=sheetMarkup(answers);document.body.append(root);document.body.classList.add('printingSheet');const cleanup=()=>{root.remove();document.body.classList.remove('printingSheet')};window.addEventListener('afterprint',cleanup,{once:true});window.print();cleanup()}
$('printQuestions').onclick=()=>printSheet(false);$('printAnswers').onclick=()=>printSheet(true);
