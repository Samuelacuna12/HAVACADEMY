// Datos, cálculos y componentes compartidos.
const KEY="hav-metrics-studio-v1", $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], clone=x=>JSON.parse(JSON.stringify(x));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>"x"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const STAGES=["Idea","Guion","Grabación","Edición","Aprobación","Publicado"], FORMATS=["Reel","Carrusel","Historia","YouTube"], STATES=["Pendiente","En curso","Completado"];
const CHECKS=["El naranja-rojo aparece una sola vez","El fondo tiene luz y capas, no es blanco plano","Máximo tres Placas de Certeza por Reel de 60 s, nunca seguidas","Nombre y credencial en los primeros cinco segundos","Logo sin deformar y sin foto con detalle detrás","Sin texturas viscerales ni sangre"];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`, day=s=>new Date(s+"T12:00:00");
const plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)}, today=()=>iso(new Date());
const fdate=s=>s?day(s).toLocaleDateString("es",{day:"numeric",month:"short"}):"Sin fecha";
const LISTS=["deliverables","kpis","pieces","weeks","campaigns","todos","issues","programs"];
const isDate=s=>typeof s==="string"&&/^\d{4}-\d\d-\d\d$/.test(s);
const valid=s=>!!s&&["deliverables","kpis","pieces","weeks"].every(k=>Array.isArray(s[k]))&&s.weeks.length>0&&s.weeks.every(w=>Array.isArray(w)&&isDate(w[0])&&isDate(w[1]))&&LISTS.every(k=>s[k]==null||(Array.isArray(s[k])&&s[k].every(x=>x&&typeof x==="object")))&&s.kpis.every(k=>k.id&&k.vals&&typeof k.vals==="object");
const normal=s=>{for(const k of LISTS)s[k]??=clone(HAV_BASE[k]);return s};
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(valid(s))return normal(s)}catch{}return clone(HAV_BASE)}
function example(){const s=clone(HAV_BASE),E=HAV_EJEMPLO;s.kpis.forEach(k=>{E.vals[k.id].forEach((v,i)=>k.vals[s.weeks[i][0]]=v);k.goal=E.goals[k.id]??k.goal});
 s.pieces=E.pieces.map(([title,format,stage,date],i)=>({id:"e"+i,title,format,stage,date,owner:"",link:"",cover:"",script:"",checks:stage==="Publicado"?[0,1,2,3,4,5]:[0,1]}));
 s.campaigns=E.campaigns.map(([name,week,spend,leads],i)=>({id:"c"+i,name,week,spend,leads}));s.todos=E.todos.map(([text,owner,done],i)=>({id:"t"+i,text,owner,done:!!done,week:"2026-12-21"}));s.issues=E.issues.map(([text],i)=>({id:"i"+i,text,done:false}));
 Object.assign(s.programs[0],{price:4500,seats:12,sold:5,promise:"Promesa de ejemplo",vehicle:"",date:"2027-02-12"});return s}
let real=load(),demo=false,S=real,view="inicio",mode="tablero",total=false,week,month=today().slice(0,7);
function weeksOk(){while(S.weeks.at(-1)[1]<today()){const a=plus(S.weeks.at(-1)[1],1);S.weeks.push([a,plus(a,6)])}}
function toast(t){$(".toast")?.remove();const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=t;($("dialog[open]")||document.body).append(d);setTimeout(()=>d.remove(),4200)}
function save(){if(demo)return;try{localStorage.setItem(KEY,JSON.stringify(real))}catch{toast("No se pudo guardar. Descarga un respaldo desde Conexiones.")}}
weeksOk();week=(S.weeks.find(w=>w[1]>=today())||S.weeks.at(-1))[0];
const label=w=>`${fdate(w[0])} – ${fdate(w[1])}`, cur=()=>S.weeks.find(w=>w[0]===week)||S.weeks.at(-1), wi=w=>S.weeks.indexOf(w), prev=w=>S.weeks[wi(w)-1];
const sum=(a,f)=>a.reduce((t,x)=>t+(+x[f]||0),0), nn=v=>v===""||v==null||!isFinite(v)?null:Math.max(0,+v);
// Si nadie escribió el valor, se calcula con lo que ya está en Studio, Pauta y Reunión.
function auto(k,w){const c=S.campaigns.filter(x=>x.week===w[0]);
 if(k.id==="piezas")return S.pieces.filter(p=>p.stage==="Publicado"&&p.date>=w[0]&&p.date<=w[1]).length||null;
 if(k.id==="inversion")return c.length?sum(c,"spend"):null;
 if(k.id==="cpl"){const l=sum(c,"leads");return l?sum(c,"spend")/l:null}
 if(k.id==="todos"){const t=S.todos.filter(x=>x.week===w[0]);return t.length?t.filter(x=>x.done).length/t.length*100:null}
 return null}
const val=(k,w)=>w?k.vals[w[0]]??auto(k,w):null, kpi=id=>S.kpis.find(k=>k.id===id);
const num=v=>Number(v).toLocaleString("es-CO",{maximumFractionDigits:1}), fmt=(v,u)=>u==="USD"?"$"+num(v):num(v)+(u==="%"?"%":u?" "+u:"");
const goal=k=>k.goal==null?"Sin definir":({gte:"≥ ",lte:"≤ ",lt:"< "}[k.op]||"")+fmt(k.goal,k.unit);
const state=(k,w)=>{const v=val(k,w);if(v==null)return"nodata";if(k.goal==null)return"nogoal";return(k.op==="gte"?v>=k.goal:k.op==="lt"?v<k.goal:v<=k.goal)?"ok":"off"};
const STX={ok:"En meta",off:"Fuera de meta",nogoal:"Falta la meta",nodata:"Sin dato"}, tag=s=>`<span class="tag ${s}">${STX[s]}</span>`;
const late=d=>d.status!=="Completado"&&d.due<today(), overdue=()=>S.deliverables.filter(late).sort((a,b)=>a.due.localeCompare(b.due));
const show=(k,w)=>{const v=val(k,w);return v==null?"Sin dato":fmt(v,k.unit)};

// Selector propio (lista) y calendario propio. El valor vive en un input oculto que emite "change".
const pick=(o,v,at="",lab="Elegir")=>{const l=o.map(x=>Array.isArray(x)?x:[x,x]),t=l.find(x=>x[0]===v)?.[1]??"Elegir";return`<span class="sel" data-o="${esc(JSON.stringify(l))}"><button type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(lab)}: ${esc(t)}"><span>${esc(t)}</span></button><input type="hidden" value="${esc(v)}" ${at}></span>`};
const pickDate=(v,at="",lab="Fecha")=>`<span class="sel date"><button type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(lab)}: ${fdate(v)}"><span>${fdate(v)}</span></button><input type="hidden" value="${esc(v)}" ${at}></span>`;
let pop=null;
function closePop(focus){if(!pop)return;const b=pop.btn;pop.el.remove();b.setAttribute("aria-expanded","false");pop=null;if(focus&&b.isConnected)b.focus()}
function openPop(btn){if(pop?.btn===btn){closePop(true);return}closePop();const box=btn.closest(".sel"),inp=$("input",box),el=document.createElement("div");el.className="pop";pop={btn,el};
 const set=(v,t)=>{inp.value=v;$("span",btn).textContent=t;closePop(true);inp.dispatchEvent(new Event("change",{bubbles:true}))};
 if(box.classList.contains("date")){el.classList.add("month");el.setAttribute("role","dialog");el.setAttribute("aria-label","Elegir fecha");let m=(inp.value||today()).slice(0,7);
  const draw=f=>{const {days,first}=monthDays(m);el.innerHTML=`<div class="acts sp"><button type="button" class="btn sec min" data-p="-1" aria-label="Mes anterior">←</button><b>${first.toLocaleDateString("es",{month:"long",year:"numeric"})}</b><button type="button" class="btn sec min" data-p="1" aria-label="Mes siguiente">→</button></div><div class="g">${["L","M","X","J","V","S","D"].map(x=>`<span>${x}</span>`).join("")}${days.map(d=>`<button type="button" data-d="${d}" class="${d===inp.value?"on":""} ${d.slice(0,7)!==m?"out":""}" aria-label="${fdate(d)}">${+d.slice(8)}</button>`).join("")}</div><div class="acts end"><button type="button" class="btn sec min" data-d="">Quitar fecha</button></div>`;f&&($(f,el)||$("[data-d]",el)).focus()};
  el.onclick=e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();if(b.dataset.p){const x=day(m+"-01");x.setMonth(x.getMonth()+ +b.dataset.p);m=iso(x).slice(0,7);draw(`[data-p="${b.dataset.p}"]`)}else set(b.dataset.d,fdate(b.dataset.d))};pop.draw=draw}
 else{el.setAttribute("role","listbox");el.innerHTML=JSON.parse(box.dataset.o).map(([v,t])=>`<button type="button" role="option" data-v="${esc(v)}" aria-selected="${v===inp.value}">${esc(t)}</button>`).join("");el.onclick=e=>{const b=e.target.closest("[role=option]");if(b){e.stopPropagation();set(b.dataset.v,b.textContent)}}}
 (btn.closest("dialog")||document.body).append(el);btn.setAttribute("aria-expanded","true");pop.draw?.("[data-d].on");const r=btn.getBoundingClientRect();el.style.minWidth=r.width+"px";const h=el.offsetHeight,w=el.offsetWidth;el.style.left=Math.max(6,Math.min(r.left,innerWidth-w-8))+"px";el.style.top=(r.bottom+6+h>innerHeight&&r.top-h-6>0?r.top-h-6:Math.max(6,Math.min(r.bottom+6,innerHeight-h-6)))+"px";if(!pop.draw)($("[aria-selected=true]",el)||$("[role=option]",el))?.focus()}
function monthDays(m){const first=day(m+"-01"),off=(first.getDay()+6)%7,n=Math.ceil((off+new Date(first.getFullYear(),first.getMonth()+1,0).getDate())/7)*7;return{first,days:Array.from({length:n},(_,i)=>plus(iso(first),i-off))}}

// Regla de medición del manual como selector de semana.
function ruler(){const N=innerWidth<760?2:5,i=wi(cur()),a=Math.max(0,Math.min(i-N+2,S.weeks.length-N)),ws=S.weeks.slice(a,a+N),more=S.weeks.length>N;
 const p=(n,t,l)=>more?`<button class="paso" data-act="week" data-v="${S.weeks[i+n]?.[0]??""}" aria-label="${l}"${S.weeks[i+n]?"":" disabled"}>${t}</button>`:"";
 return`<div class="regla" role="group" aria-label="Semana">${p(-1,"‹","Semana anterior")}${ws.map(w=>`<button data-act="week" data-v="${w[0]}" aria-pressed="${w===cur()}"><b>SEM ${String(wi(w)+1).padStart(2,"0")}</b><small>${label(w)}</small></button>`).join("")}${p(1,"›","Semana siguiente")}</div>`}
function nice(m){const p=10**Math.floor(Math.log10(m||1));return[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=m)||1}
function chart(k){const ws=S.weeks.slice(-10),vs=ws.map(w=>val(k,w));if(vs.every(v=>v==null))return'<div class="empty"><p>El gráfico aparece al registrar la primera semana.</p></div>';
 const W=680,H=250,L=54,B=34,T=22,R=k.goal==null?12:104,max=nice(Math.max(...vs.map(v=>v||0),k.goal||0)*1.08||1),y=v=>H-B-(v/max)*(H-B-T),bw=(W-L-R)/ws.length,last=vs.reduce((a,v,i)=>v==null?a:i,-1);let g="";
 for(let i=0;i<=4;i++){const v=max*i/4;g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#d5dbdf"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${v&&max>=10000?num(v/1000)+"K":v.toLocaleString("es-CO",{maximumFractionDigits:2})}</text>`}
 ws.forEach((w,i)=>{const x=L+bw*i+bw/2,v=vs[i];if(v>0){const t=y(v),h=H-B-t,r=Math.min(4,h);g+=`<path d="M${x-12} ${H-B}V${t+r}q0-${r} ${r}-${r}h${24-2*r}q${r} 0 ${r} ${r}V${H-B}z" fill="#4293C2"/>`}if(i===last)g+=`<text class="val" x="${x}" y="${y(v)-7}" text-anchor="middle">${esc(fmt(v,k.unit))}</text>`;g+=`<text x="${x}" y="${H-12}" text-anchor="middle">Sem ${wi(w)+1}</text>`});
 if(k.goal!=null)g+=`<line x1="${L}" x2="${W-R}" y1="${y(k.goal)}" y2="${y(k.goal)}" stroke="#4f5d69" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W-R+8}" y="${y(k.goal)+4}">Meta ${esc(goal(k))}</text>`;
 ws.forEach((w,i)=>{const t=esc(`${label(w)}: ${show(k,w)}`);g+=`<rect class="hit" tabindex="0" x="${L+bw*i}" y="${T}" width="${bw}" height="${H-B-T}" data-x="${(L+bw*i+bw/2)/W*100}" data-y="${y(vs[i]||0)/H*100}" data-tip="${t}" aria-label="${t}"/>`});
 return`<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(k.name)} por semana">${g}</svg><div class="tip" hidden></div></div>`}
// Curva costal: dos lados, una costilla por métrica.
function costal(w){const n=S.kpis.length,rows=Math.ceil(n/2),H=rows*40+60,c={ok:0,off:0,nogoal:0,nodata:0};let g=`<line x1="200" x2="200" y1="8" y2="${H-18}" stroke="#aab5bc" stroke-width="1.5"/>`;
 S.kpis.forEach((k,i)=>{const s=state(k,w);c[s]++;const left=i<rows,r=left?i:i-rows,d=left?-1:1,t=rows>1?r/(rows-1):.5,len=78+Math.sin(Math.PI*(.2+t*.68))*92,y=20+r*40,x0=200+d*14,x=v=>200+d*v,tx=esc(`${k.name}: ${show(k,w)}. ${STX[s]}`);
  g+=`<path class="rib ${s}" tabindex="0" role="button" data-act="kpi" data-id="${esc(k.id)}" data-x="${x(len*.62)/4}" data-y="${y/H*100}" data-tip="${tx}" aria-label="${tx}" d="M${x0} ${y}C${x(len*.5)} ${y-9},${x(len)} ${y+2},${x(len)} ${y+42}"/>`});
 return`<div class="costal"><div class="chart" style="margin:0"><svg viewBox="0 0 400 ${H}" role="group" aria-label="Estado de las métricas">${g}</svg><div class="tip" hidden></div></div><div><span class="num">${c.ok}/${n}</span><p style="margin:8px 0 0">métricas en meta. Cada costilla es una métrica.</p><ul class="key"><li><i class="ok"></i>En meta<b>${c.ok}</b></li><li><i class="off"></i>Fuera de meta<b>${c.off}</b></li><li><i></i>Sin dato o sin meta<b>${c.nodata+c.nogoal}</b></li></ul></div></div>`}
const cover=(p,i=0)=>/^data:image\/(jpeg|png|webp);/.test(p.cover)?`<img class="cover" src="${esc(p.cover)}" alt="${esc(p.title)}">`:`<div class="cover type${i%2?" alt":""}"><i></i><span>${esc(p.title)}</span></div>`;
