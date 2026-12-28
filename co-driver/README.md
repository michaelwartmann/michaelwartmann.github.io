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
- `engineer/`: the inside of the controller for someone who can read a model matrix. `handover.txt`: everything in one file for any AI, written by `build_handover.py` (it takes the expected numbers from environment variables A to F and E1; the commands are listed in the file's section 6).
- `test/steptest.mjs [first seed] [runs] [1 = old house] [troubles]`: a normal MPC after a ten-minute step test. On 4001-4060: modern 68%, taps swapped 34%, old house 20%.
- `test/run.mjs [first seed] [runs] [print] [help] [troubles] [1 = old house]`: scripted operator against co-driver.
- `test/other.mjs [runs] [learning looks] [first seed]`: a different process, 3 handles and 3 readings, same controller file.
- `test/limit.mjs [first seed] [runs] [1 = old house]`: what the best fixed taps would reach.
- `test/replay.mjs diary.txt`: replays showers copied from the page.

Version 2, tuned on seeds 1-40 and 900-929, then tested once on 4001-4060 and 7000-7039. (3001-3060 were spent on a version with a faulty back-off, found in the browser check.) Time within 1.5 °C and 1 l/min, seconds above 43 °C in brackets:

| | operator alone | version 1 | version 2 |
|---|---|---|---|
| modern | 35% (1.7) | 48% (1.1) | 51% (0.0) |
| taps swapped once | 36% (1.7) | 34% (1.2) | 39% (1.4) |
| old house | 14% (15.7) | 14% (18.5), 26 of 60 never ready | 21% (14.4), 5 of 60 never ready |
| other process, share of time steering | - | 60% | 97%, 0.40 tolerances off once settled |

Best fixed taps in the old house, known beforehand: 36% (0.0).

New in version 2: play of each handle learned by refitting the recorded looks; a trust score that outside disturbances don't spoil; surprise measured against the usual unrest; smaller and rarer corrections when a reading swings by itself; back-off from `max`.

Tried without gain: forecasting the swing, averaging the reading, a wider dead zone, weighting errors above `max` more heavily.

Weak spots: in the old house the end effect of the hot tap changes sign with the flow, which one linear model can't hold. It still scalds about as often as the scripted operator. The learned play is rough. No test moves of its own yet. Not done: heater that quits below a minimum flow, two showers on one heater, plasma with eight magnets, the column, the GTL-style reactor.

## Get clean: 100 unseen random showers (job.mjs 5001 100), policy tuned on 1-40

| | clean | after | s above 43 °C | nice water after | taps turned |
|---|---|---|---|---|---|
| keeps correcting, stays under | 99 | 102 s | 8.3 | 197 s | 45 |
| keeps correcting, steps aside | 98 | 105 s | 0.1 | 194 s | 45 |
| co-driver when ready, steps aside | 100 | 108 s | 0.1 | 197 s | 78 |
| sensible, stays under | 100 | 125 s | 7.5 | 187 s | 4.7 |
| sensible, steps aside | 100 | 127 s | 0.2 | 183 s | 4.7 |

The person who keeps correcting opens both taps to a good guess at once, which is a head start. Not in the policy yet: hints from a human, choosing the difficult handle by itself (the list names it), a clock for giving up.
