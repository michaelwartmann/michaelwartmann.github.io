'use strict';
(async()=>{
const $=s=>document.querySelector(s),stage=$('#stage'),cv=$('#gl'),wait=$('#wait');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,test=location.hash==='#test';
const YEAR=365.25*24*60;
$('#bars').innerHTML=[['Three and a half years','Hydrogen, one run at a time, working out how to do it',3.5*YEAR],['Half a year','Methane, with a script and borrowed Pentiums',.5*YEAR],['71 minutes','Methane again, by Claude, paper included',71]]
 .map(b=>`<li><b>${b[0]}</b><span>${b[1]}</span><i style="width:${b[2]/(3.5*YEAR)*100}%"></i></li>`).join('');

/* ---------- data: 104 simulated fields, 8 bit per value ---------- */
let S;
try{
  const r=await fetch('fields.json');if(!r.ok)throw 0;
  const rd=r.body.getReader(),parts=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;$('#pct').textContent=Math.round(n/1024)}
  S=JSON.parse(await new Blob(parts).text());
}catch(e){wait.textContent='The simulation data did not load. Please reload the page.';return}
const raw=Uint8Array.from(atob(S.f),c=>c.charCodeAt(0));S.f=null;
const NR=S.nr,NZ=S.nz,SZ=NR*NZ*3;
const idx=(d,t,p)=>(d*S.T.length+S.T.indexOf(t))*2+(p?0:1);
let sel={d:0,t:1700,p:1},cur=idx(0,1700,1);

/* ---------- three.js ---------- */
let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:test})}
catch(e){wait.textContent='This browser cannot show 3D. The story below still works.';return}
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.05,60),tube=new THREE.Group();scene.add(tube);
{ // a small studio for the metal to reflect
  const e=new THREE.Scene(),pl=(w,h,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
  e.background=new THREE.Color(0x120d12);
  pl(9,2,0,7,3,new THREE.Color(5,4.6,4.2));pl(3,7,-8,1,2,new THREE.Color(1.6,1.9,2.6));pl(2,6,8,0,4,new THREE.Color(2.6,1.7,1.1));pl(12,1.2,0,-6,4,new THREE.Color(1.3,.6,.35));pl(6,1,0,2,-8,new THREE.Color(1.2,1.2,1.5));
  scene.environment=new THREE.PMREMGenerator(R).fromScene(e,.03).texture;
}
scene.add(new THREE.HemisphereLight(0xfff0e0,0x1c1a22,.42));
const sun=new THREE.DirectionalLight(0xffffff,.85);sun.position.set(-3,6,7);scene.add(sun);

/* tube wall, cut open towards the viewer */
const H=3,RI=1,RO=1.13,D2=Math.PI/180;
function shell(){
  const a0=104*D2,a1=318*D2,n=96,P=[],N=[],I=[];
  const quad=(p,nn)=>{const b=P.length/3;p.forEach((q,i)=>{P.push(...q);N.push(...(nn[i]||nn[0]))});I.push(b,b+1,b+2,b+1,b+3,b+2)};
  const c=(x,r,a)=>[x,r*Math.sin(a),r*Math.cos(a)];
  for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,na=c(0,1,a),nb=c(0,1,b),m=v=>v.map(q=>-q);
    quad([c(-H,RO,a),c(H,RO,a),c(-H,RO,b),c(H,RO,b)],[na,na,nb,nb]);
    quad([c(-H,RI,a),c(H,RI,a),c(-H,RI,b),c(H,RI,b)],[m(na),m(na),m(nb),m(nb)]);
    for(const s of[-1,1])quad([c(s*H,RI,a),c(s*H,RO,a),c(s*H,RI,b),c(s*H,RO,b)],[[s,0,0]]);}
  for(const[a,s]of[[a0,-1],[a1,1]]){const t=[0,s*Math.cos(a),-s*Math.sin(a)];quad([c(-H,RI,a),c(H,RI,a),c(-H,RO,a),c(H,RO,a)],[t])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g}
const wallM=new THREE.MeshStandardMaterial({color:0xd9dce2,metalness:1,roughness:.3,envMapIntensity:.24,side:THREE.DoubleSide,emissive:0xff4a12,emissiveIntensity:.1});
tube.add(new THREE.Mesh(shell(),wallM));

/* the gas: rays walk through the simulated field */
const texOf=()=>{const t=new THREE.DataTexture(new Uint8Array(NR*NZ*4),NZ,NR,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;return t};
const tA=texOf(),tB=texOf();
function fill(t,i){const o=i*SZ,d=t.image.data;for(let k=0;k<NR*NZ;k++){d[k*4]=raw[o+k*3];d[k*4+1]=raw[o+k*3+1];d[k*4+2]=raw[o+k*3+2];d[k*4+3]=255}t.needsUpdate=true}
fill(tA,cur);fill(tB,cur);
const phone=Math.min(innerWidth,innerHeight)<600;
const U={A:{value:tA},B:{value:tB},m:{value:1},rad:{value:0},cam:{value:new THREE.Vector3()},tm:{value:0},base:{value:.3}};
const gas=new THREE.Mesh(new THREE.CylinderGeometry(.985,.985,H*2,72,1).rotateZ(Math.PI/2),new THREE.ShaderMaterial({
  uniforms:U,side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;varying vec3 p;uniform sampler2D A,B;uniform float m,rad,tm,base;uniform vec3 cam;
  float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  vec3 fire(float e){return mix(mix(vec3(1.,.13,.02),vec3(1.,.42,.06),smoothstep(.1,.5,e)),vec3(1.,.83,.42),smoothstep(.5,.95,e));}
  void main(){vec3 o=cam,d=normalize(p-cam);
    float a=dot(d.yz,d.yz),b=dot(o.yz,d.yz),c=dot(o.yz,o.yz)-.9702,q=b*b-a*c;if(q<0.)discard;q=sqrt(q);
    float t0=(-b-q)/a,t1=(-b+q)/a,x0=(-3.-o.x)/d.x,x1=(3.-o.x)/d.x;
    t0=max(max(t0,min(x0,x1)),.0);t1=min(t1,max(x0,x1));if(t1<=t0)discard;
    const int N=${phone?30:44};float h=(t1-t0)/float(N),t=t0+h*hash(gl_FragCoord.xy+fract(tm)*7.);vec3 col=vec3(0.);float tr=1.;
    for(int i=0;i<N;i++){vec3 s=o+d*t;float r=length(s.yz);vec2 uv=vec2((s.x+3.)/6.,r);
      vec3 f=mix(texture2D(A,uv).rgb,texture2D(B,uv).rgb,m);
      float e=f.r,hr=pow(10.,f.g*4.6-6.)/.026;
      float w=1.+.16*sin(s.x*9.-tm*5.+sin(s.y*6.+tm)*1.6)*sin(s.z*7.+tm*2.);
      vec3 E=(1.-rad)*(fire(e)*pow(e,1.6)*2.1*w+vec3(1.,.16,.03)*.012*base);
      E+=vec3(.2,.42,1.)*pow(min(hr,1.3),1.25)*mix(.95,2.6,rad)*w;
      float k=(1.-rad)*e*.75+.05;
      col+=tr*E*h;tr*=exp(-k*h);t+=h;}
    col=1.-exp(-col);gl_FragColor=vec4(pow(col,vec3(.78)),(1.-tr)*.9);}`}));
gas.renderOrder=5;tube.add(gas);

/* ---------- molecules ---------- */
function merge(balls){const P=[],N=[],C=[],I=[];for(const[r,x,y,z,c,s]of balls){const g=new THREE.SphereGeometry(r,s||12,s?s*.75|0:9),b=P.length/3,q=new THREE.Color(c).convertSRGBToLinear(),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){P.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(q.r,q.g,q.b)}for(const i of g.index.array)I.push(i+b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const k=.62,CC='#4b4f5c',HH='#f4f1ea',OO='#e0372b';
const gCH4=merge([[.55,0,0,0,CC],[.33,k,k,k,HH],[.33,-k,-k,k,HH],[.33,-k,k,-k,HH],[.33,k,-k,-k,HH]].map(b=>[b[0],b[1]*.8,b[2]*.8,b[3]*.8,b[4]]));
const gCO2=merge([[.5,0,0,0,CC],[.46,.78,0,0,OO],[.46,-.78,0,0,OO]]),gH2O=merge([[.46,0,0,0,OO],[.3,.44,.36,0,HH],[.3,-.44,.36,0,HH]]);
const M=phone?70:105,MS=.056,molM=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:0,envMapIntensity:.8});
const inst=(g,n,m)=>{const i=new THREE.InstancedMesh(g,m||molM(),n);i.frustumCulled=false;tube.add(i);return i};
const iC=inst(gCH4,M),iO=inst(gCO2,M),iW=inst(gH2O,M*2);
const glow=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},o:{value:.9}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
  vertexShader:'varying float f;void main(){vec4 q=vec4(position,1.),n=vec4(normal,0.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=instanceMatrix*n;\n#endif\nvec4 v=modelViewMatrix*q;f=max(0.,dot(normalize((modelViewMatrix*n).xyz),normalize(-v.xyz)));gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform vec3 c;uniform float o;varying float f;void main(){float a=pow(f,3.)*o;gl_FragColor=vec4(mix(c,vec3(1.),pow(f,12.)*.7),a);}'});
const NS=phone?50:90,iF=inst(new THREE.SphereGeometry(1,10,8),M,glow(0xffd27a)),iH=inst(new THREE.SphereGeometry(1,8,6),NS,glow(0x8db4ff));iF.renderOrder=iH.renderOrder=6;
const NV=16,iV=inst(new THREE.SphereGeometry(1,14,10),M+NV,glow(0xdcebff));iV.material.uniforms.o.value=.2;iV.renderOrder=6;
const at=(x,r,c)=>{const j=Math.max(0,Math.min(NZ-1.001,(x+3)/6*NZ-.5)),i=Math.max(0,Math.min(NR-1.001,r*NR-.5)),j0=j|0,i0=i|0,a=j-j0,b=i-i0,o=cur*SZ,v=(p,q)=>raw[o+(p*NZ+q)*3+c]/255;
  return(v(i0,j0)*(1-a)+v(i0,j0+1)*a)*(1-b)+(v(i0+1,j0)*(1-a)+v(i0+1,j0+1)*a)*b};
const Hat=(x,r)=>10**(at(x,r,1)*4.6-6);
const rnd=Math.random,mol=[...Array(M)].map(()=>{const r=Math.sqrt(rnd())*.9,a=rnd()*6.283;return{x:rnd()*6-3,y:r*Math.sin(a),z:r*Math.cos(a),vy:0,vz:0,th:.12+rnd()*.76,b:0,age:9,q:new THREE.Euler(rnd()*6,rnd()*6,rnd()*6),s:rnd()*2-1}});
const rads=[...Array(NS)].map(()=>({l:0,x:0,y:0,z:0}));
const settle=()=>mol.forEach(p=>{p.b=at(p.x,Math.hypot(p.y,p.z),2)>p.th?1:0;p.age=9});settle();
const O=new THREE.Object3D(),put=(m,i,x,y,z,s,q)=>{O.position.set(x,y,z);O.scale.setScalar(s);q?O.rotation.copy(q):O.rotation.set(0,0,0);O.updateMatrix();m.setMatrixAt(i,O.matrix)};
function wander(p,dt,lim,f){const n=Math.sqrt(dt)*f;p.vy+=-p.vy*2.2*dt+(rnd()-.5)*n;p.vz+=-p.vz*2.2*dt+(rnd()-.5)*n;p.y+=p.vy*dt;p.z+=p.vz*dt;
  const r=Math.hypot(p.y,p.z);if(r>lim){const ny=p.y/r,nz=p.z/r,v=p.vy*ny+p.vz*nz;if(v>0){p.vy-=1.8*v*ny;p.vz-=1.8*v*nz}p.y=ny*lim;p.z=nz*lim;return 1}return 0}
function molecules(dt){
  for(let i=0;i<M;i++){const p=mol[i];wander(p,dt,.93,3.2);const r=Math.hypot(p.y,p.z);
    p.x+=dt*(.1+.75*(1-r*r))*(1+at(p.x,r,0)*.6);p.age+=dt;p.q.x+=dt*p.s*2;p.q.y+=dt*1.3;
    if(p.x>3){p.x=-3;p.b=0;p.age=9;p.th=.12+rnd()*.76;const q=Math.sqrt(1-Math.sqrt(1-rnd()))*.93,a=rnd()*6.283;p.y=q*Math.sin(a);p.z=q*Math.cos(a)}
    else if(!p.b&&at(p.x,r,2)>p.th){p.b=1;p.age=0}
    let g=Math.min(1,(p.x+3)*4,(3-p.x)*4)*MS;if(ride&&p.z>ride.z-.15)g*=Math.max(0,Math.min(1,Math.hypot(p.x-ride.x,p.y-ride.y)*5-1.9));put(iC,i,p.x,p.y,p.z,p.b?0:g,p.q);
    const s=p.b?g*Math.min(1,p.age*5):0,e=Math.min(p.age*.12,.1);put(iO,i,p.x,p.y,p.z,s,p.q);
    put(iW,i*2,p.x+.04,p.y+e,p.z+e,s,p.q);put(iW,i*2+1,p.x-.05,p.y-e,p.z+e*.6,s,p.q);
    put(iF,i,p.x,p.y,p.z,p.b&&p.age<.45?(.45-p.age)*.42:0);
    put(iV,i,p.x+.03,p.y+Math.min(p.age,3)*.05,p.z,p.b&&p.age<3&&s>MS*.6?.17*Math.sin(Math.min(1,p.age/3)*3.1416):0)}
  for(let i=0;i<NS;i++){const p=rads[i];p.l-=dt*1.6;if(p.l<=0){const r=Math.sqrt(rnd())*.95,a=rnd()*6.283;p.x=rnd()*6-3;p.y=r*Math.sin(a);p.z=r*Math.cos(a);p.l=rnd()<Hat(p.x,r)/.02?1:0}
    p.x+=dt*.5;p.y+=(rnd()-.5)*dt*3;p.z+=(rnd()-.5)*dt*3;put(iH,i,p.x,p.y,p.z,p.l>0?.04*Math.sin(p.l*3.14):0)}
  for(const m of[iC,iO,iW,iF,iH,iV])m.instanceMatrix.needsUpdate=true}

/* ---------- you ---------- */
const you=new THREE.Group(),face=new THREE.Group();tube.add(you);you.add(face);you.visible=false;
const ball=(r,c,x,y,z,g=face,s=28)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,s,s*.75|0),new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.42}));m.position.set(x,y,z);g.add(m);return m};
const bodyC=ball(1,'#6d7284',0,0,0),Hs=[ball(.5,HH,-1.02,-.5,.16),ball(.5,HH,1.02,-.5,.16),ball(.5,HH,.0,-1.02,-.42),ball(.5,HH,.62,.72,-.72)];
const eyes=[-1,1].map(s=>{const e=ball(.235,'#ffffff',s*.36,.16,.86);ball(.115,'#17131a',0,0,.16,e);ball(.036,'#ffffff',.045,.05,.262,e,10);return e});
const cheeks=[-1,1].map(s=>{const c=ball(.17,'#ff6f61',s*.62,-.16,.72);c.scale.z=.35;c.lookAt(s*3,-.8,3.4);c.material.transparent=true;return c});
const mouthM=new THREE.MeshBasicMaterial({color:0x1a0f14}),smile=new THREE.Mesh(new THREE.TorusGeometry(.22,.036,10,24,Math.PI*.9),mouthM),gasp=ball(.13,'#1a0f14',0,-.33,.93);
smile.position.set(0,-.14,.985);smile.rotation.z=Math.PI*1.05;smile.rotation.x=.12;face.add(smile);
{ // felt sauna hat
  const f=new THREE.MeshStandardMaterial({color:new THREE.Color('#b9c26a').convertSRGBToLinear(),roughness:1,side:2,envMapIntensity:.3}),g=new THREE.Group(),
  prof=[[1.12,-.1],[1.06,.02],[.84,.08],[.78,.3],[.66,.66],[.42,.98],[.16,1.14],[0,1.17]].map(q=>new THREE.Vector2(...q));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof,40),f));const b=new THREE.Mesh(new THREE.TorusGeometry(.82,.06,8,40),new THREE.MeshStandardMaterial({color:0x7a2412,roughness:.9}));b.rotation.x=Math.PI/2;b.position.y=.13;g.add(b);
  g.position.set(-.05,.6,-.06);g.rotation.set(-.16,0,.13);face.add(g);face.hat=g}
const drops=[...Array(7)].map((_,i)=>{const d=ball(.075,'#a9dcff',0,0,0,face,10);d.scale.y=1.5;d.o=i/7;return d});
const after=new THREE.Group();you.add(after);
const mate=(geo,x,y,s)=>{const g=new THREE.Group(),m=new THREE.Mesh(geo,molM());g.add(m);g.position.set(x,y,0);g.scale.setScalar(s);g.s=s;after.add(g);
  for(const e of[-1,1]){const l=new THREE.Mesh(new THREE.TorusGeometry(.09,.022,8,14,Math.PI),mouthM);l.position.set(e*.17,.06,.49);g.add(l)}
  const c=new THREE.Mesh(new THREE.TorusGeometry(.12,.024,8,16,Math.PI),mouthM);c.position.set(0,-.08,.5);c.rotation.z=Math.PI;g.add(c);return g};
const hi=(a)=>merge(a);mate(hi([[.5,0,0,0,'#6d7284',24],[.46,.78,0,0,OO,24],[.46,-.78,0,0,OO,24]]),0,.95,1.05);
const w2=()=>hi([[.5,0,0,0,'#ee6a5c',24],[.3,.46,.4,0,HH,20],[.3,-.46,.4,0,HH,20]]);mate(w2(),-1.15,-.65,.95);mate(w2(),1.15,-.65,.95);
/* oxygen, the Saunameister */
const boss=new THREE.Group(),bb=new THREE.Group();tube.add(boss);boss.add(bb);boss.visible=false;
ball(.86,OO,0,0,0,bb);ball(.86,OO,1.12,-.16,-.42,bb);
for(const e of[-1,1]){const b=ball(.2,'#ffffff',e*.3,.2,.75,bb);ball(.1,'#17131a',0,0,.135,b);const w=ball(.13,'#2b1a16',e*.13,-.15,.84,bb,14);w.scale.set(1.45,.62,.5);w.rotation.z=-e*.35}
{const m=new THREE.Mesh(new THREE.TorusGeometry(.13,.03,8,18,Math.PI),mouthM);m.position.set(0,-.27,.82);m.rotation.z=Math.PI;bb.add(m);
 const h=new THREE.Mesh(new THREE.TorusGeometry(.8,.075,10,40),new THREE.MeshStandardMaterial({color:0xf4f1ea,roughness:.95}));h.position.y=.42;h.rotation.x=Math.PI/2-.12;h.scale.set(.93,.93,1.5);bb.add(h)}
const towel=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.15,16,8),new THREE.MeshStandardMaterial({color:0xfaf6ee,roughness:1,side:2,envMapIntensity:.35})),tw=new THREE.Group(),tP=towel.geometry.attributes.position,t0=tP.array.slice();
towel.position.x=-.95;tw.add(towel);tw.position.set(-.35,.95,.5);bb.add(tw);
function meister(dt,y,wave){boss.visible=!(y.b&&y.how!=='out');y.wv=(y.wv||0)+(wave-(y.wv||0))*Math.min(1,dt*4);y.wp=(y.wp||0)+dt*(2.2+7*y.wv);
  const P=y.wp,k=y.wv,tx=y.x+(portrait()?.56:.82),ty=Math.max(-.35,Math.min(.4,y.y*.5+.12)),e=y.t<.1?1:Math.min(1,dt*3);
  boss.position.x+=(tx-boss.position.x)*(y.t<.1?1:Math.min(1,dt*6));boss.position.y+=(ty+.03*Math.sin(P*.5)-boss.position.y)*e;boss.position.z+=(Math.min(.3,y.z*.5)-boss.position.z)*e;
  boss.scale.setScalar(.15);bb.rotation.set(0,-.35,.07*Math.sin(P*.5));tw.rotation.z=-.25+(.12+.62*k)*Math.sin(P);
  for(let i=0;i<tP.count;i++){const x=t0[i*3],u=.85-x;tP.setZ(i,(.05+.17*k)*u*Math.sin(u*3.2-P*1.5)+.04*Math.sin(t0[i*3+1]*5));tP.setY(i,t0[i*3+1]+(.03+.1*k)*u*Math.sin(u*2.2-P*1.5+1))}tP.needsUpdate=true;towel.geometry.computeVertexNormals()}
const boom=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),glow(0xffb54d));boom.renderOrder=7;you.add(boom);

/* ---------- ride ---------- */
let ride=null;const line=$('#line'),nums=$('#nums'),go=$('#go'),YS=.2;
const talk=(t,hold=2.6)=>{if(ride.lock>ride.t)return;if(line.textContent!==t)line.textContent=t;ride.lock=ride.t+hold};
function start(){
  ride={t:0,x:-3.25,y:.12,z:.12,vy:0,vz:0,th:.5+rnd()*.42,hits:0,ms:0,b:0,lock:0,said:{},real:0};line.textContent='';
  stage.classList.add('riding');go.textContent='Leave the sauna';you.visible=true;face.visible=true;after.visible=false;boom.scale.setScalar(0);
  talk(`The door closes. It is ${sel.t-273} °C in here.`,3)}
function stop(){ride=null;boss.visible=false;for(let i=0;i<NV;i++)put(iV,M+i,0,0,0,0);stage.classList.remove('riding');go.textContent='Be a methane molecule';you.visible=false}
go.onclick=()=>{if(ride&&ride.over)start();else if(ride)stop();else{start();stage.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}};
function riding(dt){const y=ride,s=y.said;y.t+=dt;
  if(!y.b){
    const hit=wander(y,dt,.76,2.5),r=Math.min(.97,Math.hypot(y.y,y.z)/.8),near=Math.max(Hat(Math.min(2.9,y.x+.4),r),Hat(y.x,r)),v=.3*(.4+.6*(1-r*r))*(near>2e-3?(y.X>.12?.3:.42):y.X>.12?.55:1),px=y.x;y.x+=v*dt;
    const e=at(y.x,r,0),h=Hat(y.x,r),X=y.x>-3?at(y.x,Math.min(r,.5),2):0,T=sel.t+e*1100,mm=Math.max(0,(y.x+3)/6*S.L[sel.d]);y.X=X;y.near=near;
    if(y.x>-3)y.real+=(y.x-px)/6*S.L[sel.d]/(9*Math.max(.06,1-r*r)*T/sel.t); // ms, since mm / (m/s)
    if(hit&&y.t-(y.lh||-1)>.7){y.lh=y.t;y.hits++;if(!s.wall&&y.x>-2.8){s.wall=1;talk(sel.p?'You touched the platinum. That is the hot bench.':'You bumped into the wall. This one ignores you.')}}
    if(near>2e-3&&!s.h&&y.x>-2.9){s.h=1;y.lock=0;talk('Aufguss! The Saunameister waves the hydrogen radicals at you.',2.4)}
    else if(X>.2&&!s.m&&(near>2e-3||sel.p&&y.x>-2.3)){s.m=1;s.mt=y.t;if(near>2e-3)y.lock=Math.min(y.lock,y.t+.9);s.ml=1}
    if(s.ml&&y.lock<=y.t){s.ml=0;talk(near>2e-3?'Your colleagues have turned into steam. What an infusion!':'Your colleagues burn on the platinum and come back as steam. Lovely.',3)}
    if(!s.q&&!s.h&&y.t>3.1){s.q=1;talk('The oxygen with the towel is the Saunameister.')}
    else if(!s.q2&&!s.h&&y.t>7.5){s.q2=1;talk(sel.p?'The wall keeps staring at you.':'Still quiet. The radicals are only just being born.')}
    nums.textContent=`${Math.round(T-273)} °C   ${mm<.1?Math.round(mm*1000)+' µm':mm.toFixed(2)+' mm'} into the tube   ${(y.real*1000).toFixed(0)} µs in the sauna   ${X>.03?`about ${Math.max(1,Math.round(19*X))} % steam`:'no steam yet'}`;
    y.heat=Math.min(1,.25+y.t*.05+e*.9);
    const bench=hit&&sel.p&&near<2e-3&&y.x>-1.6&&y.t-(s.mt||99)>2.6&&rnd()<.5;
    if(X>y.th||bench||y.x>2.75){y.b=1;y.bt=y.t;y.lock=0;y.how=y.x>2.75&&X<=y.th&&!bench?'out':near>2e-3?'fire':'wall';
      talk(y.how==='out'?X>.25?'You walked out in one piece, nicely steamed.':'You walked out in one piece. Too calm in here for an infusion.':y.how==='fire'?'And that was you. One CO₂ and two waters, very relaxed.':sel.p?'You sat on the hot bench too long. One CO₂, two waters, no flame.':'You burned quietly. One CO₂ and two waters.',99);
      nums.textContent+=`   ${y.hits} wall hit${y.hits===1?'':'s'}`}
  }else{const a=y.t-y.bt;y.x=Math.min(2.8,y.x+dt*.1);y.y*=1-dt;y.z*=1-dt;
    if(y.how!=='out'){face.visible=a<.12;after.visible=a>.1;after.scale.setScalar(Math.min(1.15,a*2.6)*(1+.12*Math.sin(Math.min(a,2)*6)*Math.exp(-a*2)));after.children.forEach((g,i)=>{g.rotation.z=Math.sin(y.t*1.3+i*2)*.12;g.position.y+=Math.sin(y.t*1.7+i)*.0012});boom.scale.setScalar(a<.7?1+a*5:0);boom.material.uniforms.o.value=Math.max(0,1-a*1.4)}
    if(a>3.2&&y.how!=='out'&&!s.end){s.end=1;y.lock=0;talk('Your two waters are now the infusion for everybody else.',99)}
    if(a>1.6&&!y.over){y.over=1;go.textContent='Once more'}}
  meister(dt,y,y.b?.35:y.near>2e-3||y.X>.15?1:.12);
  const stm=y.b?(y.how==='out'?y.X:.9):Math.min(1,(y.X||0)*1.3);for(let i=0;i<NV;i++){const u=(y.t*.33+i/NV)%1,a=i*2.4;put(iV,M+i,y.x+Math.sin(a)*(.16+.12*u),y.y-.16+u*.5,y.z+Math.cos(a)*.16,stm>.1?(.05+.1*u)*Math.sin(u*3.1416)*stm*1.25:0)}
  you.position.set(y.x,y.y,y.z);you.scale.setScalar(YS);
  const q=y.heat||.3,joy=(y.X||0)>.15,sc=!joy&&!!(Hat(y.x,.3)>1e-3||q>.75);smile.visible=!sc;gasp.visible=sc;gasp.scale.setScalar(1+.25*Math.sin(y.t*18));
  bodyC.material.color.setRGB(.15+.5*q,.17-.03*q,.23-.14*q);cheeks.forEach(c=>c.material.opacity=q);
  eyes.forEach(e=>e.scale.set(1,joy?.14:(y.t%3.1<.12)?.12:sc?1.22:1,1));face.hat.position.y=.6+(sc?.1*Math.abs(Math.sin(y.t*12)):0);
  face.rotation.z=Math.sin(y.t*1.6)*.1;drops.forEach((d,i)=>{const u=(y.t*.55+d.o)%1,a=(i-3)*.36;d.position.set(Math.sin(a)*(1.02+u*.1),.55-u*1.3,Math.cos(a)*1.02);d.scale.setScalar(q>.35?Math.sin(u*3.14):0)})}

/* ---------- view ---------- */
let W=1,Hh=1,yaw=-.42,pitch=.3,zoom=1,touched=0,drag=null;const C={yaw,pitch,x:0,y:0,z:0,d:12,o:0};
const portrait=()=>W/Hh<.8;
function size(){W=stage.clientWidth;Hh=stage.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,phone?1.6:1.75));R.setSize(W,Hh,false);cam.aspect=W/Hh;C.dock=$('.dock').offsetHeight;C.top=$('.top').offsetHeight||C.top||150}
size();if(portrait())yaw=C.yaw=-.98;new ResizeObserver(size).observe(stage);
function view(dt,snap){
  const e=snap?1:1-Math.exp(-dt*4),tn=Math.tan(16*D2),free=Math.max(.3,(Hh-C.dock-C.top)/Hh);
  if(!ride&&!drag&&!calm&&!touched)yaw+=dt*.05*Math.cos(performance.now()/9000);
  const cy=Math.abs(Math.cos(yaw)),sy=Math.abs(Math.sin(yaw)),hw=3*cy+1.15*sy,hh=1.25+.9*Math.abs(Math.sin(pitch))*sy;
  const fit=Math.max(hw/(tn*cam.aspect*.93),hh/(tn*free*.95))+3*sy*.75;
  const g=ride?{yaw:.12+Math.sin(ride.t*.25)*.12,pitch:.26,x:ride.x+(ride.b&&ride.how!=='out'?0:portrait()?.24:.3),y:ride.y*.6,z:ride.z*.6,d:portrait()?4.8:3.1}:{yaw,pitch,x:0,y:0,z:0,d:fit};
  for(const k in g)C[k]+=(g[k]-C[k])*(k==='x'&&ride?(snap?1:1-Math.exp(-dt*7)):e);
  tube.rotation.set(C.pitch,C.yaw,0,'XYZ');tube.updateMatrixWorld();
  const t=new THREE.Vector3(C.x,C.y,C.z).applyMatrix4(tube.matrixWorld);cam.position.set(t.x,t.y,t.z+C.d);cam.lookAt(t);
  const off=((Hh-C.dock)+C.top)/2-Hh/2;cam.setViewOffset(W,Hh,0,-off,W,Hh);cam.updateMatrixWorld();
  U.cam.value.copy(cam.position).applyMatrix4(tube.matrixWorld.clone().invert());
  if(ride)face.quaternion.setFromRotationMatrix(tube.matrixWorld).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,.28,Math.sin(ride.t*1.6)*.1))),after.quaternion.setFromRotationMatrix(tube.matrixWorld).invert()}
cv.tabIndex=0;
cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};touched=1;cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.007;if(e.pointerType==='mouse')pitch=Math.max(-1.2,Math.min(1.35,pitch+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY}};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.onkeydown=e=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(d){yaw+=d[0];pitch=Math.max(-1.2,Math.min(1.35,pitch+d[1]));touched=1;e.preventDefault()}};

/* ---------- controls ---------- */
const lab=d=>d<1?d*1000+' µm':d+' mm';
$('#sizes').innerHTML=S.d.map((d,i)=>`<button data-d="${i}"><i style="width:${[20,11,7,4][i]}px;height:${[20,11,7,4][i]}px"></i>${lab(d)}</button>`).join('');
function show(){const n=idx(sel.d,sel.t,sel.p),[zi,Tm,Hm,Xe]=S.info[n],dT=Tm-sel.t;
  document.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===sel.d));
  document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===sel.p));
  $('#dv').textContent=`showing the first ${lab(S.L[sel.d])}`;$('#tv').textContent=`${sel.t-273} °C (${sel.t} K)`;$('#temp').setAttribute('aria-valuetext',`${sel.t-273} degrees Celsius`);
  $('#who').innerHTML=dT>300?'<b>The gas is on fire.</b>':dT>40?'<b>The flame is half choked by the wall.</b>':Xe>.5?'<b>No flame. The platinum burns it quietly.</b>':'<b>Nothing much happens in here.</b>';
  $('#dist').textContent=zi>0?`Half the methane is gone after ${zi<.1?Math.round(zi*1000)+' µm':zi.toFixed(2)+' mm'}`:'Most of the methane walks out again';
  $('#hot').textContent=dT>3?`Hottest gas: ${dT} degrees above the wall`:'The gas stays as hot as the wall';
  if(n!==cur){fill(tA,cur);fill(tB,n);U.m.value=0;cur=n;settle();if(ride&&!ride.b)start()}
  U.base.value=(sel.t-1200)/800}
$('#sizes').onclick=e=>{const b=e.target.closest('button');if(b){sel.d=+b.dataset.d;show()}};
$('#walls').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);U.rad.to=on?1:0}else{sel.p=+b.dataset.w;show()}};
$('#temp').oninput=e=>{sel.t=+e.target.value;show()};
U.rad.to=0;show();size();wait.remove();

const metal=new THREE.Color(0x8e929e),clay=new THREE.Color(0x4a3029);let mt=1;
function step(dt,snap,quiet){U.tm.value+=dt;U.m.value=snap?1:Math.min(1,U.m.value+dt*2.2);U.rad.value+=(U.rad.to-U.rad.value)*(snap?1:Math.min(1,dt*5));
  mt+=(sel.p-mt)*(snap?1:Math.min(1,dt*5));wallM.color.copy(clay).lerp(metal,mt);wallM.metalness=mt;wallM.roughness=.85-.53*mt;wallM.emissiveIntensity=.004+.03*(sel.t-1400)/600;
  if(ride)riding(dt);molecules(calm&&!ride?0:dt);view(dt,snap);if(!quiet)R.render(scene,cam)}
let last=0,on=true;new IntersectionObserver(e=>on=e[0].isIntersecting).observe(stage);
const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(on&&!document.hidden)step(dt)};
if(test)window.sauna={step,sel,show,start,stop,get ride(){return ride},U};else requestAnimationFrame(loop);
})();
