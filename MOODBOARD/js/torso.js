/* Modelo artístico de HAV. Coordenadas en unidades gráficas, sin escala clínica.
   En la vista posterior se ven cinco orificios por placa, cuatro fijaciones y
   un centro sin tornillo. Los pares XI y XII quedan libres por delante. */
const HavTorso=(()=>{
const T=HAV3,V=T.Vector3,pi=Math.PI,tau=2*pi;
const vec=p=>Array.isArray(p)?new V(...p):p;
const unit=(x,y,z)=>new V(x,y,z).normalize();
const axisY=unit(0,1,0),axisZ=unit(0,0,1);
const steel=0,black=1,chrome=2,ceramic=3,wire=4,signal=5,red=6,rib=7,low=8,plate=9,glass=10,polished=11,cobalt=12,gap=13;
const anchors=[],boundary=[];
let body;
function makeBody(){
 if(body)return body;
 // Los tres grupos comparten buffers durante el giro y la comparación.
 const bins=[0,1,2].map(()=>({p:[],n:[],k:[],i:[]}));
 let flex=0,fix=false;
 function add(g,kind,loc=null,rot=null){
  if(rot)g.applyQuaternion(rot);if(loc)g.translate(...vec(loc).toArray());
  const b=bins[fix?1:kind===glass?2:0],a=g.attributes,off=b.p.length/3;
  if(!a.normal)g.computeVertexNormals();
  for(let i=0;i<a.position.array.length;i++){b.p.push(a.position.array[i]);b.n.push(a.normal.array[i])}
  for(let i=0;i<a.position.count;i++)b.k.push(kind,flex);
  if(g.index){for(let i of g.index.array)b.i.push(i+off)}
  else for(let i=0;i<a.position.count;i++)b.i.push(i+off);
  g.dispose()
 }
 function grid(n,m,fun,k,loop=true){
  let p=[],ix=[],w=loop?m:m+1;
  for(let i=0;i<=n;i++)for(let j=0;j<w;j++){
   const v=fun(i/n,j/m);p.push(v.x,v.y,v.z);
   if(i<n&&j<m){let a=i*w+j,b=i*w+(j+1)%w;ix.push(a,b,a+w,b,b+w,a+w)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setIndex(ix);g.computeVertexNormals();add(g,k)
 }
 function curve(points){return new T.CatmullRomCurve3(points.map(vec),false,'centripetal')}
 function tube(points,radius,k,steps=24,sides=9){
  const c=curve(points),f=c.computeFrenetFrames(steps,false);
  grid(steps,sides,(t,s)=>{
   let i=Math.round(t*steps),r=typeof radius==='function'?radius(t):radius;
   return c.getPointAt(t).addScaledVector(f.normals[i],Math.cos(s*tau)*r).addScaledVector(f.binormals[i],Math.sin(s*tau)*r)
  },k)
 }
 const q=(a,b)=>new T.Quaternion().setFromUnitVectors(a,b);
 function cylinder(p,axis,r,len,k,n=20,rt=r){add(new T.CylinderGeometry(rt,r,len,n),k,p,q(axisY,axis))}
 function ring(p,axis,r,b,k,n=32){add(new T.TorusGeometry(r,b,7,n),k,p,q(axisZ,axis))}
 function box(x,y,z,w,h,d,k,rad=.035){add(new T.RoundedBoxGeometry(w,h,d,1,rad),k,[x,y,z])}
 function ball(p,x,y,z,k){add(new T.SphereGeometry(1,32,18).scale(x,y,z),k,p)}
 const shifted=(p,a,d)=>vec(p).clone().addScaledVector(a,d);
 function axle(p,a,r,style=0){
  // Casquillos, rodamiento y eje concéntricos.
  for(let [t,s,m] of [[0,1,black],[.09,.94,steel],[.15,.84,black],[.21,.67,chrome],[.26,.53,wire],[.3,.34,black],[.34,.18,chrome]]){
   cylinder(shifted(p,a,t*r),a,r*s,.09*r,m,32)
  }
  ring(shifted(p,a,.152*r),a,r*.90,r*.022,chrome);
  ring(shifted(p,a,.28*r),a,r*.5,r*.027,style?signal:chrome);
  let rot=q(axisZ,a);
  for(let j=0;j<8;j++){
   const u=j*pi/4,pin=new V(Math.cos(u)*r*.756,Math.sin(u)*r*.756,r*.205).applyQuaternion(rot).add(vec(p));
   cylinder(pin,a,r*.044,r*.07,steel,6)
  }
 }
 // Radio transversal, sagital y centro de cada sección de la coraza.
 const sections=[
 [-.05,2.17,1.29,-.04],[.22,2.16,1.30,-.02],[.60,2.08,1.28,0],[1.08,1.89,1.19,.01],[1.5,1.68,1.10,.012],
 [1.94,1.55,1.035,.016],[2.38,1.55,1.065,.016],[2.96,1.64,1.16,.018],[3.56,1.705,1.21,.025],[4.02,1.74,1.26,.02],[4.55,1.72,1.30,.035],
 [4.99,1.69,1.19,.015],[5.36,1.86,1.035,0],[5.60,2.02,.91,-.025],[5.78,2.00,.81,-.045],[5.91,1.77,.747,-.05],[6.045,1.25,.68,-.06],[6.23,.805,.602,-.064],[6.41,.64,.55,-.064],[6.68,.61,.54,-.064]];
 function profile(y,j){
  let i=0;while(i<sections.length-2&&sections[i+1][0]<y)i++;
  let a=sections[i],b=sections[i+1],d=b[0]-a[0],f=(y-a[0])/d,prev=sections[Math.max(0,i-1)],next=sections[Math.min(sections.length-1,i+2)];
  let m=(b[j]-prev[j])*d/(b[0]-prev[0]),n=(next[j]-a[j])*d/(next[0]-a[0]);
  return a[j]+f*(m+f*(3*(b[j]-a[j])-2*m-n+f*(2*(a[j]-b[j])+m+n)))
 }
 function shell(y,phi,e=0){
  let x=(profile(y,1)+e)*Math.sin(phi),c=Math.cos(phi);
  const sculpt=.38*Math.exp(-((Math.abs(x)-.805)**2)/.355-((y-4.59)**2)/.235)*Math.max(0,c);
  return new V(x,(y),profile(y,3)+(profile(y,2)+e)*c+sculpt)
 }
 for(let j=0;j<=40;j++){
  let y=1.015+j*.05;boundary.push([y,profile(y,1),profile(y,2),profile(y,3)])
 }
 flex=1;
 grid(112,144,(v,u)=>shell(-.05+6.73*v,tau*u),glass);
 function join(y0,y1,phi,k,r,delta=.005){
  tube(Array.from({length:22},(_,i)=>{let t=i/21;return shell(y0+(y1-y0)*t,phi(t),delta)}),r,k,44,6)
 }
 function seam(fn,start,end,k,r,dh=.002){tube(Array.from({length:35},(_,i)=>{let u=start+(end-start)*i/34;return shell(fn(u),u,dh)}),r,k,54,7)}
 const belt=a=>.40+.77*Math.sin(a)**2+.16*Math.max(0,-Math.cos(a));
 const collar=a=>5.45+.36*Math.sin(a)**2;
 grid(20,120,(v,u)=>shell(-.05+(belt(u*tau)+.05)*v,u*tau,-.06),steel);
 for(let off of [0,.055,.135])seam(a=>belt(a)+off,0,tau,off===.055?chrome:black,off===0?.042:.011);
 for(let y of [6.565,6.62,.025])seam(()=>y,0,tau,chrome,.018);
 for(let s of [-1,1]){
  // Paneles de cadera segmentados y líneas de separación de la carcasa.
  grid(22,36,(v,u)=>{let angle=s*(.49+2.07*u+.27*v);return shell(-.045+v*(belt(angle)-.03),angle,-.007)},polished,false);
  for(let u of [.48,2.57])join(-.04,.85,t=>s*(u+.26*t),black,.014);
  for(let j=0;j<4;j++)join(.22+j*.088,.45+j*.088,t=>s*(1.52+.42*t),black,.024);
  flex=3;for(let a of [.84,2.26])join(1.03,5.78,t=>s*(a+.19*Math.sin(2*pi*t+.33)),wire,.008);
  join(1.28,5.7,t=>s*(pi/2+.08*Math.sin(2*pi*t)),chrome,.014);
  join(5.38,6.2,t=>s*(.38+.83*t),chrome,.013);
  flex=1;for(let z of [-1,1])for(let j=0;j<3;j++){
   let a=s*(.81+j*.095+(z>0?0:1.95));
   let p=shell(belt(a)-.105,a,.006),n=unit(p.x,0,p.z);
   cylinder(p,n,.031,.027,black,12);cylinder(shifted(p,n,.015),n,.018,.012,chrome,6)
  }
 }
 flex=0;
 // Núcleo vertebral y cilindros centrales.
 const spine=y=>-.725-.104*Math.sin((y-2.4)*.81)+.52*Math.max(0,y-5.09);
 cylinder([0,3.19,-.48],axisY,.17,6.1,black);
 for(let i=0;i<19;i++){
  let y=.525+i*.306,z=spine(y);
  box(0,y,z,.395,.22,.365,steel,.047);box(0,y+.119,z,.316,.068,.286,black,.025);
  box(0,y-.012,z-.185,.168,.14,.085,wire,.022);
  for(let s of [-1,1]){
   box(.215*s,y,z,.14,.142,.25,chrome,.03);
   cylinder([.138*s,y,z-.182],axisZ,.036,.045,black,9);
   if(i%2===1)cylinder([.138*s,y,z-.21],axisZ,.018,.018,chrome,6)
  }
 }
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)tube(Array.from({length:14},(_,i)=>{let y=.49+i*.45;return [s*(.31+j*.043+.047*Math.sin(y*3+j*.22)),y,spine(y)+.05+j*.031]}),j===1?.035:.021,[black,wire,chrome,black][j],52,7);
  for(let j=0;j<3;j++)tube([[s*(1.24+j*.1),.46,.32],[s*(.91+j*.095),1.27,.36],[s*(.65+j*.096),1.88,.05],[s*(.48+j*.082),2.7,-.31],[s*(.41+j*.063),3.95,-.55]],.033+j*.005,[chrome,wire,black][j]);
  for(let j=0;j<2;j++){
   const a=unit(.16*s,1,.08),p=new V(s*(.38+j*.415),1.94,j?.12:-.40);
   cylinder(p,a,.128,2.26,chrome);
   for(let i of [-1,1]){
    cylinder(shifted(p,a,i*.903),a,.17,.59,black);
    for(let h of [.614,.71,1.03])cylinder(shifted(p,a,i*h),a,.181,.037,h===.71?steel:chrome);
   }
  }
  tube([[s*1.055,.5,.15],[s*.665,.81,.12],[s*.48,1.11,.12],[s*.34,1.25,.1]],.099,wire);
  for(let j=0;j<4;j++)tube([[s*(.18+.053*j),6.61,.12],[s*(.38+.035*j),6.12,.24],[s*(1.16+j*.12),5.63,.24],[s*(1.21+j*.1),4.93,.17],[s*(.57+j*.064),4.15,-.22],[s*.3,3.4,-.53]],j===1?.057:.033,[steel,black,chrome,wire][j],40,8);
 }
 for(let i=0;i<9;i++){
  let y=.55+i*.276;
  box(0,y,.41,.48+i*.025,.21,.40,black);
  box(0,y,.638,.38+i*.019,.128,.12,steel);
  if(i%3===0)box(0,y,.701,.185,.026,.014,i===6?signal:chrome,.006)
 }
 // Cuello flexible, manguitos acristalados y pivotes de los hombros.
 for(let i=0;i<8;i++)cylinder([0,5.71+.133*i,-.072],axisY,i<7?.45:.616,.12,i%2===0?wire:steel,46);
 for(let i=0;i<18;i++){let a=tau*i/18;tube([5.59,5.94,6.23,6.6].map((y,j)=>[(.485+.23*Math.max(0,6.25-y))*Math.sin(a+.13*j),y,-.07+.476*Math.cos(a+.13*j)]),.042,i%3===0?chrome:black,12)}
 cylinder([0,6.68,-.06],axisY,.62,.06,black,56);ring([0,6.707,-.06],axisY,.57,.022,chrome);
 for(let s of [-1,1]){
  const side=unit(s,-.10,.06);
  ball([1.962*s,5.35,-.01],.505,.527,.572,black);
  axle([s*2.27,5.31,.02],side,.58,1);
  ring([s*2.06,5.34,0],side,.556,.037,chrome,50);
  for(let h of [-1,1]){
   let p=new V(1.96*s,5.34,.477*h);
   axle(p,unit(.12*s,0,h),.255);
   tube([[s*.08,5.48,.689*h],[s*.75,5.652,.604*h],[s*1.42,5.666,.45*h],[s*1.96,5.4,.24*h]],.11,steel);
   tube([[s*.15,5.59,.71*h],[s*.73,5.785,.62*h],[s*1.42,5.77,.49*h],[s*1.96,5.48,.29*h]],.028,chrome);
  }
  for(let j=0;j<5;j++)tube([[s*1.86,5.46,.063*j],[s*1.6,5.85,.052*j],[s*.81,5.95+j*.046,.056*j],[s*.49,6.22,.04*j]],.029,j%3===0?chrome:black)
 }
 // Un esternón con encastres y rotor interno.
 box(0,4.57,1.006,.292,1.60,.18,steel,.07);
 box(0,4.54,1.125,.094,1.26,.054,black,.02);
 axle([0,5.154,1.089],axisZ,.286,1);
 for(let j=0;j<6;j++)box(0,4.79-j*.16,1.156,.101,.026,.021,j===0?red:chrome,.006);
 cylinder([0,4.14,0],axisY,.512,1.77,black);
 for(let j=0;j<11;j++)ring([0,3.35+j*.154,0],axisY,.513,.036,(j%3===0)?steel:wire);
 for(let h of [-1,1])axle([0,4.07,h*.54],unit(0,0,h),.435,1);
 for(let s of [-1,1])for(let i=0;i<6;i++){
  let a=(i-2)*.185;
  tube([[s*(.22+i*.04),5.69,.28],[s*(.67+i*.06),5.0,.28+a],[s*(.87+i*.063),4.41,.09+a],[s*(.89+i*.053),3.55,.143+a],[s*.44,2.93,.128+a]],.024,[black,wire,chrome][i%3],26,7)
 }

 // Familias de curvas. Los arcos inferiores tienen extremos anteriores libres.
 function ribCurve(i,s){
  let y=5.72-i*.26,z=spine(y),x=[.80,1.06,1.24,1.39,1.48,1.51,1.51,1.48,1.433,1.369,1.413,1.37][i];
  let P=[[.205,y,z],[.52,y+.044,z-.012]];
  if(i>=10){
   P.push([.84,y-.006,i===10?-.82:-.77],[1.135,y-.095,i===10?-.673:-.601],[x-.055,y-.26,i===10?-.39:-.342],[x,y-.415,i===10?-.172:-.22]);
   if(i===10)P.push([x-.02,y-.56,.165])
  }else{
   let rear=Math.min(.96,Math.abs(z)+.055);
   let endX=[.16,.16,.16,.16,.16,.16,.16,.478,.824,1.12][i];
   let endY=[5.27,5.025,4.79,4.548,4.30,4.045,3.823,3.47,3.22,2.965][i];
   let endZ=[.79,.92,1.062,1.11,1.125,1.10,1.024,.94,.775,.572][i];
   P.push([x*.72,y+.006,-rear*.854],[x*.955,y-.17,-rear*.495],[x,y-.362,.014],
   [x*.915,y-.561,.517*i/13+.34],[x*.846-(9-i)*.046,y-.655,.677+.042*Math.min(i,5)-.066*Math.max(0,i-7)],[endX,endY,endZ]);
   if(i===9)P.splice(6,1);
   let flt=Math.max(0,i-5);for(let j=2;j<P.length;j++){P[j][0]*=1-flt*.015;P[j][2]*=1-flt*.016};
  }
  return curve(P.map(([x,y,z])=>[s*x,y,z]))
 }
 function basis(path,t){
  const p=path.getPointAt(t),dir=path.getTangentAt(t),n=new V(p.x*.54,0,p.z);
  n.addScaledVector(dir,-dir.dot(n)).normalize();
  let up=new V().crossVectors(n,dir).normalize();
  return {p,dir,n,up}
 }
 // Bordes curvos, canales y conectores de cada arco.
 for(let s of [1,-1])for(let i=0;i<12;i++){
  const path=ribCurve(i,s),fl=i>=10;
  flex=fl?2:4;
  let frames=Array.from({length:57},(_,j)=>basis(path,j/56));
  const profileR=(v,u)=>{
   const {p,n,up}=frames[Math.round(v*56)];
   let r=fl?.102:.089;
   if(i===0)r*=.74;
   if(fl&&v>.88)r*=Math.sqrt(Math.max(.0001,1-((v-.88)/.12)**2));
   const sp=a=>Math.sign(a)*Math.pow(Math.abs(a),.72);
   return p.clone().addScaledVector(n,.58*r*sp(Math.cos(u*tau))).addScaledVector(up,r*sp(Math.sin(u*tau)))
  };
  grid(56,12,profileR,fl?low:rib);
  for(let v of fl?[.135]:[0,.12]){
   let line=frames.slice(1,fl?51:55).map((_,j)=>profileR((j+1)/56,v));
   tube(line,fl?.007:.009,v===0?wire:chrome,fl?24:45,5)
  }
  for(let j of fl?[.085,.875]:[.12,.73,.86]){
   const {p,dir}=basis(path,j);
   cylinder(p,dir,.099,.044,wire,16);
   cylinder(shifted(p,dir,.03),dir,.098,.009,chrome,16)
  }
  let end=path.getPointAt(1);
  if(!fl&&i>6)tube([end,[s*(Math.abs(end.x)-.11),end.y+.136,end.z+.042],ribCurve(i-1,s).getPointAt(1)],.072,steel,14);
  if(!fl&&i<7)ball(end,.097,.087,.1,wire);
  let b=basis(path,.043);ball(b.p,.128,.124,.097,black);
  cylinder(shifted(b.p,axisZ,-.088),axisZ,.068,.05,chrome,12);
  cylinder(shifted(b.p,axisZ,-.113),axisZ,.031,.008,black,6);
  if(!fl)continue;
  // Placa con cinco alojamientos, aplicada en la cara externa de la costilla.
  let d=path.getLength(),c=.0;
  for(let j=0;j<200;j++)if(Math.abs(path.getPointAt(j/200).x)<.901)c=(j+1)/200;
  let contact=(t,off=0)=>{
   let {p,n,dir,up}=basis(path,t);
   return {p:p.clone().addScaledVector(n,.081+off),n,dir,up}
  };
  let center=contact(c,.04);
  if(s>0)anchors.push(center.p.clone());
  fix=true;
  // Contorno festoneado con huecos reales.
  let outline=new T.Shape(),pitch=.135,R=.093;
  const top=[];
  for(let j=-2;j<=2;j++)for(let m=0;m<=12;m++){
   let a=(j===-2?pi:2.29)-((j===-2?pi:2.29)-(j===2?0:.85))*m/12;
   top.push([pitch*j+R*Math.cos(a),R*Math.sin(a)])
  }
  outline.moveTo(...top[0]);
  for(let p of top.slice(1))outline.lineTo(...p);
  for(let p of top.slice(1,-1).reverse())outline.lineTo(p[0],-p[1]);outline.closePath();
  for(let j=-2;j<=2;j++){
   const hole=new T.Path();hole.absarc(j*pitch,0,.05,0,tau,true);outline.holes.push(hole)
  }
  let g=new T.ExtrudeGeometry(outline,{depth:.037,bevelThickness:.006,bevelSize:.005,bevelSegments:2,curveSegments:12});
  let a=g.attributes.position;
  for(let j=0;j<a.count;j++){
   let {p,up}=contact(c+a.getX(j)/d,a.getZ(j)-.015);
   p.addScaledVector(up,a.getY(j));a.setXYZ(j,p.x,p.y,p.z)
  }
  g.computeVertexNormals();add(g,plate);
  for(let j=-2;j<=2;j++){
   let {p,n,up}=contact(c+j*pitch/d,.022);
   ring(p,n,.054,.006,chrome,24);
   if(!j){ring(shifted(p,n,-.009),n,.046,.005,black,24);continue}
   cylinder(shifted(p,n,-.014),n,.046,.029,wire,24);
   cylinder(p,n,.048,.017,steel,28,.043);
   ring(shifted(p,n,.01),n,.039,.005,chrome,28);
   cylinder(shifted(p,n,.010),n,.022,.005,black,6);
   cylinder(shifted(p,n,.013),n,.012,.002,black,6)
  }
  fix=false
 }
 body=bins.map(bin=>{
  let g=new T.BufferGeometry();
  for(let [attr,data,size] of [['position',bin.p,3],['normal',bin.n,3],['surface',bin.k,2]])g.setAttribute(attr,new T.BufferAttribute(new Float32Array(data),size));
  g.setIndex(bin.i);g.computeBoundingSphere();return g
 });
 return body
}
const vertex=`
attribute vec2 surface;
uniform float form;
varying vec3 normalV,pos,modelP;
varying float id,outerLine;
void main(){
 vec3 p=position;id=surface.x;outerLine=surface.y;
 float a=abs(p.x);
 // Al cambiar de forma se desplaza solo el tramo distal de XI y XII.
 if(surface.y>3.5){
  float w=(1.-smoothstep(2.44,3.62,p.y));p.x*=1.-.069*w*form;
 }else if(surface.y>1.5 && surface.y<2.5){
  float bend=max(0.,a-.9);
  p.x-=form*sign(p.x)*bend*.395;
  p.z+=form*bend*.36;
 }else if(surface.y>.5){
  float w=exp(-pow(abs((p.y-1.99)/.76),2.0));
  p.x*=1.0-.176*form*w;
  p.z*=1.0-.052*form*w;
 }
 modelP=p;normalV=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(p,1.);
 pos=mv.xyz;gl_Position=projectionMatrix*mv;
}
`;
const fragment=`
varying vec3 normalV,pos,modelP;
varying float id,outerLine;
uniform float skin,form,power,probe,detail;
uniform vec2 spot;
uniform float H;
float band(float a,float b,float soft,float x){return smoothstep(a-soft,a+soft,x)*(1.-smoothstep(b-soft,b+soft,x));}
float studio(vec3 r,float b){
 float strip=band(-.76,-.53,b,r.x)*smoothstep(-.35,.32,r.y);
 float top=band(.52,.90,b,r.y);
 float edge=band(.78,.91,b,r.x);
 float bottom=band(-.72,-.55,b,r.y);
 float side=band(-.91,-.86,b*.65,r.x);
 float slant=band(-.1,.03,b,r.x*.85+r.y*.47)*smoothstep(.1,.34,r.y);
 return max(max(max(strip,.93*top),.87*edge),max(max(.37*bottom,side),.85*slant));
}
void main(){
 if(outerLine>2.5&&outerLine<3.5&&skin<.08)discard;
 float type=floor(id+.5);
 bool skinLayer=type==10.0;
 vec3 v=vec3(0.,0.,1.);
 vec3 n=normalize(normalV);
 if (dot(v,n)<0.)n=-n;
 float face=max(.0,n.z);
 float fr=pow(1.-face,2.8);
 vec3 r=reflect(-v,n);
 float reflection=studio(r,.056);
 float broad=studio(r,.24);
 float l=.19+.6*max(0.,dot(n,normalize(vec3(-.6,.8,.63))))+.23*max(0.,dot(n,normalize(vec3(.7,.2,-.2))));
 float d=length(gl_FragCoord.xy-spot)/H;
 float lens=probe*(1.-smoothstep(.134,.137,d));
 float focus=pow(max(.0,1.-d/.177),3.)*probe;
 float lum=.22*l+.11+.2*broad+.29*reflection+.25*fr;
 float alpha=1.;
 if(type==1.)lum=.036+.092*l+.072*broad+.12*reflection+.09*fr;
 if(type==2.)lum=.082+.15*l+.25*broad+.44*reflection+.23*fr;
 if(type==3.)lum=.36+.31*l+.08*broad+.1*reflection;
 if(type==4.)lum=.075+.128*l+.10*broad+.21*reflection+.15*fr;
 if(type==7.)lum=.085+.39*l+.24*broad+.245*reflection+.17*fr;
 if(type==8.)lum=.27+.35*l+.16*broad+.17*reflection+.08*fr;
 if(type==9.)lum=.43+.22*l+.11*broad+.14*reflection;
 if(type==11.)lum=.073+.27*l+.19*broad+.16*reflection+.22*fr;
 if(type==13.)lum=.048;
 vec3 col=vec3(.955,.982,1.03)*lum;

 if(skinLayer){

  float edge=pow(1.-face,1.4);
  float strip=studio(r,.019);
  float rim=smoothstep(.7,.94,edge);

  vec3 glassCol=mix(vec3(.055,.072,.094),vec3(.47,.5,.55),.12+.5*face);
  col=mix(glassCol,vec3(.78,.81,.84),.58*strip+.29*broad);
  col=mix(col,vec3(.12,.13,.15),smoothstep(.31,.68,edge));
  col=mix(col,vec3(.78,.81,.84),rim);
  alpha=(skin*skin*.85+skin*(.28+.74*strip+.54*broad+edge*.65)+.55*edge+.051)*smoothstep(0.,.22,skin);
  alpha=mix(min(alpha,.965),.026,lens);
 }else{
  float ao=.7+.30*smoothstep(.2,1.6,length(modelP.xz));
  col*=ao;
  if(type==8.)col=mix(col,vec3(.04,.34,.98),(.71+.11*detail)*power);
  if(type==9.){float v=sin(14.*modelP.x+8.*modelP.y+5.*modelP.z);col=mix(col,vec3(.57,.73,.98),.14*power)+vec3(.041*v+.088);}
  if(type==5.)col=vec3(.016,.31,1.)*(.55+.62*power);
  if(type==6.)col=vec3(.91,.066,.14);
  if(type!=9.&&type!=8.&&type!=2.&&type!=1.)col*=1.-.31*detail;
 }

 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 col+=noise*(skinLayer?.009:.017);
 col=mix(col,vec3(.01,.31,1.0),min(.82,power*(.21*lens+focus*1.05)));
 col=clamp(col,vec3(.015),vec3(.84,.855,.89));
 gl_FragColor=vec4(col,alpha);
}
`;

function create(canvas){
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){return null}
 const scene=new T.Scene(),rig=new T.Group(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,100);
 scene.add(rig);camera.position.set(0,0,25);
 const geometries=makeBody(),materials=[],meshes=[];
 const uniforms={};
 for(let k of ['skin','form','power','probe','H','detail'])uniforms[k]={value:0};
 uniforms.spot={value:new T.Vector2(-10,-10)};
 for(let i=0;i<3;i++){
  const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:i===2,side:i===2?T.FrontSide:T.DoubleSide,depthWrite:i!==2});
  let mesh=new T.Mesh(geometries[i],mat);rig.add(mesh);materials.push(mat);meshes.push(mesh);
 }
 let prevW,prevH;
 function render(o={}){
  const {contour=false,angle=-2.91,pitch=0,skin=.32,power=.8,probe=0,px=.5,py=.5,scale=1,detail=0,form=1,anchor=0}=o;
  let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  let ratio=Math.min(2.2,Math.max(1.55,devicePixelRatio),1550/Math.max(w,h));
  let W=Math.round(w*ratio),H=Math.round(h*ratio);
  if(W!==prevW||H!==prevH){renderer.setSize(W,H,false);prevW=W;prevH=H}
  for(let [k,v] of Object.entries({skin,power,form,probe,H,detail}))uniforms[k].value=v;
  uniforms.spot.value.set(px*W,(1-py)*H);
  meshes[1].visible=form>.49;
  meshes[2].visible=skin>.002;
  rig.rotation.set(pitch,angle,0,'XYZ');rig.updateMatrixWorld(true);
  function projectPoint(i){return anchors[i].clone().applyMatrix4(rig.matrixWorld)}
  const side=anchors[0].clone();side.x=-side.x;side.applyMatrix4(rig.matrixWorld);
  let center=new V(0,3.33,0).applyMatrix4(rig.matrixWorld);
  const high=projectPoint(0),low=projectPoint(1);
  const mid=high.clone().lerp(low,.5);
  center.lerp(mid,detail);
  const full=Math.max(7.15,5.18*h/w),tight=Math.max(.94,1.34*h/w);
  const size=full*Math.pow(tight/full,detail)/scale;
  camera.position.set(center.x,center.y,25);
  camera.left=-size/2*w/h;camera.right=-camera.left;camera.top=size/2;camera.bottom=-size/2;
  camera.updateProjectionMatrix();renderer.render(scene,camera);
  const marks=[high,low,side].map(p=>{p.project(camera);return [.5+.5*p.x,.5-.5*p.y]});
  if(contour){
   // Límites de la proyección ortográfica de cada sección elíptica original.
   const px=new V();let paths='';
   for(const sign of [-1,1])for(let [i,[y,a,b,z]] of boundary.entries()){
    const u=Math.atan2(a*Math.cos(angle),b*Math.sin(angle));
    px.set(sign*a*Math.sin(u),y,z+sign*b*Math.cos(u)).applyMatrix4(rig.matrixWorld).project(camera);
    paths+=(i?'L':'M')+((px.x+1)*w*.5).toFixed(2)+' '+((1-px.y)*h*.5).toFixed(2);
   }
   marks.outline=paths;
  }
  return marks
 }
 return {render,destroy(){for(let m of materials)m.dispose();renderer.dispose();renderer.forceContextLoss()}}
}
return {create}
})();
