import * as T from './three.module.min.js';
import TEXTE from './texte.js';
const $=s=>document.querySelector(s), V=(x,y,z)=>new T.Vector3(x,y,z), mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), glatt=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let saat=7; const R=(a=1,b)=>{saat=(saat*16807)%2147483647;const r=saat/2147483647;return b===undefined?r*a:a+r*(b-a)};
const touch=matchMedia('(pointer:coarse)').matches;

// ---------- renderer: the scene goes to a texture, a second pass adds ink lines and paper
const ren=new T.WebGLRenderer({canvas:$('#c'),antialias:false,powerPreference:'high-performance'});
ren.setClearColor(0xe6dfca);
const sc=new T.Scene(), cam=new T.PerspectiveCamera(62,1,.15,900); sc.fog=new T.FogExp2(0xe6dfca,.0052);
sc.add(new T.HemisphereLight(0xffffff,0x9a9080,2.1)); const li=new T.DirectionalLight(0xfff0d8,1.5); li.position.set(-60,70,60); sc.add(li);
const U={tint:{value:new T.Color(1,1,1)},zeit:{value:0},nacht:{value:0},hoch:{value:0},papier:{value:new T.Color(.84,.73,.52)}};
// every material gets the light of the hour; facades can also light their windows
function m(o={},glow){
  const {flat,laub,...p}=o, M=(p.map||flat)?new T.MeshBasicMaterial(p):new T.MeshLambertMaterial(p); M.glow=glow?{value:0}:null; M.stimme={value:0};
  M.onBeforeCompile=s=>{ s.uniforms.uTint=U.tint;s.uniforms.uNacht=U.nacht; if(glow){s.uniforms.uGlow=M.glow;s.uniforms.uStimme=M.stimme}
    s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform vec3 uTint;uniform float uGlow,uStimme,uNacht;float hs(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}\nvoid main() {`)
     .replace('#include <opaque_fragment>',`outgoingLight*=uTint;${glow?`{vec2 q=floor(vMapUv*vec2(${glow[0].toFixed(1)},${glow[1].toFixed(1)}));float h=hs(q),l=dot(diffuseColor.rgb,vec3(.3,.5,.2));
       float f=smoothstep(.12,.045,l)*step(vMapUv.y,${(glow[2]??.9).toFixed(2)});float an=smoothstep(h*.95,h*.95+.12,uGlow*.55+uStimme*.75);
       outgoingLight+=vec3(1.,.55,.2)*f*an*(.5+.65*uStimme)*uNacht;}`:''}\n#include <opaque_fragment>${laub?'\ngl_FragColor.a=.5;':''}`)};
  M.customProgramCacheKey=()=>'k'+!!laub+(glow||'').toString()+!!p.map; return M;
}
// ---------- loading
const lade=[]; let fertig=0; const L=new T.TextureLoader();
const los=$('#los'), schritt=()=>{fertig++;los.textContent=`Lädt … ${Math.round(100*fertig/lade.length)} %`};
function tex(n,wieder){const t=new T.Texture(); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; if(wieder)t.wrapS=T.MirroredRepeatWrapping;
  lade.push(new Promise(r=>L.load('t/'+n,x=>{t.image=x.image;t.needsUpdate=true;schritt();r()},undefined,()=>{schritt();r()}))); return t}
const X={hotel:tex('hotel.jpg'),hotel2:tex('hotel2.jpg'),sockel:tex('sockel.jpg',1),haus:tex('haus.jpg',1),haus2:tex('haus2.jpg',1),kino:tex('kino.jpg'),kino2:tex('kino2.jpg'),traufe:tex('traufe.jpg',1),
  pferd1:tex('pferd1.webp'),pferd2:tex('pferd2.webp'),fuchs:tex('fuchs.webp'),reaktor:tex('reaktor.webp')};
const teil=(t,rx,ox=0,ry=1,oy=0)=>{const c=t.clone();c.repeat.set(rx,ry);c.offset.set(ox,oy);lade.push(Promise.resolve(lade[Object.values(X).indexOf(t)]).then(()=>{c.image=t.image;c.needsUpdate=true;schritt()}));return c};

// ---------- the red thread and its stops
const P=[[0,10],[1.5,-20],[-2,-50],[-6,-78],[13,-97],[38,-108],[66,-124],[70,-155],[50,-176],[24,-182],[-6,-194],[-32,-188],[-55,-194],[-61,-224],[-63,-244],[-57,-268],[-40,-290],[-24,-308]];
const hoehe=(x,z)=>7.5*glatt(-268,-306,z)*glatt(60,20,Math.abs(x+24))+ .5*Math.sin(x*.05)*Math.cos(z*.043)*glatt(60,110,Math.hypot(x+10,z+150));
const kurve=new T.CatmullRomCurve3(P.map(([x,z])=>V(x,0,z)),false,'centripetal'); const LEN=kurve.getLength(), N=700, PK=kurve.getSpacedPoints(N).map(p=>{p.y=hoehe(p.x,p.z);return p});
const nah=(x,z)=>{let b=1e9,i=0;for(let k=0;k<=N;k++){const d=(PK[k].x-x)**2+(PK[k].z-z)**2;if(d<b){b=d;i=k}}return[i/N,Math.sqrt(b)]};
const punkt=u=>{const f=clamp(u)*N,i=Math.min(N-1,f|0);return PK[i].clone().lerp(PK[i+1],f-i)};
const ORT={hotel:V(-34,14,-120),reaktor:V(140,17,-152),sarg:V(148,10,-160),rad:V(34,15,-207),kino:V(-22,7,-232),haus:V(-84,10,-196),baum:V(-74,4,-257),ende:V(-68,4,-190),start:V(0,6,-60)};
const HALT=[['start',0,2,'',''],['hotel',-6,-78,'Polisjuschka','Hotel Polissia, 1975'],['reaktor',38,-108,'Tschetwjoroschka','Reaktor Nr. 4, 1983'],['sarg',66,-124,'Sarkofaschik','Sarkophag, 1986'],['rad',50,-176,'Koliosik','Riesenrad, 1986'],
 ['kino',-6,-194,'Prometeitschik','Kino Prometheus, 1975'],['haus',-55,-194,'Sportivka','Wohnhaus in der Sportivnaia Straße, 1976'],['baum',-63,-244,'Der krumme Baum','zu seltsam für einen Schrank'],['ende',-24,-308,'','']]
 .map(([k,x,z,name,was])=>({k,x,z,name,was,u:nah(x,z)[0],gehoert:false,ziel:ORT[k]}));

// ---------- painted textures made here
function leinwand(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const kachel=(g,w,f)=>{for(const x of[-w,0,w])for(const y of[-w,0,w]){g.save();g.translate(x,y);f();g.restore()}};
function flecken(g,w,n,far,r0,r1,a){for(let i=0;i<n;i++){const x=R(w),y=R(w),r=R(r0,r1),c=far[R(far.length)|0];kachel(g,w,()=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c+a);q.addColorStop(.7,c+a);q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)})}}
const asphalt=leinwand(1024,1024,(g,w)=>{g.fillStyle='#928d85';g.fillRect(0,0,w,w);flecken(g,w,130,['#807b76','#a39c90','#98938c','#746f6c','#aaa08e'],30,150,'38');
  g.lineCap='round';for(let i=0;i<17;i++){let x=R(w),y=R(w),a=R(6.28);const p=[[x,y]];for(let k=0;k<26;k++){a+=R(-.65,.65);x+=Math.cos(a)*17;y+=Math.sin(a)*17;p.push([x,y])}
    kachel(g,w,()=>{g.strokeStyle='#2b2726';for(let k=1;k<p.length;k++){g.lineWidth=3.2*(1-k/p.length)+.7;g.beginPath();g.moveTo(...p[k-1]);g.lineTo(...p[k]);g.stroke()}g.fillStyle='#6d7a3f88';for(let k=2;k<9;k+=3){g.beginPath();g.ellipse(p[k][0],p[k][1],9,4,k,0,7);g.fill()}})}
  g.fillStyle='#3a353466';for(let i=0;i<900;i++)g.fillRect(R(w),R(w),1.5,1.5)},1);
const wiese=leinwand(1024,1024,(g,w)=>{g.fillStyle='#8f8656';g.fillRect(0,0,w,w);flecken(g,w,170,['#7b7d43','#a4945f','#8a7e4c','#6b7440','#b09a68','#93703f'],25,130,'44');
  for(let i=0;i<620;i++){const x=R(w),y=R(w),h=R(8,20);kachel(g,w,()=>{g.strokeStyle=i%3?'#3c3a2488':'#c9ba7e99';g.lineWidth=1.4;for(let k=-2;k<3;k++){g.beginPath();g.moveTo(x+k*2,y);g.quadraticCurveTo(x+k*3,y-h*.6,x+k*5,y-h);g.stroke()}})}},1);
// map of the town: red = asphalt, green = snow
const GR=440, MX=-10, MZ=-150, karte=leinwand(1024,1024,(g,w)=>{const s=w/GR,X=x=>(x-MX+GR/2)*s,Z=z=>(z-MZ+GR/2)*s;g.fillStyle='#000';g.fillRect(0,0,w,w);g.globalCompositeOperation='lighter';g.fillStyle='#f00';g.strokeStyle='#f00';g.lineCap=g.lineJoin='round';
  g.fillRect(X(-8),Z(-80),16*s,150*s);const linie=(p,b)=>{g.lineWidth=b*s;g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke()};
  linie([[0,-72],[-8,-86],[14,-98]],30);linie([[-60,-84],[60,-84]],9);linie([[0,-90],[34,-107]],10);linie([[34,-107],[140,-140]],7);linie([[52,-184],[-8,-196],[-60,-188]],17);linie([[34,-200],[30,-190]],22);linie([[-20,-212],[-10,-200]],30);linie([[-70,-165],[-70,-228]],8);
  g.fillStyle='#0f0';for(let i=0;i<330;i++){const x=R(w),z=R(w);for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+R(-7,7),z+R(-5,5),R(3,9),R(2,5),R(3),0,7);g.fill()}}}); karte.colorSpace=T.NoColorSpace;
const KD=karte.image.getContext('2d').getImageData(0,0,1024,1024).data, strasse=(x,z)=>{const i=((x-MX)/GR+.5)*1024|0,j=((z-MZ)/GR+.5)*1024|0;return i<0||j<0||i>1023||j>1023?0:KD[(j*1024+i)*4]/255};
{ const g=new T.PlaneGeometry(GR,GR,150,150); g.rotateX(-Math.PI/2); g.translate(MX,0,MZ); const p=g.attributes.position; for(let i=0;i<p.count;i++)p.setY(i,hoehe(p.getX(i),p.getZ(i))); g.computeVertexNormals();
  const M=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),a:{value:asphalt},w:{value:wiese},k:{value:karte},uTint:U.tint,hoch:U.hoch,papier:U.papier,himmel:{value:new T.Color()},auge:{value:cam.position}},
   vertexShader:`varying vec3 W;\n#include <fog_pars_vertex>\nvoid main(){W=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
   fragmentShader:`uniform sampler2D a,w,k;uniform vec3 uTint,himmel,auge,papier;uniform float hoch;varying vec3 W;\n#include <fog_pars_fragment>
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){vec2 p=W.xz;float f=n(p*.35)*.5+n(p*1.3)*.3+n(p*4.)*.2;vec4 K=texture2D(k,(p-vec2(${MX.toFixed(1)},${MZ.toFixed(1)}))/${GR.toFixed(1)}*vec2(1,-1)+.5);
   vec3 A=texture2D(a,p/9.).rgb*mix(.84,1.12,n(p*.21+f*1.5)*.6+f*.4),G=mix(texture2D(w,p/7.).rgb,texture2D(w,p.yx/19.).rgb,.4)*mix(.66,1.22,n(p*.17+f*2.)*.55+f*.45);
   float r=smoothstep(.42,.58,K.r+(f-.5)*.9);float rand=smoothstep(.0,.12,abs(K.r+(f-.5)*.9-.5));vec3 c=mix(G,A,r);c*=mix(.62,1.,rand);
   float mitte=step(abs(p.x),.14)*step(.45,fract(p.y/6.))*step(-74.,p.y)*step(.35,n(p*2.2));c=mix(c,vec3(.72,.7,.62),mitte*.8);
   float s=smoothstep(.5,.6,K.g+(f-.5)*.8);float sr=smoothstep(.0,.1,abs(K.g+(f-.5)*.8-.52));c=mix(c,mix(vec3(.62,.68,.76),vec3(.93,.93,.9),smoothstep(.5,.85,K.g+(f-.5))),s);c*=mix(.72,1.,sr);
   c*=uTint;float pf=smoothstep(.62,.66,n(p*.27+31.)*.72+f*.3-.04)*r*(1.-s);c*=1.-.35*smoothstep(.57,.62,n(p*.27+31.)*.72+f*.3-.04)*(1.-pf)*r;c=mix(c,himmel*.8,pf*.6);
   gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\nfloat q=length((p-vec2(8.,-165.))*vec2(1.,.92))+(n(p*.05)-.5)*46.+(f-.5)*16.;gl_FragColor.rgb=mix(gl_FragColor.rgb,papier,smoothstep(170.,180.,q)*hoch);gl_FragColor.a=1.-.5*hoch*smoothstep(170.,180.,q);\n}`});
  const b=new T.Mesh(g,M); b.renderOrder=-1; sc.add(b); var boden=M; }

// ---------- builders
const feste=[]; // [x,z,half width,half depth,turn] things one cannot walk through
const kasten=(w,h,d,mats)=>new T.Mesh(new T.BoxGeometry(w,h,d),mats);
const beton=m({color:0xb9b09c}), beton2=m({color:0x8f877a}), dach=m({color:0x6b625a}), rost=m({color:0x7d4034}), dunkel=m({color:0x2f2b2b}), ziegel=m({color:0x9c4a3c}), gelb=m({color:0xd9a127}), eisen=m({color:0x5b5450});
function staebe(liste,mat,eltern=sc){const g=new T.CylinderGeometry(1,1,1,6),I=new T.InstancedMesh(g,mat,liste.length),M=new T.Matrix4(),q=new T.Quaternion(),o=V(0,1,0);
  liste.forEach(([a,b,r],i)=>{const d=b.clone().sub(a),l=d.length();q.setFromUnitVectors(o,d.divideScalar(l));M.compose(a.clone().add(b).multiplyScalar(.5),q,V(r,l,r));I.setMatrixAt(i,M)});I.frustumCulled=false;eltern.add(I);return I}
function setze(g,x,z,a,w,d){g.position.set(x,hoehe(x,z),z);g.rotation.y=a;sc.add(g);if(w)feste.push([x,z,w/2,d/2,a]);return g}
const LICHT={};
// Sportivka and the other blocks of flats
function wohnblock(x,z,a,w,h,{rx=1,ox=0,licht}={}){const g=new T.Group(),d=11,F=m({map:teil(X.haus,rx,ox)},[22,7,.95]),B=m({map:teil(X.haus,rx,ox+.4)},[22,7,.95]),S=m({map:X.haus2});
  const k=kasten(w,h,d,[S,S,dach,dach,F,B]);k.position.y=h/2;g.add(k);const r=kasten(w+.5,.7,d+.5,ziegel);r.position.y=h+.3;g.add(r);
  for(let i=-1;i<2;i++){const c=kasten(4,2.2,4,beton2);c.position.set(i*w*.3,h+1.6,-1);g.add(c)}
  staebe([-.3,0,.3].flatMap(i=>[[V(i*w+1,h+2,0),V(i*w+1,h+6,0),.05],[V(i*w-.2,h+5.6,0),V(i*w+2.2,h+5.6,0),.04],[V(i*w+.1,h+5,0),V(i*w+1.9,h+5,0),.04]]),dunkel,g);
  F.glow.value=B.glow.value=licht?0:.035; if(licht)LICHT[licht]=[F]; return setze(g,x,z,a,w,d)}
wohnblock(-88,-196,Math.PI/2,72,20.5,{licht:'haus'});
wohnblock(-23,-12,Math.PI/2,58,19,{rx:.8,ox:.06});wohnblock(23,-14,-Math.PI/2,58,19,{rx:.8,ox:1.12});
wohnblock(38,-70,0,40,16,{rx:.55,ox:.3});wohnblock(-92,-95,.25,50,19,{rx:.7});wohnblock(66,-262,-.5,60,24,{ox:.2});wohnblock(112,-225,-1.1,50,20,{rx:.7,ox:.5});wohnblock(98,-60,-.7,46,19,{rx:.6});const fern=[wohnblock(-25,44,Math.PI/2,46,19,{rx:.62,ox:.3}),wohnblock(25,44,-Math.PI/2,46,19,{rx:.62,ox:.02}),wohnblock(0,-372,0,70,20,{}),wohnblock(-20,82,0,60,20,{ox:.7}),wohnblock(-128,-250,1.2,60,22,{})];
{ // Polisjuschka
  const g=new T.Group(),F=m({map:X.hotel},[20,8,.84]),S=m({map:X.hotel2},[1,1,0]),so=m({map:teil(X.sockel,4.6)},[34,2,.8]),sd=m({map:teil(X.sockel,1.6,.3)},[12,2,.8]);
  const k=kasten(56,27,13,[S,S,dach,dach,F,m({map:X.haus})]);k.position.set(0,18.4,-7);g.add(k);const s=kasten(72,5.4,26,[sd,sd,dach,dach,so,sd]);s.position.set(0,2.7,-7);g.add(s);
  const r=kasten(73,.5,27,beton);r.position.set(0,5.5,-7);g.add(r);const v=kasten(27,.9,10,beton);v.position.set(-13,5.1,10.5);g.add(v);
  for(let i=0;i<4;i++)for(const z of[8.6,14.4]){const c=kasten(.8,4.7,.8,beton);c.position.set(-24+i*7.3,2.35,z);g.add(c)}
  for(let i=0;i<4;i++){const c=kasten(24-i*.0,.22,3.4-i*.7,beton2);c.position.set(-13,.11+i*.22,14.4+(-i*.35)+1.6);g.add(c)}
  const st=[];for(let i=0;i<=9;i++){const x=-2+i*3;st.push([V(x,32,-3),V(x,37,-3),.1],[V(x,32,-6),V(x,37,-3),.08]);if(i<9)st.push([V(x,37,-3),V(x+3,37,-3),.1],[V(x,34.4,-3),V(x+3,34.4,-3),.08],[V(x,32,-3),V(x+3,37,-3),.06])}staebe(st,rost,g);
  LICHT.hotel=[F,so]; setze(g,-34,-120,.6,72,28); feste.push([-34+7*.56,-120+7*.82,3,3,.6]) }
{ // Prometeitschik
  const g=new T.Group(),F=m({map:X.kino},[12,4,1]),W=m({map:X.kino2}),B=m({map:teil(X.haus2,3,0,.55,.4)}),T1=m({map:teil(X.traufe,1)});
  const k=kasten(32,9.6,18,[W,B,dach,dach,F,B]);k.position.set(0,5.7,-9);g.add(k);const t=kasten(35.5,2.5,22,[T1,T1,dach,beton2,T1,T1]);t.position.set(0,11.6,-8.6);g.add(t);const z=kasten(35.6,.3,22.1,ziegel);z.position.set(0,12.95,-8.6);g.add(z);
  const q=kasten(33.4,.9,21,beton2);q.position.set(0,.45,-8.2);g.add(q);for(let i=0;i<4;i++){const c=kasten(17,.22,1.1*(4-i),beton);c.position.set(-6,.11+.22*i,2.3+.55*(4-i));g.add(c)}
  for(const x of[-15,3]){const c=kasten(.7,1.3,5,beton);c.position.set(x,.65,4.6);g.add(c)} const o=kasten(7,3.5,6,B);o.position.set(8,14.5,-14);g.add(o);
  LICHT.kino=[F]; setze(g,-22,-232,.44,33,3); feste.push([-22-9*.426,-232-9*.905,17,10,.44]) }
// Koliosik
const rad=new T.Group(), gondeln=[]; let RR=0; { const g=new T.Group(),r=11.5,n=20,s=[],s2=[]; g.position.y=14;
  for(const z of[-1.1,1.1])for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(q,w)=>V(Math.cos(w)*q,Math.sin(w)*q,z);s.push([p(r,a),p(r,b),.13],[p(r-1.3,a),p(r-1.3,b),.08],[p(4,a),p(4,b),.12],[p(.6,a),p(r,a),.075],[p(4,a),p(r-1.3,b),.045],[p(r-1.3,a),p(r,(a+b)/2),.05]);if(z>0)s2.push([V(Math.cos(a)*r,Math.sin(a)*r,-1.3),V(Math.cos(a)*r,Math.sin(a)*r,1.3),.09],[V(Math.cos(a)*4,Math.sin(a)*4,-1.1),V(Math.cos(a)*4,Math.sin(a)*4,1.1),.07])}
  s2.push([V(0,0,-2.6),V(0,0,2.6),.55]);const dreh=new T.Group();staebe([...s,...s2],rost,dreh);g.add(dreh);rad.dreh=dreh;
  const kg=new T.CylinderGeometry(.95,.7,.95,9,1),dg=new T.ConeGeometry(1.15,.5,9);for(let i=0;i<n;i++){const c=new T.Group(),k=new T.Mesh(kg,gelb),d=new T.Mesh(dg,gelb);k.position.y=-1.75;d.position.y=.1;c.add(k,d);staebe([[V(.75,-1.4,0),V(.75,0,0),.04],[V(-.75,-1.4,0),V(-.75,0,0),.04],[V(0,-1.4,.75),V(0,0,.75),.04],[V(0,-1.4,-.75),V(0,0,-.75),.04]],eisen,c);g.add(c);gondeln.push([c,i/n*6.2832,r])}
  rad.add(g);const f=[];for(const z of[-2.3,2.3])for(const x of[-6.4,-2.3,2.3,6.4])f.push([V(x,0,z*1.35),V(Math.sign(x)*.35,14,z),.2]);for(const z of[-3,3])f.push([V(-5.2,2.6,z),V(5.2,2.6,z),.12],[V(-3.3,7,z*.93),V(3.3,7,z*.93),.1]);staebe(f,rost,rad);
  const b=kasten(15,.7,8,beton2);b.position.y=.35;rad.add(b);setze(rad,34,-207,Math.atan2(16,31),15,8)}
{ // Tschetwjoroschka in his sarcophagus: the painting itself, far out on the plain
  const w=118,h=w*650/1344,M=m({map:X.reaktor,transparent:true,alphaTest:.35,side:T.DoubleSide}),p=new T.Mesh(new T.PlaneGeometry(w,h),M);p.position.set(152,h/2-1.6,-163);p.rotation.y=-1.18;sc.add(p);
  var glut=new T.Sprite(new T.SpriteMaterial({map:leinwand(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#ffb765');q.addColorStop(.25,'#ff8a3a88');q.addColorStop(1,'#ff6a2000');g.fillStyle=q;g.fillRect(0,0,128,128)}),blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));glut.position.set(144,13,-160);glut.scale.set(60,46,1);glut.material.opacity=0;sc.add(glut);
  staebe([0,1,2,3].flatMap(i=>{const x=96+i*7,z=-92-i*9;return[[V(x-1.6,0,z),V(x,19,z),.12],[V(x+1.6,0,z),V(x,19,z),.12],[V(x-3.4,14.5,z),V(x+3.4,14.5,z),.1],[V(x-2.4,17,z),V(x+2.4,17,z),.1],[V(x-1,7,z),V(x+1,7,z),.07]]}),eisen)}
// street lamps
staebe([[-9,14],[9,-4],[-9,-24],[9,-44],[-9,-62],[14,-88],[24,-192],[-26,-198],[-66,-172],[-66,-214]].flatMap(([x,z])=>{const s=x<0?1:-1;return[[V(x,0,z),V(x,8,z),.09],[V(x,8,z),V(x+s*2,8.7,z),.06],[V(x+s*1.6,8.55,z),V(x+s*2.7,8.75,z),.16]]}),eisen);
{ // the crooked tree
  const pos=[],idx=[];const rohr=(ps,r0,r1)=>{const n=7,b=pos.length/3,q=new T.Quaternion();ps.forEach((p,i)=>{const d=(ps[i+1]||p).clone().sub(ps[i-1]||p).normalize();q.setFromUnitVectors(V(0,1,0),d);const r=mix(r0,r1,i/(ps.length-1))*(1+.14*Math.sin(i*2.1));for(let k=0;k<n;k++){const v=V(Math.cos(k/n*6.2832)*r,0,Math.sin(k/n*6.2832)*r).applyQuaternion(q).add(p);pos.push(v.x,v.y,v.z);if(i&&1){const a=b+(i-1)*n+k,c=b+(i-1)*n+(k+1)%n;idx.push(a,a+n,c,c,a+n,c+n)}}})};
  const ast=(p,d,l,r,t)=>{const ps=[p.clone()];let q=p.clone(),e=d.clone();for(let i=0;i<5;i++){e.add(V(R(-.5,.5),R(-.12,.42),R(-.5,.5))).normalize();q=q.clone().addScaledVector(e,l/5);ps.push(q)}rohr(ps,r,r*.5);if(t)for(let i=0;i<3;i++)ast(ps[i?5:3],e.clone().add(V(R(-1.1,1.1),R(-.3,.7),R(-1.1,1.1))).normalize(),l*R(.6,.82),r*.52,t-1)};
  const st=[[0,-.4,0],[.2,.6,.1],[.9,1.5,.2],[1.15,2.4,0],[.5,3.2,-.3],[-.5,3.8,-.3],[-.75,4.6,.1],[-.1,5.4,.3]].map(p=>V(...p));rohr(st,.78,.42);for(let i=0;i<4;i++){const a=i*1.57+.4;rohr([V(0,.35,0),V(Math.cos(a)*.9,.12,Math.sin(a)*.9),V(Math.cos(a+.3)*1.9,-.2,Math.sin(a+.3)*1.9)],.36,.1)}
  for(let i=0;i<6;i++){const a=i*1.05;ast(st[i<2?5:7],V(Math.cos(a),R(.2,.8),Math.sin(a)).normalize(),R(2.6,3.5),.27,3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const b=new T.Mesh(g,m({color:0x6d5a45}));setze(b,-74,-257,0,1.8,1.8);b.scale.setScalar(1.15)}

// ---------- drawn trees, bushes, grass
function baumbild(art){return leinwand(512,1024,(g,w,h)=>{g.lineCap='round';const st=art==='birke';
  const a=(x,y,r,l,b,t)=>{let q=r;for(let i=0;i<4;i++){const nx=x+Math.cos(q)*l/4,ny=y+Math.sin(q)*l/4;g.lineWidth=Math.max(1.3,b*(1-i*.12));g.strokeStyle=st&&b>7?'#2b2624':b>4?'#3b322e':'#55463e';g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();if(st&&b>7){g.strokeStyle='#e6dfcf';g.lineWidth=b*.68;g.stroke();g.strokeStyle='#2b2624';g.lineWidth=2;for(let k=0;k<3;k++){const f=R();g.beginPath();g.moveTo(mix(x,nx,f)-b*.3,mix(y,ny,f));g.lineTo(mix(x,nx,f)+R(b*.25),mix(y,ny,f)+2);g.stroke()}}x=nx;y=ny;q+=R(-.12,.12)+(t<2&&st?.06*Math.cos(q)*-1*-1:0);
      if(t>0&&i>0||t>3){const n=t>3?2:1;for(let k=0;k<n;k++)if(t>0)a(x,y,q+(R()<.5?-1:1)*R(.35,.85),l*R(.45,.66),b*.5,t-1)}}
    if(t>0)a(x,y,q,l*.72,b*.68,t-1)};
  if(art==='birke')a(w/2,h-4,-1.57,h*.37,19,4);if(art==='baum')a(w/2,h-4,-1.57+R(-.1,.1),h*.27,24,5);
  if(art==='pappel'){for(let i=0;i<230;i++){const f=R(),y=h-90-f*(h-240),s=i%2?1:-1,b=(20+70*Math.sin(Math.pow(f,.8)*3))*R(.35,1);g.strokeStyle=['#40362f','#5a4a40','#6d5c4b'][i%3];g.lineWidth=R(1.5,4.2);g.beginPath();g.moveTo(w/2,y);g.quadraticCurveTo(w/2+s*b*.8,y-30,w/2+s*b,y-R(110,170));g.stroke()}g.strokeStyle='#40362f';g.lineWidth=13;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2,120);g.stroke()}
  if(art==='tanne')for(let i=0;i<30;i++){const f=i/30,y=60+f*(h-150),b=20+f*190;for(let k=0;k<26;k++){const x=R(-b,b);g.strokeStyle=['#2f3d2b','#46573a','#5b6b45'][k%3];g.lineWidth=5;g.beginPath();g.moveTo(w/2+x*.6,y);g.lineTo(w/2+x,y+36+Math.abs(x)*.22);g.stroke()}}
 })}
function buschbild(gruen){return leinwand(256,256,(g,w,h)=>{g.lineCap='round';for(let i=0;i<46;i++){let x=w/2+R(-14,14),y=h,q=-1.57+R(-1,1),l=R(12,25);g.strokeStyle=['#40352f','#5a4a3c','#6b5644'][i%3];g.lineWidth=R(1.6,3.6);g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){q+=R(-.25,.25);x+=Math.cos(q)*l;y+=Math.sin(q)*l;g.lineTo(x,y);if(gruen&&k>2){g.fillStyle=['#76823f','#8d9650','#5f6d38'][k%3];g.fillRect(x-4,y-4,8,7)}}g.stroke()}})}
const grasbild=leinwand(128,64,(g,w,h)=>{g.lineCap='round';for(let i=0;i<42;i++){const x=R(14,114),y=R(4,40);g.strokeStyle=['#3d3a26','#8b7d48','#a8965a','#6f7340','#c0ad72'][i%5];g.lineWidth=R(1,2);g.beginPath();g.moveTo(mix(x,64,.4),h);g.quadraticCurveTo(x,h-22,x+R(-12,12),y);g.stroke()}});
function laubtex(t){const c=t.image,w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let a=0,b=0,g=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){a+=d[i];b+=d[i+1];g+=d[i+2];n++}const o=new Uint8Array(d.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((h-1-y)*w+x)*4;if(d[i+3]>40){o[j]=d[i];o[j+1]=d[i+1];o[j+2]=d[i+2]}else{o[j]=a/n;o[j+1]=b/n;o[j+2]=g/n}o[j+3]=d[i+3]}const q=new T.DataTexture(o,w,h);q.colorSpace=T.SRGBColorSpace;q.generateMipmaps=true;q.minFilter=T.LinearMipmapLinearFilter;q.magFilter=T.LinearFilter;q.anisotropy=4;q.needsUpdate=true;return q}
function pflanze(t,b,h,orte,kreuz=2){const g1=new T.PlaneGeometry(b,h);g1.translate(0,h/2-.05*h*.4,0);const g2=g1.clone().rotateY(Math.PI/2);const g=new T.BufferGeometry();for(const n of['position','normal','uv']){const s=g1.attributes[n].itemSize;g.setAttribute(n,new T.Float32BufferAttribute([...g1.attributes[n].array,...(kreuz>1?g2.attributes[n].array:[])],s))}g.setIndex(kreuz>1?[0,2,1,2,3,1,4,6,5,6,7,5]:[0,2,1,2,3,1]);
  t=laubtex(t);const I=new T.InstancedMesh(g,m({map:t,alphaTest:.3,side:T.DoubleSide,laub:1}),orte.length),M=new T.Matrix4(),q=new T.Quaternion();orte.forEach(([x,z,s=1],i)=>{q.setFromAxisAngle(V(0,1,0),R(6.28));M.compose(V(x,hoehe(x,z),z),q,V(s,s*R(.9,1.1),s));I.setMatrixAt(i,M)});I.frustumCulled=false;sc.add(I);return I}
const frei=(x,z,ab)=>{if(nah(x,z)[1]<ab)return false;if(Math.abs(x)<9&&z>-92)return false;for(const[fx,fz,w,d,a]of feste){const dx=x-fx,dz=z-fz,c=Math.cos(a),s=Math.sin(a);if(Math.abs(dx*c-dz*s)<w+2.4&&Math.abs(dx*s+dz*c)<d+2.4)return false}return true};
const streu=(n,ab,s0,s1,x0=-150,x1=150,z0=-345,z1=60)=>{const o=[];let k=0;while(o.length<n&&k++<n*30){const x=R(x0,x1),z=R(z0,z1);if(frei(x,z,ab))o.push([x,z,R(s0,s1)])}return o};
const blick=o=>o.filter(([x,z])=>!(x>40&&x<150&&z<-100&&z>-168)&&!(x>-15&&x<62&&z<-172&&z>-212)&&!(x>-24&&x<4&&z<-196&&z>-236)&&!(x>-52&&x<4&&z<-76&&z>-116)&&!(x>-80&&x<-50&&z<-160&&z>-232)&&!(x>0&&x<46&&z<-176&&z>-206)&&Math.hypot(x+68,z+252)>13&&!(z<-262&&x>-62&&x<0&&z>-300));
pflanze(baumbild('birke'),6.5,13,[...blick(streu(46,5,.7,1.15)),[-12.5,-30,1],[12.6,-26,.9],[-13,-58,1.1]]);pflanze(baumbild('birke'),6.5,13,blick(streu(46,6,.7,1.2)));pflanze(baumbild('baum'),8,12,blick(streu(60,6,.6,1.1)));
pflanze(baumbild('pappel'),5,16,blick(streu(34,8,.7,1.1)));pflanze(baumbild('tanne'),4,7.5,[...blick(streu(56,4.5,.4,1.1)),[118,-190,1.6],[122,-196,1.8],[110,-198,1.5],[128,-188,1.7]]);
pflanze(buschbild(),2.8,2.4,blick(streu(130,2.6,.6,1.3)));pflanze(buschbild(1),2.4,1.9,blick(streu(90,2.6,.5,1.2)));
{const o=[];for(let i=0;i<5200;i++){const u=R(),p=punkt(u),d=R()<.6?R(1.2,9):R(9,28),a=R(6.28),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(Math.abs(x)<8.4&&z>-80)continue;if(nah(x,z)[1]>.7&&(strasse(x,z)<.3||R()<.05))o.push([x,z,R(.45,1.25)])}pflanze(grasbild,1,.42,o)}

// ---------- animals cut out of the paintings
const tier=(t,b,h,x,z)=>{const g=new T.PlaneGeometry(b,h);g.translate(0,h/2,0);const o=new T.Mesh(g,m({map:t,alphaTest:.5,side:T.DoubleSide}));o.position.set(x,hoehe(x,z)+.1,z);sc.add(o);return o};
const pferde=[tier(X.pferd1,2.6,2.35,92,-146),tier(X.pferd2,2.1,2,99,-151),tier(X.pferd1,2.4,2.15,88,-153)]; const fuchs=tier(X.fuchs,1.5,.98,-16.5,-215); fuchs.lauf=0;
const voegel=[];{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,.18, .75,.0,-.1, 0,0,-.2, 0,0,.18, 0,0,-.2, -.75,0,-.1],3));for(let i=0;i<15;i++){const b=new T.Mesh(g.clone(),m({color:0x2a2627,flat:1,side:T.DoubleSide}));sc.add(b);voegel.push([b,R(6.28),R(9,24),R(15,31),R(.25,.42),R(6)])}}

// ---------- sky, sun, far forest
const himmel=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{o:{value:new T.Color()},u:{value:new T.Color()},s:{value:V(0,0,0)},t:U.zeit,hoch:U.hoch,papier:U.papier,ab:{value:0}},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 o,u,s,papier;uniform float t,ab,hoch;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+3.1;a*=.5;}return v;}
 void main(){vec3 q=normalize(d);float e=max(q.y,0.);float sn=max(dot(q,s),0.);vec3 c=mix(u,o,smoothstep(0.,.42,e));c=mix(c,vec3(1.,.42,.16),ab*pow(sn,5.)*.75*(1.-smoothstep(0.,.35,e)));
 vec2 p=q.xz/(e+.14);float w=fb(p*vec2(.55,1.5)+t*.006);float k=smoothstep(.42,.75,w);c=mix(c,mix(o*.72,u*1.02,smoothstep(.55,.8,fb(p*.9+9.)))+vec3(.5,.16,.05)*ab*pow(sn,3.),k*.5*smoothstep(.02,.2,e));
 c+=vec3(1.,.72,.42)*(smoothstep(.9988,.9993,dot(q,s))*.9+pow(sn,60.)*.22);gl_FragColor=vec4(mix(c,papier,hoch),1.);}`}));himmel.renderOrder=-5;sc.add(himmel);
const wald=new T.Mesh(new T.CylinderGeometry(330,330,46,64,1,true),new T.MeshBasicMaterial({side:T.BackSide,transparent:true,fog:false,depthWrite:false,map:leinwand(4096,256,(g,w,h)=>{g.fillStyle='#fff';for(let i=0;i<26;i++){const x=R(w),b=R(40,130),k=R(50,100);g.globalAlpha=.55;g.fillRect(x,h-60-k,b,k+60)}g.globalAlpha=1;for(let x=0;x<w;x+=4){const y=62+26*Math.sin(x*.0123)+17*Math.sin(x*.0307)+R(16);g.fillRect(x,h-y,5,y)}},1)}));wald.position.set(MX,17,MZ);wald.renderOrder=-4;sc.add(wald);

// ---------- thread
const FA=new T.ShaderMaterial({uniforms:{t:U.zeit,ich:{value:0},hoch:{value:0}},vertexShader:`varying vec2 q;uniform float hoch;void main(){q=uv;vec3 p=position+normal*hoch;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec2 q;uniform float t,ich;void main(){float p=fract(q.x*9.-t*.11);float g=pow(p,14.);float da=smoothstep(ich+.004,ich-.004,q.x);gl_FragColor=vec4(mix(vec3(.62,.012,.02),vec3(1.,.09,.05),.35*da)+vec3(1.,.5,.25)*g*1.3,1.);}`});
{const p=PK.map((v,i)=>V(v.x+.16*Math.sin(i*.31),v.y+.07,v.z+.16*Math.cos(i*.23)));const e=p[p.length-1];const c=new T.CatmullRomCurve3(p);sc.add(new T.Mesh(new T.TubeGeometry(c,1400,.05,6),FA));
 const e2=new T.CatmullRomCurve3([e,V(e.x+1.4,e.y+.1,e.z-2.4),V(e.x+1.2,e.y+3,e.z-4.4),V(e.x-.6,e.y+14,e.z-4),V(e.x+2,e.y+45,e.z-3),V(e.x,e.y+150,e.z)]);var steig=new T.TubeGeometry(e2,240,.05,6);steig.setDrawRange(0,0);{const M=new T.Mesh(steig,FA);M.frustumCulled=false;sc.add(M)}
 const pos=[],uv=[],ix=[];p.forEach((v,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],n=V(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(.75);pos.push(v.x+n.x,v.y-.03,v.z+n.z,v.x-n.x,v.y-.03,v.z-n.z);uv.push(i/N,0,i/N,1);if(i)ix.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 var schein=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:U.zeit,k:{value:.3}},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;uniform float t,k;void main(){float a=exp(-pow((q.y-.5)*4.6,2.));float p=pow(fract(q.x*9.-t*.11),10.);gl_FragColor=vec4(vec3(1.,.12,.07)*a*(k+p*.7),1.);}`});const M=new T.Mesh(g,schein);M.frustumCulled=false;sc.add(M)}
// once two buildings have spoken, a thread hangs between them: the call
const DACH={hotel:33,reaktor:27,sarg:33,rad:26.5,kino:14,haus:22}, netz=[]; function knuepfe(k){const a=ORT[k];if(!LICHTER.includes(k))return;for(const j of LICHTER)if(j!==k&&HALT.find(h=>h.k===j).gehoert&&!netz.some(n=>n.a===j+k||n.a===k+j)){const b=ORT[j],h=a.distanceTo(b)*.2+12,c=new T.QuadraticBezierCurve3(b.clone().setY(DACH[j]),V((a.x+b.x)/2,Math.max(a.y,b.y)+8+h,(a.z+b.z)/2),a.clone().setY(DACH[k])),g=new T.TubeGeometry(c,80,.1,5),M=new T.Mesh(g,FA);g.setDrawRange(0,0);sc.add(M);netz.push({a:j+k,M,g,f:0,n:g.index.count})}}
const LICHTER=['hotel','reaktor','sarg','rad','kino','haus'];

// ---------- the hour depends on where you stand along the thread
const ST=[[0,'#bcbdb2','#f3e3bf',[1.02,1,.97],'#e6dcc4',.52],[.4,'#9aa1ab','#f4dcae',[1,.95,.9],'#e2d0b2',.36],[.65,'#73769b','#f3bd86',[.9,.8,.8],'#cfae9a',.2],[.85,'#454c73','#ee9a5c',[.66,.58,.68],'#94798a',.085],[1,'#252c4c','#ec7f45',[.47,.43,.58],'#655873',.028]].map(([t,o,u,l,n,s])=>({t,o:new T.Color(o),u:new T.Color(u),l:new T.Color(...l),n:new T.Color(n),s}));
let stunde=0; function licht(t){let i=0;while(i<ST.length-2&&t>ST[i+1].t)i++;const a=ST[i],b=ST[i+1],f=clamp((t-a.t)/(b.t-a.t));const h=himmel.material.uniforms;h.o.value.lerpColors(a.o,b.o,f);h.u.value.lerpColors(a.u,b.u,f);U.tint.value.lerpColors(a.l,b.l,f);sc.fog.color.lerpColors(a.n,b.n,f);const e=mix(a.s,b.s,f);h.s.value.set(-.35*Math.cos(e),Math.sin(e),.937*Math.cos(e)).normalize();h.ab.value=glatt(.45,1,t);
  boden.uniforms.himmel.value.copy(h.o.value).lerp(h.u.value,.45);wald.material.color.copy(sc.fog.color).multiplyScalar(.74);schein.uniforms.k.value=mix(.1,.42,glatt(.3,1,t));post.uniforms.nacht.value=glatt(.6,1,t);U.nacht.value=mix(.22,1.5,glatt(.3,.95,t))}

// ---------- ink and paper
const RT=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType),samples:0});
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{b:{value:RT.texture},z:{value:RT.depthTexture},px:{value:new T.Vector2()},nacht:{value:0},t:U.zeit,auf:{value:0},hoch:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D b,z;uniform vec2 px;uniform float nacht,t,auf,hoch;varying vec2 u;float L(vec2 p){float d=texture2D(z,p).x*2.-1.;return 2.*.15*900./(900.15-d*899.85);}
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 g=u/px;vec2 w=u+(vec2(n(g*.035),n(g*.035+40.))-.5)*px*1.1;float c=L(w);vec2 e=px*1.15;float k=abs(L(w+vec2(e.x,0))+L(w-vec2(e.x,0))-2.*c)+abs(L(w+vec2(0,e.y))+L(w-vec2(0,e.y))-2.*c);
 float i=smoothstep(.035,.13,k/c)*(1.-smoothstep(70.+hoch*150.,190.+hoch*200.,c));vec4 a4=texture2D(b,w);vec3 a=a4.rgb;i*=smoothstep(.6,.9,a4.a);vec3 s1=texture2D(b,w+px*vec2(1.2,0)).rgb+texture2D(b,w-px*vec2(1.2,0)).rgb+texture2D(b,w+px*vec2(0,1.2)).rgb+texture2D(b,w-px*vec2(0,1.2)).rgb;a=max(a+(a-s1*.25)*.35,0.);
 a=mix(a,a*.12+vec3(.012,.009,.011),i*(.82-nacht*.25));float p=n(g*.9)*.5+n(g*.31)*.3+n(g*.07)*.2;a*=.93+p*.14;vec2 q=u-.5;a*=1.-dot(q,q)*mix(.32,.6,nacht);a=mix(vec3(.88,.8,.62),a,auf);gl_FragColor=vec4(a,1.);\n#include <colorspace_fragment>\n}`});
const PS=new T.Scene(),PC=new T.OrthographicCamera(-1,1,1,-1,0,1);{const q=new T.Mesh(new T.PlaneGeometry(2,2),post);q.frustumCulled=false;PS.add(q)}
let guete=Math.min(devicePixelRatio||1,touch?1.6:1.5); function groesse(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(guete);ren.setSize(w,h,false);const p=ren.getDrawingBufferSize(new T.Vector2());RT.setSize(p.x,p.y);post.uniforms.px.value.set(1/p.x,1/p.y);cam.aspect=w/h;cam.fov=w<h?74:60;cam.updateProjectionMatrix()} addEventListener('resize',groesse);

// ---------- sound
let ac,aus,ana,pegel=0,summ,wind,stumm=false,spricht=null; const puffer={},lvl=new Uint8Array(256);
function tonAn(){ if(ac)return; ac=new(window.AudioContext||window.webkitAudioContext)(); aus=ac.createGain();aus.connect(ac.destination);ana=ac.createAnalyser();ana.fftSize=256;
  const l=ac.sampleRate*2,nb=ac.createBuffer(1,l,ac.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<l;i++){b=.985*b+.15*(Math.random()*2-1);d[i]=b*.5}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=330;f.Q.value=.5;wind=ac.createGain();wind.gain.value=0;s.connect(f).connect(wind).connect(aus);s.start();
  summ=ac.createGain();summ.gain.value=0;summ.connect(aus);for(const[h,g]of[[146.8,.5],[220,.32],[293.7,.2],[440.6,.07]]){const o=ac.createOscillator(),k=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();o.frequency.value=h;k.gain.value=g;lf.frequency.value=.07+g*.13;lg.gain.value=g*.5;lf.connect(lg).connect(k.gain);o.connect(k).connect(summ);o.start();lf.start()}
  for(const k of Object.keys(TEXTE))hole(k) }
const hole=k=>puffer[k]??=fetch(`a/${k}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((j,n)=>ac.decodeAudioData(b,j,n))).catch(()=>{delete puffer[k];return null});
async function sprich(k,ort,danach){ if(spricht)return; const S=spricht={k,t0:null,ende:false}; const b=await hole(k); if(spricht!==S)return; S.t0=ac.currentTime; S.d=TEXTE[k].d;
  if(b){const q=ac.createBufferSource();q.buffer=b;S.q=q;const g=ac.createGain(),tr=ac.createGain();tr.gain.value=ort?.5:.95;q.connect(ana);q.connect(tr).connect(g);if(ort){const p=ac.createPanner();p.panningModel='HRTF';p.distanceModel='linear';p.refDistance=1;p.maxDistance=1000;p.rolloffFactor=.4;p.setPosition(ort.x,ort.y,ort.z);const w=ac.createGain();w.gain.value=.75;q.connect(p).connect(w).connect(g)}g.connect(aus);S.g=g;q.start()}
  S.danach=danach }
function still(){if(!spricht)return;try{spricht.g?.gain.linearRampToValueAtTime(0,ac.currentTime+.3);spricht.q?.stop(ac.currentTime+.35)}catch{}spricht=null;$('#txt').textContent=''}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});

// ---------- walking
const ich={x:0,z:9,yaw:0,pitch:.06,u:0,modus:'warten',dy:0,dp:0,ruhe:9,h:1.7}; let oben=0,obenZiel=0,obenGehoert=false,lauf=0,zuletzt=0; const taste={}; let knauf=null,sicht=null;
const wer=$('#wer');let werT; function zeige(n,w){clearTimeout(werT);if(!n)return;wer.children[0].textContent=n;wer.children[1].textContent=w;wer.classList.add('da');werT=setTimeout(()=>wer.classList.remove('da'),6500)}
function halt(h,neu){ if(spricht||(h.gehoert&&!neu))return; if(ich.modus==='warten')return; zeige(h.name,h.was); sprich(h.k,h.name?h.ziel:null); if(!h.gehoert){h.gehoert=true;knuepfe(h.k)} if(h.k==='ende')$('#folgen').textContent='Noch einmal von vorn' }
const jetzt=()=>HALT.find(h=>Math.hypot(ich.x-h.x,ich.z-h.z)<9.5);
function modus(m){ich.modus=m;const f=$('#folgen');f.setAttribute('aria-pressed',m==='faden');if(m==='faden'){const[u]=nah(ich.x,ich.z);ich.u=u}}
$('#folgen').onclick=()=>{ if(obenZiel)vonOben(false); if(ich.modus==='faden')return modus('frei'); if(HALT[8].gehoert&&nah(ich.x,ich.z)[0]>.97&&!spricht){HALT.forEach(h=>h.gehoert=false);netz.splice(0).forEach(n=>{sc.remove(n.M);n.g.dispose()});Object.assign(ich,{x:0,z:9,yaw:0,pitch:.06});$('#folgen').textContent='Dem Faden folgen';stunde=0} modus('faden') };
function vonOben(an,leise){obenZiel=an?1:0;$('#oben').setAttribute('aria-pressed',an);$('#oben').textContent=an?'Zurück auf den Boden':'Von oben';if(an&&!leise&&!obenGehoert&&!spricht&&ich.modus!=='warten'){obenGehoert=true;sprich('oben',null)}}
$('#oben').onclick=()=>vonOben(!obenZiel); $('#nochmal').onclick=()=>{const h=jetzt();if(h)halt(h,true)};
$('#ton').onclick=e=>{stumm=!stumm;aus?.gain.setTargetAtTime(stumm?0:1,ac.currentTime,.05);e.target.setAttribute('aria-pressed',stumm);e.target.textContent=stumm?'Ton an':'Ton aus'};
const C=$('#c'),K=$('#knauf'); C.addEventListener('pointerdown',e=>{if(ich.modus==='warten')return;C.setPointerCapture(e.pointerId);if(e.pointerType==='touch'&&e.clientX<innerWidth*.42&&!knauf&&!obenZiel){knauf={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};K.style.cssText=`display:block;left:${e.clientX}px;top:${e.clientY}px`;K.firstChild.style.transform=''}else sicht={id:e.pointerId,x:e.clientX,y:e.clientY}});
C.addEventListener('pointermove',e=>{if(knauf?.id===e.pointerId){let x=(e.clientX-knauf.x)/46,y=(e.clientY-knauf.y)/46,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}knauf.dx=x;knauf.dy=y;K.firstChild.style.transform=`translate(${x*36}px,${y*36}px)`;if(l>.35&&ich.modus==='faden')modus('frei')}
  else if(sicht?.id===e.pointerId){const k=e.pointerType==='touch'?.0052:.0036,a=(e.clientX-sicht.x)*k,b=(e.clientY-sicht.y)*k;sicht.x=e.clientX;sicht.y=e.clientY;ich.ruhe=0;if(ich.modus==='faden'){ich.dy+=a;ich.dp+=b}else{ich.yaw+=a;ich.pitch=clamp(ich.pitch+b,-1.1,1.2)}}});
const ab=e=>{if(knauf?.id===e.pointerId){knauf=null;K.style.display='none'}if(sicht?.id===e.pointerId)sicht=null};C.addEventListener('pointerup',ab);C.addEventListener('pointercancel',ab);
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;taste[e.code]=true;if(/Arrow|Space/.test(e.code))e.preventDefault();if(e.code==='KeyF')$('#folgen').click();if(e.code==='KeyO')$('#oben').click()});addEventListener('keyup',e=>taste[e.code]=false);addEventListener('blur',()=>{for(const k in taste)taste[k]=false});
function stossfrei(x,z){for(const[fx,fz,w,d,a]of feste){const c=Math.cos(a),s=Math.sin(a),dx=x-fx,dz=z-fz;let lx=dx*c-dz*s,lz=dx*s+dz*c;const W=w+.8,D=d+.8;if(Math.abs(lx)<W&&Math.abs(lz)<D){if(W-Math.abs(lx)<D-Math.abs(lz))lx=Math.sign(lx)*W;else lz=Math.sign(lz)*D;x=fx+lx*c+lz*s;z=fz-lx*s+lz*c}}return[clamp(x,-125,108),clamp(z,-338,58)]}
const winkel=d=>Math.atan2(Math.sin(d),Math.cos(d)), nachYaw=(x,z)=>Math.atan2(-(x-ich.x),-(z-ich.z));
function gehen(dt){
  if(obenZiel||oben>.3)return; let vx=0,vz=0; if(knauf){vx=knauf.dx;vz=knauf.dy} if(taste.KeyW||taste.ArrowUp)vz-=1;if(taste.KeyS||taste.ArrowDown)vz+=1;if(taste.KeyA)vx-=1;if(taste.KeyD)vx+=1;const dreh=(taste.ArrowLeft?1:0)-(taste.ArrowRight?1:0);
  if(ich.modus==='faden'&&(vx||vz||dreh)&&!knauf)modus('frei');
  if(ich.modus==='frei'){ich.yaw+=dreh*dt*1.7;const l=Math.hypot(vx,vz);if(l>.05){const v=(taste.ShiftLeft?8:4.4)*Math.min(1,l)/l*dt,s=Math.sin(ich.yaw),c=Math.cos(ich.yaw);[ich.x,ich.z]=stossfrei(ich.x+(vx*c+vz*s)*v,ich.z+(-vx*s+vz*c)*v);lauf+=v*l}}
  if(ich.modus==='faden'){ich.ruhe+=dt;if(ich.ruhe>2.5){ich.dy*=Math.exp(-dt*1.3);ich.dp*=Math.exp(-dt*1.3)}ich.dp=clamp(ich.dp,-1,1);
    const h=HALT.find(h=>Math.abs(h.u-ich.u)<.012&&!h.gehoert)||(spricht&&HALT.find(h=>h.k===spricht.k&&Math.abs(h.u-ich.u)<.02));const z=h?0:3.3,p0=punkt(ich.u);ich.v=mix(ich.v||0,h&&h.u<=ich.u+.001?0:h?Math.max(.6,(h.u-ich.u)*LEN*.8):z,1-Math.exp(-dt*2));ich.u=clamp(ich.u+ich.v*dt/LEN);const p=punkt(ich.u);lauf+=ich.v*dt;
    const f=1-Math.exp(-dt*3);ich.x=mix(ich.x,p.x+.55,f);ich.z=mix(ich.z,p.z+.2,f);let yz,pz=.03;const q=HALT.find(h=>Math.abs(h.u-ich.u)<.02&&(spricht?.k===h.k||!h.gehoert));if(q&&q.k!=='start'){yz=nachYaw(q.ziel.x,q.ziel.z);pz=Math.atan2(q.ziel.y-ich.h,Math.hypot(q.ziel.x-ich.x,q.ziel.z-ich.z))*.75}else{const w=punkt(ich.u+9/LEN);yz=nachYaw(w.x,w.z);if(ich.u>.985)yz=nachYaw(ORT.ende.x,ORT.ende.z)}
    ich.yaw+=winkel(yz-ich.yaw)*(1-Math.exp(-dt*1.25));ich.pitch=mix(ich.pitch,pz,1-Math.exp(-dt*1.25)) }
  const h=jetzt(); if(h&&!h.gehoert&&(ich.modus!=='faden'||Math.abs(h.u-ich.u)<.006))halt(h); $('#nochmal').hidden=!(h&&h.gehoert&&!spricht)||!!obenZiel;
}
// ---------- each frame
const AB=V(12,172,-8),AZ=V(10,0,-168),qa=new T.Quaternion(),qb=new T.Quaternion(),hm=new T.Matrix4(),eu=new T.Euler(0,0,0,'YXZ');const HELL=new T.Color(1,.95,.9);let auf=0,takt=0,zahl=0;
function bild(dt){
  U.zeit.value+=dt; gehen(dt); const[u,dist]=nah(ich.x,ich.z); if(ich.modus==='frei')ich.u=u; const zi=ich.modus==='faden'?ich.u:u; stunde+=(zi-stunde)*(1-Math.exp(-dt*.8)); licht(stunde); FA.uniforms.ich.value=zi;
  oben+=(obenZiel-oben)*(1-Math.exp(-dt*1.1));if(Math.abs(oben-obenZiel)<.002)oben=obenZiel; const o=oben*oben*(3-2*oben);
  const y=hoehe(ich.x,ich.z)+ich.h+Math.sin(lauf*3.6)*.025; eu.set(ich.pitch+ich.dp*(ich.modus==='faden'),ich.yaw+ich.dy*(ich.modus==='faden'),0);qa.setFromEuler(eu);
  const hoch=innerWidth<innerHeight?1.85:1,hin=AB.clone().sub(AZ).multiplyScalar(hoch).add(AZ);hin.x+=Math.sin(U.zeit.value*.05)*14*o; hm.lookAt(hin,AZ,V(0,1,0));qb.setFromRotationMatrix(hm);cam.position.set(ich.x,y,ich.z).lerp(hin,o);cam.quaternion.slerpQuaternions(qa,qb,o);sc.fog.density=mix(.0052,.0011,o);himmel.position.copy(cam.position);wald.material.opacity=1-o;FA.uniforms.hoch.value=o*.6;post.uniforms.hoch.value=o;U.hoch.value=glatt(.35,.9,o);U.tint.value.lerp(HELL,o*.45);for(const b of fern)b.visible=o<.5;post.uniforms.auf.value=auf=Math.min(1,auf+dt*.6);
  if(obenZiel)$('#nochmal').hidden=true;
  // voice level lights the windows
  let p=0;if(spricht?.t0!=null){if(ana){ana.getByteTimeDomainData(lvl);let s=0;for(const v of lvl)s+=(v-128)**2;p=clamp(Math.sqrt(s/256)/17)}const t=ac.currentTime-spricht.t0,c=TEXTE[spricht.k].c;let k=0;while(k<c.length-1&&c[k+1][0]<=t+.1)k++;const z=t<spricht.d?c[k][1]:'';if($('#txt').textContent!==z)$('#txt').textContent=z;if(t>spricht.d+.5){const k=spricht.k;spricht=null;if(k==='ende'&&ich.modus==='faden'){modus('frei');vonOben(true,true)}}}
  pegel+=(p-pegel)*(p>pegel?.4:.1); for(const k in LICHT){const h=HALT.find(h=>h.k===k);for(const M of LICHT[k]){M.stimme.value=spricht?.k===k?pegel:0;M.glow.value+=((h.gehoert&&spricht?.k!==k?.62:h.gehoert?.3:0)-M.glow.value)*(1-Math.exp(-dt*.7))}}
  const re=spricht?.k==='reaktor'||spricht?.k==='sarg';glut.material.opacity+=((re?.12+pegel*.5:HALT[3].gehoert?.13*stunde:0)-glut.material.opacity)*.15;
  RR+=dt*(spricht?.k==='rad'?.12:HALT[4].gehoert?.045:.004);rad.dreh.rotation.z=RR;for(const[c,a,r]of gondeln)c.position.set(Math.cos(a+RR)*r,Math.sin(a+RR)*r,0),c.rotation.z=.05*Math.sin(U.zeit.value*.9+a*3);
  for(const[b,a,r,h,v,f]of voegel){const w=a+U.zeit.value*v;b.position.set(34+Math.cos(w)*r,h+Math.sin(U.zeit.value*.4+f)*2,-207+Math.sin(w)*r);b.rotation.y=-w;const F=Math.sin(U.zeit.value*8+f)*.38*(.4+.6*Math.max(0,Math.sin(U.zeit.value*.5+f)));const q=b.geometry.attributes.position;q.setY(1,F);q.setY(5,F);q.needsUpdate=true}
  for(const t of pferde)t.rotation.y=Math.atan2(cam.position.x-t.position.x,cam.position.z-t.position.z)*.8;
  if(!fuchs.lauf&&Math.hypot(ich.x-fuchs.position.x,ich.z-fuchs.position.z)<11)fuchs.lauf=.01;if(fuchs.lauf&&fuchs.lauf<12){fuchs.lauf+=dt*2.6;fuchs.position.x+=dt*2.6*.93;fuchs.position.z-=dt*2.6*.36;fuchs.position.y=-.05+Math.abs(Math.sin(fuchs.lauf*4))*.06}fuchs.visible=fuchs.lauf<12;if(!fuchs.lauf)fuchs.rotation.y=.35;
  {const z=steig.index.count,a=steig.drawRange.count;if(HALT[8].gehoert&&a<z)steig.setDrawRange(0,Math.min(z,a+Math.ceil(dt*z/14/36)*36));if(!HALT[8].gehoert&&a)steig.setDrawRange(0,0)}
  for(const n of netz)if(n.f<1){n.f=Math.min(1,n.f+dt*.35);n.g.setDrawRange(0,Math.floor(n.n*n.f/30)*30)}
  if(ac&&summ){summ.gain.setTargetAtTime((spricht?.012:.03)*Math.exp(-dist/7)*(1-o),ac.currentTime,.4);wind.gain.setTargetAtTime((.05+.03*Math.sin(U.zeit.value*.21))*(1+o),ac.currentTime,.6);const f=V(0,0,-1).applyQuaternion(cam.quaternion),l=ac.listener;if(l.positionX){l.positionX.value=cam.position.x;l.positionY.value=cam.position.y;l.positionZ.value=cam.position.z;l.forwardX.value=f.x;l.forwardY.value=f.y;l.forwardZ.value=f.z}else{l.setPosition(cam.position.x,cam.position.y,cam.position.z);l.setOrientation(f.x,f.y,f.z,0,1,0)}}
  ren.setRenderTarget(RT);ren.render(sc,cam);ren.setRenderTarget(null);ren.render(PS,PC);
}
function lauft(t){requestAnimationFrame(lauft);const d=(t-zuletzt)/1000;zuletzt=t;if(d<=0||d>1)return;bild(Math.min(d,.05));takt+=d;if(++zahl===45){if(takt/45>.03&&guete>.75){guete*=.82;groesse()}takt=zahl=0}}
groesse();licht(0);
$('#wie').textContent=touch?'Linker Daumen geht, rechter Daumen schaut. Mit Ton am schönsten.':'Gehen mit W A S D oder den Pfeiltasten, schauen mit gezogener Maus. Mit Ton am schönsten.';
Promise.all(lade).then(()=>{los.disabled=false;los.textContent='Losgehen'; if(window.__still)return; requestAnimationFrame(t=>{zuletzt=t;lauft(t+.001)})});
los.onclick=()=>{tonAn();ac.resume?.();$('#start').classList.add('weg');$('#start').inert=true;$('#hud').classList.add('da');modus('faden');C.focus({preventScroll:true})};
window.welt={ich,bild,HALT,licht,vonOben,knuepfe,LICHT,modus,rad,setzeOben:v=>{oben=obenZiel=v},info:()=>ren.info,setzeStunde:s=>stunde=s,still,sp:()=>spricht};
