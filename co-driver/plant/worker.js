/* the controller on its own thread: it gets the list, the readings and the handles, nothing else */
import { CoDriver } from "../controller.js?v=4";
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
  const o = c.look(q.y, q.u);
  if (q.model) {
    /* [reading][handle][looks later] = [effect of a full-range move, one standard deviation] */
    o.model = l.cvs.map((_, j) => l.mvs.map((_, i) => c.response(j, i)));
    o.knows = l.mvs.map((_, i) => c.knows(i));
  }
  return o;
}
if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope)
  onmessage = (e) => {
    const a = answer(e.data);
    if (a) postMessage({ ...a, id: e.data.id });
  };
