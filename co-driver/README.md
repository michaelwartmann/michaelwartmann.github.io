# The co-driver: one general self-learning controller

`controller.js` gets a list and nothing about the process, watches the operator, suggests, steers when allowed, and hands back when surprised.

    new CoDriver({mvs:[{lo,hi,speed}], cvs:[{lo,hi,target,tol}]})
    c.look(readings, handles)   // once per look; returns {stage 0|1|2, want, move, why, ask}
    c.permit(true|false)        // only the operator turns steering on

Choose the time between looks so that the process reacts within about 5 to 35 looks. That is the only hidden assumption about speed.

- `shower/`: first process. `shower.js` is the simulator (the controller never sees it), `page.html` the page in both languages, `build.py` writes `index.html` and `de/index.html`.
- `test/run.mjs [first seed] [runs] [print] [help] [troubles]`: scripted operator against co-driver.
- `test/other.mjs [runs] [learning looks] [first seed]`: a different process, 3 handles and 3 readings, same controller file.

Tuned on seeds 1-40 (shower) and 900-929 (other). Frozen, then tested on 2001-2060 and 5000-5039:

| | operator alone | co-driver |
|---|---|---|
| shower, time within 1.5 °C and 1 l/min | 35% | 50% |
| shower, seconds above 43 °C | 2.1 | 1.0 |
| shower, taps swapped once | 35% | 34%, handed back in 53 of 60 runs |
| other process | – | steers 52% of the time, 0.40 tolerances off once settled |

Old house (`node test/run.mjs 1 60 0 1 9,9,9,9 1`; long hot line, swinging heater, kitchen, 10 points of play in the taps): the same controller fails. 28 of 60 runs never reach a suggestion, 17% close to target against 16% for the operator alone. It has no idea of play in a handle, and it can't tell a kitchen from its own moves.

Not done yet: small test moves of its own (it asks the operator instead), the plasma with eight magnets, the column and the GTL-style reactor.
