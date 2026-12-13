/* Reto de invierno SPARK: una misión de 10 minutos al día durante 21 días.
   Cada día cumplido enciende una estrella en el calendario del reto (reto.html); con 15 estrellas se abre el diploma.

   ⚙️ FECHAS Y REGLAS DEL RETO: se cambian SOLO aquí, en RETO. Todo lo demás (calendario, aviso en «Mi base»,
   cierre de la misión, diploma y reporte) se calcula a partir de estos datos.

   No guarda nada nuevo: el reto se lee de la bitácora (misiones terminadas y minutos de cada día),
   así que entra solo en el respaldo de avance y no se pierde si la familia cambia de dispositivo. */
const RETO={
  nombre:'Reto de invierno',
  inicio:'2026-12-21',     /* primer día del reto: año-mes-día */
  dias:21,                 /* cuántos días dura; el último se calcula solo (con 21 días: domingo 10 de enero de 2027) */
  minutos:10,              /* minutos de estudio que también encienden la estrella, aunque no termine una misión */
  avisarAntes:14,          /* desde cuántos días antes del inicio aparece el aviso en «Mi base» */
  mostrarDespues:30,       /* cuántos días después del final sigue el aviso (para entrar al diploma) */
  meta:15                  /* estrellas que ganan el diploma; se abre en cuanto se encienden, sin esperar al final */
};
/* Días especiales que se marcan en el calendario si caen dentro del reto (mes-día). */
const RETO_FESTIVOS={'12-24':'Noche\u00adbuena','12-25':'Navidad','12-31':'Fin de año','01-01':'Año Nuevo','01-06':'Día de Reyes'};

const RETO_MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const RETO_SEMANA=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const retoFecha=k=>{const [a,m,d]=k.split('-').map(Number);return new Date(a,m-1,d)};
const retoMas=(k,n)=>{const f=retoFecha(k);f.setDate(f.getDate()+n);return diaClave(f)};
const RETO_DIAS=Array.from({length:RETO.dias},(_,i)=>retoMas(RETO.inicio,i));
const RETO_FIN=RETO_DIAS[RETO_DIAS.length-1];
/* «lunes 21 de diciembre» y, con año, «21 de diciembre de 2026». */
const retoDiaLargo=k=>{const f=retoFecha(k);return `${RETO_SEMANA[f.getDay()]} ${f.getDate()} de ${RETO_MESES[f.getMonth()]}`};
const retoConAnio=k=>{const f=retoFecha(k);return `${f.getDate()} de ${RETO_MESES[f.getMonth()]} de ${f.getFullYear()}`};
const retoPeriodo=()=>`Del ${retoDiaLargo(RETO.inicio)} al ${retoDiaLargo(RETO_FIN)}`;

/* Vista de prueba para revisar el reto antes de que empiece: abre reto.html?retohoy=2026-12-24
   (o base.html?retohoy=…) y el reto se muestra como si hoy fuera esa fecha. Queda activa hasta cerrar la pestaña;
   ?retohoy=no la apaga. Solo cambia lo que se ve del reto: las misiones se siguen guardando con la fecha real. */
const RETO_PRUEBA=(()=>{
  try{
    const m=/[?&]retohoy=([^&#]+)/.exec(location.search);
    if(m){if(/^\d{4}-\d{2}-\d{2}$/.test(m[1]))sessionStorage.setItem('spark-reto-hoy',m[1]);else sessionStorage.removeItem('spark-reto-hoy')}
    return sessionStorage.getItem('spark-reto-hoy')||'';
  }catch(e){return ''}
})();
const retoHoy=()=>RETO_PRUEBA||diaClave();

/* Estado del reto. Un día cuenta («estrella encendida») si ese día terminó al menos una misión
   o estudió al menos RETO.minutos minutos. Los días ya pasados no se pueden recuperar después. */
function retoEstado(){
  const B=bit(),hoy=retoHoy();
  const dias=RETO_DIAS.map((k,i)=>{
    const mis=B.ev.filter(e=>e.tipo==='mision'&&e.dia===k).length;
    const seg=(B.dias[k]&&B.dias[k].seg)||0;
    return {k,n:i+1,mis,seg,ok:mis>0||seg>=RETO.minutos*60,hoy:k===hoy,futuro:k>hoy,festivo:RETO_FESTIVOS[k.slice(5)]||''};
  });
  const cumplidos=dias.filter(d=>d.ok).length;
  const fase=hoy<RETO.inicio?'antes':hoy>RETO_FIN?'despues':'durante';
  const diaN=fase==='durante'?dias.findIndex(d=>d.hoy)+1:0;
  const completo=cumplidos>=RETO.dias;
  /* Meta personal: quien empieza tarde no se queda sin diploma. Se cuenta desde su primera estrella
     (o desde hoy, si todavía no tiene ninguna) y pide la misma proporción que el reto completo
     (15 de 21, unos 7 de cada 10 días), con un mínimo de 5 días o los que queden. */
  const primera=dias.find(d=>d.ok);
  const iniK=primera?primera.k:(fase==='durante'?hoy:RETO.inicio);
  const disp=RETO_DIAS.filter(k=>k>=iniK).length;
  const meta=Math.min(RETO.meta,Math.max(Math.ceil(disp*RETO.meta/RETO.dias),Math.min(disp,5)));
  const tarde=meta<RETO.meta;
  const diploma=cumplidos>=meta;
  const faltanMeta=Math.max(0,meta-cumplidos);   /* estrellas que faltan para el diploma */
  const faltan=fase==='antes'?Math.round((retoFecha(RETO.inicio)-retoFecha(hoy))/864e5):0;
  const quedan=fase==='durante'?RETO.dias-diaN+1:0;   /* días que todavía se pueden cumplir, contando hoy */
  return {dias,cumplidos,fase,diaN,completo,diploma,faltanMeta,hoy,faltan,quedan,meta,tarde,iniK,disp,hoyOk:diaN?dias[diaN-1].ok:false};
}
/* El aviso del reto se ve desde unos días antes hasta un tiempo después de que termina. */
const retoVisible=(hoy=retoHoy())=>hoy>=retoMas(RETO.inicio,-RETO.avisarAntes)&&hoy<=retoMas(RETO_FIN,RETO.mostrarDespues);

/* Fila de estrellas para el aviso y el cierre de la misión. */
function retoEstrellas(e){
  return h('div',{cls:'reto-estrellas',role:'img','aria-label':`${e.cumplidos} de ${RETO.dias} estrellas encendidas`},
    e.dias.map(d=>h('i',{cls:'reto-est'+(d.ok?' on':'')+(d.hoy?' hoy':'')})));
}
function retoAvisoPrueba(){
  return RETO_PRUEBA?h('p',{cls:'reto-prueba'},`Vista de prueba del reto: hoy cuenta como ${retoDiaLargo(RETO_PRUEBA)}. `,h('a',{href:location.pathname+'?retohoy=no'},'Quitar la vista de prueba')):null;
}

/* Aviso en «Mi base» (base.html, sección #reto-aviso). */
function retoAviso(){
  const caja=document.getElementById('reto-aviso');
  if(!caja||!retoVisible())return;
  const e=retoEstado(),nom=tieneNombre()?`, ${nombreTripulante()}`:'';
  let titulo,texto,botones;
  if(e.fase==='antes'){
    titulo=e.faltan===1?'¡Mañana empieza el Reto de invierno!':`El Reto de invierno empieza en ${e.faltan} días`;
    texto=`${retoPeriodo()}: ${RETO.dias} días con una misión de ${RETO.minutos} minutos. Cada día que cumplas se enciende una estrella y con ${RETO.meta} ganas tu diploma.`;
    botones=[h('a',{cls:'cta',href:'reto.html'},'Ver el reto')];
  }else if(e.fase==='durante'){
    titulo=e.completo?`¡Completaste el reto${nom}!`:`Reto de invierno · Día ${e.diaN} de ${RETO.dias}`;
    const meta=e.diploma?' Tu diploma ya está listo.':` Con ${e.meta} ganas tu diploma.`;
    texto=e.completo?'Encendiste todas las estrellas. Tu diploma ya está listo.'
      :e.hoyOk?`¡La estrella de hoy ya está encendida! Llevas ${e.cumplidos} de ${RETO.dias}.${meta}`
      :`Haz tu misión de hoy para encender la estrella del día ${e.diaN}. Llevas ${e.cumplidos} de ${RETO.dias}.${meta}`;
    botones=[e.hoyOk||e.completo?null:h('a',{cls:'cta',href:'mision.html'},'Mi misión de hoy'),
      h('a',{cls:'cta cta-alt',href:'reto.html'},e.diploma?'Ver mi diploma':'Ver mi calendario')];
  }else{
    titulo='¡Terminó el Reto de invierno!';
    texto=`Encendiste ${e.cumplidos} de ${RETO.dias} estrellas.${e.diploma?' Tu diploma te espera.':''}`;
    botones=[h('a',{cls:'cta',href:'reto.html'},e.diploma?'Ver mi diploma':'Ver mi calendario')];
  }
  caja.replaceChildren(h('div',{cls:'reto-aviso'},
    h('img',{cls:'reto-aviso-robot',src:'imagenes/spark_saludo.jpeg',alt:'',width:'96',height:'96'}),
    h('div',{cls:'reto-aviso-txt'},
      h('p',{cls:'eyebrow'},'Universo SPARK · Reto de invierno'),
      h('h2',{},titulo),h('p',{},texto),
      e.fase==='antes'?null:retoEstrellas(e),
      h('div',{cls:'row acciones'},botones.filter(Boolean)),
      retoAvisoPrueba())));
  caja.hidden=false;
}
retoAviso();

/* Mensaje del reto en el cierre de «Mi misión de hoy» (lo llama js/sesion.js después de registrar la misión). */
function retoCierre(){
  const e=retoEstado();
  if(e.fase!=='durante')return null;
  const d=e.dias[e.diaN-1];
  const nueva=d.mis===1&&d.seg<RETO.minutos*60;
  const sigue=e.quedan>1?' Vuelve mañana por la siguiente.':' Hoy es el último día del reto.';
  const avance=e.completo?`¡Completaste las ${RETO.dias} estrellas! Tu diploma ya está listo.`
    :d.ok&&nueva&&e.cumplidos===e.meta?`¡Llegaste a ${e.meta} estrellas y ganaste tu diploma! Llevas ${e.cumplidos} de ${RETO.dias}.${sigue}`
    :e.diploma?`Llevas ${e.cumplidos} de ${RETO.dias} y tu diploma ya está listo.${sigue}`
    :`Llevas ${e.cumplidos} de ${RETO.dias}; te ${e.faltanMeta===1?'falta 1 estrella':`faltan ${e.faltanMeta} estrellas`} para tu diploma.${sigue}`;
  const celebra=d.ok&&nueva;
  if(celebra)setTimeout(()=>{try{if(!S.mudo&&window.VOZ)VOZ.hablar([{t:`¡Encendiste la estrella del día ${e.diaN}!`}])}catch(x){}},900);
  return h('div',{cls:'reto-cierre'+(celebra?' nueva':'')},
    celebra?h('div',{cls:'reto-festejo','aria-hidden':'true'},h('i',{cls:'reto-star on'}),...Array.from({length:8},(_,i)=>h('span',{cls:'chispa-'+i}))):null,
    h('p',{},h('b',{},!d.ok?`Día ${e.diaN} del Reto de invierno.`:nueva?`⭐ ¡Encendiste la estrella del día ${e.diaN} del Reto de invierno!`:`⭐ La estrella del día ${e.diaN} del Reto de invierno ya estaba encendida.`)),
    retoAvisoPrueba(),   /* en la vista de prueba la misión se guarda con la fecha real, no con la de prueba */
    h('p',{},avance),
    retoEstrellas(e),
    h('a',{cls:'btn',href:'reto.html'},e.diploma?'Ver mi diploma':'Ver mi calendario del reto'));
}
