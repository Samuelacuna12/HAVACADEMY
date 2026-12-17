/* Comparador tridimensional de HAV Academy. El mismo encuadre se aplica a las dos siluetas. */
let thoraxView=null,ribMode='pair';
function showRiboss(name='pair'){
 ribMode=name;showLight(false);go(3)
}
function torsoPanel(name,label){
 return `<div class="specimen" data-model="${name}">
 <canvas tabindex="0" aria-label="${label}. Arrastra o usa las flechas para girar."></canvas>
 <svg class="initialLine" aria-hidden="true"><path/></svg><div class="xrayDot" hidden></div></div>`;
}
function riboss(){
 main.innerHTML=`<section class="ribLab">
 <div class="ribHead"><div class="kicker">HAV Academy &nbsp; / &nbsp; Estudio 3D</div>
 <h1>RIBOSS</h1></div>
 <div class="modes" role="group" aria-label="Estudio de costillas">
 <button data-mode="pair">Comparar</button><button data-mode="motion">Cambio</button><button data-mode="plate">Placas</button></div>
 <div class="ribNotes"><div id="ribText" aria-live="polite"></div>
 <button class="compareLine" aria-pressed="true"><i></i>Contorno inicial</button>
 <div class="ribLinks">${L('https://riboss.com/','Técnica RIBOSS')}${L('https://pmc.ncbi.nlm.nih.gov/articles/PMC11741130/','Artículo original')}</div>
 <p class="disclaimer">Ilustración conceptual sin escala clínica. La anatomía y el resultado varían en cada persona.</p>
 <button class="outline returnCostal" data-a="subject" data-v="1">${I('prev',16)} Volver a costillas</button>
 </div>
 <div class="models">
 <figure class="aModel"><figcaption><span>Antes</span><small>01</small></figcaption>${torsoPanel('before','Antes de la remodelación')}</figure>
 <figure class="bModel"><figcaption><span>Después</span><small>02</small></figcaption>${torsoPanel('after','Después de la remodelación')}
 <div class="plateKeys" hidden><span>11.ª</span><span>12.ª</span></div></figure>
 </div>
 <div class="ribControls">
 <div class="morphLine" hidden><button data-form="0">Antes</button><input id="changeShape" type="range" min="0" max="100" value="100" aria-label="Cambio del contorno"><button data-form="1">Después</button></div>
 <div class="grip"><span class="gripText">Arrastra para girar</span><div class="angles">
 <button data-camera="back">Espalda</button><button data-camera="flank">Perfil</button><button data-camera="front">Frente</button>
 </div><button class="outline turn3d" data-spin>${I('play',14)} Girar 360°</button>
 <button class="outline reveal3d" data-glass>Retirar vidrio</button>
 <button class="compact" data-center aria-label="Restablecer vista" title="Restablecer vista">${I('reset',16)}</button>
 </div>
 </div>
 </section>`;
 thoraxView=mountTorso($('.ribLab'),false);
}
const ribCopy={
 pair:['Antes y después','El Dr. Hugo Aguilar Villa y su equipo describen una remodelación de las costillas con osteosíntesis. Aquí se comparan dos contornos de la misma androide.','Los pares 11 y 12 aparecen en azul. La línea roja marca el contorno inicial de la cintura.'],
 motion:['Cambio de contorno','En esta representación, una osteotomía controlada permite modificar el ángulo de las costillas flotantes. Los extremos anteriores permanecen libres.','Mueve el control para comparar la cintura. La animación simplifica el cambio de forma.'],
 plate:['Fijación con titanio','Una placa estabiliza cada costilla remodelada. El dispositivo ilustrado tiene cuatro tornillos y un orificio central libre.','Aquí se ven las costillas 11 y 12 de un lado. La selección de costillas depende de la anatomía.']
};
function mountTorso(host,hero){
 const boxes=[...host.querySelectorAll('.specimen')],canvases=boxes.map(b=>b.querySelector('canvas'));
 const views=canvases.map(c=>typeof WebGL2RenderingContext==='undefined'?null:HavTorso.create(c));
 const offline=views.some(v=>!v);let contour=true;
 const ac=new AbortController(),on=(el,name,fn)=>el?.addEventListener(name,fn,{signal:ac.signal});
 const find=q=>host.querySelector(q),many=q=>[...host.querySelectorAll(q)];
 const PI=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 let frame=0,ro,disposed=false,spin=false,prev=0,move=null,anim=null,
   angle=hero?-2.83:-PI,pitch=0,skin=hero?.308:.235,detail=0,form=1,
   probe=0,px=.5,py=.5,active=-1,scale=1,state=hero?'hero':ribMode;
 const shot=()=>({angle,pitch,detail,skin,form,scale});
 const degrees=()=>Math.atan2(Math.sin(angle),Math.cos(angle));
 const limit=()=>{if(state==='plate'){angle=clamp(angle,-3.25,-2.08);pitch=clamp(pitch,-.45,.45)}};
 const paintPoster=()=>{
  host.classList.add('noGL');
  boxes.forEach((box,i)=>{
   if(offline){
    let name=hero?'hero':state==='plate'?'plate':state==='motion'&&form<.5?'before':box.dataset.model;
    let pic=box.querySelector('img');
    if(!pic){pic=document.createElement('img');box.append(pic)}
    pic.src=asset('hav'+name);
    pic.alt=name==='plate'?'Detalle de las placas de titanio':name==='before'?'Contorno inicial de la androide':'Contorno remodelado con las placas visibles';
   }
  })
 };
 function frameDraw(){
  if(disposed)return;
  if(offline){paintPoster();return}
  const ambient=Number(glass.value)/100,beam=Number(power.value)/100;
  boxes.forEach((box,i)=>{
   if(!hero&&i===0&&state!=='pair')return;
   const cs=canvases[i];
   const overlay=contour&&!hero&&i===1&&state!=='plate'&&form>.02;
   const marks=views[i].render({angle,pitch,detail,scale,contour:overlay,
     skin:clamp(skin*(1.49-.9*ambient),0,1),power:beam,probe:active===i?probe:0,px,py,form:state==='pair'?i:form});
   const path=box.querySelector('.initialLine path');
   path.setAttribute('d',marks?.outline||'');
   if(marks&&hero){
    const callout=find('.leader'),btn=find('.sourceTag'),art=box.getBoundingClientRect(),tag=btn.getBoundingClientRect();
    const target=marks[2],cx=art.left+target[0]*art.width,cy=art.top+target[1]*art.height;
    const x=tag.left-cx-7,y=tag.top+tag.height/2-cy;
    callout.style.visibility=x>26&&Math.cos(angle)<-.24?'visible':'hidden';
    let d=Math.max(20,x);callout.style.width=d+'px';callout.style.height='1px';callout.style.transform='none';callout.style.overflow='visible';
    callout.setAttribute('viewBox','0 0 '+d+' 1');
    callout.querySelector('path').setAttribute('d','M1 '+(-y)+' H'+(d*.52)+' L'+(d*.76)+' 0 H'+d);
    callout.querySelector('circle').setAttribute('cy',-y);
   }
   const dot=box.querySelector('.xrayDot');dot.hidden=!(active===i&&probe>0&&state!=='plate');
   if(!dot.hidden){
    dot.style.width=(cs.clientHeight*.272)+'px';
    dot.style.left=(px*100)+'%';dot.style.top=(py*100)+'%'
   }
   if(marks&&state==='plate'){
    many('.plateKeys span').forEach((a,j)=>{a.style.top=(marks[j][1]*100)+'%';a.style.setProperty('--connect',Math.max(8,cs.clientWidth*marks[j][0]-a.offsetWidth-a.offsetLeft-Math.min(cs.clientHeight/.94,cs.clientWidth/1.34)*.244)+'px')})
   }
  });
  for(let b of many('[data-camera]'))b.setAttribute('aria-pressed',Math.abs(Math.cos(angle-({front:0,back:-PI,flank:-PI/2})[b.dataset.camera])-1)<.008&&!spin);
 }
 function request(){if(!disposed&&!frame&&typeof requestAnimationFrame==='function')frame=requestAnimationFrame(run)}
 function run(time){
  frame=0;if(disposed)return;
  if(spin&&!document.hidden){angle+=Math.min((time-prev)/1000,.045)*.49;prev=time;request()}
  if(anim){
   let f=clamp((time-anim.at)/anim.ms,0,1),t=f*f*(3-2*f);
   const at=k=>anim.src[k]+(anim.dest[k]-anim.src[k])*t;
   angle=at('angle');pitch=at('pitch');skin=at('skin');detail=at('detail');form=at('form');scale=at('scale');
   if(f<1)request();else anim=null
  }
  if(state==='motion')find('#changeShape').value=Math.round(form*100);
  frameDraw()
 }
 function turn(on){
  spin=on;prev=performance.now();
  let b=find('[data-spin]');if(b){b.innerHTML=spin?'Ⅱ &nbsp; Pausar':I('play',14)+' Girar 360°';b.setAttribute('aria-pressed',spin)}
  if(spin){anim=null;request()}
 }
 function to(dest,ms=710){
  turn(false);
  let src=shot();if(dest.angle!==undefined&&state!=='plate')src.angle=dest.angle+Math.atan2(Math.sin(src.angle-dest.angle),Math.cos(src.angle-dest.angle));
  anim={src,dest:{...src,...dest},at:performance.now(),ms:ms||1};
  if(reduced.matches||offline||!ms)run(anim.at+anim.ms+1);else request()
 }
 function showMode(m,first=false){
  if(offline&&m==='motion')m='pair';
  const old=state;state=ribMode=m;host.dataset.mode=m;
  const [title,p,q]=ribCopy[m],plate=m==='plate';
  const parts=find('#ribText');
  parts.innerHTML=`<h2>${title}</h2><p>${p}</p><p>${offline&&m==="pair"?"Los pares 11 y 12 aparecen en azul. Abre Placas para ver las fijaciones.":q}</p>`;
  for(let b of many('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===m);
  find('.bModel figcaption span').textContent=plate?'Placas de titanio':m==='motion'?'Remodelación':'Después';
  find('.bModel figcaption small').textContent=plate?'XI / XII':m==='motion'?'01 — 02':'02';
  find('.plateKeys').hidden=!plate;find('.compareLine').hidden=plate;
  find('.morphLine').hidden=m!=='motion';
  find('.gripText').textContent=plate?'Arrastra para ver la placa en ángulo':'Arrastra para girar';
  canvases[1].setAttribute('aria-label',title+'. Arrastra o usa las flechas para girar.');
  active=-1;probe=0;
  find('[data-glass]').textContent='Retirar vidrio';
  if(plate){angle=degrees();if(angle>0)angle-=2*PI;to({angle:-2.58,pitch:0,detail:1,skin:0,scale:1,form:1},first?0:870)}
  else if(m==='motion'){
   form=0;angle=-PI;pitch=0;skin=.28;detail=0;scale=1;
   frameDraw();to({form:1},reduced.matches||offline?0:2050)
  }else to({angle:-PI,pitch:0,detail:0,scale:1,skin:.235,form:1},first||old==='plate'?0:500);
 }
 function clearProbe(){active=-1;probe=0;request()}
 function pointer(e,i){
  let r=canvases[i].getBoundingClientRect();px=(e.clientX-r.left)/r.width;py=(e.clientY-r.top)/r.height;
  active=i;probe=state==='plate'?0:1;request()
 }
 function interrupt(){
  if(anim){angle=anim.dest.angle;pitch=anim.dest.pitch;detail=anim.dest.detail;skin=anim.dest.skin;form=anim.dest.form;scale=1;anim=null}
  if(spin)turn(false)
 }
 canvases.forEach((c,i)=>{
  on(c,'pointerdown',e=>{if(offline||e.isPrimary===false)return;interrupt();c.setPointerCapture?.(e.pointerId);move={x:e.clientX,y:e.clientY,a:angle,p:pitch};pointer(e,i)});
  on(c,'pointermove',e=>{
   if(offline||e.isPrimary===false)return;
   if(move){
    let x=e.clientX-move.x,y=e.clientY-move.y;
    const speed=state==='plate'?1.45:5.8;
    angle=move.a+speed*x/c.clientWidth;pitch=clamp(move.p+y/c.clientHeight*1.65,-.51,.51);
    limit()
   }
   pointer(e,i)
  });
  on(c,'pointerleave',()=>{if(!move)clearProbe()});
  function stop(e){move=null;if(e.pointerType!=='mouse')clearProbe()}
  on(c,'pointerup',stop);on(c,'pointercancel',stop);on(c,'lostpointercapture',stop);
  on(c,'keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
   e.stopPropagation();e.preventDefault();interrupt();
   if(e.key==='Home'){if(hero)to({angle:-2.83,pitch:0});else showMode(state,true);return}
   angle+=e.key==='ArrowLeft'?-.158:e.key==='ArrowRight'?.158:0;
   pitch=clamp(pitch+(e.key==='ArrowUp'?-.10:e.key==='ArrowDown'?.10:0),-.51,.51);limit();request()
  })
 });
 for(let b of many('[data-mode]'))on(b,'click',()=>showMode(b.dataset.mode));
 for(let b of many('[data-camera]'))on(b,'click',()=>to({angle:{front:0,back:-PI,flank:-PI/2}[b.dataset.camera],pitch:0}));
 on(find('.compareLine'),'click',e=>{contour=!contour;e.currentTarget.setAttribute('aria-pressed',contour);request()});
 on(find('[data-center]'),'click',()=>showMode(state,true));
 on(find('[data-spin]'),'click',()=>{interruptMotion();turn(!spin)});
 function interruptMotion(){if(anim)interrupt()}
 on(find('[data-glass]'),'click',e=>{interrupt();let remove=skin>.06;e.currentTarget.textContent=remove?'Ver vidrio':'Retirar vidrio';to({skin:remove?0:.28},360)});
 for(let b of many('[data-form]'))on(b,'click',()=>to({form:Number(b.dataset.form)},1300));
 on(find('#changeShape'),'input',e=>{anim=null;form=e.target.value/100;request()});
 on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else request()});
 if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(request);for(let c of canvases)ro.observe(c)}
 on(window,'resize',request);
 if(offline){
   if(hero){find('.intro p').textContent='Vista estática del modelo. Abre la comparación para ver el contorno y las placas de titanio.';find('[data-v="motion"]').hidden=true}
   if(state==='motion')state=ribMode='pair'
  }
  if(!hero)showMode(ribMode,true);else frameDraw();
 return {refresh:request,layer(value){skin=value<0?.308*(1+value):.308+.692*value;request()},
 destroy(){disposed=true;ac.abort();ro?.disconnect();cancelAnimationFrame(frame);for(const v of views)v?.destroy()}}
}
