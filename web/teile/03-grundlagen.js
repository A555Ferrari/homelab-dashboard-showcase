const $=id=>document.getElementById(id), p2=x=>String(x).padStart(2,'0'), hm=t=>{const d=new Date(t*1000);return p2(d.getHours())+':'+p2(d.getMinutes())};
const zahl=(v,n=0)=>v==null?'–':v.toLocaleString('de-CH',{minimumFractionDigits:n,maximumFractionDigits:n});
const el=(t,text,k)=>{const e=document.createElement(t);if(text!=null)e.textContent=text;if(k)e.className=k;return e};
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Vorschau zum Ausprobieren: /?zeit=6.5&wetter=71&datum=2027-04-20 (Stunde, Wettercode von Open-Meteo, Tag)
const Q=new URLSearchParams(location.search), jetzt=()=>{if(ZR)return ZR.t;if(!Q.has('zeit')&&!Q.has('datum'))return Date.now()/1000;const d=Q.has('datum')?new Date(Q.get('datum')+'T'+hm(Date.now()/1000)):new Date();if(Q.has('zeit'))d.setHours(0,Math.round(Q.get('zeit')*60),0,0);return d/1000};
const istHandy=()=>document.documentElement.classList.contains('handy');
let ZR=null; // Zeitraffer
let D=null, filter='';
try{filter=localStorage.getItem('filter')||''}catch(e){}

/* ---- Schalter: eine Liste für Leiste und Karten. Ausschalten braucht einen zweiten Klick. ---- */
const warte={}; let frage='', frageUhr, meldUhr;
function lage(a){ // null = nicht schaltbar
  if(!D)return null;
  if(a.vm){const s=D.vms&&D.vms[a.vm]; if(!s)return null; const an=s==='running'; return {an,url:'/vm/'+a.vm+(an?'/stop':'/start'),text:an?'Stoppen':'Starten',lauf:an?'fährt herunter':'startet',wert:an?'läuft':'aus'}}
  if(a.pc&&D.pc!=null){const b=D.bereiche.find(b=>b.id==='pc'); return {an:D.pc,url:D.pc?'/pc/aus':'/pc/an',text:D.pc?'Ausschalten':'Einschalten',lauf:D.pc?'fährt herunter':'startet',wert:D.pc?(b&&/^an/.test(b.wert)?b.wert:'an'):'aus'}}
  return null;
}
function melde(t){const m=$('meldung');m.textContent=t;m.hidden=false;clearTimeout(meldUhr);meldUhr=setTimeout(()=>m.hidden=true,6000)}
const laeuft=(n,k)=>{const w=warte[n]; if(w&&(w.url!==k.url||Date.now()>w.bis))delete warte[n]; return !!warte[n]};
async function schalte(n,k,sicher){
  if(!sicher&&k.an&&frage!==k.url){frage=k.url;clearTimeout(frageUhr);frageUhr=setTimeout(()=>{frage='';bedienung()},5000);bedienung();return}
  frage='';clearTimeout(frageUhr);warte[n]={url:k.url,bis:Date.now()+200000};bedienung();
  const r=await fetch(k.url,{method:'POST'}).then(r=>r.json()).catch(()=>({ok:false,text:'Keine Verbindung zum Server'}));
  if(!r.ok){delete warte[n];melde(r.text||'Das hat nicht geklappt');bedienung()}
  laden();
}
function bedienung(){schalter();raster()}
function schalter(){
  const u=$('schalter').querySelector('ul'), fokus=document.activeElement&&document.activeElement.dataset.s; u.textContent='';
  for(const a of APPS){
    if(!a.vm&&!a.pc)continue; const k=lage(a); if(!k)continue;
    const n=a.pc?'Gaming-PC':a.n, w=laeuft(a.n,k), offen=frage===k.url, li=el('li'), s=el('span'), b=el('button',null,'sw'+(offen?' sicher':''));
    if(a.vm&&k.an&&!istHandy()){const l=el('a',n);l.href='/konsole/'+a.vm;l.target='_blank';l.rel='noopener';s.append(l)}else s.append(n);
    s.append(el('small',w?k.lauf:offen?'nochmals klicken':k.wert.replace(/^an seit /,'seit '),offen?'sicher':''));
    if(a.vm&&k.an&&istHandy()){const l=el('a','Konsole öffnen','konsole');l.href='/konsole/'+a.vm;l.target='_blank';l.rel='noopener';s.append(l)}
    b.type='button';b.dataset.s=a.n;b.setAttribute('role','switch');b.setAttribute('aria-checked',k.an);b.setAttribute('aria-label',offen?n+' wirklich ausschalten':n);b.disabled=w;
    b.addEventListener('click',()=>schalte(a.n,k)); li.append(s,b); u.append(li); if(fokus===a.n)b.focus({preventScroll:true});
  }
  if(!u.children.length)u.append(el('li',D?'Proxmox und PC antworten nicht':''));
}

/* ---- Applications ---- */
function raster(){
  const fokus=document.activeElement&&document.activeElement.dataset.n, u=$('raster'); u.textContent='';
  for(const b of $('filter').children)b.setAttribute('aria-pressed',b.dataset.f===filter);
  for(const a of APPS){
    if(filter&&a.g!==filter)continue;
    const li=el('li',null,a.k||''), k=lage(a); let d=a.d, url=a.u, da=true;
    if(a.vm){url='/konsole/'+a.vm; if(D&&D.vms){if(!k){da=false;d='Noch nicht gebaut'}else if(k.an)d='Läuft, Konsole öffnen';else{d='Aus';li.classList.add('aus')}}}
    if(a.pc&&k)d='Gaming-PC ist '+k.wert;
    if(a.p&&D){const b=D.bereiche.find(b=>b.id===a.p[0]), z=b&&b.details.find(z=>z[0]===a.p[1]); if(z&&z[2]!=='ok'){d='Gestört: '+z[1];li.classList.add('stoer')}}
    const e=el(da?'a':'div'); if(da){e.href=url;e.target='_blank';e.rel='noopener';e.dataset.n=a.n}else e.className='leer';
    e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+I[a.i]+'</svg><span><b></b><small></small></span>';
    e.querySelector('b').textContent=a.n; e.querySelector('small').textContent=d; li.append(e);
    if(k){const w=laeuft(a.n,k), offen=frage===k.url, b=el('button',w?k.lauf:offen?'Wirklich '+k.text.toLowerCase()+'?':k.text,'knopf'+(offen?' sicher':'')); b.type='button';b.disabled=w;b.setAttribute('aria-label',a.n+': '+b.textContent);b.addEventListener('click',()=>schalte(a.n,k));li.append(b)}
    u.append(li); if(fokus===a.n)e.focus({preventScroll:true});
  }
}
$('filter').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; filter=b.dataset.f; try{localStorage.setItem('filter',filter)}catch(x){} raster()});
for(const a of APPS.filter(a=>a.direkt).sort((a,b)=>a.direkt-b.direkt)){const li=el('li'),l=el('a',a.n);l.href=a.u;l.target='_blank';l.rel='noopener';li.append(l);$('direkt').querySelector('ul').append(li)}

/* ---- Sonne und Mond am eingestellten Ort: Höhe und Himmelsrichtung ---- */
const RAD=Math.PI/180, BR=K.ort.breite*RAD, LG=K.ort.laenge;
function ort(n,l,b){ // ekliptikale Länge und Breite in Grad
  const e=23.439*RAD; l*=RAD;b*=RAD;
  const ra=Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l)), de=Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l)), h=(280.46062+360.98564737*n+LG)*RAD-ra;
  return {h:Math.asin(Math.sin(BR)*Math.sin(de)+Math.cos(BR)*Math.cos(de)*Math.cos(h))/RAD, az:(Math.atan2(-Math.cos(de)*Math.sin(h),Math.sin(de)*Math.cos(BR)-Math.cos(de)*Math.sin(BR)*Math.cos(h))/RAD+360)%360};
}
const tage=t=>t/86400+2440587.5-2451545;
function sonne(t){const n=tage(t), g=(357.528+.9856003*n)*RAD; return ort(n,280.46+.9856474*n+1.915*Math.sin(g)+.02*Math.sin(2*g),0)}
function mondort(t){const n=tage(t); return ort(n,218.316+13.176396*n+6.289*Math.sin((134.963+13.064993*n)*RAD),5.128*Math.sin((93.272+13.22935*n)*RAD))}
const hoehe=t=>sonne(t).h;
