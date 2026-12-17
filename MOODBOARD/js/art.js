let bones=false,clearScan=null,clearPlanet=null;
function anatomyScene(c,credit){
 if(ch!==0)return `<div class="art c${ch}"><div class="scan">${img(c.art,credit[0])}</div></div><button class="heroImg" data-a="cover" aria-label="Ver ${credit[0]}"></button>`;
 if(bones)return `<div class="art machine">${torsoPanel('hero','Androide con remodelación costal y placas de titanio')}</div>`;
 let plates=['phase2','phase0','phase5'];
 return `<div class="art c0 robot">
 <div class="scan">${img(c.art,credit[0])}${plates.map(id=>'<img aria-hidden="true" alt="" class="slice" id="'+id+'" src="'+asset(id)+'">').join('')}</div>
 <div class="scope" aria-hidden="true"><div class="veil">${img('phase5')}</div><div class="expose">${img('phase2')}</div></div>
 <span class="beam"></span><span class="lens" aria-hidden="true"></span>
 <button class="sensor" data-a="cover" aria-label="Explorar ${credit[0]}. Mueve el puntero o arrastra para revelar la estructura. Pulsa para ampliar."></button>
 </div>`
}
function anatomyTabs(){
 return `<div class="anatomyTabs" role="group" aria-label="Vista anatómica">
 <button data-a="subject" data-v="0" aria-pressed="${!bones}">Robot</button><button data-a="subject" data-v="1" aria-pressed="${bones}">Costillas</button></div>`
}
function scanMount(){
 const art=$('.art.c0'),surface=art.querySelector('.sensor'),scope=art.querySelector('.scope');
 const state=new AbortController(),opt={signal:state.signal};
 let frame=0,active=false,ptr=null,dragged=false,sx=0,sy=0,box,px=0,py=0,startT=0;
 function draw(){
  frame=0;if(!active)return;
  const x=px-box.left,y=py-box.top;
  const ox=box.width*(.355),oy=box.height*(.365);
  art.style.setProperty('--mx',(x-ox).toFixed(2)+'px');
  art.style.setProperty('--my',(y-oy).toFixed(2)+'px');
  scope.style.setProperty('--spot',x.toFixed(2)+'px '+y.toFixed(2)+'px');
  art.classList.add('scanning');
 }
 function track(e){
  if(viewer.open||large.open||(!e.isPrimary&&e.isPrimary!==undefined))return;
  if(!active){box=surface.getBoundingClientRect();if(!box.width)return;active=true}
  px=e.clientX;py=e.clientY;
  if(e.pointerType==='touch'&&Math.hypot(px-sx,py-sy)>7)dragged=true;
  if(px<box.left||px>box.right||py<box.top||py>box.bottom){stop();return}
  if(reduced.matches)draw();else if(!frame)frame=requestAnimationFrame(draw)
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame);frame=0;active=false;art.classList.remove('scanning');
  art.style.removeProperty('--mx');art.style.removeProperty('--my')
 }
 surface.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')track(e)},opt);
 surface.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||ptr===e.pointerId)track(e)},opt);
 surface.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false)return;dragged=false;sx=e.clientX;sy=e.clientY;startT=performance.now();
  if(e.pointerType==='touch'){ptr=e.pointerId;surface.setPointerCapture?.(ptr)} track(e)
 },opt);
 surface.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){dragged=dragged||performance.now()-startT>320;ptr=null;stop()}},opt);
 surface.addEventListener('pointercancel',()=>{ptr=null;stop()},opt);
 surface.addEventListener('pointerleave',()=>{if(ptr===null)stop()},opt);
 surface.addEventListener('click',e=>{stop();if(dragged&&e.detail){e.preventDefault();e.stopPropagation()}dragged=false},opt);
 surface.addEventListener('keydown',e=>{if(e.key==='Escape')stop()},opt);
 for(let ev of ['resize','blur','scroll'])window.addEventListener(ev,stop,opt);
 document.addEventListener('visibilitychange',stop,opt);
 clearScan=()=>{stop();state.abort();clearScan=null}
}
function chooseSubject(which){
 bones=!!which;depth=0;ch=0;
 if(section===0)paint();else go(0)
}
