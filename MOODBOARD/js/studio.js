const families=[
 ['Inter','Inter','Interfaz','Usaría Inter en menús y textos de lectura. Con IBM Plex Mono, las cifras y los códigos se distinguen de un vistazo.',300,800,460,-.068],
 ['Space Grotesk','Space','Titulares','La curva de la «a» y el corte de la «t» le dan ritmo a un título breve. Pondría el desarrollo de una clase en Inter.',300,700,500,-.055],
 ['Manrope','Manrope','Señalética','Las formas abiertas funcionan en nombres de sala y recorridos. Combinaría Manrope con IBM Plex Mono para numerar las estaciones.',300,800,540,-.05],
 ['Newsreader','Newsreader','Editorial','Los remates suavizan la geometría del metal. Probaría Newsreader en la apertura de una ponencia e Inter en las diapositivas de contenido.',300,800,420,-.044],
 ['Barlow Condensed','Barlow','Formato vertical','Su ancho permite titulares largos en historias y carteles estrechos. Usaría Manrope para acompañar el título con una frase corta.',400,600,600,-.023],
 ['IBM Plex Mono','Plex','Datos','Cada dígito ocupa el mismo ancho. Es útil para comparar medidas y alinear pies de figura bajo titulares en Space Grotesk.',400,400,400,-.052]
];
const ice=[['Hielo','#EDF3FA'],['Niebla','#C5D3E5'],['Acero','#485D73'],['Tinta','#0C1624'],['Carmín','#E91836'],['Azul láser','#004CFF']];
const midnight=[['Aluminio','#BBC8DA'],['Pizarra','#8C9EB7'],['Titanio','#27364A'],['Noche','#09111F'],['Rojo coral','#FF4954'],['Azul iónico','#277AFF']];
const schemes=[
 ['Radiografía','white',daylight,'Láminas y presentaciones',78,55],
 ['Grafito','black',evening,'Proyección y video',74,62],
 ['Hielo','white',ice,'Web y espacios',92,72],
 ['Azul noche','black',midnight,'Portadas y redes',98,36]
];
const ramps=[
 ['Grises','Fondos, capas y texto',['#FFFFFF','#F3F5F8','#DCE1E8','#C0C6CF','#949DA9','#717985','#59616E','#343942','#1A1E25','#08090B']],
 ['Azul eléctrico','Reflejos, luz y enfoque',['#ECF4FF','#D6E7FF','#ACCEFF','#77AAFF','#3985FF','#005AFF','#0045D8','#0637A1','#102858','#091733']],
 ['Rojo','Acentos y puntos de interés',['#FFF0F2','#FFDADD','#FFAFB6','#FF7E8B','#FF4954','#FF2437','#DA1025','#AF0E23','#761423','#3C0B14']]
];
let scheme=initialScheme,face=0,mass=460,specimen='Anatomía',applied=0,appliedMass=460;
try{let st=JSON.parse(localStorage.getItem(key+'.type'));
 if(st&&families[st.id]&&Number.isInteger(st.id)&&Number.isFinite(st.w)){
  face=applied=st.id;mass=appliedMass=Math.min(families[face][5],Math.max(families[face][4],st.w))
 }
}catch{}
function changeInk(base){
 if(schemes[scheme]?.[1]!==base)scheme=base==='black'?1:0;
 const colors=schemes[scheme][2],night=base==='black';
 root.dataset.scheme=scheme;
 const set=(k,v)=>root.style.setProperty('--'+k,v);
 set('blue',colors[5][1]);set('hot',colors[4][1]);set('a',night?(scheme===3?'#91bdff':'#7bb2ff'):(scheme===2?'#0042C3':'#004dda'));
 set('paper',colors[night?0:3][1]);set('sub',colors[night?1:2][1]);set('bg',scheme===0?'#fafbfc':colors[night?3:0][1]);
 if($('#schemeList')){$$('#schemeList button').forEach((el,i)=>el.setAttribute('aria-pressed',i===scheme));pickedInks()}
 return colors
}
function chooseScheme(i){
 scheme=i;const s=schemes[i];power.value=s[4];glass.value=s[5];lighting(s[1]);rememberLight()
}
function chips(colors){
 return colors.map(h=>`<button data-a="copy" data-v="${h}" style="--chip:${h}" title="Copiar ${h}" aria-label="Copiar ${h}"><i></i><span>${h}</span></button>`).join('')
}
function pickedInks(){
 const s=schemes[scheme];$('#schemeName').textContent=s[0];$('#inkBar').innerHTML=chips(s[2].map(p=>p[1]));
 $('#schemeRead').textContent='Luz azul '+power.value+' %  ·  Transparencia '+glass.value+' %'
}
function studio(){
 const glyph='M14.5 5.5l4 4M5 15l11.5-11.5a1 1 0 0 1 1.5 0L20.5 6a1 1 0 0 1 0 1.5L9 19l-5 1Z';icons.pen=glyph;
 main.innerHTML=`<section class="page studio"><div class="spread labIntro"><div><div class="kicker">Estudio visual</div><h2>Tipo y color</h2></div>
 <div class="tools"><button class="outline" id="specSave">Exportar estudio ${I('download',16)}</button><button class="solid tryIt">Probar en portada ${I('next',17)}</button></div></div>
 <div class="studySplit"><div class="typeStage">
 <div class="glassCrop" aria-hidden="true">${img('costal')}</div>
 <div class="spread"><span class="micro" id="faceName"></span><button id="editWord">Editar texto ${I('pen',16)}</button></div>
 <input id="tester" type="text" maxlength="32" value="${esc(specimen)}" placeholder="Escribe aquí" aria-label="Texto de prueba" spellcheck="false"><div id="accents">Aa Bb Ññ Éé · 0123456789</div>
 <div class="specBottom"><p id="whyType"></p><div class="weight"><label for="weight">Peso</label><input type="range" id="weight"><output for="weight" id="mass"></output></div></div>
 </div>
 <div id="faceList" role="group" aria-label="Comparar tipografías">${families.map(([name,font,role],i)=>`<button data-face="${i}"><b>${pad(i+1)}</b><span style="font-family:${font};font-weight:${families[i][6]}">${name}</span><small>${role}</small></button>`).join('')}</div></div>
 <div class="spread inkHead"><h3>Paletas</h3><button class="outline" id="scalesJump">Ver escalas ${I('down',16)}</button></div>
 <div id="schemeList" role="group" aria-label="Paletas para probar">${schemes.map(([name,base,colors,usage],i)=>`<button data-scheme-id="${i}"><span class="ribbon">${colors.map(([,c])=>'<i style="background:'+c+'"></i>').join('')}</span><span class="schemeCaption">${name} ${I('check',17)}</span><small>${usage}</small></button>`).join('')}</div>
 <div class="inkPicked"><div><h4 id="schemeName"></h4><p id="schemeRead"></p></div><div class="chipset" id="inkBar"></div></div>
 <div class="spread inkHead" id="scales"><h3>Escalas de color</h3><p>Toca un tono para copiar su código.</p></div>
 ${ramps.map(([n,usage,colors])=>`<div class="scaleRow"><div><h4>${n}</h4><p>${usage}</p></div><div class="chipset">${chips(colors)}</div></div>`).join('')}
 <div class="foot"><span>Pruebas de dirección visual para HAV Academy · Fuentes de Google Fonts incluidas en el archivo.</span><div class="tools"><button class="outline" id="defaultFace">Restablecer</button><button class="solid tryIt">Probar en portada ${I('next',18)}</button></div></div>
 </section>`;
 const word=$('#tester'),weight=$('#weight');
 word.oninput=()=>{specimen=word.value;fitWord()};
 word.onkeydown=e=>{if(e.key==='Enter')word.blur()};
 $('#editWord').onclick=()=>{word.focus();word.select()};
 weight.oninput=()=>{mass=+weight.value;syncType()};
 $$('#faceList button').forEach((el,i)=>el.onclick=()=>{face=i;mass=families[i][6];syncType()});
 $$('#schemeList button').forEach((el,i)=>el.onclick=()=>chooseScheme(i));
 $$('.tryIt').forEach(b=>b.onclick=()=>{applied=face;appliedMass=mass;try{localStorage.setItem(key+'.type',JSON.stringify({id:face,w:mass}))}catch{}ch=0;go(0)});
 $('#defaultFace').onclick=()=>{face=applied=0;mass=appliedMass=460;specimen='Anatomía';word.value=specimen;try{localStorage.removeItem(key+'.type')}catch{}chooseScheme(0);syncType()};
 $('#scalesJump').onclick=()=>$('#scales').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
 $('#specSave').onclick=exportStudy;syncType();changeInk(root.dataset.base)
}
function fitWord(){
 const el=$('#tester');if(!el||!el.clientWidth)return;
 const guess=el.clientWidth/(Math.max(4,(el.value||el.placeholder).length)*.565);
 let sz=Math.max(16,Math.min(guess*1.5,el.clientWidth*.226));
 el.style.fontSize=sz+'px';
 if(el.scrollWidth>el.clientWidth)el.style.fontSize=Math.max(16,sz*(el.clientWidth-7)/el.scrollWidth)+'px'
}
function syncType(){
 const [name,font,role,why,min,max,def,space]=families[face],el=$('#weight');
 $$('#faceList button').forEach((b,i)=>b.setAttribute('aria-pressed',i===face));
 $('#faceName').textContent=name+'  /  '+role;$('#whyType').textContent=why;$('#mass').textContent=mass;
 el.min=min;el.max=max;el.step=face===4?200:10;el.value=mass;el.disabled=min===max;el.style.setProperty('--position',(max===min?0:100*(mass-min)/(max-min))+'%');
 for(const t of [$('#tester'),$('#accents')]){t.style.fontFamily=font;t.style.fontWeight=mass}
 $('#tester').style.letterSpacing=space+'em';
 fitWord();document.fonts?.ready.then(fitWord)
}
function fitHeading(){
 let big=$('.big');if(!big||applied===0&&appliedMass===460||!big.clientWidth)return;
 const [name,font,,,,,,space]=families[applied];big.style.fontFamily=font;big.style.fontWeight=appliedMass;big.style.letterSpacing=space+'em';
 let em=big.querySelector('em');em.style.fontWeight=applied>3?400:Math.max(300,appliedMass-120);em.style.letterSpacing=space+'em';
 big.style.fontSize='';let start=parseFloat(getComputedStyle(big).fontSize);
 if(big.scrollWidth>big.clientWidth)big.style.fontSize=start*(big.clientWidth-12)/big.scrollWidth+'px'
}
window.addEventListener('resize',()=>{fitHeading();fitWord()});
function exportStudy(){
 const s=schemes[scheme],f=families[face];
 const text=['HAV Academy · Estudio visual','Exploración tipográfica y cromática','',f[0]+' · '+mass+' · '+f[2],specimen,f[3],'','Familias para comparar',...families.map(r=>r[0]+' — '+r[2]),'','Paleta seleccionada · '+s[0],$('#schemeRead').textContent,...s[2].map(t=>t.join('  ')),'','Paletas',...schemes.map(([n,,p])=>n+'  '+p.map(c=>c[1]).join('  ')),'','Escalas',...ramps.map(([n,,colors])=>n+'  '+colors.join('  '))];
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+text.join('\r\n')],{type:'text/plain;charset=utf-8'}));link.download='HAV - Tipo y color.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),7000)
}
lighting();
