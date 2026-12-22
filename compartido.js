// Países: código, nombre, capital (null = no se pregunta), continente, color de camiseta
export const PAISES = [
["ar","Argentina","Buenos Aires","am","#74b9e8"],["br","Brasil","Brasilia","am","#ffd83d"],["uy","Uruguay","Montevideo","am","#4aa3df"],
["cl","Chile","Santiago","am","#d9302c"],["py","Paraguay","Asunción","am","#d63a3a"],["bo","Bolivia",null,"am","#2f9e55"],
["pe","Perú","Lima","am","#f4f4f4"],["ec","Ecuador","Quito","am","#ffd21f"],["co","Colombia","Bogotá","am","#ffdb1a"],
["ve","Venezuela","Caracas","am","#8c1d35"],["pa","Panamá","Ciudad de Panamá","am","#d4242c"],["cr","Costa Rica","San José","am","#d6232f"],
["ni","Nicaragua","Managua","am","#5aa7e0"],["hn","Honduras","Tegucigalpa","am","#4db3e6"],["sv","El Salvador","San Salvador","am","#2f62c4"],
["gt","Guatemala","Ciudad de Guatemala","am","#6fb6ea"],["mx","México","Ciudad de México","am","#1f8f5a"],["cu","Cuba","La Habana","am","#c9242b"],
["do","República Dominicana","Santo Domingo","am","#24489c"],["us","Estados Unidos","Washington D. C.","am","#f2f2f2"],["ca","Canadá","Ottawa","am","#df2b2b"],
["jm","Jamaica","Kingston","am","#f8d117"],["es","España","Madrid","eu","#c8202f"],["pt","Portugal","Lisboa","eu","#b5202e"],
["fr","Francia","París","eu","#2c4fa3"],["it","Italia","Roma","eu","#2f7fd1"],["de","Alemania","Berlín","eu","#f5f5f5"],
["gb","Reino Unido","Londres","eu","#f0f0f0"],["ie","Irlanda","Dublín","eu","#23965a"],["nl","Países Bajos",null,"eu","#ff7f1f"],
["be","Bélgica","Bruselas","eu","#d1262f"],["ch","Suiza","Berna","eu","#dd2a2f"],["at","Austria","Viena","eu","#d9303a"],
["se","Suecia","Estocolmo","eu","#ffd428"],["no","Noruega","Oslo","eu","#cf2b36"],["dk","Dinamarca","Copenhague","eu","#cf2136"],
["fi","Finlandia","Helsinki","eu","#f0f4fa"],["is","Islandia","Reikiavik","eu","#2458b8"],["pl","Polonia","Varsovia","eu","#f5f5f5"],
["cz","República Checa","Praga","eu","#d3252f"],["hr","Croacia","Zagreb","eu","#e33a3a"],["gr","Grecia","Atenas","eu","#3b86d6"],
["ua","Ucrania","Kiev","eu","#ffd92b"],["tr","Turquía","Ankara","as","#dc2430"],["hu","Hungría","Budapest","eu","#c62a38"],
["ma","Marruecos","Rabat","af","#c1272d"],["eg","Egipto","El Cairo","af","#cd2030"],["dz","Argelia","Argel","af","#f2f5f0"],
["ng","Nigeria","Abuya","af","#1d9a56"],["sn","Senegal","Dakar","af","#f3f3ee"],["gh","Ghana","Acra","af","#f3f3f3"],
["cm","Camerún","Yaundé","af","#1a8a4f"],["ke","Kenia","Nairobi","af","#c42b30"],["za","Sudáfrica",null,"af","#ffc72c"],
["jp","Japón","Tokio","as","#2a4bb0"],["kr","Corea del Sur","Seúl","as","#e2323c"],["cn","China","Pekín","as","#de2a22"],
["in","India","Nueva Delhi","as","#4a90dd"],["th","Tailandia","Bangkok","as","#2a4aa0"],["vn","Vietnam","Hanói","as","#d9251f"],
["ph","Filipinas","Manila","as","#2c5cc0"],["sa","Arabia Saudita","Riad","as","#2a9058"],["au","Australia","Canberra","oc","#ffcd1c"],
["nz","Nueva Zelanda","Wellington","oc","#f4f4f4"]
].map(([cc,nombre,capital,cont,color])=>({cc,nombre,capital,cont,color}));

export const TEMAS = {todo:"De todo",ban:"Banderas",geo:"Geografía",his:"Historia",cie:"Ciencia",dep:"Deportes",cul:"Cultura"};

// Tema, pregunta, respuesta correcta y tres incorrectas
const BANCO = [
["geo","¿Cuál es el océano más grande?","Pacífico","Atlántico","Índico","Ártico"],
["geo","¿En qué cordillera está el Aconcagua?","Andes","Alpes","Himalaya","Montañas Rocosas"],
["geo","¿Qué estrecho separa España de Marruecos?","Gibraltar","Bósforo","Magallanes","Bering"],
["geo","¿Cuál es el país con mayor superficie?","Rusia","Canadá","China","Brasil"],
["geo","¿En qué continente está el desierto del Sahara?","África","Asia","Oceanía","América"],
["geo","¿Qué río atraviesa París?","Sena","Danubio","Támesis","Rin"],
["geo","¿Cuál es el país más pequeño del mundo?","Ciudad del Vaticano","Mónaco","San Marino","Malta"],
["geo","¿Entre qué países están las cataratas del Iguazú?","Argentina y Brasil","Brasil y Perú","Paraguay y Bolivia","Uruguay y Brasil"],
["geo","¿A qué país pertenece Groenlandia?","Dinamarca","Noruega","Islandia","Canadá"],
["geo","¿Qué canal une el Mediterráneo con el mar Rojo?","Suez","Panamá","Corinto","Kiel"],
["geo","¿En qué país está Machu Picchu?","Perú","Bolivia","Ecuador","México"],
["geo","¿Qué ciudad está repartida entre Europa y Asia?","Estambul","Atenas","El Cairo","Bakú"],
["geo","¿Cuál es la isla más grande del mundo?","Groenlandia","Madagascar","Borneo","Nueva Guinea"],
["geo","¿Qué lago navegable comparten Perú y Bolivia?","Titicaca","Maracaibo","Nicaragua","Nahuel Huapi"],
["geo","¿En qué país está el monte Kilimanjaro?","Tanzania","Kenia","Etiopía","Uganda"],
["geo","¿Qué país tiene forma de bota en el mapa?","Italia","Grecia","Croacia","Portugal"],
["his","¿En qué año llegó Colón a América?","1492","1453","1512","1521"],
["his","¿En qué año cayó el Muro de Berlín?","1989","1979","1991","1985"],
["his","¿Quién cruzó los Andes con su ejército en 1817?","José de San Martín","Simón Bolívar","Bernardo O'Higgins","Antonio José de Sucre"],
["his","¿Qué civilización construyó Machu Picchu?","Inca","Maya","Azteca","Olmeca"],
["his","¿En qué año terminó la Segunda Guerra Mundial?","1945","1939","1943","1950"],
["his","¿Qué revolución comenzó en 1789?","La francesa","La rusa","La industrial","La mexicana"],
["his","¿Quién fue el primer presidente de Estados Unidos?","George Washington","Abraham Lincoln","Thomas Jefferson","John Adams"],
["his","¿Qué ciudad sepultó el Vesubio en el año 79?","Pompeya","Cartago","Esparta","Troya"],
["his","¿Qué imperio tenía su capital en Tenochtitlan?","Azteca","Inca","Maya","Otomano"],
["his","¿En qué año llegó el ser humano a la Luna?","1969","1959","1972","1965"],
["his","¿Quién fue la primera persona en viajar al espacio?","Yuri Gagarin","Neil Armstrong","Valentina Tereshkova","Buzz Aldrin"],
["his","¿Qué barco se hundió en 1912 en su viaje inaugural?","Titanic","Lusitania","Britannic","Andrea Doria"],
["his","¿Qué líder encabezó la lucha contra el apartheid y fue presidente en 1994?","Nelson Mandela","Desmond Tutu","Kofi Annan","Kwame Nkrumah"],
["his","¿En qué país comenzó la Revolución Industrial?","Gran Bretaña","Francia","Alemania","Estados Unidos"],
["his","¿Qué reina egipcia fue aliada de Julio César?","Cleopatra VII","Nefertiti","Hatshepsut","Nefertari"],
["cie","¿Cuál es el planeta más grande del sistema solar?","Júpiter","Saturno","Neptuno","Urano"],
["cie","¿Qué elemento tiene el símbolo Fe?","Hierro","Flúor","Fósforo","Francio"],
["cie","¿Cuántos huesos tiene un adulto, aproximadamente?","206","106","306","406"],
["cie","¿Qué gas absorben las plantas en la fotosíntesis?","Dióxido de carbono","Oxígeno","Nitrógeno","Helio"],
["cie","¿Qué planeta es famoso por el color rojo?","Marte","Venus","Mercurio","Júpiter"],
["cie","¿Cuántos corazones tiene un pulpo?","Tres","Uno","Dos","Ocho"],
["cie","¿Cuál es el animal más grande que existe?","Ballena azul","Elefante africano","Tiburón ballena","Cachalote"],
["cie","¿Quién formuló la teoría de la relatividad?","Albert Einstein","Isaac Newton","Niels Bohr","Galileo Galilei"],
["cie","¿Qué órgano produce la insulina?","Páncreas","Hígado","Riñón","Estómago"],
["cie","¿Cuál es el metal líquido a temperatura ambiente?","Mercurio","Plomo","Aluminio","Zinc"],
["cie","¿Cuántos lados tiene un heptágono?","Siete","Seis","Ocho","Nueve"],
["cie","¿Quién descubrió la penicilina?","Alexander Fleming","Louis Pasteur","Marie Curie","Robert Koch"],
["cie","¿Qué mide la escala de Richter?","Terremotos","Vientos","Temperatura","Mareas"],
["cie","¿De qué está hecho un diamante?","Carbono","Silicio","Cuarzo","Calcio"],
["cie","¿Qué planeta está más cerca del Sol?","Mercurio","Venus","La Tierra","Marte"],
["cie","¿Cuál es el único mamífero capaz de volar activamente?","Murciélago","Ardilla voladora","Colugo","Petauro"],
["dep","¿Qué país organizó el primer Mundial de fútbol, en 1930?","Uruguay","Brasil","Italia","Argentina"],
["dep","¿Cuántos jugadores por equipo hay en cancha en el básquet?","Cinco","Seis","Siete","Once"],
["dep","¿En qué deporte se usa la expresión «hoyo en uno»?","Golf","Billar","Críquet","Bolos"],
["dep","¿Cada cuántos años se hacen los Juegos Olímpicos de verano?","Cuatro","Dos","Tres","Cinco"],
["dep","¿Cuántos kilómetros tiene una maratón, aproximadamente?","42","21","35","50"],
["dep","¿Quién ganó el Mundial de fútbol de 2022?","Argentina","Francia","Croacia","Marruecos"],
["dep","¿En qué ciudad se juega Roland Garros?","París","Londres","Madrid","Roma"],
["dep","¿De qué país es Usain Bolt?","Jamaica","Estados Unidos","Bahamas","Kenia"],
["dep","¿En qué superficie se juega Wimbledon?","Césped","Arcilla","Cemento","Madera"],
["dep","¿Qué arte marcial nació en Corea?","Taekwondo","Judo","Karate","Kung-fu"],
["dep","¿Cuántos anillos tiene el símbolo olímpico?","Cinco","Cuatro","Seis","Siete"],
["dep","¿En qué deporte brilló Michael Jordan?","Básquet","Fútbol americano","Atletismo","Boxeo"],
["dep","¿Qué camiseta usa el líder del Tour de Francia?","Amarilla","Verde","Roja","Rosa"],
["dep","¿Qué selección de rugby hace el haka antes de jugar?","Nueva Zelanda","Australia","Sudáfrica","Irlanda"],
["dep","¿Cuántos sets hay que ganar en un partido de vóley de cinco sets?","Tres","Dos","Cuatro","Cinco"],
["cul","¿Quién pintó la Mona Lisa?","Leonardo da Vinci","Miguel Ángel","Rafael","Caravaggio"],
["cul","¿Quién escribió «Cien años de soledad»?","Gabriel García Márquez","Mario Vargas Llosa","Julio Cortázar","Pablo Neruda"],
["cul","¿De qué país es originario el sushi moderno?","Japón","China","Tailandia","Vietnam"],
["cul","¿Quién escribió «Don Quijote de la Mancha»?","Miguel de Cervantes","Lope de Vega","Francisco de Quevedo","Garcilaso de la Vega"],
["cul","¿Quién pintó «La noche estrellada»?","Vincent van Gogh","Claude Monet","Pablo Picasso","Paul Cézanne"],
["cul","¿Cuántas cuerdas tiene una guitarra clásica?","Seis","Cuatro","Cinco","Ocho"],
["cul","¿En qué ciudad está el museo del Louvre?","París","Londres","Roma","Bruselas"],
["cul","¿Quién escribió «Romeo y Julieta»?","William Shakespeare","Charles Dickens","Oscar Wilde","Molière"],
["cul","¿Qué instrumento tiene teclas blancas y negras?","Piano","Arpa","Violín","Oboe"],
["cul","¿De qué país es la pintora Frida Kahlo?","México","España","Colombia","Chile"],
["cul","¿Quién es el dios griego del mar?","Poseidón","Zeus","Hades","Apolo"],
["cul","¿Qué arquitecto diseñó la Sagrada Familia?","Antoni Gaudí","Oscar Niemeyer","Le Corbusier","Santiago Calatrava"],
["cul","¿En qué ciudades del Río de la Plata nació el tango?","Buenos Aires y Montevideo","Rosario y Asunción","Córdoba y Salto","La Plata y Porto Alegre"],
["cul","¿Quién compuso la Novena Sinfonía «Coral»?","Beethoven","Mozart","Bach","Vivaldi"],
["cul","¿Qué escritor argentino publicó «El Aleph»?","Jorge Luis Borges","Julio Cortázar","Ernesto Sabato","Adolfo Bioy Casares"]
];

export const P = Object.fromEntries(PAISES.map(p=>[p.cc,p]));
let nombres;
// Cualquier país del mundo puede jugar, aunque no entre en las preguntas de banderas
export function pais(cc){
  if(P[cc])return P[cc];
  nombres??=new Intl.DisplayNames(["es"],{type:"region"});
  return P[cc]={cc,nombre:nombres.of(cc.toUpperCase()),capital:null,cont:"",color:`hsl(${(cc.charCodeAt(0)*47+cc.charCodeAt(1)*83)%360} 65% 55%)`}}

const CLASICOS={ar:["br","uy","gb","cl"],br:["ar","uy","fr"],uy:["ar","br"],cl:["ar","pe","bo"],pe:["cl","ec"],mx:["us","ar","hn"],co:["ve","ar","ec"],es:["pt","fr","it"],pt:["es"],de:["nl","ar"],fr:["it","ar"]};
// El día y la semana (de lunes a domingo) cambian a la medianoche de Argentina
export const dia=(t=Date.now())=>Math.floor((t-108e5)/864e5);
export const semana=(t=Date.now())=>Math.floor((dia(t)+3)/7);
export function rivalDelDia(cc){
  const cerca=PAISES.filter(p=>p.cc!==cc&&p.cont===pais(cc).cont),c=CLASICOS[cc]||(cerca.length?cerca:PAISES.filter(p=>p.cc!==cc)).map(p=>p.cc);
  return c[dia()%c.length]}

// Azar con semilla: el mismo código genera siempre las mismas preguntas
export const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mezcla=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function preguntas(seed,tema){
  const TK=Object.keys(TEMAS),r=rng(seed),pool={},out=[];
  for(const k of TK.slice(2))pool[k]=mezcla(BANCO.filter(q=>q[0]===k),r);
  const fl=mezcla(PAISES,r),cap=mezcla(PAISES.filter(p=>p.capital),r);
  const distr=(p,f)=>{const o=mezcla(PAISES.filter(x=>x!==p&&f(x)),r);return[...o.filter(x=>x.cont===p.cont),...o.filter(x=>x.cont!==p.cont)].slice(0,3)};
  const orden=mezcla(TK.slice(1),r);
  for(let i=0;i<10;i++){
    const k=tema==="todo"?orden[i%6]:tema;let q;
    if(k==="ban"){const p=fl.pop();q={id:"b"+p.cc,t:"¿De qué país es esta bandera?",img:p.cc,ok:p.nombre,o:[p,...distr(p,()=>1)].map(x=>x.nombre)}}
    else if(k==="geo"&&r()<.4){const p=cap.pop();q={id:"c"+p.cc,t:`¿Cuál es la capital de ${p.nombre}?`,ok:p.capital,o:[p,...distr(p,x=>x.capital)].map(x=>x.capital)}}
    else{const b=pool[k].pop();q={id:b[1],t:b[1],ok:b[2],o:b.slice(2)}}
    q.o=mezcla(q.o,r);out.push(q)}
  return out}
