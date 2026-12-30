# The co-driver: one general self-learning controller

`controller.js` gets a list and nothing about the process, watches the operator, suggests, steers when allowed, and hands back when surprised.

    new CoDriver({mvs:[{lo,hi,speed}], cvs:[{lo,hi,target,tol,max}]})   // max is optional: never above
    c.look(readings, handles)   // once per look; returns {stage 0|1|2, want, move, why, ask}
    c.permit(true|false)        // only the operator turns steering on
    look().report               // why it doubts or hands back

Choose the time between looks so that the process reacts within about 5 to 35 looks. That is the only hidden assumption about speed.

- `shower/`: first process. `shower.js` is the simulator (the controller never sees it), `page.html` the page in both languages, `build.py` writes `index.html` and `de/index.html`.
- `policy.js`: how a sensible person gets through a process that may be bad (Michael's way): open the difficult handle first and leave it, work with the other, wait, accept a band, stay on the harmless side, and use the third handle, stepping aside. In a plant that is the off-spec tank.
- `test/job.mjs [first seed] [runs] [ways] [any|old|modern]`: get clean in a random shower. The score is written at the top of the file and was fixed before the policy was tried.
- `story/`: how the question changed, with Michael's quotes (he agreed). Philia is prepared on the shower and engineer pages (`window.philiaPage`), but only appears when the address ends in `?philia`.
- `engineer/`: the inside of the controller for someone who can read a model matrix. `handover.txt`: everything in one file for any AI, written by `build_handover.py` (it takes the expected numbers from environment variables A to G and E1; the commands are listed in the file's section 6).
- `test/steptest.mjs [first seed] [runs] [1 = old house] [troubles]`: a normal MPC after a ten-minute step test. On 4001-4060 with version 3: modern 63%, taps swapped (`0 0,4,0,1`) 32%, old house (`1 9,9,9,9`) 20%. With version 2: 68, 34, 20%.
- `test/bias.mjs`: does a reacting operator bias the gains (yes, with strong disturbances). `test/third.mjs`: can a learner find the third handle among four unnamed switches. Both came out of a discussion with ChatGPT on 29 Dec 2026. Tried and rejected there: a larger random walk on the gains (1e-5 instead of 2e-6). Modern shower 55 -> 61%, but the plasma and `other.mjs` never got to steering.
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

Weak spots: in the old house the end effect of the hot tap changes sign with the flow, which one linear model can't hold. It still scalds about as often as the scripted operator. The learned play is rough. No test moves of its own yet. Not done: two showers on one heater.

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

## Step 3: the column and the reactor with recycle

`controller.js` is unchanged (version 3), so the shower and plasma tests were not run again. Only the lists differ.

- `column/column.js`: methanol and water, 10 stages, floods with hysteresis. 3 handles, 4 readings, a look every 8 minutes, about 4 hours to settle.
- `gtl/gtl.js`: gas to wax with recycle and purge. Overshoots when warmed, trips on pressure when cooled too hard at high load. 4 handles, 5 readings, a look every 6 minutes, goals ramped over 35 looks.
- `plant/`: what both pages share. `frame.html` + each `page.html` -> `build.py` writes both languages (`build.py FOLDER` writes a preview), `plant.js` the page, `worker.js` the controller's thread, `goals.mjs` writes `goals.js`.
- `test/plant.mjs column|gtl [first seed] [runs] [print every n] [trouble 0-6 or -]`, `RAMP=5` in front for faster ramps.

Built on seeds 1-12, tested once on 5001-5020. Share of time all readings within 1.5 tol, operator / co-driver:

| column | | reactor | |
|---|---|---|---|
| no trouble | 63 / 86% | no trouble | 73 / 98% |
| water in the feed | 42 / 76% | ramps in 5 looks | 73 / 94% |
| feed pump surges | 57 / 77% | hydrogen-poor gas | 62 / 93% |
| warm cooling water | 57 / 86% | recycle compressor weak | 73 / 98% |
| cold draught | 57 / 82% | nitrogen slips in | 66 / 97% |
| sticky valves | 49 / 67% | cooling fouls | 65 / 95%, 0 / 1 lost |
| fouled packing | 58 / 82% | tired catalyst | 23 / 36%, 5 / 6 lost |
| reflux and heat swapped | 21 / 31% | sticky valves | 68 / 97% |
| | | fresh gas and purge swapped | 23 / 40%, 15 / 6 lost |

What the list has to get right: a reading with a wide tolerance is never tested, so the controller never trusts itself (pressure drop 2.5 -> 1 mbar). Before that, 3 of 10 columns were never ready.
What was changed in the simulated world to make the reactor learnable: larger test moves of the hydrogen handle, half the drift in the fresh gas, a look every 6 instead of 5 minutes. Before that, 3 of 10 were never ready.
Weak: swapped handles; goals that can no longer be reached (it can't say so); it doesn't see flooding coming.

## Is the list any good? `check.js`

`check(list, recording, rhythms)` lets the controller learn from a recording of moves at different rhythms and says what stands in the way of trust: rhythm, tolerances nobody can test or hold, goals out of reach, handles not understood, play, twins. It knows nothing about the process. `exercise()` makes such a recording. `test/check.mjs` tries it on shower and plasma with good and spoiled lists. The controller file stays as it is.

## Sauna: the first process with a frozen controller

`sauna/`: `sauna.js` the simulator and the list (written before anything was tried, not changed since), `person.js` the scripted keeper, `goals.mjs` writes `goals.js`, `page.html` + `build.py`. `test/sauna.mjs [first seed] [runs] [print] [trouble 0-6 or -] [minutes between looks]`. `controller.js` is version 3, untouched.

Built on seeds 1-12, where the exam's goals and the keeper were made more realistic after a first try. Tested once on 5001-5020. All three readings within 1.5 tol; minutes too hot of 840 in brackets.

| | keeper | co-driver |
|---|---|---|
| no trouble | 13% (13) | 61% (3) |
| ten more guests | 12% (18) | 51% (3) |
| icy, windy night | 11% (44) | 60% (3) |
| vent sticks | 13% (12) | 56% (3) |
| part of the stove fails | 9% (13) | 50% (3) |
| a whole bucket | 12% (22) | 49% (32) |
| door left open 8 min | 13% (19) | 41% (54) |
| stove and vent swapped | 6% (7) | 17% (3) |

Look every 1 / 2 / 3 / 4 min: 64% (16) / 61% (3) / 56% (3) / 49% (1). The check had said 2 (on 20 other recordings: 2 eleven times, 3 seven times, 1 twice). Known positions, set and left alone: 8%.
Weak: after the open door it overheats the sauna. The keeper is a weak opponent.

## Version 5: don't let go

Version 4 had `wait()`, a button for "something happened, it will pass": it only kept the controller from giving up. Michael's rule replaced it, so it is gone again: a good operator doesn't leave because something is odd, only when it gets dangerous, and then he says why.

- A surprise no longer hands back. `doubt()` inflates P, cuts the moves to a third and goes on steering. Back only when a reading leaves its range, or the goal stays out of reach.
- `look().report` (why, readings with offset and slope, handles that now do the opposite or nothing); `why.js` puts it into words for all pages.
- Without a surprise the output is identical to version 3.

Found first: after the open sauna door it was too hot for 54 min, only 2 of them while the program steered. It gave up, and the rest came under the scripted keeper.
Tried on old seeds and dropped: hands still or no learning during the trouble, a quench at full speed when a reading runs away (swapped taps: 6 instead of 2 s above 43 degC), quench only when sure of the model, hands still for a period when a reading swings.

Tested once on 11001 and up, before / after: sauna door 41 / 56%, too hot 43 / 4 min; bucket 49 / 57%; cables swapped 18 / 18%, too hot 27 / 33 min; shower swapped four times 27 / 40%, hot 0.1 / 1.7 s; column swapped 34 / 57%; reactor swapped 47 / 64%; plasma unchanged.
The tables on the pages were measured again on their old seeds (5001-5020, shower 4001-4060 and 8001-8060). Operator / co-driver:

| column | | reactor | | sauna (too hot, min) | |
|---|---|---|---|---|---|
| no trouble | 63 / 93% | no trouble | 73 / 98% | no trouble | 13 / 61% (3) |
| water | 42 / 85% | fast ramps | 73 / 94% | ten guests | 12 / 50% (9) |
| pump | 57 / 85% | lean gas | 62 / 93% | windy night | 11 / 60% (3) |
| warm water | 57 / 90% | compressor | 73 / 98% | vent sticks | 13 / 56% (3) |
| draught | 57 / 89% | nitrogen | 66 / 97% | stove fails | 9 / 50% (3) |
| sticky | 49 / 81% | dirty cooling | 65 / 95% | bucket | 12 / 55% (9) |
| dirty packing | 58 / 88% | tired catalyst | 23 / 44%, 5 / 2 lost | door | 13 / 52% (4) |
| swapped | 21 / 55% | swapped | 23 / 68%, 15 / 5 lost | swapped | 6 / 17% (3) |

Climate and plasma: unchanged within a point (plasma swapped 62%). Shower 4001-4060: modern 53% (0.0 s), swapped once 46% (2.3 s), old house 22% (19.8 s).
Is the "why" right? Swapped taps: 39 of 47 name a tap, median after 38 s. Flush, kitchen, cold boiler, limescale, nothing (60 each): never a wrong accusation.

## The climate: 3 handles, then 6

`controller.js` is unchanged (version 3). `climate/climate.js` is a small Earth: three bands over a deep ocean, CO2 in four stores, methane, dirty air that cools, a sunshade. Calibrated to 2026: 427.7 ppm, 43.3 Gt CO2 a year, 1.37 °C. A look every half year. `person.js` operator and goals, `goals.mjs` writes `goals.js`, page through `plant/build.py`.

- simple: net CO2, methane, shade -> warming, CO2, methane
- hard: net CO2, methane, shade north / tropics / south, thinner ice clouds -> also north minus south, poles minus tropics, rain

What the list has to get right: CO2 is a tank (integrating), a step-response model can't hold that. `Tank` tells the controller the rise per year instead, with a target that follows from the level. With the level itself: 60% instead of 64% (simple, 5001-5020), 46% instead of 61% (hard, seeds 1-10), ready after 302 instead of 121 looks (simple).

`test/climate.mjs simple|hard [first seed] [runs] [print] [trouble 0-5 or -] [looks watching] [same|new] [1|0 tank]`: watches a practice Earth for 500 looks, then steers a new one with another sensitivity (+-13%), permitted again after every hand-back. Built on 1-10, tested on 5001-5020 (trouble 3 was run a second time there after its code was corrected). Operator / co-driver:

| | simple | hard |
|---|---|---|
| no trouble | 58 / 64% | 21 / 60% |
| volcano | 57 / 63 | 23 / 59 |
| forests burn | 59 / 63 | 21 / 59 |
| darker poles | 58 / 64 | 17 / 60 |
| a third of the CO2 plan not done | 55 / 59 | 19 / 51 |
| shade stops | 22 / 18 | 5 / 15 |
| two handles swapped | 22 / 34 | 5 / 24 |

Ready after 121 looks (60 years) and 299 (150 years). Weak: that; CO2 overshoots from today's emissions; it can't say that a goal is out of reach for good.

## Nobody at the wheel

`villages/world.js`: 100 villages of 83 million people on the small Earth, no controller. Each grows to its basics and comfort, tires of luxury, copies neighbours, goes clean, adapts and gets hurt. Eight tendencies from 0 to 1 (`TEND`). `give` (from Popely): no pot; villages propose projects, others pledge effort taken from their own, building starts at a threshold. `w.table` (need seen from everywhere) and `w.stage` (givers share know-how) can be switched off for comparison. AI multiplies everything, coal and luxury included. Both changed after ChatGPT's critique, 29 Dec 2026. Start values are roughly real, all rules are invented. `villages/page.html` holds both languages, `villages/build.py` writes the pages. `test/villages.mjs [runs] [first seed]`: each tendency alone, all, all but one; `test/villages-all.mjs 4 5001`: all 256 combinations, the page's first table.

## Two showers meet

`two/`: two people as two showers, the bet, and the mini app. See `two/README.md`. `controller.js` unchanged.

`cloth/`: eight people carry a cloth full of water, a group that gets tired. See `cloth/README.md`.

## Philia

`philia.js` puts Philia in the corner of the sauna, plasma, column and reactor pages: `philia({name, chips, facts, state})`. With every message she gets a note about what the page shows. Column and reactor pass `philia` to `run()` in `plant/plant.js`; a page that doesn't (climate) stays without her. The shower, the maths page and the story have their own `window.philiaPage`. When numbers on a page change, change them in its `facts` too.
