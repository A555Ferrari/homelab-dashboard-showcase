/* ---- Wetter ---- */
const WORT=[[0,'Klar'],[1,'Meist klar'],[2,'Leicht bewölkt'],[3,'Bedeckt'],[48,'Nebel'],[57,'Nieselregen'],[61,'Leichter Regen'],[63,'Regen'],[65,'Starker Regen'],[67,'Eisregen'],[71,'Leichter Schneefall'],[73,'Schneefall'],[77,'Starker Schneefall'],[80,'Leichte Schauer'],[82,'Regenschauer'],[86,'Schneeschauer'],[99,'Gewitter']];
const wort=c=>(WORT.find(w=>c<=w[0])||WORT[2])[1];
function wetter(){
  const w=D&&D.wetter; let c=w?w.code:1, k=w?w.wolken/100:.15;
  if(ZR){c=ZR.c;k=c<1?0:c<2?.2:c<3?.5:1}else if(Q.has('wetter')){c=+Q.get('wetter');k=c<1?0:c<2?.2:c<3?.5:1}
  const schnee=(c>=71&&c<=77)||c===85||c===86, nass=c>=51&&!schnee;
  if(nass||schnee||c===3)k=Math.max(k,.85);
  return {c,k,schnee,nass,nebel:c===45||c===48,menge:c<51?0:[51,56,61,71,80,85].includes(c)?.45:[55,65,67,75,82,86,99].includes(c)?1.5:.9};
}

/* ---- Jahreszeit: vier Anteile, die über rund sechs Wochen ineinander übergehen ---- */
function jahr(t){const d=new Date(t*1000),x=(d.getMonth()+(d.getDate()-1)/31)/12,g=[.04,.29,.54,.8].map(m=>{let a=Math.abs(x-m);a=Math.min(a,1-a);return Math.min(1,Math.max(0,(.155-a)/.06))}),s=g.reduce((a,b)=>a+b);return {w:g[0]/s,f:g[1]/s,s:g[2]/s,h:g[3]/s}}
const LAND={w:['#33495C','#6C859A','#B4C6D4'],f:['#2C6E3A','#6A9E58','#A9C7A2'],s:['#14543A','#3F7F70','#8FB8CC'],h:['#5E3A1E','#A5652E','#C79A72']};

/* ---- Farben: nach Sonnenhöhe gemischt, bei Wolken Richtung Grau ---- */
const F=['h0','h1','h2','ab','b1','b2','b3','li','s0','s1'];
const P=(h,...f)=>({h,f});
const NACHT=P(-11,'#050A1A','#0C2142','#2A5B84','#6AA6D8','#0B2039','#1C4165','#34688F','#7FE3F5','#0B2340','#040A17'),
 MORGEN=[NACHT,P(-4,'#16224F','#5B4B85','#E09A93','#FFC9A0','#1B2C4C','#41507B','#7D7199','#FFD9C2','#2C3D66','#0D1830'),P(2,'#35608F','#D98F92','#FFD7A8','#FFE9B8','#2C4767','#5E7594','#A791A8','#FFF3DC','#33507A','#142840')],
 ABEND=[NACHT,P(-4,'#120E33','#4A2560','#D0607A','#FF9A78','#150D28','#3A1C46','#6E3158','#FFC0A0','#43204F','#0F0820'),P(2,'#1F1548','#7A2C63','#FF8A4C','#FFC36B','#1D0F2E','#4B1F4D','#8E3A5C','#FFD08A','#6B2550','#160A26')],
 TAG=[P(9,'#2B6CA8','#7FB0D6','#F6DDBE','#FFF2D0','#1D4A4E','#4C7A80','#9DB4BC','#FFF8E6','#2F6F94','#0E3350'),P(20,'#1C6FBE','#4FA3DD','#C4E6F5','#FFFFFF','#14543A','#3F7F70','#8FB8CC','#F4FFF2','#2A82B5','#0B3F6B')],
 GRAU=[P(-9,'#070C14','#141E2A','#2B3B49','#52687A','#0B141D','#182631','#2A3B48','#A9C6D6','#14222E','#060C12'),P(6,'#2A3A4B','#4A6075','#8D9FAC','#C3CFD8','#1B3040','#40586A','#74899A','#E4F2FA','#3F5669','#0F1D29')];
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)), rgb=a=>'rgb('+a.map(Math.round)+')', mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
function stufe(L,h){let i=0;while(i<L.length-1&&h>L[i+1].h)i++;const a=L[i],b=L[Math.min(i+1,L.length-1)],k=a===b?0:Math.min(1,Math.max(0,(h-a.h)/(b.h-a.h)));return a.f.map((c,j)=>mix(hex(c),hex(b.f[j]),k))}
function farben(so,w){const klar=stufe([...(so.az<180?MORGEN:ABEND),...TAG],so.h), grau=stufe(GRAU,so.h), g=w.nebel?.9:Math.max(0,w.k-.45)/.55*.92, r={}; F.forEach((n,i)=>r[n]=mix(klar[i],grau[i],g));
  const j=jahr(jetzt()), licht=Math.min(1,Math.max(0,(so.h+9)/19)), k=(.1+.68*licht)*(1-g*.4); r.licht=licht*(1-g*.35);
  ['b1','b2','b3'].forEach((n,i)=>{let z=[0,0,0];for(const a in LAND)z=z.map((x,q)=>x+hex(LAND[a][i])[q]*j[a]);r[n]=mix(r[n],z,k)}); return r}

/* ---- Der See ---- */
const zufall=k=>{const x=Math.sin(k*127.1+11.7)*43758.5453;return x-Math.floor(x)};
let O=null, bootX=0, bootY=0;
const svg=(id,W,H,s)=>{const e=$(id);e.setAttribute('viewBox','0 0 '+W+' '+H);e.innerHTML=s};
function mondbild(x,y,r,p,dunkel){const q=Math.cos(p*2*Math.PI)*r, v=p<.5;
  return '<g transform="translate('+x+' '+y+')"><circle r="'+r*2.5+'" fill="#BFD6F0" opacity=".05"/><circle r="'+r*1.6+'" fill="#BFD6F0" opacity=".08"/><circle r="'+r+'" fill="'+dunkel+'"/><clipPath id="mk"><path d="M0 '+-r+'A'+r+' '+r+' 0 0 '+(v?1:0)+' 0 '+r+'A'+Math.abs(q)+' '+r+' 0 0 '+((q>0)===v?0:1)+' 0 '+-r+'"/></clipPath><g clip-path="url(#mk)"><circle r="'+r+'" fill="#EAF1F8"/>'+[[-.42,-.22,.2],[-.22,.3,.26],[-.1,-.56,.12],[.38,.1,.17],[.3,-.42,.1]].map(m=>'<circle cx="'+m[0]*r+'" cy="'+m[1]*r+'" r="'+m[2]*r+'" fill="#CFDBE8"/>').join('')+'</g></g>'}
function tannen(hz,farbe,von,bis,n,hoch,se){let o='';for(let i=0;i<n;i++){const x=von+(bis-von)*(i+zufall(i+se)*.9)/n,h=hoch*(.55+zufall(i+se+40)*.75)*(1-.55*Math.abs(i/n-(se<50?0:1))),b=h*.21;let l='',r='';for(let k=1;k<=5;k++){const y=(hz-h+h*k/5),w=b*(.35+k*.13);r+='L'+(x+w).toFixed(1)+' '+y.toFixed(1)+'L'+(x+w*.55).toFixed(1)+' '+(y-h*.02).toFixed(1);l='L'+(x-w*.55).toFixed(1)+' '+(y-h*.02).toFixed(1)+'L'+(x-w).toFixed(1)+' '+y.toFixed(1)+l}o+='M'+x.toFixed(1)+' '+(hz-h).toFixed(1)+r+l+'Z'}return '<path d="'+o+'" fill="'+farbe+'"/>'}
function laub(hz,von,bis,n,g,se,j,f,schwarz){ // Laubbäume: Blüte, Grün, Herbstfarben, im Winter kahl
  const T=j.f>.5?['#F0AFC2','#A9CF86','#F6C9D5']:j.h>.5?['#DB7B2C','#C24A2D','#E5AB3F']:['#3F8F50','#57A35B','#2F7D4B']; let o='';
  for(let i=0;i<n;i++){const x=von+(bis-von)*(i+.2+zufall(i+se)*.6)/n,h=g*(.75+zufall(i+se+9)*.5),c=rgb(mix(schwarz,hex(T[i%3]),.12+.8*f.licht)),st='<path d="M'+x+' '+hz+'V'+(hz-h*.62)+'M'+x+' '+(hz-h*.34)+'l'+h*.16+' '+-h*.2+'M'+x+' '+(hz-h*.44)+'l'+-h*.17+' '+-h*.2+(j.w>.5?'M'+x+' '+(hz-h*.6)+'l'+h*.1+' '+-h*.24+'M'+x+' '+(hz-h*.6)+'l'+-h*.09+' '+-h*.22:'')+'" stroke="'+rgb(schwarz)+'" stroke-width="'+Math.max(2,h*.05)+'" stroke-linecap="round"/>';
    o+=st+(j.w>.5?'':'<g fill="'+c+'"><circle cx="'+x+'" cy="'+(hz-h*.76)+'" r="'+h*.27+'"/><circle cx="'+(x-h*.2)+'" cy="'+(hz-h*.58)+'" r="'+h*.21+'"/><circle cx="'+(x+h*.21)+'" cy="'+(hz-h*.6)+'" r="'+h*.2+'"/></g>')}
  return o}
function szene(){
  const box=$('szene').getBoundingClientRect(), W=Math.round(box.width), H=Math.round(box.height), eng=istHandy(), t=jetzt(), j=jahr(t), w=wetter(), so=sonne(t), mo=mondort(t), f=farben(so,w), c=n=>rgb(f[n]);
  const start=!eng||document.body.dataset.reiter==='start', hz=!start&&O?O.hz:Math.round(Math.max(eng?120:300,Math.min(H*(eng?.6:.56),$('unten').offsetTop-(eng?34:58)))), R=document.documentElement.style, X=az=>Math.min(.96,Math.max(.04,(az-60)/240))*W, Y=h=>hz*(.86-.72*Math.pow(Math.min(1,Math.max(0,h+1)/66),.62));
  R.setProperty('--tief',c('s1'));R.setProperty('--himmel',c('h0'));R.setProperty('--glas','rgba('+mix(f.s1,f.s0,.25).map(Math.round)+',.78)');R.setProperty('--akzent',c('li'));document.querySelector('meta[name=theme-color]').content='#'+f.h0.map(x=>p2(Math.round(x).toString(16))).join('');
  // Himmel
  const da=so.h>-1.5, gx=da||so.h>-9?X(so.az):mo.h>0?X(mo.az):W*.5, frei=Math.max(0,1-w.k*1.05), gross=Math.max(26,Math.min(60,W*.034));
  let s='<defs><linearGradient id="h" x2="0" y2="1"><stop offset="0" stop-color="'+c('h0')+'"/><stop offset=".55" stop-color="'+c('h1')+'"/><stop offset="1" stop-color="'+c('h2')+'"/></linearGradient><radialGradient id="a" cx="'+gx+'" cy="'+hz*.86+'" r="'+Math.max(420,W*.43)+'" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="'+c('ab')+'" stop-opacity="'+(so.h>12?.35:.62)+'"/><stop offset="1" stop-color="'+c('ab')+'" stop-opacity="0"/></radialGradient><radialGradient id="g"><stop offset="0" stop-color="#FFE9BE" stop-opacity=".6"/><stop offset="1" stop-color="#FFE9BE" stop-opacity="0"/></radialGradient></defs>';
  const grund='<rect width="'+W+'" height="'+(hz+1)+'" fill="url(#h)"/><rect width="'+W+'" height="'+(hz+1)+'" fill="url(#a)"/>'; s+=grund;
  const st=Math.min(1,Math.max(0,(-so.h-3)/8))*frei; if(st>.04)for(let i=0;i<(eng?80:190);i++){const y=zufall(i+500)*hz*.85;s+='<circle cx="'+(zufall(i)*W).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(.5+zufall(i+90)*1.1).toFixed(2)+'" fill="#fff" opacity="'+((.2+zufall(i+7)*.65)*st).toFixed(2)+'"/>'}
  const sicht=Math.max(.12,1-w.k*.92), son=so.h>-1.2&&w.k<.95, mon=mo.h>2&&so.h<-2&&w.k<.95;
  if(mon)s+='<g opacity="'+sicht+'">'+mondbild(X(mo.az),Y(mo.h),gross*(eng?.95:1.15),mond(t),c('h1'))+'</g>';
  if(son)s+='<g opacity="'+sicht+'"><circle cx="'+X(so.az)+'" cy="'+Y(so.h)+'" r="'+gross*4+'" fill="url(#g)"/><circle cx="'+X(so.az)+'" cy="'+Y(so.h)+'" r="'+gross+'" fill="'+(so.h>12?'#FFFBE6':'#FFE9B4')+'"/></g>';
  svg('himmel',W,H,s);
  // Wolken
  const n=w.k<.18?0:Math.round(1+w.k*(eng?4:7)), hell=rgb(mix(f.h1,so.h>-3?[255,250,245]:[120,145,170],so.h>-3?.42:.2)), dun=rgb(mix(f.h0,f.h1,.55)); s='';
  for(let i=0;i<n;i++){const g=(eng?.75:1.25)*(1+zufall(i+31)*.95),x=((i+.5+(zufall(i+12)-.5)*.7)/n)*W,y=hz*(.12+zufall(i+77)*.4),d=w.k>.8&&i%2;s+='<g style="--n:'+i+'"><path transform="translate('+x.toFixed(0)+' '+y.toFixed(0)+') scale('+g.toFixed(2)+')" d="M-128 20Q-130-12-92-14Q-84-46-46-40Q-24-72 14-54Q48-66 62-32Q104-38 108-4Q136 2 128 20Q126 26 118 26H-118Q-128 26-128 20Z" fill="'+(d?dun:hell)+'" opacity="'+(d?.7:.4)+'"/></g>'}
  svg('wolken',W,H,s);
  // Berge: hinten Zier, vorne die gemessene Temperatur
  const flach=eng?.62:.8, huegel=(a,b,p)=>{b*=flach;const V=[];for(let i=0;i<=60;i++){const x=i/60*(eng?3.4:6.283)+p*.3;V.push([i/60*W,hz-hz*(a+b*(.5+.5*Math.sin(x*1.3+p))*(.55+.45*Math.sin(x*2.9+p*2.1))+b*.3*Math.sin(x*4.7+p)+b*.14*Math.sin(x*9.3+p*3))])}return linie(V)+'V'+(hz+1)+'H0Z'};
  let vorn='', kurveD=''; const t1=D?D.t:t, t0=t1-86400, yT=v=>hz-hz*(.06+Math.min(1,Math.max(0,(v-44)/48))*.5);
  if(D&&D.kurve.length>4){const N=Math.max(48,Math.min(150,Math.round(W/10))),T=[];for(let i=0;i<=N;i++){const a=t0+86400*(i-.5)/N,q=D.kurve.filter(p=>p[0]>=a&&p[0]<a+86400/N);T.push(q.length?Math.max(...q.map(p=>p[1])):null)}
    if(T[0]==null)T[0]=T.find(v=>v!=null); T[N]=D.temp??T[N];
    kurveD=linie(T.map((v,i)=>[+(i/N*W).toFixed(1),+(v==null?hz-4:yT(v)).toFixed(1)]));
    vorn='<path d="'+kurveD+'V'+(hz+1)+'H0Z" fill="'+c('b1')+'"/><path d="'+kurveD+'" fill="none" stroke="'+(document.body.classList.contains('bad')?'#FF7A86':document.body.classList.contains('warn')?'#FFC95C':c('li'))+'" stroke-opacity=".85" stroke-width="1.8"/>'}
  else vorn='<path d="'+huegel(.05,.06,4)+'" fill="'+c('b1')+'"/>';
  const sw=mix(f.b1,[4,8,14],.55), schwarz=rgb(sw), weiss=j.w*(.22+.6*f.licht), kappe=(id,n)=>'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x2="0" y1="'+hz*.58+'" y2="'+hz*.86+'"><stop offset="0" stop-color="'+rgb(mix(f[n],[240,246,252],weiss))+'"/><stop offset=".45" stop-color="'+rgb(mix(f[n],[240,246,252],weiss*.75))+'"/><stop offset="1" stop-color="'+c(n)+'"/></linearGradient>';
  const land='<path d="'+huegel(.16,.26,2.2)+'" fill="url(#k3)"/><path d="'+huegel(.13,.27,5.1)+'" fill="url(#k2)"/>'+vorn;
  s='<defs>'+kappe('k3','b3')+kappe('k2','b2')+'<linearGradient id="tn" x2="0" y2="1"><stop offset="0" stop-color="'+rgb(mix(sw,[232,240,248],weiss*.95))+'"/><stop offset=".55" stop-color="'+schwarz+'"/></linearGradient><linearGradient id="h2" x2="0" y2="1"><stop offset="0" stop-color="'+c('h0')+'"/><stop offset=".55" stop-color="'+c('h1')+'"/><stop offset="1" stop-color="'+c('h2')+'"/></linearGradient><linearGradient id="w" x2="0" y2="1"><stop offset="0" stop-color="'+c('s0')+'" stop-opacity=".3"/><stop offset="1" stop-color="'+c('s1')+'"/></linearGradient><filter id="u" x="-2%" width="104%"><feGaussianBlur stdDeviation="5 1.6"/></filter><clipPath id="cl"><rect y="'+hz+'" width="'+W+'" height="'+(H-hz)+'"/></clipPath></defs><g id="kette">'+land+'</g>';
  s+=laub(hz+2,W*(eng?.27:.19),W*(eng?.46:.3),eng?2:4,hz*(eng?.13:.17),3,j,f,sw)+(eng?'':laub(hz+2,W*.86,W*.9,1,hz*.15,17,j,f,sw))+tannen(hz+3,'url(#tn)',-20,W*(eng?.3:.2),eng?7:15,hz*(eng?.2:.3),1)+(eng?'':tannen(hz+3,'url(#tn)',W*.88,W+20,12,hz*.27,60));
  s+='<g clip-path="url(#cl)"><g transform="translate(0 '+hz*2+') scale(1 -1)" '+(ZR?'':'filter="url(#u)"')+'><rect width="'+W+'" height="'+hz+'" fill="url(#h2)"/><use href="#kette"/></g><rect y="'+hz+'" width="'+W+'" height="'+(H-hz)+'" fill="url(#w)"/>';
  const glanz=son?[X(so.az),'#FFE3AE',Y(so.h)]:mon?[X(mo.az),'#EAF1F8',Y(mo.h)]:null;
  if(glanz)for(let i=0;i<30;i++){const b=(W*.018+i*W*.0024)*(.5+zufall(i+5));s+='<rect x="'+(glanz[0]-b/2+(zufall(i)-.5)*W*.015).toFixed(1)+'" y="'+(hz+8+i*(H-hz)/34).toFixed(1)+'" width="'+b.toFixed(1)+'" height="2.6" rx="1.3" fill="'+glanz[1]+'" opacity="'+((.55-i*.016)*sicht).toFixed(2)+'"/>'}
  for(let i=0;i<46;i++){const y=hz+6+Math.pow(zufall(i+33),1.4)*(H-hz);s+='<rect x="'+(zufall(i+77)*W-60).toFixed(0)+'" y="'+y.toFixed(1)+'" width="'+(30+zufall(i+3)*150*(1+(y-hz)/200)).toFixed(0)+'" height="1.3" fill="'+c('li')+'" opacity="'+(.05+zufall(i)*.13).toFixed(2)+'"/>'}
  if(w.nass)for(let i=0;i<(eng?22:60)*Math.min(1,w.menge+.3);i++){const y=hz+12+Math.pow(zufall(i+9),1.3)*(H-hz-20),r=5+(y-hz)*.07*(.5+zufall(i+80));s+='<ellipse cx="'+(zufall(i+21)*W).toFixed(0)+'" cy="'+y.toFixed(0)+'" rx="'+r.toFixed(1)+'" ry="'+(r*.27).toFixed(1)+'" fill="none" stroke="'+c('li')+'" stroke-width="1.2" opacity="'+(.16+zufall(i+5)*.26).toFixed(2)+'"/>'}
  svg('land',W,H,s+'</g>');
  $('nebel').hidden=!w.nebel; bootX=eng?W-104:Math.min(W-120,W*.8); bootY=hz-(eng?42:14);
  const b=$('boot'); b.hidden=!D; b.style.transform='translate('+bootX+'px,'+bootY+'px)';
  O={W,H,hz,t0,yT}; wortOrt(); niederschlag(w,W,H,hz,j,so);
}
/* Regen und Schnee: leichte Leinwand, steht still, wenn man sie nicht sieht */
let NS=null, lauf=0;
function niederschlag(w,W,H,hz,j,so){ // r Regen, s Schnee, b Blüten oder Laub, g Glühwürmchen
  const c=$('regen'), art=w.menge?(w.schnee?'s':'r'):w.nebel?'':so.h>-4&&(j.f>.7||j.h>.7)?(j.f>.7?'b':'l'):so.h<-4&&j.s>.7?'g':'';
  c.hidden=!art; if(!art){NS=null;return}
  const n=art==='r'||art==='s'?Math.round(W*hz/1e4*(w.schnee?2.2:2.8)*w.menge):art==='g'?Math.round(8+W/110):Math.round(6+W/90);
  if(NS&&NS.W===W&&NS.H===H&&NS.art===art&&NS.T.length===n)return;
  c.width=W;c.height=H;
  NS={W,H,hz,art,T:Array.from({length:n},(_,i)=>{const z=.4+zufall(i+60)*.6;return {x:zufall(i+3)*W*1.1,y:zufall(i+400)*hz,z}}),t:0};
  malen(0); if(!ruhig&&!lauf)lauf=requestAnimationFrame(tropfen);
}
function malen(dt){
  const g=$('regen').getContext('2d'), {W,H,hz,art,T}=NS; g.clearRect(0,0,W,H);
  if(art==='r'){g.strokeStyle='#DCEBFA';g.lineWidth=1.2;for(let k=0;k<3;k++){g.globalAlpha=.16+k*.11;g.beginPath();T.forEach((p,i)=>{if(i%3!==k)return;p.y+=dt*620*p.z;p.x-=dt*130*p.z;if(p.y>hz){p.y=-30;p.x=Math.random()*W*1.15}g.moveTo(p.x,p.y);g.lineTo(p.x-5*p.z,p.y+24*p.z)});g.stroke()}}
  else if(art==='g'){NS.t+=dt;g.fillStyle='#F4F29A';T.forEach((p,i)=>{const x=p.x*.92+Math.sin(NS.t*.35+i*2)*34,y=hz-14-p.y/hz*hz*.2+Math.sin(NS.t*.5+i)*12,a=Math.max(0,Math.sin(NS.t*1.1+i*1.7));g.globalAlpha=a*.18;g.beginPath();g.arc(x,y,8,0,7);g.fill();g.globalAlpha=a*.95;g.beginPath();g.arc(x,y,2,0,7);g.fill()})}
  else if(art==='b'||art==='l'){NS.t+=dt;const F=art==='b'?['#F9CBD8','#FFE6EC']:['#E08A35','#C9542F','#E8B44A'];T.forEach((p,i)=>{p.y+=dt*(art==='b'?26:34)*p.z;p.x-=dt*22*p.z;if(p.y>hz||p.x<-20){p.y=hz*.35*Math.random();p.x=Math.random()*W*1.1}const r=(art==='b'?3.2:4.6)*p.z+1;g.save();g.translate(p.x+Math.sin(NS.t*1.2+i)*16,p.y);g.rotate(NS.t*.9+i);g.globalAlpha=.85;g.fillStyle=F[i%F.length];g.beginPath();g.ellipse(0,0,r,r*(.35+.25*Math.sin(NS.t*2+i)),0,0,7);g.fill();g.restore()})}
  else{g.fillStyle='#fff';NS.t+=dt;for(let k=0;k<3;k++){g.globalAlpha=.4+k*.2;g.beginPath();T.forEach((p,i)=>{if(i%3!==k)return;p.y+=dt*46*p.z;if(p.y>hz){p.y=-6;p.x=Math.random()*W}const x=p.x+Math.sin(NS.t*.7+i)*14,r=1+p.z*1.9;g.moveTo(x+r,p.y);g.arc(x,p.y,r,0,7)});g.fill()}}
}
let zuletzt=0;
function tropfen(z){
  if(!NS||document.hidden||scrollY>innerHeight*.9){lauf=0;return}
  if(z-zuletzt>30){malen(Math.min(.06,(z-zuletzt)/1000));zuletzt=z} lauf=requestAnimationFrame(tropfen);
}
const weiter=()=>{if(NS&&!ruhig&&!lauf&&!document.hidden&&scrollY<=innerHeight*.9)lauf=requestAnimationFrame(tropfen)};
addEventListener('scroll',weiter,{passive:true});document.addEventListener('visibilitychange',weiter);
// Zeigen auf die Berge: Zeit, Temperatur, Last
$('oben').addEventListener('pointermove',e=>{
  const z=$('zeiger'), b=$('szene').getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top;
  if(istHandy()||ZR||!O||!D||!D.kurve.length||y>O.hz+20||y<O.hz*.38||e.target.closest('button,a')){z.hidden=true;return}
  const t=O.t0+x/O.W*86400; let p=D.kurve[0]; for(const q of D.kurve)if(Math.abs(q[0]-t)<Math.abs(p[0]-t))p=q;
  const X=(p[0]-O.t0)/86400*O.W; z.hidden=false; z.style.transform='translate('+X+'px,'+O.yT(p[1])+'px)'; const s=z.querySelector('span'); s.textContent=hm(p[0])+' Uhr, '+zahl(p[1])+' °C, '+zahl(p[2])+' % Last'; s.style.left=Math.max(110-X,Math.min(0,O.W-110-X))+'px';
});
$('oben').addEventListener('pointerleave',()=>$('zeiger').hidden=true);

/* ---- Funke ---- */
let blick='', satzNr=0, wortUhr;
const nachts=()=>{const h=new Date().getHours();return h>=23||h<6};
function augen(a){if(a===blick)return;blick=a;$('augen').innerHTML={froh:'<path class="s" d="M14 31q3.500-6 7 0M25 31q3.500-6 7 0"/>',offen:'<rect class="v" x="15" y="25" width="5" height="9" rx="2.500"/><rect class="v" x="26" y="25" width="5" height="9" rx="2.500"/>',zu:'<path class="s" d="M14 30h7M25 30h7"/>'}[a]}
const normal=()=>nachts()&&D&&D.stufe==='ok'?'zu':'offen';
if(!ruhig)setInterval(()=>{if(document.hidden||blick!=='offen')return;augen('zu');setTimeout(()=>{if($('wort').hidden)augen(normal())},130)},5200);
addEventListener('pointermove',e=>{if(ruhig||blick!=='offen')return;const r=$('boot').getBoundingClientRect(),x=e.clientX-r.left-46,y=e.clientY-r.top-32,l=Math.hypot(x,y)||1,m=Math.min(3,l/40);$('augen').style.transform='translate('+(x/l*m).toFixed(1)+'px,'+(y/l*m).toFixed(1)+'px)'},{passive:true});
