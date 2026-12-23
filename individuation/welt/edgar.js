// Edgar: body, bones, poses and gait. Dog space: +x is forward, y up, z sideways, metres.
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), mix=(a,b,t)=>a+(b-a)*t, Z=V(0,0,1), Y=V(0,1,0);
export async function lade(){const j=await fetch('hund.json').then(r=>r.json()),q=atob(j.daten),b=new ArrayBuffer(q.length),u=new Uint8Array(b);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);
  const geo=k=>{const e=j.teile[k],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,e.pos,e.n*3),3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(b,e.nor,e.n*4),4),3,0,true));
    const c=new Uint8Array(b,e.col,e.n*4),f=new Float32Array(e.n*3);for(let i=0;i<e.n;i++)for(let k=0;k<3;k++)f[i*3+k]=Math.pow(c[i*4+k]/255,2.2);g.setAttribute('color',new T.BufferAttribute(f,3));
    if(e.si!==undefined){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,e.si,e.n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,e.sw,e.n*4),4,true))}g.setIndex(new T.BufferAttribute(new Uint32Array(b,e.idx,e.t*3),1));return g};
  return{knochen:j.knochen,geo}}
// a pose: pelvis offset, pitches (absolute change), jaw, tail, and per leg [x offset, y, paw angle]
const P=(o={})=>({bx:0,by:0,ab:0,ac:0,an:0,ak:0,k:0,s:0,f:[0,0,0],h:[0,0,0],hz:0,...o});
export const POSEN={
  steht:P(), wach:P({an:.18,ak:.02,s:.35}), geduckt:P({by:-.09,ac:-.1,an:-.75,ak:-.12,k:.16,s:-.75,bx:-.05,f:[.05,0,0],h:[.02,0,0]}),
  sitzt:P({bx:.1,by:-.4,ab:.86,ac:.92,an:.5,ak:.06,s:-.35,f:[-.02,0,0],h:[.37,0,1.22],hz:.035}),
  liegt:P({bx:.02,by:-.335,ab:.03,ac:.05,an:.25,ak:.02,s:-.42,f:[.27,0,1.03],h:[.27,0,1.25],hz:.05}),
  ruht:P({bx:.02,by:-.345,ab:.02,ac:-.02,an:-1.28,ak:-.06,s:-.5,f:[.3,0,1.06],h:[.27,0,1.25],hz:.055}),
  frisst:P({bx:-.02,by:-.015,ac:-.13,an:-1.52,ak:-1.0,s:.05,f:[.05,0,0]}), schnuppert:P({an:-.55,ak:-.12,s:.3}) };
export class Edgar{
  constructor(d,mat){this.g=new T.Group();this.ko={};const kn=[],inv=[];this.r={};
    for(const[k,ax,ay,az,bx,by,bz]of d.knochen){const b=new T.Bone();b.position.set(ax,ay,az);this.g.add(b);kn.push(b);inv.push(new T.Matrix4().makeTranslation(-ax,-ay,-az));this.ko[k]=b;this.r[k]={a:V(ax,ay,az),b:V(bx,by,bz),l:Math.hypot(bx-ax,by-ay),w:Math.atan2(by-ay,bx-ax)}}
    this.sk=new T.Skeleton(kn,inv);const m=this.m=new T.SkinnedMesh(d.geo('hund'),mat({vertexColors:true}));m.frustumCulled=false;this.g.add(m);m.bind(this.sk,new T.Matrix4());
    const an=(k,mesh,x,y,z)=>{mesh.position.set(x,y,z).sub(this.r[k].a);this.ko[k].add(mesh);return mesh};
    this.augen=[];for(const s of[1,-1]){const e=new T.Group(),q=new T.Mesh(new T.SphereGeometry(.0165,14,10),new T.MeshBasicMaterial({color:0x1a0d06})),i=new T.Mesh(new T.SphereGeometry(.0128,12,8),new T.MeshBasicMaterial({color:0x8a4c17})),p=new T.Mesh(new T.SphereGeometry(.0085,10,8),new T.MeshBasicMaterial({color:0x050303})),l=new T.Mesh(new T.SphereGeometry(.0034,6,6),new T.MeshBasicMaterial({color:0xffffff}));i.position.set(.0052,0,s*.004);p.position.set(.0112,0,s*.0065);l.position.set(.0165,.0055,s*.0085);e.add(q,i,p,l);an('kopf',e,0.6153,0.8766,s*0.0642);this.augen.push({e,i:i.material,q:q.material,w:i.material.color.clone()})}
    const hb=this.halsband=new T.Mesh(new T.TorusGeometry(.146,.0125,8,30),mat({color:0x7a3a1d}));hb.scale.set(1,.98,1.5);an('hals',hb,.325,.692,0);hb.rotation.set(0,Math.PI/2,0);hb.rotateX(-.72);const ring=new T.Mesh(new T.TorusGeometry(.017,.004,6,14),mat({color:0xb9a878}));ring.position.set(0,-.16,0);hb.add(ring);this.ring=ring;hb.visible=false;
    const zu=this.zunge=new T.Mesh(new T.SphereGeometry(1,12,8),mat({color:0xc4615c}));zu.scale.set(.07,.007,.023);an('kiefer',zu,0.6786,0.7742,0.0);zu.visible=false;
    this.p=structuredClone(POSEN.steht);this.ziel=POSEN.steht;this.ph=0;this.v=0;this.t=0;this.dreh=0;this.blick=0;this.nick=0;this.wedel=0;this.atem=1;this.hecheln=0;this.mund=0;this.leben=1;this.tempo=3;this.glueh=0}
  leg(k,s,root,tx,ty,ang,z){const R=this.r,o=k==='f'?['fo','fu','fp']:['ho','hu','hp'],q=s>0?'l':'r',a=R[o[0]+q],b=R[o[1]+q],c=R[o[2]+q],w=c.w+ang,wx=tx-Math.cos(w)*c.l,wy=ty-Math.sin(w)*c.l;let dx=wx-root.x,dy=wy-root.y,d=Math.hypot(dx,dy);const m=(a.l+b.l)*.998;if(d>m){dx*=m/d;dy*=m/d;d=m}
    const A=Math.acos(T.MathUtils.clamp((a.l*a.l+d*d-b.l*b.l)/(2*a.l*d),-1,1)),g=Math.atan2(dy,dx)+(k==='f'?-A:A),ex=root.x+Math.cos(g)*a.l,ey=root.y+Math.sin(g)*a.l,h=Math.atan2(root.y+dy-ey,root.x+dx-ex);
    const zz=a.a.z,sz=(n,t)=>zz+(z)*t*s;this.set(o[0]+q,root.x,root.y,zz,g-a.w);this.set(o[1]+q,ex,ey,sz(0,.55),h-b.w);this.set(o[2]+q,root.x+dx,root.y+dy,sz(0,1),w-c.w)}
  set(k,x,y,z,w,yaw=0,roll=0){const b=this.ko[k];b.position.set(x,y,z);b.quaternion.setFromAxisAngle(Y,yaw);if(roll)b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),roll));b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(Z,w))}
  // turn: how sharply the walk bends (rad/s)
  bild(dt){const p=this.p,z=this.ziel,R=this.r,L=this.leben;this.t+=dt;const f=1-Math.exp(-dt*this.tempo);for(const k in p)Array.isArray(p[k])?p[k].forEach((x,i)=>p[k][i]=mix(x,z[k][i],f)):p[k]=mix(p[k],z[k],f);
    const v=Math.min(this.v,2.6),geh=Math.min(1,v/.35),trab=T.MathUtils.smoothstep(v,1.3,2),lang=mix(.34,.62,Math.min(1,v/2))*geh;this.ph+=v/Math.max(.2,mix(.46,.98,Math.min(1,v/2)))*dt;
    const at=Math.sin(this.t*(this.hecheln>.3?14:2.1))*(this.hecheln>.3?.0045:.006)*this.atem*L, bob=geh*(Math.sin(this.ph*12.566+1)*.012);
    const ab=p.ab+geh*.02*Math.sin(this.ph*6.283),ac=p.ac-geh*.025*Math.sin(this.ph*12.566),seit=geh*.05*Math.sin(this.ph*6.283);
    const bx=R.becken.a.x+p.bx,by=R.becken.a.y+p.by+bob+at;this.set('becken',bx,by,0,ab,-seit*.6);const e=R.becken,rot=(q,o,w,x,y)=>{const dx=q.x-o.x,dy=q.y-o.y,c=Math.cos(w),s=Math.sin(w);return V(x+dx*c-dy*s,y+dx*s+dy*c,q.z)};
    const bs=rot(R.brust.a,e.a,ab,bx,by);this.set('brust',bs.x,bs.y,0,ac+at*.6,seit);
    const hs=rot(R.hals.a,R.brust.a,ac,bs.x,bs.y),bl=this.blick,hw=p.an+geh*.04*Math.sin(this.ph*12.566+.8)+this.nick*.35;this.set('hals',hs.x,hs.y,0,hw,bl*.45);
    const hq=this.ko.hals.quaternion,ks=R.kopf.a.clone().sub(R.hals.a).applyQuaternion(hq).add(this.ko.hals.position);this.set('kopf',ks.x,ks.y,ks.z,p.ak+this.nick*.65,bl,(this.neig||0));const kq=this.ko.kopf.quaternion;
    const js=R.kiefer.a.clone().sub(R.kopf.a).applyQuaternion(kq).add(ks);const jb=this.ko.kiefer;jb.position.copy(js);const mo=Math.max(p.k,this.mund,this.hecheln*(.26+.05*Math.sin(this.t*14)));jb.quaternion.copy(kq).multiply(new T.Quaternion().setFromAxisAngle(Z,-mo));this.zunge.visible=this.hecheln>.35;this.zunge.rotation.z=-.12;
    const s0=rot(R.s1.a,e.a,ab,bx,by),wd=this.wedel*Math.sin(this.t*11)*L;let sx=s0;let a=p.s+ab*.6;['s1','s2','s3'].forEach((k,i)=>{a+=i?p.s*.45:0;const y=wd*(.5+.35*i);this.set(k,sx.x,sx.y,sx.z,-a,y);sx=R[k].b.clone().sub(R[k].a).applyQuaternion(this.ko[k].quaternion).add(sx)});
    const st=mix(.64,.52,trab);for(const s of[1,-1])for(const k of['f','h']){const q=p[k],r=k==='f'?rot(R.fol.a,R.brust.a,ac,bs.x,bs.y):rot(R.hol.a,e.a,ab,bx,by),c=k==='f'?R.fpl.b:R.hpl.b;let u=this.ph+(k==='h'?(s>0?0:.5):(s>0?mix(.25,.5,trab):mix(.75,0,trab)));u-=Math.floor(u);let dx,dy=0,da=0;if(u<st){dx=lang*(.5-u/st);da=geh*(u/st>.7?-(u/st-.7)*1.2:0)}else{const w=(u-st)/(1-st);dx=lang*(-.5+w*w*(3-2*w));dy=Math.sin(w*3.1416)*.075*geh;da=-Math.sin(Math.min(1,w*1.3)*3.1416)*.75*geh}
      this.leg(k,s,r,c.x+q[0]+dx,c.y+q[1]+dy,q[2]+da,k==='h'?p.hz:p.hz*.4)}
    const zu=L<.5||Math.sin(this.t*.9)*Math.sin(this.t*2.7+1)>.93;for(const x of this.augen){x.e.visible=L>.5;x.e.scale.set(1,mix(1,.12,zu?1:0),1);x.i.color.copy(x.w).lerp(GELB,this.glueh)} this.g.updateMatrixWorld(true)}
  ringOrt(){return this.ring.getWorldPosition(V(0,0,0))}
  kopfOrt(){return this.ko.kopf.localToWorld(V(.12,.08,0))}
}
const GELB=new T.Color(2.2,1.5,.45);
