{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=(n,d=0)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const icons=()=>{try{window.lucide&&lucide.createIcons()}catch(e){}};

const CATS={
 out:[['Súper y comida','#ff5b4f','shopping-cart','Súper'],['Gasolina','#ff9f1c','fuel','Gasolina'],['Garaje','#6c63ff','square-parking','Garaje'],['Ordenador','#2f80ff','laptop','Ordenador'],['Gimnasio','#14c38e','dumbbell','Gimnasio'],['Suscripciones','#b14dff','repeat','Suscrip.'],['Transporte','#00b8d9','bus','Transporte'],['Ocio y restaurantes','#ff4d8d','utensils','Ocio'],['Compras','#e0a800','shopping-bag','Compras'],['Regalos','#ff7a59','gift','Regalos'],['Salud','#22b573','heart-pulse','Salud'],['Otros','#7c7f99','circle-ellipsis','Otros']],
 in:[['Nómina','#14c38e','briefcase','Nómina'],['Bizum / reembolsos','#00b8d9','arrow-left-right','Bizum'],['Intereses','#b14dff','percent','Intereses'],['Otros ingresos','#7c7f99','circle-plus','Otros']]};
const PAL=['#ff6f91','#4d96ff','#ffb000','#2ec4b6','#9d4edd','#f15bb5','#00bbf9','#8ac926'];
const info=c=>{const f=[...CATS.out,...CATS.in].find(x=>x[0]===c);if(f)return{col:f[1],ic:f[2],sh:f[3]};let h=0;for(const ch of String(c))h=(h*31+ch.charCodeAt(0))>>>0;return{col:PAL[h%PAL.length],ic:'tag',sh:c}};
const color=c=>info(c).col;
const BASE={out:'Otros',in:'Otros ingresos'};
const grp=m=>m.g||m.c;
const DEF={acc:{tr:1439.88,tre:917.20,san:1500,cash:900},custom:{out:[],in:[]},
 bud:{'Súper y comida':180,'Gasolina':80,'Garaje':50,'Ordenador':86,'Gimnasio':27,'Suscripciones':7,'Transporte':15,'Ocio y restaurantes':120,'Compras':80,'Regalos':30,'Salud':30,'Otros':100}};
const ACC=[['tr','Inversiones TR','#ff9fb0','trending-up'],['tre','Cuenta remunerada','#ffc23d','piggy-bank'],['san','Santander','#ffffff','landmark'],['cash','Efectivo','#8ff0c9','banknote']];
const HIST={2022:[null,null,null,null,null,null,null,null,-283.72,-89.55,-16.81,228.61],
2023:[-1267.92,109.47,391.45,269.83,192.94,-352.66,-216.54,-97.53,214.46,-10.43,11.18,182.31],
2024:[-814.76,170.89,52.76,755.40,838.31,297.64,-203.92,-41.58,-30.40,-56.45,-36.59,-112.18],
2025:[219.92,-21.90,131.03,-162.90,130.53,-490.99,-636.63,171.54,-460.33,196.95,134.44,540.14],
2026:[285.50,88.74,102.47,-89.28,82.81,-131.25,771.25,-296.28,-381.05,-124.40,-355.71,1295.83]};

function mergeSet(v){const c=v.custom||{};return{acc:{...DEF.acc,...v.acc},bud:{...DEF.bud,...v.bud},custom:{out:[...(c.out||[])],in:[...(c.in||[])]}}}
let movs=[],set=mergeSet({}),type='out',sel='Súper y comida';
let cur=today().slice(0,7),db=null,uid=null,mode='local',editAcc=false,editBud=false,lastDel=null;
try{const s=JSON.parse(localStorage.getItem('finapp-v1')||'null');if(s){movs=s.movs||[];if(s.set)set=mergeSet(s.set)}}catch(e){}
const saveLocal=()=>{try{localStorage.setItem('finapp-v1',JSON.stringify({movs,set}))}catch(e){}};
const parseN=v=>parseFloat(String(v).replace('€','').trim().replace(/\./g,'').replace(',','.'));
const XMAP={'Nómina':['Nómina'],'Beca':['Beca','Otros ingresos'],'Abono Transporte':['Transporte'],'Coche':['Coche','Otros'],'Cámara':['Cámara','Otros'],'Garaje':['Garaje'],'Gimnasio':['Gimnasio'],'Spotify':['Suscripciones'],'ICloud Apple':['Suscripciones'],'Gasolina':['Gasolina'],'Ordenador':['Ordenador'],'Objetivo':['Objetivo','Otros'],'Otros':['Otros'],'Otros ingresos':['Bizum / reembolsos']};
const XM=[];Object.entries(window.XL||{}).forEach(([k,l])=>l.forEach(([lab,v],i)=>{if(!v)return;const [c,g]=XMAP[lab]||[lab,'Otros'];XM.push({id:'x'+k+i,t:v>0?'in':'out',a:Math.round(Math.abs(v)*100)/100,c,...(g?{g}:{}),d:k+'-01',n:lab,x:1,ts:0})}));
const all=()=>movs.concat(XM);
const ico=(c,sz)=>{const i=info(c);return `<span class="ic" style="background:${i.col}"><i data-lucide="${i.ic}"></i></span>`};

function avgSpend(){const ms={};all().filter(m=>m.t==='out').forEach(m=>{const k=m.d.slice(0,7);ms[k]=(ms[k]||0)+m.a});
  const k=Object.keys(ms).filter(x=>x<today().slice(0,7)).sort().slice(-12);return k.length>=2?k.reduce((s,x)=>s+ms[x],0)/k.length:1044}

$('hoy').textContent=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
/* Patrimonio */
function renderAcc(){
  const a=set.acc,tot=ACC.reduce((s,[k])=>s+(+a[k]||0),0);
  $('total').textContent=eur(tot,2);
  $('sbar').innerHTML=ACC.map(([k,,c])=>`<i style="width:${tot?a[k]/tot*100:0}%;background:${c}"></i>`).join('');
  $('accs').innerHTML=ACC.map(([k,n,c,ic])=>`<div class="acc"><span class="ic" style="background:${c}"><i data-lucide="${ic}"></i></span><small>${n}</small>${editAcc?`<input data-acc="${k}" inputmode="decimal" value="${String(a[k]).replace('.',',')}" aria-label="${n}">`:`<b class="num">${eur(a[k])}</b>`}</div>`).join('');
  const m=(a.tre+a.san+a.cash)/avgSpend();
  $('ringN').textContent=m.toFixed(1).replace('.',',');$('ringArc').setAttribute('stroke-dasharray',`${Math.min(1,m/6)*314} 400`);
}
$('accs').addEventListener('change',e=>{const k=e.target.dataset.acc;if(!k)return;const v=parseN(e.target.value);if(!isNaN(v)){set.acc[k]=v;saveSet();renderAcc();icons()}});
$('editAcc').onclick=()=>{editAcc=!editAcc;$('editAcc').querySelector('span').textContent=editAcc?'Listo':'Editar';renderAcc();icons()};

/* Formulario */
function renderChips(){
  const cu=set.custom[type]||[],list=[...CATS[type].map(x=>x[0]),...cu];
  if(!list.includes(sel))sel=list[0];
  $('chips').innerHTML=list.map(c=>`<button type="button" class="chip" data-c="${esc(c)}" aria-pressed="${c===sel}">${ico(c)}<span>${esc(info(c).sh)}</span></button>`).join('');
  $('fName').hidden=sel!==BASE[type];
  $('fNameList').innerHTML=cu.map(c=>`<option value="${esc(c)}">`).join('');icons();
}
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;sel=b.dataset.c;renderChips();if(sel===BASE[type])$('fName').focus()});
function setType(t){type=t;sel=CATS[t][0][0];$('tOut').setAttribute('aria-pressed',t==='out');$('tIn').setAttribute('aria-pressed',t==='in');renderChips()}
$('tOut').onclick=()=>setType('out');$('tIn').onclick=()=>setType('in');
$('form').addEventListener('submit',e=>{
  e.preventDefault();const a=parseN($('fAmt').value);
  if(!(a>0)){$('fMsg').style.color='var(--coral)';$('fMsg').textContent='Pon un importe';$('fAmt').focus();return}
  let c=sel,g;const cu=set.custom[type];
  if(c===BASE[type]){const nm=$('fName').value.trim().replace(/\s+/g,' ').slice(0,30);
    const bi=CATS[type].find(x=>x[0].toLowerCase()===nm.toLowerCase());if(bi)c=bi[0];
    else if(nm){const ex=cu.find(x=>x.toLowerCase()===nm.toLowerCase());c=ex||nm;g=BASE[type];if(!ex){cu.push(nm);saveSet()}}}
  else if(cu.includes(c))g=BASE[type];
  const m={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:type,a:Math.round(a*100)/100,c,...(g?{g}:{}),d:$('fDate').value||today(),n:$('fNote').value.trim().slice(0,60),ts:Date.now()};
  movs.push(m);cur=m.d.slice(0,7);putMov(m);
  $('fAmt').value='';$('fNote').value='';$('fName').value='';if(g)sel=c;
  $('fMsg').style.color='var(--mint)';$('fMsg').textContent=`✓ ${info(c).sh} ${eur(m.a,2)}`;render();
});

/* Mes */
const monthMovs=k=>all().filter(m=>m.d.slice(0,7)===k).sort((a,b)=>b.d.localeCompare(a.d)||b.ts-a.ts);
function renderMonth(){
  const [y,mo]=cur.split('-').map(Number),mm=monthMovs(cur);
  $('mName').textContent=MES[mo-1]+' '+y;
  const inc=mm.filter(m=>m.t==='in').reduce((s,m)=>s+m.a,0),out=mm.filter(m=>m.t==='out').reduce((s,m)=>s+m.a,0),net=inc-out;
  $('kpis').innerHTML=[['Ingresos',eur(inc),'pos','arrow-down-left','rgba(20,195,142,.15)'],['Gastos',eur(out),'neg','arrow-up-right','rgba(255,91,79,.15)'],['Ahorro',eur(net),net>=0?'pos':'neg','piggy-bank','rgba(47,60,255,.15)']]
    .map(([l,v,c,ic,bg])=>`<div class="k"><span class="ic ${c}" style="background:${bg}"><i data-lucide="${ic}"></i></span><span><small>${l}</small><b class="num ${l==='Ahorro'?c:''}">${v}</b></span></div>`).join('');
  const bc={};mm.filter(m=>m.t==='out').forEach(m=>bc[m.c]=(bc[m.c]||0)+m.a);
  const rows=Object.entries(bc).sort((a,b)=>b[1]-a[1]);let off=0;const C=2*Math.PI*46;
  $('dsvg').innerHTML=`<circle cx="60" cy="60" r="46" fill="none" stroke="var(--line)" stroke-width="16"/>`+rows.map(([c,v])=>{const l=v/out*C,s=`<circle cx="60" cy="60" r="46" fill="none" stroke="${color(c)}" stroke-width="16" stroke-dasharray="${Math.max(0,l-1.5)} ${C}" stroke-dashoffset="${-off}"/>`;off+=l;return s}).join('');
  const rate=inc?Math.round(net/inc*100):null;
  $('dmid').innerHTML=rate===null?`<b>—</b>ahorro`:`<b class="${rate>=20?'pos':rate<0?'neg':''}">${rate}%</b>ahorrado`;
  $('leg').innerHTML=rows.length?rows.slice(0,6).map(([c,v])=>`<div><span class="dot" style="background:${color(c)}"></span><span>${esc(info(c).sh)}</span><span class="num">${eur(v)}</span></div>`).join(''):`<div class="mut" style="display:block">Sin gastos</div>`;
  $('list').innerHTML=mm.length?mm.map(m=>`<li>${ico(m.c)}<div>${esc(m.n||info(m.c).sh)}<small>${m.x?'Mes completo':+m.d.slice(8)+' '+MES[mo-1].slice(0,3)} · ${esc(info(m.c).sh)}</small></div><span class="num ${m.t==='in'?'pos':''}" style="font-weight:700">${m.t==='in'?'+':'−'}${eur(m.a,2)}</span>${m.x?'<span class="xl">Excel</span>':`<button class="x" data-del="${esc(m.id)}" aria-label="Borrar"><i data-lucide="trash-2"></i></button>`}</li>`).join('')
    :`<li class="empty" style="border:0"><i data-lucide="inbox"></i>Sin movimientos</li>`;
  const fd=$('fDate');if(!fd.value||fd.value.slice(0,7)!==cur)fd.value=cur===today().slice(0,7)?today():cur+'-01';
}
function shift(d){let [y,m]=cur.split('-').map(Number);m+=d;if(m<1){m=12;y--}if(m>12){m=1;y++}cur=y+'-'+pad(m);render()}
$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
$('list').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;const m=movs.find(x=>x.id===b.dataset.del);if(!m)return;
  movs=movs.filter(x=>x.id!==m.id);lastDel=m;delMov(m);render();toast(`Borrado ${eur(m.a,2)}`)});
let tt;function toast(t){$('toastT').textContent=t;$('toast').style.display='flex';clearTimeout(tt);tt=setTimeout(()=>$('toast').style.display='none',6000)}
$('undo').onclick=()=>{if(lastDel){movs.push(lastDel);putMov(lastDel);lastDel=null;render()}$('toast').style.display='none'};

/* Presupuesto */
function renderBud(){
  const sp={};monthMovs(cur).filter(m=>m.t==='out').forEach(m=>sp[grp(m)]=(sp[grp(m)]||0)+m.a);
  $('bud').innerHTML=CATS.out.map(([c,col,,sh])=>{const lim=+set.bud[c]||0,s=sp[c]||0,p=lim?Math.min(100,s/lim*100):(s?100:0),over=lim&&s>lim;
    return `<div class="b">${ico(c)}<div class="h"><span>${sh}</span>${editBud?`<input data-bud="${c}" inputmode="decimal" value="${lim}" aria-label="Límite ${c}">`:`<span class="num ${over?'neg':'mut'}">${eur(s)} / ${eur(lim)}</span>`}</div><div class="t"><i style="width:${p}%;background:${over?'var(--coral)':col}"></i></div></div>`}).join('');
}
$('bud').addEventListener('change',e=>{const c=e.target.dataset.bud;if(!c)return;const v=parseN(e.target.value);if(!isNaN(v)){set.bud[c]=v;saveSet()}});
$('editBud').onclick=()=>{editBud=!editBud;$('editBud').querySelector('span').textContent=editBud?'Listo':'Límites';renderBud();icons()};

/* Histórico */
function series(){
  const app={};movs.forEach(m=>{const k=m.d.slice(0,7);app[k]=(app[k]||0)+(m.t==='in'?m.a:-m.a)});
  const lastApp=Object.keys(app).sort().pop()||'',endY=Math.max(2026,+lastApp.slice(0,4)||0),out=[];
  for(let y=2022;y<=endY;y++)for(let m=1;m<=12;m++){const k=y+'-'+pad(m),h=HIST[y]?HIST[y][m-1]:null,v=(h||0)+(app[k]||0);
    if(y===2022&&h===null&&app[k]===undefined)continue;if(y>2026&&k>lastApp)continue;out.push({k,v:v||0,app:app[k]!==undefined})}
  return out;
}
const hs=$('hsvg');let S=[];
const draw=()=>{S=series();const W=hs.clientWidth,H=hs.clientHeight;if(!W)return;
  const P={l:W<520?4:40,r:4,t:10,b:24};let cum=0;const cs=S.map(o=>cum+=o.v);
  const vals=[...S.map(o=>o.v),...cs,0],mx=Math.max(...vals),mn=Math.min(...vals);
  const y=v=>P.t+(mx-v)/(mx-mn)*(H-P.t-P.b),bw=(W-P.l-P.r)/S.length;let g='';
  if(W>=520)[-1000,0,1000].filter(v=>v>mn&&v<mx).forEach(v=>g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${P.l-6}" y="${y(v)+4}" fill="var(--mut)" font-size="12" text-anchor="end">${v?(v/1000)+'k':'0'}</text>`);
  S.forEach((o,i)=>{const x=P.l+i*bw,y0=y(0),y1=y(o.v);
    g+=`<rect x="${x+bw*.14}" y="${Math.min(y0,y1)}" width="${Math.max(1,bw*.72)}" height="${Math.max(1.5,Math.abs(y1-y0))}" rx="${Math.min(3,bw*.3)}" fill="${o.v>=0?'#14c38e':'#ff5b4f'}" opacity="${o.app?1:.85}"/>`;
    if(o.k.endsWith('-01'))g+=`<text x="${x}" y="${H-5}" fill="var(--mut)" font-size="12" font-weight="600">${W<520?"'"+o.k.slice(2,4):o.k.slice(0,4)}</text>`});
  g+=`<polyline fill="none" stroke="#2f3cff" stroke-width="2.5" stroke-linejoin="round" points="${cs.map((v,i)=>(P.l+(i+.5)*bw)+','+y(v)).join(' ')}"/>`;
  hs.innerHTML=g;$('cum').textContent=(cum>=0?'+':'')+eur(cum);
};
const ro=new ResizeObserver(draw);ro.observe(hs);
hs.addEventListener('pointermove',e=>{const r=hs.getBoundingClientRect(),l=r.width<520?4:40,bw=(r.width-l-4)/S.length,o=S[Math.floor((e.clientX-r.left-l)/bw)];if(!o)return;
  const [yy,mm]=o.k.split('-');$('read').innerHTML=`<span class="dot" style="background:${o.v>=0?'#14c38e':'#ff5b4f'}"></span>${MES[mm-1].slice(0,3)} ${yy} · ${(o.v>=0?'+':'')+eur(o.v)}`});
function renderYears(){const by={};series().forEach(o=>{const y=o.k.slice(0,4);by[y]=(by[y]||0)+o.v});
  $('yrs').innerHTML=Object.entries(by).slice(-5).map(([y,v])=>`<span class="pill num">${y} <b class="${v>=0?'pos':'neg'}">${v>=0?'+':''}${eur(v)}</b></span>`).join('')}

/* Ideas */
function renderTips(){
  const a=set.acc,liq=a.tre+a.san+a.cash,gm=avgSpend(),mm=monthMovs(cur),inc=mm.filter(m=>m.t==='in').reduce((s,m)=>s+m.a,0),out=mm.filter(m=>m.t==='out').reduce((s,m)=>s+m.a,0),T=[];
  if(inc){const r=(inc-out)/inc*100;T.push(r>=20?['#14c38e','trophy',`${Math.round(r)} % ahorrado`,'Por encima del 20 % recomendado. ¡Sigue así!']:['#ff5b4f','target',`Meta: ahorrar ${eur(inc*.2)}`,`Te faltan ${eur(inc*.2-(inc-out))} para guardar el 20 %.`])}
  const over=CATS.out.map(([c,,,sh])=>[sh,mm.filter(m=>m.t==='out'&&grp(m)===c).reduce((s,m)=>s+m.a,0)-(+set.bud[c]||0)]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);
  if(over.length)T.push(['#ff4d8d','alert-triangle',`${over[0][0]}: +${eur(over[0][1])}`,'Por encima del límite este mes.']);
  T.push(['#6c63ff','tags','Etiqueta «Otros»','En 2026 fue el 77 % del gasto (9.663 €). Ponle nombre a cada gasto.']);
  T.push(['#2f3cff','piggy-bank',`Mueve ${eur(a.cash+a.san>600?a.cash+a.san-600:0)}`,'Efectivo y Santander no rinden. Pásalos a la cuenta remunerada (ya te ha dado 39 €).']);
  T.push(['#ff9f1c','fuel','Gasolina ×3','De ~38 €/mes a ~113 €/mes desde septiembre. Compara gasolineras y agrupa trayectos.']);
  T.push(['#14c38e','repeat','Automatiza el ahorro','Al acabar de pagar el ordenador, aparta esos 85 €/mes el día de cobro.']);
  T.push(['#b14dff','pie-chart','Diversifica','Tus inversiones están en solo dos acciones. Repartir entre más valores reduce el riesgo.']);
  $('tips').innerHTML=T.map(([c,ic,t,p])=>`<div class="tip" style="background:${c}"><span class="ic"><i data-lucide="${ic}"></i></span><b>${esc(t)}</b><p>${esc(p)}</p></div>`).join('');
}
$('copy').onclick=async()=>{const csv='fecha;tipo;categoria;importe;nota\n'+[...movs].sort((x,y)=>x.d.localeCompare(y.d)).map(m=>[m.d,m.t==='in'?'ingreso':'gasto',m.c,String(m.a).replace('.',','),'"'+(m.n||'').replace(/"/g,'""')+'"'].join(';')).join('\n');
  try{await navigator.clipboard.writeText(csv);$('copyT').textContent='¡Copiado!'}catch(e){$('copyT').textContent='No se pudo copiar'}setTimeout(()=>$('copyT').textContent='Copiar CSV',2500)};

function render(){renderAcc();renderChips();renderMonth();renderBud();draw();renderYears();renderTips();icons()}

/* Guardado */
function syncMsg(){$('sync').textContent=mode==='db'?'· sincronizado':''}
function putMov(m){saveLocal();if(db&&uid)db.collection('data/users/'+uid+'/lists/movs').doc(m.id).set(m).catch(()=>{})}
function delMov(m){saveLocal();if(db&&uid)db.collection('data/users/'+uid+'/lists/movs').doc(m.id).delete().catch(()=>{})}
let st;function saveSet(){saveLocal();renderTips();icons();clearTimeout(st);st=setTimeout(()=>{if(db&&uid)db.collection('data/users/'+uid).doc('settings').set({acc:set.acc,bud:set.bud,custom:set.custom}).catch(()=>{})},800)}

$('bk').onclick=()=>{const b=new Blob([JSON.stringify({movs,set})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='finanzas-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('rs').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const s=JSON.parse(await f.text());if(!Array.isArray(s.movs))throw 0;movs=s.movs.filter(m=>m&&m.id&&m.d&&+m.a>0);set=mergeSet(s.set||{});saveLocal();render();toast('Copia restaurada')}catch(_){toast('Archivo no válido')}e.target.value=''};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
render();addEventListener('load',icons);
const timer=setTimeout(syncMsg,10000);
(async()=>{try{if(typeof claude==='undefined')return;
  const d=await claude.use('db'),u=await claude.use('user');if(!d||!u){clearTimeout(timer);return}
  const id=await u.id();if(!id)return;db=d;uid=id;
  db.collection('data/users/'+uid).doc('settings').onSnapshot(sn=>{if(sn.exists){set=mergeSet(sn.data());saveLocal();render()}},()=>{});
  db.collection('data/users/'+uid+'/lists/movs').onSnapshot(sn=>{clearTimeout(timer);mode='db';syncMsg();
    const remote=sn.docs.map(x=>({...x.data()}));
    if(!remote.length&&movs.length&&!(sn.metadata&&sn.metadata.fromCache)){movs.forEach(m=>putMov(m));return}
    movs=remote;saveLocal();render()},()=>clearTimeout(timer));
}catch(e){}})();
}
