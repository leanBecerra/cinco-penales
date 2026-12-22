import {PAISES,TEMAS,P,pais,preguntas,rivalDelDia,dia,rng} from "./compartido.js";
const $=s=>document.querySelector(s),m=$("#m");
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt()+";");
const flag=cc=>`<img class="f" src="banderas/${cc}.svg" alt="">`;
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const T=10,TK=Object.keys(TEMAS),NIV=[[0,"Potrero"],[15,"Inferiores"],[50,"Primera"],[120,"Selección"],[250,"Capitán"]];
const FRASES=["¡Golazo!","Uy, casi","¡Qué nervios!","Buen partido"];
const NOMBRES=["Alex","Noa","Sam","Kai","Mika","Dani","Robin","Ari","Sasha","Luca","Yuki","Charlie"];
// Puntos de ejemplo hasta que haya jugadores reales
const EJ={br:96,mx:91,es:84,co:77,ar:74,fr:70,cl:63,us:61,pe:55,uy:52,it:49,pt:44,de:41,ec:37,jp:33,ma:30};

let S={cc:"ar",tema:"todo",pts:{},racha:0,mejor:0,pj:0,pg:0,vistas:[],clas:0};
try{S={...S,...JSON.parse(localStorage.getItem("cincopenales")||"{}")}}catch{}
S.cc="ar";S.id||=crypto.randomUUID();if(!TEMAS[S.tema])S.tema="todo";
const save=()=>{try{localStorage.setItem("cincopenales",JSON.stringify(S))}catch{}};

function semillaFresca(tema){let best,bn=99;for(let i=0;i<40&&bn;i++){const s=Math.floor(Math.random()*2176782336),n=preguntas(s,tema).slice(0,5).filter(q=>S.vistas.includes(q.id)).length;if(n<bn){bn=n;best=s}}return best}
const codigo=(seed,tema,cc,hits,t)=>(seed.toString(36).padStart(6,"0")+TK.indexOf(tema)+cc+hits.reduce((a,h,i)=>a|h<<i,0).toString(36)+Math.min(500,Math.round(t*10)).toString(36).padStart(2,"0")).toUpperCase();
function leer(c){const x=/^([0-9a-z]{6})([0-6])([a-z]{2})([0-9a-v])([0-9a-z]{2})$/.exec(c.trim().toLowerCase());if(!x|| !/^[a-z]{2}$/.test(x[3]))return null;pais(x[3]);
  const mk=parseInt(x[4],36),t=parseInt(x[5],36)/10;if(t>50)return null;
  return{seed:parseInt(x[1],36),tema:TK[+x[2]],riv:{cc:x[3],nom:"Tu desafiante",hits:[0,1,2,3,4].map(i=>!!(mk>>i&1)),ts:Array(5).fill(t/5),total:t,ghost:true}}}

let G=null,tms=[],n=0; // n invalida las esperas de una pantalla anterior
const luego=(f,ms)=>tms.push(setTimeout(f,ms)),limpiar=()=>{tms.forEach(clearTimeout);tms=[];n++;cancelAnimationFrame(raf)};let raf=0;
const espera=ms=>{const k=n;return new Promise(r=>tms.push(setTimeout(()=>k===n&&r(),ms)))};
function gente(a,b){const r=rng(7),c=[P[a].color,P[b].color,"#fff"];let h="";for(let f=0;f<6;f++)for(let i=0;i<110;i++){const x=i*24-960+(f%2)*12+r()*6,y=108+f*19+Math.pow((x-360)/1000,2)*50+r()*4;if(y>216)continue;h+=`<circle cx="${x|0}" cy="${y|0}" r="6.5" fill="${c[r()<.12?2:x<360?0:1]}" opacity="${.5+f*.08}"/>`}$("#gente").innerHTML=h}
function camis(cc){$(".cam").setAttribute("stroke",P[cc].color);$(".cam2").setAttribute("fill",P[cc].color)}
const an=[];const quieto=()=>{an.splice(0).forEach(a=>a.cancel())};
async function tiro(arquero,gol){
  quieto();camis(arquero);if(calm){await espera(350);return}
  await espera(180);
  const l=Math.random()<.5?-1:1,x=l*(105+Math.random()*50),y=-(80+Math.random()*95),kx=gol?-l:l,o={duration:480,easing:"cubic-bezier(.2,.7,.4,1)",fill:"forwards"};
  an.push($("#pel").animate([{transform:"translate(0,0)"},{transform:`translate(${x}px,${y}px) rotate(${l*400}deg) scale(.72)`}],o),
    $("#som").animate([{opacity:1},{opacity:0}],{duration:150,fill:"forwards"}),
    $("#arq").animate([{transform:"none"},{transform:`translate(${kx*(gol?55:Math.abs(x)-88)}px,${gol?-14:Math.min(-6,y+82)}px) rotate(${kx*52}deg)`}],o));
  await espera(480);
  if(gol)an.push($("#malla").animate([{transform:"none"},{transform:"translate(0,-5px)"},{transform:"none"}],{duration:260}));
  else an.push($("#pel").animate([{transform:`translate(${x}px,${y}px) scale(.72)`},{transform:`translate(${x+l*190}px,${y-40}px) scale(.8)`}],{duration:420,fill:"forwards"}));
  await espera(430)}
function marcador(){const g=G,t=a=>a.filter(Boolean).length,pt=a=>{const b=a.length>5?a.slice(5):a;return Array.from({length:5},(_,i)=>`<i class="${i in b?b[i]?"g":"e":""}"></i>`).join("")};
  $("#marc").hidden=false;$("#n1").innerHTML=flag(S.cc)+" "+esc(P[S.cc].nombre);$("#n2").innerHTML=esc(P[g.riv.cc].nombre)+" "+flag(g.riv.cc);
  $("#tan").textContent=t(g.yo)+" - "+t(g.el);$("#p1").innerHTML=pt(g.yo);$("#p2").innerHTML=pt(g.el)}
function globo(id,t){const e=$(id);e.textContent=t;e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,2000)}
const frases=()=>`<div class="chips" style="justify-content:center">${FRASES.map((f,i)=>`<button data-f="${i}">${f}</button>`).join("")}</div>`;
m.addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b||!G)return;globo("#g1",FRASES[b.dataset.f]);if(G.online){if(ws?.readyState===1)ws.send(JSON.stringify({t:"frase",f:+b.dataset.f}));return}if(!G.riv.ghost&&Math.random()<.6)setTimeout(()=>G&&globo("#g2",FRASES[Math.random()*4|0]),900)});

const pts=()=>Object.values(S.pts).reduce((a,b)=>a+b,0);
function tabla(){const f=(ONLINE?[...(TABLA?.paises||[]).map(x=>[pais(x.cc).cc,x.pts]),...(TABLA?.paises.some(x=>x.cc===S.cc)?[]:[[S.cc,0]])]:Object.keys({...EJ,...S.pts,[S.cc]:0}).filter(c=>P[c]).map(c=>[c,(EJ[c]||0)+(S.pts[c]||0)])).sort((a,b)=>b[1]-a[1]),i=f.findIndex(x=>x[0]===S.cc);
  const v=f.slice(0,8).map((x,j)=>[...x,j+1]);if(i>7)v[7]=[...f[i],i+1];
  return`<ol class="tabla">${v.map(([c,p,k])=>`<li class="${c===S.cc?"mio":""}"><i style="width:${p/(f[0][1]||1)*100}%"></i><span>${k}</span><span>${flag(c)} ${esc(P[c].nombre)}</span><b>${p}</b></li>`).join("")}</ol>`}

function inicio(){
  limpiar();cortar();quieto();G=null;$("#marc").hidden=$("#g1").hidden=$("#g2").hidden=true;
  const rd=rivalDelDia(S.cc),x=pts(),i=NIV.findLastIndex(l=>x>=l[0]),sig=NIV[i+1];gente(S.cc,rd);camis(rd);
  m.innerHTML=`<div class="dos"><section><h1>Cinco penales</h1><p>Cinco preguntas contra alguien de otro país. Si acertás, es gol.</p>
<div class="fila"><span style="font-size:32px">${flag(S.cc)}</span><div><b>Jugás para ${esc(P[S.cc].nombre)}</b><p class="nota">${ONLINE?"Lo tomamos de tu conexión a internet.":"Demostración: en la versión publicada, el país sale de la conexión."}</p></div></div>
<div class="chips" role="group" aria-label="Tema">${TK.map(k=>`<button data-t="${k}" aria-pressed="${k===S.tema}">${TEMAS[k]}</button>`).join("")}</div>
<button class="go" id="jugar">Buscar rival</button>
<button class="clas" id="clas" ${S.clas===dia()?"disabled":""}><span>Clásico del día: ${esc(P[S.cc].nombre)} contra ${esc(P[rd].nombre)}<small>${S.clas===dia()?"Ya lo jugaste. Mañana hay otro.":"Un intento por día, los puntos valen doble"}</small></span><span class="num">${S.clas===dia()?"✓":"×2"}</span></button>
<div class="caja"><b>${NIV[i][1]}, ${x} ${x===1?"punto":"puntos"}</b><div class="reloj"><i style="width:${sig?(x-NIV[i][0])/(sig[0]-NIV[i][0])*100:100}%"></i></div><p class="nota">${sig?`Faltan ${sig[0]-x} para ${sig[1]}. `:""}Racha: ${S.racha}. Mejor racha: ${S.mejor}. Ganaste ${S.pg} de ${S.pj}.</p></div></section>
<section><h2>${ONLINE?"Tabla de la semana":"Tabla de países"}</h2><p class="nota">Tus puntos suman para ${esc(P[S.cc].nombre)}: 1 por gol y 3 por ganar. ${ONLINE?`Vuelve a cero cada lunes.${TABLA?.campeon?` Último campeón: ${esc(pais(TABLA.campeon).nombre)}.`:""}`:"Los del resto son de ejemplo."}</p>${tabla()}
<form class="caja" id="reto"><label for="cod"><b>¿Te desafiaron?</b> Pegá el código y jugás las mismas preguntas.</label><div class="fila"><input id="cod" autocomplete="off" maxlength="20" placeholder="Código"><button>Jugar</button></div><p id="err" class="nota" role="alert"></p></form></section></div>`;
  m.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{S.tema=b.dataset.t;save();m.querySelectorAll("[data-t]").forEach(z=>z.setAttribute("aria-pressed",z===b))});
  $("#jugar").onclick=()=>buscar();$("#clas").onclick=()=>buscar(rd);
  $("#reto").onsubmit=e=>{e.preventDefault();const r=leer($("#cod").value);if(!r){$("#err").textContent="Ese código no es válido. Tiene 12 letras y números.";return}empezar(r.riv,r.seed,r.tema)}}

function simulado(cc){const hits=[],ts=[];for(let i=0;i<10;i++){hits.push(Math.random()<.62);ts.push(1.8+Math.random()*5.5)}return{cc,nom:NOMBRES[Math.random()*NOMBRES.length|0],hits,ts}}
async function buscar(fijo){
  if(ONLINE)return buscarReal(fijo);
  limpiar();window.scrollTo(0,0);const o=PAISES.filter(p=>p.cc!==S.cc);
  m.innerHTML=`<div class="col cen"><h2>Buscando rival</h2><div id="rul" style="font-size:80px;line-height:1">${flag(fijo||o[0].cc)}</div><p class="nota">En esta versión el rival es simulado.</p><button id="no">Cancelar</button></div>`;
  $("#no").onclick=inicio;
  for(let i=0;i<9;i++){await espera(110+i*12);if(!fijo)$("#rul").innerHTML=flag(o[Math.random()*o.length|0].cc)}
  const tema=S.tema;empezar(simulado(fijo||o[Math.random()*o.length|0].cc),semillaFresca(tema),tema,!!fijo)}
async function empezar(riv,seed,tema,clas=false){
  limpiar();window.scrollTo(0,0);if(clas){S.clas=dia();save()}
  G={riv,seed,tema,clas,qs:preguntas(seed,tema),i:0,yo:[],el:[],t:0,res:[]};gente(S.cc,riv.cc);camis(riv.cc);marcador();
  m.innerHTML=`<div class="col cen"><h1>${esc(P[S.cc].nombre)} contra ${esc(P[riv.cc].nombre)}</h1><p>${esc(riv.nom)} juega para ${esc(P[riv.cc].nombre)}. Tema: ${TEMAS[tema]}.</p></div>`;
  await espera(1700);turno()}

// Dibuja la pregunta y mide el tiempo. alResponder recibe la opción (null si se acabó) y los segundos
function pintar(q,i,alResponder){
  limpiar();quieto();camis(G.riv.cc);
  m.innerHTML=`<div class="col"><div class="reloj" role="timer" aria-label="Diez segundos"><i id="tb"></i></div><p class="nota cen">${i<5?`Penal ${i+1} de 5`:"Muerte súbita"}. <span id="est">El rival está pensando</span></p>
${q.img?`<img id="band" src="banderas/${q.img}.svg" alt="Bandera para adivinar">`:""}<div id="preg">${esc(q.t)}</div><div id="ops">${q.o.map((o,j)=>`<button data-o="${j}">${esc(o)}</button>`).join("")}</div>${frases()}</div>`;
  const t0=performance.now(),seg=()=>Math.min(T,(performance.now()-t0)/1000);G.mia=undefined;
  const resp=j=>{if(G.mia!==undefined)return;G.mia=j;m.querySelectorAll("[data-o]").forEach((b,k)=>{b.disabled=true;if(k===j)b.classList.add("sel")});alResponder(j,j===null?T:seg())};
  const tick=()=>{const s=seg();$("#tb").style.transform=`scaleX(${1-s/T})`;if(s>=T)resp(null);raf=requestAnimationFrame(tick)};
  G.resp=resp;m.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>resp(+b.dataset.o));
  raf=requestAnimationFrame(tick)}
const pateo=()=>{if($("#est"))$("#est").textContent="El rival ya pateó"};
async function revelar(q,bien,el){
  cancelAnimationFrame(raf);const g=G,mia=g.mia;g.mia??=null;
  m.querySelectorAll("[data-o]").forEach((b,j)=>{b.disabled=true;b.classList.remove("sel");if(q.o[j]===q.ok)b.classList.add("ok");else if(j===mia)b.classList.add("mal")});
  $("#est").textContent=bien?"¡Gol tuyo!":mia==null?"Se acabó el tiempo":"Fallaste";
  g.res.push({q,bien});await tiro(g.riv.cc,bien);g.yo.push(bien);marcador();
  $("#est").textContent=`${P[g.riv.cc].nombre} ${el?"convierte":"falla"}`;await tiro(S.cc,el);g.el.push(el);marcador();await espera(500);g.i++}
function turno(){
  const g=G,q=g.qs[g.i];let yo=null,el=false;
  const listo=async()=>{if(yo===null||!el)return;await revelar(q,yo,g.riv.hits[g.i]);
    const a=g.yo.filter(Boolean).length,b=g.el.filter(Boolean).length;
    if(g.i<5||(a===b&&!g.riv.ghost&&g.i<10))return turno();final(a,b)};
  pintar(q,g.i,(j,s)=>{yo=j!==null&&q.o[j]===q.ok;if(g.i<5)g.t+=s;listo()});
  luego(()=>{el=true;pateo();listo()},Math.min(T,g.riv.ts[g.i])*1000)}

let ws=null;
const cortar=()=>{const w=ws;ws=null;w?.close()};
function buscarReal(fijo){
  limpiar();cortar();window.scrollTo(0,0);
  m.innerHTML=`<div class="col cen"><h2>Buscando rival</h2><div id="rul" style="font-size:80px;line-height:1">${flag(fijo||S.cc)}</div><p class="nota">Si no aparece nadie en unos segundos, jugás contra la partida grabada de otra persona.</p><button id="no">Cancelar</button></div>`;
  $("#no").onclick=inicio;
  const w=ws=new WebSocket(new URL("ws"+location.search,location.href).href.replace(/^http/,"ws")),tema=S.tema;let fila=Promise.resolve(),fin=false;
  const manejar=async d=>{
    if(d.t==="rival"){const R=pais(d.cc);G={riv:{cc:d.cc,ghost:d.tipo!=="vivo"},online:true,tema,i:0,yo:[],el:[],res:[]};limpiar();gente(S.cc,d.cc);camis(d.cc);marcador();
      if(d.clasico){S.clas=dia();save()}
      m.innerHTML=`<div class="col cen"><h1>${esc(P[S.cc].nombre)} contra ${esc(R.nombre)}</h1><p>${{vivo:"Rival en vivo.",grabada:"No hay nadie en línea ahora: es la partida grabada de otra persona.",maquina:"No hay nadie en línea ahora: jugás contra la máquina y solo suman tus goles."}[d.tipo]} Tema: ${TEMAS[tema]}.</p></div>`}
    else if(d.t==="preg"){G.q=d.q;pintar(d.q,d.i,j=>w.readyState===1&&w.send(JSON.stringify({t:"resp",i:d.i,o:j})))}
    else if(d.t==="res"){G.q.ok=d.ok;await revelar(G.q,d.yo,d.el)}
    else if(d.t==="fin"){fin=true;const g=G,a=g.yo.filter(Boolean).length,b=g.el.filter(Boolean).length;await tablaReal();
      const nota=d.abandono?"Tu rival se fue.":d.tiempos?`Empate en goles, ganó el más rápido: ${d.tiempos[0].toFixed(1)} s vos y ${d.tiempos[1].toFixed(1)} s tu rival.`:g.i>5?"Definido en muerte súbita.":"";
      cierre({a,b,gana:d.gana,p:d.p,doble:d.doble,nota,cod:g.yo.length>=5?codigo(d.semilla,tema,S.cc,g.yo.slice(0,5),d.total):null})}};
  w.onopen=()=>w.send(JSON.stringify({t:"buscar",id:S.id,tema,clasico:!!fijo,vistas:S.vistas}));
  w.onmessage=e=>{if(w!==ws)return;const d=JSON.parse(e.data);if(d.t==="frase")globo("#g2",FRASES[d.f]);else if(d.t==="pateo")pateo();else fila=fila.then(()=>w===ws&&manejar(d))};
  w.onclose=()=>{if(w!==ws||fin)return;ws=null;limpiar();G=null;$("#marc").hidden=true;
    m.innerHTML=`<div class="col cen"><h2>Se cortó la conexión</h2><p>Esta partida no sumó puntos.</p><button class="go" id="re">Buscar otro rival</button><button id="ini">Volver al inicio</button></div>`;$("#re").onclick=()=>buscar();$("#ini").onclick=inicio}}
addEventListener("keydown",e=>{if(!av.open&&G&&G.resp&&/^[1-4]$/.test(e.key)&&$("#ops")&&!e.target.closest("input,select"))G.resp(+e.key-1)});

function final(a,b){
  limpiar();quieto();const g=G;let gana=a>b,nota="";
  if(a===b){const tr=g.riv.total??g.riv.ts.slice(0,5).reduce((x,y)=>x+y,0);gana=g.t<=tr;nota=`Empate en goles. Respondiste en ${g.t.toFixed(1)} s y tu rival en ${tr.toFixed(1)} s.`}
  else if(g.i>5)nota="Definido en muerte súbita.";
  cierre({a,b,gana,nota,p:(a+(gana?3:0))*(g.clas?2:1),doble:g.clas,amistoso:ONLINE,cod:codigo(g.seed,g.tema,S.cc,g.yo.slice(0,5),g.t)})}
function cierre({a,b,gana,p,doble,nota,cod:c,amistoso}){
  limpiar();quieto();const g=G,antes=S.racha;
  if(!amistoso)S.pts[S.cc]=(S.pts[S.cc]||0)+p;S.pj++;if(gana){S.pg++;S.racha++;S.mejor=Math.max(S.mejor,S.racha)}else S.racha=0;
  S.vistas=[...S.vistas,...g.res.map(r=>r.q.id)].slice(-60);save();
  const txt=`${P[S.cc].nombre} ${a}-${b} ${P[g.riv.cc].nombre}\n${g.yo.map(x=>x?"⚽":"❌").join("")}${c?`\n¿Me ganás con las mismas preguntas? Código: ${c}`:""}${ONLINE?"\n"+location.origin:""}`;
  window.scrollTo(0,0);
  m.innerHTML=`<div class="col"><div class="cen"><h1>${gana?`¡Ganó ${esc(P[S.cc].nombre)}!`:`Ganó ${esc(P[g.riv.cc].nombre)}`}</h1><p>${nota} ${amistoso?"Fue un amistoso: no suma en la tabla.":`Sumaste ${p} ${p===1?"punto":"puntos"} para tu país${doble?", con el doble del clásico":""}.`} <span id="ra">Racha: ${S.racha}.</span></p></div>
${!ONLINE&&!gana&&antes>1?`<button id="salvar">Ver un anuncio y salvar la racha de ${antes}</button>`:""}
<button class="go" id="otra">Otro rival</button><button id="ini">Volver al inicio</button>${frases()}
<div class="caja">${c?`<b>Desafiá a alguien con estas preguntas</b><p class="cod">${c}</p>`:""}<button id="cop">Copiar resultado${c?" y código":""}</button></div>
<h2>Las respuestas</h2><ul class="resumen">${g.res.map(({q,bien})=>`<li>${q.img?flag(q.img)+" ":""}${esc(q.t)}<b>${bien?"⚽":"✕"} ${esc(q.ok)}</b></li>`).join("")}</ul></div>`;
  const sale=f=>()=>!ONLINE&&S.pj%2===0?anuncio("Anuncio entre partidas","Aparecería cada dos partidas.",f):f();
  $("#otra").onclick=sale(()=>buscar());$("#ini").onclick=sale(inicio);
  if($("#salvar"))$("#salvar").onclick=()=>anuncio("Anuncio con recompensa","La persona elige verlo para no perder la racha.",()=>{S.racha=antes;save();inicio()});
  $("#cop").onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(txt);b.textContent="Copiado"}catch{b.textContent="No se pudo copiar. Seleccioná el código de arriba."}}}
function anuncio(t,d,f){limpiar();G=null;$("#marc").hidden=true;window.scrollTo(0,0);m.innerHTML=`<div class="col"><div class="ad"><h2>${t}</h2><p>${d} Acá no hay ninguna red publicitaria conectada.</p></div><button class="go" id="seg">Continuar</button></div>`;$("#seg").onclick=f}

// Avisos de errores
const av=$("#aviso"),avT=$("#av-t"),avE=$("#av-e");
$("#avisar").onclick=()=>{avE.textContent="";$("#av-ok").disabled=false;av.showModal()};
$("#av-no").onclick=()=>av.close();
$("#av-f").onsubmit=async e=>{e.preventDefault();const texto=avT.value.trim();if(!texto){avE.textContent="Contanos qué pasó.";return}
  const donde=$("#preg")?.textContent||$("main h1")?.textContent||$("main h2")?.textContent||"";$("#av-ok").disabled=true;
  try{const r=await fetch("api/aviso",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({texto,donde})});
    if(r.ok){avT.value="";avE.textContent="¡Gracias! Ya nos llegó.";return}
    avE.textContent=r.status===429?"Ya recibimos varios avisos tuyos. Probá en una hora.":"No se pudo enviar. Probá de nuevo."}
  catch{avE.textContent="No se pudo enviar. Revisá tu conexión."}
  $("#av-ok").disabled=false};

// Con servidor hay rivales reales y el país sale de la conexión; sin servidor es una demostración
let ONLINE=false,TABLA=null;
const tablaReal=async()=>{try{const x=await fetch("api/tabla");if(x.ok)TABLA=await x.json()}catch{}};
try{const x=await fetch("api/yo"+location.search);if(x.ok){const d=await x.json();if(d.cc){ONLINE=true;$("#beta").hidden=false;S.cc=d.cc;pais(d.cc);save();await tablaReal()}}}catch{}
inicio();
