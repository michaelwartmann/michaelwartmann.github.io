/* The report of the controller in plain words: what is running away, and which handle does something else than before.
   why(report, handle names, reading names, i => "46.2 °C", german) -> { hand: why it hands back, doubt: what it says while it goes on } */
export function why(r, H, R, show, de) {
  if (!r) return { hand: "", doubt: "" };
  const q = (s) => (de ? `„${s}“` : `“${s}”`),
    seen = new Set(),
    found = r.handles
      .filter((x) => !seen.has(x.i) && seen.add(x.i))
      .slice(0, r.why ? 1 : 2)
      .map((x) =>
        x.now == "opposite"
          ? de ? `${q(H[x.i])} wirkt auf ${q(R[x.c])} jetzt umgekehrt.` : `${q(H[x.i])} now has the opposite effect on ${q(R[x.c])}.`
          : de ? `${q(H[x.i])} bewirkt bei ${q(R[x.c])} kaum noch etwas.` : `${q(H[x.i])} hardly moves ${q(R[x.c])} any more.`,
      ),
    guess = !found.length ? "" : found.join(" ") + (r.handles.some((x) => x.now == "opposite") ? (de ? " Hat jemand etwas vertauscht? " : " Did somebody swap something? ") : de ? " Klemmt das, oder ist etwas vertauscht? " : " Is it stuck, or swapped? "),
    w = r.readings.reduce((b, x, i) => (Math.abs(x.off) > Math.abs(r.readings[b].off) ? i : b), 0),
    { off, slope } = r.readings[w],
    way = Math.abs(slope) < 0.05 ? "" : slope > 0 ? (de ? ", steigend" : ", rising") : de ? ", fallend" : ", falling";
  let hand = "";
  if (r.why == "limit") hand = (de ? `${q(R[w])} ist aus dem Bereich gelaufen (${show(w)}${way}). Übernimm du. ` : `${q(R[w])} left its range (${show(w)}${way}). You take over. `) + guess;
  if (r.why == "stuck") hand = (de ? `Dieses Ziel erreiche ich nicht: ${q(R[w])} bleibt zu ${off > 0 ? "hoch" : "niedrig"}. ` : `I can't reach this goal: ${q(R[w])} stays too ${off > 0 ? "high" : "low"}. `) + guess;
  const doubt = guess
    ? guess + (de ? "Ich stelle mich darauf ein und steuere weiter." : "I'm adapting to that and keep steering.")
    : r.since !== null && r.since < 25
      ? de ? "Das habe ich nicht erwartet. Vielleicht liege ich falsch. Ich mache kleine Schritte und lerne dabei neu." : "That is not what I expected. Maybe I have it wrong. I'm taking small steps and learning again."
      : "";
  return { hand, doubt };
}
