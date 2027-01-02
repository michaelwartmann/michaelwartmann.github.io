// Steam over a photo: steam(canvas, [[x,y,width]...]) with positions as fractions of the picture.
window.steam=(c,src)=>{if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const g=c.getContext("2d"),P=[];let on=false,last=0,raf=0;
 const puff=document.createElement("canvas");puff.width=puff.height=64;{const p=puff.getContext("2d"),r=p.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(255,250,242,1)");r.addColorStop(.5,"rgba(255,250,242,.4)");r.addColorStop(1,"rgba(255,250,242,0)");p.fillStyle=r;p.fillRect(0,0,64,64)}
 const size=()=>{const b=c.getBoundingClientRect();c.width=b.width;c.height=b.height};
 const draw=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;const W=c.width,H=c.height;
  for(const[x,y,w]of src)if(Math.random()<dt*9)P.push({x:x+(Math.random()-.5)*w,y,a:0,l:3.2+Math.random()*1.6,s:.03+Math.random()*.03,p:Math.random()*6.3});
  g.clearRect(0,0,W,H);
  for(let i=P.length;i--;){const q=P[i];q.a+=dt;if(q.a>q.l){P.splice(i,1);continue}const k=q.a/q.l,r=(q.s+k*.11)*W,X=(q.x+Math.sin(q.p+q.a*1.3)*.022*k*2)*W,Y=(q.y)*H-k*.42*H;
   g.globalAlpha=Math.sin(Math.PI*k)*.13;g.drawImage(puff,X-r,Y-r*1.25,2*r,2.5*r)}
  raf=on?requestAnimationFrame(draw):0};
 addEventListener("resize",size);size();
 new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on&&!raf){size();last=performance.now();raf=requestAnimationFrame(draw)}}).observe(c)};
