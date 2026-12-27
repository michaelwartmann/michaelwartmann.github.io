/* The shower. Only the page and the tests know this file; the controller never does. Time in seconds, flow in l/min, °C. */
export class Shower{
  constructor(seed=1){this.s=seed>>>0||1;this.t=0;this.cmd=[22,46];this.pos=[22,46];this.Th=57;this.Tc=11;this.Ph=3;this.Pc=3;this.dTh=0;this.lime=1;this.flush=0;this.tap=0;this.cold=0;this.swap=0;this.w=[0,0,0];this.hose=[];this.vol=0;this.f=0;this.pipe=20;this.sens=20;this.fl=0;this.quiet=false;for(let i=0;i<600;i++)this.step(.1);this.t=0}
  rnd(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  g(){return Math.sqrt(-2*Math.log(1-this.rnd()))*Math.cos(6.2832*this.rnd())}
  copy(){const c=Object.create(Shower.prototype);Object.assign(c,this,{cmd:[...this.cmd],pos:[...this.pos],w:[...this.w],hose:this.hose.map(x=>[...x])});return c}
  step(dt){
    this.t+=dt;const n=this.quiet?0:Math.sqrt(dt);
    for(let i=0;i<3;i++)this.w[i]+=-this.w[i]*dt/40+n*this.g()*.16;                  /* slow wander: boiler, both pressures */
    for(let i=0;i<2;i++){const d=this.cmd[i]-this.pos[i];if(Math.abs(d)>.7)this.pos[i]=this.cmd[i]-Math.sign(d)*.35}   /* sticky taps */
    this.flush=Math.max(0,this.flush-dt);this.tap=Math.max(0,this.tap-dt);
    if(this.cold)this.dTh+=(-13-this.dTh)*dt/50;else this.dTh+=(0-this.dTh)*dt/25;
    const ramp=(x,T)=>Math.min(1,x/3,(T-x)/1.5+.001),fl=this.flush?ramp(this.flush,25):0,tp=this.tap?ramp(this.tap,40):0;
    const ph=this.Ph+.06*this.w[1]-1.1*tp,pc=this.Pc+.06*this.w[2]-1.25*fl,cv=p=>9.5*Math.pow(Math.max(p,0)/100,1.45),s=this.swap,a=cv(this.pos[s])*this.lime,b=cv(this.pos[1-s]);
    let lo=0,hi=4;for(let i=0;i<22;i++){const P=(lo+hi)/2,q=a*Math.sqrt(Math.max(0,ph-P))+b*Math.sqrt(Math.max(0,pc-P));q>9*Math.sqrt(P)?lo=P:hi=P}
    const qh=a*Math.sqrt(Math.max(0,ph-lo)),qc=b*Math.sqrt(Math.max(0,pc-lo)),F=qh+qc;this.f=F;
    const Tm=F>.05?(qh*(this.Th+this.dTh+1.2*this.w[0])+qc*this.Tc)/F:20;this.pipe+=(Tm-this.pipe)*dt/1.6;
    const dv=F*dt/60;this.hose.push([dv,this.pipe]);this.vol+=dv;let out=this.hose[0][1];while(this.hose.length>1&&this.vol>.42){const x=this.hose.shift();this.vol-=x[0];out=x[1]}
    this.out=out;this.sens+=(out-this.sens)*dt/1.5;this.fl+=(F-this.fl)*dt/.4}
  read(){return this.quiet?[this.sens,this.fl]:[this.sens+.12*this.g(),this.fl+.07*this.g()]}
  event(i){if(i==0)this.flush=25;if(i==1)this.tap=40;if(i==2)this.cold=1;if(i==3)this.lime=.6;if(i==4)this.swap=1-this.swap;if(i==9){this.swap=0;this.cold=0;this.lime=1;this.flush=0;this.tap=0}}
}
export const LIST={mvs:[{lo:0,hi:100,speed:6},{lo:0,hi:100,speed:6}],cvs:[{lo:15,hi:48,target:38,tol:1},{lo:3,hi:15,target:9,tol:.7}]};
