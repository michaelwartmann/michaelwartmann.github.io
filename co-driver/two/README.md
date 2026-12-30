# Two showers meet
- `app.html` the mini app (German and English in one page), `people.js` names and washing customs, `cast.js` characters (the two are drawn separately), `two.js` the world, `build.py` writes `index.html` (site fonts), `preview.html` (Google fonts, not for the site) and `lab/index.html` (sliders and the bet).
- `BET.md` written before the first run, `run.mjs` the bet, `swing.mjs` when learners swing, `couples.mjs` couples who may leave, `results.txt` the one test on 21001+. `../controller.js` is unchanged.
- Changed between practice and test: small practice moves for the controllers (a calm pair taught them nothing), and "smile" no longer leaks the sign.
- Added for the app: `hurt` in two.js (who gets hurt gives worse for a while). It is 0 in the bet; results.txt was reproduced exactly after the change. The app uses wider tolerances (2.4 degC, 1.9 l/min).
- Speaking up: buttons tell the stranger a direction, not a number (`speak` in app.html, `hear` and `ack` in cast.js). The face alone corrects only 22% of the error per look.
- The strangers use the simple Person rule, not controller.js.
- `BET2.md`, `memory.mjs`, `results2.txt`: people come back, remember and may be guarded (`trust` in two.js, off in the first bet). 1.25 was added after practice, before the test. In the app: healing 0.0014, hurting 0.007.
- The group of eight became its own page: `../cloth/`.
