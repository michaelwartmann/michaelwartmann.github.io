/* Three identical plants with the same noise and the same trouble. 0: PID only, 1: linear APC, 2: self-learning APC. */
let e,on=false,rate=1,timer=0;const N=3;
const F=()=>{for(let i=0;i<N;i++){const v=new Float64Array(e.memory.buffer,e.view(i),119).slice();postMessage({i,v})}postMessage({tick:1})};
async function boot(){const[w,s]=await Promise.all([fetch('/rayo-negro/live/live.wasm').then(r=>r.arrayBuffer()),fetch('/rayo-negro/live/start.bin').then(r=>r.arrayBuffer())]);
  const m=await WebAssembly.instantiate(w,{});e=m.instance.exports;e.setup();e.setopt(1,0,5);boot.s=s;reset()}
function reset(){const n=e.wsize();for(let i=0;i<N;i++)new Uint8Array(e.memory.buffer,e.ptr(i),n).set(new Uint8Array(boot.s,i*n,n));postMessage({reset:1});F()}
function loop(){if(!on)return;const t=performance.now();for(let i=0;i<N;i++)if(e.run(i,20)){postMessage({err:1});on=false;return}F();const used=performance.now()-t;postMessage({used});timer=setTimeout(loop,Math.max(0,1000/6/rate-used))}
onmessage=({data:d})=>{if(d.go!==undefined){on=d.go;clearTimeout(timer);if(on)loop()}if(d.rate)rate=d.rate;if(d.ev!==undefined)for(let i=0;i<N;i++)e.event(i,d.ev);if(d.reset)reset()};
boot().catch(x=>postMessage({err:String(x)}));
