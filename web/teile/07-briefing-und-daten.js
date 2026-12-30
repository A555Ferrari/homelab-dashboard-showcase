/* ---- Briefing und Meldungen ---- */
function briefing(){ // [[Titel,[Zeilen]],…]
  if(!D||!D.brief)return []; const A=[]; for(const b of D.brief.text.split(/\n\s*\n/)){const z=b.split('\n').map(x=>x.trim()).filter(Boolean); if(z.length)A.push([z[0],z.slice(1).map(x=>x.replace(/^[•…]\s*/,''))])} return A;
}
const tagNr=t=>Math.round((new Date(t*1000).setHours(12,0,0,0)-new Date().setHours(12,0,0,0))/864e5);
function termine(){ // {heute:[[min,Text]],morgen:[…],ganz:[…]}
  const B=briefing(), alter=D&&D.brief?tagNr(D.brief.t):-9, L=n=>(B.find(b=>b[0].startsWith(n))||[0,[]])[1].filter(z=>/^\d|^ganztags/.test(z)).map(z=>{z=z.replace(/\s*\[[^\]]*\]\s*$/,'').trim();const m=z.match(/^(\d+):(\d+)(?:-(\d+):(\d+))?\s+(.*)/);return m?{ab:+m[1]*60+ +m[2],bis:m[3]?+m[3]*60+ +m[4]:+m[1]*60+ +m[2]+60,text:m[5]}:{ab:-1,bis:1441,text:z.replace(/^ganztags\s+/,'')}});
  const d=new Date(), min=d.getHours()*60+d.getMinutes(), h=(alter===0?L('Heute'):alter===-1?L('Morgen'):[]).filter(x=>x.bis>min), m=alter===0?L('Morgen'):[]; return {heute:h,morgen:m,min,da:alter===0||alter===-1};
}
const zeitText=x=>x.ab<0?x.text:p2(Math.floor(x.ab/60))+':'+p2(x.ab%60)+' '+x.text;
function heute(){
  const u=$('heute').querySelector('ul'), T=termine(); u.textContent=''; let titel='Heute', L=T.heute;
  if(!L.some(x=>x.ab>=0)&&T.min>17*60&&T.morgen.length){titel='Morgen';L=T.morgen}
  const tg=new Date(Date.now()+(titel==='Morgen'?864e5:0)); $('heute').querySelector('h2').textContent=titel+', '+tg.toLocaleDateString('de-CH',{weekday:'long',day:'numeric',month:'long'});
  L=[...L].sort((a,b)=>(a.ab<0)-(b.ab<0)||a.ab-b.ab); for(const x of L.slice(0,2))u.append(el('li',zeitText(x)));
  if(!L.length)u.append(el('li',T.da?'Kein Termin':'Noch kein Briefing'));
  const p=briefing().find(b=>/^Mails/.test(b[0])), n=p&&p[0].match(/\d+/); if(n&&D&&tagNr(D.brief.t)===0)u.append(el('li',n[0]+(n[0]==='1'?' Mail':' Mails')+' am Morgen'));
  $('heute').querySelector('.mehr').hidden=!(D&&D.brief);
}
const kern=m=>/^Der Gaming-PC läuft seit/.test(m.text)?'pc':m.id;
function meldungen(){
  const L=D&&D.meld||[], u=$('meld').querySelector('ul'), da=new Set(), Z=[]; u.textContent='';
  for(const m of L){const k=kern(m);if(da.has(k)||(k==='pc'&&!D.pc))continue;da.add(k);Z.push(m)} // «läuft seit 15, 30, 60 Minuten» nur einmal
  for(const m of Z.slice(0,2)){const li=el('li'),t=el('time',hm(m.t));li.append(t,el('span',m.text));u.append(li)}
  if(!Z.length)u.append(el('p','Nichts in den letzten 24 Stunden'));
  const b=$('meld').querySelector('.mehr');b.hidden=!L.length;b.textContent=L.length===1?'Ansehen':'Alle '+L.length+' ansehen';
}
document.querySelectorAll('.mehr').forEach(b=>b.addEventListener('click',()=>{
  const i=$('inhalt'); i.textContent=''; if(!D)return;
  if(b.dataset.blatt==='brief'){
    $('titel').textContent='Morgen-Briefing'; const n=tagNr(D.brief.t); i.append(el('p',(n===0?'Heute':n===-1?'Gestern':new Date(D.brief.t*1000).toLocaleDateString('de-CH',{day:'numeric',month:'long'}))+' um '+hm(D.brief.t)+' Uhr'));
    for(const [t,Z] of briefing()){if(/^Guten Morgen/.test(t))continue;i.append(el('h3',t));const u=el('ul');for(const z of Z)u.append(el('li',z));i.append(u)}
  }else{
    $('titel').textContent='Meldungen'; const u=el('ul',null,'liste');
    for(const m of D.meld){const li=el('li'),d=el('div');li.append(el('time',hm(m.t)));if(m.titel&&m.titel!=='JARVIS')d.append(el('b',m.titel));d.append(el('p',m.text));if(/^https?:\/\//.test(m.link)){const a=el('a','Öffnen');a.href=m.link;a.target='_blank';a.rel='noopener';d.append(a)}li.append(d);u.append(li)}
    i.append(u);
  }
  $('dialog').showModal(); $('dialog').scrollTop=0;
}));
$('zu').addEventListener('click',()=>$('dialog').close());
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()});

/* ---- Daten ---- */
let minute='';
function uhr(){const h=hm(jetzt());$('uhr').textContent=h;if(h!==minute&&!ZR){if(minute)szene();minute=h}} // das Bild geht jede Minute mit, auch ohne Verbindung
function stand(stufe,satz,alt){if(ZR)return;document.body.className=stufe+(alt?' alt':'');$('satz').textContent=satz}
function zeigen(){
  if(ZR)return;
  const alt=Date.now()/1000-D.t, tag=Math.floor(D.an_h/24), pr=D.bereiche.filter(b=>b.stufe!=='ok').map(b=>b.name+': '+b.wert).join('. ');
  if(alt>240)stand('bad','Wächter meldet sich nicht. Letzte Messung vor '+(alt<7200?Math.round(alt/60)+' Minuten':Math.round(alt/3600)+' Stunden')+'.',true);
  else stand(D.stufe||'warn',pr||(D.stufe==='ok'?(D.satz||'Alles läuft')+(tag>0?', seit '+(tag===1?'einem Tag':tag+' Tagen'):''):D.satz||'Keine Übersicht'));
  const w=$('werte'); w.textContent='';
  for(const [v,n] of [[zahl(D.temp)+' °C',['Prozessor',', '+zahl(D.cpu)+' % Last']],[zahl(D.ram_gb,istHandy()?0:1)+' GB',istHandy()?['Speicher']:['von '+zahl(D.ram_total)+' GB Speicher']],[zahl(D.frei)+' GB',[istHandy()?'frei':'Platz frei']],[D.backup?hm(D.backup):'–',[istHandy()?'Backup':'nächstes Backup']]]){const d=el('div'),t=el('dt',n[0]);if(n[1])t.append(el('span',n[1],'lang'));d.append(t,el('dd',v));w.append(d)}
  const q=D.wetter, a=$('wetter'); a.hidden=!q; if(q){a.firstChild.textContent=zahl(q.temp)+' °C';a.lastChild.textContent=wort(wetter().c)+', '+zahl(q.tage[0][0])+' bis '+zahl(q.tage[0][1])+' °C'}
  uhr(); bedienung(); heute(); meldungen(); szene(); if($('wort').hidden)augen(normal()); proaktiv();
}
async function laden(){
  try{const r=await fetch('/daten',{cache:'no-store'}); if(!r.ok)throw 0; D=await r.json()}
  catch(e){stand('bad','Keine Verbindung. Ist Tailscale an?',true);return}
  zeigen();
}
// Handy: Leiste unten
$('reiter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r==='funke'){panel(true);return}
  for(const x of $('reiter').children)x.toggleAttribute('aria-current',false);b.setAttribute('aria-current','page');document.body.dataset.reiter=b.dataset.r;if(b.dataset.r==='start')szene();weiter()});
new MutationObserver(()=>{if(D&&!ZR)zeigen();else szene()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
uhr(); bedienung(); szene(); laden();
setInterval(()=>{if(!document.hidden)laden()},30000);
setInterval(uhr,2000);
setInterval(()=>{if(!document.hidden&&Object.keys(warte).length)laden()},4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)laden()});
let rz; addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(szene,120)});
</script>
</body>
</html>
