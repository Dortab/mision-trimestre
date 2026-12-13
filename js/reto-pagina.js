/* Página del Reto de invierno (reto.html): calendario de estrellas, cómo se juega y diploma.
   Las fechas y reglas viven en js/reto.js (RETO). */
const DIAS_CORTOS=['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'];
const tiempoCorto=s=>s<60?'':`${Math.round(s/60)} min`;

function renderEncabezado(e){
  const msg={
    antes:e.faltan===1?'¡Empieza mañana! Prepárate para tu primera misión.':`Empieza en ${e.faltan} días. Cuando arranque, cada misión enciende una estrella.`,
    durante:e.completo?'¡Encendiste todas las estrellas! Tu diploma está más abajo.'
      :(e.hoyOk?`Hoy es el día ${e.diaN} de ${RETO.dias} y tu estrella ya está encendida. ¡Nos vemos mañana!`
      :`Hoy es el día ${e.diaN} de ${RETO.dias}. Haz tu misión de ${RETO.minutos} minutos para encender la estrella de hoy.`)
      +(e.diploma?' Ya ganaste tu diploma: está más abajo.':` Te ${e.faltanMeta===1?'falta 1 estrella':`faltan ${e.faltanMeta} estrellas`} para tu diploma.`)
      +(e.tarde&&!e.diploma?` Como empezaste el ${retoDiaLargo(e.iniK)}, tu meta es de ${e.meta} estrellas.`:''),
    despues:`El reto terminó el ${retoDiaLargo(RETO_FIN)}. Encendiste ${e.cumplidos} de ${RETO.dias} estrellas.`
  }[e.fase];
  $('reto-head').replaceChildren(
    h('img',{cls:'reto-robot',src:'imagenes/spark_saludo.jpeg',alt:'SPARK, el robot de Universo SPARK, saluda con la mano',width:'320',height:'320'}),
    h('div',{cls:'reto-head-txt'},
      h('p',{cls:'eyebrow'},'Universo SPARK · Reto de invierno'),
      h('h1',{},`${RETO.minutos} minutos al día con SPARK`),
      h('p',{cls:'reto-periodo'},`${retoPeriodo()} · ${RETO.dias} misiones`),
      h('p',{cls:'reto-tripulante'},'Tripulante: ',h('b',{},nombreTripulante())),
      h('div',{cls:'reto-avance'},
        h('div',{cls:'meter'},h('i',{style:`width:${e.cumplidos/RETO.dias*100}%`})),
        h('span',{},h('b',{},String(e.cumplidos)),` de ${RETO.dias} estrellas`)),
      h('p',{cls:'reto-msg'},msg),
      e.fase==='durante'&&!e.hoyOk&&!e.completo?h('div',{cls:'row acciones'},h('a',{cls:'cta',href:'mision.html'},'Mi misión de hoy')):null,
      retoAvisoPrueba()));
}

function renderCalendario(e){
  const vacios=(retoFecha(RETO.inicio).getDay()+6)%7;
  const celdas=DIAS_CORTOS.map((d,i)=>h('span',{cls:'reto-cal-d'+(i>4?' finde':''),'aria-hidden':'true'},d));
  for(let i=0;i<vacios;i++)celdas.push(h('span',{cls:'reto-cal-v'}));
  e.dias.forEach(d=>{
    const f=retoFecha(d.k),min=tiempoCorto(d.seg);
    const estado=d.ok?'estrella encendida':d.futuro?'todavía no llega':d.hoy?'pendiente para hoy':'sin estrella';
    celdas.push(h('div',{cls:`reto-dia${d.ok?' ok':''}${d.hoy?' hoy':''}${d.futuro?' futuro':''}`,role:'listitem',
      'aria-label':`Misión ${d.n}, ${retoDiaLargo(d.k)}${d.festivo?`, ${d.festivo}`:''}: ${estado}${min?`, ${min} de estudio`:''}`},
      h('div',{cls:'reto-dia-top','aria-hidden':'true'},
        h('span',{cls:'reto-fecha'},h('b',{},String(f.getDate())),` ${RETO_MESES[f.getMonth()].slice(0,3)}`),
        h('span',{cls:'reto-mision'},`MISIÓN ${d.n}`)),
      h('span',{cls:'reto-festivo','aria-hidden':'true'},d.festivo||' '),
      h('i',{cls:'reto-star','aria-hidden':'true'}),
      h('span',{cls:'reto-min','aria-hidden':'true'},d.ok?(min||'¡Lista!'):d.hoy?'Hoy':min||' ')));
  });
  $('reto-cal').replaceChildren(...celdas);
}

function renderDiploma(e){
  const caja=$('reto-diploma');
  if(!e.diploma){
    const cuando=e.fase==='despues'
      ?`Se necesitaban ${e.meta} estrellas; encendiste ${e.cumplidos}. Cada día que repasaste cuenta igual.`
      :`Se abre en cuanto enciendas ${e.meta} estrellas${e.tarde?` (tu meta, porque empezaste el ${retoDiaLargo(e.iniK)})`:` de las ${RETO.dias}`}. Te ${e.faltanMeta===1?'falta 1':`faltan ${e.faltanMeta}`}.`;
    caja.replaceChildren(h('h2',{},'Tu diploma'),
      h('div',{cls:'reto-candado'},h('span',{cls:'reto-candado-ico','aria-hidden':'true'},'🔒'),h('p',{},`Tu diploma está guardado bajo llave. ${cuando}`)));
    return;
  }
  const nombre=tieneNombre()?PERFIL.nombre.trim():'';
  caja.replaceChildren(
    h('h2',{cls:'no-imprimir'},'¡Tu diploma está listo!'),
    h('p',{cls:'intro no-imprimir'},'Pídele a mamá, papá, a tu tutor o a tu maestra o maestro que lo imprima y lo firme contigo.'),
    h('div',{cls:'row no-imprimir'},h('button',{cls:'btn main',type:'button',onclick:imprimirDiploma},'Imprimir o guardar PDF')),
    h('div',{cls:'diploma',id:'diploma'},
      h('div',{cls:'diploma-marco'},
        h('p',{cls:'diploma-marca'},'UNIVERSO SPARK · RETO DE INVIERNO'),
        h('div',{cls:'diploma-medalla'},h('img',{src:'imagenes/spark_saludo.jpeg',alt:'',width:'120',height:'120'})),
        h('p',{cls:'diploma-guardian'},'SPARK, el guardián del conocimiento'),
        h('h2',{cls:'diploma-titulo'},'DIPLOMA'),
        h('p',{cls:'diploma-txt'},'Universo SPARK reconoce con orgullo a la tripulante o el tripulante'),
        h('p',{cls:'diploma-nombre'+(nombre?'':' vacio')},nombre||' '),
        h('p',{cls:'diploma-txt'},`por completar el ${RETO.nombre} SPARK:`),
        h('p',{cls:'diploma-lema'},`${RETO.minutos} minutos al día de aprendizaje en movimiento`),
        h('p',{cls:'diploma-txt'},`del ${retoConAnio(e.tarde?e.iniK:RETO.inicio)} al ${retoConAnio(RETO_FIN)}`),
        h('p',{cls:'diploma-cuenta'},'Días cumplidos: ',h('b',{},`${e.cumplidos} de ${e.tarde?e.disp:RETO.dias}`)),
        h('div',{cls:'diploma-firmas'},
          h('div',{},h('span',{cls:'diploma-linea'}),h('small',{},'Mamá, papá, tutor o docente')),
          h('div',{cls:'diploma-sello'},h('img',{src:'imagenes/spark_saludo.jpeg',alt:'',width:'64',height:'64'}),h('small',{},'Sello de SPARK')),
          h('div',{},h('span',{cls:'diploma-linea'}),h('small',{},'Fecha'))),
        h('p',{cls:'diploma-pie'},'SPARK: aprender en movimiento · universospark.com'))));
}
/* Calendario para el refri: hoja vertical con las estrellas para colorear a mano. */
const ESTRELLA_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.6l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z" fill="none" stroke="#17203A" stroke-width="1.3" stroke-linejoin="round"/></svg>';
function renderRefri(){
  const vacios=(retoFecha(RETO.inicio).getDay()+6)%7;
  const celdas=DIAS_CORTOS.map(d=>h('span',{cls:'cr-d'},d));
  for(let i=0;i<vacios;i++)celdas.push(h('span',{cls:'cr-v'}));
  RETO_DIAS.forEach((k,i)=>{const f=retoFecha(k),fe=RETO_FESTIVOS[k.slice(5)]||'';
    celdas.push(h('div',{cls:'cr-dia'},h('span',{cls:'cr-fecha'},h('b',{},String(f.getDate())),` ${RETO_MESES[f.getMonth()].slice(0,3)}`),
      h('span',{cls:'cr-fest'},fe||' '),h('span',{cls:'cr-star',html:ESTRELLA_SVG}),h('span',{cls:'cr-n'},`Misión ${i+1}`)))});
  const nombre=tieneNombre()?PERFIL.nombre.trim():'';
  $('cal-refri').replaceChildren(
    h('div',{cls:'cr-head'},h('img',{src:'imagenes/spark_saludo.jpeg',alt:'',width:'90',height:'90'}),
      h('div',{},h('p',{cls:'cr-marca'},'UNIVERSO SPARK'),h('h2',{},'Reto de invierno'),h('p',{},`${retoPeriodo()} · ${RETO.minutos} minutos al día`))),
    h('p',{cls:'cr-nombre'},'Tripulante: ',h('span',{},nombre||' ')),
    h('div',{cls:'cr-cal'},celdas),
    h('p',{cls:'cr-inst'},h('b',{},'Colorea la estrella '),`de cada día que hagas tu misión de ${RETO.minutos} minutos en SPARK. Con ${RETO.meta} estrellas ganas tu diploma: ábrelo en la app, en la página del reto.`),
    h('p',{cls:'cr-pie'},'SPARK: aprender en movimiento · universospark.com'));
}
function imprimirRefri(){
  renderRefri();
  const st=document.createElement('style');st.textContent='@page{size:letter portrait;margin:10mm}';document.head.append(st);
  document.body.classList.add('imprimir-refri');
  const quitar=()=>{document.body.classList.remove('imprimir-refri');st.remove();removeEventListener('afterprint',quitar)};
  addEventListener('afterprint',quitar);
  try{window.print()}catch(x){}
}
document.getElementById('btn-refri')?.addEventListener('click',imprimirRefri);
/* Solo se imprime el diploma, en hoja horizontal. La clase solo cambia lo que sale en papel, no la pantalla. */
function imprimirDiploma(){
  document.body.classList.add('imprimir-diploma');
  const quitar=()=>{document.body.classList.remove('imprimir-diploma');removeEventListener('afterprint',quitar)};
  addEventListener('afterprint',quitar);
  try{window.print()}catch(e){}
}

function renderReto(){
  const e=retoEstado();
  renderEncabezado(e);renderCalendario(e);renderDiploma(e);
  $('reto-min').textContent=RETO.minutos;
  $('reto-meta').textContent=e.meta;$('reto-meta2').textContent=RETO.meta;
}
renderReto();
/* Si la página queda abierta, se actualiza cada minuto (por si cambia el día o se enciende una estrella). */
setInterval(()=>{if(!/imprimir-(diploma|refri)/.test(document.body.className))renderReto()},60000);
