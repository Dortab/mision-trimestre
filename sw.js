/* Universo SPARK · copia completa en el celular (service worker).
   Al instalarse guarda TODA la app: páginas, motor, fuentes, imágenes y los 6 grados (~1.5 MB).
   Desde ahí todo abre desde la copia del celular (rápido y sin señal) y, en segundo plano, se pide al servidor
   la versión más nueva de lo que se abrió para la siguiente vez.
   Cada versión publicada cambia CACHE: el celular descarga la copia nueva completa y borra la anterior.
   Si algo falla aquí dentro, la petición sigue su camino normal: este archivo nunca debe impedir que la página cargue. */
const CACHE='spark-2.8.3';
const GRADOS={
  1:['trimestre1','trimestre2','trimestre3'],2:['trimestre1','trimestre2','trimestre3'],3:['trimestre1','trimestre2','trimestre3'],
  4:['trimestre1','trimestre2','trimestre3'],5:['trimestre1','trimestre2','trimestre3'],
  6:['datos','temas','examenes','practica','trimestre2','trimestre3']};
const ARCHIVOS=['./','index.html','base.html','guia.html','mision.html','bitacora.html','reporte.html','respaldo.html','reto.html','privacidad.html','terminos.html','manifest.webmanifest',
  'css/estilos.css','css/fuentes.css',
  ...['lexend-400','lexend-600','lexend-700','lilita-one','noto-jeroglificos'].map(f=>`fuentes/${f}.woff`),
  'imagenes/spark_saludo.jpeg','imagenes/spark_medio.jpg','audio/bienvenida.mp3','imagenes/icono-180.png','imagenes/icono-192.png','imagenes/icono-512.png','imagenes/icono-mascara-512.png',
  ...['grados','comun','trimestre','voz','entrada','inicio','ayuda','juegos','examen','guia','sesion','bitacora','reporte','instalar','respaldo','bienvenida','reto','reto-pagina','reto-portada'].map(f=>`js/${f}.js`),
  ...Object.entries(GRADOS).flatMap(([g,l])=>l.map(a=>`grados/${g}/${a}.js`))];

/* Guarda un archivo con dos intentos. Devuelve true si quedó guardado. */
async function guardar(c,u){
  for(let i=0;i<2;i++){
    try{const r=await fetch(new Request(u,{cache:'reload'}));if(r.ok){await c.put(u,r);return true}}catch(e){}
  }
  return false;
}
/* Revisa qué falta en la copia y lo descarga. Devuelve cuántos hay guardados. */
let completando=null;
function completar(){
  if(completando)return completando;
  completando=(async()=>{
    const c=await caches.open(CACHE);
    const faltan=[];
    for(const u of ARCHIVOS)if(!(await c.match(u)))faltan.push(u);
    for(let i=0;i<faltan.length;i+=6)await Promise.all(faltan.slice(i,i+6).map(u=>guardar(c,u)));
    let guardados=0;
    for(const u of ARCHIVOS)if(await c.match(u))guardados++;
    return guardados;
  })().finally(()=>{completando=null});
  return completando;
}
async function cuantos(){
  const c=await caches.open(CACHE);let n=0;
  for(const u of ARCHIVOS)if(await c.match(u))n++;
  return n;
}

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(completar().catch(()=>{}));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

/* La página pregunta «¿ya está todo?»; respondemos y, si falta algo, lo descargamos. */
self.addEventListener('message',e=>{
  if(!e.data||e.data.tipo!=='estado'||!e.ports[0])return;
  const puerto=e.ports[0];
  e.waitUntil((async()=>{
    let n=await cuantos();
    puerto.postMessage({total:ARCHIVOS.length,guardados:n,version:CACHE});
    if(n<ARCHIVOS.length){n=await completar();puerto.postMessage({total:ARCHIVOS.length,guardados:n,version:CACHE,fin:true})}
  })().catch(()=>{}));
});

/* La dirección sin ?diag ni otros extras, para guardar una sola copia de cada página. */
const llave=r=>{const u=new URL(r.url);u.search='';u.hash='';return u.href};

async function actualizar(r){
  try{
    const resp=await fetch(r);
    if(resp.ok&&resp.type==='basic'){const c=await caches.open(CACHE);await c.put(llave(r),resp.clone())}
    return resp;
  }catch(e){return null}
}

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const guardada=await caches.match(llave(r)).catch(()=>null);
    if(guardada){
      e.waitUntil(actualizar(r));   /* para la próxima vez */
      return guardada;
    }
    const nueva=await actualizar(r);
    if(nueva)return nueva;
    if(r.mode==='navigate'){const inicio=await caches.match('index.html');if(inicio)return inicio}
    return fetch(r);
  })().catch(()=>fetch(r)));
});
