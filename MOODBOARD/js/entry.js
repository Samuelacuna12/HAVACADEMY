function openLink(){
 const view=location.hash.slice(1).toLowerCase();
 if(view==='costillas'||view==='robot')chooseSubject(view==='costillas'?1:0);
 else if(['orbita','archivo','cruces','riboss','tipo-y-color'].includes(view))go({'orbita':6,'archivo':1,'cruces':2,'riboss':3,'tipo-y-color':5}[view])
}
window.addEventListener('hashchange',openLink);
document.addEventListener('DOMContentLoaded',openLink);

