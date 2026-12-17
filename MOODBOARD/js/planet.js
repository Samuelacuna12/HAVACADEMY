const planetOrder=()=>all.map(r=>r.n);
function planet(){
 const count=all.length, pi=Math.PI, tau=pi*2;
 function glyph(r){return `<span class="remotePoster s${r.n}" aria-hidden="true"><i></i>${I('play',18)}<small>Video externo</small></span>`}
 main.innerHTML=`<section class="space">
 <div class="cosmicTitle"><div class="kicker">${count} referencias</div><h2>Órbita</h2></div>
 <div id="sky" aria-label="Esfera de referencias" role="group">
 <div class="world"><canvas id="longitude" aria-hidden="true"></canvas></div>
 <div class="ring" aria-hidden="true"></div><div id="bodies">${all.map((r,j)=>`<button class="satellite" data-i="${j}" data-a="detail" data-v="${r.n}" aria-label="${esc(r.title)}">${r.adobe?glyph(r):img(r.ids[0],'',true)}<span>${pad(j+1)}</span></button>`).join('')}</div>
 </div>
 <div id="orbitDetail"></div>
 <div class="helm"><div class="tools">${B("orbPrev","Referencia anterior","prev","","round",18)}<button id="auto" class="round"></button>${B("orbNext","Referencia siguiente","next","","round",18)}</div>
 <span class="orbhint">Arrastra para girar. <span class="hoverOnly">Pasa el cursor para explorar.</span><span class="touchOnly">Toca una obra para abrirla.</span></span></div>
 </section>`;
 const sky=$('#sky'),world=$('.world'),canvas=$('#longitude'),ctx=canvas.getContext('2d'),els=$$('.satellite'),readout=$('#orbitDetail'),auto=$('#auto'),state=new AbortController(),opt={signal:state.signal};
 let yaw=0,pitch=0,playing=!reduced.matches,locked=false,selected=-1,hovered=-1,drag=null,blockClick=false,raf=0,last=0,R=1,dpr=1,aim=null,velocity=0,mediaTimer=0;
 let nodes=els.map((el,i)=>{
  const k=(i+16)%count,y=1-2*(k+.5)/count,r=Math.sqrt(1-y*y),lon=(k-16)*pi*(3-Math.sqrt(5));
  el.querySelector('img')?.setAttribute('loading','eager');
  return {el,y,lon,r}
 });
 function resize(){
  let box=world.getBoundingClientRect();R=Math.max(1,box.width/2);dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=canvas.height=Math.round(R*2*dpr);ctx.setTransform(dpr,0,0,dpr,R*dpr,R*dpr);
  sky.style.setProperty('--card',Math.max(63,R*.438)+'px');draw()
 }
 function preview(i,animated=false){
  if(i<0)return;
  const r=all[i],old=selected,clipId=r.ids.find(id=>info[id].v);
  if(i===old&&!animated)return;
  if(i!==old){
   clearTimeout(mediaTimer);readout.querySelector('video')?.pause();
   if(els[old])els[old].classList.remove('identified');selected=i;els[i].classList.add('identified');
   readout.innerHTML=`<button class="peek" data-a="detail" data-v="${r.n}" aria-label="Abrir ${esc(r.title)}">${r.adobe?glyph(r):img(r.ids[0],r.title)}<span class="badge">${r.adobe?'En línea':moving(r)?'Video':r.src}</span><i>${I('go',18)}</i></button>
   <div class="orbcopy"><div class="spread"><span class="micro">${chapters[r.ch].title}</span><span class="digits">${pad(i+1)} / ${count}</span></div>
   <button class="peekTitle" data-a="detail" data-v="${r.n}">${esc(r.title)}</button>
   <p class="by">${esc(r.author)}</p><p class="orbnote">${esc(r.theme)}</p></div>`
  }
  if(!reduced.matches&&clipId&&!readout.querySelector('video')){
   clearTimeout(mediaTimer);mediaTimer=setTimeout(()=>{
    if(!sky.isConnected||selected!==i||viewer.open||!readout.querySelector('.peek'))return;
    const clip=document.createElement('video');clip.muted=true;clip.playsInline=true;clip.loop=true;clip.setAttribute('aria-hidden','true');clip.src=asset(clipId,'v');if(info[clipId].w<info[clipId].h)clip.className='portrait';readout.querySelector('.peek').append(clip);play(clip)
   },animated?220:820)
  }
 }
 function mesh(sin,cos){
  if(!ctx)return;const dark=root.dataset.base==='black';
  ctx.clearRect(-R-1,-R-1,2*R+2,2*R+2);ctx.lineWidth=.72;
  ctx.strokeStyle=dark?'rgba(131,175,238,.26)':'rgba(31,77,142,.23)';
  const line=(lat,angle)=>{
   let first=true;const count=lat?90:54;
   for(let step=0;step<=count;step++){
    const v=lat?angle:pi*(step/count-.5),lon=lat?yaw+tau*step/count:yaw+angle;
    const m=Math.cos(v),x=Math.sin(lon)*m,y=Math.sin(v),z=Math.cos(lon)*m;
    if(z*cos-y*sin<-.01){first=true;continue}
    if(first)ctx.moveTo(x*R,(y*cos+z*sin)*R);else ctx.lineTo(x*R,(y*cos+z*sin)*R);first=false
   }
  };
  ctx.beginPath();for(let i=0;i<24;i++)line(false,tau*i/24);
  for(let i=-7;i<=7;i++)if(i)line(true,pi*i/16);ctx.stroke();
  ctx.beginPath();line(true,0);ctx.strokeStyle=dark?'#478ffdc9':'#005aff88';ctx.lineWidth=1.25;ctx.stroke();
  ctx.fillStyle=dark?'#8ab9f9':'#4d80cf';
  for(let i=0;i<320;i++){
   const t=i*2.399963+yaw,y=1-2*(i+.5)/320,m=Math.sqrt(1-y*y),z=m*Math.cos(t);
   if(z*cos-y*sin<0)continue;ctx.fillRect(R*m*Math.sin(t),(cos*y+sin*z)*R,1.3,1.3)
  }
 }
 function draw(){
  let sn=Math.sin(pitch),cs=Math.cos(pitch),best=-2,front=0;
  mesh(sn,cs);
  nodes.forEach(({el,y,r,lon},i)=>{
   const a=yaw+lon,x=Math.sin(a)*r,h=Math.cos(a)*r,dy=cs*y+sn*h,z=cs*h-sn*y;
   if(z>best){best=z;front=i}
   const on=z>-.065,angle=x*-23,scale=(.59+.49*Math.max(0,z))*(hovered===i?1.12:1);
   el.style.transform='translate3d('+(x*R).toFixed(2)+'px,'+(dy*R).toFixed(2)+'px,0) perspective(650px) rotateY('+angle.toFixed(2)+'deg) rotateX('+(dy*20).toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
   el.style.zIndex=hovered===i?500:100+Math.round(z*96);
   el.style.opacity=(on?Math.min(1,.72+.59*z):Math.max(.045,.19+z*.16)).toFixed(2);
   el.style.pointerEvents=on?'auto':'none';el.tabIndex=on?0:-1;
  });
  if(hovered<0&&!aim)preview(front)
 }
 function queueFrame(){if(!raf&&!document.hidden&&sky.isConnected)raf=requestAnimationFrame(tick)}
 function tick(time){
  raf=0;if(!sky.isConnected)return;
  const dt=last?Math.min(48,time-last):0;last=time;
  if(viewer.open||large.open||document.hidden||!panel.hidden){return}
  if(aim){
   let f=reduced.matches?1:1-Math.exp(-dt/120);
   yaw+=(aim.yaw-yaw)*f;pitch+=(aim.pitch-pitch)*f;
   if(Math.abs(aim.yaw-yaw)+Math.abs(aim.pitch-pitch)<.002){yaw=aim.yaw;pitch=aim.pitch;aim=null}
  }else if(!drag&&hovered<0&&!locked){
   if(playing){yaw+=dt*.00017;pitch*=Math.exp(-dt/7200)}
   if(Math.abs(velocity)>.00002){yaw+=velocity*dt;velocity*=Math.exp(-dt/210)}else velocity=0
  }
  draw();
  if(aim||(!drag&&hovered<0&&!locked&&(playing||velocity)))queueFrame()
 }
 function icon(){
  auto.innerHTML=I(playing?'pause':'play',17);
  auto.title=playing?'Pausar giro':'Iniciar giro';auto.setAttribute('aria-label',auto.title)
 }
 function toggle(){
  playing=!playing;velocity=0;aim=null;hovered=-1;locked=false;last=0;icon();queueFrame()
 }
 function center(i){
  const t=nodes[i];hovered=-1;playing=false;velocity=0;icon();
  const delta=-t.lon-yaw;
  aim={yaw:yaw+Math.atan2(Math.sin(delta),Math.cos(delta)),pitch:-Math.asin(t.y)};
  preview(i,true);queueFrame()
 }
 function step(d){center((selected+d+count)%count)}
 auto.onclick=toggle;$('[data-a=orbPrev]').onclick=()=>step(-1);$('[data-a=orbNext]').onclick=()=>step(1);
 sky.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.isPrimary===false)return;
  blockClick=false;aim=null;velocity=0;
  drag={x:e.clientX,y:e.clientY,u:e.clientX,t:e.timeStamp,a:yaw,b:pitch,id:e.pointerId,moved:false}
 },opt);
 sky.addEventListener('pointermove',e=>{
  if(drag&&drag.id===e.pointerId){
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   if(!drag.moved){sky.setPointerCapture?.(e.pointerId);sky.classList.add('dragging');drag.moved=true;blockClick=true;hovered=-1}
   yaw=drag.a+dx/R;pitch=Math.max(-1.48,Math.min(1.48,drag.b+dy/R));
   if(!reduced.matches)velocity=Math.max(-.004,Math.min(.004,(e.clientX-drag.u)/R/Math.max(10,e.timeStamp-drag.t)));
   drag.t=e.timeStamp;drag.u=e.clientX;queueFrame();return
  }
  if(e.pointerType==='touch'||drag)return;
  let target=e.target.closest('.satellite'),i=target?Number(target.dataset.i):-1;
  if(i===hovered)return;
  hovered=i;velocity=0;aim=null;if(i>=0)preview(i,true);queueFrame()
 },opt);
 function endDrag(e){
  if(!drag)return;
  if(drag.moved&&e.timeStamp-drag.t>110)velocity=0;
  drag=null;sky.classList.remove('dragging');queueFrame()
 }
 window.addEventListener('pointerup',endDrag,opt);window.addEventListener('pointercancel',endDrag,opt);
 sky.addEventListener('click',e=>{if(blockClick&&e.detail){e.preventDefault();e.stopPropagation()}blockClick=false},{...opt,capture:true});
 sky.addEventListener('pointerleave',()=>{if(drag)return;hovered=-1;queueFrame()},opt);
 sky.addEventListener('focusin',e=>{const target=e.target.closest('.satellite');if(target&&target.matches(':focus-visible')){hovered=+target.dataset.i;preview(hovered,true);queueFrame()}},opt);
 sky.addEventListener('focusout',()=>{hovered=-1;queueFrame()},opt);
 readout.addEventListener('pointerenter',()=>{locked=true;preview(selected,true)},opt);
 readout.addEventListener('pointerleave',()=>{locked=false;queueFrame()},opt);
 window.addEventListener('keydown',e=>{
  if(viewer.open||large.open||!panel.hidden||e.target.matches('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 },opt);
 const observe=new MutationObserver(()=>{if(viewer.open||large.open){hovered=-1;locked=false;readout.querySelector('video')?.pause()}else{if(readout.querySelector('video'))play(readout.querySelector('video'));else preview(selected,true);queueFrame()}});
 for(const [element,attr] of [[viewer,'open'],[large,'open'],[panel,'hidden'],[root,'data-base']])observe.observe(element,{attributes:true,attributeFilter:[attr]});
 window.addEventListener('resize',resize,opt);document.addEventListener('visibilitychange',queueFrame,opt);icon();resize();queueFrame();
 clearPlanet=()=>{state.abort();observe.disconnect();clearTimeout(mediaTimer);cancelAnimationFrame(raf);readout.querySelector('video')?.pause();clearPlanet=null}
}
