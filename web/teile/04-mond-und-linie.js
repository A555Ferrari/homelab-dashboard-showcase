const mond=t=>(((t/86400+2440587.5-2451550.1)/29.530588853)%1+1)%1;
function wechsel(t0,t1){ // Auf- und Untergänge
  const r=[]; for(let t=t0;t<t1;t+=60){const a=hoehe(t)+.83,b=hoehe(t+60)+.83; if(a<0!==b<0)r.push([t,b>0])} return r;
}
function linie(P){let d='M'+P[0][0]+' '+P[0][1]; for(let i=1;i<P.length-1;i++){const x=(P[i][0]+P[i+1][0])/2,y=(P[i][1]+P[i+1][1])/2;d+='Q'+P[i][0].toFixed(1)+' '+P[i][1].toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1)} const l=P[P.length-1];return d+'L'+l[0]+' '+l[1]}
