/* Página de inicio: resumen del avance, mundos y recompensas. */
const avance=w=>WORLDS[w].retos.filter(r=>S.done[r.id]).length;
const ir=w=>{S.world=w;save()};

function renderInicio(){
  const x=xp(),retos=TOTAL_XP/100,dominados=WORLDS.reduce((n,_,w)=>n+temasDe(w).filter(t=>S.tem[t.id]).length,0);
  $('xp').textContent=x;$('xp-total').textContent=TOTAL_XP;
  $('bar').style.width=(x/TOTAL_XP*100)+'%';
  $('temas').textContent=`${dominados} de ${TOTAL_TEMAS}`;
  $('retos-n').textContent=`${WORLDS.reduce((n,_,w)=>n+avance(w),0)} de ${retos}`;
  const ch=S.chispas||0,fal=CADA_CHISPAS-ch%CADA_CHISPAS;
  $('chispas').textContent=ch;
  $('chispas-txt').textContent=`chispas · ${fal===1?'falta 1':`faltan ${fal}`} para el cofre de constancia`;
  $('mundos').replaceChildren(...WORLDS.map((w,i)=>{
    const d=avance(i),n=w.retos.length,t=temasDe(i).length;
    return h('a',{cls:'mundo','data-w':colorW(i),href:`guia.html#mundo${i+1}`,onclick:()=>ir(i)},
      h('span',{cls:'mundo-n'},`Mundo ${i+1}`),h('h3',{},w.name),h('p',{},w.lead),
      h('span',{cls:'mundo-p'},`${t} temas · ${d} de ${n} retos${S.examenes[exKey(i)]?` · Examen: ${S.examenes[exKey(i)].mejor}`:''}${(e=>e&&!e.fin&&e.resp.some(r=>r!==null)?` · Examen a medias: ${e.resp.filter(r=>r!==null).length} de ${e.preguntas.length}`:'')(S.exActual[exKey(i)])}`),
      h('span',{cls:'mini'},h('i',{style:`width:${d/n*100}%`})));
  }));
  document.querySelectorAll('#chests .chest').forEach((c,i)=>c.classList.toggle('open',x>=(i+1)*500));
  const vuelta=ch%(CADA_CHISPAS*S.premiosChispa.length);
  document.querySelectorAll('#chests-chispa .chest').forEach((c,i)=>c.classList.toggle('open',ch>0&&vuelta>=(i+1)*CADA_CHISPAS));
}
function renderCofres(){
  $('chests').replaceChildren(...S.rewards.map((r,i)=>{
    const id='reward-'+i;
    const input=h('textarea',{id,rows:'2','aria-label':`Recompensa de ${(i+1)*500} XP`,oninput:e=>{S.rewards[i]=e.target.value;save()}});
    input.value=r;
    return h('div',{cls:'chest'},h('label',{for:id},`${(i+1)*500} XP`),input)}));
  $('chests-chispa').replaceChildren(...S.premiosChispa.map((r,i)=>{
    const id='premio-chispa-'+i;
    const input=h('textarea',{id,rows:'2','aria-label':`Premio de ${(i+1)*CADA_CHISPAS} chispas`,oninput:e=>{S.premiosChispa[i]=e.target.value;save()}});
    input.value=r;
    return h('div',{cls:'chest chest-chispa'},h('label',{for:id},`✦ ${(i+1)*CADA_CHISPAS} chispas`),input)}));
}
function renderReset(){
  const r=$('reset');
  r.replaceChildren(h('button',{cls:'btn plain',onclick:()=>{
    r.replaceChildren(`¿Borrar todo el progreso de ${GRADOS[GRADO].corto}? `,h('button',{cls:'btn small',onclick:()=>{S={...S,done:{},pts:{},sesPts:{},ganadas:{},fallas:{},tem:{},examenes:{},exActual:{},sesiones:{},iniciadas:{},refuerzo:{},chispas:0,ultimaSesion:null,ultimaFueRepaso:false,fields:{},world:0,trim:1,bitacora:{v:1,dias:{},ev:[]}};save();location.reload()}},'Sí, borrar'),' ',h('button',{cls:'btn small',onclick:renderReset},'Cancelar'));
  }},'Empezar de cero'));
}
/* Selector de trimestre: cada trimestre tiene sus mundos, su XP y sus cofres. El avance de los demás se conserva. */
function renderTrims(){
  $('grado').textContent=`${GRADOS[GRADO].nombre} · ${NOMBRE_TRIM[TRIM]}`;
  $('nombre').textContent=nombreTripulante();
  $('base').textContent=`${GRADOS[GRADO].fuente(TRIM)} Tu avance se guarda en este dispositivo.`;
  $('trims').replaceChildren(...selectorTrim().childNodes);
}
renderTrims();renderCofres();renderInicio();renderReset();
