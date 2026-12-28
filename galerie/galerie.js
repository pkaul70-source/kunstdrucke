// Virtuelle Galerie „Abstract Emotions“ · Peter Kaul, Kaul Digital
// Neues Bild aufhängen: Eintrag in WERKE ergänzen (o = Ort, n = Blickrichtung der Wand, g = gezeigte Höhe in Metern).
import * as T from './three.module.min.js';
const $=i=>document.getElementById(i);
const RB='https://www.redbubble.com/de/shop/ap/';
const WERKE=[
 {id:'02_fire_and_passion',t:'Fire and Passion',v:1492/1024,g:1.75,o:[0,1.78,.26],n:[0,0,1],f:'#e01f2d',rb:'187006698',d:'Glühendes Rot und Violett, durchzogen von gelben Funken und blauen Strömen. Pure Leidenschaft.'},
 {id:'03_frozen_moments',t:'Frozen Moments',v:1016/1418,g:2.3,o:[5,1.85,4.6],n:[-1,0,0],f:'#62a9c0',rb:'187006589',d:'Eisblau, Grau und tiefes Nachtblau im Hochformat, kühl, still und voller feiner Strukturen.'},
 {id:'06_crimson_rhythm',t:'Crimson Rhythm',v:1329/2000,g:2.35,o:[5,1.85,-5.4],n:[-1,0,0],f:'#ff9a4a',rb:'187315367',d:'Rote und gelbe Farbspritzer laufen im Hochformat über warmes Rosé und Orange. Rhythmus, den man fast hören kann.'},
 {id:'07_energie_der_veraenderung',t:'Energie der Veränderung',v:3200/2357,g:2.35,o:[0,1.9,-11],n:[0,0,1],f:'#f2701d',rb:'187318807',d:'Gelbe Schwünge jagen über glühendes Orange und Rot, dazwischen funken dunkelrote Spritzer. Wild, warm und immer in Bewegung.'},
 {id:'04_light_and_motion',t:'Light and Motion',v:2000/1427,g:1.75,o:[0,1.78,-.26],n:[0,0,-1],f:'#f07a3a',rb:'187314579',d:'Leuchtendes Orange auf hellem Grund, schwungvolle Kreise und kobaltblaue Akzente. Licht in Bewegung.'},
 {id:'05_chromatic_storm',t:'Chromatic Storm',v:2000/1521,g:1.95,o:[-5,1.8,-5.4],n:[1,0,0],f:'#e8a08a',rb:'187006816',d:'Ein Sturm aus Gelb, Rosa und Türkis, dicht, schillernd und mit jedem Blick neu zu entdecken.'},
 {id:'01_color_explosion',t:'Color Explosion',v:994/2000,g:2.6,o:[-5,1.95,4.6],n:[1,0,0],f:'#f0308a',rb:'187006461',d:'Pink, Gelb und Orange prallen aufeinander: ein schlankes Hochformat voller Energie, das jeden Raum wachrüttelt.'}];
const RX=5,RZ=11,RH=4.3,AUGE=1.66;                       // halbe Breite, halbe Länge, Höhe, Augenhöhe
const WAND={x:1.95,z:.24,h:3.35};                         // freistehende Wand in der Mitte
const BAENKE=[{x:0,z:5.6,w:1.9,d:.5},{x:0,z:-3.6,w:1.9,d:.5}];
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;

function ersatz(){ const e=$('ersatz'); e.hidden=false; const h=document.createElement('h1'); h.textContent='Abstract Emotions'; h.style.fontSize='46px'; const p=document.createElement('p'); p.textContent='Dein Browser kann den 3D-Raum gerade nicht zeigen. Hier sind die Bilder von Peter Kaul.'; e.append(h,p);
  for(const w of WERKE){ const i=new Image(); i.src='../img/'+w.id+'-800.webp'; i.alt=w.t; const t=document.createElement('h2'); t.textContent=w.t; const a=document.createElement('a'); a.href=RB+w.rb; a.target='_blank'; a.rel='noopener'; a.textContent='Als Kunstdruck ansehen'; e.append(i,t,a); } }

let R; try{ R=new T.WebGLRenderer({canvas:$('raum'),antialias:true,powerPreference:'high-performance'}); }catch(e){ ersatz(); }
if(R)los();

function los(){
const szene=new T.Scene(); szene.background=new T.Color('#070606');
const kam=new T.PerspectiveCamera(58,1,.05,60); kam.rotation.order='YXZ';
const V=(x,y,z)=>new T.Vector3(x,y,z), aniso=Math.min(8,R.capabilities.getMaxAnisotropy());

// ---------- Licht: ein Strahler je Bild, dazu der farbige Widerschein des Bildes im Raum ----------
const L=WERKE.map(w=>{ const o=V(...w.o),n=V(...w.n),p=o.clone().addScaledVector(n,2.35); p.y=RH-.42; return {p,r:o.clone().sub(p).normalize(),o:o.clone().addScaledVector(n,.25),f:new T.Color(w.f)}; });
for(const [o,n] of [[[0,2.1,RZ],[0,0,-1]],[[RX,2,-.4],[-1,0,0]]]){ const a=V(...o),p=a.clone().addScaledVector(V(...n),2.3); p.y=RH-.42; L.push({p,r:a.clone().sub(p).normalize(),o:a.clone().addScaledVector(V(...n),.3),f:new T.Color('#3a2d1c'),s:.3}); }
const NL=L.length, gem={lp:{value:L.map(l=>l.p)},lr:{value:L.map(l=>l.r)},lo:{value:L.map(l=>l.o)},lf:{value:L.map(l=>l.f)},ls:{value:L.map(l=>l.s||1)}};
const VS=`varying vec3 wp;varying vec3 wn;varying vec2 vu;void main(){vu=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const LICHT=`#define NL ${NL}
uniform vec3 lp[NL],lr[NL],lo[NL],lf[NL];uniform float ls[NL];varying vec3 wp;varying vec3 wn;varying vec2 vu;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 licht(vec3 p,vec3 n){vec3 s=vec3(0.);
 for(int i=0;i<NL;i++){vec3 d=lp[i]-p;float q=dot(d,d);d/=sqrt(q);float c=dot(-d,lr[i]);float k=smoothstep(.70,.955,c);k=k*k*.92+.05*smoothstep(.2,.9,c);
  s+=ls[i]*vec3(1.,.84,.64)*k*max(dot(n,d),0.)*17./(q+1.2);
  vec3 b=lo[i]-p;float r=dot(b,b);s+=lf[i]*(max(dot(n,b/sqrt(r)),0.)*.55+.12)*.62/(r+.55);}
 return s+vec3(.044,.040,.040)*(1.+.5*n.y);}
float ecke(vec3 p,vec3 n){vec3 a=vec3(${RX.toFixed(1)}-abs(p.x),min(p.y,${RH}-p.y),${RZ.toFixed(1)}-abs(p.z));a=mix(a,vec3(9.),step(.5,abs(n)));vec3 o=smoothstep(vec3(-.25),vec3(1.1),a);return .35+.65*o.x*o.y*o.z;}
`;
const ENDE=`
#include <colorspace_fragment>
gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)/170.;}`;
// Alles unter dem Boden (y<0) ist das Spiegelbild: gleiche Beleuchtung, nach unten ausgeblendet
const SPIEGEL=`float sp=step(wp.y,-.0005);vec3 P=vec3(wp.x,abs(wp.y),wp.z),N=normalize(wn);N.y*=1.-2.*sp;float blass=mix(1.,exp(-P.y*.42),sp);`;
const stoff=(farbe,extra='')=>new T.ShaderMaterial({uniforms:{...gem,farbe:{value:new T.Color(farbe)}},vertexShader:VS,fragmentShader:LICHT+`uniform vec3 farbe;void main(){${SPIEGEL}vec3 a=farbe;${extra}gl_FragColor=vec4(a*licht(P,N)*ecke(P,N)*blass,1.);`+ENDE});
const mWand=stoff('#8b8580',`float r=hash(floor(P.xy*90.+P.zy*90.))*.03+sin(P.x*3.1+P.z*2.3+sin(P.y*2.)*1.4)*.02;a*=.98+r;`), mDecke=stoff('#35322f'), mSchwarz=stoff('#141313'), mLeder=stoff('#a06a42'), mFuge=new T.MeshBasicMaterial({color:0x020202});

// ---------- Boden: dunkle Eichendielen ----------
function dielen(){ const c=document.createElement('canvas'); c.width=c.height=1024; const g=c.getContext('2d'); let s=7; const z=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<8;i++){ let y=-z()*600; while(y<1024){ const h=520+z()*420,t=z(); for(const dy of [0]){ g.fillStyle=`hsl(${24+t*7} ${30+t*12}% ${21+t*9}%)`; g.fillRect(i*128,y+dy,128,h); g.save(); g.beginPath(); g.rect(i*128,y,128,h); g.clip();
      for(let k=0;k<46;k++){ const x=i*128+z()*128; g.strokeStyle=`rgba(${z()>.5?'0,0,0':'255,205,150'},${.03+z()*.09})`; g.lineWidth=.6+z()*1.8; g.beginPath(); g.moveTo(x,y); g.bezierCurveTo(x+z()*14-7,y+h*.3,x+z()*14-7,y+h*.6,x+z()*8-4,y+h); g.stroke(); } g.restore(); }
      g.fillStyle='rgba(0,0,0,.75)'; g.fillRect(i*128,y+h-2,128,3); y+=h; } g.fillStyle='rgba(0,0,0,.7)'; g.fillRect(i*128,0,2.5,1024); }
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=aniso; return t; }
const mBoden=new T.ShaderMaterial({transparent:true,uniforms:{...gem,tex:{value:dielen()},auge:{value:kam.position}},vertexShader:VS,fragmentShader:LICHT+`uniform sampler2D tex;uniform vec3 auge;void main(){vec3 N=vec3(0.,1.,0.);vec3 a=texture2D(tex,wp.xz/vec2(1.6,3.2)).rgb;float h=dot(a,vec3(.33));
 vec3 s=vec3(1.);${BAENKE.map(b=>`{vec2 q=abs(wp.xz-vec2(${b.x.toFixed(2)},${b.z.toFixed(2)}))-vec2(${(b.w/2).toFixed(2)},${(b.d/2).toFixed(2)});float d=length(max(q,0.))+min(max(q.x,q.y),0.);s*=mix(.22,1.,smoothstep(-.12,.38,d));}`).join('')}
 {vec2 q=abs(wp.xz)-vec2(${WAND.x},${WAND.z});float d=length(max(q,0.));s*=mix(.45,1.,smoothstep(0.,.7,d));}
 float c=normalize(auge-wp).y;float fr=.10+.62*pow(1.-clamp(c,0.,1.),3.);fr*=.75+1.6*h;
 gl_FragColor=vec4(a*licht(wp,N)*ecke(wp,N)*s*1.75,1.-clamp(fr,0.,.8));`+ENDE});
const boden=new T.Mesh(new T.PlaneGeometry(RX*2,RZ*2),mBoden); boden.rotation.x=-Math.PI/2; boden.renderOrder=5; szene.add(boden);

// ---------- Raum ----------
const haus=new T.Group(); const klotz=(w,h,d,x,y,z,m)=>{ const k=new T.Mesh(new T.BoxGeometry(w,h,d),m); k.position.set(x,y,z); haus.add(k); return k; };
const flaeche=(w,h,o,ry,m,rx=0)=>{ const k=new T.Mesh(new T.PlaneGeometry(w,h),m); k.position.set(...o); k.rotation.set(rx,ry,0); haus.add(k); return k; };
flaeche(RX*2,RH,[0,RH/2,-RZ],0,mWand); flaeche(RX*2,RH,[0,RH/2,RZ],Math.PI,mWand); flaeche(RZ*2,RH,[-RX,RH/2,0],Math.PI/2,mWand); flaeche(RZ*2,RH,[RX,RH/2,0],-Math.PI/2,mWand); flaeche(RX*2,RZ*2,[0,RH,0],0,mDecke,Math.PI/2);
klotz(WAND.x*2,WAND.h,WAND.z*2,0,WAND.h/2+.03,0,mWand); klotz(WAND.x*2-.06,.06,WAND.z*2-.06,0,.02,0,mFuge);
for(const s of [-1,1]){ klotz(.012,.05,RZ*2,s*(RX-.004),.025,0,mFuge); klotz(RX*2,.05,.012,0,.025,s*(RZ-.004),mFuge); }
for(const b of BAENKE){ klotz(b.w,.13,b.d,b.x,.4,b.z,mLeder); klotz(b.w-.04,.035,b.d-.04,b.x,.32,b.z,mSchwarz); for(const s of [-1,1])klotz(.05,.3,b.d-.1,b.x+s*(b.w/2-.22),.15,b.z,mSchwarz); }
// Schienen und Strahler
const mBirne=new T.MeshBasicMaterial({color:0xffe9c4}); for(const l of L){ const g=new T.Group(), k=new T.Mesh(new T.CylinderGeometry(.055,.055,.2,20),mSchwarz), b=new T.Mesh(new T.CircleGeometry(.044,20),mBirne); k.rotation.x=Math.PI/2; b.position.z=.101; g.add(k,b); g.position.copy(l.p); g.lookAt(l.p.clone().add(l.r)); haus.add(g); klotz(.02,.3,.02,l.p.x,RH-.2,l.p.z,mSchwarz); }
for(const x of [-(RX-2.35),RX-2.35])klotz(.05,.035,RZ*2-1,x,RH-.04,0,mSchwarz); for(const z of [WAND.z+2.35,-WAND.z-2.3,-RZ+2.35,RZ-2.3])klotz(RX*2-4.7,.035,.05,0,RH-.04,z,mSchwarz);

// ---------- Bilder ----------
const tex0=new T.DataTexture(new Uint8Array([40,36,34,255]),1,1); tex0.colorSpace=T.SRGBColorSpace; tex0.needsUpdate=true;
const mSchatten=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.filter='blur(9px)'; g.fillStyle='#000'; g.fillRect(24,24,80,80); return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.8,depthWrite:false}); })();
const klick=[];
const setz=(m,o,n,ab,dx=0,dy=0)=>{ const N=V(...n),q=V(0,1,0).cross(N); m.position.set(...o).addScaledVector(N,ab).addScaledVector(q,dx); m.position.y+=dy; m.rotation.y=Math.atan2(N.x,N.z); };
WERKE.forEach((w,i)=>{ w.h=w.g; w.b=w.g*w.v; const l=L[i]; w.tex={value:tex0};
  const m=new T.ShaderMaterial({uniforms:{...gem,tex:w.tex,auge:{value:kam.position},lamp:{value:l.p},mass:{value:new T.Vector2(w.b,w.h)}},vertexShader:VS,fragmentShader:LICHT+`uniform sampler2D tex;uniform vec3 auge,lamp;uniform vec2 mass;
   float hell(vec2 u){return dot(texture2D(tex,u).rgb,vec3(.3,.5,.2));}
   void main(){${SPIEGEL}vec3 c=texture2D(tex,vu,sp*3.2).rgb;vec2 q=(vu-.5)*mass;float r=length(q*vec2(.9,.75)-vec2(0.,.12));float l=mix(1.06,.74,smoothstep(.15,1.75,r));
   // Farbauftrag: kleine Höhenunterschiede fangen das Licht, wenn man sich bewegt
   vec2 e=vec2(.0022/mass.x,.0022/mass.y);float h=hell(vu);vec2 g=vec2(hell(vu+vec2(e.x,0.))-h,hell(vu+vec2(0.,e.y))-h);vec3 t=normalize(vec3(N.z,0.,-N.x));vec3 M=normalize(N-t*g.x*1.6-vec3(0.,1.,0.)*g.y*1.6);
   vec3 H=normalize(normalize(lamp-P)+normalize(auge-P));float s=pow(max(dot(M,H),0.),46.)*.16*(1.-sp);
   gl_FragColor=vec4((c*l+vec3(1.,.9,.75)*s)*blass,1.);`+ENDE});
  const s=new T.Mesh(new T.PlaneGeometry(w.b*1.6+.12,w.h*1.6+.12),mSchatten); setz(s,w.o,w.n,.006,0,-.09); haus.add(s);
  const k=new T.Mesh(new T.BoxGeometry(w.b+.05,w.h+.05,.05),mSchwarz); setz(k,w.o,w.n,.03); haus.add(k);
  const b=new T.Mesh(new T.PlaneGeometry(w.b,w.h),m); setz(b,w.o,w.n,.058); b.userData.i=i; haus.add(b); klick.push(b); });

// ---------- Schrift an der Wand ----------
function schild(w,h,px,mal){ const c=document.createElement('canvas'); c.width=w*px; c.height=h*px; const g=c.getContext('2d'); mal(g,c.width,c.height); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=aniso; return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true})); }
function beschriften(){
  WERKE.forEach(w=>{ const m=schild(.30,.16,1100,(g,W,H)=>{ g.fillStyle='#cfc8bd'; g.fillRect(0,0,W,H); g.fillStyle='#1c1815'; let s=42; do{ g.font=`600 ${s}px Cormorant,Georgia,serif`; s-=2; }while(g.measureText(w.t).width>W-44); g.fillText(w.t,22,70); g.font='400 25px Jost,sans-serif'; g.fillStyle='#4a423a'; g.fillText('Peter Kaul',22,112); g.fillText('Acryl',22,145); }); setz(m,[w.o[0],1.25,w.o[2]],w.n,.012,w.b/2+.32); haus.add(m); });
  const t=schild(4.6,1.6,260,(g,W,H)=>{ g.textAlign='center'; g.fillStyle='#efe3cd'; g.font='500 150px Cormorant,Georgia,serif'; g.fillText('Abstract Emotions',W/2,H*.48); g.font='400 50px Jost,sans-serif'; g.fillStyle='#d9b46a'; g.fillText('Peter Kaul',W/2,H*.75); }); setz(t,[0,2.1,RZ],[0,0,-1],.01); haus.add(t);
  const u=schild(3,1.3,330,(g,W,H)=>{ g.textAlign='center'; g.fillStyle='#efe3cd'; g.font='500 112px Cormorant,Georgia,serif'; g.fillText('Seit 30 Jahren',W/2,H*.42); g.fillText('in Acryl',W/2,H*.70); }); setz(u,[RX,2.05,-.4],[-1,0,0],.01); haus.add(u); }

// ---------- Wegfindung: Raster mit Abstand zu Wänden und Bänken ----------
const RA=.25,GX=Math.round(RX*2/RA),GZ=Math.round(RZ*2/RA),AB=.5;
const frei=(x,z)=>Math.abs(x)<=RX-AB&&Math.abs(z)<=RZ-AB&&!(Math.abs(x)<WAND.x+AB&&Math.abs(z)<WAND.z+AB)&&!BAENKE.some(b=>Math.abs(x-b.x)<b.w/2+.36&&Math.abs(z-b.z)<b.d/2+.36);
const zx=i=>-RX+(i+.5)*RA, zz=j=>-RZ+(j+.5)*RA;
const sicht=(a,b)=>{ const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.08); for(let i=1;i<n;i++)if(!frei(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false; return true; };
function naechst(p){ if(frei(p.x,p.z))return p; let b=null,d=1e9; for(let i=0;i<GX;i++)for(let j=0;j<GZ;j++){ const x=zx(i),z=zz(j); if(!frei(x,z))continue; const e=(x-p.x)**2+(z-p.z)**2; if(e<d){d=e;b={x,z};} } return b; }
function weg(a,b){ a=naechst(a); b=naechst(b); if(sicht(a,b))return [a,b]; const ix=p=>Math.min(GX-1,Math.max(0,Math.floor((p.x+RX)/RA))),iz=p=>Math.min(GZ-1,Math.max(0,Math.floor((p.z+RZ)/RA))); const nah=p=>{ let q=null,d=1e9; for(let i=ix(p)-2;i<=ix(p)+2;i++)for(let j=iz(p)-2;j<=iz(p)+2;j++)if(i>=0&&j>=0&&i<GX&&j<GZ&&frei(zx(i),zz(j))){ const e=Math.hypot(zx(i)-p.x,zz(j)-p.z); if(e<d){d=e;q=i+j*GX;} } return q; };
  const s=nah(a),e=nah(b),D=new Float64Array(GX*GZ).fill(1e9),von=new Int32Array(GX*GZ).fill(-1),zu=new Uint8Array(GX*GZ),offen=[s]; D[s]=0; const ei=e%GX,ej=(e/GX)|0,H=k=>Math.hypot(k%GX-ei,((k/GX)|0)-ej);
  while(offen.length){ let bi=0; for(let i=1;i<offen.length;i++)if(D[offen[i]]+H(offen[i])<D[offen[bi]]+H(offen[bi]))bi=i; const k=offen.splice(bi,1)[0]; if(k===e)break; if(zu[k])continue; zu[k]=1; const i=k%GX,j=(k/GX)|0;
    for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){ const x=i+u,y=j+v; if((!u&&!v)||x<0||y<0||x>=GX||y>=GZ||!frei(zx(x),zz(y)))continue; const m=x+y*GX,n=D[k]+Math.hypot(u,v); if(n<D[m]){D[m]=n;von[m]=k;offen.push(m);} } }
  if(von[e]<0)return [a,b]; let r=[b]; for(let k=e;k>=0;k=von[k])r.unshift({x:zx(k%GX),z:zz((k/GX)|0)}); r.unshift(a); const o=[r[0]]; let i=0; while(i<r.length-1){ let j=r.length-1; while(j>i+1&&!sicht(r[i],r[j]))j--; o.push(r[j]); i=j; } return o; }

// ---------- Bewegung ----------
let yaw=0,pitch=0,vy=0,vp=0,fahrt=null,aktuell=-1,tour=false,tourUhr=0,drin=false,schmutz=true; const tasten=new Set(); kam.position.set(0,AUGE,RZ-.75);
const dreh=(a,b)=>{ let d=(b-a)%(2*Math.PI); if(d>Math.PI)d-=2*Math.PI; if(d<-Math.PI)d+=2*Math.PI; return d; }, weich=t=>t*t*t*(t*(6*t-15)+10);
function groesse(){ const w=innerWidth,h=innerHeight; R.setPixelRatio(Math.min(devicePixelRatio||1,2)); R.setSize(w,h,false); kam.aspect=w/h; kam.fov=w<h?66:56; kam.updateProjectionMatrix(); schmutz=true; }
// Standort so wählen, dass das Bild neben (PC) bzw. über (Handy) der Textkarte ganz zu sehen ist
function platz(i){ const w=WERKE[i],n=V(...w.n),t=Math.tan(kam.fov*Math.PI/360),H=innerHeight,W=innerWidth,schmal=W<=560,k=$('karte');
  const links=schmal?0:k.offsetLeft+k.offsetWidth, unten=schmal?(k.offsetHeight||190)+86:74, oben=22;
  let d=Math.max(w.h*(schmal?1.17:1)/2/(t*Math.max(.3,(H-unten-oben)/H)),w.b/2/(t*kam.aspect*Math.max(.3,(W-links-(schmal?24:56))/W)))*1.03;
  d=Math.min(Math.max(d,1.9),i===0?4.7:n.x?7:7);
  const seit=links/W*t*kam.aspect*d, q=V(0,1,0).cross(n); // Bild nach rechts rücken = Betrachter nach links
  const p=naechst({x:w.o[0]+n.x*d-q.x*seit,z:w.o[2]+n.z*d-q.z*seit}), ab=Math.abs(n.x?p.x-w.o[0]:p.z-w.o[2]);
  const mitte=w.o[1]-(unten-oben)/H*t*ab; return {p,yaw:Math.atan2(n.x,n.z),pitch:Math.atan2(mitte-AUGE,ab)}; }
function geh(p,blick,fertig){ const w=weg({x:kam.position.x,z:kam.position.z},p); let l=[0]; for(let i=1;i<w.length;i++)l.push(l[i-1]+Math.hypot(w[i].x-w[i-1].x,w[i].z-w[i-1].z)); const g=l[l.length-1]; vy=vp=0;
  if(ruhig){ const e=w[w.length-1]; kam.position.set(e.x,AUGE,e.z); if(blick){yaw=blick.yaw;pitch=blick.pitch;} schmutz=true; fertig&&fertig(); return; }
  fahrt={w,l,g,t:0,d:Math.max(1.1,g/(blick?1.7:2.3)+.9),z:0,blick,fertig}; }
function ort(f,s){ let i=1; while(i<f.l.length-1&&f.l[i]<s)i++; const a=f.w[i-1],b=f.w[i],k=f.l[i]>f.l[i-1]?(s-f.l[i-1])/(f.l[i]-f.l[i-1]):1; return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}; }
function rund(f,s){ let x=0,z=0,n=0; for(let k=-3;k<=3;k++){ const p=ort(f,Math.min(f.g,Math.max(0,s+k*Math.min(.16,s/3,(f.g-s)/3)))); x+=p.x;z+=p.z;n++; } return {x:x/n,z:z/n}; } // Ecken abrunden
function schritt(dt){
  if(fahrt){ const f=fahrt; f.t=Math.min(1,f.t+dt/f.d); const e=weich(f.t),s=e*f.g,p=rund(f,s); kam.position.x=p.x; kam.position.z=p.z;
    // Blick folgt erst dem Weg, dann dem Bild; Drehtempo ist begrenzt, damit niemandem schwindlig wird
    let da=true; f.z+=dt; if(f.blick){ let y=f.blick.yaw,pi=f.blick.pitch; if(f.g-s>1.9){ const v=rund(f,Math.min(f.g,s+1.2)); if(Math.hypot(v.x-p.x,v.z-p.z)>.3)y=Math.atan2(p.x-v.x,p.z-v.z); pi=0; }
      const an=Math.min(1,f.z/.6),dy=dreh(yaw,y),dp=pi-pitch,mx=1.25*dt*an; yaw+=Math.max(-mx,Math.min(mx,dy*Math.min(1,dt*3.2))); pitch+=Math.max(-mx,Math.min(mx,dp*Math.min(1,dt*3.2))); da=Math.abs(dreh(yaw,f.blick.yaw))<.004&&Math.abs(f.blick.pitch-pitch)<.004; }
    schmutz=true; if(f.t>=1&&da){ fahrt=null; f.fertig&&f.fertig(); } }
  if(tasten.size){ const h=k=>tasten.has(k)?1:0, v=h('ArrowUp')+h('KeyW')-h('ArrowDown')-h('KeyS'), q=h('KeyD')-h('KeyA'), r=h('ArrowLeft')+h('KeyQ')-h('ArrowRight')-h('KeyE'); yaw+=r*dt*1.5; if(v||q){ const l=2.3*dt/Math.hypot(v,q),x=(-Math.sin(yaw)*v+Math.cos(yaw)*q)*l,z=(-Math.cos(yaw)*v-Math.sin(yaw)*q)*l,p=kam.position; if(frei(p.x+x,p.z+z)){p.x+=x;p.z+=z;} else if(frei(p.x+x,p.z))p.x+=x; else if(frei(p.x,p.z+z))p.z+=z; } schmutz=true; }
  if(Math.abs(vy)+Math.abs(vp)>.0004&&!zieht){ yaw+=vy*dt*60; pitch+=vp*dt*60; const k=Math.pow(.9,dt*60); vy*=k; vp*=k; schmutz=true; }
  if(tour&&!fahrt){ tourUhr+=dt; if(tourUhr>5.5)naechstes(1); }
  pitch=Math.max(-1.1,Math.min(1.1,pitch)); kam.rotation.set(pitch,yaw,0); }
let spiegel=null; function zeichne(){ R.render(szene,kam); }
let zuletzt=0; function takt(t){ requestAnimationFrame(takt); const dt=Math.min(.05,(t-zuletzt)/1000||0); zuletzt=t; if(self.galerie?.film)return; schritt(dt); if(schmutz){ schmutz=false; zeichne(); } }

// ---------- Bedienung ----------
const karte=$('karte'),leiste=$('leiste'),tipp=$('tipp'); let tippUhr=0;
const sag=(s,ms=6000)=>{ tipp.textContent=s; tipp.classList.remove('weg'); clearTimeout(tippUhr); tippUhr=setTimeout(()=>tipp.classList.add('weg'),ms); };
function zeigeText(i){ const w=WERKE[i]; $('kt').textContent=w.t; $('kd').textContent=w.d; $('kl').href=RB+w.rb; }
function zuBild(i){ aktuell=i; tourUhr=0; karte.classList.add('weg'); if(tour||!tipp.classList.contains('weg'))tipp.classList.add('weg'); zeigeText(i); const z=platz(i); geh(z.p,z,()=>{ tourUhr=0; if(aktuell===i&&drin)karte.classList.remove('weg'); }); }
function naechstes(s){ zuBild(aktuell<0?(s>0?0:WERKE.length-1):(aktuell+s+WERKE.length)%WERKE.length); }
function setTour(an){ tour=an; tourUhr=0; $('tour').textContent=an?'Anhalten':'Rundgang'; }
function hinein(mitTour){ drin=true; $('start').classList.add('weg'); leiste.classList.remove('weg'); $('raum').focus({preventScroll:true}); if(mitTour){ setTour(true); naechstes(1); } else { const g=matchMedia('(pointer:coarse)').matches; sag(g?'Ziehen zum Umsehen. Auf den Boden oder ein Bild tippen, um hinzugehen.':'Ziehen zum Umsehen. Boden oder Bild anklicken, um hinzugehen. Pfeiltasten gehen auch.',8000); geh({x:0,z:innerWidth<innerHeight?6.7:7.6},{yaw:0,pitch:0}); } }
$('rein').onclick=()=>hinein(false); $('fuehrung').onclick=()=>hinein(true); $('zu').onclick=()=>{setTour(false);karte.classList.add('weg');};
$('nach').onclick=()=>{setTour(false);naechstes(1);}; $('vor').onclick=()=>{setTour(false);naechstes(-1);}; $('tour').onclick=()=>{ setTour(!tour); if(tour)naechstes(1); };
$('kl').onclick=()=>setTour(false);
if(!document.fullscreenEnabled)$('voll').hidden=true; $('voll').onclick=()=>{ (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{$('voll').hidden=true;}); }; document.addEventListener('fullscreenchange',()=>$('voll').textContent=document.fullscreenElement?'Vollbild aus':'Vollbild');
const cv=$('raum'),strahl=new T.Raycaster(); let zieht=null;
const trifft=e=>{ strahl.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),kam); const h=strahl.intersectObjects([...klick,boden,...sperren],false)[0]; return h; };
const sperren=haus.children.filter(k=>k.isMesh&&k.geometry.type==='BoxGeometry'&&k.material===mWand);
cv.addEventListener('pointerdown',e=>{ if(!drin||zieht)return; cv.setPointerCapture(e.pointerId); zieht={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:e.timeStamp,weit:false}; vy=vp=0; cv.classList.add('zieht'); });
cv.addEventListener('pointermove',e=>{ if(!drin)return; if(!zieht){ if(e.pointerType==='mouse')cv.classList.toggle('ziel',trifft(e)?.object.userData.i!==undefined); return; } if(e.pointerId!==zieht.id)return; const dx=e.clientX-zieht.x,dy=e.clientY-zieht.y; if(!zieht.weit&&Math.hypot(e.clientX-zieht.sx,e.clientY-zieht.sy)<8)return; if(!zieht.weit){ zieht.weit=true; setTour(false); if(fahrt){fahrt=null;} zieht.x=e.clientX; zieht.y=e.clientY; return; }
  const k=kam.fov*Math.PI/180/innerHeight*1.15; vy=dx*k; vp=dy*k; yaw+=vy; pitch+=vp; zieht.x=e.clientX; zieht.y=e.clientY; zieht.m=e.timeStamp; schmutz=true; });
const los_=e=>{ if(!zieht||e.pointerId!==zieht.id)return; const z=zieht; zieht=null; cv.classList.remove('zieht'); if(z.weit){ if(ruhig||e.timeStamp-(z.m||0)>60)vy=vp=0; return; } if(e.type==='pointercancel'||e.timeStamp-z.t>600)return; const h=trifft(e); if(!h)return; setTour(false); if(h.object.userData.i!==undefined)zuBild(h.object.userData.i); else if(h.object===boden){ aktuell=-1; karte.classList.add('weg'); geh(naechst({x:h.point.x,z:h.point.z})); } };
cv.addEventListener('pointerup',los_); cv.addEventListener('pointercancel',los_);
const GEH=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'];
addEventListener('keydown',e=>{ if(!drin||e.ctrlKey||e.metaKey||e.altKey)return; if(GEH.includes(e.code)){ tasten.add(e.code); fahrt=null; setTour(false); karte.classList.add('weg'); e.preventDefault(); } else if(e.code==='Escape')karte.classList.add('weg'); });
addEventListener('keyup',e=>tasten.delete(e.code)); addEventListener('blur',()=>tasten.clear()); addEventListener('resize',()=>{ groesse(); if(drin&&aktuell>=0&&!fahrt&&!karte.classList.contains('weg')){ const z=platz(aktuell); kam.position.set(z.p.x,AUGE,z.p.z); yaw=z.yaw; pitch=z.pitch; } });
cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); }); cv.addEventListener('webglcontextrestored',()=>schmutz=true);

// ---------- Laden: erst kleine Bilder, dann in voller Schärfe ----------
const lader=new T.TextureLoader(); const lade=(w,g)=>lader.loadAsync(`../img/${w.id}-${g}.webp`).then(t=>{ t.colorSpace=T.SRGBColorSpace; t.anisotropy=aniso; R.initTexture(t); const alt=w.tex.value; w.tex.value=t; if(alt!==tex0)alt.dispose(); schmutz=true; });
groesse(); if(innerWidth<innerHeight)kam.position.z=8.3; szene.add(haus); let n=0; const rein=$('rein');
const schrift=Promise.all([document.fonts.load('500 40px Cormorant'),document.fonts.load('600 40px Cormorant'),document.fonts.load('400 40px Jost')]).catch(()=>{}).then(beschriften);
const bilder=Promise.all(WERKE.map(w=>lade(w,800).catch(()=>{}).then(()=>{ rein.textContent=`Bilder werden aufgehängt, ${++n} von ${WERKE.length}`; })));
self.galerie={WERKE,kam,schritt,zeichne,zuBild,hinein,setTour,frei,weg,platz,stell:(x,z,y,p=0)=>{kam.position.set(x,AUGE,z);yaw=y;pitch=p;fahrt=null;schmutz=true;},stand:()=>({x:kam.position.x,z:kam.position.z,yaw,pitch,geht:!!fahrt,aktuell,tour})};
requestAnimationFrame(takt);
Promise.all([schrift,bilder]).then(async()=>{ spiegel=haus.clone(); spiegel.scale.y=-1; szene.add(spiegel); schmutz=true; rein.textContent='Galerie betreten'; rein.disabled=$('fuehrung').disabled=false; self.galerie.bereit=true; for(const w of WERKE)await lade(w,1600).catch(()=>{}); self.galerie.scharf=true; });
}
