'use strict';
/* The mini-plant in 3D, sizes in metres. Column 10 cm wide, through three floors, from Michael's memory.
   Plant3D(canvas) -> {set(stageColour, y, hour, running), view(name), jackets(open), zoom(f)} or null without WebGL. */
window.Plant3D=function(cv){
const T=THREE,test=location.hash==='#test',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:test})}catch(e){return null}
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.02,60);sc.background=new T.Color(0x0b252b);
let sd=5;const rnd=(a=1,b)=>{sd=(sd*16807)%2147483647;const r=sd/2147483647;return b===undefined?a*r:a+(b-a)*r};
{const e=new T.Scene(),p=(w,h,x,y,z,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 e.background=new T.Color(.07,.08,.085);p(8,1.2,0,6,3,[6,6.2,6]);p(2,7,-7,1,2,[1.6,2,2.2]);p(1.2,7,6,1,4,[2.6,2.3,1.9]);p(12,3,0,-6,2,[.32,.31,.28]);p(3,6,3.5,1,7,[.9,.92,.95]);p(1,6,-2.4,1,8,[1.5,1.5,1.45]);
 sc.environment=new T.PMREMGenerator(R).fromScene(e,.02).texture}

/* ---------- materials ---------- */
const tex=(w,h,f,rx=1,ry=1,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const tiles=(base,gr,j,n)=>(g,w)=>{g.fillStyle=gr;g.fillRect(0,0,w,w);const s=w/n;for(let i=0;i<n;i++)for(let k=0;k<n;k++){const l=base[2]+rnd(-j,j);g.fillStyle=`hsl(${base[0]+rnd(-3,3)},${base[1]}%,${l}%)`;g.fillRect(i*s+1.5,k*s+1.5,s-3,s-3);if(rnd()<.05){g.strokeStyle='#0003';g.beginPath();g.moveTo(i*s+rnd(s),k*s);g.lineTo(i*s+rnd(s),k*s+s);g.stroke()}}};
const std=(c,m,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o});
const foilB=tex(512,512,(g,w)=>{g.fillStyle='#808080';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){const x=rnd(w),y=rnd(w),r=rnd(10,70);g.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:255},128,.09)`;const v=Math.round(rnd(255));g.fillStyle=`rgba(${v},${v},${v},.13)`;g.beginPath();for(let k=0;k<3;k++){const a=rnd(6.3);g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}g.fill()}for(let i=0;i<60;i++){g.strokeStyle=`rgba(${rnd()<.5?'255,255,255':'0,0,0'},.25)`;g.lineWidth=rnd(.5,2);g.beginPath();let x=rnd(w),y=rnd(w);g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+=rnd(-50,50),y+=rnd(-50,50));g.stroke()}},2,1,false);
const M={
 foil:std(0xd9dde0,.92,.34,{bumpMap:foilB,bumpScale:.006,side:2}),steel:std(0xc4cace,.95,.26),dull:std(0x9aa2a6,.8,.45),dark:std(0x23292c,.4,.55),black:std(0x111416,.1,.6),tape:std(0xb9bfc3,.7,.5),wool:std(0xd8c98f,0,1),
 blue:std(0x1f4f86,.35,.42),red:std(0xc7243a,.05,.5),yellow:std(0xf0b429,.1,.5),white:std(0xeceeea,0,.55),skin:std(0xe0ab86,0,.7),jean:std(0x27424d,0,.85),jacket:std(0x31708a,0,.8),scarf:std(0xffb84d,0,.85),wood:std(0x8a5c31,0,.7),
 hood:std(0x5d6b6d,.1,.55),alu:std(0xb4bbbf,.85,.4),pvc:std(0xd8dcda,0,.5),
 glass:new T.MeshPhysicalMaterial({color:0xdff3f1,metalness:0,roughness:.04,transparent:true,opacity:.09,side:2,depthWrite:false,clearcoat:1,envMapIntensity:1.6}),
 pane:new T.MeshPhysicalMaterial({color:0xcfe6e2,metalness:0,roughness:.05,transparent:true,opacity:.1,side:2,depthWrite:false}),
 lamp:new T.MeshBasicMaterial({color:0xfdfff6})};
const add=(p,g,m,x=0,y=0,z=0,o={})=>{const h=new T.Mesh(g,m);h.position.set(x,y,z);if(o.r)h.rotation.set(...o.r);h.castShadow=o.s!==0&&m!==M.glass&&m!==M.pane;h.receiveShadow=o.c!==0;p.add(h);return h};
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),C=(r,h,n=32,r2=r,o=false,a=0,b=Math.PI*2)=>new T.CylinderGeometry(r2,r,h,n,1,o,a,b);
const pipe=(pts,r,m,p=sc,n=40)=>add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)),false,'catmullrom',.12),n,r,8),m);
const loc=s=>(window.T3&&T3[s])||s;const label=(ls,w,h,bg='#f4f3ec',fg='#111')=>{const lines=ls.map(loc);return new T.MeshStandardMaterial({map:tex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(12,12,W-24,H-24);g.fillStyle=fg;g.textAlign='center';lines.forEach((l,i)=>{let s=H/(lines.length+1.1);g.font=`700 ${s}px "DM Sans",sans-serif`;while(g.measureText(l).width>W-60)g.font=`700 ${s*=.94}px "DM Sans",sans-serif`;g.fillText(l,W/2,H*(i+1)/(lines.length+.55)+s*.05)})}),roughness:.6})};

/* ---------- three floors, cut open like a doll's house ---------- */
const F2=2.95,F3=5.9,SL=.24,LV=[0,F2,F3];
const fl=tex(1024,1024,tiles([42,14,70],'#6b665a',5,12),1,1),wl=tex(1024,1024,tiles([48,22,82],'#9c9684',2.5,10),1,1);
const fm=(w,d)=>{const t=fl.clone();t.needsUpdate=true;t.repeat.set(w/1.8,d/1.8);return std(0xffffff,0,.32,{map:t})},wm=(w,h)=>{const t=wl.clone();t.needsUpdate=true;t.repeat.set(w/1.5,h/1.5);return std(0xffffff,0,.28,{map:t})};
const X0=-2.5,X1=4.1,Z0=-1.25,Z1=1.45,mx=(X0+X1)/2,W=X1-X0,D=Z1-Z0,mz=(Z0+Z1)/2;
add(sc,B(W,.12,D),fm(W,D),mx,-.06,mz);for(const y of LV){const h=y===F3?2.75:F2-SL;add(sc,B(W,h,.08),wm(W,h),mx,y+h/2,Z0-.04);add(sc,B(.08,h,D),wm(D,h),X0-.04,y+h/2,mz)}
{const hx=.46,m=[std(0xb9b5a8,0,.9),std(0xb9b5a8,0,.9),fm(1,1),std(0xcfcdc2,0,.9),std(0xb9b5a8,0,.9),std(0xb9b5a8,0,.9)],sl=(x0,x1,z0,z1,t)=>{const q=m.slice();q[2]=fm(x1-x0,z1-z0);add(sc,B(x1-x0,SL,z1-z0),q,(x0+x1)/2,t-SL/2,(z0+z1)/2)};
 for(const t of[F2,F3]){sl(X0,-hx,Z0,Z1,t);sl(hx,2.33,Z0,Z1,t);sl(-hx,hx,Z0,-.42,t)}sl(2.33,X1,Z0,-.45,F2);sl(2.33,3.22,Z0,Z1,F3);sl(3.22,X1,Z0,-.75,F3);sl(3.22,X1,1.1,Z1,F3);
 for(const s of[-1,1])for(const t of[F2,F3])add(sc,B(.03,.05,1.8),M.yellow,s*hx,t+.02,.5)}
/* fluorescent lights */
for(const [y,z] of[[F2-SL-.05,.55],[F3-SL-.05,.55],[F3+2.6,.1]])for(const x of[-1.35,1.45]){add(sc,B(1.15,.05,.16),M.white,x,y,z,{s:0});add(sc,C(.018,1.1,10),M.lamp,x,y-.04,z,{r:[0,0,Math.PI/2],s:0})}
/* walk-in hood on both floors: frame, panels, sliding sashes */
const hood=(y,h)=>{const g=new T.Group();sc.add(g);const w=2.3,d=1.12,z=-1.2+d/2;for(const x of[-w/2,w/2])for(const q of[-1.17,-1.2+d])add(g,B(.05,h,.05),M.alu,x,y+h/2,q);
 add(g,B(w+.05,.26,d+.03),M.white,0,y+h-.13,z);add(g,B(w,.05,.05),M.alu,0,y+.03,-1.2+d);add(g,B(w,h-.26,.02),M.hood,0,y+(h-.26)/2,-1.17);for(const x of[-.58,0,.58])add(g,B(.008,h-.3,.006),M.dark,x,y+(h-.26)/2,-1.157);
 for(const s of[-1,1])add(g,B(.012,h-.3,d-.06),M.pane,s*w/2,y+(h-.3)/2,z);
 for(const [x,o] of[[-.86,0],[.86,.03]]){add(g,B(.54,h-.34,.01),M.pane,x,y+(h-.26)/2,-1.2+d+.03+o);for(const e of[-.27,.27])add(g,B(.03,h-.32,.025),M.alu,x+e,y+(h-.26)/2,-1.2+d+.03+o);add(g,B(.02,.22,.03),M.dark,x-.2*Math.sign(x),y+1.05,-1.2+d+.06+o)}
 add(g,B(1.7,.03,.12),M.lamp,0,y+h-.275,z,{s:0});const l=new T.PointLight(0xf4fff8,.5,3.4,1.6);l.position.set(0,y+h-.4,z+.1);g.add(l)};
hood(0,F2-SL-.02);hood(F2,F2-SL-.02);hood(F3,2.45);
add(sc,B(.5,.12,.005),label(['Abzug 7','Frontschieber geschlossen halten'],.5,.12,'#ffd54a'),-.8,F2-SL-.33,-.03);

/* ---------- the column ---------- */
const CX=0,CZ=-.62,RC=.05,RI=.098,RS=.04,XS=.068,RB=.085,col=new T.Group();col.position.set(CX,0,CZ);sc.add(col);
const Y={reb:[.5,.78],str:[.92,2.14],dwc:[2.44,5.33],rec:[5.63,6.95],con:[7.07,7.47]};
const stage=[],pk=tex(256,256,(g,w)=>{g.fillStyle='#777';g.fillRect(0,0,w,w);g.lineWidth=9;for(let i=-w;i<w*2;i+=32){g.strokeStyle='#eee';g.beginPath();g.moveTo(i,0);g.lineTo(i+w,w);g.stroke();g.strokeStyle='#222';g.beginPath();g.moveTo(i+16,0);g.lineTo(i+16+w,w);g.stroke()}},3,1,false);
const DET=[4.2979,4.5328];
function seg(i,y0,y1,side){const h=y1-y0,m=std(0x888888,.25,.42,{bumpMap:pk,bumpScale:.004,emissiveIntensity:.32});let g;
 if(!side)g=C(RC,h,40);else g=C(RS,h,32);const q=add(col,g,m,side*XS,(y0+y1)/2,0,{s:0});stage[i]={m,mesh:q,y:(y0+y1)/2,side};return q}
{let h=(Y.rec[1]-Y.rec[0])/15;for(let i=0;i<15;i++)seg(i,Y.rec[1]-(i+1)*h,Y.rec[1]-i*h,0);
 h=(Y.dwc[1]-Y.dwc[0])/14;for(let i=0;i<14;i++)seg(15+i,Y.dwc[1]-(i+1)*h,Y.dwc[1]-i*h,-1);h=(Y.dwc[1]-Y.dwc[0])/29;for(let i=0;i<29;i++)seg(29+i,Y.dwc[1]-(i+1)*h,Y.dwc[1]-i*h,1);
 h=(Y.str[1]-Y.str[0])/15;for(let i=0;i<15;i++)seg(58+i,Y.str[1]-(i+1)*h,Y.str[1]-i*h,0)}
/* a window into the reaction zone: real Katapak-type layers instead of plain cylinders */
const det=new T.Group();col.add(det);const detM={wet:std(0xffb84d,.1,.25,{transparent:true,opacity:.2,depthWrite:false,emissiveIntensity:.12}),sheet:std(0xb9c0c4,.9,.35,{side:2}),mesh:null,bead:std(0xb5712e,0,.55)};
{const y0=DET[0],y1=DET[1],H=y1-y0,ym=(y0+y1)/2;
 detM.mesh=std(0xd4dadd,.85,.4,{transparent:true,alphaTest:.4,side:2,alphaMap:tex(128,128,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<=w;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,w);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}},6,26,false)});
 const dl=new T.Group(),dr=new T.Group(),RD=.0388,lay=[[-.0295,'b'],[-.02,'s'],[-.0105,'b'],[-.001,'s'],[.0085,'b'],[.018,'s'],[.0275,'b']],bt=.0062,V=[];
 dl.position.x=-XS;dr.position.x=XS;det.add(dl,dr);const corr=(q,x,sg,a=.0032)=>{const g=new T.PlaneGeometry(1,H,46,110),p=g.attributes.position,zw=Math.sqrt(Math.max(0,RD*RD-x*x));for(let i=0;i<p.count;i++){const z=p.getX(i)*2*zw*.985,y=p.getY(i),f=((y+sg*z)/.0125%1+1)%1;p.setXYZ(i,x+a*(Math.abs(f-.5)*4-1),y,z)}g.computeVertexNormals();add(q,g,detM.sheet,0,ym,0,{s:0})};
 lay.forEach(([x,t],n)=>{const zw=Math.sqrt(RD*RD-x*x)*.97;if(t==='s')corr(dl,x,n%2?1:-1);else{add(dl,B(bt+.0012,H*.985,2*zw),detM.mesh,x,ym,0,{s:0});const s=.0026;for(let y=y0+.004;y<y1-.004;y+=s)for(let a=0;a<3;a++){V.push([x-bt/2+s/2+a*s*.82+rnd(-.0002,.0002),y,zw-s*.6+rnd(-.0004,.0002)]);}for(const sx of[-1])for(let y=y0+.004;y<y1-.004;y+=s)for(let z=zw-s*1.6;z>-zw*.1;z-=s)V.push([x+sx*(bt/2-s/2),y+rnd(-.0004,.0004),z])}});
 const I=new T.InstancedMesh(new T.OctahedronGeometry(.0014,1),detM.bead,V.length),mt=new T.Matrix4();V.forEach((v,i)=>{mt.setPosition(...v);I.setMatrixAt(i,mt);I.setColorAt(i,new T.Color().setHSL(.075+rnd(-.012,.012),.62,.42+rnd(-.09,.09)))});dl.add(I);
 [-.032,-.0235,-.015,-.0065,.002,.0105,.019,.0275,.034].forEach((x,i)=>corr(dr,x,i%2?1:-1));
 detM.film=[-1,1].map(s=>{const m=detM.wet.clone();add(det,C(.0394,H,32,.0394,true),m,s*XS,ym,0,{s:0});return m});}
stage.forEach(s=>{if(s.side&&s.y>DET[0]-.0&&s.y<DET[1]+.0){s.det=1}});
/* glass shell, flanges with bolts */
for(const k of['str','rec'])add(col,C(.0535,Y[k][1]-Y[k][0]+.02,48,.0535,true),M.glass,0,(Y[k][0]+Y[k][1])/2,0);for(const x of[-XS,XS])add(col,C(.043,Y.dwc[1]-Y.dwc[0]+.02,40,.043,true),M.glass,x,(Y.dwc[0]+Y.dwc[1])/2,0);
const bolt=C(.004,.05,6),flange=(x,y,f)=>{for(const e of[-.009,.009]){add(col,C(f,.012,40),M.steel,x,y+e,0);if(e>0)for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;add(col,bolt,M.dull,x+f*.86*Math.cos(a),y,f*.86*Math.sin(a))}}};
for(const y of[.86,2.17,5.6,7.01])flange(0,y,.084);for(const x of[-XS,XS])for(const y of[2.41,3.885,5.36])flange(x,y,.062);
/* the glass forks that make two columns behave like one with a wall */
const fork=std(0xe9f3f2,0,.08,{transparent:true,opacity:.5,envMapIntensity:1.6});for(const x of[-1,1]){pipe([[0,2.2,0],[x*.012,2.25,0],[x*(XS-.008),2.33,0],[x*XS,2.395,0]],.024,fork,col,24);pipe([[0,5.57,0],[x*.012,5.52,0],[x*(XS-.008),5.44,0],[x*XS,5.375,0]],.024,fork,col,24)}
/* boiler: glass flask in a silver heating mantle */
add(col,new T.SphereGeometry(.135,40,24),M.glass,0,.64,0);const sump=std(0xb278f0,0,.15,{transparent:true,opacity:.8,emissiveIntensity:.25});add(col,new T.SphereGeometry(.128,40,24,0,6.3,1.35,1.8),sump,0,.64,0,{s:0});add(col,C(.05,.09,32,.05,true),M.glass,0,.81,0);
add(col,new T.SphereGeometry(.165,40,20,0,6.3,1.62,1.2),M.foil,0,.64,0);add(col,C(.12,.06,32),M.dull,0,.48,0);add(col,B(.42,.03,.42),M.alu,0,.43,0);for(const x of[-.18,.18])for(const z of[-.18,.18])add(col,B(.03,.42,.03),M.alu,x,.21,z);
/* condenser: glass jacket, cooling coil, hoses */
add(col,C(.06,.4,40,.06,true),M.glass,0,7.27,0);{const p=[];for(let i=0;i<=150;i++){const a=i*.55;p.push(new T.Vector3(.036*Math.cos(a),7.11+i*.0021,.036*Math.sin(a)))}add(col,new T.TubeGeometry(new T.CatmullRomCurve3(p),420,.005,6),M.steel)}
add(col,C(.05,.03,32),M.steel,0,7.485,0);
/* insulation: silver jackets, straps, seams */
const jk=[];const jacket=(y0,y1,r=RI)=>{const h=y1-y0,g=new T.Group(),mk=(a,b)=>add(g,C(r,h,b>4?48:28,r*.985,true,a,b),M.foil,0,0,0);mk(Math.PI/2,Math.PI);const f=new T.Group();g.add(f);add(f,C(r,h,28,r*.985,true,-Math.PI/2,Math.PI),M.foil);
 for(const s of[-1,1]){const n=Math.max(2,Math.round(h/.33));for(let i=0;i<n;i++){const y=-h/2+h*(i+.5)/n;add(s<0?g:f,C(r+.002,.022,28,r+.002,true,s<0?Math.PI/2:-Math.PI/2,Math.PI),M.tape,0,y,0)}}
 const ring=new T.RingGeometry(.058,r*.99,28,1,0,Math.PI);for(const e of[-1,1])add(g,ring,M.wool,0,e*h/2*.995,0,{r:[Math.PI/2*e,0,e>0?0:Math.PI]}).material=M.woolD||(M.woolD=std(0xd8c98f,0,1,{side:2}));
 g.position.y=(y0+y1)/2;col.add(g);jk.push(f)};
jacket(.9,2.135);jacket(5.64,6.98);
/* one shared jacket around the two middle columns */
const arc=(r,front)=>{const p=[],z=front?1:-1;for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;p.push([XS+r*Math.cos(a),z*r*Math.sin(a)])}for(let i=1;i<6;i++)p.push([XS-2*XS*i/6,z*r]);for(let i=16;i>=0;i--){const a=i/16*Math.PI/2;p.push([-XS-r*Math.cos(a),z*r*Math.sin(a)])}return p};
const sheet=(p,h)=>{const g=new T.BufferGeometry(),v=[],u=[],x=[];let l=0;p.forEach(([a,b],i)=>{if(i)l+=Math.hypot(a-p[i-1][0],b-p[i-1][1]);v.push(a,-h/2,b,a,h/2,b);u.push(l*1.7,0,l*1.7,h);if(i){const k=2*i;x.push(k-2,k-1,k,k,k-1,k+1)}});g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(x);g.computeVertexNormals();return g};
for(const [y0,y1] of[[2.46,3.84],[3.93,5.31]]){const h=y1-y0,g=new T.Group(),f=new T.Group();g.position.y=(y0+y1)/2;g.add(f);col.add(g);add(g,sheet(arc(RB,0),h),M.foil);add(f,sheet(arc(RB,1),h),M.foil);
 for(let i=0;i<4;i++)for(const [q,fr] of[[g,0],[f,1]])add(q,sheet(arc(RB+.002,fr),.022),M.tape,0,-h/2+h*(i+.5)/4,0);
 for(const e of[-1,1])for(const [q,fr] of[[g,0],[f,1]]){const sh=new T.Shape(arc(RB-.002,fr).map(([a,b])=>new T.Vector2(a,b)));for(const x of[-XS,XS]);add(q,new T.ShapeGeometry(sh),M.woolD,0,e*h/2*.997,0,{r:[Math.PI/2,0,0],s:0})}
 jk.push(f)}

/* ---------- thermocouples and cables ---------- */
const cc=[0xd97a1f,0x3f8f5a,0xd97a1f,0x9aa2a6,0x2c5fa8].map(c=>std(c,0,.6));
add(sc,B(.09,7.2,.03),M.alu,.62,3.85,-1.12);
for(let i=0;i<34;i++){const y=1+i*.177;if(LV.some(f=>f&&Math.abs(y-f+SL/2)<.2))continue;const a=.35+rnd(.9),mid=y>2.44&&y<5.33;if((y>2.12&&y<2.48)||(y>5.29&&y<5.66)||(y>3.82&&y<3.95))continue;const R0=mid?RB:RI,x=(mid?XS*.8:0)+R0*Math.sin(a),z=CZ+R0*Math.cos(a);add(sc,C(.004,.05,8),M.steel,x*1.2,y,CZ+(z-CZ)*1.2,{r:[Math.PI/2*.9,0,-a]});
 const yb=y-rnd(.05,.62);pipe([[x*1.45,y,CZ+(z-CZ)*1.45],[x*1.45+rnd(.05,.13),y-rnd(.02,.12),CZ+rnd(.08,.24)],[rnd(.28,.45),yb-rnd(.1),CZ-rnd(.2)],[.57+rnd(.08),yb+.08,-1.09],[.59+rnd(.06),yb-.5,-1.09]],.0032,cc[i%5],sc,28)}
/* side draw, feeds, products */
const tube=(p,r=.006)=>pipe(p,r,M.steel,sc,60),ys=Y.dwc[1]-9.5*(Y.dwc[1]-Y.dwc[0])/29,yb1=Y.dwc[1]-1.5*(Y.dwc[1]-Y.dwc[0])/14,ya1=Y.dwc[1]-11.5*(Y.dwc[1]-Y.dwc[0])/14;
const pump=(x,y,z)=>{add(sc,B(.2,.13,.15),M.pvc,x,y+.065,z);add(sc,C(.032,.06,24),M.steel,x,y+.08,z+.1,{r:[Math.PI/2,0,0]});add(sc,B(.08,.04,.004),M.black,x-.04,y+.1,z+.077);add(sc,C(.012,.01,12),M.red,x+.065,y+.1,z+.078,{r:[Math.PI/2,0,0]})};
add(sc,B(.62,.03,.34),M.alu,-.8,.86,-.75);for(const x of[-1.08,-.52])for(const z of[-.6,-.9])add(sc,B(.025,.85,.025),M.alu,x,.43,z);pump(-.95,.875,-.75);pump(-.67,.875,-.75);
tube([[-1.55,.9,.55],[-1.55,1.12,.4],[-1.1,1.05,-.3],[-.95,.95,-.6]]);tube([[-.95,1,-.7],[-.95,1.3,-.75],[-.6,1.6,-.7],[-.5,2.4,-.75],[-.4,ya1+.02,-.66],[-.1,ya1,CZ]]);
tube([[-.85,.9,.72],[-.85,1.15,.5],[-.72,1.02,-.3],[-.67,.95,-.6]]);tube([[-.67,1,-.7],[-.66,1.45,-.8],[-.38,2,-.82],[-.36,3.2,-.8],[-.34,yb1,-.7],[-.1,yb1,CZ]]);
tube([[.13,.6,CZ],[.36,.58,-.4],[.72,.75,.1],[.95,1.1,.42],[.95,.9,.6]]);
tube([[.1,ys,CZ],[.3,ys-.02,-.5],[.62,F2+.5,-.2],[.95,F2+.62,.1],[.95,F2+.38,.2]]);tube([[.06,7.1,CZ],[.3,7.05,-.5],[.7,F3+1.3,-.1],[1.55,F3+1.2,.35],[1.55,F3+.9,.45]]);
pipe([[.05,7.4,CZ],[.3,7.43,-.8],[.5,7.15,-1.1],[.5,6.3,-1.12]],.011,std(0x2c5fa8,0,.5));pipe([[-.05,7.13,CZ],[-.3,7.25,-.8],[-.42,6.95,-1.1],[-.42,6.2,-1.12]],.011,std(0xc7243a,0,.5));

/* ---------- drums, scales, trolley ---------- */
const drum=(x,y,z,t,sub,c=M.blue,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;sc.add(g);const r=.29,h=.88,p=[];for(const [a,b] of[[0,0],[r,0],[r+.008,.012],[r,.03],[r,.28],[r+.014,.295],[r,.31],[r,.57],[r+.014,.585],[r,.6],[r,h-.03],[r+.009,h-.012],[r-.006,h],[r-.012,h-.016],[0,h-.016]])p.push(new T.Vector2(a,b));
 add(g,new T.LatheGeometry(p,48),c);add(g,C(.032,.02,20),M.steel,.17,h-.005,.07);add(g,C(.016,.02,16),M.steel,-.18,h-.005,-.05);
 const l=new T.Mesh(new T.CylinderGeometry(r+.0025,r+.0025,.22,24,1,true,-.62,1.24),label([t,sub],.36,.22));l.position.y=.445;g.add(l);
 add(g,B(.07,.07,.002),std(0xff7a1a,0,.6),.13,.7,Math.sqrt(r*r-.13*.13)+.003,{r:[0,.46,Math.PI/4]});return g};
const scale=(x,y,z)=>{add(sc,B(.66,.05,.66),M.dull,x,y+.025,z);add(sc,B(.03,.75,.03),M.alu,x+.33,y+.4,z-.33);add(sc,B(.2,.12,.05),M.pvc,x+.33,y+.8,z-.32);add(sc,B(.15,.06,.002),M.black,x+.33,y+.81,z-.294)};
scale(-1.55,0,.55);drum(-1.55,.05,.55,'Methyl acetate','feed, 200 L');scale(-.82,0,.75);drum(-.82,.05,.75,'n-Butanol','feed, 200 L');scale(.95,0,.62);drum(.95,.05,.62,'Butyl acetate','product, 200 L',M.blue);
drum(1.55,F3,.5,'Top product','200 L');{const g=new T.Group();g.position.set(.95,F2,.22);sc.add(g);add(g,C(.13,.34,32),M.steel,0,.17,0);add(g,C(.05,.05,20),M.steel,0,.36,0);const l=new T.Mesh(new T.CylinderGeometry(.1315,.1315,.13,20,1,true,-.7,1.4),label(['Methanol','side draw'],.2,.13));l.position.y=.18;g.add(l)}
const cart=(x,z,ry,ds)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);add(g,B(1.3,.05,.66),M.yellow,0,.2,0);for(const a of[-.5,.5])for(const b of[-.24,.24])add(g,C(.075,.045,20),M.black,a,.075,b,{r:[Math.PI/2,0,0]});
 for(const b of[-.27,.27])add(g,C(.017,.85,12),M.yellow,-.66,.62,b);add(g,C(.017,.54,12),M.yellow,-.66,1.04,0,{r:[Math.PI/2,0,0]});add(g,C(.012,.54,12),M.yellow,-.66,.62,0,{r:[Math.PI/2,0,0]});
 ds.forEach(([t,u],k)=>{const d=drum(0,0,0,t,u);sc.remove(d);d.position.set(-.31+.62*k,.225,0);d.rotation.y=-ry+.1;g.add(d)})};
cart(1.85,.72,Math.PI/2,[['n-Butanol','full, 162 kg'],['Methyl acetate','full, 186 kg']]);
/* the product room, a good walk away from the column */
const PX0=-8.3,PX1=-4.9,PZ0=-1.6,pmx=(PX0+PX1)/2,pwx=PX1-PX0,pdz=Z1-PZ0,pzx=(PZ0+Z1)/2;
add(sc,B(pwx,.12,pdz),fm(pwx,pdz),pmx,-.06,pzx);add(sc,B(pwx,2.75,.08),wm(pwx,2.75),pmx,1.375,PZ0-.04);add(sc,B(.08,2.75,pdz),wm(pdz,2.75),PX0-.04,1.375,pzx);
add(sc,B(1.15,.05,.16),M.white,pmx,2.7,-.6,{s:0});add(sc,C(.018,1.1,10),M.lamp,pmx,2.66,-.6,{r:[0,0,Math.PI/2],s:0});
add(sc,B(.9,.2,.01),label(['Product room'],.9,.2),pmx,2.25,PZ0+.01);
[['Methyl acetate','feed'],['Methyl acetate','feed'],['n-Butanol','feed'],['Butyl acetate','product'],['Methanol','product']].forEach(([a,b],k)=>drum(PX0+.42+k*.64,0,PZ0+.4,a,b,M.blue,(k%3-1)*.12));
cart(-6.95,.3,.12,[['Methanol','product']]);{const d=drum(-5.88,.304,1.08,'Butyl acetate','product');d.rotation.set(0,.12,Math.PI/2)}
{const g=new T.Group();g.position.set(-5.4,0,.25);sc.add(g);add(g,B(.8,.03,.5),M.alu,0,.86,0);for(const a of[-.37,.37])for(const b of[-.22,.22])add(g,B(.025,.85,.025),M.alu,a,.43,b);
 [0xf6d9a0,0xf3ead2,0xf6d9a0,0xe9f3ee,0xf3ead2].forEach((c,k)=>{const x=-.3+k*.11;add(g,C(.03,.085,20),std(c,0,.15),x,.918,.08);add(g,C(.012,.03,12),std(c,0,.15),x,.975,.08);add(g,C(.016,.022,12),M.red,x,.997,.08);add(g,B(.034,.035,.002),M.white,x,.915,.111)});
 add(g,C(.09,.24,24),M.white,.27,.995,-.05);add(g,C(.02,.242,12),M.wood,.27,.996,-.05);add(g,C(.012,.95,10),M.steel,-.1,.892,-.13,{r:[0,.1,Math.PI/2]}).scale.y=.6}
/* the mess: a barrel fell off the cart, one or two litres ran out */
{const sh=new T.Shape(),q=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=.2+.07*Math.sin(a*3+.6)+.04*Math.cos(a*5);q.push(new T.Vector2(r*1.35*Math.cos(a),r*Math.sin(a)))}sh.setFromPoints([...new T.CatmullRomCurve3(q.map(v=>new T.Vector3(v.x,v.y,0)),true).getPoints(70)].map(v=>new T.Vector2(v.x,v.y)));
 add(sc,new T.ShapeGeometry(sh),new T.MeshPhysicalMaterial({color:0xc99a3c,roughness:.03,metalness:0,transparent:true,opacity:.75,clearcoat:1}),-7.02,.004,1.2,{r:[-Math.PI/2,0,0],s:0});add(sc,B(.2,.012,.24),M.white,-7.4,.012,1.3,{r:[0,.5,0]});add(sc,B(.2,.012,.24),M.white,-7.22,.014,.98,{r:[0,-.3,0]})}
/* stairs and railings */
const rod=(a,b,r=.02)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),h=add(sc,C(r,d.length(),10),M.yellow);h.position.copy(u).add(v).multiplyScalar(.5);h.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
const rail=(x0,y0,z0,x1,y1,z1,n)=>{for(const h of[.5,1])rod([x0,y0+h,z0],[x1,y1+h,z1],h===1?.021:.014);for(let i=0;i<=n;i++){const f=i/n,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,z=z0+(z1-z0)*f;rod([x,y,z],[x,y+1,z],.016)}};
for(const [x,y0,z0,run] of[[2.78,0,1.45,-.1357],[3.66,F2,-.75,.1321]]){const n=14,rise=F2/n;for(let i=0;i<n;i++)add(sc,B(.78,.03,.2),M.dull,x,y0+(i+1)*rise-.015,z0+(i+.5)*run);for(const e of[-.41,.41]){add(sc,B(.03,.2,Math.hypot(F2,n*run)),M.yellow,x+e,y0+F2/2-.06,z0+n*run/2,{r:[-Math.sign(run)*Math.atan2(F2,n*Math.abs(run)),0,0]});rail(x+e,y0+rise,z0+.5*run,x+e,y0+F2,z0+(n-.5)*run,4)}}
rail(2.33,F2,-.45,2.33,F2,Z1-.03,2);rail(3.22,F3,-.75,3.22,F3,1.06,2);rail(3.22,F3,-.75,X1-.03,F3,-.75,1);
for(const t of[F2,F3])for(const e of[-.5,.5])rail(e,t,.02,e,t,Z1-.03,2);
/* computer: the real trend of this run */
const scr=document.createElement('canvas');scr.width=320;scr.height=240;const st=new T.CanvasTexture(scr);st.encoding=T.sRGBEncoding;
{const g=new T.Group();g.position.set(-1.72,F3,.25);g.rotation.y=.42;sc.add(g);add(g,B(.62,.03,.5),M.wood,0,.74,0);for(const x of[-.28,.28])for(const z of[-.22,.22])add(g,B(.03,.73,.03),M.dark,x,.37,z);add(g,B(.4,.34,.34),std(0xd6d0bd,0,.6),0,.95,-.06);add(g,B(.24,.05,.2),std(0xc4beab,0,.6),0,.775,-.05);add(g,new T.PlaneGeometry(.32,.24),new T.MeshBasicMaterial({map:st}),0,.96,.112,{s:0});add(g,B(.4,.02,.14),std(0xcfc9b6,0,.6),0,.765,.17);add(g,C(.035,.09,20),M.red,.25,.8,.12);add(g,B(.2,.006,.27),M.white,-.23,.758,.1,{r:[0,.3,0]});
 for(const [cx,cz,cr] of[[.62,.5,-2.3],[-.5,.62,2.35]]){const ch=new T.Group();ch.position.set(cx,0,cz);ch.rotation.y=cr;g.add(ch);add(ch,B(.44,.07,.42),M.jean,0,.47,0);add(ch,B(.42,.42,.06),M.jean,0,.83,-.2,{r:[-.1,0,0]});add(ch,C(.025,.4,12),M.dark,0,.25,0);for(let i=0;i<5;i++){const a=i*Math.PI*.4;add(ch,B(.04,.03,.28),M.dark,.13*Math.sin(a),.05,.13*Math.cos(a),{r:[0,a,0]})}}}
/* Michael, for scale: 1.8 m, dressed as in the Technische Entwicklung: helmet, glasses, blue coat, jeans, safety shoes. No face. */
{const g=new T.Group();g.position.set(.42,0,.3);g.rotation.y=-.85;sc.add(g);const coat=std(0x2458b8,0,.8,{side:2}),shirt=std(0xeceeea,0,.8),cap=std(0x8e959a,.7,.4);
 for(const s of[-1,1]){add(g,C(.06,.8,16,.075),M.jean,s*.09,.46,0);add(g,B(.105,.075,.2),M.black,s*.09,.045,.02);add(g,new T.SphereGeometry(.055,16,10,0,6.3,0,1.57),cap,s*.09,.02,.115).scale.set(.98,1.35,1.15);add(g,B(.112,.022,.28),M.dark,s*.09,.011,.045)}
 add(g,C(.165,.6,24,.17),shirt,0,1.12,0).scale.z=.66;
 add(g,C(.25,.92,32,.195,true,.3,Math.PI*2-.6),coat,0,.965,0).scale.z=.72;add(g,new T.SphereGeometry(.2,24,12,0,6.3,0,1.57),coat,0,1.42,0).scale.set(1,.42,.7);
 for(const s of[-1,1]){add(g,B(.05,.2,.012),coat,s*.055,1.33,.135,{r:[-.12,0,s*.28]});add(g,B(.11,.1,.012),coat,s*.15,.92,.142,{r:[0,s*.5,0]})}add(g,B(.012,.05,.008),M.white,.1,1.29,.14);
 const arm=(s,a,b)=>{pipe([[s*.19,1.42,0],a,b],.052,coat,g,16);add(g,new T.SphereGeometry(.047,16,12),M.skin,...b)};arm(-1,[-.33,1.2,.05],[-.36,1.05,.24]);arm(1,[.31,1.2,.12],[.2,1.3,.36]);add(g,B(.2,.27,.015),M.wood,.1,1.3,.36,{r:[-.7,0,0]});add(g,B(.18,.24,.004),M.white,.1,1.306,.366,{r:[-.7,0,0]});
 add(g,C(.05,.1,16),M.skin,0,1.53,0);add(g,new T.SphereGeometry(.105,28,20),M.skin,0,1.66,0).scale.y=1.14;
 add(g,B(.19,.05,.012),new T.MeshPhysicalMaterial({color:0xd8f2ff,roughness:.05,transparent:true,opacity:.55,clearcoat:1}),0,1.672,.106);add(g,B(.2,.009,.016),M.dark,0,1.7,.106);for(const s of[-1,1])add(g,B(.008,.012,.12),M.dark,s*.1,1.694,.05);
 const helm=std(0xf7f7f3,0,.35);add(g,new T.SphereGeometry(.128,32,16,0,6.3,0,1.57),helm,0,1.715,0).scale.set(1,1.02,1.12);add(g,C(.135,.012,32),helm,0,1.715,0).scale.z=1.14;add(g,B(.17,.012,.07),helm,0,1.712,.165,{r:[.12,0,0]});add(g,B(.03,.02,.13),helm,0,1.841,0);add(g,B(.05,.034,.004),label(['TE'],.05,.034,'#2458b8','#ffffff'),0,1.768,.128,{r:[-.5,0,0]})}

/* ---------- light ---------- */
sc.add(new T.HemisphereLight(0xf2fbf8,0x5b5344,.34));const sun=new T.DirectionalLight(0xfff3e0,.95);sun.position.set(-4,10,7.5);sun.target.position.set(.5,4.1,0);sc.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(3072,2048);Object.assign(sun.shadow.camera,{left:-9.6,right:5.6,top:5.6,bottom:-5.6,near:1,far:22});sun.shadow.bias=-.0004;sun.shadow.normalBias=.015;R.shadowMap.needsUpdate=true;

{const seen=new Set();sc.traverse(o=>{for(const m of [].concat(o.material||[]))if(!seen.has(m)){seen.add(m);if(m!==M.lamp)m.color.convertSRGBToLinear();if(m.envMapIntensity!==undefined&&m.metalness<.5)m.envMapIntensity*=.45}})}

/* ---------- drops running down ---------- */
const ND=90,drops=new T.InstancedMesh(new T.SphereGeometry(.0024,8,6),std(0xffffff,0,.1,{emissive:0x88aaaa,emissiveIntensity:.5}),ND),dp=[];for(let i=0;i<ND;i++){const a=rnd(-1.35,1.35);dp.push([rnd(),a,rnd(.14,.3)])}drops.visible=false;col.add(drops);const mt=new T.Matrix4();
const movedrops=t=>{for(let i=0;i<ND;i++){const f=(dp[i][0]+t*dp[i][2]/3.9)%1,y=Y.rec[1]-f*(Y.rec[1]-Y.str[0]);mt.makeScale(1,2.6,1);const m=y>Y.dwc[0]&&y<Y.dwc[1],gap=(y<=Y.dwc[0]&&y>Y.str[1])||(y>=Y.dwc[1]&&y<Y.rec[0]),q=m?.0415:gap?0:.0515;mt.setPosition((m?(i%2?XS:-XS):0)+q*Math.sin(dp[i][1]),y,q*Math.cos(dp[i][1]));drops.setMatrixAt(i,mt)}drops.instanceMatrix.needsUpdate=true};

/* ---------- camera ---------- */
const V={store:[-6.6,.75,.1,3.3,3.5,.14,.34],me:[.36,.98,.3,2.05,1.1,-.12,.06],desk:[-1.7,6.84,.3,.62,.7,.36,.14],all:[.45,4.25,0,9.2,3.4,-.16,.05],down:[.1,1.1,.1,2.6,3,-.3,.13],mid:[.2,4.2,0,2.7,2.7,-.24,.09],up:[-.32,7.05,0,2.7,3.9,.16,.11],wall:[0,3.88,CZ,3.6,1.3,-.16,.03],inside:[-.04,4.415,CZ,.21,.26,-.32,.1],boiler:[-.02,.74,CZ,.9,.6,-.07,.13]};
let c=V.all.slice(),goal=null,name='all',open=0,openT=0,run=false,dirty=true,vis=true,last=0;const now=()=>performance.now();
function place(){const a=cam.aspect,k=2*Math.tan(cam.fov*Math.PI/360),d=Math.max(c[3]/k,c[4]/(k*a)),cp=Math.cos(c[6]);cam.position.set(c[0]+d*Math.sin(c[5])*cp,c[1]+d*Math.sin(c[6]),c[2]+d*Math.cos(c[5])*cp);cam.near=Math.max(.01,d*.05);cam.far=d+14;cam.lookAt(c[0],c[1],c[2]);cam.updateProjectionMatrix()}
const lim=()=>{c[3]=Math.min(11,Math.max(.09,c[3]));c[4]=Math.min(6,Math.max(.07,c[4]));c[5]=Math.min(1.25,Math.max(-1.15,c[5]));c[6]=Math.min(1,Math.max(-.12,c[6]));c[1]=Math.min(8.2,Math.max(.2,c[1]))};
function frame(){requestAnimationFrame(frame);if(!vis||test)return;const t=now(),dt=Math.min(.05,(t-last)/1000);last=t;
 if(goal){let e=0;const k=calm?1:1-Math.exp(-dt*4.2);for(let i=0;i<7;i++){const d=goal[i]-c[i];e+=Math.abs(d);c[i]+=(i==3||i==4)?c[i]*(Math.exp(Math.log(goal[i]/c[i])*k)-1):d*k}if(e<.002){c=goal.slice();goal=null}dirty=true}
 if(Math.abs(open-openT)>.001){open+=(openT-open)*(calm?1:Math.min(1,dt*4));dirty=true;jack()}
 if(run&&open>.5){movedrops(t/1000);dirty=true}
 if(dirty)render()}
function jack(){if(Math.abs(open-openT)<=.002)open=openT;jk.forEach((f,i)=>{f.position.set((i%2?.0:.0),0,open*.32);f.visible=open<.97;f.scale.setScalar(1);f.traverse(m=>{})});drops.visible=open>.5;R.shadowMap.needsUpdate=true}
function render(){dirty=false;const near=c[3]<1.0;det.visible=open>.3;stage.forEach(s=>s.mesh.visible=!(s.det&&open>.3));place();R.render(sc,cam)}
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(w,h,false);cam.aspect=w/h;if(name==='all'&&!goal)c[0]=cam.aspect>1.45?-1.9:V.all[0];dirty=true;if(test)render()}
new ResizeObserver(size).observe(cv);new IntersectionObserver(e=>{vis=e[0].isIntersecting;dirty=true}).observe(cv);
/* one finger sideways turns, up and down still scrolls the page; two fingers zoom and move */
const P=new Map();let pd=0,pm=null;const px=()=>c[3]/cv.clientHeight*1.0;
cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);goal=null;pd=0});
const end=e=>{P.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);
 if(P.size===1){c[5]-=dx*.006;if(e.pointerType==='mouse'){if(e.shiftKey||e.buttons===2)c[1]+=dy*px();else c[6]+=dy*.004}}
 else if(P.size===2){const q=[...P.values()],d=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]),m=(q[0][1]+q[1][1])/2;if(pd){const k=pd/d;c[3]*=k;c[4]*=k;c[1]+=(m-pm)*px()}pd=d;pm=m}lim();dirty=true});
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();goal=null;const k=Math.exp(e.deltaY*.004);c[3]*=k;c[4]*=k;lim();dirty=true},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[5,-.12],ArrowRight:[5,.12],ArrowUp:[1,.15],ArrowDown:[1,-.15]}[e.key];if(!k)return;e.preventDefault();goal=null;c[k[0]]+=k[1]*(k[0]==1?c[3]/3:1);lim();dirty=true});
requestAnimationFrame(frame);size();

const col3=(m,rgb)=>{m.color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255).convertSRGBToLinear();if(m.emissive)m.emissive.copy(m.color)};let tr=[];
return{
 set(colour,y,h,running,hist){run=running;for(let i=0;i<73;i++)col3(stage[i].m,colour(i));col3(sump,colour(73));col3(detM.film[0],colour(19));col3(detM.film[1],colour(38));
  const g=scr.getContext('2d');g.fillStyle='#07191d';g.fillRect(0,0,320,240);g.strokeStyle='#ffffff22';g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(16,40+i*42);g.lineTo(304,40+i*42);g.stroke()}
  [['#46beff',0],['#c79bff',1]].forEach(([c,k])=>{g.strokeStyle=c;g.lineWidth=5;g.beginPath();hist.forEach((v,i)=>g.lineTo(16+i/60*288,40+(100-v[k])*1.68));g.stroke()});g.font='700 22px "DM Sans",sans-serif';g.fillStyle='#46beff';g.fillText('MeOH '+y[0].toFixed(1),14,26);g.fillStyle='#c79bff';g.fillText('BuAc '+y[1].toFixed(1),170,26);st.needsUpdate=true;dirty=true;if(test)render()},
 view(n){name=n;goal=V[n].slice();if(n==='all'&&cam.aspect>1.45)goal[0]=-1.9;if(n==='inside'||n==='wall')openT=1;if(test||calm){c=goal;goal=null;open=openT;jack();render()}dirty=true;return openT},
 jackets(o){openT=o?1:0;if(test){open=openT;jack();render()}dirty=true},isOpen:()=>openT>.5,
 zoom(f){goal=(goal||c).slice();goal[3]*=f;goal[4]*=f;goal[3]=Math.min(11,Math.max(.09,goal[3]));goal[4]=Math.min(6,Math.max(.07,goal[4]));dirty=true},
 grab(){if(test)render();return R.info.render}
}};
