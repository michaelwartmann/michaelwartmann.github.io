/* the controller on its own thread: it gets the list, the readings and the magnets, nothing else */
import { CoDriver } from "../controller.js?v=6";
let c, l;
export function answer(q) {
  if (q.list) {
    if (c && !q.fresh) c.setList((l = q.list));
    else c = new CoDriver((l = q.list));
    return null;
  }
  if (q.permit !== undefined) {
    c.permit(q.permit);
    return null;
  }
  const o = c.look(q.y, q.u),
    m = l.mvs.length;
  if (q.model) {
    /* what it believes 30 looks after a move of 10 points, with one standard deviation */
    o.model = l.mvs.map((v, i) =>
      l.cvs.map((_, j) => c.response(j, i, 30)[30].map((x) => (x * 10) / (v.hi - v.lo))),
    );
    o.knows = Array.from({ length: m }, (_, i) => c.knows(i));
    o.skill = c.cv.map((x) => x.skill);
    o.trust = c.t;
  }
  return o;
}
if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope)
  onmessage = (e) => {
    const a = answer(e.data);
    if (a) postMessage({ ...a, id: e.data.id });
  };
