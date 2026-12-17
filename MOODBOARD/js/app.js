const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],main=$('#main'), viewer=$('#overlay'), large=$('#large');
const names=['Explorar','Órbita','Archivo','Cruces','RIBOSS','Tipo y color'],routes=[0,6,1,2,3,5],labels=['Espacios','Web','Presentaciones','Comunicaciones','Redes sociales'];
const pad=i=>String(i).padStart(2,'0'),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const icons={bookmark:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',exit:'M9 4V9H4M15 4V9H20M15 20V15H20M9 20V15H4',next:'M4 12H20M13 5L20 12L13 19',prev:'M20 12H4M11 5L4 12L11 19',go:'M5 19L19 5M6 5H19V18',down:'M5 9L12 16L19 9',plus:'M12 5V19M5 12H19',minus:'M5 12H19',play:'M7 4L20 12L7 20Z',layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',x:'M5 5L19 19M19 5L5 19',search:'M17 10.5A6.5 6.5 0 1 1 4 10.5A6.5 6.5 0 1 1 17 10.5ZM15 15L21 21',zoom:'M17 10.5A6.5 6.5 0 1 1 4 10.5A6.5 6.5 0 1 1 17 10.5ZM15 15L21 21M8 10.5H13M10.5 8V13',download:'M12 3V15M7 10L12 15L17 10M4 15V20H20V15',swap:'M3 8H20L15 3M21 16H4L9 21',divider:'M12 2V22M8 9L5 12L8 15M16 9L19 12L16 15',check:'M4 12L10 18L21 6',back:'M5 10A8 8 0 1 1 6 17M5 4V10H11',clip:'M4 4H20V20H4ZM4 9H20M8 4L10 9M14 4L16 9',copy:'M9 9H20V20H9ZM5 15H4V4H15V5',pause:'M8 5V19M16 5V19'};
const I=(name,n=18,fill=false)=>'<svg width="'+n+'" height="'+n+'" aria-hidden="true" viewBox="0 0 24 24" class="icon'+name+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="'+(fill||name==='play'?'currentColor':'none')+'"><path d="'+icons[name]+'"/></svg>';
const B=(a,title,icon,value='',css='round',n=18)=>`<button class="${css}" data-a="${a}" data-v="${value}" aria-label="${title}" title="${title}">${I(icon,n)}</button>`;
const L=(url,title)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title}${I('go',15)}</a>`;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),cache={};
function asset(id,kind='img'){
 const f=(kind==='t'?'t':'')+id+(kind==='v'?'.mp4':'.webp');
 if(!packed)return 'media/'+f;
 if(cache[f])return cache[f];
 const el=document.getElementById('m'+f),str=atob(el.textContent),bytes=new Uint8Array(str.length);
 for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
 el.remove();return cache[f]=URL.createObjectURL(new Blob([bytes],{type:kind==='v'?'video/mp4':'image/webp'}))
}
const img=(id,alt='',t=false)=>`<img src="${asset(id,t?'t':'img')}" alt="${esc(alt)}" draggable="false"${t?' loading="lazy"':''}>`;
const source=n=>[7,13,14,15,33].includes(n)?'Búsqueda':n<=12?'Dribbble':n===16?'Web':'Behance';
const all=records.map(([n,title,author,raw,theme,read,idea,tags,film,adobe])=>({n,title,author,ids:raw?raw.split(' '):[],theme,read,idea,tags:tags.split(','),film,adobe,src:source(n),url:sources[n-1],ch:chapters.findIndex(c=>c.ids.includes(n))}));
const ref=n=>all.find(r=>r.n===+n),owner=id=>all.find(r=>r.ids.includes(id)),moving=r=>r.ids.some(x=>info[x].v);
const seqs=['Perfil','Encuentro','Mano','Gesto','Conjunto','Rostros','Capas del perfil','Capas del cuerpo','Capas de la sala','Proceso 3D','Modelo de mano','Créditos'];
let depth=0;let storeOK=true,saved=[],notes={},pairs={},section=0,ch=0,filter=-1,query='',kind='Todas',use='Todos',lane=0,compare=false,pos=50,focusRef=null,viewPos=0,queue=[],mode='',tTimer,dustFrame,frame,tabBefore;
const key='hav-hugo-atlas.v1';
try{let state=JSON.parse(localStorage.getItem(key)||'{}');saved=(state.saved||[]).filter(ref);notes=state.notes||{};pairs=state.pairs||{}}catch{storeOK=false}
function persist(){try{localStorage.setItem(key,JSON.stringify({saved,notes,pairs}))}catch{storeOK=false;toast('Almacenamiento temporal. Exporta tus notas antes de cerrar.')}}
function toast(msg){let t=$('#toast');t.innerText=msg;t.classList.add('on');clearTimeout(tTimer);tTimer=setTimeout(()=>t.classList.remove('on'),2350)}
function drawHeader(){
 $('#nav').innerHTML=names.map((t,j)=>`<button data-a="page" data-v="${routes[j]}"${section===routes[j]?' aria-current="page"':''}>${t}${routes[j]===1?'<sup>33</sup>':''}</button>`).join('');
 $('#saveNav').innerHTML=I('bookmark',17,section===4)+'<span>Selección</span><span class="digits">'+saved.length+'</span>';$('#saveNav').setAttribute('aria-pressed',section===4);$('#saveNav').setAttribute('aria-label','Ver selección, '+saved.length+' referencias');
 $('#full').innerHTML=I(document.fullscreenElement?'exit':'full');if(!document.fullscreenEnabled)$('#full').hidden=true;
}
function go(s,c=-1){section=Number(s);filter=+c;query='';kind='Todas';use='Todos';if(section===2)compare=false;paint();window.scrollTo(0,0)}
function paint(){
 clearPlanet?.();clearScan?.();cancelAnimationFrame(dustFrame);drawHeader();
 if(section===0)home();else if(section===2)cross();else if(section===3)riboss();else if(section===5)studio();else if(section===6)planet();else archive();
}
function appear(el){if(!reduced.matches)el.animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.23,1,.32,1)'})}
function home(){
 let c=chapters[ch],r=ref(c.at),[a,b]=c.title.split(' '),credit=[['Robot Anatomy','Yauhen Kavaleu'],['Hologram','WantLine'],['Estudio de arcos','Imagen generada con IA'],['The Neuraverse','NEURA Robotics'],['4NE1 Teaser','Studio Float']][ch];
 if(!ch&&bones){credit=['Estudio costal','Imagen con IA'];a='Arcos';b='costales'}
 main.innerHTML=`<section class="stage">
 ${anatomyScene(c,credit)}<canvas id="dust" aria-hidden="true"></canvas>
 <div class="heroBody"><div class="intro">
 <div class="aHead"><div class="kicker">Territorio ${pad(ch+1)} <i>/ 05</i></div>${!ch?anatomyTabs():""}</div>
 <h1 class="big">${a} <em>${b}</em></h1><p>${!ch?(bones?'Recorre las costillas para ver cómo se unen el vidrio y el metal bajo la superficie.':'Recorre la cabeza con el cursor o el dedo para revelar el mecanismo bajo el vidrio.'):c.summary}</p>
 <div class="btns"><button class="solid" data-a="collection">Ver ${c.ids.length} referencias ${I('next',18)}</button><button class="flat" data-a="reel"><span class="play">${I('play',15)}</span>Ver secuencia</button></div>
 </div></div>
 <button class="sourceTag" data-a="cover" aria-label="Abrir ${credit[0]}"><svg class="leader" aria-hidden="true" viewBox="0 0 110 44" preserveAspectRatio="none"><path d="M0 3 H54 L94 43 H110" fill="none" stroke="currentColor" stroke-width=".9"/><circle cx="2" cy="3" r="2.8" fill="white"/></svg><span class="target">${I('plus',19)}</span><span><b>${credit[0]}</b><small>${credit[1]}</small></span></button>
 ${ch===0?'<div class="depth"><button data-a="depth" data-v="-100">Estructura</button><input aria-label="Capas de la figura, desde la estructura hasta la cubierta de vidrio" type="range" min="-100" max="100" step="1" value="'+depth+'" id="depth" title="Desliza para explorar las capas"><button data-a="depth" data-v="100">Vidrio</button></div>':''}
 <div class="reel"><div class="spread railHead"><div class="micro">${I('layers',16)} Territorios visuales</div><div class="hair"></div><div class="tools">${B('turn','Territorio anterior','prev','-1','compact',17)}${B('turn','Siguiente territorio','next','1','compact',17)}</div></div>
 <div class="rail" aria-label="Elegir territorio">${chapters.map((t,j)=>`<button data-a="chapter" data-v="${j}" class="tile" aria-pressed="${j===ch}">${img(t.thumb,'',true)}<span class="row"><span class="meta">${pad(j+1)}</span>${ch===j?'<i class="active"></i>':''}</span><b>${t.title}</b></button>`).join('')}</div></div></section>`;
 if(!ch){setDepth(depth);scanMount()}fitHeading();document.fonts?.ready.then(fitHeading);if(innerWidth<761){let rail=$('.rail');rail.scrollLeft=$('.tile[aria-pressed=true]').offsetLeft-rail.offsetLeft-16}
 if(!reduced.matches){
 appear($('.intro'));$('.art').animate([{opacity:.3},{opacity:1}],{duration:500,easing:'ease-out'});glow()
 }
 swipe($('.stage'),d=>change(ch+d))
}
function setDepth(value){
 depth=+value;let d=depth/100,t=$('#depth');
 t.value=depth;t.setAttribute('aria-valuetext',d===0?'Perfil central':d<0?'Estructura '+Math.abs(depth)+' %':'Vidrio '+depth+' %');
 if(bones){$('#frost').style.opacity=Math.max(0,.48+d*(d<0?.48:.52));return}
 $('#phase5').style.opacity=Math.max(0,d);
 $('#phase2').style.opacity=Math.max(0,Math.min(1,-d*1.7));
 $('#phase0').style.opacity=Math.max(0,-d*2.4-1.4);
}
function centerTabs(){let sel=$('.tabs [aria-pressed=true]');if(sel){let row=sel.parentNode;row.scrollLeft=sel.offsetLeft-row.offsetLeft-(row.clientWidth-sel.clientWidth)/2}}
function change(i){let target=(+i+5)%5;if(target===ch)return;ch=target;let old=document.activeElement?.dataset?.a;paint();if(['turn','chapter'].includes(old))$('.tile[aria-pressed=true]').focus({preventScroll:true})}
function swipe(el,handler){let tx,ty;el.addEventListener('touchstart',e=>{if(e.target.closest('.rail,video,input,button:not(.heroImg):not(.picture)')||e.touches.length!==1)return;tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});el.addEventListener('touchend',e=>{if(tx==null)return;let dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4)handler(dx>0?-1:1)},{passive:true})}
function glow(){
 let el=$('#dust'),ctx=el.getContext('2d'),stage=$('.stage'),w,h,x=0,y=0,px=0,py=0,last=0;
 const points=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()*2+.3,Math.random()*6]);
 stage.onpointermove=e=>{if(e.pointerType==='mouse'){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}};
 function render(t){
 if(!el.isConnected||reduced.matches)return;dustFrame=requestAnimationFrame(render);
 if(document.hidden||viewer.open||t-last<33)return;last=t;
 if(w!==el.clientWidth||h!==el.clientHeight){w=el.width=el.clientWidth;h=el.height=el.clientHeight}
 ctx.clearRect(0,0,w,h);px+=(x-px)*.12;py+=(y-py)*.12;
 for(const [u,v,r,m] of points){let a=w*(.35+u*.65)+px*r*17+Math.cos(t*.00025+m)*6,b=((v+1-t*.000008*r%1)%1)*h+py*r*13;
 ctx.fillStyle=(root.dataset.base==='white'?'rgba(0,82,194,':'rgba(213,235,255,')+(.17+.13*Math.cos(t*.0007+m))+')';ctx.beginPath();ctx.arc(a,b,r*.68,0,6.29);ctx.fill()}
 }
 dustFrame=requestAnimationFrame(render)
}
const mkTabs=(arr,current,action,offset=0)=>`<div class="tabs">${arr.map((t,j)=>`<button data-a="${action}" data-v="${j+offset}" aria-pressed="${j+offset===current}">${t}</button>`).join('')}</div>`;
function selectBox(id,arr,val,title){return `<label class="select"><select aria-label="${title}" id="${id}">${arr.map(([v,t])=>`<option value="${v}" ${val==v?'selected':''}>${esc(t)}</option>`).join('')}</select>${I('down',15)}</label>`}
function list(){
 return (section===4?saved.map(ref):all).filter(r=>(filter<0||r.ch===filter)&&(kind==='Todas'||(kind==='Movimiento'?moving(r):kind==='En línea'?r.adobe||r.film:r.src===kind))&&(use==='Todos'||r.tags.includes(use))&&clean([r.title,r.author,r.theme,r.read,r.tags,r.src,chapters[r.ch].title].join(' ')).includes(clean(query.trim())))
}
const note=(n)=>`<div class="note"><label class="micro" for="note${n}">Mi nota</label><textarea id="note${n}" data-note="${n}" rows="2" placeholder="¿Qué vale la pena conservar?">${esc(notes[n]||'')}</textarea></div>`;
function saveBtn(r,word=false){let yes=saved.includes(r.n);return `<button data-a="save" data-v="${r.n}" class="${word?'outline':'round'}" aria-pressed="${yes}" aria-label="${yes?'Quitar de la selección':'Guardar en selección'}" title="${yes?'Quitar de la selección':'Guardar en selección'}">${I('bookmark',17,yes)}${word?yes?'Guardada':'Guardar':''}</button>`}

function near(p,q){
 let rgb=h=>h.slice(1).match(/../g).map(k=>parseInt(k,16));
 if(!p?.length||!q?.length)return .4;
 const a=p.map(rgb),b=q.map(rgb);
 return 1-a.reduce((sum,c)=>sum+Math.min(...b.map(y=>Math.hypot(c[0]-y[0],c[1]-y[1],c[2]-y[2]))),0)/a.length/442
}
function similar(set){
 let score=r=>set.reduce((s,x)=>s+near(info[x.ids[0]]?.p,info[r.ids[0]]?.p)*3+
 x.tags.filter(k=>r.tags.includes(k)).length/Math.max(r.tags.length,x.tags.length)+(x.ch===r.ch?.35:0),0);
 return all.filter(r=>!r.adobe&&!set.includes(r)).map(r=>({n:r.n,pts:score(r)})).sort((a,b)=>b.pts-a.pts)
}
function affinities(rs){
 let panel=$('#affinities');
 if(!rs.length){panel.innerHTML='';return}
 let popular=labels.map(t=>({t,num:rs.filter(r=>r.tags.includes(t)).length})).sort((a,b)=>b.num-a.num)[0];
 let related=similar(rs).slice(0,2);
 panel.innerHTML=`<div class="relPanel"><div><div class="micro">Afinidades de tu selección</div><p>${popular.num} de ${rs.length} ${rs.length===1?'referencia':'referencias'} ${popular.num===1?'sugiere':'sugieren'} ideas para ${popular.t.toLowerCase()}.</p><span class="hint">Las sugerencias cambian según el color, el territorio y los usos que comparten.</span></div>${related.map(s=>{let r=ref(s.n);return '<button class="related" data-a="related" data-v="'+r.n+'">'+img(r.ids[0],'',true)+'<span>'+r.title+'</span>'+I('go',16)+'</button>'}).join('')}</div>`
}
function archive(){
 let sel=section===4;
 main.innerHTML=`<section class="page"><div class="kicker">HAV Academy &nbsp; / &nbsp; Dr. Hugo Aguilar</div>
 <div class="spread pagehead"><h2>${sel?'Mi selección':'Archivo visual'}<sup id="resultcount"></sup></h2>
 ${sel?`<button data-a="export" class="solid" ${saved.length?'':'disabled'}>Exportar notas ${I('download')}</button>`:`<label class="search">${I('search',17)}<input type="search" id="q" aria-label="Buscar en el archivo" placeholder="Buscar obra, autor o detalle" value="${esc(query)}"></label>`}</div>
 ${sel?`<p class="sub">${storeOK?'Las notas y la selección se guardan en este navegador.':'Sesión temporal. Exporta las notas antes de salir.'} La exportación incluye las fuentes y los colores de cada portada.</p>`:`<div class="spread filters">${mkTabs(['Todo',...chapters.map(c=>c.title)],filter,'filter',-1)}<div class="tools">${selectBox('format',['Todas','Movimiento','En línea','Búsqueda','Dribbble','Behance','Web'].map((v,i)=>[v,['Todo el archivo','Con video local','Video externo','Búsquedas','Dribbble','Behance','Sitio web'][i]]),kind,'Formato y fuente')}${selectBox('usage',['Todos',...labels].map((v,i)=>[v,i?v:'Todos los usos']),use,'Aplicación')}</div></div>`}
 ${sel?'<div id="affinities"></div>':''}<div class="grid" id="grid"></div><div class="foot"><span>Material de inspiración · Cada obra pertenece a su autor. Las búsquedas pueden cambiar.</span><button data-a="home">Volver al inicio ${I('next',15)}</button></div></section>`;
 fillGrid();centerTabs();
}
function fillGrid(){
 let rs=list();if(section===4)affinities(rs);$('#resultcount').textContent=pad(rs.length);
 $('#grid').innerHTML=rs.map(r=>`<article class="card"><button class="visual ${r.adobe?'webOnly':''}" data-a="detail" data-v="${r.n}" aria-label="Abrir ${r.title}">${r.adobe?`<span class="shape">${I('play',19)}</span><span class="micro">Video en Behance ↗</span>`:img(r.ids[0],r.title,true)}${r.n===28?'<span class="flag">REFERENCIA PRINCIPAL</span>':''}<span class="badge">${r.src.toUpperCase()}</span>${moving(r)||r.film||r.ids.length>1?`<span class="playlabel">${moving(r)?I('play',11):r.film?I('go',12):I('layers',13)}${r.ids.length>1?pad(r.ids.length):'VIDEO'}</span>`:''}</button>
 ${saveBtn(r)}<button class="cardttl" data-a="detail" data-v="${r.n}">${r.title} ${I('go',16)}</button><div class="by">${r.author}</div>${section===4?note(r.n):''}</article>`).join('')||`<div class="empty"><h3>${section===4?'Todavía no hay referencias guardadas':'No hay coincidencias'}</h3><p>${section===4?'Usa el marcador de una obra para añadirla aquí.':'Prueba con menos filtros o busca otro detalle.'}</p><button class="outline" data-a="page" data-v="1">Ver las 33 referencias ${I('next',16)}</button></div>`
}
function toggleSave(n){
 n=+n;if(saved.includes(n))saved=saved.filter(x=>x!==n);else saved.push(n);persist();drawHeader();
 if(section===4){fillGrid();$('[data-a=export]').disabled=!saved.length}
 $$('[data-a=save][data-v="'+n+'"]').forEach(el=>{let was=document.activeElement===el,b=el.classList.contains('outline'),p=el.parentElement;el.outerHTML=saveBtn(ref(n),b);if(was)p.querySelector('[data-a=save]').focus({preventScroll:true})});
 if(viewer.open){let p=$('#mynote');if(p)p.innerHTML=saved.includes(n)?note(n):''}
}
function download(){
 let result=['HAV Academy · Dr. Hugo Aguilar','Moodboard / Selección de referencias','Solo exploración visual. Revisar permisos con cada autor antes de publicar.','','Tipografía de portada · '+families[applied][0]+' '+appliedMass,'Paleta en estudio · '+schemes[scheme][0],...swatches.map(([name,code])=>name+' · '+code),'Fondo '+(root.dataset.base==='white'?'blanco':'negro')+' · Luz azul '+power.value+' % · Transparencia '+glass.value+' %',''];
 for(let n of saved){let r=ref(n);result.push(r.title+' — '+r.author,chapters[r.ch].title+' / '+r.tags.join(' · '),r.url,r.read,r.idea,...(r.ids.length?['Colores de la portada  '+info[r.ids[0]].p.join('  ')]:[]),'Mi nota — '+(notes[n]||'Sin nota'),'','─────────────────────────────────────────','')}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+result.join('\r\n')],{type:'text/plain;charset=utf-8'}));a.download='HAV - Selección visual.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
}
const palette=id=>`<div class="palette" aria-label="Colores extraídos de esta imagen">${info[id].p.map(hex=>`<button style="--sw:${hex}" data-a="copy" data-v="${hex}" title="Copiar ${hex}"><i></i>${hex.toUpperCase()}</button>`).join('')}</div>`;
const player=(id,loop=false)=>`<video controls playsinline preload="metadata" poster="${asset(id)}" src="${asset(id,'v')}" ${loop?'loop':''} muted aria-label="${owner(id).title}"></video>`;
function play(el){if(el)el.play().catch(()=>{})}
function pop(){if(!viewer.open){tabBefore=document.activeElement;viewer.showModal()}viewer.scrollTop=0}
function closeView(){
 viewer.querySelectorAll('video').forEach(v=>v.pause());viewer.close();viewer.replaceChildren();mode='';if(tabBefore?.isConnected)tabBefore.focus({preventScroll:true})
}
function detail(n,index=0,keep=false){
 if(!keep)queue=section===6?planetOrder():section===1||section===4?list().map(r=>r.n):chapters[ref(n).ch].ids;
 mode='detail';focusRef=ref(n);let r=focusRef;viewPos=index;
 let also=similar([r]).slice(0,2).map(s=>s.n);
 viewer.innerHTML=`<section class="lightbox"><div class="lightTop spread"><div class="minihead"><span class="micro">${chapters[r.ch].title}</span><i></i><span class="meta">${r.src}</span></div><div class="tools">${queue.length>1?B('jump','Obra anterior','prev','-1')+B('jump','Obra siguiente','next','1'):''}${B('close','Cerrar','x')}</div></div>
 <div class="detailBody"><div class="gallery"><div class="theater" id="still"></div><div id="stills"></div></div>
 <aside><div class="kicker">${r.n===28?'Referencia principal':r.theme}</div><h2>${r.title}</h2><p class="by">${r.author}</p>
 <div class="actions">${saveBtn(r,true)}${L(r.url,r.src==='Búsqueda'?'Abrir búsqueda':'Ver fuente')}${r.film?L(r.film,r.n===13?'Ver sesión':'Ver película'):''}</div>
 <div id="mynote">${saved.includes(r.n)?note(r.n):''}</div>
 <div class="reading"><div class="micro">Qué observar</div><p>${r.read}</p></div>
 <div class="reading"><div class="micro">Para explorar en HAV</div><p>${r.idea}</p></div>
 <div id="colors"></div><div class="reading"><div class="micro">Usos posibles</div><div class="usage">${r.tags.map(t=>`<button class="outline" data-a="use" data-v="${labels.indexOf(t)}">${t} ${I('go',12)}</button>`).join('')}</div></div>
 <div class="reading"><div class="micro">Afinidad de color y uso</div>${also.map(k=>`<button class="related" data-a="related" data-v="${k}">${img(ref(k).ids[0],'',true)} ${ref(k).title} ${I('next',15)}</button>`).join('')}</div></aside></div></section>`;
 pop();showStill();$('aside').scrollTop=0;viewer.querySelector('[data-a=close]').focus({preventScroll:true});
}
function showStill(d=0){
 let r=focusRef,box=$('#still');if(!box)return;
 if(r.adobe){box.innerHTML=`<div class="remote"><div class="kicker">Video externo · Adobe</div><h3>${r.title}</h3><button class="solid" data-a="online">${I('play',14)} Cargar con internet</button>${L(r.url,'Abrir en Behance')}</div>`;return}
 let len=r.ids.length;viewPos=(viewPos+d+len)%len;let id=r.ids[viewPos],v=info[id].v;
 box.innerHTML=v?player(id,true):`<button data-a="zoom" data-v="${id}" class="picture" aria-label="Ampliar imagen">${img(id,r.n===28?seqs[viewPos]:r.title)}<span class="round">${I('zoom',18)}</span></button>`;
 if(v&&(!reduced.matches||d!==0||viewPos>0))play(box.querySelector('video'));
 if(!box.dataset.bound){swipe(box,delta=>{if(len>1)showStill(delta)});box.dataset.bound="yes"}
 $('#stills').innerHTML=len===1?'':`<div class="spread gcontrols"><div class="minihead"><span class="meta">${pad(viewPos+1)} / ${pad(len)}</span> ${r.n===28?seqs[viewPos]:v?'Video':'Imagen'}</div><div class="tools">${B('still','Imagen anterior','prev','-1','compact',17)}${B('still','Imagen siguiente','next','1','compact',17)}</div></div><div class="thumbs">${r.ids.map((x,i)=>`<button data-a="pick" data-v="${i}" aria-label="${r.n===28?seqs[i]:'Vista '+(i+1)}" aria-pressed="${x===id}">${img(x,'',true)}${info[x].v?I('play',13):''}</button>`).join('')}</div>`;
 let sel=$('.thumbs [aria-pressed=true]');if(sel)sel.parentNode.scrollLeft=sel.offsetLeft-sel.parentElement.clientWidth/2+32;
 $('#colors').innerHTML=`<div class="reading"><div class="micro">Color de ${v?'la vista previa':'la imagen'}</div>${palette(id)}<span class="hint">Toca un color para copiar su código.</span></div>`;
}
function zoom(id){
 large.innerHTML=`<div class="zlayer"><div class="floattools tools">${B('zscale','Alternar aumento','zoom')}${B('zclose','Cerrar ampliación','x')}</div><div class="scrollzoom"><button data-a="zscale" aria-label="Alternar aumento">${img(id,id==='arcos'?'Estudio visual de arcos':id==='costal'?'Estudio costal generado con IA':owner(id).title)}</button></div></div>`;
 large.showModal()
}
function jump(d){
 if(mode==='motion')return reel(d);
 const q=queue.filter(n=>section!==4||!saved.includes(focusRef.n)||saved.includes(n));if(!q.length)return closeView();
 queue=q;detail(q[(q.indexOf(focusRef.n)+d+q.length)%q.length],0,true)
}
let reelIdx=0;
function reel(d=0){
 mode='motion';let c=chapters[ch],ids=c.reel.split(' ');reelIdx=d?(reelIdx+d+ids.length)%ids.length:0;let id=ids[reelIdx],r=owner(id);
 viewer.innerHTML=`<div class="movie"><div class="movieTop"><div class="minihead"><span class="kicker">En movimiento</span><i></i>${c.title}</div>${B('close','Cerrar secuencia','x')}</div>
 <div class="cinema">${player(id)}</div><div class="spread underfilm"><div><button data-a="related" data-v="${r.n}" class="filmname">${r.title} ${I('go',15)}</button><div class="by">${r.author}${r.n===28?' · '+seqs[r.ids.indexOf(id)]:''}</div></div>
 <div class="tools"><span class="meta">${pad(reelIdx+1)} / ${pad(ids.length)}</span>${B('jump','Clip anterior','prev','-1')}${B('jump','Clip siguiente','next','1')}</div></div><div class="marks">${ids.map((item,j)=>`<button aria-label="Ver clip ${j+1}" data-a="film" data-v="${j}" aria-pressed="${j===reelIdx}"><i></i></button>`).join('')}</div></div>`;
 pop();let v=viewer.querySelector('video');play(v);v.onended=()=>{if(reelIdx+1<ids.length)reel(1)};
}
function cross(){
 const [label,title,a,b,desc,idea,trial]=paths[lane], [u,v]=pairs[lane]||[a,b],ru=owner(u),rv=owner(v),custom=u!==a||v!==b;
 const controls=[u,v].map((id,j)=>{
 let r=owner(id);return `<div class="crCard"><div class="spread"><button class="crlink" data-a="exact" data-v="${id}"><span class="meta">${j?'B':'A'}</span>${r.title} ${I('go',15)}</button>${saveBtn(r)}</div>${selectBox('pair'+j,all.filter(o=>!o.adobe&&o.n!==owner(j?u:v).n).map(o=>[o.n,o.title]),r.n,'Cambiar referencia '+(j?'B':'A'))}</div>`});
 const render=(id,j)=>`<button class="pairImg" data-a="exact" data-v="${id}" aria-label="Ampliar ${owner(id).title}">${img(id,owner(id).title)}<span class="flag">${j?'B':'A'} &nbsp; / &nbsp; ${owner(id).theme}</span></button>`;
 main.innerHTML=`<section class="page crosses"><div class="kicker">Aplicaciones posibles</div>
 <div class="spread crosshead"><h2>Cruces</h2>${mkTabs(labels,lane,'lane')}</div>
 <div class="cgrid"><div class="comparePane"><div class="di ${compare?'overlay':''}">${render(u,0)}${render(v,1)}${compare?`<input type="range" min="1" max="99" value="${pos}" aria-label="Deslizar para comparar" id="wipe"><div class="divide">${I('divider',24)}</div>`:''}</div>
 <div class="pairCtrls">${controls.join('')}</div></div>
 <div class="crCopy"><div class="micro">${pad(lane+1)} &nbsp; / &nbsp; ${label}</div><h3>${custom?ru.theme+' × '+rv.theme:title}</h3>
 <p>${custom?ru.read+' '+rv.read:desc}</p>
 <div class="trial">${custom?'Para '+label.toLowerCase()+', explorar '+trial+'. ¿Qué aporta cada una de estas dos referencias?':idea}</div>
 <div class="actions"><button class="outline" data-a="compare" aria-pressed="${compare}">${I(compare?'grid':'divider',16)}${compare?'Lado a lado':'Superponer'}</button>${B('swap','Intercambiar obras','swap')}${B('reset','Restaurar cruce original','back')}</div><div class="hint">Cambia las obras con los selectores bajo las imágenes.</div>
 </div></div></section>`;
 centerTabs();if(compare)wipe();appear($('.comparePane'))
}
function wipe(){let di=$('.di');di.style.setProperty('--pos',pos+'%')}
function riboss(){
 main.innerHTML=`<section class="ribs"><div class="ribArt">${img('arcos','Estudio abstracto en vidrio y metal inspirado en la geometría costal')}</div><div class="ribBody"><div class="kicker">Contexto &nbsp; / &nbsp; HAV Academy</div>
 <h2>RIBOSS</h2>
 <p>El Dr. Hugo Aguilar Villa describe RIBOSS como una técnica de remodelación costal con osteosíntesis. Para el moodboard, nos interesa una pregunta visual.</p>
 <h3>¿Cómo mostrar la estructura sin perder el contorno?</h3><p>En el perfil de Kavaleu, la envoltura y el mecanismo se leen al mismo tiempo. Aquí exploramos esa relación en una serie de arcos de vidrio.</p>
 <div class="tools"><button class="solid" data-a="subject" data-v="1">Explorar costillas ${I('next')}</button>${L('https://havplasticsurgery.com/riboss/','Fuente de HAV')}</div>
 </div><button class="rcredit" data-a="zoom" data-v="arcos">${I('zoom')}<span>Estudio de arcos · Imagen generada con IA<small>Exploración abstracta, sin valor anatómico ni clínico.</small></span></button></section>`
}
function setPair(n,j){
 let p=pairs[lane]||paths[lane].slice(2,4);p[j]=ref(n).ids[0];pairs[lane]=p;persist();cross()
}
document.addEventListener('input',e=>{
 let el=e.target;if(el.id==='q'){query=el.value;fillGrid()}
 if(el.id==='depth')setDepth(el.value);if(el.id==='wipe'){pos=Number(el.value);wipe()}
 if(el.dataset.note){notes[el.dataset.note]=el.value;persist();let second=main.querySelector('[data-note="'+el.dataset.note+'"]');if(second&&second!==el)second.value=el.value}
});
document.addEventListener('change',e=>{let el=e.target;if(el.id==='format'){kind=el.value;fillGrid()}if(el.id==='usage'){use=el.value;fillGrid()}if(el.id.startsWith('pair'))setPair(el.value,+el.id.slice(-1))});
document.addEventListener('fullscreenchange',drawHeader);
document.addEventListener('click',async e=>{
 let target=e.target.closest('[data-a]');if(!target)return;let {a,v}=target.dataset,n=+v;
 switch(a){
 case 'depth':setDepth(depth===n?0:n);break;case 'page':showLight(false);go(n);break;case 'home':bones=false;depth=0;ch=0;go(0);break;case 'saved':go(4);break;
 case 'chapter':change(n);break;case 'turn':change(ch+n);break;case 'subject':chooseSubject(n);break;case 'cover':(!ch&&bones)?zoom('costal'):chapters[ch].at?detail(chapters[ch].at):go(3);break;
 case 'collection':go(1,ch);break;case 'filter':filter=n;archive();break;
 case 'save':toggleSave(n);break;case 'export':download();break;
 case 'detail':detail(n);break;case 'related':{let idx=mode==='motion'?ref(n).ids.indexOf(chapters[ch].reel.split(' ')[reelIdx]):0;detail(n,Math.max(0,idx));if(!queue.includes(n))queue=chapters[ref(n).ch].ids;break}case 'exact':detail(owner(v).n,owner(v).ids.indexOf(v));break;
 case 'full':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('El navegador no permite pantalla completa en esta vista.')}break;
 case 'close':closeView();break;case 'still':showStill(n);break;case 'pick':showStill(n-viewPos);break;case 'jump':jump(n);break;
 case 'reel':reel();break;case 'film':if(reelIdx!==n)reel(n-reelIdx);break;
 case 'zoom':zoom(v);break;case 'zclose':large.close();large.replaceChildren();break;
 case 'zscale':{let el=$('.scrollzoom'),b=el.querySelector('button'),f=b.getBoundingClientRect(),rx=e.detail&&e.target.closest('.scrollzoom')?(e.clientX-f.x)/f.width:.5,ry=e.detail&&e.target.closest('.scrollzoom')?(e.clientY-f.y)/f.height:.5;el.classList.toggle('enlarged');el.scrollLeft=rx*el.scrollWidth-el.clientWidth/2;el.scrollTop=ry*el.scrollHeight-el.clientHeight/2;break}
 case 'copy':try{await navigator.clipboard.writeText(v.toUpperCase());target.lastChild.textContent='Copiado';setTimeout(()=>target.lastChild.textContent=v.toUpperCase(),1400)}catch{let range=document.createRange();range.selectNodeContents(target);window.getSelection().removeAllRanges();window.getSelection().addRange(range)}break;
 case 'lane':lane=n;pos=50;cross();break;
 case 'use':{let r=focusRef;closeView();lane=n;pos=50;let original=paths[n].slice(2,4);if(!r.adobe){if(!original.some(x=>owner(x).n===r.n))original[0]=r.ids[viewPos];pairs[n]=original}else delete pairs[n];go(2);break}
 case 'compare':compare=!compare;cross();break;case 'swap':pairs[lane]=(pairs[lane]||paths[lane].slice(2,4)).reverse();persist();cross();break;
 case 'reset':delete pairs[lane];pos=50;compare=false;persist();cross();break;
 case 'online':$('#still').innerHTML=`<iframe title="${focusRef.title}" allow="fullscreen" allowfullscreen src="https://www-ccv.adobe.io/v1/player/ccv/${focusRef.adobe}/embed?api_key=behance1&amp;bgcolor=%23191919"></iframe><div class="onlineLink">${L(focusRef.url,'Reproducir en Behance')}</div>`;break
 }
});
viewer.oncancel=e=>{e.preventDefault();closeView()};large.onclose=()=>large.replaceChildren();
window.addEventListener('keydown',e=>{
 if(!panel.hidden||large.open||e.target.matches('input,select,textarea,video')||e.metaKey||e.altKey||e.ctrlKey)return;
 let d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();
 if(viewer.open){if(mode==='detail'&&focusRef.ids.length>1&&!e.shiftKey)showStill(d);else jump(d)}
 else if(section===0)change(ch+d);else if(section===2){lane=(lane+d+5)%5;cross()}
});
document.addEventListener('DOMContentLoaded',()=>{paint();reduced.addEventListener('change',()=>{if([0,6].includes(section))paint()})})

const root=document.documentElement,panel=$('#light'),bulb=$('#lightBtn'),power=$('#power'),glass=$('#glass');
const daylight=[['Blanco','#FFFFFF'],['Plata','#DCE1E8'],['Grafito','#59616E'],['Negro','#08090B'],['Rojo','#FF2437'],['Azul eléctrico','#005AFF']];
const evening=[['Plata','#C0C6CF'],['Acero','#949DA9'],['Grafito','#343942'],...daylight.slice(3)];
let swatches,initialScheme=-1;
function paletteFor(base){
 let next=changeInk(base);
 if(swatches===next)return;
 swatches=next;
 $('#studyColors').innerHTML=swatches.map(([name,code])=>'<button data-a="copy" data-v="'+code+'" title="Copiar '+name+' '+code+'" aria-label="Copiar '+name+' '+code+'"><i style="--sw:'+code+'"></i><span>'+code+'</span></button>').join('');
}
$('#leaveLight').innerHTML=I('x',16);
function lighting(base=root.dataset.base){
 root.dataset.base=base;paletteFor(base);
 for(let slider of [power,glass])slider.style.setProperty('--fill',slider.value+'%');
 root.style.setProperty('--power',power.value/100);
 root.style.setProperty('--glass-level',glass.value/100);
 root.style.setProperty('--transmission',1-.48*(glass.value/100)**3);
 $('#lum').textContent=power.value+' %';$('#pct').textContent=glass.value+' %';
 $$('#bases button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.base===base));
 $('meta[name="theme-color"]').content=base==='white'?'#FAFBFC':'#08090B';
}
function showLight(on,focus=false){
 panel.hidden=!on;bulb.setAttribute('aria-expanded',String(on));
 if(on)$('#bases button[aria-pressed=true]').focus({preventScroll:true});
 else if(focus)bulb.focus({preventScroll:true})
}
bulb.onclick=()=>showLight(panel.hidden);
$('#leaveLight').onclick=()=>showLight(false,true);
$('#restore').onclick=()=>{scheme=0;power.value=78;glass.value=55;lighting('white')};
for(let b of $$('#bases button'))b.onclick=()=>lighting(b.dataset.base);
for(let slider of [glass,power])slider.oninput=()=>lighting();
function rememberLight(){
 try{localStorage.setItem(key+'.light',JSON.stringify({base:root.dataset.base,p:power.value,g:glass.value,scheme}))}catch{}
}
panel.addEventListener('change',rememberLight);
panel.addEventListener('click',e=>{if(e.target.closest('#bases button,#restore'))rememberLight()});
document.addEventListener('click',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!bulb.contains(e.target))showLight(false)});
document.addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape'){e.preventDefault();showLight(false,true)}});
panel.addEventListener('focusout',e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget)&&!bulb.contains(e.relatedTarget))showLight(false)});
try{
 let settings=JSON.parse(localStorage.getItem(key+'.light'));
 if(settings&&['white','black'].includes(settings.base)&&Number.isFinite(+settings.p)&&Number.isFinite(+settings.g)){
 root.dataset.base=settings.base;power.value=settings.p;glass.value=settings.g;initialScheme=Number.isInteger(settings.scheme)?settings.scheme:-1;
 }
}catch{}
