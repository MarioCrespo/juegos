
(function(){'use strict';
const T={"A":"Un volcán es una abertura de la corteza terrestre por la que sale el magma. Cuando el magma asciende, la presión aumenta y se produce una erupción. Durante la erupción, la lava fluye por la ladera y el cráter expulsa ceniza. Las erupciones más violentas lanzan cenizas a varios kilómetros de altura. Los volcanes se forman en los bordes de las placas tectónicas, donde el magma encuentra una grieta. Después de la erupción, la lava se enfría y forma roca volcánica.","R":"El alcalde presentó ayer en la ciudad el nuevo plan de transporte, que costará más de dos millones de euros. Según el gobierno, el plan mejorará la vida de los vecinos de la zona. La oposición criticó que el proyecto llegue tarde y pidió más información sobre el coste. Los vecinos esperan que las obras empiecen en la primavera y que la ciudad tenga por fin un servicio de autobuses que funcione.","N":"El nuevo influencer presentó ayer en Madrid su canal de youtubers, un proyecto que mezcla el metaverso con la blockchain. Los influencers más jóvenes, según la agencia, ganan dinero con cada publicación. En el metaverso, los youtubers podrán vender entradas para conciertos. La agencia espera que la tecnologia llegue pronto a todos los hogares, aunque no todos confían en la blockchain.","L":"En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor. Una olla de algo más vaca que carnero, salpicón las más noches, duelos y quebrantos los sábados, lantejas los viernes, algún palomino de añadidura los domingos, consumían las tres partes de su hacienda. El resto della concluían sayo de velarte, calzas de velludo para las fiestas, con sus pantuflos de lo mesmo, y los días de entresemana se honraba con su vellorí de lo más fino. Tenía en su casa una ama que pasaba de los cuarenta, y una sobrina que no llegaba a los veinte, y un mozo de campo y plaza, que así ensillaba el rocín como tomaba la podadera. Frisaba la edad de nuestro hidalgo con los cincuenta años; era de complexión recia, seco de carnes, enjuto de rostro, gran madrugador y amigo de la caza. Quieren decir que tenía el sobrenombre de Quijada, o Quesada, que en esto hay alguna diferencia en los autores que deste caso escriben; aunque, por conjeturas verosímiles, se deja entender que se llamaba Quejana. Pero esto importa poco a nuestro cuento; basta que en la narración dél no se salga un punto de la verdad.","STOP":["a","al","así","aunque","cada","como","con","cuando","de","del","donde","el","en","entre","era","es","esa","ese","eso","esta","este","esto","está","están","fue","ha","han","hay","la","las","le","les","lo","los","me","mi","mis","muy","más","no","nos","nuestra","nuestro","nuestros","o","para","pero","por","que","se","según","ser","sin","sino","sobre","son","su","sus","tan","te","todo","todos","tu","u","un","una","unas","unos","y","ya"],"LEMA":{"volcanes":"volcán","erupciones":"erupción","cenizas":"ceniza","placas":"placa"},"NEO":["influencer","influencers","youtubers","metaverso","blockchain","madrid","tecnologia"]};
/* ===== MÓDULO: Utilidades ===== */
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), fmt=n=>Number(n).toLocaleString('es-ES'), pl=(n,a,b)=>n+' '+(n===1?a:b);
const glossary={texto:'Aquí llamamos texto al fragmento de lengua que has cargado. Un corpus reúne textos seleccionados según criterios explícitos. Fuente: Sinclair 1996 (EAGLES).',carácter:'Aquí contamos puntos de código: letras, signos y espacios; un emoji puede contener varios. Fuente: W3C, What is encoding?',byte:'Unidad de almacenamiento; UTF-8 usa entre 1 y 4 octetos por punto de código. Fuente: RFC 3629.',UTF:'UTF-8 codifica cada punto de código con entre 1 y 4 bytes. Fuente: RFC 3629.',oración:'Fragmento delimitado habitualmente por signos de fin; el punto también aparece en abreviaturas y decimales.',token:'Salida de una regla o programa de segmentación. En textos antiguos también se usó para cada aparición; aquí distinguimos token y ocurrencia. Fuente: Jurafsky & Martin, cap. 2.',tipo:'Forma distinta; cada aparición es una ocurrencia. Fuente: Jurafsky & Martin, cap. 2.',frecuencia:'Número de apariciones de una forma en el texto.',funcional:'Palabra gramatical frecuente, como «de» o «la»; la lista incluida es orientativa.',hapax:'Forma que aparece una sola vez en el texto.',UTF8:'Codificación que convierte puntos de código en secuencias de bytes. Fuente: RFC 3629.'};
const gloss=(term,label)=>'<button type="button" class="term" data-gloss="'+esc(term)+'">'+(label||esc(term))+'</button>';
function explain(s){return esc(s).replace(/\b(tokens?|tipos?|bytes?|hapax|funcionales?|oraciones|oración|caracteres|carácter)\b/gi,w=>{const k=/^tokens?$/i.test(w)?'token':/^tipos?$/i.test(w)?'tipo':/^bytes?$/i.test(w)?'byte':/^funcional/i.test(w)?'funcional':/^oraci/i.test(w)?'oración':/^car[aá]cter/i.test(w)?'carácter':'hapax';return gloss(k,w)}).replace(/&lt;a href=&quot;(https:\/\/(?:www\.rfc-editor\.org\/rfc\/rfc3629|universaldependencies\.org\/es\/index\.html))&quot;&gt;([^<]+?)&lt;\/a&gt;/g,'<a href="$1">$2</a>')}
/* ===== MÓDULO: Bus de eventos ===== */
const Bus={ev:{},on(n,f){(this.ev[n]||(this.ev[n]=[])).push(f)},emit(n,d){(this.ev[n]||[]).forEach(f=>f(d))}};
/* ===== MÓDULO: Corpus ===== */
const Corpus={docs:[],active(){return this.docs[0]||null},set(name,text,origen){this.docs=[{id:'alumno',nombre:name||'Tu texto',texto:String(text).normalize('NFC'),origen:origen||'alumno'}];Processor.process(this.docs[0]);Bus.emit('corpusCambiado',this.docs[0])}};
/* ===== MÓDULO: Procesador ===== */
const ABBR=new Set(['sr','sra','dr','dra','etc','pág','av']);
function tokSpans(text,rule){let out=[],r;if(rule===0){const re=/\S+/g;while((r=re.exec(text)))out.push([r.index,r.index+r[0].length]);return out}if(rule===1){const re=/[\p{L}\p{N}]+/gu;while((r=re.exec(text)))out.push([r.index,r.index+r[0].length]);return out}const re=/\d+(?:[.,]\d+)?|[\p{L}]+|[^\s\p{L}\p{N}]/gu;while((r=re.exec(text))){let a=r.index,b=a+r[0].length,w=r[0].toLowerCase();if(ABBR.has(w)&&text[b]==='.'){out.push([a,b+1]);re.lastIndex=b+1;continue}let parts=({__proto__:null,del:['de','l'],al:['a','l'],dámelo:['Dá','me','lo'],damelo:['Da','me','lo']})[w];if(parts){let p=a;parts.forEach(x=>{out.push([p,p+x.length]);p+=x.length})}else out.push([a,b])}return out}
function sentSpans(text,withAbbr){let out=[],a=0,r;while(a<text.length&&/\s/.test(text[a]))a++;const re=/[.?!]+/g;while((r=re.exec(text))){const e=r.index+r[0].length;if(e<text.length&&!/\s/.test(text[e]))continue;const prior=(text.slice(Math.max(0,r.index-8),r.index).match(/[\p{L}]+$/u)||[''])[0].toLowerCase();if(withAbbr&&ABBR.has(prior)&&r[0]==='.')continue;out.push([a,e]);a=e;while(a<text.length&&/\s/.test(text[a]))a++}if(a<text.length)out.push([a,text.length]);return out}
const Processor={process(d){const text=d.texto;d.chars=[...text].length;d.bytesUTF8=new TextEncoder().encode(text).length;d.oraciones={sinAbreviaturas:sentSpans(text,false),conAbreviaturas:sentSpans(text,true)};d.tokens=[0,1,2].map(r=>tokSpans(text,r));d.tipos=d.tokens.map(spans=>{const m=Object.create(null);spans.forEach(([a,b])=>{const k=text.slice(a,b).toLocaleLowerCase('es');m[k]=(m[k]||0)+1});return m});d.funcionales=T.STOP;const vals=Object.values(d.tipos[2]);d.hapax=vals.filter(n=>n===1).length;d.TTR=vals.length?Object.keys(d.tipos[2]).length/d.tokens[2].length:0;return d}};
/* ===== MÓDULO: Registro de módulos ===== */
const Modulos={items:[],registrar(m){this.items.push(m)},get(id){return this.items.find(x=>x.id===id)}};
function step(ves,idea,conTuTexto,hazEsto,fuentes,desvios){return{ves,idea,conTuTexto,hazEsto,fuentes:fuentes||[],desvios:desvios||[]}}
Modulos.registrar({id:'texto',titulo:'¿Qué es un texto?',gancho:'¿Qué hay debajo de una página?',requiere:[],fuentes:['W3C','RFC 3629','Sinclair 1996'],desvios:['UTF-8 y tildes'],preguntasTipicas:['¿Qué es un texto?','¿Qué es un byte?'],pasos:[step('Problema','Tu texto parece una página; el ordenador puede medirlo como caracteres y bytes.',d=>'<button data-highlight="texto">'+pl(d.chars,'carácter','caracteres')+' · '+pl(d.bytesUTF8,'byte UTF-8','bytes UTF-8')+'</button> en tu texto.','Mira tu texto y apuesta: ¿cuántos caracteres tiene?'),step('Tu apuesta','Al quitar el formato queda una secuencia de letras, espacios y signos.',d=>'Tu texto: '+d.chars+' caracteres. «a» ocupa 1 byte; «á» y «ñ» ocupan 2. Fuente: <a href="https://www.rfc-editor.org/rfc/rfc3629">RFC 3629</a>.','Escribe tu predicción antes de mirar el escenario.'),step('Experimento','La codificación transforma caracteres en bytes; una lectura con otra tabla rompe algunos signos. El punto también confunde los límites de oración.',d=>'<button data-highlight="texto">'+d.chars+' caracteres</button> · <button data-highlight="utf">'+d.bytesUTF8+' bytes UTF-8</button> · <button data-highlight="oraciones">'+d.oraciones.sinAbreviaturas.length+' / '+d.oraciones.conAbreviaturas.length+' oraciones</button>. «á» mal leído puede verse «Ã¡».','Observa las fichas y compara el conteo con/sin abreviaturas. Fuente UTF-8: <a href="https://www.rfc-editor.org/rfc/rfc3629">RFC 3629</a>.'),step('Lo que has aprendido','Un texto visible tiene una representación material que podemos contar; la codificación importa.',d=>'<button data-highlight="texto">'+d.chars+' caracteres y '+d.bytesUTF8+' bytes</button>. Fuente: <a href="https://www.w3.org/International/questions/qa-what-is-encoding">W3C</a>.','Escribe en tu Cuaderno qué te sorprendió.') ]});
Modulos.registrar({id:'cortar',titulo:'Cortar el texto',gancho:'¿Cuántas palabras tiene tu texto?',requiere:['texto'],fuentes:['Jurafsky & Martin, cap. 2','Universal Dependencies'],desvios:['Otras lenguas','Contracciones y clíticos'],preguntasTipicas:['¿Cuántos tokens hay?','¿Qué es un token?'],pasos:[step('Problema','¿Cuántas palabras cuenta un programa cuando ve signos y formas pegadas?',d=>'<button data-highlight="tokens">'+d.tokens[0].length+' bloques por espacios</button>.','Predice el número.','Jurafsky & Martin, cap. 2'),step('Tu apuesta','Elige la regla que crees que representa mejor «palabra».','Tres reglas disponibles: espacios, letras y números, o segmentación gramatical.','Escribe tu apuesta antes de ver la comparación.'),step('Experimento','Distintas reglas producen distintos límites. El punto en «Sr.» o «3.5» complica el corte.',d=>'<button data-highlight="regla0">'+d.tokens[0].length+' por espacios</button> · <button data-highlight="regla1">'+d.tokens[1].length+' solo letras/números</button> · <button data-highlight="regla2">'+d.tokens[2].length+' con signos aparte y clíticos</button>.','Cambia la regla y compara; del → de + l y dámelo → Dá + me + lo. Fuente: <a href="https://universaldependencies.org/es/index.html">UD español</a>.','Universal Dependencies'),step('Lo que has aprendido','Token depende de una regla de segmentación; no equivale siempre a palabra.',d=>'<button data-highlight="tokens">'+d.tokens[2].length+' tokens</button> según las reglas usadas aquí.','Resume la diferencia en una frase.') ]});
Modulos.registrar({id:'contar',titulo:'Contar: tokens y tipos',gancho:'Si «de» aparece 40 veces, ¿cuenta una o 40?',requiere:['cortar'],fuentes:['Jurafsky & Martin, cap. 2'],desvios:['Mayúsculas y normalización'],preguntasTipicas:['¿Qué es un tipo?','¿Cuántas veces aparece una forma?'],pasos:[step('Problema','Contar apariciones no es lo mismo que contar formas distintas.',d=>'<button data-highlight="tokens">'+d.tokens[2].length+' tokens</button> en la regla gramatical.','Apuesta: ¿cuántas formas diferentes?'),step('Tu apuesta','Predice cuántas formas distintas contiene el texto.',d=>'Hay '+d.tokens[2].length+' tokens; ¿cuántos tipos habrá?', 'Escribe un número.'),step('Experimento','Agrupamos las formas iguales ignorando mayúsculas.',d=>'<button data-highlight="tipos">'+d.tokens[2].length+' tokens</button> y <button data-highlight="tipos">'+Object.keys(d.tipos[2]).length+' tipos</button>. Fuente: <a href="https://web.stanford.edu/~jurafsky/slp3/2.pdf">Jurafsky & Martin, cap. 2</a>.','Pulsa un tipo para resaltar sus apariciones.'),step('Lo que has aprendido','Una forma repetida suma varios tokens y un solo tipo.',d=>'<button data-highlight="tipos">'+Object.keys(d.tipos[2]).length+' tipos</button> de '+d.tokens[2].length+' tokens.', 'Añade tu hallazgo al Cuaderno.') ]});
Modulos.registrar({id:'ranking',titulo:'El ranking',gancho:'¿Qué palabra aparece más?',requiere:['contar'],fuentes:['Jurafsky & Martin, cap. 2'],desvios:['Cuando una funcional importa'],preguntasTipicas:['¿Cuál es la más frecuente?'],pasos:[step('Problema','Las formas frecuentes suelen incluir palabras gramaticales; el ranking no revela por sí solo el tema.',d=>top(d.tipos[2],5).map(([w,n])=>'<button data-word="'+esc(w)+'">'+esc(w)+' · '+n+'</button>').join(' '),'Adivina cuál ocupa el primer puesto.'),step('Tu apuesta','Predice la forma más repetida antes de inspeccionar la lista.','Las cifras del ranking salen de tu texto.','Escribe tu apuesta.'),step('Experimento','Comparamos la forma más frecuente y las formas de una sola aparición.',d=>{const x=top(d.tipos[2],5),h=Object.values(d.tipos[2]).filter(n=>n===1).length;return x.map(([w,n])=>'<button data-word="'+esc(w)+'">'+esc(w)+' × '+n+'</button>').join(' ')+'<p>'+h+' hapax en este texto.</p>'},'Pulsa una forma para ver dónde aparece.'),step('Lo que has aprendido','El ranking describe frecuencias; interpretar el tema requiere contexto.',d=>'Hapax: '+Object.values(d.tipos[2]).filter(n=>n===1).length+'.','Guarda una conclusión.') ]});
Modulos.registrar({id:'relativo',titulo:'Absoluto y relativo',gancho:'¿Qué texto usa más «que»?',requiere:['ranking'],fuentes:['Jurafsky & Martin, cap. 2'],desvios:[],preguntasTipicas:['¿Qué significa por mil?'],pasos:[step('Problema','Una cantidad absoluta depende del tamaño del texto.',d=>'Tu texto tiene '+d.tokens[2].length+' tokens; el recuento bruto no indica proporción.','Predice qué comparación sería justa.'),step('Tu apuesta','Una frecuencia por mil permite comparar proporciones.',d=>'En este texto hay '+d.tokens[2].length+' tokens de referencia.','Anota tu predicción.'),step('Experimento','Compara la frecuencia de una forma con el total de tokens.',d=>{const n=d.tipos[2]['que']||0,N=d.tokens[2].length;return '<button data-highlight="relativo">«que»: '+n+' de '+N+' = '+(N?(1000*n/N).toLocaleString('es-ES',{maximumFractionDigits:2}):0)+' por mil</button>'},'La tasa es recuento / total × 1.000.'),step('Lo que has aprendido','La frecuencia relativa pone los recuentos en una escala común.',d=>'«que»: '+(d.tipos[2]['que']||0)+' apariciones.','Escribe qué aporta el denominador.') ]});
['lemas','contexto','comparar','representatividad','riqueza','hallazgo','concordancias','referencias'].forEach((id,i)=>Modulos.registrar({id,titulo:['Formas y lemas','En contexto','¿Con qué comparo?','¿Cuántos textos bastan?','Riqueza léxica','Mi hallazgo','Concordancias','Referencias'][i],gancho:['¿Son la misma palabra?','¿Qué rodea a una forma?','¿Qué destaca?','¿Es suficiente la muestra?','¿Cuántas formas diferentes?','¿Cómo sostener un hallazgo?','¿Dónde aparece?','¿Qué fuente usar?'][i],requiere:['relativo'],pasos:[],desvios:[],fuentes:[],preguntasTipicas:[],proximamente:true}));
function top(m,n){return Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')).slice(0,n)}
Modulos.get('texto').pasos[1].conTuTexto=d=>'Tu texto: <button data-highlight="texto">'+d.chars+' caracteres</button>. «a» ocupa 1 byte; «á» y «ñ» ocupan 2. Fuente: <a href="https://www.rfc-editor.org/rfc/rfc3629">RFC 3629</a>.';
Modulos.get('contar').pasos[1].conTuTexto=d=>'Hay <button data-highlight="tokens">'+d.tokens[2].length+' tokens</button>.';
Modulos.get('contar').pasos[2].conTuTexto=d=>'<button data-highlight="tokens">'+d.tokens[2].length+' tokens</button> y <button data-highlight="tipos">'+Object.keys(d.tipos[2]).length+' tipos</button>. Fuente: <a href="https://web.stanford.edu/~jurafsky/slp3/2.pdf">Jurafsky & Martin, cap. 2</a>.';
Modulos.get('contar').pasos[3].conTuTexto=d=>'<button data-highlight="tipos">'+Object.keys(d.tipos[2]).length+' tipos</button> de <button data-highlight="tokens">'+d.tokens[2].length+' tokens</button>.';
Modulos.get('ranking').pasos[2].conTuTexto=d=>top(d.tipos[2],5).map(([w,n])=>'<button data-word="'+esc(w)+'">'+esc(w)+' × '+n+'</button>').join(' ')+'<p><button data-highlight="hapax">'+d.hapax+' hapax</button> en este texto.</p>';
Modulos.get('ranking').pasos[3].conTuTexto=d=>'<button data-highlight="hapax">'+d.hapax+' hapax</button>.';
Modulos.get('relativo').pasos[1].conTuTexto=d=>'En este texto hay <button data-highlight="tokens">'+d.tokens[2].length+' tokens</button>.';
Modulos.get('relativo').pasos[3].conTuTexto=d=>'<button data-highlight="relativo">«que»: '+(d.tipos[2].que||0)+' apariciones</button>.';
/* ===== MÓDULO: Estado y progreso ===== */
function load(key,fallback){try{const value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value)}catch(e){return fallback}}
function store(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){return false}}
let state={mod:'texto',paso:0,rule:0,modo:'plano',highlight:null,apuesta:'',cuaderno:load('taller-cuaderno',[]),movement:load('taller-reducir',window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches),girar:false,betChecked:false};let progress={};
let unanswered=load('taller-preguntas',[]);
/* ===== MÓDULO: Escenario 3D + plano ===== */
const Escenario={
 renderer:null,scene:null,camera:null,objects:[],previous:[],frame:0,drag:null,
 kind(){return state.mod==='texto'?(state.paso===0?'pagina':state.paso===1?'fila':'oraciones'):state.mod==='cortar'?(state.paso===0?'oraciones':'fichas'):'torres'},
 items(d){const kind=this.kind(),items=[];
   if(kind==='pagina'||kind==='fila'){const chars=[...d.texto].slice(0,kind==='pagina'?48:96);let offset=0;chars.forEach((c,i)=>{const col=kind==='pagina'?8:12,row=Math.floor(i/col),x=(i%col-(col-1)/2)*(kind==='pagina'?1.25:.9),y=(kind==='pagina'?2.8:1.8)-row*(kind==='pagina'?1.15:.75);items.push({label:c===' '?'\u00b7':c==='\n'?'\u21b5':c,x,y,z:.25,color:c===' '?0x52c7cc:/[\p{Script=Greek}\p{Script=Han}\p{Extended_Pictographic}]/u.test(c)?0xb39cff:/[^\p{L}\p{N}\s]/u.test(c)?0xff7a66:0xf2b441,span:[offset,offset+c.length],width:kind==='pagina'?1.05:.75});offset+=c.length})}
   else if(kind==='oraciones'){d.oraciones.conAbreviaturas.slice(0,10).forEach(([a,b],i)=>items.push({label:[...d.texto.slice(a,b).trim()].slice(0,12).join(''),x:0,y:3-i*.72,z:.25,color:0x52c7cc,span:[a,b],width:Math.max(2.4,Math.min(8,(b-a)*.12))}))}
   else if(kind==='fichas'){d.tokens[state.rule].slice(0,24).forEach(([a,b],i)=>{const w=d.texto.slice(a,b),col=4;items.push({label:[...w].slice(0,12).join(''),x:(i%col-1.5)*2.65,y:2.4-Math.floor(i/col)*1.05,z:.25,color:/[\p{Script=Greek}\p{Script=Han}\p{Extended_Pictographic}]/u.test(w)?0xb39cff:/^[^\p{L}\p{N}]+$/u.test(w)?0xff7a66:0xf2b441,span:[a,b],width:2.35})})}
   else{top(d.tipos[2],10).forEach(([w,n],i)=>{const shown=Math.min(n,10);for(let j=0;j<shown;j++)items.push({label:j===shown-1?w:'',x:(i-4.5)*1.45,y:-3+j*.58,z:.25,color:/^[^\p{L}\p{N}]+$/u.test(w)?0xff7a66:0xf2b441,word:w,width:1.25})})}
   return items},
 init(){if(this.renderer)return;const T3=window.THREE;if(!T3)throw new Error('Three.js no está disponible');this.renderer=new T3.WebGLRenderer({antialias:true,alpha:true});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));this.scene=new T3.Scene();this.camera=new T3.OrthographicCamera(-9,9,5.5,-5.5,.1,100);this.camera.position.set(0,0,25);this.camera.lookAt(0,0,0);this.scene.add(new T3.AmbientLight(0xffffff,.8));const light=new T3.DirectionalLight(0xffffff,.7);light.position.set(5,8,15);this.scene.add(light);
   const canvas=this.renderer.domElement;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Maqueta del texto. Usa Vista plana para explorar las piezas con teclado.');canvas.style.touchAction=state.girar?'none':'pan-y';canvas.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY,moved:false};if(state.girar)canvas.setPointerCapture(e.pointerId)});
   canvas.addEventListener('pointermove',e=>{if(!this.drag||!state.girar)return;const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;if(Math.abs(dx)+Math.abs(dy)>2)this.drag.moved=true;this.camera.position.x=Math.max(-18,Math.min(18,this.camera.position.x+dx*.08));this.camera.position.y=Math.max(-12,Math.min(12,this.camera.position.y-dy*.08));this.camera.lookAt(0,0,0);this.drag.x=e.clientX;this.drag.y=e.clientY;this.draw()});
   canvas.addEventListener('pointerup',e=>{if(!this.drag||this.drag.moved){this.drag=null;return}const rect=canvas.getBoundingClientRect(),mouse=new T3.Vector2((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1),ray=new T3.Raycaster();ray.setFromCamera(mouse,this.camera);const hit=ray.intersectObjects(this.objects)[0];if(hit){const data=hit.object.userData;if(data.word)this.select(data.word);else if(data.span)selectSpans([data.span],'Ficha seleccionada')}this.drag=null})},
 draw(){if(this.renderer)this.renderer.render(this.scene,this.camera)},
 clear(){if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;this.objects.forEach(o=>{this.scene.remove(o);o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})});this.objects=[]},
 render3d(items){this.init();const T3=window.THREE,body=$('sceneBody');this.clear();body.innerHTML='';body.appendChild(this.renderer.domElement);const width=Math.max(200,body.clientWidth||600),height=Math.max(240,body.clientHeight||350);this.renderer.setSize(width,height,false);const aspect=width/height;const bounds=items.reduce((b,x)=>({minX:Math.min(b.minX,x.x-(x.width||.65)/2),maxX:Math.max(b.maxX,x.x+(x.width||.65)/2),minY:Math.min(b.minY,x.y-.5),maxY:Math.max(b.maxY,x.y+.5)}),{minX:0,maxX:0,minY:0,maxY:0}),fitH=Math.max(2.4,(bounds.maxY-bounds.minY)*.62),fitW=Math.max(2.4,(bounds.maxX-bounds.minX)*.62),halfHeight=Math.max(fitH,fitW/aspect);this.camera.left=-halfHeight*aspect;this.camera.right=halfHeight*aspect;this.camera.top=halfHeight;this.camera.bottom=-halfHeight;this.camera.position.set((bounds.minX+bounds.maxX)/2,(bounds.minY+bounds.maxY)/2,25);this.camera.lookAt((bounds.minX+bounds.maxX)/2,(bounds.minY+bounds.maxY)/2,0);this.camera.updateProjectionMatrix();
   if(this.kind()==='pagina'){const page=new T3.Mesh(new T3.BoxGeometry(12,7,.16),new T3.MeshLambertMaterial({color:0xf5ebd6}));page.position.z=-.15;this.scene.add(page);this.objects.push(page)}
   items.forEach((item,i)=>{const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,256,128);ctx.fillStyle='#192330';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 46px sans-serif';ctx.fillText([...item.label].slice(0,14).join(''),128,64,240);const texture=new T3.CanvasTexture(c),side=new T3.MeshLambertMaterial({color:item.color}),front=new T3.MeshLambertMaterial({color:item.color,map:texture});const mesh=new T3.Mesh(new T3.BoxGeometry(item.width||.65,.53,.28),[side,side,side,side,front,side]);mesh.position.set(item.x,item.y,item.z);mesh.userData=item;this.scene.add(mesh);this.objects.push(mesh);const from=this.previous[i];if(from&&!state.movement)mesh.position.set(from.x,from.y,from.z)});
   const targets=items.map(x=>({x:x.x,y:x.y,z:x.z})),meshes=this.objects.slice(this.objects.length-items.length),starts=meshes.map(o=>({x:o.position.x,y:o.position.y,z:o.position.z}));this.previous=targets;
   if(!state.movement&&starts.some((s,i)=>s.x!==targets[i].x||s.y!==targets[i].y)){let begin=null;const animate=t=>{if(begin===null)begin=t;const k=Math.min(1,(t-begin)/600),v=1-(1-k)*(1-k);meshes.forEach((o,i)=>o.position.set(starts[i].x+(targets[i].x-starts[i].x)*v,starts[i].y+(targets[i].y-starts[i].y)*v,starts[i].z+(targets[i].z-starts[i].z)*v));this.draw();if(k<1)this.frame=requestAnimationFrame(animate);else this.frame=0};this.frame=requestAnimationFrame(animate)}else this.draw()},
 render(){const d=Corpus.active(),body=$('sceneBody');if(!d)return;if(state.paso===1&&!state.betChecked){if(this.renderer)this.clear();body.textContent='Haz tu apuesta para descubrir la vista.';return}const kind=this.kind(),items=this.items(d);$('sceneCaption').innerHTML='<span class="legend"><i class="amber"></i> Palabra · <i class="coral"></i> Signo · <i class="sea"></i> Espacio · <i class="violet"></i> Especial</span><br>'+ (kind==='torres'?'Torres recortadas a 10 fichas por forma: por encima de ese límite no muestran proporciones. Consulta los recuentos completos en los datos o la vista plana.': 'Vista parcial: hasta '+(kind==='oraciones'?10:kind==='fichas'?24:kind==='pagina'?48:96)+' piezas; las cuentas usan todo el texto.');
 if(state.modo==='3d'){try{this.render3d(items);return}catch(e){state.modo='plano';if(this.renderer){this.renderer.dispose();this.renderer=null}Guia.announce('No se pudo abrir la vista 3D. Puedes seguir con la vista plana.')}}else if(this.renderer)this.clear();
 if(kind==='pagina'||kind==='fila'){body.innerHTML='<div class="tiles">'+items.map(x=>'<button class="tile" data-span="'+x.span.join(',')+'">'+esc(x.label)+'</button>').join('')+'</div>'}
 else if(kind==='oraciones'){body.innerHTML=d.oraciones.conAbreviaturas.slice(0,10).map(([a,b],i)=>'<button class="sentence" data-span="'+a+','+b+'">'+(i+1)+'. '+esc(d.texto.slice(a,b))+'</button>').join('')}
 else if(kind==='fichas'){body.innerHTML='<div class="tiles">'+items.map(x=>'<button class="tile '+(x.color===0xff7a66?'sign':'')+'" data-span="'+x.span.join(',')+'">'+esc(x.label)+'</button>').join('')+'</div>'}
 else{const arr=top(d.tipos[2],20),max=Math.max(1,...arr.map(x=>x[1]));body.innerHTML=arr.map(([w,n])=>'<button data-word="'+esc(w)+'">'+esc(w)+' × '+n+'<span class="bar" style="display:block;width:'+Math.max(3,100*n/max)+'%"></span></button>').join(' ')}
 if(!items.length)body.textContent='El texto está vacío: no hay piezas que mostrar.'},
 select(w){selectSpans(wordSpans(w),'Forma seleccionada: '+w)}};
/* ===== MÓDULO: Guía ===== */
function wordSpans(word){const d=Corpus.active(),key=word.toLocaleLowerCase('es');return d.tokens[2].filter(([a,b])=>d.texto.slice(a,b).toLocaleLowerCase('es')===key)}
function selectSpans(spans,message){state.highlight=spans;Guia.renderText();Guia.announce(message+' · '+spans.length+' fragmentos resaltados en Tu texto.')}
function highlightCount(key){const d=Corpus.active();let spans;if(key==='texto'||key==='utf')spans=d.texto.length?[[0,d.texto.length]]:[];else if(key==='oraciones')spans=d.oraciones.conAbreviaturas;else if(key==='relativo')spans=wordSpans('que');else if(key==='hapax')spans=d.tokens[2].filter(([a,b])=>d.tipos[2][d.texto.slice(a,b).toLocaleLowerCase('es')]===1);else if(key==='tipos'){const seen=new Set();spans=d.tokens[2].filter(([a,b])=>{const w=d.texto.slice(a,b).toLocaleLowerCase('es');if(seen.has(w))return false;seen.add(w);return true})}else if(/^regla[012]$/.test(key))spans=d.tokens[+key.slice(-1)];else spans=d.tokens[key==='tokens'&&state.mod==='cortar'&&state.paso===0?0:2];selectSpans(spans,key==='tipos'?'Primera aparición de cada forma distinta':'Selección de la cifra')}
function betQuestion(){return {texto:'¿Cuántos caracteres tiene tu texto?',cortar:'¿Cuántos bloques obtendrás al cortar por espacios?',contar:'¿Cuántas formas distintas hay con la regla gramatical?',ranking:'¿Qué forma aparece más con la regla gramatical?',relativo:'¿Cuántas veces aparece «que» con la regla gramatical?'}[state.mod]}
function checkBet(){const d=Corpus.active(),raw=state.apuesta.trim();if(!raw){Guia.announce('Escribe primero tu apuesta.');return}const numeric=state.mod!=='ranking';if(numeric&&!/^\d+$/.test(raw)){Guia.announce('Escribe un número entero igual o mayor que cero.');return}let actual,correct;if(state.mod==='texto')actual=d.chars;else if(state.mod==='cortar')actual=d.tokens[0].length;else if(state.mod==='contar')actual=Object.keys(d.tipos[2]).length;else if(state.mod==='relativo')actual=d.tipos[2].que||0;else{const ranked=top(d.tipos[2],Object.keys(d.tipos[2]).length);actual=ranked.length?ranked.filter(x=>x[1]===ranked[0][1]).map(x=>x[0]).join(', '):'ninguna (texto vacío)';correct=ranked.length>0&&ranked.some(x=>x[1]===ranked[0][1]&&x[0]===raw.toLocaleLowerCase('es'))}if(numeric)correct=Number(raw)===actual;state.betChecked=true;const feedback=(correct?'¡Acertaste! ':'No coincide. ')+'Tu apuesta: '+raw+'. Resultado: '+actual+'.';Cuaderno.add('Apuesta — '+betQuestion()+' '+feedback);render();Guia.announce(feedback)}
const Guia={renderText(){const d=Corpus.active();if(!d)return;const spans=(state.highlight||[]).slice().sort((a,b)=>a[0]-b[0]);let pos=0,html='';spans.forEach(([a,b])=>{a=Math.max(pos,a);b=Math.min(d.texto.length,b);if(b<=a)return;html+=esc(d.texto.slice(pos,a))+'<mark>'+esc(d.texto.slice(a,b))+'</mark>';pos=b});$('textView').innerHTML=html+esc(d.texto.slice(pos))},render(){const d=Corpus.active(),m=Modulos.get(state.mod),p=m.pasos[state.paso],bet=state.paso===1,hidden=bet&&!state.betChecked;const n=d.tokens[2].length,v=Object.keys(d.tipos[2]).length,top1=top(d.tipos[2],1)[0],sample=d.texto.slice(0,90).replace(/\s+/g,' ');$('stepCount').textContent='Módulo '+(Modulos.items.indexOf(m)+1)+' de 5 · '+m.titulo+' · Paso '+(state.paso+1)+' de 4 · '+Array.from({length:4},(_,i)=>i<=state.paso?'●':'○').join('');$('hook').textContent=m.gancho;const calc=typeof p.conTuTexto==='function'?p.conTuTexto(d):p.conTuTexto;let teaching;
if(state.mod==='texto'){const accented=[...d.texto].filter(c=>/[áéíóúüñÁÉÍÓÚÜÑ]/.test(c)).length,extra=d.bytesUTF8-d.chars;teaching='La página que ves está formada por caracteres: letras, espacios y signos. En tu texto hay '+fmt(d.chars)+' caracteres, y todos cuentan, también los espacios y la puntuación. En UTF-8 ocupa '+fmt(d.bytesUTF8)+' bytes; la diferencia es '+fmt(extra)+', porque algunos caracteres necesitan más de un byte. Por ejemplo, la a sin tilde ocupa 1 byte y á o ñ ocupan 2. '+(accented?'En tu texto encontramos '+fmt(accented)+' letras con tilde o ñ.':'En este texto no hay letras con tilde ni ñ, así que los bytes extra pueden venir de otros caracteres.')}
else if(state.mod==='cortar'){const a=d.tokens[0].length,b=d.tokens[1].length,c=d.tokens[2].length;teaching='No hay un único contador de palabras: depende de dónde pongamos los cortes. Si separamos por espacios, tu texto da '+a+' fragmentos; si dejamos solo letras y números, da '+b+'. La regla gramatical usada aquí da '+c+' tokens y separa los signos. Por ejemplo, «Dámelo, que no es del Quijote.» da 6 fragmentos por espacios, 6 con letras y números y 11 con esta regla gramatical. «Del» puede contarse como una forma escrita o como de + el, y «dámelo» como verbo + dos pronombres. Estas reglas sirven para comparar decisiones, no para afirmar que exista una única respuesta correcta.'}
else if(state.mod==='contar'){teaching='Un token es cada pieza que aparece al cortar el texto; un tipo es una forma distinta. En tu texto hay '+n+' tokens y '+v+' tipos si agrupamos mayúsculas y minúsculas. Por ejemplo, si «de» aparece varias veces, cada aparición suma un token, pero «de» cuenta como un solo tipo. La cuenta cambia si usamos otra regla de corte o decidimos distinguir mayúsculas.'}
else{const count=top1?top1[1]:0;teaching='El paso mira tu propio texto: ?'+sample+'?. '+(state.mod==='ranking'?'La lista ordena formas por cu?ntas veces aparecen. ':'La tasa por mil divide las apariciones de una forma por el total de tokens y multiplica por 1.000. ')+'Tu regla gramatical cuenta '+n+' tokens y '+v+' formas distintas. '+(top1?'La forma m?s frecuente es ?'+top1[0]+'?, con '+count+' apariciones. ':'El texto a?n no contiene formas que podamos contar. ')+'Cada cifra se calcula sobre el texto completo, aunque el escenario muestre una selecci?n de piezas.'}
const sourceHtml=(Array.isArray(p.fuentes)?p.fuentes:[p.fuentes]).filter(Boolean).map(x=>{const urls={'RFC 3629':'https://www.rfc-editor.org/rfc/rfc3629','Universal Dependencies':'https://universaldependencies.org/es/index.html','UD español':'https://universaldependencies.org/es/index.html','Jurafsky & Martin, cap. 2':'https://web.stanford.edu/~jurafsky/slp3/2.pdf','W3C':'https://www.w3.org/International/questions/qa-what-is-encoding'};return urls[x]?'<a href="'+urls[x]+'" target="_blank" rel="noreferrer">'+esc(x)+'</a>':esc(x)}).join(' · ');
const detours=(m.desvios||[]).map((x,i)=>'<button data-detour="'+i+'">↪ '+esc(x)+'</button>').join(' ');const detourText=(m.desvios||[]).map((x,i)=>'<section id="detour'+i+'" class="detour hidden"><h3>'+esc(x)+'</h3><p>'+ (x.toLowerCase().includes('utf')?'UTF-8 representa cada carácter con bytes. La a básica ocupa uno; á y ñ ocupan dos. Si se interpreta un archivo con otra codificación, las letras pueden aparecer alteradas, como «é» convertida en «Ã©». Fuente: RFC 3629 y W3C.':x.toLowerCase().includes('contrac')||x.toLowerCase().includes('clít')?'Una contracción escrita puede corresponder a más de una pieza para el análisis. Universal Dependencies trata al como a + el y del como de + el; también separa clíticos de formas como dámelo. Es una convención de anotación que permite describir las piezas con más detalle. Fuente: Universal Dependencies.':'Este desvío amplía la pregunta del paso y vuelve al mismo punto para que puedas continuar la ruta. La cifra se calcula siempre sobre tu texto y con la regla indicada en la lupa.')+'</p><button data-back-detour>Volver donde estabas</button></section>').join('');
$('guide').innerHTML='<div class="muted">'+esc(m.titulo)+' · '+p.ves+'</div><h2>'+esc(p.ves)+'</h2><h3>Lo que ves</h3><p>'+explain(p.idea)+'</p><h3>La idea</h3><p>'+explain(teaching)+'</p><h3>Con tu texto</h3><div class="callout">'+calc+'</div>'+(hidden?'<p class="muted">La apuesta es una predicción. Los datos de tu texto ya están disponibles en la lupa.</p>':'')+'<h3>Palabras nuevas</h3><p>'+gloss('carácter')+' · '+gloss('byte')+' · '+gloss('token')+' · '+gloss('tipo')+'</p><h3>Haz esto</h3><p>'+explain(bet?'Primero predice el resultado usando el campo de apuesta. Después podrás comparar tu predicción con el cálculo que ya ves en la lupa.':p.hazEsto)+'</p>'+(sourceHtml?'<h3>Fuente</h3><p class="source">'+sourceHtml+'</p>':'')+(detours?'<h3>Desvíos</h3><p>'+detours+'</p>'+detourText:'')+(bet?'<div class="prediction"><label for="bet">Tu apuesta</label><input id="bet" value="'+esc(state.apuesta)+'" '+(state.mod==='ranking'?'placeholder="Escribe una forma"':'inputmode="numeric" placeholder="Escribe un número"')+'><button id="checkBet">Comprobar apuesta</button></div>':state.paso===3?'<div class="prediction"><label for="bet">¿Qué has aprendido?</label><input id="bet" value="'+esc(state.apuesta)+'" placeholder="Escribe una frase"><button id="saveNote">Guardar en Cuaderno</button></div>':'')+'<details><summary>Preguntas sugeridas</summary><p>'+m.preguntasTipicas.map(q=>'<button data-question="'+esc(q)+'">'+esc(q)+'</button>').join(' ')+'</p></details><div class="gloss">Toca los términos subrayados para leer su explicación.</div>';this.renderText();Lupa.render();Escenario.render();$('back').disabled=state.mod==='texto'&&state.paso===0;$('next').textContent=state.paso===m.pasos.length-1?(m.id==='relativo'?'Terminar':'Seguir ➜'):'Siguiente ➜';$('turn').innerHTML=state.mod==='cortar'&&state.paso===2?'<label>Regla: <select id="rule"><option value="0">Espacios</option><option value="1">Letras y números</option><option value="2">Gramatical</option></select></label>':'';if($('rule'))$('rule').value=state.rule;$('reduce').textContent='Reducir movimiento: '+(state.movement?'sí':'no');$('reduce').setAttribute('aria-pressed',String(state.movement));$('orbit').setAttribute('aria-pressed',String(state.girar));$('orbit').textContent='Girar libre: '+(state.girar?'sí':'no')},announce(text){$('lens').insertAdjacentHTML('afterbegin','<div class="answer" aria-live="polite">'+esc(text)+'</div>')}};
/* ===== MÓDULO: Lupa ===== */
const Lupa={render(){const d=Corpus.active();let html='';if(state.mod==='texto'){html='<p>'+gloss('carácter')+': <button data-highlight="texto">'+d.chars+'</button></p><p>'+gloss('byte')+': <button data-highlight="utf">'+d.bytesUTF8+' en UTF-8</button></p><p><button data-highlight="oraciones">'+d.oraciones.sinAbreviaturas.length+' / '+d.oraciones.conAbreviaturas.length+' oraciones</button> sin / con abreviaturas conocidas.</p>'}else if(state.mod==='cortar'){html='<p>'+gloss('token')+' con regla seleccionada: <button data-highlight="regla'+state.rule+'">'+d.tokens[state.rule].length+'</button></p><p>Espacios <button data-highlight="regla0">'+d.tokens[0].length+'</button> · letras/números <button data-highlight="regla1">'+d.tokens[1].length+'</button> · gramatical <button data-highlight="regla2">'+d.tokens[2].length+'</button></p><p class="source">Contracciones y formas pegadas al verbo: <a href="https://universaldependencies.org/es/index.html">Universal Dependencies, español</a>.</p>'}else{const n=d.tokens[2].length,v=Object.keys(d.tipos[2]).length,top1=top(d.tipos[2],1)[0];html='<p>'+gloss('token')+': <button data-highlight="tokens">'+n+'</button> · '+gloss('tipo')+': <button data-highlight="tipos">'+v+'</button></p>'+(top1?'<p>La forma más frecuente: <button data-word="'+esc(top1[0])+'">'+esc(top1[0])+' × '+top1[1]+'</button></p>':'<p>No hay formas en el texto.</p>')+'<p>'+gloss('hapax')+': <button data-highlight="hapax">'+d.hapax+'</button></p>'} $('lens').innerHTML=html}};
/* ===== MÓDULO: Mapa ===== */
function showMap(){const html=Modulos.items.map((m,i)=>'<button data-goto="'+m.id+'">'+(m.proximamente?'Próximamente · ':'')+(i+1)+'. '+m.titulo+' — '+m.gancho+'</button>').join('');$('guide').innerHTML='<h2>Mapa</h2><div class="maplist">'+html+'</div><p>Desvíos: UTF-8 y tildes · otras lenguas · contracciones y clíticos.</p><button id="returnGuide">Volver al paso</button>'}
/* ===== MÓDULO: Preguntas ===== */
const Preguntas={buscar(q){const d=Corpus.active(),m=Modulos.get(state.mod),s=q.toLowerCase().trim();let match=s.match(/(?:cu[aá]ntas veces (?:sale|aparece)|d[oó]nde aparece)\s+(.+?)\s*[?¿]*$/i);if(match){const word=match[1].replace(/^[«"'“\s]+|[»"'”\s?¿.,]+$/g,''),spans=wordSpans(word),contexts=spans.slice(0,5).map(([a,b])=>'…'+d.texto.slice(Math.max(0,a-35),Math.min(d.texto.length,b+35)).replace(/\s+/g,' ')+'…');return 'Entiendo que preguntas por «'+word+'» con la regla gramatical. Aparece '+spans.length+' veces.'+(/d[oó]nde/i.test(s)?(contexts.length?' Contextos: '+contexts.join(' | ')+(spans.length>5?' (primeros 5)':''):' No aparece en el texto.'):'')}
 match=s.match(/qu[eé] significa\s+(.+?)\s*[?¿]*$/i);if(match){const key=match[1].replace(/^[«"'“\s]+|[»"'”\s?¿.,]+$/g,'');return glossary[key]?'Entiendo que preguntas qué significa «'+key+'». '+glossary[key]:null}
 if(/qu[eé] es.*token/.test(s))return glossary.token;if(/qu[eé] es.*texto|corpus/.test(s))return glossary.texto;if(/qu[eé] es.*tipo/.test(s))return glossary.tipo;if(/cu[aá]nt.*(?:tokens|palabras)/.test(s))return 'Con la regla seleccionada hay '+d.tokens[state.rule].length+' fragmentos. Una regla no siempre coincide con lo que llamamos palabras.';if(/utf|byte/.test(s))return 'Tu texto ocupa '+d.bytesUTF8+' bytes en UTF-8.';if(/tipo/.test(s))return 'Hay '+Object.keys(d.tipos[2]).length+' formas distintas en '+d.tokens[2].length+' fragmentos con la regla gramatical.';if(/no entiendo|ahora/.test(s))return m.pasos[state.paso].hazEsto;return null},preguntar(q){q=String(q||'').trim();if(!q)return;const answer=this.buscar(q);if(answer)Guia.announce(answer.startsWith('Entiendo')?answer:'Entiendo que preguntas: '+q+'. '+answer);else{unanswered.push({texto:q,modulo:state.mod,paso:state.paso,fecha:new Date().toISOString()});const saved=store('taller-preguntas',unanswered);Guia.announce('No tengo respuesta todavía. '+(saved?'Pregunta guardada para revisión.':'No se pudo guardar en este navegador; sigue visible durante esta sesión.'))}Bus.emit('preguntaHecha',{texto:q,paso:state.paso})}};
/* ===== MÓDULO: Cuaderno ===== */
const Cuaderno={add(s){if(!s.trim())return false;state.cuaderno.push(s.trim());if(!store('taller-cuaderno',state.cuaderno))Guia.announce('No se pudo guardar el Cuaderno en este navegador; se conserva durante esta sesión.');return true}};
function showNotebook(){const notes=state.cuaderno.length?state.cuaderno.join('\n\n'):'Todavía no hay notas.';$('guide').innerHTML='<h2>Cuaderno</h2><p>Copia tus notas desde este cuadro:</p><textarea class="export" readonly aria-label="Cuaderno para copiar">'+esc(notes)+'</textarea><h2>Preguntas sin respuesta</h2><p>Copia el registro para revisarlo:</p><textarea class="export" readonly aria-label="Preguntas sin respuesta en JSON">'+esc(JSON.stringify(unanswered,null,2))+'</textarea><button id="returnGuide">Volver al paso</button>'}
/* ===== MÓDULO: Cargador ===== */
function cargarTexto(nombre,texto){texto=String(texto==null?'':texto).normalize('NFC');let notices=[];if(texto.length>200000){texto=texto.slice(0,200000);if(/[\uD800-\uDBFF]$/.test(texto))texto=texto.slice(0,-1);notices.push('Texto recortado al límite de 200.000 unidades UTF-16.')}if(!texto.trim())notices.push('El texto está vacío o solo contiene espacios; puedes pegar otro desde Mi texto.');if(/[\p{Script=Greek}\p{Script=Han}]/u.test(texto))notices.push('Hay griego o caracteres chinos: estas reglas sencillas no separan bien todas las palabras.');if(/\p{Extended_Pictographic}/u.test(texto))notices.push('Hay emojis: pueden estar formados por varios caracteres y la regla de corte es aproximada.');state.betChecked=false;state.apuesta='';Corpus.set(nombre||'Tu texto',texto,'alumno');document.body.classList.add('started');$('welcome').style.display='none';$('app').style.display='block';render();notices.forEach(n=>Guia.announce(n));return Corpus.active()}
/* ===== MÓDULO: Navegación y eventos ===== */
function render(){const m=Modulos.get(state.mod);if(!m||m.proximamente){showMap();return}state.paso=Math.max(0,Math.min(state.paso,m.pasos.length-1));Guia.render();$('mapBottom').onclick=showMap}
function irA(moduloId,pasoIndex){const m=Modulos.get(moduloId);if(!m)return false;if(m.proximamente){showMap();return true}state.mod=moduloId;state.paso=Math.max(0,Math.min(pasoIndex||0,m.pasos.length-1));state.highlight=null;state.apuesta='';state.betChecked=false;render();return true}
function advance(delta){const m=Modulos.get(state.mod);if(delta>0)progress[m.id+':'+state.paso]=true;Bus.emit('pasoCompletado',{mod:m.id,paso:state.paso});state.apuesta='';state.betChecked=false;if(state.paso+delta>=m.pasos.length){const i=Modulos.items.indexOf(m);if(i<4)irA(Modulos.items[i+1].id,0);else showMap()}else{state.paso=Math.max(0,state.paso+delta);state.highlight=null;render()}}
Bus.on('corpusCambiado',()=>{state.highlight=null});
/* ===== MÓDULO: Interacciones ===== */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.detour!==undefined){const panels=document.querySelectorAll('.detour');panels.forEach(x=>x.classList.add('hidden'));const target=$('detour'+b.dataset.detour);if(target)target.classList.remove('hidden');return}if(b.dataset.backDetour!==undefined){document.querySelectorAll('.detour').forEach(x=>x.classList.add('hidden'));return}if(b.dataset.gloss){const key=b.dataset.gloss;Guia.announce(glossary[key]||'Todavía no hay una glosa para este término.');if(glossary[key]&&!state.cuaderno.includes('Glosario — '+key+': '+glossary[key]))Cuaderno.add('Glosario — '+key+': '+glossary[key]);return}if(b.dataset.question){Preguntas.preguntar(b.dataset.question);return}if(b.dataset.highlight){highlightCount(b.dataset.highlight);return}if(b.dataset.span){const span=b.dataset.span.split(',').map(Number);selectSpans([span],'Ficha seleccionada');return}if(b.dataset.word){Escenario.select(b.dataset.word);return}if(b.dataset.goto){irA(b.dataset.goto,0);return}if(b.id==='start'){cargarTexto('Tu texto',$('inputText').value);return}if(b.id==='sample'){$('inputText').value=T.A;return}if(b.id==='next'){advance(1);return}if(b.id==='back'){advance(-1);return}if(b.id==='mapBtn'||b.id==='mapBottom'||b.id==='showMap'){showMap();return}if(b.id==='showNotebook'){showNotebook();return}if(b.id==='returnGuide'){render();return}if(b.id==='restartStep'){state.apuesta='';state.betChecked=false;render();return}if(b.id==='checkBet'){state.apuesta=$('bet').value;checkBet();return}if(b.id==='saveNote'){state.apuesta=$('bet').value;if(Cuaderno.add(state.apuesta))Guia.announce('Guardado en tu Cuaderno.');else Guia.announce('Escribe una conclusión antes de guardarla.');return}if(b.id==='mode3d'){state.modo='3d';Escenario.render();return}if(b.id==='mode2d'){state.modo='plano';Escenario.render();Guia.announce('Vista plana activada.');return}if(b.id==='orbit'){state.girar=!state.girar;b.textContent='Girar libre: '+(state.girar?'sí':'no');b.setAttribute('aria-pressed',String(state.girar));Guia.announce(state.girar?'Puedes girar la cámara arrastrando la escena.':'Giro libre desactivado; la cámara queda en reposo.');return}if(b.id==='askBtn'){$('turn').innerHTML='<form id="askForm"><input id="askInput" aria-label="Pregunta" placeholder="Escribe tu pregunta"><button>Preguntar</button></form>'; $('askInput').focus();return}if(b.id==='glossBtn'){$('guide').innerHTML='<h2>Glosario</h2>'+Object.keys(glossary).map(k=>'<p>'+gloss(k)+'</p>').join('')+'<button id="returnGuide">Volver al paso</button>';return}if(b.id==='myText'){$('welcome').style.display='grid';$('app').style.display='none';$('inputText').value=Corpus.active()?Corpus.active().texto:$('inputText').value;return}if(b.id==='reduce'){state.movement=!state.movement;if(!store('taller-reducir',state.movement))Guia.announce('No se pudo recordar la preferencia de movimiento en este navegador.');b.textContent='Reducir movimiento: '+(state.movement?'sí':'no');b.setAttribute('aria-pressed',String(state.movement));if(state.movement)Escenario.render()}});
document.addEventListener('submit',e=>{if(e.target.id==='askForm'){e.preventDefault();Preguntas.preguntar($('askInput').value);e.target.remove()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='myText'){document.body.classList.remove('started');document.body.classList.add('returning')}if(b.id==='orbit'&&Escenario.renderer)Escenario.renderer.domElement.style.touchAction=state.girar?'none':'pan-y'});
document.addEventListener('change',e=>{if(e.target.id==='rule'){state.rule=+e.target.value;render()}});document.addEventListener('input',e=>{if(e.target.id==='bet')state.apuesta=e.target.value});
if(window.addEventListener)window.addEventListener('resize',()=>{if(Corpus.active()&&state.modo==='3d')Escenario.render()});
function loadNotice(message){if($('welcome').style.display!=='none')$('loadNotice').textContent=message;else Guia.announce(message)}
$('file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{let value,notice='';try{value=new TextDecoder('utf-8',{fatal:true}).decode(reader.result)}catch(err){try{value=new TextDecoder('windows-1252').decode(reader.result);notice='El archivo no era UTF-8 válido; se ha leído como windows-1252. Revisa la codificación.'}catch(fallbackError){loadNotice('No se pudo decodificar el archivo como UTF-8 ni windows-1252.');return}}cargarTexto(f.name,value);if(notice)Guia.announce(notice)};reader.onerror=()=>loadNotice('No se pudo leer el archivo.');reader.readAsArrayBuffer(f)});
window.__app={estado:()=>JSON.parse(JSON.stringify(state)),irA,cargarTexto,preguntar:q=>Preguntas.preguntar(q),descripcion:()=>{const hidden=state.paso===1&&!state.betChecked;const labels=Corpus.active()&&!hidden&&state.modo==='3d'?Escenario.items(Corpus.active()).map(x=>[...x.label].slice(0,14).join('')).filter(Boolean).join(', '):'';return [$('guide').innerText,$('lens').innerText,$('sceneBody').innerText,labels,$('sceneCaption').textContent,$('textView').innerText,$('hook').innerText,$('turn').innerText,...['back','next','mode3d','mode2d','orbit','reduce'].map(id=>$(id).textContent)].join('\n')}};
/* ===== MÓDULO: Ranking, comparación y preguntas curadas ===== */
const norm=s=>String(s||'').toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,;:«»"'()[\]]/g,' ').replace(/\s+/g,' ').trim();
const stopSet=new Set((T.STOP||[]).map(norm));
state.quitarFuncionales=false;state.compareWord='que';
const processCorpus=Processor.process.bind(Processor);
Processor.process=function(d){processCorpus(d);const counts=Object.create(null);d.tokens[2].forEach(([a,b])=>{const word=d.texto.slice(a,b).toLocaleLowerCase('es');if(/[\p{L}\p{N}]/u.test(word))counts[word]=(counts[word]||0)+1});d.hapax=Object.values(counts).filter(n=>n===1).length;return d};
const sessionSaved=load('taller-sesion',null);
progress=load('taller-progreso',{});
if(sessionSaved&&sessionSaved.mod&&Modulos.get(sessionSaved.mod)&&!Modulos.get(sessionSaved.mod).proximamente){state.mod=sessionSaved.mod;state.paso=sessionSaved.paso||0}
function rankedTypes(d,removeStops){const m=Object.create(null);Object.keys(d.tipos[2]).forEach(w=>{if(/[\p{L}\p{N}]/u.test(w)&&(!removeStops||!stopSet.has(norm(w))))m[w]=d.tipos[2][w]});return top(m,Object.keys(m).length)}
const highlightCountOriginal=highlightCount;
highlightCount=function(key){if(key==='hapax'){const d=Corpus.active(),spans=d.tokens[2].filter(([a,b])=>{const word=d.texto.slice(a,b).toLocaleLowerCase('es');return /[\p{L}\p{N}]/u.test(word)&&d.tipos[2][word]===1});selectSpans(spans,'Formas que aparecen una sola vez');return}highlightCountOriginal(key)};
function saveSession(){const d=Corpus.active();if(!d)return;const b=Corpus.docs[1]||null;const ok=store('taller-sesion',{nombre:d.nombre,texto:d.texto,mod:state.mod,paso:state.paso,b:b?{nombre:b.nombre,texto:b.texto}:null});if(!ok)Guia.announce('No se pudo guardar el progreso en este navegador; puedes seguir trabajando mientras esta página siga abierta.')}
const originalCorpusSet=Corpus.set.bind(Corpus);
Corpus.set=function(name,text,origen){originalCorpusSet(name,text,origen);const d=this.docs[0];this.docs=[d];return d};
Corpus.setSecond=function(name,text){text=String(text==null?'':text).normalize('NFC');if(!text.trim())return false;let clipped=false;if(text.length>200000){text=text.slice(0,200000);if(/[\uD800-\uDBFF]$/.test(text))text=text.slice(0,-1);clipped=true}const d={id:'alumno-b',nombre:(name||'Texto B')+(clipped?' — recortado al límite de 200.000 caracteres':''),texto:text,origen:'alumno',recortado:clipped};Processor.process(d);this.docs[1]=d;Bus.emit('corpusCambiado',d);saveSession();return d};
const originalLoadText=cargarTexto;
cargarTexto=function(name,text){const d=originalLoadText(name,text);saveSession();return d};
const originalIrA=irA;
irA=function(id,p){const result=originalIrA(id,p);if(result)saveSession();return result};
const originalAdvance=advance;
advance=function(delta){originalAdvance(delta);store('taller-progreso',progress);saveSession()};
function freq(d,word){const key=String(word||'').toLocaleLowerCase('es');if(d.tipos[2][key]!==undefined)return d.tipos[2][key];const wanted=norm(word);return Object.entries(d.tipos[2]).reduce((n,[w,count])=>n+(norm(w)===wanted?count:0),0)}
function perThousand(d,word){const total=d.tokens[2].length;return total?1000*freq(d,word)/total:0}
function rateAccount(d,word){const total=d.tokens[2].length;return total?freq(d,word)+' / '+total+' × 1.000 = '+fmtRate(perThousand(d,word))+' por mil':'No se puede calcular la tasa: el texto no tiene tokens.'}
function fmtRate(n){return Number(n).toLocaleString('es-ES',{maximumFractionDigits:2})}
const originalBetQuestion=betQuestion;
betQuestion=function(){return state.mod==='ranking'?'¿Cuáles serán las tres palabras más frecuentes de tu texto?':originalBetQuestion()};
const originalCheckBet=checkBet;
checkBet=function(){if(state.mod!=='ranking'){originalCheckBet();saveSession();return}const d=Corpus.active(),raw=$('bet').value.trim(),guess=raw.split(/[,\n;]/).map(norm).filter(Boolean),actual=rankedTypes(d,false).slice(0,3).map(x=>norm(x[0]));if(!guess.length){Guia.announce('Escribe hasta tres formas, separadas por comas.');return}const correct=guess.length===actual.length&&guess.every(w=>actual.includes(w));state.apuesta=raw;state.betChecked=true;const feedback=(correct?'¡Acertaste las tres! ':'Tu apuesta era «'+raw+'». ')+'Las tres más frecuentes son '+(actual.length?actual.map(x=>'«'+x+'»').join(', '):'ninguna, porque el texto no tiene palabras')+'.';Cuaderno.add('Apuesta — '+betQuestion()+' '+feedback);render();Guia.announce(feedback);saveSession()};
Modulos.items=Modulos.items.filter(m=>m.id!=='referencias');
const futureInfo={
 lemas:{gancho:'¿«caminó» y «caminar» cuentan como la misma palabra?',requiere:['contar']},
 contexto:{gancho:'¿Qué palabras aparecen alrededor de «que»?',requiere:['lemas']},
 comparar:{gancho:'¿Qué palabras distinguen dos textos?',requiere:['contexto','relativo']},
 representatividad:{gancho:'¿Cuántos textos hacen falta para confiar en el resultado?',requiere:['comparar']},
 riqueza:{gancho:'¿Un texto corto parece tener más variedad?',requiere:['contar']},
 hallazgo:{gancho:'¿Cómo convertir una observación en un hallazgo?',requiere:['contexto','comparar']},
 concordancias:{gancho:'¿Dónde aparece una forma y qué la rodea?',requiere:['contexto']}
};
Object.keys(futureInfo).forEach(id=>{const m=Modulos.get(id);if(m){m.gancho=futureInfo[id].gancho;m.requiere=futureInfo[id].requiere}});
showMap=function(){const html=Modulos.items.map((m,i)=>{const done=Object.keys(progress).some(k=>k.indexOf(m.id+':')===0&&progress[k]);const req=(m.requiere||[]).map(id=>Modulos.get(id)?.titulo||id).join(', ');return '<button data-goto="'+esc(m.id)+'">'+(m.proximamente?'Próximamente · ':'')+(done?'✓ ':'')+(i+1)+'. '+esc(m.titulo)+' — '+esc(m.gancho)+(req?' <span class="muted">· Antes: '+esc(req)+'</span>':'')+'</button>'}).join('');$('guide').innerHTML='<h2>Mapa del recorrido</h2><p>Vuelve a un paso cuando quieras. Tu último paso y tus textos se guardan en este navegador.</p><div class="maplist">'+html+'</div><p>Desvíos: UTF-8 y tildes · otras lenguas · contracciones y clíticos · comparar textos de distinto tamaño.</p><button id="returnGuide">Volver al paso</button>'};
Modulos.get('relativo').desvios=['Comparar textos de distinto tamaño'];
const originalSceneRender=Escenario.render.bind(Escenario);
Escenario.render=function(){const d=Corpus.active();if(!d)return;if(state.mod==='ranking'){if(state.paso<2&&!state.betChecked){$('sceneCaption').textContent='Primero escribe tu apuesta; después veremos la lista.';$('sceneBody').textContent='La lista está oculta hasta que hagas tu apuesta.';return}const old=d.tipos[2];d.tipos[2]=Object.assign(Object.create(null),Object.fromEntries(rankedTypes(d,state.quitarFuncionales)));try{return originalSceneRender()}finally{d.tipos[2]=old}}if(state.mod==='relativo'){const b=Corpus.docs[1];$('sceneCaption').textContent=b?'Comparación de la forma «'+state.compareWord+'» en A y B. Las cuentas completas están en la lupa.':'Carga un texto B en la lupa para comparar. La vista del escenario conserva el texto A.'}return originalSceneRender()};
const originalGuideRender=Guia.render.bind(Guia);
Guia.render=function(){originalGuideRender();const d=Corpus.active(),m=Modulos.get(state.mod),guide=$('guide');if(!d||!m)return;let teaching='';
 if(state.mod==='ranking'){const reveal=state.paso>=2||state.betChecked,first=reveal?rankedTypes(d,false).slice(0,3):[],hapax=d.hapax,shown=rankedTypes(d,state.quitarFuncionales).length;teaching='El ranking ordena las formas de tu texto por número de apariciones. Las primeras suelen ser palabras como «de», «la» o «que», que sirven para unir y organizar las frases; por eso no siempre señalan el tema. '+(reveal?'En tu texto, '+(first.length?first.map(([w,n])=>'«'+w+'» aparece '+n+' '+(n===1?'vez':'veces')).join(', '):'todavía no hay formas que ordenar')+'.':'La lista se calcula contando las apariciones; haz tu apuesta antes de verla.')+' Al quitar las palabras funcionales, la lista deja ver mejor algunas palabras de contenido, pero eso tampoco basta para decidir de qué trata el texto. Una forma que aparece una sola vez se llama hapax: tienes '+hapax+' en total. '+(state.quitarFuncionales?'Quedan '+shown+' formas distintas después del filtro.':'El filtro está apagado; puedes probarlo y deshacerlo.')}
 else if(state.mod==='relativo'){const word=state.compareWord||'que',countA=freq(d,word),nA=d.tokens[2].length,b=Corpus.docs[1],countB=b?freq(b,word):0,nB=b?b.tokens[2].length:0;teaching='La frecuencia absoluta es el número de veces que aparece una forma: en A, «'+word+'» aparece '+countA+' '+(countA===1?'vez':'veces')+'. Pero un texto largo suele acumular más apariciones solo porque tiene más palabras. Para comparar, dividimos las apariciones entre el total de tokens y multiplicamos por 1.000: '+countA+' / '+nA+' × 1.000 = '+fmtRate(perThousand(d,word))+' por mil en A.'+(b?' En B: '+countB+' / '+nB+' × 1.000 = '+fmtRate(perThousand(b,word))+' por mil.':' Carga un texto B para ver la misma cuenta en otro texto.')+' La tasa por mil pone ambos textos en una escala común; no cambia el número de apariciones original.'}
 if(teaching){guide.innerHTML=guide.innerHTML.replace(/<h3>La idea<\/h3><p>[\s\S]*?<\/p><h3>Con tu texto<\/h3>/,'<h3>La idea</h3><p>'+explain(teaching)+'</p><h3>Con tu texto</h3>')}
 if(state.mod==='relativo'){const a=Corpus.active(),b=Corpus.docs[1];if(!a.tokens[2].length)guide.innerHTML=guide.innerHTML.replace('0 / 0 × 1.000 = 0 por mil en A.','No se puede calcular la tasa en A porque el texto no tiene tokens.');if(b&&!b.tokens[2].length)guide.innerHTML=guide.innerHTML.replace(/En B: 0 \/ 0 × 1\.000 = 0 por mil\./,'En B no se puede calcular la tasa porque el texto no tiene tokens.');guide.innerHTML=guide.innerHTML.replace('0 / 0 × 1.000 = <strong>0 por mil</strong>','No se puede calcular la tasa: este texto no tiene tokens.')}
 if(state.mod==='ranking'){const available=state.paso<2&&!state.betChecked;const rows=rankedTypes(d,state.quitarFuncionales).slice(0,5).map(([w,n])=>'<button data-word="'+esc(w)+'">'+esc(w)+' × '+n+'</button>').join(' ');const report=available?'<p>La lista se muestra después de tu apuesta.</p>':'<div class="callout">'+(rows||'No hay formas para mostrar.')+'<p><button data-highlight="hapax">'+d.hapax+' hapax</button>: formas que aparecen una sola vez.</p><p>'+rankedTypes(d,state.quitarFuncionales).length+' formas distintas en la lista.</p><button id="toggleStop">'+(state.quitarFuncionales?'Mostrar también las palabras funcionales':'Quitar palabras funcionales')+'</button><p class="muted">'+(state.quitarFuncionales?'El filtro se puede deshacer con el mismo botón.':'Al quitar el filtro podrás volver a incluirlas.')+'</p></div>';guide.innerHTML=guide.innerHTML.replace(/<h3>Con tu texto<\/h3><div class="callout">[\s\S]*?<\/div>/,'<h3>Con tu texto</h3>'+report);if(state.paso===1){guide.innerHTML=guide.innerHTML.replace('placeholder="Escribe una forma"','placeholder="Forma 1, forma 2, forma 3"').replace(/<label for="bet">Tu apuesta<\/label>/,'<label for="bet">Tu apuesta: ¿cuáles serán las tres palabras más frecuentes?</label>')}guide.innerHTML=guide.innerHTML.replace(/(<section id="detour0" class="detour hidden"><h3>Cuando una funcional importa<\/h3><p>)[\s\S]*?(<\/p><button data-back-detour>)/,'$1Quitar estas formas ayuda a mirar palabras de contenido, pero no sirve para todas las preguntas. En textos literarios, comparar palabras gramaticales puede ayudar a estudiar el estilo; por eso el filtro se puede deshacer y no borra ninguna palabra del texto.$2')}
 if(state.mod==='relativo'){const word=esc(state.compareWord||'que'),b=Corpus.docs[1];let comparison='';if(b){const ca=freq(d,state.compareWord),cb=freq(b,state.compareWord),na=d.tokens[2].length,nb=b.tokens[2].length;comparison='<div class="callout"><p>Texto A («'+esc(d.nombre)+'»): '+ca+' / '+na+' × 1.000 = <strong>'+fmtRate(perThousand(d,state.compareWord))+' por mil</strong>.</p><p>Texto B («'+esc(b.nombre)+'»): '+cb+' / '+nb+' × 1.000 = <strong>'+fmtRate(perThousand(b,state.compareWord))+' por mil</strong>.</p><p>En números absolutos: '+ca+' frente a '+cb+' apariciones. El total que sirve de base es '+na+' tokens en A y '+nb+' en B.</p></div>'}else comparison='<p>En A: «'+word+'» aparece '+freq(d,state.compareWord)+' veces de '+d.tokens[2].length+' tokens; carga un texto B para comparar.</p>';guide.innerHTML=guide.innerHTML.replace(/<h3>Con tu texto<\/h3><div class="callout">[\s\S]*?<\/div>/,'<h3>Con tu texto</h3>'+comparison);const na=d.tokens[2].length,nb=b?b.tokens[2].length:0;guide.innerHTML=guide.innerHTML.replace(/(<section id="detour0" class="detour hidden"><h3>Comparar textos de distinto tamaño<\/h3><p>)[\s\S]*?(<\/p><button data-back-detour>)/,'$1Si B tiene más tokens, puede acumular más apariciones solo por ser más largo. Compara primero el número absoluto y después divide cada recuento por el total de tokens y multiplica por 1.000. En este momento A tiene '+na+' tokens'+(b?' y B tiene '+nb+' tokens':' y todavía no has cargado B')+'. La tasa por mil pone ambos recuentos en la misma escala.$2')}
 if((state.mod==='ranking'||state.mod==='relativo')&&state.paso===3){guide.innerHTML=guide.innerHTML.replace(/<h3>Palabras nuevas<\/h3><p>[\s\S]*?<\/p>/,'<h3>Palabras nuevas</h3><p>'+gloss('frecuencia')+' · '+gloss('funcional')+' · '+gloss('hapax')+'</p>')}
};
const originalLensRender=Lupa.render.bind(Lupa);
Lupa.render=function(){originalLensRender();const d=Corpus.active();if(!d)return;if(state.mod==='ranking'){const ranked=rankedTypes(d,state.quitarFuncionales),top3=ranked.slice(0,3);$('lens').innerHTML='<p>'+gloss('token')+': '+d.tokens[2].length+' · formas distintas: '+Object.keys(d.tipos[2]).length+'</p><p>Formas de una sola aparición (hapax): '+d.hapax+'.</p>'+(state.paso<2&&!state.betChecked?'<p>El ranking está oculto hasta que hagas tu apuesta.</p>':'<p>Primeras formas '+(state.quitarFuncionales?'sin palabras funcionales':'de toda la lista')+': '+(top3.length?top3.map(([w,n])=>'«'+esc(w)+'» ('+n+')').join(', '):'ninguna')+'.</p>')+'<p>Una palabra frecuente puede ser gramatical y no decir cuál es el tema.</p>';return}if(state.mod==='relativo'){const b=Corpus.docs[1];$('lens').innerHTML='<p>Forma que comparas: <label for="compareWord">Escribe una forma</label> <input id="compareWord" value="'+esc(state.compareWord||'que')+'" style="max-width:8rem;background:#081923;color:var(--ink);border:1px solid var(--line);padding:6px;border-radius:6px"> <button id="compareNow">Comparar</button></p><p>Texto A: <strong>'+esc(d.nombre)+'</strong>, '+d.tokens[2].length+' tokens.</p>'+(b?'<p>Texto B: <strong>'+esc(b.nombre)+'</strong>, '+b.tokens[2].length+' tokens.</p>':'<p>Aún no hay texto B. Pega otro texto aquí y cárgalo para comparar.</p>')+'<label for="textB">Texto B</label><textarea id="textB" rows="3" style="display:block;width:100%;background:#081923;color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:8px" placeholder="Pega aquí el segundo texto"></textarea><label for="nameB">Nombre del texto B</label><input id="nameB" value="'+esc(b?b.nombre:'Texto B')+'" style="max-width:100%;background:#081923;color:var(--ink);border:1px solid var(--line);padding:6px;border-radius:6px"><button id="loadTextB">Cargar texto B</button><div id="compareResult">'+(b?'<p>«'+esc(state.compareWord)+'» en A: '+freq(d,state.compareWord)+' / '+d.tokens[2].length+' × 1.000 = '+fmtRate(perThousand(d,state.compareWord))+' por mil.</p><p>En B: '+freq(b,state.compareWord)+' / '+b.tokens[2].length+' × 1.000 = '+fmtRate(perThousand(b,state.compareWord))+' por mil.</p>':'')+'</div>';return}};
const questionBank=[
 {id:'hello',variants:['hola','buenas','buenos dias','hey','que tal'],answer:()=> '¡Hola! Puedes preguntarme por los datos de tu texto o por el paso que estás viendo.'},
 {id:'thanks',variants:['gracias','muchas gracias','vale gracias','ok gracias'],answer:()=> '¡De nada! Si quieres, seguimos con la pregunta del paso actual.'},
 {id:'step-help',variants:['no entiendo','no lo entiendo','no entiendo nada','y ahora que hago','que hago ahora','me perdi','no se que hacer'],answer:()=>{const m=Modulos.get(state.mod),p=m.pasos[state.paso];return 'Estás en «'+m.titulo+'», paso «'+p.ves+'». '+p.hazEsto}},
 {id:'count-words',variants:['cuantas palabras son','cuantas palabras tiene','cuantas palabras hay','cuantos tokens hay','cuantos fragmentos hay'],answer:(d)=>'Con la regla gramatical de esta actividad, en tu texto hay '+d.tokens[2].length+' tokens. Un token es cada fragmento que produce esa regla; otra regla puede dar un número distinto.'},
 {id:'purpose',variants:['y esto pa que sirve','para que sirve esto','pa que sirve','para que sirve','y para que sirve'],answer:()=>{const m=Modulos.get(state.mod),p=m.pasos[state.paso];return 'Sirve para descubrir qué cambia cuando analizas tu propio texto con una regla clara. En este paso, '+p.hazEsto.toLocaleLowerCase('es')}},
 {id:'why-eleven',variants:['pq sale 11','por que sale 11','por que me da 11','por que son 11','pq me sale once'],answer:(d)=>'El 11 sale al aplicar la regla gramatical al ejemplo «Dámelo, que no es del Quijote.»: separa signos, «dámelo» en tres piezas y «del» en dos. En tu texto, la cuenta exacta con esa regla es '+d.tokens[2].length+' tokens; puedes cambiar la regla en el módulo de corte.'},
 {id:'token',variants:['que es un token','que significa token','token que es','no entiendo token','token es palabra'],answer:()=>glossary.token},
 {id:'type',variants:['que es un tipo','que significa tipo','tokens y tipos diferencia','diferencia entre token y tipo'],answer:(d)=>'Un token es cada fragmento que aparece; un tipo es una forma distinta. En tu texto hay '+d.tokens[2].length+' tokens y '+Object.keys(d.tipos[2]).length+' tipos con la regla gramatical.'},
 {id:'frequency',variants:['que es frecuencia','que significa frecuencia','cuantas veces sale','cuantas veces aparece','frecuencia absoluta que es','cuantas veces sale de','cuantas veces aparece la palabra'],answer:(d,q)=>{const m=q.match(/(?:sale|aparece)\s+(?:(?:la|el)\s+)?(?:(?:palabra|forma)\s+)?[«"'“]?([\p{L}\p{N}]+)[»"'”]?/iu);const w=m?m[1]:'de';return 'En tu texto «'+w+'» sale '+freq(d,w)+' '+(freq(d,w)===1?'vez':'veces')+' con la regla gramatical.'}},
 {id:'functional',variants:['que es una palabra funcional','que son las palabras funcionales','que significa funcional','por que quitar funcionales'],answer:()=>glossary.funcional+' La lista es orientativa y puedes volver a mostrarlas cuando quieras.'},
 {id:'hapax',variants:['que es hapax','que significa hapax','cuantos hapax hay','para que sirve hapax'],answer:(d)=>'Un hapax es una forma que aparece una sola vez. En tu texto hay '+d.hapax+' formas de ese tipo.'},
 {id:'topic',variants:['las mas frecuentes son el tema','por que las frecuentes no son el tema','como se sabe el tema','que tema tiene mi texto'],answer:(d)=>{const x=rankedTypes(d,false).slice(0,3);return 'Las formas más frecuentes pueden ser palabras gramaticales que unen frases. En tu texto destacan '+(x.length?x.map(y=>'«'+y[0]+'» ('+y[1]+')').join(', '):'ninguna forma')+'. Para saber el tema hace falta leer el contexto, no basta con ordenar palabras.'}},
 {id:'relative',variants:['que es frecuencia relativa','que significa por mil','como se calcula por mil','pq por mil','por que comparar por mil'],answer:(d)=>'Se calcula así: apariciones de una forma / total de tokens × 1.000. En el paso actual verás la cuenta para «'+(state.compareWord||'que')+'» y, si cargas B, la de los dos textos.'},
 {id:'second-text',variants:['como cargo el texto b','como pongo otro texto','como comparo dos textos','donde cargo segundo texto','quiero cargar otro texto'],answer:()=> 'En «Absoluto y relativo», pega el segundo texto en el cuadro «Texto B» de la lupa y pulsa «Cargar texto B». La pregunta no carga ni cambia textos por sí sola.'},
 {id:'latin',variants:['y el latin','y el griego','como se cuentan palabras en latin','y otros idiomas','sirve para latin'],answer:()=> 'Estas reglas están pensadas para una demostración sencilla en español. En latín o griego pueden cambiar las formas, las tildes y las decisiones de corte; no conviene dar por válidos estos resultados sin adaptar y revisar las reglas.'},
 {id:'utf8',variants:['que es utf 8','que son los bytes','por que la ene tiene dos bytes','por que sale distinto el acento'],answer:(d)=>'UTF-8 es una forma de guardar caracteres como bytes. En tu texto hay '+d.chars+' caracteres y ocupa '+d.bytesUTF8+' bytes según UTF-8; a y á no ocupan lo mismo. Fuente: RFC 3629.'},
 {id:'corpus',variants:['que es un corpus','para que sirve un corpus','como se construye un corpus','un corpus es una coleccion'],answer:()=>glossary.texto+' Fuente: Sinclair 1996 (EAGLES) y Lancaster, Corpus linguistics: the basics.'},
 {id:'rules',variants:['por que cambia el numero','hay una respuesta correcta','que regla uso','por que hay tres cuentas'],answer:(d)=>'Cada regla decide dónde empieza y termina una pieza. En tu texto, los recuentos son '+d.tokens.map(x=>x.length).join(', ')+' para espacios, letras y números, y regla gramatical. Son decisiones distintas, no tres errores.'},
 {id:'where',variants:['donde aparece','en que parte aparece','busca la palabra','donde sale'],answer:(d,q)=>{const m=q.match(/(?:aparece|sale)\s+(?:(?:la|el)\s+)?(?:(?:palabra|forma)\s+)?[«"'“]?([\p{L}\p{N}]+)[»"'”]?/iu),w=m?m[1]:'de',spans=wordSpans(w).slice(0,4);return spans.length?'En tu texto «'+w+'» aparece '+freq(d,w)+' veces. Contextos: '+spans.map(([a,b])=>'…'+d.texto.slice(Math.max(0,a-24),Math.min(d.texto.length,b+24)).replace(/\s+/g,' ')+'…').join(' | '):'En tu texto no aparece «'+w+'» con la regla gramatical.'}},
 {id:'what-word',variants:['que significa esta palabra','que significa','que significa palabra'],answer:(d,q)=>{const match=norm(q).match(/^que significa\s+(.+)$/),key=match&&Object.keys(glossary).find(term=>norm(term)===match[1]);return key?glossary[key]:null}},
 {id:'off-topic',variants:['que tiempo hace','quien gano el partido','cuentame un chiste','como hago una tortilla'],answer:()=>null}
];
const bankSize=questionBank.reduce((n,x)=>n+x.variants.length,0);
function candidatesFor(question){const q=norm(question);if(/^que significa\s+\S/.test(q))return[{id:'what-word',puntuacion:.99}];const qt=new Set(q.split(' ').filter(Boolean));return questionBank.map(item=>{let score=0;for(const raw of item.variants){const v=norm(raw),vt=new Set(v.split(' ').filter(Boolean));if(q===v){score=Math.max(score,.99);continue}if(q.length>4&&(q.includes(v)||v.includes(q)))score=Math.max(score,q.includes(v)?.86:.72);const overlap=[...qt].filter(x=>vt.has(x)).length;const dice=2*overlap/(qt.size+vt.size||1);score=Math.max(score,dice*.58)}return{id:item.id,puntuacion:Number(score.toFixed(2))}}).filter(x=>x.puntuacion>0).sort((a,b)=>b.puntuacion-a.puntuacion).slice(0,3)}
Preguntas.buscar=function(question){return candidatesFor(question)};
Preguntas.respond=function(id){const item=questionBank.find(x=>x.id===id);if(!item)return;const text=item.answer(Corpus.active(),this.lastQuestion||'');if(text)this.showAnswer(text);else this.showUnknown(this.lastQuestion||'')};
Preguntas.showAnswer=function(text){Guia.announce('Entiendo que preguntas: '+(this.lastQuestion||'tu pregunta')+'. '+text);$('lens').insertAdjacentHTML('afterbegin','<button id="notThis">No era esto</button>')};
Preguntas.showUnknown=function(q){unanswered.push({texto:q,modulo:state.mod,paso:state.paso,fecha:new Date().toISOString()});const saved=store('taller-preguntas',unanswered);Guia.announce('Entiendo que preguntas: '+q+'. No lo sé todavía. '+(saved?'He guardado la pregunta para revisarla.':'No se pudo guardar en este navegador; la pregunta queda en esta sesión.'));$('lens').insertAdjacentHTML('afterbegin','<button id="notThis">No era esto</button>')};
Preguntas.preguntar=function(q){q=String(q||'').trim();if(!q)return;this.lastQuestion=q;const found=this.buscar(q),first=found[0];Bus.emit('preguntaHecha',{texto:q,paso:state.paso});if(first&&first.puntuacion>=.72){this.respond(first.id);return}if(first&&first.puntuacion>=.32){const options=found.concat(questionBank.map(x=>({id:x.id,puntuacion:0}))).filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i).slice(0,3);Guia.announce('Entiendo que preguntas: '+q+'. ¿Te refieres a…? Elige una opción para leer la respuesta; no cambiará tu texto ni el paso.');$('lens').insertAdjacentHTML('afterbegin',options.map(x=>'<button data-answer-id="'+esc(x.id)+'">'+esc(questionBank.find(y=>y.id===x.id).variants[0])+'</button>').join(' ')+' <button id="notThis">No era esto</button>');return}this.showUnknown(q)};
Preguntas.bankSize=bankSize;
const originalLens= Lupa.render.bind(Lupa);
Lupa.render=function(){const d=Corpus.active();if(state.mod!=='relativo'||!d){originalLens();return}const b=Corpus.docs[1],word=state.compareWord||'que';$('lens').innerHTML='<p>Forma que comparas: <label for="compareWord">Escribe una forma</label> <input id="compareWord" value="'+esc(word)+'" style="max-width:8rem;background:#081923;color:var(--ink);border:1px solid var(--line);padding:6px;border-radius:6px"> <button id="compareNow">Comparar</button></p><p>Texto A («'+esc(d.nombre)+'»): '+d.tokens[2].length+' tokens.</p>'+(b?'<p>Texto B («'+esc(b.nombre)+'»): '+b.tokens[2].length+' tokens.</p>':'<p>Aún no hay texto B. Pega otro texto aquí y cárgalo para comparar.</p>')+'<label for="textB">Texto B</label><textarea id="textB" rows="3" style="display:block;width:100%;background:#081923;color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:8px" placeholder="Pega aquí el segundo texto"></textarea><label for="nameB">Nombre del texto B</label><input id="nameB" value="'+esc(b?b.nombre:'Texto B')+'" style="max-width:100%;background:#081923;color:var(--ink);border:1px solid var(--line);padding:6px;border-radius:6px"><button id="loadTextB">Cargar texto B</button>'+(b?'<div class="callout"><p>Frecuencia absoluta: A '+freq(d,word)+' · B '+freq(b,word)+'.</p><p>Frecuencia por mil:</p><p>A: '+freq(d,word)+' / '+d.tokens[2].length+' × 1.000 = '+fmtRate(perThousand(d,word))+'.</p><p>B: '+freq(b,word)+' / '+b.tokens[2].length+' × 1.000 = '+fmtRate(perThousand(b,word))+'.</p></div>':'<p>Al cargar B verás las apariciones y la cuenta por mil para ambos textos.</p>')};
const lensRenderWithComparison=Lupa.render.bind(Lupa);
Lupa.render=function(){lensRenderWithComparison();if(state.mod==='ranking'){const d=Corpus.active();$('lens').innerHTML=$('lens').innerHTML.replace(/formas distintas: \d+/,'formas distintas: '+rankedTypes(d,false).length)}};
const safeLensRender=Lupa.render.bind(Lupa);
Lupa.render=function(){safeLensRender();if(state.mod==='relativo'){const a=Corpus.active(),b=Corpus.docs[1];if(!a.tokens[2].length)$('lens').innerHTML=$('lens').innerHTML.replace('A: 0 / 0 × 1.000 = 0.','A: No se puede calcular la tasa: el texto no tiene tokens.');if(b&&!b.tokens[2].length)$('lens').innerHTML=$('lens').innerHTML.replace('B: 0 / 0 × 1.000 = 0.','B: No se puede calcular la tasa: el texto no tiene tokens.')}};
/* El render de la lupa añade controles del segundo texto sin alterar el panel ni su desplazamiento interno. */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='toggleStop'){state.quitarFuncionales=!state.quitarFuncionales;const d=Corpus.active(),removed=Object.keys(d.tipos[2]).filter(w=>stopSet.has(norm(w))).length;Guia.render();Guia.announce(state.quitarFuncionales?'Has quitado las palabras funcionales: quedan '+rankedTypes(d,true).length+' formas distintas de '+Object.keys(d.tipos[2]).length+'. Puedes volver a mostrarlas.':'Has vuelto a incluir las palabras funcionales: la lista contiene '+Object.keys(d.tipos[2]).length+' formas distintas.');return}if(b.id==='loadTextB'){const text=$('textB').value,name=$('nameB').value||'Texto B';if(!Corpus.setSecond(name,text)){Guia.announce('Pega un texto B antes de cargarlo.');return}Guia.render();Guia.announce('Texto B cargado: '+Corpus.docs[1].tokens[2].length+' tokens con la regla gramatical.');return}if(b.id==='compareNow'){const value=$('compareWord').value.trim();if(!value){Guia.announce('Escribe una forma para comparar.');return}state.compareWord=value.toLocaleLowerCase('es');Guia.render();return}if(b.dataset.answerId){Preguntas.respond(b.dataset.answerId);return}if(b.id==='notThis'){unanswered.push({texto:Preguntas.lastQuestion||'',modulo:state.mod,paso:state.paso,fecha:new Date().toISOString()});const saved=store('taller-preguntas',unanswered);Guia.announce('Entiendo que preguntas: '+(Preguntas.lastQuestion||'tu pregunta')+'. Gracias por corregirme. '+(saved?'La guardaré para revisarla.':'No se pudo guardar en este navegador.'));return}});
document.addEventListener('input',e=>{if(e.target.id==='compareWord')state.compareWord=e.target.value.toLocaleLowerCase('es')});
const styleEnhance=document.createElement('style');styleEnhance.textContent='.maplist button{width:100%;white-space:normal}.maplist .muted{display:block;font-size:13px}.callout button{margin:3px}.callout p{margin:.5em 0}#textB{font:inherit;min-height:72px}';document.body.appendChild(styleEnhance);
window.__app.irA=irA;window.__app.cargarTexto=cargarTexto;window.__app.cargarTextoB=(name,text)=>{const d=Corpus.setSecond(name,text);if(d)Guia.render();return d};window.__app.buscar=q=>Preguntas.buscar(q);window.__app.preguntasEnBanco=()=>Preguntas.bankSize;
/* ===== Atrás corregido + Apuntes ===== */
(function(){
const cap=true;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id!=='back')return;e.stopImmediatePropagation();e.preventDefault();
 if($('guide').querySelector('#returnGuide')){render();return}
 const m=Modulos.get(state.mod);state.apuesta='';state.betChecked=false;state.highlight=null;
 if(state.paso>0){state.paso--;render();return}
 const i=Modulos.items.indexOf(m);if(i>0){const p=Modulos.items[i-1];if(!p.proximamente){state.mod=p.id;state.paso=p.pasos.length-1;render()}}
},cap);
let apuntes=load('taller-apuntes',[]);
const nb=$('notes');
function ctxActual(){const m=Modulos.get(state.mod);if(!m)return 'Inicio';const i=Modulos.items.indexOf(m)+1,p=m.pasos[state.paso];return 'Módulo '+i+' · '+m.titulo+' · Paso '+(state.paso+1)+(p&&p.ves?' ('+p.ves+')':'')}
function pintaApuntes(){$('noteCtx').textContent='Se anotará en: '+ctxActual();
 $('noteList').innerHTML=apuntes.length?apuntes.map((a,i)=>'<li><small>'+esc(a.ctx)+' · '+esc(a.f)+'</small>'+esc(a.txt)+'<br><button data-nd="'+i+'">Borrar</button></li>').join(''):'<li class="muted">Aún no hay apuntes.</li>'}
function abre(v){nb.classList.toggle('open',v);$('noteBtn').setAttribute('aria-expanded',String(v));if(v){pintaApuntes();$('noteText').focus()}}
function guarda(){const t=$('noteText').value.trim();if(!t){$('noteMsg').textContent='Escribe algo antes de guardar.';return}
 const d=new Date();apuntes.unshift({ctx:ctxActual(),f:d.toLocaleString('es'),txt:t});
 $('noteMsg').textContent=store('taller-apuntes',apuntes)?'Guardado.':'No se pudo guardar en este navegador; se conserva mientras no recargues.';$('noteText').value='';pintaApuntes()}
function todos(){return apuntes.slice().reverse().map(a=>'['+a.ctx+'] '+a.txt).join('\n')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='noteBtn'){abre(!nb.classList.contains('open'));return}
 if(b.id==='noteClose'){abre(false);return}
 if(b.id==='noteSave'){guarda();return}
 if(b.dataset.nd!==undefined){apuntes.splice(+b.dataset.nd,1);store('taller-apuntes',apuntes);pintaApuntes();return}
 if(b.id==='noteClear'){if(apuntes.length&&$('noteClear').dataset.sure!=='1'){$('noteClear').dataset.sure='1';$('noteClear').textContent='¿Seguro? Pulsa otra vez';return}apuntes=[];store('taller-apuntes',apuntes);$('noteClear').dataset.sure='0';$('noteClear').textContent='Vaciar';pintaApuntes();return}
 if(b.id==='noteCopy'){const t=todos();if(!t){$('noteMsg').textContent='No hay nada que copiar.';return}
  const fallback=()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();$('noteMsg').textContent=ok?'Copiado. Pégalo donde quieras.':'No pude copiar solo: selecciona los apuntes de la lista y cópialos.'};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>{$('noteMsg').textContent='Copiado. Pégalo donde quieras.'},fallback);else fallback();return}
});
$('noteText').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();guarda()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nb.classList.contains('open'))abre(false)});
Bus.on('pasoCompletado',()=>{if(nb.classList.contains('open'))setTimeout(pintaApuntes,0)});
window.__app.apuntes=()=>apuntes.slice();window.__app.atras=()=>$('back').click();
})();
/* ===== Bienvenida: empezar por tu texto ===== */
(function(){
const ta=$('inputText'),st=$('start');
function act(){const n=ta.value.trim().length;st.disabled=!n;$('wcount').textContent=ta.value.length.toLocaleString('es')+' caracteres'}
ta.addEventListener('input',act);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.muestra){ta.value=T[b.dataset.muestra];act();$('loadNotice').textContent='Muestra cargada: puedes cambiarla o pegar la tuya encima.';return}
 if(b.id==='myText'){setTimeout(act,0)}
 if(b.id==='start'&&!ta.value.trim()){e.stopImmediatePropagation();$('loadNotice').textContent='Pega primero un texto (o elige una muestra).'}
},true);
document.getElementById('file').addEventListener('change',()=>setTimeout(act,50));
act();
})();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id==='resume'){cargarTexto(sessionSaved.nombre||'Tu texto',sessionSaved.texto);if(sessionSaved.b)Corpus.setSecond(sessionSaved.b.nombre,sessionSaved.b.texto);irA(state.mod,state.paso)}});

const stage=$('theatre'),paper=$('manuscript'),panel=$('lesson'),actor=$('actor'),line=$('line');
const glyphs={pen:'M4 20l5-12 9-5 3 3-5 9-12 5 7-7m0-2a1.5 1.5 0 1 0 .1 0M15 5l4 4M3 22h17',clip:'M21 11 12 20a6 6 0 0 1-9-9l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l9-9',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3v.2',screen:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',scissors:'M9 6.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 17.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M8 9l13 11M8 15 21 4',list:'M3 5h18M3 12h18M3 19h18'};
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="${glyphs[k]}"/></svg>`}
stage.querySelectorAll('i[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
const codes=['A','R','N','L'],names=['Volcanes','Noticia local','Neologismos','Quijote'];
$('jars').innerHTML=names.map((n,i)=>`<button data-do="jar" data-i="${i}" aria-label="Muestra ${codes[i]}, ${n}"><i style="--x:${i*100/3}%"></i>${n}</button>`).join('');
for(let i=0;i<64;i++){const p=document.createElement('span');p.style.cssText=`left:${51+Math.random()*40}%;top:${19+Math.random()*63}%;width:${Math.random()*2.2+.65}px;aspect-ratio:1;animation-delay:-${Math.random()*10}s;animation-duration:${4+Math.random()*8}s`;$('air').append(p)}
let audio,noise,master,ambienceTimer,sound=load('inciso-sound',true),wet=load('inciso-wet',true),motion=!state.movement;
function initSound(){
 if(!sound)return;
 try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.53;const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=12;limiter.ratio.value=8;master.connect(limiter);limiter.connect(audio.destination);noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1}
 audio.resume().catch(()=>{});master.gain.value=.53;if(!ambienceTimer)ambienceTimer=setInterval(()=>{if(!sound||document.hidden||audio?.state!=='running'||busy||!document.body.classList.contains('acting'))return;play('sine',52,48,.85,.047);if(Math.random()<.54){drip(.1,.45);if(Math.random()<.25)drip(.45,.32)}},4200)}catch(e){sound=false;settings()}}
function play(type,f,to,time,vol,delay=0,q=1){
 if(!audio||!sound)return;
 const a=audio,t=a.currentTime+delay,raw=type==='noise',src=raw?a.createBufferSource():a.createOscillator(),gain=a.createGain(),filter=raw?a.createBiquadFilter():src;
 if(raw){src.buffer=noise;filter.type='bandpass';filter.Q.value=q;src.connect(filter)}else src.type=type;
 filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(to,t+time);gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+time);
 filter.connect(gain);gain.connect(master);src.start(t);src.stop(t+time+.01)
}
function rustle(){for(let i=0;i<7;i++)play('noise',1400+Math.random()*3000,600,.14,.12,.034*i)}
function chink(k){let f=[622,784,932,1175][k];[1,2.52,3.98].forEach((m,j)=>play('sine',f*m,f*m*.99,.55,.24/(1+j)));play('noise',5000,3500,.05,.18)}
function thud(){play('triangle',167,37,.34,.95);play('noise',3100,120,.19,.95);play('sine',620,470,.13,.14);
 if(wet){play('noise',460,112,.51,.58,0,1.3);play('triangle',110,43,.23,.22,.07);for(let i=0;i<13;i++){const t=i*.018;play('noise',300+Math.random()*600,120,.25,.24,t,2.7);play('sine',125+Math.random()*220,330+Math.random()*450,.045+Math.random()*.09,.064,t)}
 play('sine',440,1000,.13,.09,.48);play('sine',320,751,.12,.07,.68)}
 for(let i=0;i<7;i++)play('triangle',780+Math.random()*500,340,.086,.07,.18+i*.052)}
function settings(){const b=stage.querySelector('[data-do=volume]');b.innerHTML=icon(sound?'sound':'mute');b.title=sound?'Silenciar':'Activar sonido';b.setAttribute('aria-label',b.title);stage.classList.toggle('still',!motion)}
settings();
const artCache=[];
for(const name of ['--room','--prep','--whitecut','--reaction','--extract','--press','--tear','--jar','--stitch','--extraArt']){
 const raw=getComputedStyle(document.documentElement).getPropertyValue(name).trim();
 if(raw.startsWith('url(')){
  const img=new Image();
  img.src=raw.slice(4,-1).replace(/^["']|["']$/g,'');
  artCache.push(img);
  img.decode?.().catch(()=>{});
 }
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let order=0,busy=false,doc,idx=-1,sample=-1,rule=0,done=false,seen,words,distinct,rank,hideStops=false,answer,second=0,guess='',chosenWord='',marks=[],solved=new Set(),lastMode=false;
const ids=['texto','cortar','contar','ranking','relativo'],titles=['El primer corte','¿Dónde corto?','Los repetidos','La palabra intrusa','Dos especímenes'];
const extraTitles=['El cadáver ambiguo','Familias de palabras','La pareja inseparable','El tamaño engaña','El espécimen contaminado','Contra el corpus de referencia','La frase mutilada'];
titles.push(...extraTitles);
let ex={};
function resetExtra(){ex={query:rank[0]?.[0]||'',manual:[],n:Math.min(30,words.length),source:0,filtered:false,full:false}}
const kwSenses=['Entidad financiera','Asiento','Conjunto de peces','No se puede determinar'];
const kwCases=[
 {text:'Se sentó en el banco de madera del parque.',label:1,clue:'«Se sentó» y «de madera» permiten interpretar banco como asiento.'},
 {text:'El banco concedió un préstamo a la empresa.',label:0,clue:'«Concedió un préstamo» apunta a una entidad financiera.'},
 {text:'Los pescadores divisaron un banco de peces.',label:2,clue:'«De peces» identifica una agrupación de animales.'},
 {text:'El banco aprobó créditos para varias empresas.',label:0,clue:'«Aprobó créditos» identifica el uso financiero.'},
 {text:'Quería pedir una hipoteca y por eso caminó hasta el banco de la esquina.',label:0,needMore:true,clue:'Al ampliar la ventana aparece «pedir una hipoteca»: esa pista sostiene la interpretación financiera.'},
 {text:'Te espero junto al banco.',label:3,needMore:true,clue:'No hay ninguna pista que permita escoger entre los sentidos. No fuerces una etiqueta.'}
];
const demoAmb=kwCases.map(x=>x.text);
function kwGuideDefault(){return rank.find(([w,n])=>n>=2&&w.length>=3&&!T.STOP.includes(w)&&/\p{L}/u.test(w))?.[0]||rank.find(([w])=>w.length>=3&&!T.STOP.includes(w))?.[0]||rank[0]?.[0]||''}
function kwMarked(text,q='banco',window=null){
 const tokens=[...text.matchAll(/[\p{L}\p{N}]+/gu)];
 const pos=tokens.findIndex(x=>x[0].toLocaleLowerCase('es')===q);
 if(pos<0)return esc(text);
 const m=tokens[pos],p=m.index,k=p+m[0].length;
 const start=window===null?0:tokens[Math.max(0,pos-window)].index;
 const last=tokens[Math.min(tokens.length-1,pos+window)];
 const end=window===null?text.length:last.index+last[0].length;
 return (start>0?'… ':'')+esc(text.slice(start,p))+'<mark>'+esc(m[0])+'</mark>'+esc(text.slice(k,end))+(end<text.length&&window!==null?' …':'');
}
function kwProgress(){const rows=ex.kwLabels||[];return rows.filter(x=>x!==undefined).length}
function kwGuideDraw(){
 const total=kwCases.length,stageName=ex.kwStage||'start';
 const title='<p class="kwQuestion"><b>Pregunta de investigación</b> ¿Cuántas apariciones de «banco» designan una entidad financiera?</p>';
 if(stageName==='start')return {
  prompt:'¡Mira, seis piezas idénticas! ¿Todas significan lo mismo?',
  html:title+'<div class="leaf kwFrequency"><span>Frecuencia de la forma</span><strong>banco <b>× '+total+'</b></strong></div><p>El recuento no dice cómo se usa cada aparición. Extrae sus concordancias (cada aparición con las palabras que la rodean).</p>'+red('kwDemo','Extraer las '+total+' concordancias')+'<p class="kwNote">Muestra didáctica de seis ejemplos construidos para esta prueba.</p>'
 };
 if(stageName==='classify'){
  const pos=ex.kwAt||0,c=kwCases[pos],selected=ex.kwLabels?.[pos],classified=selected!==undefined;
  const opts=kwSenses.map((name,i)=>{const b=op('kwClass',name,i,'choice '+(classified&&selected===i?'correct':ex.kwTried===i?'wrong':''));return classified?b.replace('<button ','<button disabled '):b}).join('');
  return {
   prompt:classified?'Bien. La etiqueta tiene que sostenerse en el contexto.':pos===4?'Esta pieza es escurridiza. ¿Te basta con lo que ves?':'Lee lo que rodea a la pieza. ¿Qué designa aquí?',
   html:title+'<div class="kwProgress"><span>Concordancia '+(pos+1)+' de '+total+'</span><span>'+kwProgress()+' clasificadas</span></div><div class="kwTrack"><i style="width:'+100*kwProgress()/total+'%"></i></div>'+
   '<div class="leaf kwFocus">'+kwMarked(c.text,'banco',ex.kwWide?null:3)+'</div>'+
   row(op('kwExpand',ex.kwWide?'Ver ventana breve (±3)':'Ampliar contexto: oración completa'))+
   '<p class="kwQuestion2">En esta aparición, «banco» designa…</p><div class="kwChoices">'+opts+'</div>'+
   (ex.kwFeedback?tip(esc(ex.kwFeedback)):'')+
   (classified?red('kwNext',pos===total-1?'Recontar los sentidos':'Siguiente concordancia'):'')+
   '<details class="kwHelp"><summary>¿Qué estoy viendo?</summary><p>Una concordancia es una aparición de la forma buscada con su cotexto. La ventana breve muestra hasta tres palabras a cada lado. Ampliar el contexto ayuda a decidir, pero no garantiza una interpretación.</p></details>'
  }
 }
 if(stageName==='result'){
  const counts=kwSenses.map((_,i)=>(ex.kwLabels||[]).filter(x=>x===i).length);
  return {
   prompt:'Tres casos financieros confirmados. ¡Una pieza se nos resiste!',
   html:title+board([metric('Forma banco',total),metric('Entidades financieras confirmadas',counts[0]),metric('Sin resolver',counts[3])])+
   '<div class="leaf kwSummary">'+kwSenses.map((name,i)=>'<div><span>'+esc(name)+'</span><b>'+counts[i]+'</b></div>').join('')+'</div>'+
   '<p><b>Conclusión:</b> seis apariciones de una misma forma no equivalen a seis menciones de un mismo concepto. Hay tres usos financieros identificados y uno indeterminado: en esta muestra el recuento financiero podría ser tres o cuatro.</p>'+
   '<p class="why">En lingüística de corpus, la concordancia facilita la interpretación; la desambiguación exige criterios y contexto. Si un uso no es resoluble, se documenta como indeterminado. La herramienta cuenta formas, no decide por sí sola el significado.</p>'+
   '<details class="kwHelp"><summary>Revisar las seis concordancias clasificadas</summary><div class="kwReview">'+kwCases.map((c,i)=>'<div><p>'+kwMarked(c.text)+'</p><small>'+esc(kwSenses[ex.kwLabels[i]])+'</small></div>').join('')+'</div></details>'+
   red('kwOwn','Explorar mi manuscrito')+row(op('kwRestart','Repetir el caso'))
  }
 }
 const q=ex.query||'',n=ex.kwWindow||5,rows=ex.searched?concordance(doc.texto,q,n):[];
 return {
  prompt:'Ahora es tu manuscrito. No todas las formas tienen varios sentidos.',
  html:'<p>Escribe una forma de tu propio texto y observa sus apariciones. No presupongas que es ambigua: busca evidencias de usos iguales o distintos.</p>'+
  '<label class="kwLabel" for="kwWord">Forma exacta (sin distinguir mayúsculas)</label>'+row(controlWord('kwWord',q,'Forma para buscar')+op('kwSearch','Extraer'))+
  (ex.searched?board([metric('Forma',esc(q)),metric('Apariciones',fmt(rows.length))])+row([2,5,10].map(v=>op('kwWindow','±'+v+' palabras',v,'choice '+(n===v?'on':''))).join(''))+
  kwic(rows)+tip(rows.length?(rows.length===1?'Una concordancia en el manuscrito.':fmt(rows.length)+' concordancias en el manuscrito; se muestran las primeras '+Math.min(rows.length,15)+'.')+' Cambiar la ventana no cambia el recuento.':'La forma no aparece con esta segmentación. Prueba otra forma. Una ausencia en esta muestra no implica ausencia en la lengua.')+
  '<p>Compara los contextos: ¿hay pistas de usos distintos? Para estimar cuántas apariciones corresponden a un sentido habría que anotarlas con criterios explícitos.</p>':'')+
  row(op('kwResults','Volver al resultado del ejemplo'))
 }
}

const demoDocs=[
 {name:'Noticias · 1',cat:'Prensa',text:'El puerto recibió un barco. El puerto anunció nuevas rutas. Un barco atracó.'},
 {name:'Noticias · 2',cat:'Prensa',text:'El puerto abrió sus puertas. El barco llegó al puerto. El puerto crece.'},
 {name:'Noticias · 3',cat:'Prensa',text:'El puerto recibió un barco. El puerto anunció nuevas rutas. Un barco atracó.'},
 {name:'Conversación · 1',cat:'Conversación',text:'Hola, ¿cómo estás? Bien, gracias. Hoy paseo por el puerto.'},
 {name:'Conversación · 2',cat:'Conversación',text:'Hola, ¿vienes luego? Sí, gracias. Tengo tiempo para pasear.'},
 {name:'Conversación · 3',cat:'Conversación',text:'Hola, ¿qué tal? Muy bien, gracias. Voy a casa.'}
];
const tokenList=s=>(s.toLocaleLowerCase('es').match(/[\p{L}\p{N}]+/gu)||[]);
function countList(a){const m=Object.create(null);for(const w of a)m[w]=(m[w]||0)+1;return m}
const pct=(v,n)=>n?(100*v/n).toFixed(1).replace('.',',')+' %':'—';
const rate=(v,n)=>n?fmtRate(1000*v/n)+' ‰':'—';
const metric=(label,v)=>'<div class="measure"><small>'+label+'</small><b>'+v+'</b></div>';
const board=items=>'<div class="measures">'+items.join('')+'</div>';
function controlWord(id,w,label){return '<input id="'+id+'" maxlength="100" aria-label="'+label+'" value="'+esc(w)+'" placeholder="'+label+'">'}
function validWord(id){const v=$(id).value.normalize('NFC').trim().toLocaleLowerCase('es');if(!/^[\p{L}\p{N}]+$/u.test(v)){$(id).setCustomValidity('Introduce una sola forma.');$(id).reportValidity();return null}return v}
function concordance(s,q,n=5){let matches=[...s.matchAll(/[\p{L}\p{N}]+/gu)],out=[];for(let i=0;i<matches.length;i++){if(matches[i][0].toLocaleLowerCase('es')===q){const a=Math.max(0,i-n),b=Math.min(matches.length-1,i+n),mid=matches[i],p=mid.index,k=p+mid[0].length;out.push([s.slice(matches[a].index,p),mid[0],s.slice(k,matches[b].index+matches[b][0].length)])}}return out}
function kwic(rows){return '<div class="leaf kwic">'+(rows.slice(0,15).map(r=>'<div><span>'+esc(r[0])+'</span><mark>'+esc(r[1])+'</mark><span>'+esc(r[2])+'</span></div>').join('')||'No hay concordancias de esa forma.')+'</div>'}
function grams(n){const m=Object.create(null);for(const [a,b] of doc.oraciones.conAbreviaturas){const list=tokenList(doc.texto.slice(a,b));for(let i=0;i+n<=list.length;i++){const k=list.slice(i,i+n).join(' ');m[k]=(m[k]||0)+1}}return top(m,8)}
function statsTable(rows){return '<div class="leaf compact">'+(rows.map(([w,n],i)=>'<div class="stat"><i style="width:'+(rows[0][1]?100*n/rows[0][1]:0)+'%"></i><b>'+esc(w)+'</b><strong>× '+fmt(n)+'</strong></div>').join('')||'No hay piezas suficientes.')+'</div>'}
function extraDraw(){
 let html='',prompt='';
 switch(idx){
 case 5: return kwGuideDraw();
 case 6:{
 prompt='Las flexiones engañan a quienes cuentan. ¿Y si las coso juntas?';
 const choices=rank.slice(0,35),chosen=ex.manual.map(i=>choices[i]).filter(Boolean),sum=chosen.reduce((a,x)=>a+x[1],0);
 html='<p>Selecciona dos o más formas que quieras agrupar para un mismo lema o concepto. Tú decides si son lingüísticamente equivalentes.</p><div class="bits">'+choices.map(([w,n],i)=>op('groupPick',esc(w)+' ×'+fmt(n),i,ex.manual.includes(i)?'on':'')).join('')+'</div>'+
 board([metric('Formas agrupadas',chosen.length),metric('Apariciones reunidas',fmt(sum))])+red('groupMerge','Coser las formas')+row(op('groupDemo','Caso: volcán / volcanes'))+
 (ex.groupDemo?tip('En «El volcán duerme. Los volcanes despiertan», volcán y volcanes son dos formas y un lema. En cambio, «vino» puede ser un sustantivo o una forma de venir. Agrupar automáticamente por parecido puede mezclar lemas.'):'')+
 (ex.merged?tip('La suma de apariciones del grupo es '+fmt(sum)+'. La decisión produce un nuevo recuento. El manuscrito conserva sus '+fmt(words.length)+' tokens. Revisa las concordancias para justificar tu grupo.'):'')+
 (choices.length<2?tip('Tu manuscrito tiene menos de dos formas; usa el caso de ejemplo.'):'');
 break}
 case 7:{
 prompt='A veces las palabras viven pegadas. Si las separas, las destruyes.';
 const n=ex.gramN||1,rows=n===1?rank.slice(0,8):grams(n);
 html='<p>Compara formas aisladas con secuencias de dos y tres formas consecutivas dentro de las oraciones.</p>'+row([1,2,3].map(i=>op('gram',i+' '+(i===1?'forma':'formas'),i,'choice '+(i===n?'on':''))).join(''))+statsTable(rows)+
 tip(n===1?'El recuento de unigramas pierde las asociaciones con las palabras vecinas.':n===2?'Los bigramas conservan dos formas contiguas. Una frecuencia alta puede indicar una expresión recurrente, aunque también un patrón gramatical.':'Los trigramas conservan más contexto y suelen tener menos repeticiones. No cruzamos los límites de oración detectados por el taller.')+
 (done?tip('Eliminar palabras vacías antes de contar secuencias puede fabricar vecindades inexistentes. «Cambio de clima» no contiene el bigrama «cambio clima».'):'');
 break}
 case 8:{
 prompt='Un fragmento pequeño parece más variado. Cuidado con la trampa.';
 const N=words.length,k=Math.min(ex.n,N),first=words.slice(0,k),last=words.slice(N-k),u=new Set(first).size,v=new Set(last).size;
 html='<p>La riqueza léxica básica (TTR) divide los tipos distintos entre el total de tokens. Varía al cambiar la longitud de la muestra.</p>'+row([10,30,100,300].filter((x,i,a)=>i===0||x<=N).map(n=>op('length',Math.min(n,N)+' tokens',n,'choice '+(k===Math.min(n,N)?'on':''))).join('')+op('length','Completo',N,'choice '+(k===N?'on':'')))+
 board([metric('Primeros '+fmt(k),pct(u,k)),metric('Últimos '+fmt(k),pct(v,k)),metric('Texto completo',pct(distinct,N))])+tip('Inicio: '+u+' tipos de '+k+' tokens. Final: '+v+' tipos de '+k+' tokens. Completo: '+distinct+' tipos de '+N+' tokens.')+
 '<p>Compara este resultado con el texto entero. Al acumular tokens suelen reaparecer formas que ya habíamos visto. Comparar textos con longitudes muy dispares mediante TTR puede ser engañoso.</p>'+
 (N<2?red('lengthDemo','Ver caso de ejemplo'):red('lengthDemo','Ver la trampa con un ejemplo'))+
 (ex.lengthDemo?tip('«luz sombra», 2 tipos / 2 tokens = 100 %. «luz sombra luz sombra», 2 tipos / 4 tokens = 50 %. La variedad de formas es idéntica. La tasa cambia. Compara muestras de igual tamaño o usa una medida que controle la longitud.'):'');
 break}
 case 9:{
 prompt='¡Un corpus hinchado! Hay tejidos repetidos.';
 const docs=demoDocs.filter((d,i)=>!(ex.filtered&&i===2)&&(!ex.full||d.cat==='Prensa'));
 const ds=docs.map(d=>({...d,t:tokenList(d.text)})),all=ds.flatMap(d=>d.t),m=countList(all),w=ex.sampleWord||'puerto',c=m[w]||0;
 html='<p>Quieres estudiar español cotidiano. Estas son seis muestras simuladas de dos registros. Una noticia está duplicada.</p><div class="leaf compact">'+ds.map(d=>'<div class="stat"><b>'+esc(d.name)+'</b><strong>'+((countList(d.t)[w]||0))+' × '+esc(w)+'</strong></div>').join('')+'</div>'+
 row(op('sampleTerm','puerto',0,'choice '+(w==='puerto'?'on':''))+op('sampleTerm','hola',1,'choice '+(w==='hola'?'on':'')))+
 board([metric('Apariciones',c),metric('Por mil',rate(c,all.length)),metric('Documentos con la forma',ds.filter(d=>d.t.includes(w)).length+'/'+ds.length)])+
 row(op('dedup',ex.filtered?'Restituir duplicado':'Arrancar texto duplicado')+op('strata',ex.full?'Incluir conversación':'Conservar solo prensa'))+
 tip('Los recuentos se calculan sobre estas muestras simuladas. El corpus contiene '+ds.length+' documentos y '+all.length+' tokens. Cambiar la composición afecta al denominador y a la distribución.')+
 (done?'<p>Un corpus grande puede seguir sesgado. El diseño de corpus depende de la población lingüística que se pretende estudiar. Equilibrar registros, controlar duplicados y mirar la dispersión ayuda a interpretar frecuencias.</p>':'');
 break}
 case 10:{
 prompt='Dime con quién lo comparas y te diré qué destaca.';
 const refs=[{name:'Noticia',text:T.R},{name:'Volcanes',text:T.A},{name:'Quijote',text:T.L},{name:'Neologismos',text:T.N}],r=refs[ex.source],rw=tokenList(r.text),rm=countList(rw),n=words.length,m=rw.length;
 const ratios=rank.filter(x=>x[1]>=2).map(([w,a])=>{let b=rm[w]||0;return {w,a,b,ar:1000*a/n,br:1000*b/m,ratio:(1000*a/n+1)/(1000*b/m+1)}}).sort((a,b)=>b.ratio-a.ratio||b.a-a.a).slice(0,6);
 html='<p>Busca formas relativamente más frecuentes en tu texto que en una referencia. Cambia la referencia y observa el resultado.</p>'+row(refs.map((o,i)=>op('reference',o.name,i,'choice '+(i===ex.source?'on':''))).join(''))+
 '<div class="leaf compact reference"><table><thead><tr><th>Forma</th><th>Tu texto ‰</th><th>Ref. ‰</th><th>Cociente</th></tr></thead><tbody>'+ratios.map(x=>'<tr><td>'+esc(x.w)+'</td><td>'+fmtRate(x.ar)+'</td><td>'+fmtRate(x.br)+'</td><td>'+x.ratio.toFixed(2)+'</td></tr>').join('')+'</tbody></table>'+(ratios.length?'':'No hay formas repetidas al menos dos veces.')+'</div>'+
 tip('Índice ilustrativo: (frecuencia por mil propia + 1) / (frecuencia por mil de referencia + 1). El +1 evita dividir por cero. Mostramos hasta seis formas con al menos dos apariciones propias.')+
 (done?'<p>El cociente mide contraste descriptivo. No es una prueba de significación ni demuestra que una palabra sea exclusiva del texto. Una referencia de otro tema o género puede producir un contraste artificial.</p>':tip('Prueba al menos dos referencias. Son textos pequeños para experimentar, no corpus representativos.'));
 break}
 case 11:{
 prompt='He arrancado unas palabras pequeñas. Mira lo que he hecho al significado.';
 const test='El paciente no tiene fiebre. El médico no recomienda operar. El tratamiento es para el dolor.';
 const toks=tokenList(test),excluded=new Set(['el','la','para','es','no']),keep=ex.negKeep,filtered=ex.negDone?toks.filter(x=>!excluded.has(x)||(keep&&x==='no')):toks;
 html='<p>En una tarea de extracción temática puede interesar eliminar formas frecuentes. En un análisis de informes clínicos la negación es esencial.</p><div class="leaf"><b>Informe simulado</b><p>'+esc(test)+'</p></div>'+
 '<div class="bits">'+filtered.map((w,i)=>'<span class="paperbit">'+esc(w)+'</span>').join('')+'</div>'+row(op('negative','Extirpar palabras de la lista',0)+op('negative','Conservar «no»',1))+
 tip(ex.negDone?(keep?'Has preservado la negación. El resultado sigue siendo una bolsa o secuencia reducida de palabras, no un informe completo.':'¡El filtro ha eliminado «no» dos veces! El informe podría interpretarse como si hubiera fiebre y se recomendara operar.'):'La lista simulada incluye «el», «la», «para», «es» y «no». Observa las consecuencias.')+
 (done?'<p>Las listas de exclusión deben adaptarse a la pregunta de investigación. Para concordancias, negación, expresiones pluriverbales o estilometría, conservar estas formas puede ser decisivo.</p>':'');
 break}
 }
 return {html,prompt}
}
function frame(sheet,n){
 actor.style.opacity='1';
 actor.style.backgroundImage='var(--'+sheet+')';
 actor.style.backgroundPosition=(n%2?'100%':'0%')+' '+(n>=2?'100%':'0%');
}
function breath(force=.7,delay=0){
 play('noise',890,430,.48,.13*force,delay,1.1);
 play('noise',2700,850,.33,.083*force,delay+.025,.85)
}
function sigh(){breath(.67);play('triangle',113,79,.28,.038,.045)}
function chuckle(){
 for(let k=0;k<3;k++){
  const t=k*.145;
  play('noise',750+Math.random()*180,440,.17,.073,t,1.6);
  play('triangle',121-k*7,92-k*4,.10,.045,t+.015);
 }
}
function wrongFace(){frame('reaction',0);sigh();play('triangle',110,67,.28,.15);sayFixed('Mira las piezas. Inténtalo otra vez.')}
function pleased(){frame('reaction',1);chink(1);if(Math.random()<.35)chuckle();resultVoice()}
// A drip has a soft liquid impact followed by the resonant air bubble.
function drip(delay=0,force=.7){
 if(!wet)return;
 const pitch=230+Math.random()*580;
 play('noise',1400+Math.random()*1800,410,.095,.15*force,delay,2.1);
 play('noise',380+Math.random()*260,95,.21,.23*force,delay+.018,3);
 play('sine',pitch*.72,pitch,.095,.13*force,delay+.012);
 play('sine',pitch*.62,pitch*.34,.13,.12*force,delay+.049);
}
function drips(n=5,spread=.58,force=.55){
 if(!wet)return;
 for(let k=0;k<n;k++)drip((k+(Math.random()*.61))/n*spread,force*(.55+Math.random()*.6));
}
function splash(force=1){
 if(!wet)return;
 play('triangle',112,32,.24,.31*force);
 play('noise',3800,760,.17,.42*force,0,.8);
 play('noise',630,92,.43,.48*force,.012,1.05);
 for(let k=0;k<15;k++){
  const t=k*.023+Math.random()*.043;
  play('noise',400+Math.random()*1700,135+Math.random()*280,.13+Math.random()*.1,.16*force,t,2.7);
 }
 drips(8,.58,.7*force);
}
function rip(force=1){
 // Irregular broadband paper fibres with a lower, wet pull underneath.
 for(let k=0;k<16;k++){
  const t=.015*k+Math.random()*.018;
  play('noise',1500+Math.random()*4200,600+Math.random()*750,.07+Math.random()*.1,(.13+Math.random()*.12)*force,t,1.0+Math.random()*1.7);
 }
 play('noise',720,100,.32,.27*force,0,1.2);
 if(wet){play('noise',430,135,.31,.25*force,.05,2.9);drips(4,.4,.5*force)}
}
function pull(force=1){
 play('noise',2250,540,.2,.11*force,0,1.9);
 if(!wet)return;
 play('noise',390,145,.39,.30*force,0,2.8);
 for(let k=0;k<7;k++){
  let t=k*.052+Math.random()*.018;
  play('sine',100+Math.random()*140,95+Math.random()*160,.095,.10*force,t);
  play('noise',540+Math.random()*450,125,.16,.17*force,t,3.8);
 }
 drip(.28,.65*force);
}
function wring(force=1){
 play('noise',2600,720,.26,.16*force,0,2);
 play('triangle',113,51,.29,.19*force);
 if(wet){
  for(let k=0;k<10;k++){const t=k*.036;play('noise',500+Math.random()*800,90,.22,.21*force,t,2.7)}
  drips(6,.44,.55*force)
 }
}
function slosh(force=1){
 chink(0);
 if(!wet)return;
 play('noise',250,950,.2,.18*force,0,2.1);
 play('noise',810,135,.34,.28*force,.065,1.7);
 for(let k=0;k<6;k++)drip(k*.055,.43*force);
}
function seam(){
 play('noise',3600,1100,.11,.14,0,2.9);
 play('noise',1900,400,.14,.12,.08,1.4);
 if(wet){pull(.55);drips(2,.35,.45)}
}
const actCount={};
const bonusIndex={extract:0,press:1,tear:2,jar:3};
const acts={
 extract:{label:'Voy a sacar las apariciones con las pinzas.',frames:[180,270,300],sounds:[()=>{rustle();chink(1)},()=>pull(.84),()=>{splash(.55);drip(.19,.62)},()=>drips(4,.62,.48)]},
 press:{label:'¡Que salga toda la tinta!',frames:[230,330,390],sounds:[()=>{rustle();wring(.5)},()=>wring(.92),()=>splash(1),()=>drips(7,.85,.58)]},
 tear:{label:'Voy a desgarrar esta muestra.',frames:[220,280,330],sounds:[rustle,()=>pull(.75),()=>{rip(1);splash(.62)},()=>drips(5,.72,.52)]},
 jar:{label:'Separo y etiqueto las muestras.',frames:[210,260,320],sounds:[()=>chink(0),()=>slosh(.7),()=>slosh(.85),()=>drips(3,.5,.5)]},
 stitch:{label:'Voy a unir estas piezas.',frames:[190,265,280],sounds:[rustle,seam,()=>{pull(.65);chink(1)},()=>drips(4,.60,.44)]}
};
async function operation(kind,callback){
 if(busy)return;
 busy=true;stage.classList.add('busy');$('play').inert=true;
 const mode=acts[kind]?kind:'extract',a=acts[mode];
 const repeat=actCount[mode]=(actCount[mode]||0)+1;
 stopVoice();
 try{
  say(a.label);
  if(motion){
   for(let j=0;j<4;j++){
    if(j===3&&repeat%3===0&&mode==='extract')frame('extraArt',0);else frame(mode,j);a.sounds[j]();
    if(j===1&&['tear','press','extract'].includes(mode))breath(.7);if(j===3&&(mode==='press'||mode==='tear'))sigh();
    if(j<3)await wait(a.frames[j]);
   }
  }else{
   frame(mode,3);
   a.sounds[1]();a.sounds[3]();
  }
  callback();revealMobileResult();resultVoice();
 }finally{busy=false;stage.classList.remove('busy');$('play').inert=false}
}

async function extraAction(key,i){
 switch(key){
 case 'kwDemo':
  await operation('extract',()=>{ex.kwStage='classify';ex.kwAt=0;ex.kwWide=false;ex.kwLabels=[];ex.kwFeedback='';ex.kwTried=null;draw()});break;
 case 'kwExpand':
  ex.kwWide=!ex.kwWide;ex.kwTried=null;if(ex.kwLabels[ex.kwAt]===undefined)ex.kwFeedback='';draw();break;
 case 'kwClass':{
  if(ex.kwStage!=='classify'||ex.kwLabels[ex.kwAt]!==undefined||i<0||i>3)return;
  const c=kwCases[ex.kwAt];
  ex.kwTried=i;
  if(c.needMore&&!ex.kwWide){
   ex.kwFeedback='La ventana breve no aporta suficiente información. Amplía el contexto antes de decidir.';
   ex.kwTried=null;
  }else if(i!==c.label){
   ex.kwFeedback=c.label===3?'¿Qué pista permite distinguir asiento de entidad financiera? Aquí no hay suficiente información.':'Esa interpretación no está respaldada por las palabras próximas. Lee la concordancia y vuelve a probar.';
   play('noise',520,270,.14,.08);
  }else{
   ex.kwLabels[ex.kwAt]=i;ex.kwTried=null;ex.kwFeedback=c.clue;chink(1);
  }
  draw();break;
 }
 case 'kwNext':
  if(ex.kwLabels[ex.kwAt]===undefined)return;
  if(ex.kwAt===kwCases.length-1){
   await operation('jar',()=>{ex.kwStage='result';correct('Concordancias: 6 apariciones de banco; 3 usos financieros identificados, 1 asiento, 1 agrupación de peces y 1 indeterminado. La frecuencia de la forma no es la frecuencia del sentido.');draw();save()});
  }else{ex.kwAt++;ex.kwWide=false;ex.kwFeedback='';ex.kwTried=null;draw();revealMobileResult()}
  break;
 case 'kwOwn':
  ex.kwStage='own';ex.searched=false;ex.query=kwGuideDefault();ex.kwWindow=5;draw();revealMobileResult();break;
 case 'kwSearch':{
  const w=validWord('kwWord');if(!w)return;
  await operation('extract',()=>{ex.kwStage='own';ex.query=w;ex.searched=true;draw()});break;
 }
 case 'kwWindow':ex.kwWindow=i;draw();break;
 case 'kwResults':ex.kwStage='result';draw();revealMobileResult();break;
 case 'kwRestart':ex.kwStage='start';ex.kwLabels=[];ex.kwAt=0;ex.kwWide=false;ex.kwFeedback='';ex.kwTried=null;done=false;draw();revealMobileResult();break;
 case 'groupPick':ex.manual=ex.manual.includes(i)?ex.manual.filter(x=>x!==i):[...ex.manual,i];ex.merged=false;done=false;draw();chink(i%4);break;
 case 'groupMerge':if(ex.manual.length<2){say('Elige al menos dos formas para reunir.');wrongFace();return}await operation('stitch',()=>{ex.merged=true;correct('Agrupación manual: '+ex.manual.map(j=>rank[j][0]).join(' + ')+'. Requiere justificación lingüística.');draw();save()});break;
 case 'groupDemo':await operation('stitch',()=>{ex.groupDemo=true;correct('Casos de flexión y homografía: volcán/volcanes y vino.');draw();save()});break;
 case 'gram':await operation(i===1?'extract':'stitch',()=>{ex.gramN=i;(ex.gramSeen??=new Set()).add(i);if(ex.gramSeen.size>=2)correct('Comparadas secuencias de '+[...ex.gramSeen].join(', ')+' formas.');draw();save()});break;
 case 'length':await operation('tear',()=>{ex.n=i;draw()});break;
 case 'lengthDemo':ex.lengthDemo=true;correct('TTR comparada con distintas longitudes; controlar tamaño de muestra.');pleased();draw();save();break;
 case 'sampleTerm':ex.sampleWord=i?'hola':'puerto';draw();chink(i);break;
 case 'dedup':await operation('tear',()=>{ex.filtered=!ex.filtered;correct('Se comprobó cómo afecta un duplicado al recuento y a la dispersión.');draw();save()});break;
 case 'strata':await operation('jar',()=>{ex.full=!ex.full;correct('Se comprobó el efecto de modificar los registros de la muestra.');draw();save()});break;
 case 'reference':await operation('jar',()=>{ex.source=i;(ex.refSeen??=new Set()).add(i);if(ex.refSeen.size>=2)correct('Se contrastó el manuscrito frente a '+ex.refSeen.size+' referencias de muestra.');draw();save()});break;
 case 'negative':await operation(i?'stitch':'press',()=>{ex.negDone=true;ex.negKeep=Boolean(i);(ex.negSeen??=new Set()).add(i);if(ex.negSeen.size>=2)correct('Se comparó una lista con y sin negación.');draw();save()});break;
 }
}

function pose(n){if(n<0){actor.style.opacity='0';return}frame('prep',Math.min(3,n))}
const voiceSupported='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
let voiceOn=voiceSupported&&load('inciso-voice-white',false),voiceURI=load('inciso-voice-choice',''),currentSpeech=null;
const voiceIntro=[
 'Acércate. Antes de cortar, averigua qué cuenta como un carácter.',
 'Una cuchilla distinta deja piezas distintas. Prueba dos formas de segmentar.',
 'Mira las repeticiones. Cuenta las formas diferentes y sus apariciones.',
 'Voy a retirar algunas palabras. Observa qué desaparece.',
 'Dos especímenes de distinto tamaño requieren una escala común.',
 'El recuento dice seis apariciones de banco. ¿Cuántas designan una entidad financiera? Extrae sus concordancias para averiguarlo.',
 '¿Son realmente de la misma familia? Decide qué formas podrías agrupar.',
 'Hay palabras que viven juntas. Examina las secuencias.',
 'El tamaño de la muestra cambia la riqueza que observamos.',
 'Cuidado. Un documento duplicado puede deformar tus conclusiones.',
 '¿Qué palabras destacan? Depende de la muestra con la que las compares.',
 'Hasta una palabra pequeña puede cambiar el significado. Presta atención a la negación.'
];
const voiceExplain=[
 'El espacio también cuenta. Algunas letras necesitan más de un byte en UTF ocho. Si cambia la codificación, las tildes pueden corromperse.',
 'El recuento depende de cómo definas el token. Dos estudios deben segmentar de manera compatible para comparar sus cifras.',
 'Los tokens son apariciones. Los tipos son formas diferentes. Una palabra repetida añade tokens, pero no nuevos tipos.',
 'Las palabras funcionales también aportan información. Aplica la lista de exclusión según la pregunta que quieras resolver.',
 'Divide las apariciones entre el total de tokens y después multiplica por mil. Así controlamos una parte del efecto del tamaño.',
 'Lee las palabras vecinas. Si la ventana es demasiado breve, amplía el contexto. No fuerces una interpretación sin evidencias.',
 'Agrupar flexiones puede recuperar un lema. El parecido gráfico por sí solo no garantiza que las formas tengan el mismo significado.',
 'Las secuencias de dos o tres formas conservan parte del contexto. Quitar palabras antes de contarlas puede inventar asociaciones.',
 'La tasa de tipos entre tokens depende de la longitud. Compara muestras de igual tamaño o controla ese efecto.',
 'El volumen y la representatividad son cuestiones distintas. Los duplicados y los registros pueden alterar tanto el recuento como su distribución.',
 'Un corpus de referencia distinto cambia el contraste. Una frecuencia relativa alta no demuestra por sí sola que la diferencia sea significativa.',
 'Si eliminas la negación, el significado puede cambiar. La lista de exclusión debe responder a tu pregunta lingüística.'
];
function spanishVoices(){
 if(!voiceSupported)return [];
 return speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('es')).sort((a,b)=>{
 const score=v=>(v.lang.toLowerCase()==='es-es'?10:0)+(v.localService?4:0)+(/pablo|jorge|juan|diego|álvaro|alvaro|carlos|antonio|raul|raúl/i.test(v.name)?6:0);
 return score(b)-score(a);
 });
}
function selectedVoice(){const vs=spanishVoices();return vs.find(x=>x.voiceURI===voiceURI)||vs[0]}
function voiceStatus(msg){const el=$('voiceStatus');if(el)el.textContent=msg}
function stopVoice(){if(voiceSupported)speechSynthesis.cancel();currentSpeech=null}
function sayFixed(msg,manual=false){
 if(!voiceSupported||(!voiceOn&&!manual)||!msg)return;
 stopVoice();
 try{
  const v=selectedVoice(),u=new SpeechSynthesisUtterance(msg);
  if(v){u.voice=v;u.lang=v.lang}else u.lang='es-ES';
  u.rate=.88;u.pitch=.79;u.volume=.96;
  currentSpeech=u;
  u.onstart=()=>{if(currentSpeech===u)voiceStatus('Reproduciendo la voz de prueba…')};
  u.onend=()=>{if(currentSpeech===u){currentSpeech=null;voiceStatus('Prueba terminada. Activa la voz si te convence.')}};
  u.onerror=()=>{if(currentSpeech===u){currentSpeech=null;voiceStatus('No se pudo reproducir una voz. Prueba otra voz española disponible o abre el juego en tu navegador habitual.')}};
  speechSynthesis.speak(u);
 }catch(e){voiceStatus('El navegador no ha podido reproducir la voz.')}
}
function updateVoiceButton(){let b=stage.querySelector('[data-do=voiceSettings]');if(!b)return;b.setAttribute('aria-pressed',String(voiceOn));b.classList.toggle('on',voiceOn);b.title=voiceOn?'Voz del profesor activada':'Probar voz del profesor'}
function voiceSettings(){
 stopVoice();
 const vs=spanishVoices(),sel=selectedVoice();
 dialog('<div id="voicePanel"><h2>Voz del profesor</h2><p>Escucha una prueba antes de activar la voz. La calidad depende de las voces españolas instaladas en tu navegador o sistema.</p>'+
 (voiceSupported?'<label for="voiceChoice">Voz en español</label><div class="row"><select id="voiceChoice" aria-label="Voz en español">'+(vs.length?vs.map(v=>'<option value="'+esc(v.voiceURI)+'" '+(sel?.voiceURI===v.voiceURI?'selected':'')+'>'+esc(v.name)+' · '+esc(v.lang)+'</option>').join(''):'<option value="">Voz predeterminada (español)</option>')+'</select></div>'+row(op('voiceTest','Escuchar prueba')+op('voiceEnable',voiceOn?'Desactivar voz':'Activar voz en las pruebas')):'<p>Este navegador no dispone de síntesis de voz. Los subtítulos y los efectos del juego siguen disponibles.</p>')+
 '<p id="voiceStatus" role="status">'+(voiceSupported&&!vs.length?'Aún no aparecen voces españolas en la lista. Puedes probar la predeterminada; su disponibilidad depende del sistema.':'La voz se activa solo si tú lo decides.')+'</p>'+
 op('dismiss','Volver al taller','','link')+'</div>');
 updateVoiceButton()
}
if(voiceSupported)speechSynthesis.addEventListener('voiceschanged',()=>{if($('voicePanel')&&$('modal').open&&!currentSpeech)voiceSettings()});
function introVoice(){if(idx>=0&&idx<voiceIntro.length)sayFixed(voiceIntro[idx]);else if(idx===titles.length&&solved.size===titles.length)sayFixed('El paciente ha sobrevivido. Has terminado las doce disecciones.')}
function resultVoice(){if(idx>=0&&idx<voiceExplain.length)sayFixed(voiceExplain[idx])}

function say(s){line.textContent='«'+s+'»'}
async function chop(callback){
 if(busy)return;
 busy=true;stage.classList.add('busy');$('play').inert=true;
 stopVoice();
 try{
  say('Escucha cómo se abre el manuscrito.');
  if(motion){
   frame('prep',0);rustle();await wait(190);
   frame('prep',1);play('noise',3500,1120,.16,.13);await wait(170);
   frame('prep',2);await wait(120);
   frame('prep',3);breath(.8);await wait(270);
   play('noise',850,4300,.16,.20);
   frame('whitecut',0);thud();await wait(115);
   frame('whitecut',1);splash(1.05);await wait(385);
   frame('whitecut',2);wring(.57);drips(6,.45,.65);await wait(450);
  }else{thud();splash(.65)}
  frame('whitecut',3);drips(6,.80,.62);sigh();
  callback();revealMobileResult();resultVoice();
 }finally{busy=false;stage.classList.remove('busy');$('play').inert=false}
}
function meter(){
 $('meter').textContent=fmt([...paper.value.normalize('NFC')].length)+' caracteres';stage.querySelector('[data-do=empty]').hidden=!paper.value;$('warn').textContent='';
 Array.from($('jars').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sample)))
}
function revealMobileResult(){const p=$('play');if(p&&getComputedStyle(p).overflowY==='auto')p.scrollTop=0;}
function resetStageScroll(){const p=$('play');if(p)p.scrollTop=0;window.scrollTo(0,0)}
function home(){stopVoice();idx=-1;pose(-1);$('foyer').hidden=false;panel.hidden=true;meter();say('Tú traes las palabras. Yo pongo la cuchilla.');resetStageScroll()}
paper.oninput=()=>{sample=-1;meter();pose(-1);say('Cuando termines, pon el manuscrito sobre la mesa.')};
$('importer').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>1000000)throw Error('Elige un archivo de menos de 1 MB.');let buf=await f.arrayBuffer(),note='';try{paper.value=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{paper.value=new TextDecoder('windows-1252').decode(buf);note='Leído como Windows-1252. Comprueba las tildes.'}sample=-1;meter();$('warn').textContent=note;rustle();pose(0);say('Ya tengo tu manuscrito. ¿Procedemos?')}catch(x){$('warn').textContent=x.message}e.target.value=''};
const op=(k,t,i='',cls='choice')=>`<button data-do="${k}" data-i="${i}" class="${cls}">${t}</button>`;
const red=(k,t)=>op(k,icon('scissors')+t,'','bloody');
function dialog(html){$('info').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function help(){dialog(`<h2>En la imprenta</h2><p>Escribe un texto, importa un archivo o elige un frasco. Sigue las instrucciones del profesor Inciso en doce pruebas. Puedes repetirlas y cambiar de prueba en el índice.</p><p>El laboratorio abre el taller original con tu texto, su glosario y sus apuntes. El navegador guarda el progreso localmente cuando lo permite.</p><div class="row">${op('motion',motion?'Reducir movimiento':'Activar movimiento')}${op('wet',wet?'Corte húmedo ✓':'Corte seco ✓')}</div>${op('dismiss','Volver al taller','','link')}`)}
function begin(restored){
 let txt=paper.value.normalize('NFC');if(!txt.trim()){$('warn').textContent='Escribe un texto o elige uno de los cuatro frascos.';paper.focus();return}
 if(txt.length>200000){$('warn').textContent='El texto supera el límite del taller. Elige un fragmento de hasta 200.000 unidades UTF-16.';return}
 doc=Processor.process({nombre:sample<0?'Mi texto':names[sample],texto:txt});
 words=doc.tokens[1].map(([a,b])=>txt.slice(a,b).toLocaleLowerCase('es'));rank=top(doc.tipos[1],Infinity);distinct=rank.length;
 solved=new Set(restored?.solved||[]);marks=restored?.marks||[];second=sample===0?1:0;chosenWord='';
 go(restored?.idx??0)
}
function save(){const h={text:doc.texto,sample,idx,solved:[...solved],marks};if(store('inciso-game-white-v4',h))resumeLink()}
function resumeLink(){const h=load('inciso-game-white-v4',null);$('continue').innerHTML=h?.text?op('resumeGame',`Continuar · ${titles[h.idx]||'Informe final'}`,'','link'):''}
function go(i){stopVoice();
 order=Math.floor(Math.random()*3);idx=i;panel.hidden=false;$('foyer').hidden=true;done=false;seen=new Set();hideStops=false;rule=0;guess='';resetExtra();pose(0);draw();resetStageScroll();save();introVoice()
}
function excerpt(){return `<div class="leaf">${esc([...doc.texto].slice(0,310).join(''))}${doc.chars>310?'…':''}</div>`}
function pieces(list){
 return `<div class="bits">${list.slice(0,48).map((w,j)=>`<button data-do="bit" data-i="${j}" style="--n:${j}" title="Examinar">${esc(w===' '?'␣':w==='\n'?'↵':w==='\t'?'⇥':w)}</button>`).join('')}</div>`
}
const tip=s=>`<div class="tip" role="status">${s}</div>`;
const row=inner=>`<div class="row">${inner}</div>`;
function correct(s){done=true;solved.add(idx);marks[idx]=s}
function quiz(options,truth){answer=String(truth);return row(options.map((s,i)=>op('guess',esc(s),i,`choice ${guess===String(s)?(done?'correct':'wrong'):''}`)).join(''))+tip(guess&&!done?'Esa respuesta no encaja. Mira las piezas y prueba otra vez.':'')}
function draw(){
 let html='',prompt='',t=doc.texto;
 if(idx===0){
 if(!done){prompt='Antes de cortar, dime… ¿también cuentan los espacios?';html=`<p>Separa el texto en caracteres. Busca después un espacio o una tilde entre los recortes.</p>${excerpt()}${red('cut','Cortar en caracteres')}`}
 else{prompt='Toca un recorte. Incluso el silencio ocupa sitio.';html=`<p><b>${fmt(doc.chars)} caracteres</b> y <b>${fmt(doc.bytesUTF8)} bytes</b> en UTF-8. Contamos puntos de código tras normalizar a NFC.</p>${pieces([...t])}${tip('Primeros '+Math.min(doc.chars,48)+' caracteres. El símbolo ␣ representa un espacio. Un carácter puede ocupar más de un byte. Si se interpreta un archivo con otra codificación, las tildes pueden corromperse.')}`}
 }
 if(idx===1){
 prompt=seen.size<2?'Elige dos cuchillas. Quiero ver qué sobrevive a cada corte.':'¿Ves? Cambiar la regla puede cambiar el recuento.';
 html='<p>Aplica dos reglas distintas al mismo manuscrito.</p>'+row(['Espacios','Letras y cifras','Con signos'].map((x,i)=>op('slice',x+(seen.has(i)?' · '+fmt(doc.tokens[i].length):''),i,'choice '+(seen.has(i)&&i===rule?'on':''))).join(''))+(seen.size?pieces(doc.tokens[rule].slice(0,48).map(([a,b])=>t.slice(a,b)))+tip(['Bloques sin espacios. La puntuación queda pegada.','Secuencias de letras y números. Los signos quedan fuera.','Regla didáctica del taller. Separa signos y algunos segmentos de «al», «del» y «dámelo». No es un análisis morfológico completo.'][rule]+' Se muestran hasta 48 piezas.') :excerpt())
 }
 if(idx===1&&done)html+=tip('La unidad de recuento depende de tu regla. Los resultados de dos estudios solo son comparables si segmentan de manera compatible. Decide cómo tratar guiones, cifras, abreviaturas y signos según tu pregunta.');
 if(idx===2){
 const sub=words.slice(0,12),n=new Set(sub).size;
 prompt='Cuenta las formas distintas. Si una se repite, dame una sola copia.';
 html='<p>Usamos letras y cifras en minúsculas. ¿Cuántos tipos hay en estas '+sub.length+' piezas?</p>'+pieces(sub)+quiz([n,n>1?n-1:n+2,n+1].map((v,j,arr)=>arr[(j+order)%3]),n);
 if(done)html+=tip(`En el fragmento hay ${sub.length} tokens y ${n} tipos. En todo el texto, ${fmt(words.length)} tokens y ${fmt(distinct)} tipos. La frecuencia de una forma cuenta apariciones. La diversidad de tipos cuenta formas diferentes; son dos dimensiones distintas.`)
 }
 if(idx===3){
 const shown=rank.filter(([w])=>!hideStops||!T.STOP.includes(w)).slice(0,5);
 prompt=done?'¿Cambió el primer puesto? El filtro también toma decisiones.':'Saca de la lista las palabras vacías. Veamos qué queda.';
 html='<p>Compara las cinco formas más frecuentes antes y después de aplicar la lista de exclusión del taller.</p><div class="leaf">'+(shown.map(([w,n])=>`<div class="stat"><i style="width:${n/shown[0][1]*100}%"></i><b>${esc(w)}</b><strong>× ${fmt(n)}</strong></div>`).join('')||'No quedan formas en esta lista.')+'</div>'+red('filter',hideStops?'Restituir las palabras':'Retirar palabras vacías')+tip(hideStops?'Se han ocultado '+rank.filter(([w])=>T.STOP.includes(w)).length+' formas distintas. El texto sigue intacto. Un filtro cambia lo que vemos; las formas funcionales también pueden ser información valiosa.':'Recuento por formas en minúsculas, sin signos.')
 }
 if(idx===4){
 const d=Processor.process({texto:T[codes[second]]}),w=chosenWord||((doc.tipos[1].que&&d.tipos[1].que)?'que':rank.find(([x])=>d.tipos[1][x])?.[0]||rank[0]?.[0]||'que');
 const a=doc.tipos[1][w]||0,b=d.tipos[1][w]||0,n=words.length,m=d.tokens[1].length,truth=a*m===b*n?'Igual':a*m>b*n?'Texto A':'Texto B';
 prompt='Pon ambas muestras en la misma escala. ¿Cuál gana ahora?';
 html='<p>¿En qué texto es mayor la frecuencia por mil de la forma elegida? A es tu manuscrito. Elige B.</p>'+row(`<input id="wordGame" aria-label="Forma que comparar" value="${esc(w)}"><select id="otherGame" aria-label="Texto B">${names.map((x,i)=>`<option value="${i}" ${i===second?'selected':''}>${x}</option>`).join('')}</select>`+op('compare','Aplicar'))+`<div class="leaf">A · ${a} de ${fmt(n)} tokens${done?' = '+fmtRate(1000*a/n)+' ‰':''}\nB · ${b} de ${fmt(m)} tokens${done?' = '+fmtRate(1000*b/m)+' ‰':''}</div>`+(n?quiz(['Texto A','Igual','Texto B'],truth):tip('Tu texto no tiene letras ni cifras. La tasa no se puede calcular.'))+(done?tip('Apariciones ÷ tokens de letras y cifras × 1.000. Un corpus más largo puede tener más apariciones absolutas y una proporción menor. La frecuencia relativa permite comparar tamaños; todavía hay que controlar género, tema y dispersión.'): '')
 }
 if(idx===4&&!words.length&&!done){html+=op('undefinedRate','La tasa de A no está definida','','bloody')}
 if(idx>=5&&idx<titles.length){({html,prompt}=extraDraw())}
 if(idx===titles.length){if(solved.size===titles.length)frame('reaction',3);prompt=solved.size===titles.length?'El paciente ha sobrevivido. Tú ya sabes dónde cortar.':'Quedan cortes pendientes. No cierres el libro todavía.';html=`<p>${solved.size} de ${titles.length} pruebas resueltas.</p>${titles.map((x,i)=>row(op('jump',(solved.has(i)?'✓ ':'')+x,i))).join('')}${op('report','Guardar informe (.txt)','','bloody')}`}
 panel.innerHTML=`<div class="over">${op('map',icon('list')+' Índice','','plain')}<span>${idx===titles.length?'Informe':'Prueba '+(idx+1)+' de '+titles.length}</span></div><h2>${titles[idx]||'Acta de disección'}</h2>${html}${done&&idx<titles.length?op('nextScene',idx===titles.length-1?'Ver el informe':'Siguiente prueba','','bloody'):''}<div class="foot">${op('prev',idx?'Atrás':'Cambiar texto')}${op('lab','Abrir laboratorio')}${op('home','Inicio')}</div>`;if(done)panel.querySelectorAll('[data-do=guess]').forEach(x=>x.disabled=true);say(prompt)
}


function lab(){stopVoice();document.body.classList.remove('acting');$('inputText').value=doc.texto;state.mod=ids[idx]||'texto';state.paso=0;cargarTexto(doc.nombre,doc.texto);if(idx===4){Corpus.setSecond(names[second],T[codes[second]]);state.compareWord=chosenWord||'que';render()}scrollTo(0,0)}
const backTo=document.createElement('button');backTo.id='labOut';backTo.textContent='Volver al juego';document.querySelector('header').prepend(backTo);backTo.onclick=()=>{$('notes').classList.remove('open');document.body.classList.add('acting');if(Corpus.active()&&doc?.texto!==Corpus.active().texto){sample=-1;paper.value=Corpus.active().texto;home()}scrollTo(0,0)};
function exportText(){const s=['Taller de Textos · Acta de disección',doc.nombre,'',...titles.map((x,i)=>x+'\n'+(marks[i]||'Pendiente')+'\n'),'Las pruebas de recuento y comparación usan secuencias de letras y cifras en minúsculas. El laboratorio también ofrece una regla gramatical simplificada con signos.','',doc.texto].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',s],{type:'text/plain;charset=utf-8'}));a.download='Acta de disección.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function compare(){
 const w=$('wordGame').value.trim().normalize('NFC').toLocaleLowerCase('es');if(!/^[\p{L}\p{N}]+$/u.test(w)){$('wordGame').setCustomValidity('Introduce una sola forma de letras o cifras.');$('wordGame').reportValidity();return false}
 chosenWord=w;second=+$('otherGame').value;guess='';done=false;draw();return true
}
stage.addEventListener('input',e=>{if(e.target.id==='kwWord')e.target.setCustomValidity('');if(e.target.id==='wordGame'||e.target.id==='otherGame'){$('wordGame').setCustomValidity('');panel.querySelectorAll('[data-do=guess],[data-do=nextScene]').forEach(x=>x.disabled=true);panel.querySelector('.tip').textContent='Pulsa Aplicar para actualizar los recuentos.'}});
stage.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='kwWord'){e.preventDefault();panel.querySelector('[data-do=kwSearch]').click()}if(e.key==='Enter'&&e.target.id==='wordGame')compare();if(e.target===paper&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();stage.querySelector('[data-do=begin]').click()}});
stage.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-do]');if(!b)return;
 const key=b.dataset.do,i=+b.dataset.i;
 if(key==='volume'){sound=!sound;if(!sound&&master)master.gain.value=0;store('inciso-sound',sound);initSound();settings();if(sound)chink(1);return}
 initSound();
 if(key==='screen'){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{dialog('<h2>Pantalla completa</h2>Este visor no permite ampliarla. Abre el juego en una pestaña del navegador.')};return}
 if(busy)return;
 switch(key){
 case 'voiceSettings':voiceSettings();break;
 case 'voiceTest':{voiceURI=$('voiceChoice')?.value||'';store('inciso-voice-choice',voiceURI);sayFixed('Acércate. Déjame ese manuscrito. Vamos a ver qué secretos se esconden entre sus páginas.',true);break}
 case 'voiceEnable':{voiceURI=$('voiceChoice')?.value||'';store('inciso-voice-choice',voiceURI);voiceOn=!voiceOn;store('inciso-voice-white',voiceOn);voiceSettings();break}
 case 'home':home();resumeLink();break;
 case 'help':help();break;
 case 'motion':motion=!motion;state.movement=!motion;store('taller-reducir',!motion);settings();help();break;
 case 'wet':wet=!wet;store('inciso-wet',wet);thud();help();break;
 case 'dismiss':stopVoice();$('modal').close();break;
 case 'jar':sample=i;paper.value=T[codes[i]];paper.scrollTop=0;meter();chink(i);pose(0);say(['Magma, ceniza… Me pregunto qué se repite.','A ver qué esconde esa noticia.','Palabras recién llegadas. Todavía se mueven.','Cervantes en mi mesa. Que no se nos escape una coma.'][i]);break;
 case 'empty':paper.value='';sample=-1;home();paper.focus();break;
 case 'begin':rustle();begin();break;
 case 'resumeGame':{const h=load('inciso-game-white-v4',null);if(h){paper.value=h.text;sample=h.sample;begin(h)}break}
 case 'prev':idx===0?home():go(idx-1);break;
 case 'lab':lab();break;
 case 'nextScene':if(done){rustle();go(idx+1)}break;
 case 'map':stopVoice();dialog(`<h2>Índice</h2>`+titles.map((x,j)=>op('jump',(solved.has(j)?'✓ ':'')+x,j)).join('')+op('jump','Acta de disección',titles.length));break;
 case 'jump':$('modal').close();if(i>=0&&i<=titles.length)go(i);break;
 case 'cut':await chop(()=>{correct(`${doc.chars} puntos de código y ${doc.bytesUTF8} bytes en UTF-8.`);draw();save()});break;
 case 'slice':await (seen.size?cb=>operation('tear',cb):chop)(()=>{rule=i;seen.add(i);if(seen.size>=2)correct([...seen].map(j=>['Espacios','Letras y cifras','Con signos'][j]+' · '+doc.tokens[j].length).join('\n'));draw();save()});break;
 case 'bit':{
 chink(i%4);pose(0);const w=b.textContent;panel.querySelectorAll('.bits button').forEach(x=>x.classList.toggle('on',x.textContent.toLocaleLowerCase('es')===w.toLocaleLowerCase('es')));
 if(idx===0){const c=[...doc.texto][i],n=new TextEncoder().encode(c).length;panel.querySelector('.tip').textContent=`${w} · U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')} · ${n} ${n===1?'byte':'bytes'} en UTF-8.`}
 else{const num=idx===1?doc.tipos[rule][w.toLocaleLowerCase('es')]:words.slice(0,12).filter(s=>s===w).length;say(`«${w.slice(0,26)}» aparece ${num} ${num===1?'vez':'veces'} en ${idx===1?'tu texto':'este fragmento'}.`)}break}
 case 'filter':await operation(hideStops?'stitch':'press',()=>{hideStops=!hideStops;correct(`Primera forma antes del filtro: ${rank[0]?.[0]||'ninguna'}. Después: ${rank.find(([w])=>!T.STOP.includes(w))?.[0]||'ninguna'}.`);draw();save()});break;
 case 'compare':compare();break;
 case 'guess':{
 if(done)return;
 guess=b.textContent;if(guess===answer){
 if(idx===2)correct(`${new Set(words.slice(0,12)).size} tipos en los primeros ${Math.min(12,words.length)} tokens. Total: ${distinct} tipos en ${words.length} tokens.`);
 else{const d=Processor.process({texto:T[codes[second]]}),w=$('wordGame').value;chosenWord=w;correct(`«${w}» · A: ${fmtRate(1000*(doc.tipos[1][w]||0)/words.length)} ‰. B (${names[second]}): ${fmtRate(1000*(d.tipos[1][w]||0)/d.tokens[1].length)} ‰.`)}
 pleased();draw();say(idx===2?'Exacto. Las copias cuentan como apariciones de un mismo tipo.':'Exacto. Ahora podemos comparar los dos textos.');save();
 }else{done=false;wrongFace();draw();say(idx===2?'Junta las piezas iguales y vuelve a contar.':'Divide cada recuento por su total antes de comparar.')}break}
 case 'undefinedRate':correct('No hay tokens de letras y cifras en A. No se puede dividir por cero.');save();draw();break;
 case 'report':exportText();break;
 default:await extraAction(key,i);break;
 }
});
home();resumeLink();updateVoiceButton();


const renderWebGL=Escenario.render3d.bind(Escenario);
let useRelief=false;
Escenario.render3d=function(items){
 if(!useRelief){try{return renderWebGL(items)}catch(error){useRelief=true;if(this.renderer){this.renderer.dispose();this.renderer=null}}}
 const box=$('sceneBody'),kind=this.kind(),cols=kind==='pagina'?8:kind==='fila'?12:kind==='oraciones'?1:kind==='fichas'?4:10;
 box.innerHTML='<div class="relief"><div class="board"></div></div>';const board=box.firstChild.firstChild;
 board.style.setProperty('--cols',cols);
 if(kind==='torres'){
 const m=new Map();for(let x of items)m.set(x.word,1+(m.get(x.word)||0));
 board.style.alignItems='end';
 board.innerHTML=[...m].map(([w,n])=>`<button data-word="${esc(w)}" title="${esc(w)}" style="height:${25+14*n}px;writing-mode:vertical-rl">${esc(w)}</button>`).join('')
 }else board.innerHTML=items.map(x=>`<button data-span="${x.span.join(',')}" style="background:#${x.color.toString(16).padStart(6,'0')}">${esc(x.label.trim()||'␣')}</button>`).join('');
 $('sceneCaption').append(' · Relieve CSS sin WebGL. Activa el giro y arrastra para cambiar el ángulo.');
 let rotX=19,rotY=-11,mouse=null;
 const area=box.firstChild;
 area.onpointerdown=e=>{if(state.girar){mouse=[e.clientX,e.clientY,rotX,rotY];area.setPointerCapture(e.pointerId)}};
 area.onpointermove=e=>{if(mouse&&state.girar){let [x,y,a,b]=mouse;rotX=Math.max(-48,Math.min(48,a-(e.clientY-y)*.3));rotY=Math.max(-58,Math.min(58,b+(e.clientX-x)*.3));board.style.transform=`rotateX(${rotX}deg) rotateY(${rotY}deg)`}};
 area.onpointerup=area.onpointercancel=()=>mouse=null;
};


const params=new URLSearchParams(location.search);if(params.has('m')){cargarTexto('Muestra',T.A);irA(params.get('m'),+(params.get('p')||0))}else{$('inputText').value='';if(sessionSaved&&sessionSaved.texto){$('resumeBox').innerHTML='<p class="callout">Tienes un texto guardado de la última vez ('+esc(sessionSaved.nombre||'Tu texto')+', '+sessionSaved.texto.length.toLocaleString('es')+' caracteres). <button id="resume">Continuar donde lo dejaste</button></p>'}}
})();
