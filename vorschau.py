#!/usr/bin/env python3
"""Baut die Live-Vorschau für GitHub Pages nach _site/. Dort gibt es keinen Server, darum rechnet der Browser die erfundenen Daten selbst."""
import json, shutil
from pathlib import Path
import demo

H = Path(__file__).parent; Z = H / "_site"; REPO = "https://github.com/A555Ferrari/homelab-dashboard-showcase"
d = demo.daten()
fest = {k: d[k] for k in ("cpu", "ram_gb", "ram_total", "ram", "frei", "disk", "disk_alt")}
fest["kurve"] = [k[1:] for k in d["kurve"]]

js = """
(()=>{ // Ersatz für den Dienst: gleiche Antworten wie demo.py, gerechnet im Browser
const F=/*FEST*/, vm={101:'stopped',102:'stopped',103:'running'}; let pc=Date.now()/1000-7500;
const hm=t=>new Date(t*1000).toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit'}), warte=ms=>new Promise(f=>setTimeout(f,ms));
function daten(){
  const t=Math.floor(Date.now()/1000), nacht=new Date(new Date().setHours(0,0,0,0))/1000, st=Math.floor((t-pc)/3600), ok=(id,name,wert)=>({id,name,stufe:'ok',wert,details:[],seit:null});
  return {...F,t,stufe:'ok',satz:'Alles läuft',an_h:121,temp:53,kurve:F.kurve.map((k,i)=>[t-86400+i*360,...k]),backup:nacht+86400+13500,vms:{...vm},pc:!!pc,
    bereiche:[ok('jarvis','JARVIS','läuft'),ok('server','Server','läuft seit 5 Tagen'),ok('backups','Backups','heute 03:45'),ok('internet','Internet','stabil'),ok('pc','Gaming-PC',!pc?'aus':st?'an seit '+st+' Std.':'an')],
    wetter:{temp:6.3,code:1,wolken:25,tage:[[4,9,61],[0,8,3]],regen:Array.from({length:18},(_,i)=>[Math.floor(t/3600)*3600+3600*i,i>2&&i<6?.6:0,i>2&&i<6?70:5])},
    brief:{id:'b',t:nacht+Math.min(25200,t-nacht),titel:'Briefing',link:'',text:'Guten Morgen.\\n\\nWetter\\nleichter Regen, 4 bis 9 °C\\n\\nHeute\\n• '+hm(t+2700)+'-'+hm(t+6300)+' Training [Privat]\\n• 23:00-23:30 Müll rausstellen\\n\\nMorgen\\n• 08:00-09:00 Zahnarzt\\n\\nMails (3 ungelesen, letzte 2 Tage)\\n• Beispiel: Hallo\\n\\nNews Schweiz\\n• Beispielschlagzeile\\n\\nSystem\\nalles in Ordnung'},
    meld:[{id:'1',t:t-1500,titel:'JARVIS',text:'Der Gaming-PC läuft seit 2 Stunden. Soll er aus, Sir?',link:''},{id:'2',t:t-9000,titel:'Backup',text:'Backup fertig, alles in Ordnung.',link:''}]};
}
const nein='In der Vorschau ist nichts dahinter. Am echten Server öffnet sich das.';
window.fetch=async u=>{
  const [a,b,c]=String(u).split('/').slice(1), gut=j=>({ok:true,json:async()=>j});
  if(a==='daten')return gut(daten());
  await warte(400);
  if(a==='funke')return gut({ok:true,text:'In der Vorschau ist keine KI angeschlossen. Am echten Server antwortet hier JARVIS oder ein Modell in Ollama.'});
  if(a==='vm'){if(c==='start'&&Object.values(vm).filter(s=>s==='running').length>1)return gut({ok:false,text:'Es laufen schon zwei. Stoppe zuerst eine.'});vm[b]=c==='start'?'running':'stopped'}
  if(a==='pc')pc=b==='an'?Date.now()/1000:0;
  return gut({ok:true,text:''});
};
window.open=()=>{melde(nein)};
document.addEventListener('click',e=>{const a=e.target.closest('a[target=_blank]');if(a&&a.id!=='vorschau'){e.preventDefault();melde(nein)}},true);
})();
"""
s = (H / "web/index.html").read_text()
def tausche(alt, neu, n=1):
    global s
    assert s.count(alt) >= 1, alt
    s = s.replace(alt, neu)
tausche("/*CONFIG*/null", json.dumps({"ort": demo.K["ort"], "apps": demo.K["apps"]}, ensure_ascii=False))
tausche('"/figtree.woff2"', '"figtree.woff2"'); tausche("url(/figtree.woff2)", "url(figtree.woff2)"); tausche('"/icon.png"', '"icon.png"')
tausche("<title>Home-Server</title>", "<title>Homelab-Dashboard, Vorschau</title>")
s = s.replace("<style>", "<script>" + js.replace("/*FEST*/", json.dumps(fest)) + "</script>\n<style>\n#vorschau{position:absolute;z-index:3;top:calc(env(safe-area-inset-top) + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 12px;border-radius:99px;background:rgba(20,13,41,.62);color:#fff;font-size:13px;text-decoration:none}#vorschau:hover{text-decoration:underline}\n", 1)
s = s.replace("</body>", f'<a id="vorschau" href="{REPO}" target="_blank" rel="noopener">Vorschau, Daten erfunden</a>\n</body>', 1)
shutil.rmtree(Z, ignore_errors=True); Z.mkdir(); (Z / "index.html").write_text(s)
for f in ("figtree.woff2", "icon.png", "FIGTREE-LIZENZ.txt"): shutil.copy(H / "web" / f, Z)
print("_site/ gebaut,", len(s.encode()), "Bytes")
