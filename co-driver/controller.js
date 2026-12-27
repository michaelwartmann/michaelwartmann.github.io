/* The co-driver: one general controller. It is given a list and nothing about the process:
     { mvs:[{lo,hi,speed}], cvs:[{lo,hi,target,tol}] }
   lo/hi: limits, speed: most a handle may move per look, tol: how close to the target is good enough.
   Every look: c.look(y,u) with the measurements and the handles as they are now. It answers with a stage
   (0 watching, 1 suggesting, 2 steering), where it would put the handles, and, when it steers, the next move.
   Inside: a step-response model (how much of a move arrives how long after), learned with a Kalman filter. */
const BINS=[[1,1],[2,2],[3,4],[5,6],[7,9],[10,14],[15,22],[23,35],[36,60]],NB=BINS.length,L=60,T=36,BL=[0,6],PRI=[.35,.35,.4,.4,.4,.35,.2,.1,.05],CHK=[1,2,3,4,6,8,11,15,20,27,36],HOR=[5,12,24],FG=.015;
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
export class CoDriver{
  constructor(list){
    this.setList(list);const m=this.m=list.mvs.length,p=this.p=list.cvs.length,n=this.n=m*NB;
    this.k=0;this.u=[];this.y=[];this.stage=0;this.allowed=false;this.care=.35;this.good=null;this.calm=0;this.seen=null;this.why='';this.steerFor=0;this.bad=0;this.back=null;this.moved=new Float64Array(m);this.alone=new Float64Array(m);this.lastMove=-99;this.last=list.mvs.map(()=>-1);
    this.cv=list.cvs.map(()=>{const P=new Float64Array((n+1)**2);for(let i=0;i<n;i++)P[i*(n+2)]=PRI[i%NB]**2;P[n*(n+2)]=4;return{th:new Float64Array(n+1),P,r2:1e-4,e0:0,e1:0,w:0,skill:0,past:[],loud:0,out:0,err:0}});
    this.snap=[];
  }
  setList(l){const old=this.list;this.list=l;this.R=l.cvs.map(c=>c.hi-c.lo);if(old&&l.cvs.some((c,i)=>Math.abs(c.target-old.cvs[i].target)>c.tol*.5)){this.good=null;this.calm=0;this.steerFor=0}}
  nu(i,x){const v=this.list.mvs[i];return(x-v.lo)/(v.hi-v.lo)}
  /* features at look k+t, with the handles held at the last value for looks that have not happened yet */
  phi(k){const f=new Float64Array(this.n+1),U=this.u,last=U.length-1;for(let i=0;i<this.m;i++)for(let b=0;b<NB;b++){let s=0;const[a,z]=BINS[b];for(let j=a;j<=z;j++)s+=U[clip(k-j+1,0,last)][i];f[i*NB+b]=s/(z-a+1)}f[this.n]=1;return f}
  dot(a,b){let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s}
  look(yRaw,uRaw){
    const{m,p,n}=this,N=n+1,li=this.list,k=this.k,y=yRaw.map((v,c)=>(v-li.cvs[c].lo)/this.R[c]),u=uRaw.map((v,i)=>this.nu(i,v));
    if(!k)this.cv.forEach((c,i)=>c.th[n]=y[i]);
    const pu=this.u[k-1];this.u.push(u);const h=k?this.phi(k):null;this.y.push(y);
    if(k){const ph=this.ph||(this.ph=[]);ph.push(h);if(ph.length>40)ph.shift();
      this.cv.forEach((c,ci)=>{
        const tol=li.cvs[ci].tol/this.R[ci],yh=this.dot(c.th,h),nu=y[ci]-yh,P=c.P;
        /* judge: what did it say HOR looks ago, against "nothing changes"? Only when a handle has moved. */
        for(const H of HOR){const q=c.past[c.past.length-H],a=ph[ph.length-1-H];if(!q||!a)continue;let mv=0,pr=0;for(let i=0;i<n;i++){const d=h[i]-a[i];mv+=Math.abs(d);pr+=q.th[i]*d}
          const dy=y[ci]-q.y;if(H==HOR[0])c.err=.75*c.err+.25*Math.abs(dy-pr)/tol;
          if(mv>.05&&pr*pr>.1*tol*tol){let sp=0;for(let i=0;i<n;i++){const d=h[i]-a[i];if(d)for(let j=0;j<n;j++)sp+=d*P[i*N+j]*(h[j]-a[j])}
            const g=Math.min(1,(pr/tol)**2)*(pr*pr/(pr*pr+4*sp))**2*(this.cv.some(x=>x.loud>.03)?.05:1);const D=dy*dy+tol*tol;c.e0=(1-FG*g)*c.e0+g*dy*dy/D;c.e1=(1-FG*g)*c.e1+g*Math.min(1,(dy-pr)**2/D);c.w=(1-FG*g)*c.w+g}}
        c.skill=c.w>5?clip(1-c.e1/(c.e0+1e-12),0,1):0;
        /* a surprise with no move behind it is somebody else's doing: let the offset take it, not the model */
        const s=nu*nu/c.r2;c.loud=Math.max(c.loud*.8,s>16?(k-this.lastMove>6?1:.25):0);const qd=c.r2*(.08+(c.loud>.05?6*c.loud:0));
        P[n*(N+1)]+=qd;if(k-this.lastMove<L)for(let i=0;i<n;i++)P[i*(N+1)]+=2e-6;
        const K=new Float64Array(N);let S=c.r2;for(let i=0;i<N;i++){let a=0;for(let j=0;j<N;j++)a+=P[i*N+j]*h[j];K[i]=a;S+=a*h[i]}
        if(s>400&&c.out<2&&k>20){c.out++;}else{c.out=0;for(let i=0;i<N;i++)c.th[i]+=K[i]/S*nu;for(let i=0;i<N;i++)for(let j=0;j<=i;j++){const v=P[i*N+j]-K[i]*K[j]/S;P[i*N+j]=P[j*N+i]=v}
          if(s<9&&(k-this.lastMove>5||nu*nu<c.r2))c.r2=clip(.98*c.r2+.02*nu*nu*.8,1e-7,1e-2)}
        c.past.push({th:c.th.slice(),y:y[ci]});if(c.past.length>26)c.past.shift();
      })}
    /* what the handles have done so far */
    if(!this.seen)this.seen=u.map(v=>[v,v]);
    if(pu){const d=u.map((v,i)=>Math.abs(v-pu[i])),mx=Math.max(...d);u.forEach((v,i)=>{if(d[i]>.004){this.moved[i]+=d[i];this.lastMove=this.last[i]=k}if(d[i]>.004&&d[i]==mx&&d.every((x,j)=>j==i||x<d[i]*.3))this.alone[i]+=d[i];this.seen[i][0]=Math.min(this.seen[i][0],v);this.seen[i][1]=Math.max(this.seen[i][1],v)})}
    this.k++;
    const off=y.map((v,c)=>Math.abs(yRaw[c]-li.cvs[c].target)/li.cvs[c].tol),ok=off.every(x=>x<1);
    this.calm=ok?this.calm+1:0;if(this.calm>=8)this.good=u.slice();
    this.off=off;this.G=this.gains();
    this.want=k>12?this.plan(u):u.slice();
    const st=this.judge(off,ok);
    let move=null;if(st==2){const tgt=this.back||this.want;move=u.map((v,i)=>{const mv=li.mvs[i],s=mv.speed/(mv.hi-mv.lo)*(this.back?.5:this.care),d=tgt[i]-v;return v+clip(d,-s,s)});move=move.map((v,i)=>li.mvs[i].lo+v*(li.mvs[i].hi-li.mvs[i].lo))}
    return{stage:this.stage,want:this.want.map((v,i)=>li.mvs[i].lo+v*(li.mvs[i].hi-li.mvs[i].lo)),move,why:this.why,ask:this.ask()}
  }
  /* end value of a full-range move, and how unsure it is */
  gains(){return this.cv.map(c=>Array.from({length:this.m},(_,i)=>{let g=0,v=0;const N=this.n+1;for(let a=0;a<NB-1;a++){g+=c.th[i*NB+a];for(let b=0;b<NB-1;b++)v+=c.P[(i*NB+a)*N+i*NB+b]}return{g,s:Math.sqrt(Math.max(v,0))}}))}
  knows(i){return this.G?this.G.map((r,c)=>{const big=Math.max(...r.map(x=>Math.abs(x.g)),this.list.cvs[c].tol/this.R[c]*3);return clip(1.25-r[i].s/big*1.3,0,1)*Math.min(1,this.moved[i]/.12)}).reduce((a,b)=>Math.min(a,b)):0}
  trust(){const k=Array.from({length:this.m},(_,i)=>this.knows(i));return Math.min(...k,...this.cv.map(c=>clip(c.skill/.55,0,1)))}
  ask(){let j=-1,w=.75;for(let i=0;i<this.m;i++){const q=this.knows(i);if(q<w){w=q;j=i}}if(j<0&&this.stage==0)j=this.last.indexOf(Math.min(...this.last));return j}
  judge(off,ok){
    const t=this.t=this.trust();let s=this.stage;
    if(s==0&&t>.7)s=1;if(s==1&&t<.2)s=0;
    if(s==1&&this.allowed&&t>.5&&this.k>this.rest){s=2;this.steerFor=0;this.bad=0;this.care=.35;this.back=null;this.why=''}
    if(s==2){this.steerFor++;
      const worst=Math.max(...off),fresh=this.steerFor<6;this.bad=!fresh&&this.cv.some(c=>c.err>2.5)?this.bad+1:Math.max(0,this.bad-1);
      const y=this.y[this.k-1],hard=y.some(v=>v>1.02||v<-.02)&&!fresh;
      if(ok)this.care=Math.min(1,this.care+.012);this.long=worst>1.5?(this.long||0)+1:0;
      if(hard&&!this.back){this.stage=2;return this.hand('limit')}
      if(this.bad>11)return this.hand('surprise');
      if(this.back){if(this.back.every((v,i)=>Math.abs(v-this.u[this.k-1][i])<.01))return this.hand('stuck')}
      else if(this.long>60){if(this.good)this.back=this.good.slice();else return this.hand('stuck')}}
    this.stage=s;return s}
  hand(w){this.stage=1;this.allowed=false;
    /* surprised: what it learned may no longer be true, so open the model up and earn the trust again */
    if(w!='stuck'){const N=this.n+1;for(const c of this.cv){for(let i=0;i<this.n;i++)c.P[i*(N+1)]+=.5*PRI[i%NB]**2;c.e0=c.e1=c.w=0}this.moved.fill(0);this.stage=0}
    this.why=w;this.back=null;this.long=0;this.rest=this.k+3;return this.stage}
  rest=0;
  permit(on){this.allowed=on;this.why='';this.long=0;if(!on&&this.stage==2)this.stage=1}
  /* step response of CV c to a full-range move of handle i, t=0..T looks later, in the CV's own units, with its spread */
  response(c,i,to=T){const q=this.cv[c],N=this.n+1,o=[];for(let t=0;t<=to;t++){const w=BINS.map(([a,b])=>clip(t-a+1,0,b-a+1)/(b-a+1));let g=0,v=0;for(let a=0;a<NB;a++){g+=w[a]*q.th[i*NB+a];for(let b=0;b<NB;b++)v+=w[a]*w[b]*q.P[(i*NB+a)*N+i*NB+b]}o.push([g*this.R[c],Math.sqrt(Math.max(v,0))*this.R[c]])}return o}
  /* what happens next if nobody touches anything */
  ahead(){return this.cv.map((c,ci)=>Array.from({length:T+1},(_,t)=>this.list.cvs[ci].lo+this.R[ci]*this.dot(c.th,this.phi(this.k-1+t))))}
  /* best next moves: reach the targets, stay inside the limits, move little, and less where it is unsure */
  plan(u){
    const{m,p,n}=this,nb=BL.length,nv=m*nb,H=new Float64Array(nv*nv),f=new Float64Array(nv),li=this.list;
    if(!this.F||this.F.k!=this.k)this.F={k:this.k,h:CHK.map(t=>this.phi(this.k-1+t))};
    this.cv.forEach((c,ci)=>{const v=li.cvs[ci],tol=v.tol/this.R[ci],sp=(v.target-v.lo)/this.R[ci];
      const S=Array.from({length:m},(_,i)=>{const o=[];for(let t=0;t<=T;t++)o.push(BINS.reduce((s,[a,b],j)=>s+c.th[i*NB+j]*clip(t-a+1,0,b-a+1)/(b-a+1),0));return o});
      CHK.forEach((t,ti)=>{const e=this.dot(c.th,this.F.h[ti])-sp,g=new Float64Array(nv),w=1/(tol*tol*CHK.length);for(let b=0;b<nb;b++)if(t>BL[b])for(let i=0;i<m;i++)g[b*m+i]=S[i][t-BL[b]];
        for(let a=0;a<nv;a++)if(g[a]){f[a]+=w*g[a]*e;for(let b=0;b<nv;b++)H[a*nv+b]+=w*g[a]*g[b]}});
      for(let i=0;i<m;i++)for(let j=0;j<m;j++){let v=0;const N=n+1;for(let a=0;a<NB-1;a++)for(let b=0;b<NB-1;b++)v+=c.P[(i*NB+a)*N+j*NB+b];for(let a=0;a<nb;a++)for(let b=0;b<nb;b++)H[(a*m+i)*nv+b*m+j]+=.5*v/(tol*tol)}});
    for(let a=0;a<nv;a++)H[a*nv+a]+=a<m?20:60;
    const x=new Float64Array(nv),room=.06+.1*(this.care-.35);
    for(let it=0;it<80;it++)for(let a=0;a<nv;a++){let s=f[a];for(let b=0;b<nv;b++)if(b!=a)s+=H[a*nv+b]*x[b];let z=-s/H[a*nv+a];const i=a%m,lo=Math.max(0,this.seen[i][0]-room),hi=Math.min(1,this.seen[i][1]+room);
      let cum=u[i];let l=-9,g=9;for(let b=0;b<nb;b++){const q=b*m+i;if(q!=a)cum+=x[q];else cum+=0;if(b*m+i>=a){l=Math.max(l,Math.min(lo,u[i])-cum);g=Math.min(g,Math.max(hi,u[i])-cum)}}x[a]=clip(z,Math.min(l,g),Math.max(l,g))}
    /* close enough: leave the handles alone */
    const o=this.off||[9];if(this.calm>4&&o.every(v=>v<.35))return u.slice();
    return u.map((v,i)=>{let s=v;s+=x[i];return s})
  }
}
