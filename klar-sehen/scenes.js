/* The sixteen scenes of Klar sehen. Each one is drawn by hand on a canvas: init, draw, touch. */
const $=i=>document.getElementById(i),cv=$('cv'),c=cv.getContext('2d'),TAU=Math.PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=1,H=1,lang='de',cur=0,done=new Set,st={},auto=0,time=0,P={x:0,y:0,on:false};
const L=(d,e)=>lang==='de'?d:lang==='zh'?ZHW[e]||e:e,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const col=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=h(a),y=h(b);return`rgb(${x.map((v,i)=>Math.round(mix(v,y[i],cl(t))))})`};
const circ=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()},ell=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
const sky=(a,b,h=H)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)};
const hill=(y,a,k,f,o=0)=>{c.fillStyle=f;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+8;x+=8)c.lineTo(x,y+Math.sin(x/W*k+o)*a);c.lineTo(W,H);c.fill()};
const word=(s,x,y,z,f,al='center')=>{c.font=`700 ${z}px "DM Sans",system-ui,"PingFang SC","Noto Sans CJK SC",sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)};
const glow=(x,y,r,rgb,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
const cloud=(x,y,s,f)=>{c.fillStyle=f;c.beginPath();for(const[a,b,r]of[[-44,6,24],[-14,-12,32],[22,-6,28],[50,8,20]]){c.moveTo(x+a*s+r*s,y+b*s);c.arc(x+a*s,y+b*s,r*s,0,TAU)}c.rect(x-46*s,y+4*s,98*s,25*s);c.fill()};
const near=(a,x,y,r)=>a.filter(o=>!o.off).map(o=>[Math.hypot(o.x-x,o.y-y),o]).filter(o=>o[0]<r).sort((p,q)=>p[0]-q[0])[0]?.[1];

const E=[
{k:'cup',
init:()=>({l:[['alt','old',-.3,-.2],['meins','mine',.29,-.24],['hässlich','ugly',-.31,.05],['kaputt?','broken?',.33,.03],['Tasse','cup',0,-.02],['zu teuer','too pricey',.2,.24]].map(a=>({a,v:0}))}),
draw(t,dt){sky('#f08a5d','#f9c784');c.fillStyle='#b8472a';c.fillRect(0,H*.72,W,H);const u=Math.min(W*.9,H),x=W/2,y=H*.55,k=st.l.filter(o=>o.off).length/6;
glow(x,y,u*.55,'255,250,225',.25+k*.65);ell(x,y+u*.215,u*.27,u*.045,'#7d2c19');ell(x,y+u*.2,u*.25,u*.04,'#e9f1ef');
c.lineWidth=u*.035;c.strokeStyle='#cfe0dd';c.beginPath();c.arc(x+u*.17,y+u*.02,u*.075,-1.5,1.6);c.stroke();
c.fillStyle='#f7fbfa';c.beginPath();c.moveTo(x-u*.18,y-u*.1);c.bezierCurveTo(x-u*.17,y+u*.14,x-u*.1,y+u*.2,x,y+u*.2);c.bezierCurveTo(x+u*.1,y+u*.2,x+u*.17,y+u*.14,x+u*.18,y-u*.1);c.fill();
c.fillStyle='#d3e2df';c.beginPath();c.moveTo(x+u*.06,y-u*.1);c.bezierCurveTo(x+u*.08,y+u*.1,x+u*.05,y+u*.19,x,y+u*.2);c.bezierCurveTo(x+u*.1,y+u*.2,x+u*.17,y+u*.14,x+u*.18,y-u*.1);c.fill();
ell(x,y-u*.1,u*.18,u*.04,'#e9f1ef');ell(x,y-u*.095,u*.155,u*.029,'#6b3a1f');
c.strokeStyle=`rgba(255,255,255,${.15+k*.5})`;c.lineWidth=u*.012;for(const d of[-.05,.04]){c.beginPath();for(let i=0;i<20;i++)c.lineTo(x+u*d+Math.sin(i/3+t*1.4)*u*.014,y-u*(.14+i*.011));c.stroke()}
if(auto){auto+=dt;const o=st.l.find(o=>!o.off);if(!o)auto=0;else if(auto>1.5){o.off=1;auto=1}}
for(const o of st.l){o.x=x+o.a[2]*Math.min(W,H*1.1);o.y=y+o.a[3]*H;if(o.off)o.v+=dt;if(o.v>1.3)continue;const s=L(o.a[0],o.a[1]);c.save();c.globalAlpha=1-o.v/1.3;c.translate(o.x+o.v*60*Math.sign(o.a[2]||1),o.y-o.v*90);c.rotate(o.a[2]*(.25+o.v));c.font='700 17px "DM Sans",system-ui,"PingFang SC","Noto Sans CJK SC"';const w=c.measureText(s).width+26;c.fillStyle='#fff3b8';c.fillRect(-w/2,-18,w,36);word(s,0,1,17,'#5b2312');c.restore()}},
down(x,y){const o=near(st.l,x,y,60);if(o)o.off=1}},

{k:'window',pan:'none',
init(){const f=document.createElement('canvas');f.width=W;f.height=H;const g=f.getContext('2d');g.fillStyle='#8f9ca3';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.16})`;g.beginPath();g.arc(Math.random()*W,Math.random()*H,Math.random()*5+1,0,TAU);g.fill()}return{f,g}},
wipe(x,y){const g=st.g,r=Math.max(38,W*.07),q=g.createRadialGradient(x,y,r*.4,x,y,r);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.globalCompositeOperation='destination-out';g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)},
draw(t,dt){sky('#4fb3e8','#fdf0c0',H*.75);glow(W*.72,H*.27,H*.4,'255,240,170',.9);circ(W*.72,H*.27,H*.075,'#ffe27a');cloud(W*.25+Math.sin(t*.1)*12,H*.25,H/520,'#fff');hill(H*.6,H*.05,5,'#7cc18a');hill(H*.7,H*.05,6,'#3f9b62',2);hill(H*.85,H*.03,4,'#237048',4);
const tr=(x,y,s)=>{c.fillStyle='#6b4226';c.fillRect(x-s*.06,y-s*.4,s*.12,s*.45);circ(x,y-s*.65,s*.33,'#2b7f48');circ(x-s*.1,y-s*.72,s*.22,'#48a562')};tr(W*.2,H*.78,H*.32);tr(W*.42,H*.72,H*.18);
c.fillStyle='#f4efe4';c.fillRect(W*.6,H*.62,H*.17,H*.13);c.fillStyle='#d4452b';c.beginPath();c.moveTo(W*.6-H*.02,H*.62);c.lineTo(W*.6+H*.085,H*.52);c.lineTo(W*.6+H*.19,H*.62);c.fill();c.fillStyle='#3a5a78';c.fillRect(W*.6+H*.03,H*.66,H*.04,H*.045);
if(auto){auto+=dt*.28;const q=auto-1;if(q>=1)auto=0;else for(let i=0;i<4;i++){const v=q+i*dt*.07,r=v*6;this.wipe(W*(Math.floor(r)%2?1-r%1:r%1),H*(.08+v*.86))}}
c.globalAlpha=.96;c.drawImage(st.f,0,0,W,H);c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(W/2-6,0,12,H);c.fillRect(0,H*.47,W,12);c.fillRect(0,H-14,W,14);c.fillStyle='#0002';c.fillRect(W/2+6,0,4,H)},
down(x,y){this.wipe(x,y)},move(x,y){if(!P.on)return;const n=8;for(let i=1;i<=n;i++)this.wipe(mix(P.px,x,i/n),mix(P.py,y,i/n))}},

{k:'water',
init:()=>({e:1,p:Array.from({length:240},()=>({x:Math.random(),y:Math.random(),r:Math.random(),vx:0,f:Math.random()}))}),
draw(t,dt){sky('#e8c98d','#f6e6c1');c.fillStyle='#a9793f';c.fillRect(0,H*.86,W,H);const w=Math.min(W*.6,H*.62),x=W/2-w/2,y=H*.17,h=H*.72;st.e=cl(st.e-dt*.13);const e=st.e;
c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w*.92,y+h);c.lineTo(x+w*.08,y+h);c.closePath();c.clip();c.fillStyle='#ffffff55';c.fillRect(x,y,w,h);c.fillStyle=col('#9fd8e6','#8a6a3c',e*1.1);c.fillRect(x,y+h*.1,w,h);
glow(x+w*.5,y+h*.75,w*.5,'255,255,255',(1-e)*.6);const f=(px,py,s,d)=>{c.fillStyle='#f2542d';c.beginPath();c.ellipse(px,py,s,s*.5,0,0,TAU);c.moveTo(px-d*s*.8,py);c.lineTo(px-d*s*1.7,py-s*.5);c.lineTo(px-d*s*1.7,py+s*.5);c.fill();circ(px+d*s*.55,py-s*.1,s*.1,'#fff')};
ell(x+w*.3,y+h*.93,w*.13,h*.05,'#5f7f8f');ell(x+w*.55,y+h*.94,w*.1,h*.035,'#c8d6d4');ell(x+w*.73,y+h*.93,w*.09,h*.045,'#3f5f70');const a=t*.35;f(x+w*(.5+Math.sin(a)*.24),y+h*(.5+Math.sin(a*2)*.05),w*.09,Math.cos(a)>0?1:-1);
c.globalAlpha=cl(e*1.15,0,.93);c.fillStyle='#7d5c30';c.fillRect(x,y+h*.1,w,h);c.globalAlpha=1;
for(const p of st.p){p.vx*=.97;p.x+=p.vx*dt+Math.sin(t*2+p.f*9)*e*dt*.12;p.y+=(p.y<.95+p.r*.04?1:0)*dt*(.03+p.r*.1)*(1.1-e)+Math.cos(t*2.3+p.f*20)*e*dt*.18;p.x=(p.x+1)%1;p.y=cl(p.y,.12,.99);circ(x+w*p.x,y+h*p.y,1.5+p.r*2.6,p.f>.5?'#5b3f1c':'#9c7540')}c.restore();
c.strokeStyle='#fff';c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.08,y+h);c.lineTo(x+w*.92,y+h);c.lineTo(x+w,y);c.stroke();c.strokeStyle='#ffffff90';c.lineWidth=7;c.beginPath();c.moveTo(x+w*.1,y+h*.16);c.lineTo(x+w*.14,y+h*.7);c.stroke();if(auto)auto=0},
stir(v){st.e=cl(st.e+.09);for(const p of st.p){p.vx+=(Math.random()-.5)*.5+v;p.y=cl(p.y-Math.random()*.05*(1+p.y),.12,.99)}},down(){this.stir(0)},move(x){if(P.on)this.stir((x-P.px)/W*.6)},demo(){st.e=.7;for(let i=0;i<5;i++)this.stir(0)}},

{k:'clouds',
init:()=>({l:[['Was wenn …','What if …',.2,.3,1],['Ich muss noch …','I still have to …',.75,.45,1.15],['Typisch ich','Typical me',.4,.63,.95],['Hätte ich bloß','If only I had',1.05,.25,1]].map(a=>({a,x:a[2]*W,y:a[3]*H,g:0}))}),
draw(t,dt){const m=Math.max(...st.l.map(o=>o.g));sky(col('#2f86d6','#27394f',m),col('#c9ecff','#6d7d8c',m));if(auto){auto+=dt;if(auto>4)auto=0}
for(const o of st.l){const h=o===st.h&&(P.on||auto);o.g=cl(o.g+(h?dt*.5:-dt*.6));if(!h)o.x+=dt*(calm?5:16)*o.a[4];const s=H/430*o.a[4]*(1+o.g*.8);if(o.x>W+100*s)o.x=-100*s;if(o.g>.7){c.strokeStyle='#cfe3f2aa';c.lineWidth=2;for(let i=0;i<9;i++){const q=(t*1.6+i*.37)%1,x=o.x+(i-4)*11*s;c.beginPath();c.moveTo(x,o.y+(34+q*70)*s);c.lineTo(x-3,o.y+(44+q*70)*s);c.stroke()}}
cloud(o.x,o.y+5*s,s,col('#b9d6ea','#253241',o.g));cloud(o.x,o.y,s,col('#ffffff','#475666',o.g));word(L(o.a[0],o.a[1]),o.x,o.y+8*s,Math.max(13,12.5*s),col('#1f4e8c','#ffffff',o.g*1.6))}
hill(H*.9,H*.02,5,'#2f7d57');hill(H*.95,H*.015,7,'#1d5a3e',2)},
down(x,y){auto=0;st.h=near(st.l,x,y,110)},demo(){st.h=st.l.reduce((a,b)=>Math.abs(b.x-W/2)<Math.abs(a.x-W/2)?b:a)}},

{k:'breath',noauto:1,
init:()=>({t:0}),draw(t,dt){st.t+=dt;const q=st.t%10,i=q<4,k=i?q/4:1-(q-4)/6,e=(1-Math.cos(k*Math.PI))/2;sky('#8f3f86','#f28a8f');c.fillStyle='#3c6e8f';c.fillRect(0,H*.74,W,H);const x=W/2,y=H*.55,r=H*(.17+.17*e);glow(x,y,r*2,'255,225,190',.3+e*.4);ell(x,H*.8,r*1.2,H*.035,'#2c5672');
for(const[n,s,f]of[[12,1,'#f7b5c4'],[12,.78,'#fbd3d9'],[8,.52,'#fff1ea']])for(let j=0;j<n;j++){c.save();c.translate(x,y);c.rotate(j/n*TAU+(s<1?.26:0));c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.27*s,-r*.5*s,0,-r*s);c.quadraticCurveTo(-r*.27*s,-r*.5*s,0,0);c.fill();c.strokeStyle='#d9708a55';c.lineWidth=1;c.stroke();c.restore()}circ(x,y,r*.17,'#ffcf4a');word(i?L('ein','in'):L('aus','out'),x,H*.93,24,'#fff')},down(){}},

{k:'shadow',
init:()=>({x:.36}),cat(x,y,s,f,e){c.fillStyle=f;c.beginPath();c.ellipse(x,y-s*.36,s*.3,s*.36,0,0,TAU);c.fill();circ(x,y-s*.85,s*.23,f);const ear=(z,g)=>{c.fillStyle=g;for(const q of[-1,1]){c.beginPath();c.moveTo(x+q*s*.04,y-s*1.03);c.lineTo(x+q*s*.2,y-s*(1.03+.27*z));c.lineTo(x+q*s*.225,y-s*.87);c.fill()}};ear(1,f);c.strokeStyle=f;c.lineWidth=s*.06;c.lineCap='round';c.beginPath();c.moveTo(x+s*.25,y-s*.08);c.quadraticCurveTo(x+s*.75,y,x+s*.62,y-s*.45);c.stroke();if(e){ear(.5,'#f4a6a0');circ(x-s*.08,y-s*.88,s*.035,'#111');circ(x+s*.08,y-s*.88,s*.035,'#111');circ(x,y-s*.78,s*.035,'#e0675d')}},
draw(t,dt){if(auto){auto+=dt;st.x=mix(st.x,.07,dt*1.3);if(auto>4)auto=0}const lx=st.x*W,mx=W*.5,fl=H*.84,s=H*.13,d=cl((mx-lx)/W,.09,.45),k=.65/d-.47;sky('#4a2b78','#6b3f93');glow(lx,fl-H*.17,W*.95,'255,196,92',.85);
c.save();c.beginPath();c.rect(0,0,W,fl);c.clip();c.globalAlpha=.88;const X=mx+(W*.78-mx)*cl(k/3);this.cat(X,fl+s*k*.05,s*k,'#1d0f36');if(k>2.2)for(const q of[-.09,.09])circ(X+q*s*k,fl-s*k*.86,s*k*.04,'#ffb648');c.restore();c.fillStyle='#26133f';c.fillRect(0,fl,W,H);c.fillStyle='#8a5a34';c.fillRect(0,fl-6,W,12);this.cat(mx,fl-6,s,'#e8a35c',1);
c.fillStyle='#e0523a';c.fillRect(lx-15,fl-24,30,18);c.fillStyle='#ffe9a8';c.beginPath();c.moveTo(lx,fl-H*.17-8);c.quadraticCurveTo(lx+20,fl-40,lx,fl-24);c.quadraticCurveTo(lx-20,fl-40,lx,fl-H*.17-8);c.fill();word('↔',lx,fl+24,24,'#ffe9a8')},
down(x){this.move(x)},move(x){if(P.on){auto=0;st.x=cl(x/W,.05,.41)}}},

{k:'faces',
init:()=>({m:-.9,o:-.9}),face(x,y,r,m,f,sh,h,d){c.fillStyle=h;c.fillRect(x-r*1.05,y+r*.95,r*2.1,H);circ(x-r*.75,y+r*1.25,r*.32,h);circ(x+r*.75,y+r*1.25,r*.32,h);circ(x,y-r*.13,r*1.08,h);circ(x,y,r,sh);circ(x-r*.05,y-r*.02,r*.94,f);c.strokeStyle='#33141f';c.lineCap='round';c.lineWidth=r*.07;const e=r*.36,q=x+d*r*.14;for(const s of[-1,1]){circ(q+s*e,y-r*.08,r*.075,'#33141f');c.beginPath();c.moveTo(q+s*(e+r*.17),y-r*(.33+m*.02));c.lineTo(q+s*(e-r*.17),y-r*(.3+m*.1));c.stroke()}c.beginPath();c.moveTo(q-r*.32,y+r*(.45-m*.1));c.quadraticCurveTo(q,y+r*(.45+m*.32),q+r*.32,y+r*(.45-m*.1));c.stroke();if(m>.2)for(const s of[-1,1])circ(q+s*r*.56,y+r*.25,r*.13*m,'#f0705a88')},
draw(t,dt){if(auto){auto+=dt;st.m=cl(st.m+dt*.7,-1,1);if(auto>4)auto=0}st.o+=(st.m-st.o)*dt*1.1;const g=(st.o+1)/2;sky(col('#5a2a4a','#ff9e6b',g),col('#8f4a5a','#ffd9a0',g));glow(W/2,H*.35,H*.7,'255,240,190',g*.6);const r=Math.min(W*.17,H*.22);this.face(W*.27,H*.52,r,st.m,'#f3c19c','#d9a07a','#24556b',1);this.face(W*.73,H*.52,r,st.o,'#b9784f','#97593a','#2b1a20',-1);word(L('du','you'),W*.27,H*.94,18,'#fff');word(L('die anderen','the others'),W*.73,H*.94,18,'#fff')},
down(){},move(x){if(P.on){auto=0;st.m=cl(st.m+(x-P.px)/W*3.2,-1,1)}}},

{k:'scales',
init:()=>({a:.3,l:[['Absicht!','On purpose!'],['Immer!','Always!'],['Typisch!','Typical!'],['Unmöglich!','Outrageous!']].map((a,i)=>({a,i,v:0}))}),
draw(t,dt){const n=st.l.filter(o=>!o.off).length;st.a+=(n*.075-st.a)*dt*2.4;const g=1-st.a/.3;sky(col('#5c5a86','#7fb7c9',g),col('#b58aa0','#fbe6b8',g));if(auto){auto+=dt;if(!n)auto=0;else if(auto>1.6){[...st.l].reverse().find(o=>!o.off).off=1;auto=1}}
c.fillStyle='#3b3558';c.fillRect(0,H*.88,W,H);const u=Math.min(W*.92,H*1.15),x=W/2,y=H*.27,arm=u*.31,q=u*.13;c.fillStyle='#e8a317';c.fillRect(x-u*.013,y,u*.026,H*.6);c.beginPath();c.moveTo(x-u*.14,H*.88);c.quadraticCurveTo(x,H*.8,x+u*.14,H*.88);c.fill();
c.save();c.translate(x,y);c.rotate(st.a);c.fillStyle='#ffcf4a';c.fillRect(-arm,-u*.012,arm*2,u*.024);c.restore();circ(x,y,u*.03,'#fff4d6');
for(const s of[-1,1]){const px=x+Math.cos(st.a)*arm*s,py=y+Math.sin(st.a)*arm*s,by=py+H*.33;c.strokeStyle='#fff4d6';c.lineWidth=2;c.beginPath();c.moveTo(px-q,by);c.lineTo(px,py);c.lineTo(px+q,by);c.stroke();circ(px,py,4,'#fff4d6');
c.fillStyle='#e8f1f2';c.beginPath();c.moveTo(px-q*.55,by-1);c.lineTo(px-q*.08,by-1);c.lineTo(px-q*.2,by-q*.32);c.lineTo(px-q*.1,by-q*.62);c.lineTo(px-q*.62,by-q*.62);c.fill();c.beginPath();c.moveTo(px+q*.05,by-1);c.lineTo(px+q*.55,by-1);c.lineTo(px+q*.6,by-q*.5);c.lineTo(px+q*.18,by-q*.42);c.fill();c.strokeStyle='#2f8f9d';c.lineWidth=3;c.beginPath();c.moveTo(px-q*.6,by-q*.5);c.lineTo(px-q*.13,by-q*.5);c.stroke();
c.fillStyle='#ffcf4a';c.beginPath();c.moveTo(px-q*1.15,by);c.quadraticCurveTo(px,by+q*.65,px+q*1.15,by);c.fill();word(s<0?L('ich','me'):L('du','you'),px,by+q*.62+12,18,'#fff');
if(s>0)for(const o of st.l){o.x=px+(o.i%2?6:-6);o.y=by-q*.62-16-o.i*31;if(o.off)o.v+=dt;if(o.v>1.2)continue;c.save();c.globalAlpha=1-o.v/1.2;c.translate(o.x+o.v*90,o.y-o.v*70);c.rotate((o.i%2?.05:-.04)+o.v*.8);c.font='700 15px "DM Sans",system-ui,"PingFang SC","Noto Sans CJK SC"';const w=Math.max(c.measureText(L(...o.a)).width+22,q*1.5);c.fillStyle='#c8321f';c.fillRect(-w/2,-14,w,28);word(L(...o.a),0,1,15,'#fff');c.restore()}}},
down(x,y){const o=near(st.l,x,y,70);if(o)o.off=1}},

{k:'stones',
init:()=>({y:1,l:[[-.17,0],[-.06,0],[.05,0],[.16,0],[-.11,1],[0,1],[.1,1]].map((a,i)=>({a,i,v:0}))}),
draw(t,dt){const n=st.l.filter(o=>!o.off).length;if(auto){auto+=dt;if(!n)auto=0;else if(auto>1.6){const o=[...st.l].reverse().find(o=>!o.off);o.off=1;auto=1}}st.y+=(n/7-st.y)*dt*1.8;const g=1-st.y,u=Math.min(W*.95,H*1.2),wl=H*.63;sky(col('#5d8ba0','#ffb870',g),col('#a9c5c9','#ffe9b8',g),wl);circ(W*.76,H*.42-g*H*.08,H*.07,col('#dce9e6','#fff6cf',g));hill(H*.55,H*.04,7,col('#4a7584','#c97f5a',g));c.fillStyle='#14707c';c.fillRect(0,wl,W,H);
const x=W/2,y=wl-u*.075+st.y*u*.085+Math.sin(t*1.2)*3;
for(const o of st.l){const[a,b]=o.a,r=u*.05;o.x=x+a*u;o.y=y-r*.2-b*r*1.5;if(o.off){o.v+=dt;const d=o.a[0]<0?-1:1;o.dx=x+a*u+d*Math.min(1,o.v)*u*.34;o.dy=o.v<1?o.y-Math.sin(o.v*Math.PI)*u*.2+o.v*(wl-o.y):wl+(o.v-1)*H*.2}else{o.dx=o.x;o.dy=o.y}if(o.dy<H+50){ell(o.dx,o.dy+2,r*1.08,r*.85,'#39444d');ell(o.dx-r*.12,o.dy-r*.1,r*.88,r*.66,'#75828c');}
if(o.off&&o.v>1&&o.v<2){c.strokeStyle=`rgba(255,255,255,${2-o.v})`;c.lineWidth=2;c.beginPath();c.ellipse(o.dx,wl+6,(o.v-1)*60,(o.v-1)*12,0,0,TAU);c.stroke()}}
c.fillStyle='#b5462c';c.beginPath();c.moveTo(x-u*.34,y-u*.03);c.quadraticCurveTo(x,y+u*.05,x+u*.34,y-u*.03);c.quadraticCurveTo(x+u*.25,y+u*.14,x+u*.14,y+u*.14);c.lineTo(x-u*.14,y+u*.14);c.quadraticCurveTo(x-u*.25,y+u*.14,x-u*.34,y-u*.03);c.fill();c.strokeStyle='#f2c14e';c.lineWidth=u*.014;c.beginPath();c.moveTo(x-u*.34,y-u*.03);c.quadraticCurveTo(x,y+u*.05,x+u*.34,y-u*.03);c.stroke();
c.fillStyle='#0f5c68e0';c.beginPath();c.moveTo(0,H);for(let q=0;q<=W+8;q+=8)c.lineTo(q,wl+Math.sin(q/38+t*1.3)*4);c.lineTo(W,H);c.fill();c.fillStyle='#0b4751';c.beginPath();c.moveTo(0,H);for(let q=0;q<=W+8;q+=8)c.lineTo(q,H*.8+Math.sin(q/50-t)*5);c.lineTo(W,H);c.fill()},
down(x,y){const o=near(st.l,x,y,70);if(o)o.off=1}},

{k:'sail',
init:()=>({s:-.8,w:.8,g:.8,n:0,v:0,o:0,no:0}),
draw(t,dt){st.n+=dt;if(st.n>7){st.n=0;st.g=-Math.sign(st.g)*(.45+Math.random()*.5)}st.w+=(st.g-st.w)*dt*.9;if(auto){auto+=dt;st.s+=(st.w-st.s)*dt*1.6;if(auto>9)auto=0}const m=cl(1-Math.abs(st.s-st.w)*1.15);st.v+=(m-st.v)*dt*1.5;if(!calm)st.o+=st.v*dt*Math.sign(st.w)*70;st.no=cl(st.no-dt*.7);const g=st.v,wl=H*.7;sky(col('#6f93a8','#3fa7dc',g),col('#c9d3d4','#fdf0c4',g),wl);circ(W*.2,H*.27,H*.06,col('#dde3dc','#ffe27a',g));
const sh=(k,y,h,f,z)=>{c.fillStyle=f;c.beginPath();c.moveTo(0,wl);for(let x=0;x<=W+8;x+=8)c.lineTo(x,y+Math.sin((x+st.o*k)/z)*h);c.lineTo(W,wl);c.fill()};sh(.25,H*.62,H*.045,col('#7e9a9c','#8cc7a0',g),90);sh(.6,H*.67,H*.03,col('#5f8380','#4f9f6b',g),60);
c.lineCap='round';c.lineWidth=3;for(let i=0;i<9;i++){const d=Math.sign(st.w)||1,q=((t*.28*(calm?0:1)+i*.37)%1),x=d>0?q*(W+160)-120:W+120-q*(W+160),y=H*(.13+((i*.618)%1)*.42),l=34+46*Math.abs(st.w);c.strokeStyle=`rgba(255,255,255,${Math.sin(q*Math.PI)*.75})`;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*d*.6,y-7,x+l*d,y+2);c.stroke()}
c.fillStyle='#17657a';c.fillRect(0,wl,W,H);const u=Math.min(W*.8,H),x=W/2,y=wl+Math.sin(t*1.5)*3,ln=st.w*g*.14;c.save();c.translate(x,y);c.rotate(ln);const mh=u*.52;c.fillStyle='#6b4226';c.fillRect(-u*.01,-mh,u*.02,mh);
c.fillStyle='#fffaf0';const b=st.s*u*.3,f=.45+g*.55;c.beginPath();c.moveTo(0,-mh*.97);c.bezierCurveTo(b*.7*f,-mh*.8,b*1.35*f,-mh*.4,b*.95,-mh*.17);c.lineTo(0,-mh*.17);c.fill();c.fillStyle='#e8a317';c.beginPath();c.arc(b*.42,-mh*.42,Math.min(u*.045,Math.abs(b)*.32),0,TAU);c.fill();c.strokeStyle='#6b4226';c.lineWidth=u*.014;c.beginPath();c.moveTo(0,-mh*.16);c.lineTo(b,-mh*.16);c.stroke();circ(b,-mh*.16,11,'#ffcf4a');
c.fillStyle='#c9482e';c.beginPath();c.moveTo(-u*.24,-u*.035);c.lineTo(u*.24,-u*.035);c.quadraticCurveTo(u*.18,u*.08,u*.1,u*.08);c.lineTo(-u*.1,u*.08);c.quadraticCurveTo(-u*.18,u*.08,-u*.24,-u*.035);c.fill();c.restore();
c.fillStyle='#1d7f93';c.beginPath();c.moveTo(0,H);for(let q=0;q<=W+8;q+=8)c.lineTo(q,wl+10+Math.sin((q+st.o*1.6)/34)*5);c.lineTo(W,H);c.fill();c.fillStyle='#125062';c.beginPath();c.moveTo(0,H);for(let q=0;q<=W+8;q+=8)c.lineTo(q,H*.83+Math.sin((q+st.o*2.2)/46)*6);c.lineTo(W,H);c.fill();
word(g>.62?L('Fahrt!','Moving!'):L('Das Segel passt noch nicht','The sail doesn’t fit yet'),W/2,H*.92,18,'#fff');if(st.no)word(L('Der Wind hört nicht auf dich.','The wind doesn’t listen to you.'),W/2,H*.1,18,`rgba(20,50,60,${cl(st.no*2)})`)},
down(x,y){if(y<H*.24)st.no=1},move(x){if(P.on){auto=0;st.s=cl(st.s+(x-P.px)/W*3,-1,1)}}},

{k:'hats',
init:()=>({l:[['mein Alter','my age','#2f8f9d'],['mein Ruf','my name','#e8a317'],['mein Beruf','my job','#c9482e'],['meine Meinung','my opinion','#6a4a9c'],['meine Rolle','my role','#2f6d4a']].map((a,i)=>({a,i,v:0}))}),
draw(t,dt){const n=st.l.filter(o=>!o.off).length;st.g=(st.g??0)+(1-n/5-(st.g??0))*dt*2;const g=st.g;sky(col('#8b7a6b','#7cc8e8',g),col('#c9b79c','#fff3c9',g));if(auto){auto+=dt;if(!n)auto=0;else if(auto>1.6){[...st.l].reverse().find(o=>!o.off).off=1;auto=1}}const r=Math.min(W*.19,H*.17),x=W/2,y=H*.7;glow(x,y,r*4,'255,240,170',g*.8);hill(H*.9,H*.02,5,col('#8a7a5c','#6fb56a',g));
c.fillStyle='#24556b';c.beginPath();c.moveTo(x-r*1.5,H);c.quadraticCurveTo(x-r*1.4,y+r*.95,x,y+r*.9);c.quadraticCurveTo(x+r*1.4,y+r*.95,x+r*1.5,H);c.fill();c.fillStyle='#d49a6e';c.fillRect(x-r*.28,y+r*.7,r*.56,r*.45);circ(x-r*1.0,y+r*.1,r*.2,'#e0a97d');circ(x+r*1.0,y+r*.1,r*.2,'#e0a97d');circ(x,y,r,'#f0bd92');c.fillStyle='#5b3a24';c.beginPath();c.arc(x,y-r*.12,r*1.02,Math.PI*1.08,Math.PI*1.92);c.quadraticCurveTo(x,y-r*.75,x-r*.95,y-r*.4);c.fill();
const e=n?0:1;st.e=(st.e??0)+(e-(st.e??0))*dt*3;for(const s of[-1,1]){ell(x+s*r*.36,y-r*.02,r*.17,r*.17*st.e+.5,'#fff');if(st.e>.2)circ(x+s*r*.36,y-r*.02,r*.09*st.e,'#2b2620')}c.strokeStyle='#7a3b2a';c.lineCap='round';c.lineWidth=r*.07;c.beginPath();c.moveTo(x-r*.3,y+r*.45);c.quadraticCurveTo(x,y+r*(.45+.3*g),x+r*.3,y+r*.45);c.stroke();
for(const o of st.l){const h=r*.58,w=r*(1.28-o.i*.07);o.x=x;o.y=y-r*.18-o.i*h*1.02;if(o.off)o.v+=dt;if(o.v>1.4)continue;const d=o.i%2?1:-1;c.save();c.globalAlpha=cl(1.5-o.v);c.translate(o.x+o.v*W*.32*d,o.y-Math.sin(cl(o.v/1.4)*Math.PI*.7)*H*.16);c.rotate(o.v*1.3*d);c.fillStyle=o.a[2];c.beginPath();c.moveTo(-w*.74,0);c.lineTo(-w*.64,-h);c.quadraticCurveTo(0,-h*1.22,w*.64,-h);c.lineTo(w*.74,0);c.fill();ell(0,0,w*1.12,h*.2,o.a[2]);c.fillStyle='#0003';c.fillRect(-w*.72,-h*.18,w*1.44,h*.1);word(L(o.a[0],o.a[1]),0,-h*.56,Math.min(15,r*.2),'#fff');c.restore()}},
down(){const o=[...st.l].reverse().find(o=>!o.off);if(o)o.off=1}},

{k:'bread',
init:()=>({n:0,f:0}),draw(t,dt){sky('#f2b134','#f7d27a');if(auto){auto+=dt;if(auto>1.6){st.n++;auto=1}if(st.n>9)auto=0}st.f+=cl(cl(st.n,0,9)-st.f,-1,dt*2);const N=[['Sonne','sun'],['Regen','rain'],['Bäuerin','farmer'],['Müller','miller'],['Bäcker','baker'],['Fahrerin','driver'],['Hefe','yeast'],['Erde','soil'],['Käfer','beetle']],x=W/2,y=H*.55,rx=Math.min(W*.39,330),ry=H*.33,p=N.map((_,i)=>[x+Math.sin(i/9*TAU)*rx,y-Math.cos(i/9*TAU)*ry]);
const ln=(a,b,k,f,w)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(mix(a[0],b[0],k),mix(a[1],b[1],k));c.stroke()};if(st.f>=9){st.g=cl((st.g||0)+dt*.6);for(let i=0;i<9;i++)for(const s of[2,3,4])ln(p[i],p[(i+s)%9],st.g,'#fff8',1.5)}
p.forEach((q,i)=>{const k=cl(st.f-i);if(k)ln([x,y],q,k,'#a8321c',3)});const u=Math.min(W,H)*.15;c.fillStyle='#7b431b';c.beginPath();c.ellipse(x,y+4,u*1.25,u*.72,0,0,TAU);c.fill();ell(x,y-3,u*1.22,u*.66,'#c97b34');ell(x-u*.15,y-u*.18,u*.9,u*.35,'#e39a4c');c.strokeStyle='#f9dfae';c.lineWidth=u*.09;c.lineCap='round';for(const d of[-.55,0,.55]){c.beginPath();c.moveTo(x+u*(d-.12),y-u*.38);c.lineTo(x+u*(d+.12),y+u*.12);c.stroke()}
p.forEach((q,i)=>{const k=cl((st.f-i-.6)*2.5),r=mix(9,Math.min(W*.098,46),k);circ(q[0],q[1]+3,r,'#7a4a1066');circ(q[0],q[1],r,k?'#fff8e4':'#d99420');if(k>.8)word(L(...N[i]),q[0],q[1],W<500?13:16,'#5c3a12')})},down(){st.n=Math.min(9,st.n+1)}},

{k:'candles',
init:()=>({l:Array.from({length:9},(_,i)=>({i,k:i===4?1:0,off:i===4,h:[.2,.27,.17,.24,.3,.19,.26,.22,.16][i]}))}),
draw(t,dt){const n=st.l.filter(o=>o.off).length,g=(n-1)/8;st.g=mix(st.g??0,g,dt*2);sky(col('#1b0f17','#a8452c',st.g),col('#3a1a1c','#e98a45',st.g));if(auto){auto+=dt;const o=st.l.filter(o=>!o.off).sort((a,b)=>Math.abs(a.i-4)-Math.abs(b.i-4))[0];if(!o)auto=0;else if(auto>1.6){o.off=1;auto=1}}c.fillStyle=col('#24110f','#7a3320',st.g);c.fillRect(0,H*.82,W,H);
const s=W/9.6,w=Math.min(s*.62,46);for(const o of st.l){const x=W/2+(o.i-4)*s,b=H*(o.i%2?.88:.82),h=H*o.h*1.25;o.x=x;o.y=b-h/2;if(o.off)o.k=cl(o.k+dt*1.5);const ty=b-h;if(o.k)glow(x,ty-w*.7,H*.3*o.k,'255,200,110',.5*o.k);ell(x,b,w*.8,w*.2,'#0004');c.fillStyle=col('#6d5c55','#fff0d2',o.k);c.fillRect(x-w/2,ty,w,h);ell(x,b,w/2,w*.13,col('#6d5c55','#fff0d2',o.k));c.fillStyle='#0002';c.fillRect(x+w*.18,ty,w*.32,h);ell(x,ty,w/2,w*.13,col('#85736b','#fffaf0',o.k));c.strokeStyle='#2a1a14';c.lineWidth=2.5;c.beginPath();c.moveTo(x,ty);c.lineTo(x,ty-w*.22);c.stroke();
if(o.k){const f=(1+Math.sin(t*7+o.i*2)*.06)*o.k*w*1.05,d=Math.sin(t*3+o.i)*w*.05;for(const[z,q]of[[1,'#ff9d2e'],[.6,'#fff3b0']]){c.fillStyle=q;c.beginPath();c.moveTo(x+d*2,ty-w*.12-f*z);c.quadraticCurveTo(x+w*.36*z,ty-f*.3,x,ty-w*.12);c.quadraticCurveTo(x-w*.36*z,ty-f*.3,x+d*2,ty-w*.12-f*z);c.fill()}}}},
down(x,y){const o=st.l.filter(o=>!o.off).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(o&&Math.abs(o.x-x)<W/7)o.off=1}},

{k:'above',
init:()=>({z:0,s:Array.from({length:130},()=>[Math.random(),Math.random(),Math.random()])}),draw(t,dt){if(auto){auto+=dt;st.z=cl(st.z+dt*.17);if(st.z>=1)auto=0}const z=st.z,s=Math.exp(-z*6.1),b=H*.3*s,n=cl((z-.5)*2.6),R=b*400,x=W/2,gy=mix(H*.72,H*.55-H*.2,cl((z-.72)/.28));sky(col('#58b7ea','#050d20',n),col('#d9f1fb','#0f2547',n));for(const q of st.s)circ(q[0]*W,q[1]*H,q[2]*1.8,`rgba(255,255,255,${n*(.4+q[2]*.6)})`);
if(n>0)glow(x,gy+R,R*1.25,'120,200,255',n*.5);circ(x,gy+R,R,col('#6fb56a','#2f7fc4',(z-.68)*5));if(z>.66){c.save();c.beginPath();c.arc(x,gy+R,R,0,TAU);c.clip();c.globalAlpha=cl((z-.66)*6);for(const[a,d,e,f]of[[-.35,.45,.42,.3],[-.1,.95,.25,.42],[.5,.6,.38,.24],[.55,1.3,.3,.3],[-.6,1.4,.3,.18],[.05,.12,.5,.13]])ell(x+a*R,gy+d*R,e*R,f*R,'#4f9f5b');c.globalAlpha=.5;for(const[a,d]of[[-.3,.75],[.4,1.05],[0,1.55]])ell(x+a*R,gy+d*R,R*.42,R*.05,'#fff');c.restore();c.fillStyle='#020a1a55';c.beginPath();c.arc(x,gy+R,R,-1.1,1.95);c.arc(x-R*.35,gy+R*.72,R*1.0,1.6,-.75,true);c.fill()}
const T=(q,h)=>{const X=x+q*b,h2=h*b;if(h2<1.2||X<-h2||X>W+h2)return;c.fillStyle='#6b4226';c.fillRect(X-h2*.06,gy-h2*.4,h2*.12,h2*.42);circ(X,gy-h2*.65,h2*.34,'#2f7d48')},O=(q,h,f)=>{const X=x+q*b,h2=h*b;if(h2<1.2||X<-2*h2||X>W+2*h2)return;c.fillStyle='#fbf3e2';c.fillRect(X-h2*.5,gy-h2*.6,h2,h2*.62);c.fillStyle=f;c.beginPath();c.moveTo(X-h2*.62,gy-h2*.58);c.lineTo(X,gy-h2*1.1);c.lineTo(X+h2*.62,gy-h2*.58);c.fill();c.fillStyle='#355d7a';c.fillRect(X-h2*.12,gy-h2*.38,h2*.24,h2*.4)};
const v=cl((.8-z)*9);if(v){c.globalAlpha=v;for(const q of[-52,-41,-33,-22,-12,9,21,30,43,58])T(q,8+q%4);for(const[q,h,f]of[[-6,5,'#d4452b'],[14,6,'#c2572f'],[-17,5.5,'#a83a2a'],[25,5,'#d4452b'],[-28,6,'#c2572f'],[36,7,'#a83a2a']])O(q,h,f);const k=26*b;if(k>2){c.fillStyle='#d8dde0';c.fillRect(x+5*b,gy-k*.35,b*3,k*.36);c.fillStyle='#4c6272';c.beginPath();c.moveTo(x+4.6*b,gy-k*.34);c.lineTo(x+6.5*b,gy-k*.62);c.lineTo(x+8.4*b,gy-k*.34);c.fill()}
c.fillStyle='#e3cf9f';c.beginPath();c.moveTo(x-b*1.2,gy);c.lineTo(x+b*1.2,gy);c.lineTo(x+b*3.2,gy+b*2);c.lineTo(x-b*3.2,gy+b*2);c.fill();c.globalAlpha=1}
if(b>1){ell(x,gy+b*.55,b*.72,b*.14,'#0003');ell(x,gy+b*.1,b*.66,b*.52,'#59636b');ell(x-b*.09,gy+b*.02,b*.54,b*.4,'#87929a');ell(x-b*.2,gy-b*.12,b*.25,b*.14,'#a9b3b9')}else if(z>.55){c.strokeStyle=`rgba(255,255,255,${cl((z-.55)*8)})`;c.lineWidth=2;c.beginPath();c.arc(x,gy,9,0,TAU);c.stroke();word(L('hier','here'),x,gy-24,15,'#fff')}
c.fillStyle='#0006';c.fillRect(W*.2,H-20,W*.6,6);circ(W*(.2+.6*z),H-17,11,'#ffcf4a')},down(){},move(x){if(P.on){auto=0;st.z=cl(st.z+(x-P.px)/W*1.3)}}},

{k:'stars',
init:()=>({d:0,s:Array.from({length:230},(_,i)=>{const b=i<120,x=Math.random();return[x,b?.62-x*.5+(Math.random()+Math.random()-1)*.2:Math.random()*.75,Math.random(),Math.random()*.6]})}),draw(t,dt){if(auto){st.d+=dt*.22;if(st.d>=1)auto=0}if(P.on)st.d+=dt*.28;st.d=cl(st.d);const d=st.d,e=cl(d*2),n=cl(d*2-1);sky(n?col('#6a4a86','#060b20',n):col('#4fb0e6','#6a4a86',e),n?col('#ff9a62','#1d2c58',n):col('#dff4fb','#ff9a62',e),H*.8);const sy=mix(H*.25,H*.9,e);glow(W*.7,sy,H*.45,'255,225,150',.8*(1-n));circ(W*.7,sy,H*.07,'#ffe27a');
if(n>0){c.save();c.translate(W/2,H*.37);c.rotate(-Math.atan2(H*.5,W));c.scale(1,.2);glow(0,0,W*.75,'170,180,255',n*.35);c.restore();for(const s of st.s){const a=cl((n-s[3])*3)*(.55+.45*Math.sin(t*1.5+s[2]*40));circ(s[0]*W,s[1]*H,.7+s[2]*1.9,`rgba(255,250,230,${a})`)}}
hill(H*.74,H*.05,6,col('#6fae8a','#101a38',d*1.2));hill(H*.83,H*.04,5,col('#3d8a60','#0a1129',d*1.2),2);const x=W*.3,y=H*.83,u=H*.05;c.fillStyle=col('#f6ecd8','#1b2340',d*1.2);c.fillRect(x,y-u,u*1.6,u*1.3);c.fillStyle=col('#c9482e','#141a33',d*1.2);c.beginPath();c.moveTo(x-u*.2,y-u);c.lineTo(x+u*.8,y-u*1.9);c.lineTo(x+u*1.8,y-u);c.fill();c.fillStyle=`rgba(255,207,74,${cl((d-.4)*3)*(1-cl((d-.88)*9))})`;c.fillRect(x+u*.55,y-u*.6,u*.5,u*.5)},down(){auto=0}},

{k:'sunflower',
init:()=>({x:.14,h:.14}),
flower(x,y,s,a,lean){c.strokeStyle='#2f6d4a';c.lineWidth=s*.13;c.lineCap='round';c.beginPath();c.moveTo(x,H+10);c.quadraticCurveTo(x-lean*s*.2,(y+H)/2,x+lean*s*.35,y);c.stroke();for(const d of[-1,1]){c.save();c.translate(x-lean*s*.05,mix(y,H,d<0?.5:.66));c.rotate(d*.5);c.fillStyle=d<0?'#3f8a5c':'#357a50';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*s*.5,-s*.5,d*s*1.1,-s*.1);c.quadraticCurveTo(d*s*.5,s*.25,0,0);c.fill();c.restore()}
c.save();c.translate(x+lean*s*.35,y);c.rotate(lean*.45);c.scale(1-Math.abs(lean)*.35,1);for(const[n,k,f,o]of[[16,1.12,'#d98a12',.2],[16,1,'#f6b93b',0]])for(let i=0;i<n;i++){c.save();c.rotate(i/n*TAU+o);c.fillStyle=f;c.beginPath();c.moveTo(0,-s*.35);c.quadraticCurveTo(s*.24*k,-s*.75*k,0,-s*1.05*k);c.quadraticCurveTo(-s*.24*k,-s*.75*k,0,-s*.35);c.fill();c.restore()}
circ(0,0,s*.52,'#5a3517');for(let i=0;i<70;i++){const q=i*2.39996,r=s*.056*Math.sqrt(i);circ(Math.cos(q)*r,Math.sin(q)*r,s*.026,i<22?'#8a5a2a':'#c98a35')}c.restore()},
draw(t,dt){if(auto){auto+=dt;st.x=cl(st.x+dt*.14,.1,.9);if(st.x>=.9)auto=0}st.h+=(st.x-st.h)*dt*1.1;const up=Math.sin(cl((st.x-.02)/.96)*Math.PI),sx=st.x*W,sy=mix(H*.6,H*.17,up);sky(col('#e58a5a','#4fb0e6',up*1.1),col('#ffd08a','#e6f5ee',up),H*.85);glow(sx,sy,H*.42,'255,236,160',.95);circ(sx,sy,H*.07,'#ffe27a');hill(H*.72,H*.03,5,'#7fb87a');hill(H*.82,H*.03,6,'#4d9560',2);const f=(st.h-.5)*2;for(const[x,y,s]of[[.12,.7,.05],[.27,.73,.055],[.74,.72,.055],[.89,.69,.05]])this.flower(W*x,H*y,H*s,0,cl((st.h*W-W*x)/W*2.4,-1,1));this.flower(W*.5,H*.53,Math.min(H*.19,W*.24),0,f)},
down(x){this.move(x)},move(x){if(P.on){auto=0;st.x=cl(x/W,.08,.92)}}}
];
