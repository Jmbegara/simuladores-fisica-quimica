// Local preferences never leave this browser. Global defaults live in config/defaults.js.
const prefKey='laboratorio-atomico-5';let prefs={...DEFAULTS};try{let stored=JSON.parse(localStorage.getItem(prefKey)||'{}');for(let k of ['center','subtitle','logo','style','theme','motion','info','isotopePool','gameHelp','sheetHelp'])if(Object.hasOwn(stored,k))prefs[k]=stored[k]}catch{}
function savePrefs(){try{localStorage.setItem(prefKey,JSON.stringify(prefs));$('prefStatus').textContent='Preferencias guardadas en este navegador.'}catch{$('prefStatus').textContent='No se ha podido guardar; los cambios se mantienen en esta sesión.'}}
const helpOptions = {guided:'Guiada', table:'Con tabla periódica', none:'Sin ayudas'};
for (const id of ['gameHelp','sheetHelp']) {
  for (const [value,label] of Object.entries(helpOptions)) $(id).add(new Option(label,value));
}
function applyPrefs(){
  for (const id of ['gameHelp','sheetHelp']) {
    if (!Object.hasOwn(helpOptions,prefs[id])) prefs[id] = DEFAULTS[id];
    $(id).value = prefs[id];
  }
  refreshGameHelp();
document.body.dataset.style=prefs.style==='classic'?'classic':'interactive';document.body.dataset.theme=['green','blue','purple','red','slate'].includes(prefs.theme)?prefs.theme:'green';document.body.dataset.motion=prefs.motion?'reduce':'normal';$('brandLogo').src=prefs.logo||DEFAULTS.logo;$('logoPreview').src=prefs.logo||DEFAULTS.logo;$('brandSubtitle').textContent=prefs.subtitle;$('centerName').textContent=prefs.center;$('styleChoice').value=document.body.dataset.style;$('themeChoice').value=document.body.dataset.theme;$('centerInput').value=prefs.center;$('subtitleInput').value=prefs.subtitle;$('motionChoice').checked=!!prefs.motion;$('authorCredit').textContent=DEFAULTS.author;document.body.dataset.info=prefs.info==='basic'?'basic':'full';$('infoChoice').value=document.body.dataset.info;$('isotopePool').value=prefs.isotopePool||'natural';}
for(let [id,key] of [['styleChoice','style'],['themeChoice','theme'],['centerInput','center'],['subtitleInput','subtitle'],['motionChoice','motion'],['infoChoice','info'],['isotopePool','isotopePool'],['gameHelp','gameHelp'],['sheetHelp','sheetHelp']])$(id).addEventListener('change',ev=>{prefs[key]=key==='motion'?ev.target.checked:ev.target.value;applyPrefs();savePrefs()});
$('logoInput').addEventListener('change',async ev=>{let f=ev.target.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8*1024*1024){$('prefStatus').textContent='Elige PNG, JPG o WebP de hasta 8 MB.';return}try{let img=await createImageBitmap(f);let c=document.createElement('canvas'),ratio=Math.min(1,384/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();prefs.logo=c.toDataURL('image/png');applyPrefs();savePrefs()}catch{$('prefStatus').textContent='No se pudo leer la imagen.'}});
$('resetBrand').onclick=()=>{prefs={...DEFAULTS};applyPrefs();savePrefs()};applyPrefs();
