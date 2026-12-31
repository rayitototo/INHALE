const KEY='inhale-v1',$=s=>document.querySelector(s),app=$('#app');
const N={v:['💨','Vapeador','caladas'],c:['🚬','Cigarro','cigarros']};
let db={logs:[],profile:{}},tab=0,filter='all',range='d',editing,broken=false;
try{const x=localStorage.getItem(KEY);if(x)db=JSON.parse(x)}catch(e){broken=true}
const save=()=>{if(broken)return toast('No se pudieron leer los datos; no se guardará nada'),false;
try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){toast('Error: no se pudo guardar');return false}};
const pad=n=>String(n).padStart(2,'0');
const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const ago=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return day(d)};
const count=(k,f)=>db.logs.filter(l=>l.k===k&&f(l)).length;
const on=(k,d)=>count(k,l=>day(l.t)===d);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.className='show';clearTimeout(tt);tt=setTimeout(()=>e.className='',1800)}
const card=(h,x='')=>`<section class="card ${x}">${h}</section>`;
const chart=(k,vals,a,b)=>`<div class="${k==='c'?'cig':''}"><small>${N[k][0]} ${N[k][2]} · máximo ${Math.max(0,...vals)}</small>
<div class="chart">${vals.map(v=>`<i title="${v}" style="height:${v/Math.max(1,...vals)*100}%"></i>`).join('')}</div><div class="axis"><span>${a}</span><span>${b}</span></div></div>`;
const both=(title,fn,a,b)=>card(`<h2>${title}</h2>`+['v','c'].map(k=>chart(k,fn(k),a,b)).join(''));
const hours=(k,f)=>[...Array(24)].map((_,h)=>count(k,l=>f(l)&&new Date(l.t).getHours()===h));
const last=(k,n,skip=0)=>[...Array(n)].map((_,i)=>on(k,ago(skip+n-1-i)));
const sum=a=>a.reduce((x,y)=>x+y,0);
const diff=(a,b,w)=>a===b?'Igual que '+w:`${Math.abs(a-b)} ${a>b?'más':'menos'} que ${w}`;

function home(){return `<p class="g">${new Date().toLocaleDateString('es-MX',{dateStyle:'full'})}</p><div class="two">`+
['v','c'].map(k=>card(`<h2>${N[k][0]} ${N[k][1]}</h2><div class="big">${on(k,ago(0))}</div><small>${N[k][2]} hoy<br>${diff(on(k,ago(0)),on(k,ago(1)),'ayer (día completo)')}</small><p><button class="main tap" data-a="add" data-k="${k}">+1 ${k==='v'?'calada':'cigarro'}</button></p>`,k==='c'?'cig':'')).join('')+
`</div><p><button data-a="undo">↩️ Deshacer último</button></p>`+
(db.logs.length?both('Hoy por hora',k=>hours(k,l=>day(l.t)===ago(0)),'0 h','23 h'):card('🌿 Aún no hay registros. Toca un botón para empezar.'))}

function history(){const list=db.logs.filter(l=>filter==='all'||l.k===filter).sort((a,b)=>b.t-a.t);let d='',h='';
for(const l of list){if(day(l.t)!==d){d=day(l.t);h+=`<h2>${new Date(l.t).toLocaleDateString('es-MX',{dateStyle:'medium'})}</h2><small>${on('v',d)} caladas · ${on('c',d)} cigarros</small>`}
h+=`<div class="row"><span>${N[l.k][0]} 1 ${l.k==='v'?'calada':'cigarro'}<br><small>${new Date(l.t).toLocaleTimeString('es-MX')}</small></span><button data-a="edit" data-id="${l.id}" aria-label="Editar">✏️</button><button data-a="del" data-id="${l.id}" aria-label="Eliminar">🗑️</button></div>`}
return `<div class="row">${[['all','Todo'],['v','💨 Vapeador'],['c','🚬 Cigarro']].map(([v,t])=>`<button class="${filter===v?'on':''}" data-a="filter" data-v="${v}">${t}</button>`).join('')}</div>`+card(h||'🗒️ No hay registros para mostrar.')}

function stats(){const n=range==='d'?1:range==='w'?7:new Date().getDate();
let h=`<div class="row">${[['d','Día'],['w','Semana'],['m','Mes']].map(([v,t])=>`<button class="${range===v?'on':''}" data-a="range" data-v="${v}">${t}</button>`).join('')}</div>`;
h+=card(['v','c'].map(k=>{const a=last(k,n),t=sum(a),max=Math.max(...a);
return `<p>${N[k][0]} <b>${t}</b> ${N[k][2]}<br><small>${n>1?`Promedio ${(t/n).toFixed(1)} al día. `:''}${range==='w'?diff(t,sum(last(k,7,7)),'los 7 días anteriores')+'. ':''}${range==='m'&&max?`Mayor consumo (${max}): día ${a.map((v,i)=>v===max?i+1:0).filter(Boolean).join(', ')}.`:''}</small></p>`}).join(''));
const set=new Set(last('v',n).map((_,i)=>ago(i)));
if(range!=='d')h+=both('Consumo diario',k=>last(k,n),range==='w'?'hace 6 días':'día 1','hoy');
h+=both('Distribución por hora',k=>hours(k,l=>set.has(day(l.t))),'0 h','23 h');
if(range==='w')h+=both('Evolución semanal (bloques de 7 días)',k=>[...Array(8)].map((_,i)=>sum(last(k,7,(7-i)*7))),'hace 8 semanas','actual');
if(range==='m')h+=both('Evolución mensual',k=>[...Array(6)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);const m=day(d).slice(0,7);return count(k,l=>day(l.t).startsWith(m))}),'hace 5 meses','este mes');
return h}

const src=[['OMS. Tobacco: E-cigarettes (2024)','https://www.who.int/news-room/questions-and-answers/item/tobacco-e-cigarettes'],['OMS. How to quit e-cigarettes? (2021)','https://www.who.int/news-room/questions-and-answers/item/how-to-quit-e-cigarettes'],['CDC. Smoking and tobacco use','https://cdc.gov/tobacco/about'],['NCI. Harms of cigarette smoking and health benefits of quitting','https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/cessation-fact-sheet'],['NHS. Vaping myths and the facts','https://www.nhs.uk/better-health/quit-smoking/vaping-to-quit-smoking/vaping-myths-and-the-facts']];
const list=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
function health(){const p=db.profile;
const ev=['v','c'].map(k=>{const a=sum(last(k,7,1)),b=sum(last(k,7,8)),h=hours(k,()=>true),m=Math.max(...h);return `<p>${N[k][0]} ${a} ${N[k][2]} en los 7 días completos anteriores a hoy. ${diff(a,b,'en los 7 previos')}.${m?` Tu hora con más registros: ${h.indexOf(m)}:00. Planea una alternativa para ese momento.`:''}</p>`}).join('');
return card(`<h2>📈 Tu consumo</h2>${ev}<small>Los días sin registros cuentan como cero. Esto no mide daño ni diagnostica.</small>${p.goal==='Dejar de consumir'?'<p>Para dejarlo: elige una fecha, avisa a alguien de confianza y pide apoyo profesional.</p>':p.goal==='Reducir mi consumo'?'<p>Para reducir: retrasa el primer consumo del día y define momentos libres de humo y vapor. La meta más saludable es dejarlo.</p>':''}${p.symptoms?'<p><b>Anotaste síntomas respiratorios.</b> Coméntalos con un médico.</p>':''}${p.age&&p.age<18?'<p>A tu edad, habla con un adulto de confianza y un profesional de salud.</p>':''}`)+
card(`<h2>🚨 Busca atención urgente (911 en México)</h2>${list(['Dificultad intensa para respirar o labios azulados','Dolor u opresión en el pecho','Debilidad de un lado, cara caída o dificultad para hablar','Toser sangre en cantidad o desmayo'])}<p>Consulta pronto si tienes tos persistente, silbidos, falta de aire o pérdida de peso sin explicación.</p>`)+
card(`<h2>🚬 Cigarro</h2><p>No existe un nivel seguro. Quema tabaco y produce humo con sustancias tóxicas y cancerígenas.</p>${list(['Corto plazo: irritación, tos, aumento de frecuencia cardiaca y presión','Largo plazo: cáncer, EPOC, infarto y accidente cerebrovascular','Dejarlo reduce el riesgo, a cualquier edad'])}`)+
card(`<h2>💨 Vapeo</h2><p>No calienta tabaco quemado, sino un líquido que forma un aerosol. No se ha establecido un nivel seguro y no es inocuo.</p>${list(['Puede irritar garganta y vías respiratorias y causar tos','Puede afectar corazón y vasos sanguíneos','Los efectos a largo plazo aún tienen incertidumbre'])}<p>El NHS considera que vapear es menos dañino que fumar y puede ayudar a dejar el tabaco. La OMS advierte sobre sus daños y señala que no se ha probado su eficacia para dejarlo a nivel poblacional. Si no fumas ni vapeas, no empieces.</p>`)+
card(`<h2>🧠 Nicotina</h2><p>Es muy adictiva, eleva temporalmente el pulso y la presión, y puede afectar el desarrollo del cerebro en jóvenes. La abstinencia puede causar ansiedad, irritabilidad y antojos.</p><h2>🌱 Para dejarlo</h2>${list(['Identifica detonantes','Pregunta por consejería y tratamientos; un profesional indica cuál te conviene','Una recaída no borra lo avanzado'])}`)+
card(`<h2>📚 Fuentes</h2>${list(src.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`))}`)}

const F=[['age','Edad','number'],['vs','Vapeo desde','month'],['cs','Fumo desde','month'],['nic','Nicotina del vapeador (ej. 20 mg/ml)'],['brand','Marca o tipo de cigarro'],['goal','Objetivo'],['dur','Tiempo que llevo consumiendo a diario'],['symptoms','Síntomas respiratorios']];
function profile(){const p=db.profile;return card(`<h2>👤 Mi perfil</h2><small>Todo es opcional.</small>${F.map(([k,t,y])=>`<label>${t}${k==='goal'?`<select id="f-goal">${['','Conocer mi consumo','Reducir mi consumo','Dejar de consumir'].map(o=>`<option ${p.goal===o?'selected':''}>${o}</option>`).join('')}</select>`:`<input id="f-${k}" type="${y||'text'}" min="0" value="${esc(p[k])}">`}</label>`).join('')}<button class="main" data-a="prof">Guardar perfil</button>`)+
card(`<h2>🔒 Mis datos</h2><p><small>Se guardan solo en este dispositivo. Se pueden perder si borras los datos de Safari o cambias de teléfono. Exporta copias con frecuencia.</small></p><div class="row"><button data-a="json">Exportar copia</button><button data-a="csv">Exportar CSV</button></div><label>Importar copia (reemplaza los datos)<input type="file" id="imp" accept=".json,application/json"></label><button data-a="wipe">Borrar todos los datos</button>`)}

const V=[['🏠','Inicio',home],['🗓️','Historial',history],['📊','Estadísticas',stats],['🫁','Mi salud',health],['👤','Mi perfil',profile]];
function render(){app.innerHTML=V[tab][2]();$('nav').innerHTML=V.map(([i,t],n)=>`<button class="${n===tab?'on':''}" data-a="tab" data-v="${n}">${i}<br>${t}</button>`).join('')}
function file(name,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,k,v,id}=b.dataset;
if(a==='tab'){tab=+v;scrollTo(0,0)}
if(a==='filter')filter=v;if(a==='range')range=v;
if(a==='add'){db.logs.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2),k,t:Date.now()});if(save()){toast(`${N[k][0]} +1 registrado`);navigator.vibrate?.(20)}}
if(a==='undo'){if(!db.logs.length)return toast('No hay nada que deshacer');db.logs.pop();if(save())toast('Último registro deshecho')}
if(a==='del'){if(!confirm('¿Eliminar este registro?'))return;db.logs=db.logs.filter(l=>l.id!==id);save()}
if(a==='edit'){editing=db.logs.find(l=>l.id===id);const d=new Date(editing.t);$('#et').value=editing.k;$('#ed').value=day(d)+'T'+[d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(':');return $('#dlg').showModal()}
if(a==='save'){const t=new Date($('#ed').value).getTime();if(!t||t>Date.now())return alert('Elige una fecha válida, no futura.');editing.k=$('#et').value;editing.t=t;save();$('#dlg').close()}
if(a==='close')return $('#dlg').close();
if(a==='prof'){F.forEach(([f])=>db.profile[f]=$('#f-'+f).value.trim());if(save())toast('Perfil guardado')}
if(a==='json')return file(`inhale-${ago(0)}.json`,JSON.stringify(db),'application/json');
if(a==='csv')return file(`inhale-${ago(0)}.csv`,'\ufefftipo,fecha,hora,cantidad,unidad\n'+db.logs.map(l=>[N[l.k][1],day(l.t),new Date(l.t).toTimeString().slice(0,8),1,l.k==='v'?'calada':'cigarro'].join(',')).join('\n'),'text/csv');
if(a==='wipe'){if(!confirm('¿Borrar TODOS los registros y el perfil? No se puede deshacer.'))return;broken=false;db={logs:[],profile:{}};save()}
render()});
document.addEventListener('change',async e=>{if(e.target.id!=='imp')return;try{const x=JSON.parse(await e.target.files[0].text());
if(!Array.isArray(x.logs)||!x.logs.every(l=>N[l.k]&&Number.isFinite(l.t)&&/^\w+$/.test(l.id)))throw 0;
if(!confirm(`¿Reemplazar tus datos con ${x.logs.length} registros?`))return;broken=false;db={logs:x.logs,profile:x.profile||{}};if(save())toast('Copia restaurada');render()}catch(_){alert('Ese archivo no es una copia válida de INHALE.')}});
let today=ago(0);const tick=()=>{if(ago(0)!==today){today=ago(0);render()}};setInterval(tick,30000);document.addEventListener('visibilitychange',tick);
navigator.storage?.persist?.();
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
render();if(broken)toast('No se pudieron leer los datos guardados');
