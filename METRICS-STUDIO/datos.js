// Datos tomados del tablero "Scorecard y Métricas de Creación". vals vacío = sin dato.
window.HAV_BASE = {
  weeks: [["2026-12-09","2026-12-13"],["2026-12-14","2026-12-20"],["2026-12-21","2026-12-27"],["2026-12-28","2027-01-03"]],
  deliverables: [
    {area:"Oferta y Estrategia",name:"Creación y validación de ofertas para cada programa",owner:"José Bayona / Dr. Hugo / Paula / Iván",goal:"100% de fichas comerciales aprobadas (precio, cupos, promesa, vehículo exclusivo)",due:"2026-12-30",sprint:4,status:"En curso",notes:"Brief pendiente"},
    {area:"Marketing y Marca",name:"Branding visual y concepto de marca aprobado",owner:"José Bayona / Diseño",goal:"Guía de marca, tono y línea visual aprobada por el cliente",due:"2026-12-19",sprint:2,status:"En curso",notes:"Base para contenidos y páginas"},
    {area:"Funnels y Tráfico",name:"Funnel de ventas inicial (Landing, Formulario, Gracias + QR)",owner:"Iván Hernández",goal:"100% de páginas funcionales, mobile-friendly y con rastreo activo (píxel/CAPI)",due:"2026-12-23",sprint:3,status:"Pendiente",notes:"Requiere ficha comercial y branding"},
    {area:"Ventas / Setting",name:"Marco de comunicación para setting (guiones, FAQs, objeciones, flujo)",owner:"José Bayona / Redacción / Paula",goal:"Dossier bilingüe y guiones de precalificación/cierre aprobados",due:"2026-12-23",sprint:3,status:"Pendiente",notes:"Alineado al tono élite/exclusivo"},
    {area:"Tecnología e IA",name:"Configuración y prueba QA de CRM, automatizaciones y asistente IA bilingüe",owner:"Samuel Acuña",goal:"1 contacto de prueba completado end-to-end (0 fallos de registro/alerta)",due:"2026-12-23",sprint:3,status:"Pendiente",notes:"Requiere accesos técnicos"},
    {area:"Operaciones (EOS)",name:"V/TO, Accountability Chart, Scorecard y Sprints en ClickUp",owner:"Vanessa Urdaneta",goal:"100% de documentos base y tableros operativos activos y compartidos",due:"2026-12-18",sprint:2,status:"En curso",notes:"Revisión semanal viernes 10 AM"}
  ].map((d,i)=>({id:"d"+i,progress:null,link:"",...d})),
  kpis: [
    ["piezas","Contenido orgánico","Piezas de contenido publicadas","José Bayona","gte",3,"","Instagram + YouTube"],
    ["alcance","Contenido orgánico","Alcance orgánico total","José Bayona","gte",null,"","Instagram"],
    ["views","Contenido orgánico","Visualizaciones de video (Reels + YouTube)","José Bayona","gte",null,"","Instagram + YouTube"],
    ["interaccion","Contenido orgánico","Tasa de interacción y retención","José Bayona","gte",null,"%","Instagram"],
    ["dms","Contenido orgánico","Clics en enlace / DMs o palabras clave","José Bayona","gte",null,"","Instagram"],
    ["inversion","Pauta","Inversión ejecutada en tráfico pago","Iván Hernández","lte",null,"USD","Meta Ads"],
    ["leads","Pauta","Solicitudes / leads calificados (pauta + orgánico)","Iván Hernández","gte",null,"","CRM"],
    ["cpl","Pauta","Costo por solicitud calificada","Iván Hernández","lte",50,"USD","Meta Ads + CRM"],
    ["velocidad","Tecnología e IA","Velocidad de respuesta automatizada","Samuel","lt",1,"min","CRM"],
    ["fallos","Tecnología e IA","Fallos / errores en integraciones y CRM","Samuel","lte",0,"","CRM"],
    ["citas","Ventas / Admisiones","Conversaciones / citas de admisión agendadas","Paula Rivas / Comercial","gte",null,"","CRM"],
    ["reservas","Ventas / Admisiones","Reservas / abonos verificados","Paula Rivas / Comercial","gte",null,"","CRM"],
    ["sprint","Operaciones","Entregables del sprint completados a tiempo","Vanessa Urdaneta","gte",95,"%","ClickUp"],
    ["todos","Operaciones","To-dos de la reunión semanal cumplidos","Vanessa Urdaneta","gte",90,"%","ClickUp"]
  ].map(([id,area,name,owner,op,goal,unit,source])=>({id,area,name,owner,op,goal,unit,source,vals:{}})),
  pieces: [], campaigns: [], todos: [], issues: [],
  programs: [{id:"g0",name:"Uplast",price:null,seats:null,sold:null,promise:"",vehicle:"",date:"",approved:false}]
};
// Métricas que faltan en el tablero. Solo se agregan si el equipo las aprueba.
window.HAV_SUGERIDAS = [
  ["Pauta","Leads calificados solo de pauta","gte","","Separarlos del orgánico deja un costo por lead correcto."],
  ["Contenido orgánico","Seguidores nuevos","gte","","Muestra si el alcance se convierte en audiencia."],
  ["Ventas / Admisiones","Asistencia a citas","gte","%","Una cita agendada no siempre se cumple."],
  ["Ventas / Admisiones","Tasa de cierre","gte","%","Reservas sobre citas atendidas."],
  ["Ventas / Admisiones","Ingresos cobrados","gte","USD","Permite saber si la pauta se paga sola."]
];
// Solo para enseñar la app. Nunca se mezcla con los datos guardados.
window.HAV_EJEMPLO = {
  vals:{piezas:[3,4,2],alcance:[8200,11400,14900],views:[12100,18700,26300],interaccion:[4.1,4.8,5.6],dms:[14,22,31],inversion:[180,240,260],leads:[3,5,7],cpl:[60,48,37],velocidad:[1.4,.8,.6],fallos:[2,1,0],citas:[2,3,5],reservas:[0,1,1],sprint:[80,90,96],todos:[85,92,88]},
  goals:{alcance:12000,views:20000,interaccion:5,dms:25,inversion:300,leads:6,citas:4,reservas:1},
  pieces:[["Certeza sin ego","Reel","Publicado","2026-12-10"],["Qué es la remodelación costal","Carrusel","Publicado","2026-12-15"],["Un día en quirófano","Reel","Publicado","2026-12-17"],["Lo que no te enseñan en un taller masivo","Reel","Publicado","2026-12-22"],["Protocolo por fases","Carrusel","Aprobación","2026-12-26"],["La armadura técnica","Reel","Edición","2026-12-28"],["Ultrasonido aplicado","YouTube","Grabación","2026-12-30"],["Preguntas de colegas","Historia","Guion","2027-01-02"],["Mentoría boutique","Reel","Idea",""]],
  campaigns:[["Remodelación costal · colegas","2026-12-21",150,4],["Mentoría boutique · retargeting","2026-12-21",110,3],["Remodelación costal · colegas","2026-12-14",240,5]],
  todos:[["Enviar ficha comercial para aprobación","Paula",1],["Grabar dos Reels de protocolo","José Bayona",1],["Revisar píxel en la página de gracias","Iván",0]],
  issues:[["Definir línea base de alcance y visualizaciones"]]
};
