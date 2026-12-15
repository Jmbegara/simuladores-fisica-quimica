// Pestañas locales: no alteran las partículas ni la navegación principal.
const discoveryTabs=[$('structureTab'),$('natureTab')];
function selectDiscovery(index,focus=false){
 discoveryTabs.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;$(b.getAttribute('aria-controls')).hidden=i!==index;});
 if(focus)discoveryTabs[index].focus();
}
discoveryTabs.forEach((b,i)=>{b.addEventListener('click',()=>selectDiscovery(i));b.addEventListener('keydown',ev=>{let next=({ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1})[ev.key];if(next!==undefined){ev.preventDefault();selectDiscovery(next,true);}});});
function updateNatureHint(){ $('natureHint').hidden=!!$('abundance').textContent.trim(); }
new MutationObserver(updateNatureHint).observe($('abundance'),{childList:true,subtree:true});
selectDiscovery(0);updateNatureHint();
