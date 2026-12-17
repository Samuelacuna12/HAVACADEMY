function openLink(){
 const view=location.hash.slice(1).toLowerCase();
 if(['riboss','placas','cambio'].includes(view)){showRiboss({riboss:'pair',placas:'plate',cambio:'motion'}[view]);return}
 if(view==='precision-industrial'){ch=4;go(0);return}
 if(view==='costillas'||view==='robot')chooseSubject(view==='costillas'?1:0);
 else if(['orbita','archivo','cruces','tipo-y-color'].includes(view))go({'orbita':6,'archivo':1,'cruces':2,'tipo-y-color':5}[view])
}
window.addEventListener('hashchange',openLink);
document.addEventListener('DOMContentLoaded',openLink);

