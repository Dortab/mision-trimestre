/* Aviso del Reto de invierno en la portada (index.html), para quien llega desde redes sin perfil todavía.
   Las fechas salen de RETO en reto.js; este archivo solo pinta el aviso. Se carga ANTES de reto.js. */
if(typeof diaClave==='undefined')window.diaClave=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
document.addEventListener('DOMContentLoaded',()=>{
  const caja=document.getElementById('reto-portada');
  if(!caja||typeof RETO==='undefined')return;
  const hoy=retoHoy(), dia=864e5;
  const dif=(a,b)=>Math.round((retoFecha(a)-retoFecha(b))/dia);
  const faltan=dif(RETO.inicio,hoy), pasados=dif(hoy,RETO_FIN);
  let titulo, texto;
  if(faltan>RETO.avisarAntes||pasados>RETO.mostrarDespues)return;
  if(faltan>0){
    titulo=`⭐ ${RETO.nombre}: ${faltan===1?'¡empieza mañana!':`empieza en ${faltan} días`}`;
    texto=`${RETO.dias} días, ${RETO.minutos} minutos al día. Arranca el ${retoDiaLargo(RETO.inicio)}: cada misión enciende una estrella y con ${RETO.meta} ganas tu diploma.`;
  }else if(pasados<=0){
    titulo=`⭐ ${RETO.nombre}: hoy es el día ${1-faltan} de ${RETO.dias}`;
    texto=`¡Todavía puedes sumarte! Si empiezas hoy, tu meta de estrellas se ajusta a los días que quedan. Termina el ${retoDiaLargo(RETO_FIN)}.`;
  }else{
    titulo=`⭐ El ${RETO.nombre} terminó`;
    texto='Si encendiste tus estrellas, en la página del reto puedes ver tu calendario e imprimir tu diploma.';
  }
  const conGrado=typeof GRADO!=='undefined'&&GRADO>0;
  caja.innerHTML=`<div><b>${titulo}</b><p>${texto}</p><a class="cta" href="${conGrado?'reto.html':'#grados'}" data-goatcounter-click="reto-portada">${conGrado?'Ver el reto':(pasados>0?'Elige tu grado':'Elige tu grado y acepta el reto')}</a></div>`;
  /* Sin grado todavía: el botón baja a elegir grado y, al elegirlo, entra directo al reto. */
  if(!conGrado)caja.querySelector('a').addEventListener('click',e=>{
    try{sessionStorage.setItem('spark-despues','reto.html')}catch(_){}
    const g=document.getElementById('grados');
    if(g){e.preventDefault();g.closest('.seccion').scrollIntoView({behavior:'smooth',block:'start'});(document.getElementById('nombre-in')||g).focus({preventScroll:true})}
  });
  caja.hidden=false;
});
