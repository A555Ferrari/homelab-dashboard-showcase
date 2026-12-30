/* Was Funke weiss. Jeder Rat: id (einmal am Tag sagen), w (Wichtigkeit), text, tun: [[Knopf, Aktion]] */
const oeffne=u=>()=>window.open(u,'_blank','noopener'), link=n=>(APPS.find(a=>a.n===n)||{u:'/'}).u;
const dauer=m=>m<60?m+' Minuten':m<120?'einer Stunde':Math.floor(m/60)+' Stunden';
const schaltKnopf=(a,text)=>{const k=lage(a);return k?[text||k.text,()=>{schalte(a.n,k,true);melde((a.pc?'Gaming-PC':a.n)+' '+k.lauf)}]:null};
const PCAPP=APPS.find(a=>a.pc);
function pcStunden(){const b=D.bereiche.find(b=>b.id==='pc'),m=b&&b.wert.match(/(\d+)\s*(Std|Min|Tag)/);return !D.pc||!m?0:m[2]==='Std'?+m[1]:m[2]==='Tag'?24*m[1]:m[1]/60}
function regenText(){ // aus den nächsten Stunden
  const R=D.wetter&&D.wetter.regen||[], nass=r=>r[1]>=.2&&r[2]>=40; if(!R.length)return null;
  if(nass(R[0])){const e=R.find(r=>!nass(r));return {jetzt:true,text:e?'Es regnet noch bis etwa '+hm(e[0])+' Uhr.':'Es regnet noch länger.'}}
  const a=R.find(nass); return a?{t:a[0],text:'Ab etwa '+hm(a[0])+' Uhr kommt Regen.'}:null;
}
const klein=w=>/^(Klar|Meist|Leicht|Bedeckt|Stark|Wechselnd)/.test(w)?w[0].toLowerCase()+w.slice(1):w; // «leichter Regen», aber «Regen»
function wetterText(){const q=D.wetter;if(!q)return 'Das Wetter kommt gerade nicht durch.';const [h,m]=q.tage,r=regenText();return 'Draussen sind es '+zahl(q.temp)+' °C, '+klein(wort(q.code))+'. '+(r?r.text+' ':'')+'Morgen '+zahl(m[0])+' bis '+zahl(m[1])+' °C, '+klein(wort(m[2]))+'.'}
function rat(){
  const R=[], T=termine(), h=new Date().getHours(), jetztS=Date.now()/1000, K=D.kurve.map(k=>k[1]).sort((a,b)=>a-b), mitte=K[K.length>>1], dazu=(id,w,text,...tun)=>R.push({id,w,text,tun:tun.filter(Boolean)});
  for(const b of D.bereiche)if(b.stufe!=='ok')dazu('stoer-'+b.id+b.wert,5,b.name+': '+b.wert+'.',['Ansehen',oeffne(link('Monitoring'))]);
  const naechst=T.heute.find(x=>x.ab>T.min&&x.ab-T.min<=120); if(naechst){const m=naechst.ab-T.min;dazu('termin-'+naechst.ab+(m<=20?'b':''),m<=20?4:3,'In '+(m<60?m+(m===1?' Minute':' Minuten'):dauer(m))+' hast du «'+naechst.text+'».')}
  const p=pcStunden(); if(p>=2)dazu('pc-'+Math.floor(p/2),3,'Der Gaming-PC läuft seit '+(p<48?Math.floor(p)+' Stunden':Math.floor(p/24)+' Tagen')+'. Brauchst du ihn noch?',schaltKnopf(PCAPP));
  const an=APPS.filter(a=>a.vm&&D.vms&&D.vms[a.vm]==='running'); if((h>=22||h<6)&&an.length)dazu('vm-nacht',2,an.map(a=>a.n).join(' und ')+(an.length>1?' laufen':' läuft')+' noch. Über Nacht ausschalten?',an.length===1&&schaltKnopf(an[0],'Stoppen'));
  if(mitte&&D.temp>=mitte+18&&D.temp>=72)dazu('heiss-'+h,3,'Der Server hat gerade '+zahl(D.temp)+' °C, normal sind um '+zahl(mitte)+'.',['Verlauf',oeffne(link('Monitoring'))]);
  if(D.disk_alt!=null){const weg=(D.disk-D.disk_alt)/100*D.frei/(1-D.disk/100); if(weg>=3)dazu('platz',2,'Die Platte ist seit gestern um '+zahl(weg)+' GB voller. Frei sind noch '+zahl(D.frei)+' GB.',['Ansehen',oeffne(link('Monitoring'))])}
  const r=regenText(); if(r&&!r.jetzt&&r.t-jetztS<6*3600)dazu('regen-'+hm(r.t),2,r.text);
  if(D.wetter&&h>=17){const m=D.wetter.tage[1];if(m[0]<=1)dazu('frost',2,'Morgen früh wird es '+zahl(m[0])+' °C. Es kann glatt sein.');else dazu('morgen',1,'Morgen: '+klein(wort(m[2]))+', '+zahl(m[0])+' bis '+zahl(m[1])+' °C.')}
  const f=T.morgen.filter(x=>x.ab>=0)[0]; if(h>=19&&f)dazu('erster',1,'Morgen steht als Erstes um '+zeitText(f)+' an.');
  if(D.vms&&D.pc===false&&!an.length&&(h>=22||h<4))dazu('nacht',1,'PC und VMs sind aus, das Backup läuft um '+(D.backup?hm(D.backup):'–')+'. Gute Nacht.');
  return R.sort((a,b)=>b.w-a.w);
}
/* Von selbst melden: Neues einmal am Tag, höchstens alle vier Minuten, Dringendes sofort */
let gesagt={}, letztesWort=0, gesagtTag=new Date().toDateString();
try{const g=JSON.parse(localStorage.getItem('funke')||'{}');if(g.tag===gesagtTag)gesagt=g.ids}catch(e){}
function proaktiv(){
  const tag=new Date().toDateString(); if(tag!==gesagtTag){gesagt={};gesagtTag=tag} // die Seite bleibt oft tagelang offen
  const R=rat(), offen=R.filter(r=>r.w>=3).length; $('punkt').hidden=!offen; $('reiter').lastElementChild.classList.toggle('neu',!!offen);
  if(!$('panel').hidden||!$('wort').hidden||document.hidden||Q.has('stumm'))return;
  const r=R.find(r=>!gesagt[r.id]); if(!r||(Date.now()-letztesWort<240000&&r.w<4))return;
  gesagt[r.id]=1; letztesWort=Date.now(); try{localStorage.setItem('funke',JSON.stringify({tag:gesagtTag,ids:gesagt}))}catch(e){} sage(r);
}
function knoepfe(ort,tun){tun.forEach(([t,f],i)=>{const b=el('button',t,'tun'+(i?' leise':''));b.type='button';b.addEventListener('click',e=>{e.stopPropagation();$('wort').hidden=true;f()});ort.append(b)})}
function sage(r){const w=$('wort');w.textContent='';w.append(el('b',r.text));knoepfe(w,r.tun);w.hidden=false;wortOrt();augen(D.stufe==='ok'?'froh':'offen');clearTimeout(wortUhr);wortUhr=setTimeout(()=>{w.hidden=true;augen(normal())},r.tun.length?20000:11000)}
function wortOrt(){const w=$('wort');if(w.hidden)return;w.style.right=Math.max(istHandy()?20:12,$('szene').clientWidth-bootX-16)+'px';w.style.bottom=($('szene').clientHeight-bootY+4)+'px'}

/* Fragen: zuerst selbst (sofort), sonst die KI */
function selbst(q){
  const f=q.toLowerCase().trim(), frage=/^(ist|sind|läuft|laufen|hat|wie|was|wann|warum|wieso)\b|\?$/.test(f), A=(text,...tun)=>({text,tun:tun.filter(Boolean)}); if(f.length>70)return null;
  if(/zeitraffer|stimmung|jahreszeit/.test(f))return A('Ein Tag in jeder Jahreszeit. Antippen beendet es.',['Abspielen',zeitraffer]);
  const meint=a=>(a.w||[a.n.toLowerCase()]).some(w=>f.includes(w)), ziel=APPS.find(a=>a.vm&&meint(a))||(/\b(gaming|pc|computer|rechner)\b/.test(f)?PCAPP:null);
  if(ziel){const n=ziel.pc?'Der Gaming-PC':(ziel.die?'Die ':'')+ziel.n, wen=ziel.pc?'den Gaming-PC':(ziel.die?'die ':'')+ziel.n, k=lage(ziel), aus=/\b(aus|ausschalten|stopp|stoppen|stoppe|herunterfahren|runterfahren|abschalten)\b/.test(f), an=/\b(an|ein|einschalten|start|starte|starten|wecke|wecken|hochfahren|anmachen)\b/.test(f);
    if(!k&&(an||aus||frage))return A(n+(ziel.vm?' gibt es noch nicht, oder Proxmox antwortet nicht.':' ist gerade nicht erreichbar.'));
    if(frage&&!/warum|wieso|wie viel|was kann/.test(f)&&(an||aus||/läuft|status/.test(f)))return A(n+' ist '+(k.an?(ziel.vm?'an':k.wert.replace(/\.$/,'')):'aus')+'.',schaltKnopf(ziel),ziel.vm&&k.an&&['Konsole',oeffne('/konsole/'+ziel.vm)]);
    if(!frage&&(an||aus)){if(k.an===!aus)return A(n+' ist schon '+(k.an?'an':'aus')+'.');return A((aus?'Soll ich '+wen+' herunterfahren?':'Soll ich '+wen+' starten?'),schaltKnopf(ziel,aus?'Ja, ausschalten':'Ja, starten'))}
    if(ziel.vm&&/konsole|öffne/.test(f)&&k.an)return A(n+' läuft.',['Konsole öffnen',oeffne('/konsole/'+ziel.vm)]);
  }
  if(/^(öffne|zeig|zeige|geh zu|start(e)?)\b/.test(f)){const a=APPS.find(a=>a.u&&meint(a));if(a)return A(a.n+': '+a.d+'.',['Öffnen',oeffne(a.u)])}
  if(/(erstell|eintrag|trag |lösch|verschieb|erinner|schreib|such|erklär)/.test(f))return null;
  if(/wetter|regen|regnet|schirm|schnei|schnee|draussen|jacke/.test(f))return A(wetterText());
  if(/steht.*an|termin|kalender|was.*(heute|morgen)/.test(f)){const T=termine();if(!T.da)return null;const l=(L,n)=>L.length?n+': '+L.map(zeitText).join(', ')+'.':n+': nichts.';return A(l(T.heute,'Heute noch')+'\n'+l(T.morgen,'Morgen'),D.brief&&['Briefing lesen',()=>document.querySelector('[data-blatt=brief]').click()])}
  if(/temperatur|warm|heiss|grad\b/.test(f)){const K=D.kurve;if(!K.length)return null;const x=K.reduce((a,b)=>b[1]>a[1]?b:a);return A('Der Server hat '+zahl(D.temp)+' °C. Am wärmsten war es um '+hm(x[0])+' Uhr mit '+zahl(x[1])+' °C.')}
  if(/\bram\b|arbeitsspeicher/.test(f))return A(zahl(D.ram_gb,1)+' von '+zahl(D.ram_total)+' GB sind belegt.');
  if(/platz|speicher|platte|voll/.test(f)){const w=D.disk_alt==null?null:(D.disk-D.disk_alt)/100*D.frei/(1-D.disk/100);return A(zahl(D.frei)+' GB sind frei, die Platte ist zu '+zahl(D.disk)+' % voll.'+(w!=null&&Math.abs(w)>=1?' Das sind '+zahl(Math.abs(w))+' GB '+(w>0?'weniger':'mehr')+' Platz als gestern.':''))}
  if(/backup|sicherung/.test(f)){const b=D.bereiche.find(b=>b.id==='backups');return A((b?(b.stufe==='ok'?'Das letzte Backup war '+b.wert+', alles in Ordnung. ':'Backups: '+b.wert+'. '):'')+(D.backup?'Das nächste kommt um '+hm(D.backup)+' Uhr.':''))}
  if(/meldung|benachrichtig|verpasst/.test(f))return A(D.meld.length?D.meld.slice(0,3).map(m=>hm(m.t)+' '+m.text).join('\n'):'In den letzten 24 Stunden kam nichts.');
  if(/\bnews\b|nachrichten|schlagzeilen/.test(f)){const N=briefing().filter(b=>/^News/.test(b[0]));if(N.length)return A(N.map(b=>b[1].slice(0,3).join('\n')).join('\n'))}
  if(/vollmond|mondphase|^wie.*\bmond\b/.test(f)){const m=mond(Date.now()/1000),zu=(.5-m+1)%1*29.53;return A(zu<1||zu>28.5?'Heute ist Vollmond.':'Noch '+Math.round(zu)+' Tage bis Vollmond.')}
  if(/\bsonne\b|dunkel|hell\b/.test(f)){const w=wechsel(Date.now()/1000,Date.now()/1000+86400);return A(w.map(x=>'Die Sonne geht um '+hm(x[0])+(x[1]?' auf.':' unter.')).join(' '))}
  if(/^(hallo|hoi|hey|hi|yo|sali|salut|moin|servus|na)\b[^?]{0,8}$|^(was|wie) (läuft|lauft|geht|gaht)( ?s| so| ab| bei dir)?( mein| min)?( bro| bruder| digga| alter)?[ ?!.]*$/.test(f)){const S=D.bereiche.filter(b=>b.stufe!=='ok'),L=APPS.filter(a=>a.vm&&D.vms&&D.vms[a.vm]==='running').map(a=>a.n); if(D.pc)L.unshift('Gaming-PC');
    return A((S.length?S.map(b=>b.name+': '+b.wert+'.').join('\n'):'Alles im grünen Bereich.')+' '+(L.length?'An '+(L.length>1?'sind ':'ist ')+L.join(' und ')+'.':'PC und VMs sind aus.'),['Was steht an?',()=>fragen('Was steht an?')])}
  if(/läuft alles|alles (ok|okay|gut|in ordnung)|status|wie geht|problem|kaputt|stör/.test(f)){const S=D.bereiche.filter(b=>b.stufe!=='ok');return S.length?A(S.map(b=>b.name+': '+b.wert+'.').join('\n'),['Monitoring',oeffne(link('Monitoring'))]):A('Alles läuft. '+D.bereiche.length+' Bereiche geprüft, '+zahl(D.temp)+' °C, '+zahl(D.frei)+' GB frei, letztes Backup '+(D.bereiche.find(b=>b.id==='backups')||{wert:'–'}).wert+'.')}
  if(/was kannst du|hilfe/.test(f))return A('Ich sage dir, was ansteht, schalte PC und VMs, kenne Wetter, Platz, Temperatur und Backups. Alles andere frage ich die KI.');
  return null;
}
let laufend=false;
async function fragen(q){
  q=q.trim(); if(!q||laufend||!D)return; const v=$('verlauf'); v.append(el('p',q,'ich')); const a=el('div','…','er denkt'); v.append(a); v.scrollTop=1e6;
  const fertig=(t,tun)=>{a.className='er';a.textContent=t;if(tun&&tun.length){const d=el('div');knoepfe(d,tun);a.append(d)}v.scrollTop=1e6};
  const s=selbst(q); if(s){fertig(s.text,s.tun);return}
  laufend=true; a.textContent='Ich frage die KI'; const u=setTimeout(()=>{a.textContent='Dauert noch einen Moment.'},9000);
  const r=await fetch('/funke',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({frage:q})}).then(r=>r.json()).catch(()=>({text:'Keine Verbindung zur KI.'}));
  clearTimeout(u); laufend=false; fertig(String(r.text).replace(/\*\*(.+?)\*\*/g,'$1').replace(/^#+\s*/gm,''),[]);
}
const IDEEN=['Was steht an?','Läuft alles?','Wie wird das Wetter?','Wie viel Platz ist frei?','Stimmungen zeigen'];
for(const t of IDEEN){const b=el('button',t);b.type='button';b.addEventListener('click',()=>fragen(t));$('ideen').append(b)}
let ratZahl=0;
function panel(auf){
  const p=$('panel'); if(auf&&p.hidden){$('wort').hidden=true;const v=$('verlauf');v.querySelectorAll('.rat').forEach(e=>e.remove());
    const R=D?rat():[], L=R.length?R.slice(0,5):[{text:D?'Gerade steht nichts an. Alles läuft.':'Ich habe noch keine Daten.',tun:[]}]; v.prepend(...L.map(r=>{const d=el('div',null,'rat');d.append(el('span',r.text));knoepfe(d,r.tun.slice(0,1));return d}));
    for(const r of R)gesagt[r.id]=1; p.hidden=false; v.scrollTop=0; if(!istHandy())$('frage').f.focus()}
  else if(!auf&&!p.hidden){p.hidden=true;if(!istHandy())$('boot').focus({preventScroll:true})}
}
$('boot').addEventListener('click',()=>panel(true)); $('panelzu').addEventListener('click',()=>panel(false));
$('wort').addEventListener('click',()=>panel(true));
$('frage').addEventListener('submit',e=>{e.preventDefault();const i=e.target.f,q=i.value;if(laufend)return;i.value='';fragen(q)});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(ZR)ZR.ende=true;else panel(false)}});
document.addEventListener('pointerdown',e=>{if(ZR){ZR.ende=true;return}if(!$('panel').hidden&&!e.target.closest('#panel,#dialog,#reiter,#boot'))panel(false)});

/* Zeitraffer: ein Tag in jeder Jahreszeit */
function zeitraffer(){
  if(ZR||!D)return; panel(false); const J=[['Frühling','04-22',1],['Sommer','07-08',0],['Herbst','10-20',2],['Winter','01-14',71]], S=7000, a=performance.now(), y=new Date().getFullYear(), k=document.body.className;
  ZR={t:Date.now()/1000,c:0}; $('unten').style.visibility='hidden'; $('wetter').style.visibility='hidden'; document.body.className='ok'; let letzt=-99, tab=document.body.dataset.reiter; document.body.dataset.reiter='start';
  const los=z=>{const e=Math.max(0,z-a), i=Math.floor(e/S); if(i>=J.length||ZR.ende){ZR=null;document.body.className=k;document.body.dataset.reiter=tab;$('unten').style.visibility=$('wetter').style.visibility='';minute='';zeigen();return}
    if(z-letzt>55){letzt=z;const d=new Date(y+'-'+J[i][1]+'T00:00'),f=(e%S)/S;d.setMinutes(Math.round((3+f*24)*60));ZR.t=d/1000;ZR.c=J[i][2];$('satz').textContent=J[i][0];$('uhr').textContent=hm(ZR.t);szene()} requestAnimationFrame(los)};
  requestAnimationFrame(los);
}
