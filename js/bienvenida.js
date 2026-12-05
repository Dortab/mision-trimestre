/* Bienvenida con la voz de SPARK.
   Aparece sola la primera vez que alguien entra (sin grado elegido) y se puede volver a ver con «Conoce a SPARK».
   Los navegadores no dejan sonar audio sin un toque, por eso empieza con un botón grande de reproducir. */
(()=>{
const MARCA='universo-spark-bienvenida';
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const x in a){if(x==='cls')e.className=a[x];else if(x.startsWith('on'))e.addEventListener(x.slice(2),a[x]);else e.setAttribute(x,a[x])}k.flat().forEach(c=>c!=null&&e.append(c));return e};
/* Subtítulos al ritmo del audio (segundos). */
const FRASES=[
  [0.0,'¡Hola, tripulante!'],
  [1.8,'Soy SPARK, el guardián del conocimiento'],
  [4.75,'Cada día repasamos juntos… solo 10 minutos'],
  [8.6,'Lecciones cortitas, retos…'],
  [10.8,'¡y muchas estrellas! ⭐'],
  [12.6,'¿Listo?'],
  [13.4,'¡Elige tu grado y empecemos! 🚀']];
/* Tramos en que SPARK habla (para que le brillen los ojos). */
const VOZ=[[0,1.23],[1.83,4.37],[4.77,8.32],[8.65,10.63],[10.82,12.25],[12.63,13.1],[13.46,15.4]];
const visto=()=>{try{return !!localStorage.getItem(MARCA)}catch(e){return true}};
const marcar=()=>{try{localStorage.setItem(MARCA,new Date().toISOString())}catch(e){}};

function abrir(alTocar){
  if(document.querySelector('.bienvenida'))return;
  const audio=new Audio('audio/bienvenida.mp3');audio.preload='auto';
  const sub=el('p',{cls:'bv-sub','aria-live':'polite'});
  const play=el('button',{cls:'btn main bv-play',type:'button'},'▶ ¡Hola! Conoce a SPARK');
  const saltar=el('button',{cls:'bv-saltar',type:'button'},'Saltar');
  const foto=el('div',{cls:'bv-foto'},el('img',{src:'imagenes/spark_medio.jpg',alt:'SPARK, un robot blanco y naranja con constelaciones en brazos y piernas',width:'560',height:'832'}),
    el('span',{cls:'bv-ojo',style:'left:43.4%'}),el('span',{cls:'bv-ojo',style:'left:56.4%'}));
  const caja=el('div',{cls:'bienvenida',role:'dialog','aria-modal':'true','aria-label':'Bienvenida de SPARK'},
    el('div',{cls:'bv-in'},foto,sub,play,saltar));
  let raf=0,cerrado=false;
  const cerrar=()=>{
    if(cerrado)return;cerrado=true;marcar();
    audio.pause();cancelAnimationFrame(raf);document.removeEventListener('keydown',esc);
    caja.classList.add('saliendo');setTimeout(()=>caja.remove(),350);
    const n=document.getElementById('nombre-in');if(n&&!n.value)n.focus({preventScroll:true});
  };
  const esc=e=>{if(e.key==='Escape')cerrar()};
  const ciclo=()=>{
    const t=audio.currentTime;
    let f='';for(const [s,txt] of FRASES)if(t>=s)f=txt;
    if(sub.textContent!==f){sub.textContent=f;sub.classList.remove('entra');void sub.offsetWidth;sub.classList.add('entra')}
    caja.classList.toggle('habla',VOZ.some(([a,b])=>t>=a&&t<=b));
    raf=requestAnimationFrame(ciclo);
  };
  play.addEventListener('click',()=>{
    play.hidden=true;caja.classList.add('sonando');
    window.sparkContar&&window.sparkContar('bienvenida');
    audio.play().then(()=>{raf=requestAnimationFrame(ciclo)}).catch(()=>{
      /* sin audio (modo silencio o error): mostramos los subtítulos con el reloj */
      const t0=performance.now();
      const sinAudio=()=>{const t=(performance.now()-t0)/1000;
        if(t>15.6)return cerrar();
        let f='';for(const [s,txt] of FRASES)if(t>=s)f=txt;sub.textContent=f;raf=requestAnimationFrame(sinAudio)};
      raf=requestAnimationFrame(sinAudio);
    });
  });
  audio.addEventListener('ended',()=>setTimeout(cerrar,600));
  saltar.addEventListener('click',cerrar);
  caja.addEventListener('click',e=>{if(e.target===caja)cerrar()});
  document.addEventListener('keydown',esc);
  document.body.append(caja);
  /* Si la abrieron con «Conoce a SPARK», ese toque ya cuenta: arranca sola. */
  if(alTocar===true)play.click();else play.focus({preventScroll:true});
}

/* Botón «Conoce a SPARK» en la entrada. */
const destino=document.querySelector('.hero-entrada .rules');
if(destino)destino.after(el('p',{cls:'bv-volver'},el('button',{cls:'btn',type:'button',onclick:()=>abrir(true)},'▶ Conoce a SPARK')));

/* Primera visita: solo si todavía no eligió grado y nunca la ha visto. */
const perfil=typeof leerPerfil==='function'?leerPerfil():{};
if(!visto()&&!perfil.grado)addEventListener('load',()=>setTimeout(abrir,250));
window.abrirBienvenida=()=>abrir(true);
})();
