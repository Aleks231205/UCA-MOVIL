'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const COL=['#1f6fb2','#1e9e6a','#e0a030','#8b5cf6','#d64545'];
const NAV=['inicio','planificar','horarios','clases','perfil'];
const NONAV=['bienvenida','login','registro'];
const DEF={user:{nombre:'Estudiante UCA',carne:'',correo:''},logged:false,
 clases:[{n:'Realidad Nacional',h:'7:00 - 9:00 am'},{n:'Fundamentos 3D',h:'9:00 - 11:00 am'},{n:'Psicología · D-10',h:'1:00 - 2:00 pm'},{n:'Programación',h:'2:00 - 3:00 pm'}],
 recs:[{t:'Recordatorio de clase',d:'15 min antes de cada clase',on:true},{t:'Recordatorio de bus',d:'Avisarme cuando salga el Bus 44',on:true},{t:'Salir hacia la UCA',d:'Todos los días a las 6:30 am',on:false}],
 files:{'Psicología':[{n:'Clase 12 · Teorías de la personalidad',d:'PDF · 2.4 MB'},{n:'Clase 11 · Motivación y emoción',d:'PDF · 1.8 MB'}]}};
const UBERS=[['UberX','10:00 a.m. · 15 min','$3.25'],['Prioridad','9:58 a.m. · 13 min','$3.60'],['Ahorra','10:02 a.m. · 17 min','$3.95']];
let S;try{S=JSON.parse(localStorage.getItem('uca'))||structuredClone(DEF)}catch{S=structuredClone(DEF)}
const save=()=>{try{localStorage.setItem('uca',JSON.stringify(S))}catch{}};
let ahora=true,ruta=0,uber=0,dia=new Date(),materia='Psicología',hist=[];

function toast(m,err){const t=$('#toast');t.textContent=m;t.classList.toggle('err',!!err);t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2200)}
function go(p){location.hash=p}
function back(){hist.length>1?(hist.pop(),location.hash=hist.pop()):go('inicio')}
const ico=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
const op=(i,{icon,t,d,v,sel,col,sw})=>`<button class="op${sel?' sel':''}" data-i="${i}">${col?`<span class="bar" style="background:${col}"></span>`:`<span class="ico">${ico(icon)}</span>`}<span class="tx">${t}<small>${d}</small></span>${sw!==undefined?`<span class="sw" role="switch" aria-checked="${sw}"></span>`:`<span class="val">${v??''}</span>`}</button>`;
const primer=()=>S.user.nombre.split(' ')[0];

/* ---- render por pantalla ---- */
const R={
 inicio(){const a=new Date(Date.now()+25*6e4);
  $('#saludo').textContent='Hola, '+primer();$('#arribo').textContent='Llegas a las '+a.getHours()+':'+String(a.getMinutes()).padStart(2,'0');
  const l=[['bus','Bus 44','Sale en 5 min','25 min','planificar',1],['nav','Waze','Abrir navegación','32 min','waze'],['car','Uber','Pedir viaje','$3.97','uber']];
  $('#l-llegar').innerHTML=l.map((x,i)=>op(i,{icon:x[0],t:x[1],d:x[2],v:x[3],sel:x[5]})).join('');
  $$('#l-llegar .op').forEach((b,i)=>b.onclick=()=>go(l[i][4]))},
 planificar(){const r=ahora?[['Bus 44','Sale en 5 min','25 min'],['Bus 101','Sale en 12 min','29 min']]:[['Bus 44','Sale a las 7:30 am','25 min'],['Bus 101','Sale a las 7:45 am','29 min']];
  $('#l-rutas').innerHTML=r.map((x,i)=>op(i,{icon:'bus',t:x[0],d:x[1],v:x[2],sel:ruta===i})).join('');
  $$('#l-rutas .op').forEach((b,i)=>b.onclick=()=>{ruta=i;R.planificar();toast(r[i][0]+' seleccionado')});
  $$('#seg button').forEach(b=>b.classList.toggle('on',(b.dataset.now==='1')===ahora))},
 uber(){$('#l-uber').innerHTML=UBERS.map((u,i)=>op(i,{icon:'car',t:u[0],d:u[1],v:u[2],sel:uber===i})).join('');
  $$('#l-uber .op').forEach((b,i)=>b.onclick=()=>{uber=i;R.uber()});$('#b-uber').textContent='Elegir '+UBERS[uber][0]},
 horarios(){const d=new Date(),lun=new Date(d);lun.setDate(d.getDate()-(d.getDay()+6)%7);
  $('#dias').innerHTML=['L','M','M','J','V','S','D'].map((l,i)=>{const x=new Date(lun);x.setDate(lun.getDate()+i);
   return `<button class="dia${x.toDateString()===dia.toDateString()?' on':''}" data-d="${x.toISOString()}">${l}<b>${x.getDate()}</b></button>`}).join('');
  $$('.dia').forEach(b=>b.onclick=()=>{dia=new Date(b.dataset.d);R.horarios()});
  $('#dia-t').textContent=(dia.toDateString()===d.toDateString()?'Hoy · ':'')+DIAS[dia.getDay()]+' '+dia.getDate()+' de '+MESES[dia.getMonth()];
  const lab=dia.getDay()>=1&&dia.getDay()<=5;$('#b-addclase').hidden=!lab;
  $('#l-horario').innerHTML=lab?S.clases.map((c,i)=>op(i,{t:c.n,d:c.h,col:COL[i%5]})).join(''):'<p class="muted">No tienes clases este día 🎉</p>';
  $$('#l-horario .op').forEach((b,i)=>b.onclick=()=>abrirMat(S.clases[i].n))},
 clases(){$('#l-clases').innerHTML=S.clases.map((c,i)=>op(i,{icon:'book',t:c.n,d:c.h,v:(S.files[c.n.split(' · ')[0]]||[]).length+' PDF'})).join('');
  $$('#l-clases .op').forEach((b,i)=>b.onclick=()=>abrirMat(S.clases[i].n))},
 material(){$('#mat-t').textContent=materia;const l=S.files[materia]||[];
  $('#l-mat').innerHTML=l.length?l.map((f,i)=>op(i,{icon:'file',t:f.n,d:f.d})).join(''):'<p class="muted">Aún no hay archivos. Sube tu primer PDF.</p>';
  $$('#l-mat .op').forEach(b=>b.onclick=()=>toast('Descargando archivo…'))},
 recordatorios(){$('#l-rec').innerHTML=S.recs.map((r,i)=>op(i,{icon:'bell',t:r.t,d:r.d,sw:r.on})).join('');
  $$('#l-rec .op').forEach((b,i)=>b.onclick=()=>{S.recs[i].on=!S.recs[i].on;save();R.recordatorios();toast(S.recs[i].on?'Recordatorio activado':'Recordatorio desactivado')})},
 perfil(){$('#p-nombre').textContent=S.user.nombre;$('#p-sub').textContent=S.user.carne?'Carné '+S.user.carne:(S.user.correo||'Estudiante UCA')}
};
function abrirMat(n){materia=n.split(' · ')[0];go('material')}

/* ---- router por hash ---- */
function route(){let p=location.hash.slice(1);if(!$(`[data-screen="${p}"]`))p=S.logged?'inicio':'bienvenida';
 if(!S.logged&&!NONAV.includes(p))p='bienvenida';
 hist.push(p);$$('.screen').forEach(s=>s.classList.toggle('on',s.dataset.screen===p));
 $('#nav').hidden=NONAV.includes(p);
 const act=p==='waze'||p==='uber'?'planificar':p==='material'?'clases':p==='recordatorios'?'perfil':p;
 $$('#nav a').forEach(a=>{const o=a.dataset.t===act;a.classList.toggle('on',o);o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 R[p]&&R[p]();$('[data-screen="'+p+'"]').scrollTop=0}
addEventListener('hashchange',route);

/* ---- eventos globales ---- */
document.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-back],[data-toast],[data-ms]');if(!t)return;
 if(t.dataset.go)go(t.dataset.go);else if('back'in t.dataset)back();else if(t.dataset.toast)toast(t.dataset.toast);
 else if('ms'in t.dataset){toast('Entrando con Microsoft (demo)');entrar()}});
function entrar(){S.logged=true;save();$$('input[type=password]').forEach(i=>i.value='');go('inicio');toast('¡Hola, '+primer()+'!')}
const nombreDe=c=>c.split('@')[0].replace(/[._\-0-9]+/g,' ').trim().split(' ').map(p=>p[0].toUpperCase()+p.slice(1)).join(' ')||'Estudiante UCA';
function validar(f,reglas){for(const[k,m,ok]of reglas){const i=f.elements[k];i.classList.toggle('err',!ok(i.value.trim()));if(!ok(i.value.trim())){toast(m,true);i.focus();return false}}return true}
$('#f-login').onsubmit=e=>{e.preventDefault();const f=e.target;
 if(!validar(f,[['correo','Escribe tu correo institucional',v=>v.includes('@')],['pass','La contraseña es muy corta',v=>v.length>=4]]))return;
 S.user.correo=f.correo.value.trim();if(S.user.nombre==='Estudiante UCA')S.user.nombre=nombreDe(S.user.correo);entrar()};
$('#f-reg').onsubmit=e=>{e.preventDefault();const f=e.target;
 if(!validar(f,[['nombre','Escribe tu nombre completo',v=>v.length>=3],['carne','Escribe tu carné UCA',v=>v.length>=5],['correo','Correo institucional inválido',v=>v.includes('@')],['pass','La contraseña es muy corta',v=>v.length>=4]]))return;
 S.user={nombre:f.nombre.value.trim(),carne:f.carne.value.trim(),correo:f.correo.value.trim()};entrar()};
$('#seg').onclick=e=>{const b=e.target.closest('button');if(b){ahora=b.dataset.now==='1';R.planificar()}};
$('#b-waze').onclick=()=>{toast('Abriendo Waze…');open('https://waze.com/ul?q=Universidad%20Centroamericana%20Jos%C3%A9%20Sime%C3%B3n%20Ca%C3%B1as&navigate=yes','_blank','noopener')};
$('#b-uber').onclick=()=>{toast('Viaje '+UBERS[uber][0]+' solicitado');open('https://m.uber.com/','_blank','noopener')};
$('#b-addclase').onclick=()=>{if(S.clases.length>=5)return toast('Máximo 5 clases en esta versión',true);
 const n=prompt('Nombre de la clase:');if(!n||!n.trim())return;const h=prompt('Horario (ej. 3:00 - 4:00 pm):','3:00 - 4:00 pm')||'Por definir';
 S.clases.push({n:n.trim(),h});save();R.horarios();toast('Clase agregada')};
$('#b-addrec').onclick=()=>{if(S.recs.length>=5)return toast('Máximo 5 recordatorios',true);
 const n=prompt('¿Qué quieres recordar?');if(!n||!n.trim())return;S.recs.push({t:n.trim(),d:'Activo todos los días',on:true});save();R.recordatorios();toast('Recordatorio creado')};
$('#b-pdf').onclick=()=>$('#pdf').click();
$('#pdf').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.type!=='application/pdf')return toast('Solo PDF por ahora',true);
 (S.files[materia]=S.files[materia]||[]).push({n:f.name,d:'PDF · '+(f.size/1048576).toFixed(1)+' MB'});save();e.target.value='';R.material();toast('Archivo agregado')};
$('#b-edit').onclick=()=>{const n=prompt('¿Cómo te llamas?',S.user.nombre);if(n&&n.trim()){S.user.nombre=n.trim();save();R.perfil();toast('Perfil actualizado')}};
$('#b-logout').onclick=()=>{S=structuredClone(DEF);save();$$('input:not([type=file])').forEach(i=>i.value='');go('bienvenida')};
route();
