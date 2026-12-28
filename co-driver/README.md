# The co-driver: one general self-learning controller

`controller.js` gets a list and nothing about the process, watches the operator, suggests, steers when allowed, and hands back when surprised.

    new CoDriver({mvs:[{lo,hi,speed}], cvs:[{lo,hi,target,tol,max}]})   // max is optional: never above
    c.look(readings, handles)   // once per look; returns {stage 0|1|2, want, move, why, ask}
    c.permit(true|false)        // only the operator turns steering on

Choose the time between looks so that the process reacts within about 5 to 35 looks. That is the only hidden assumption about speed.

- `shower/`: first process. `shower.js` is the simulator (the controller never sees it), `page.html` the page in both languages, `build.py` writes `index.html` and `de/index.html`.
- `policy.js`: how a sensible person gets through a process that may be bad (Michael's way): open the difficult handle first and leave it, work with the other, wait, accept a band, stay on the harmless side, and use the third handle, stepping aside. In a plant that is the off-spec tank.
- `test/job.mjs [first seed] [runs] [ways] [any|old|modern]`: get clean in a random shower. The score is written at the top of the file and was fixed before the policy was tried.
- `story/`: how the question changed, with Michael's quotes (he agreed). Philia is prepared on the shower and engineer pages (`window.philiaPage`), but only appears when the address ends in `?philia`.
- `engineer/`: the inside of the controller for someone who can read a model matrix. `handover.txt`: everything in one file for any AI, written by `build_handover.py` (it takes the expected numbers from environment variables A to G and E1; the commands are listed in the file's section 6).
- `test/steptest.mjs [first seed] [runs] [1 = old house] [troubles]`: a normal MPC after a ten-minute step test. On 4001-4060 with version 3: modern 63%, taps swapped (`0 0,4,0,1`) 32%, old house (`1 9,9,9,9`) 20%. With version 2: 68, 34, 20%.
- `test/run.mjs [first seed] [runs] [print] [help] [troubles] [1 = old house]`: scripted operator against co-driver.
- `test/other.mjs [runs] [learning looks] [first seed]`: a different process, 3 handles and 3 readings, same controller file.
- `test/limit.mjs [first seed] [runs] [1 = old house]`: what the best fixed taps would reach.
- `test/replay.mjs diary.txt`: replays showers copied from the page.

Version 2, tuned on seeds 1-40 and 900-929, then tested once on 4001-4060 and 7000-7039. (3001-3060 were spent on a version with a faulty back-off, found in the browser check.) Time within 1.5 °C and 1 l/min, seconds above 43 °C in brackets:

| | operator alone | version 1 | version 2 | version 3 |
|---|---|---|---|---|
| modern | 35% (1.7) | 48% (1.1) | 51% (0.0) | 53% (0.0) |
| taps swapped once | 36% (1.7) | 34% (1.2) | 39% (1.4) | 38% (0.0) |
| old house | 14% (15.7) | 14% (18.5), 26 of 60 never ready | 21% (14.4), 5 of 60 never ready | 21% (19.0), 2 of 60 never ready |
| other process, share of time steering | - | 60% | 97%, 0.40 tolerances off once settled | 97%, 0.40 (seeds 3000-3039) |

Commands: `run.mjs 4001 60 0 1`, then `0,4,0,1` for swapped, `9,9,9,9 1` for the old house. The published pages carry version 3.

Best fixed taps in the old house, known beforehand: 36% (0.0).

New in version 2: play of each handle learned by refitting the recorded looks; a trust score that outside disturbances don't spoil; surprise measured against the usual unrest; smaller and rarer corrections when a reading swings by itself; back-off from `max`.

Tried without gain: forecasting the swing, averaging the reading, a wider dead zone, weighting errors above `max` more heavily.

Weak spots: in the old house the end effect of the hot tap changes sign with the flow, which one linear model can't hold. It still scalds about as often as the scripted operator. The learned play is rough. No test moves of its own yet. Not done: two showers on one heater, the column, the GTL-style reactor.

## Get clean: 100 unseen random showers (job.mjs 5001 100), policy tuned on 1-40

| | clean | after | s above 43 °C | nice water after | taps turned |
|---|---|---|---|---|---|
| keeps correcting, stays under | 99 | 102 s | 8.3 | 197 s | 45 |
| keeps correcting, steps aside | 98 | 105 s | 0.1 | 194 s | 45 |
| co-driver (version 3) when ready, steps aside | 100 | 106 s | 0.1 | 196 s | 61 |
| sensible, stays under | 100 | 125 s | 7.5 | 187 s | 4.7 |
| sensible, steps aside | 100 | 127 s | 0.2 | 183 s | 4.7 |

The person who keeps correcting opens both taps to a good guess at once, which is a head start. Not in the policy yet: hints from a human, choosing the difficult handle by itself (the list names it), a clock for giving up.

## Plasma: eight magnets, ten readings

`plasma/plasma.js` is the simulator (flux line of a current and eight straight wires, unstable up/down, a fast PID holds the middle, currents arrive late through the wall). `person.js` the scripted operator, `shapes.mjs` writes the targets in `shapes.js`, `worker.js` runs the controller on its own thread, `page.html` + `build.py` as for the shower. `test/plasma.mjs [first seed] [runs] [print every n] [trouble 0-4 or -]`.

The list alone was not enough. Version 3 of `controller.js`, three general changes:
1. How strongly handles act at all (scale of the prior, `MIGHT`) is learned by refitting, like the play. Before, it invented play in the magnets.
2. Until it is first trusted (`school`), a surprise is measured against its own uncertainty too. Leaving that on for good made swapped taps hotter (8.9 instead of 2.7 s), so it ends with the first trust.
3. A reading out of range hands back but no longer opens the model.

Tuned on plasma seeds 1-28 and shower seeds 1-40, 101-200. Tested once on 5001-5020 (plasma) and 8001-8060 (shower).

| share of time all ten within 1.5 tol | operator | version 3 |
|---|---|---|
| no trouble | 73% | 95% (version 2: 68%, ready after 844 instead of 379 s) |
| heat / dust / shove | 66 / 68 / 72% | 87 / 90 / 95% |
| top magnet dead | 51% | 93% |
| top and right cables swapped | 25%, 6 of 20 lost | 62%, 5 of 20 lost |

| shower 8001-8060, no help | version 2 | version 3 |
|---|---|---|
| modern | 50.5% (0.0 s), ready 84 s | 54.6% (0.0 s), ready 67 s |
| taps swapped four times | 28.2% (2.5 s) | 26.6% (4.1 s) |
| old house | 15.8% (14.2 s) | 16.8% (16.8 s) |

Weak: the magnets' common mode drifts unseen; no knowledge of the point where the edge opens.
