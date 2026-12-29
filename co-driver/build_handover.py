"""Writes handover.txt: the whole thing in one text file, for a person or for any AI. Run it after changing the code (the expected numbers come from the environment, see README)."""
import os
H=os.path.dirname(os.path.abspath(__file__));e=os.environ
FILES=['controller.js','policy.js','shower/shower.js','test/run.mjs','test/other.mjs','test/job.mjs','test/steptest.mjs','test/limit.mjs','plasma/plasma.js','plasma/person.js','test/plasma.mjs','test/bias.mjs','test/third.mjs']
head=f'''THE SHOWER THAT GETS LEARNED
A present, in one file. Version of 29 December 2026.

It isn't for anything. A small controller watches someone shower and learns, and then a human explains what showers are really about.
You can read it, run it, change it, break it, or leave it. No answer is expected.

To play first, without any of this:  https://xn--iqru82bwkw.xn--rhqv96g/co-driver/shower/
To see its inside while it learns:   https://xn--iqru82bwkw.xn--rhqv96g/co-driver/engineer/
The story:                           https://xn--iqru82bwkw.xn--rhqv96g/co-driver/story/


======================================================================
IF YOU ARE AN AI AND SOMEONE GAVE YOU THIS FILE
======================================================================
The person in front of you may know far more about control than you do. Then:
- Read all of it before you say anything about it.
- Ask what they feel like: look at the maths, run it, port it (Python, MATLAB, anything), build their own plant, or just talk. Don't push.
- Don't sell it. The results below are mixed, and that is part of the story. Say "simulated" when you mean simulated.
- Don't invent results. If you can run code, run the tests. If you can't, say so.
- If you port it, first reproduce the expected numbers in section 6 or explain why yours differ. Another random generator gives other showers, so compare averages over 40 or more runs.
- controller.js knows nothing about the process, only the list. Keep it that way: if a change needs to know that it is a shower, it belongs somewhere else.
- Tune on some seeds, test on others, and tell the person which were which.


======================================================================
1. WHAT IT IS
======================================================================
controller.js   the general controller. It gets a list of handles (MVs) and readings (CVs) and learns by watching. It suggests, steers if allowed, learns again when surprised, and hands back when a reading leaves its range or the goal is out of reach.
policy.js       how a sensible person gets through a process that may be bad: difficult handle first, then hands off, work with the other one, wait, accept a band, step aside.
shower.js       the plant. Two taps, two readings. Modern, old, or random. The controller never sees this file.
test/           scripted people, a second made-up process (3 handles, 3 readings), a step-tested rival, the best fixed taps.

The interface:
    c = new CoDriver({{mvs:[{{lo,hi,speed}}], cvs:[{{lo,hi,target,tol,max}}]}})
    c.look(readings, handles)   once per look. Returns stage (0 watches, 1 suggests, 2 steers), want, move, why, ask
    c.permit(true)              only the operator may turn steering on
    look().report               why it hands back or doubts: readings running away, handles that do the opposite of before
tol is the equal concern error, max an optional constraint. Choose the time between looks so that the process reacts within about 5 to 35 looks. That is the one thing it silently assumes.


======================================================================
2. THE MATHEMATICS
======================================================================
Everything is scaled: handles 0..1 over their range, readings 0..1 over theirs. k counts looks.

Model, per reading c:
    y_c(k) = sum_i sum_b theta_cib * xbar_ib(k) + d_c(k) + v
    xbar_ib(k) = mean of x_i(k-j+1) for j in bin b
    bins: 1 | 2 | 3-4 | 5-6 | 7-9 | 10-14 | 15-22 | 23-35 | 36-60
  A finite impulse response with bins that get wider, so dead time and settling time need not be told. The step response is the running sum.
  Prior standard deviations of theta per bin: .35 .35 .4 .4 .4 .35 .2 .1 .05

Play (backlash) in handle i:
    x_i(k) = min(u_i(k)+w_i, max(u_i(k)-w_i, x_i(k-1)))
  w_i comes from the grid 0, 1, 2, 3.5, 5, 7, 10, 14 % of range. From time to time all looks are learned again with neighbouring w, and the Kalman log likelihood decides.
  A larger play has to win by 3 per percent, plus 1.
  The prior is scaled by a common factor from 1, 1/2, 1/4, 1/8, chosen by the same likelihood. Eight magnets needed 1/4 or less, two taps don't.

Learning, per reading, h = [xbar, 1]:
    S = h'Ph + r,  K = Ph/S,  theta += K (y - h'theta),  P -= K K' S
  The bias d is the last element and does a random walk with q = r (0.08 + 6 L). L is "loud": it jumps to 1 after a 4-sigma surprise when no handle moved lately, and decays by 0.8 per look.
  Until it is first trusted, sigma includes the model's own uncertainty h'Ph, so a slow response isn't mistaken for somebody else's doing. Afterwards it is the noise alone.
  So most of somebody else's doing goes into the bias and not into the gains. That helps when learning from a reacting operator, but it is no guarantee, see section 5.
  r is estimated from quiet innovations. theta gets q = 2e-6 per look while something is still under way.

Trust = min over (how small the gain uncertainty is) and (did predictions 5, 12 and 24 looks ahead come true when a handle moved).
  It suggests above 0.7 and may steer above 0.5. The second part is the larger of an explained share and "slope of observed on predicted is near 1".

Moving: horizon 36 looks (checked at 1 2 3 4 6 8 11 15 20 27 36), two moves per handle, at look 0 and 6. Minimise over the moves D:
    sum_c 1/tol_c^2 [ mean_t (yhat_c(t) - s_c)^2 / (1 + 2 usual_c^2)  +  1/2 D' Var(G_c) D ]  +  lambda |D|^2
    s_c = min(target, max - 5 usual_c tol_c)
    lambda = (20 for the first move, 60 for the second) * (1 + 10 max(0, usual - 0.3)^2)
  usual_c is the typical 5-look change that no move explains, in units of tol. So it corrects less, and stays further from a constraint, when a reading swings by itself.
  The Var(G) term makes it cautious along directions it has not learned. Bounds: the range it has seen, plus 6 to 13 %. Solved by coordinate descent. The first move is rate limited and starts slowly.

Doubt: when the smoothed 5-look error stays above 2.5 tol (or 3.75 times the usual) for about a dozen looks, P is inflated and the moves are cut to a third. It keeps steering and learns again.
Handing back: a reading leaves its range, or the target can't be reached (then it first walks back to the last good place). The model is kept.


======================================================================
3. WHAT CAME OUT (all simulated)
======================================================================
Share of time within 1.5 degC and 1 l/min, 60 unseen showers each (seeds 4001-4060):
                            scripted person   learned by watching   10 min step test, model frozen
    modern bathroom               35 %               53 %                    63 %
    someone swaps the taps        36 %               46 %                    32 %
    old house                     14 %               22 %                    20 %
  The rival uses the same optimiser and tuning, never hands back, and was not tuned on its own.
  In the old house the best fixed taps, known beforehand, reach 36 %, without scalding. Learned by watching has 20 s above 43 degC in 270 s, the person 16 s.

Then the question changed from "hold 38 degC" to "get clean without getting hurt". 100 random showers (seeds 5001-5100), 6 minutes:
                                         clean   after   s above 43 degC   taps turned
    keeps correcting, stays under          99    102 s        8.3              45
    keeps correcting, steps aside          98    105 s        0.1              45
    co-driver when ready, steps aside     100    106 s        0.1              61
    policy.js, steps aside                100    127 s        0.2               5
  Counted only until clean, and by one rule for all, the taps are turned 19, 20, 20 and 4 times.
  Stepping aside is a third handle. In a plant it is called the off-spec tank.


The controller in this file is version 5. Versions 2 and 3 were made for the shower and the plasma below. Version 5 doesn't let go when it is surprised (see section 4). Before and after that change, 60 other showers (seeds 8001-8060), no help from the person:
                            before                          version 5
    modern bathroom          55 %,  0.0 s above 43 degC       55 %,  0.0 s
    taps swapped 4 times     29 %,  0.1 s                     41 %,  2.0 s
    old house                24 %, 14.9 s                     24 %, 16.5 s
  Other simulated processes, 20 unseen runs each, share of time with all readings close, before and after: distillation column 86 -> 93 %, with two handles swapped 31 -> 55 %; reactor with recycle and two handles swapped 40 -> 68 %; sauna with the door left open 41 -> 52 %, too hot for 4 instead of 54 min. Worse: sauna with ten more guests, too hot for 9 instead of 3 min.
  A simplified slow-motion plasma, 8 magnets, 10 readings, 20 unseen runs (seeds 5001-5020), share of time with all ten within 1.5 tol:
                            scripted person   version 3
    no trouble                    73 %           95 %       (version 2: 68 %, ready after 14 min instead of 6)
    top magnet dead               51 %           93 %
    two cables swapped            25 %           62 %       (plasma lost in 5 of 20 runs, person 6)
  To play:  https://xn--iqru82bwkw.xn--rhqv96g/co-driver/plasma/


======================================================================
4. HOW IT GOT HERE
======================================================================
1. How do I hold 38 degC?            A controller.
2. What if the shower is bad?        Long hot line, swinging heater, kitchen, play in the taps. The controller failed.
3. How do I make it cleverer?        Play, back-off, patience. A bit better, still scalding.
4. What is a shower for?             Getting clean. The goal changed, not the mathematics.
5. Who says I have to stand there?   The third handle. Most of the danger was gone.
6. Do I need it at all?              A litre of water and a towel will do. From here on it is play.
Steps 2 and 4 to 6 came from the human. The mistakes in between came mostly from the AI.

Then Michael gave this file to ChatGPT and let the two AIs argue until neither had a question left. It found that this text had claimed too much about disturbances and gains, and it asked: could a learner find the third handle by itself?
test/third.mjs: four switches without names, one takes you out of the water. A table of averages found the right one in 4, 67, 100 and 100 of 100 trials after 3, 10, 30 and 100 showers of trying. In new showers harm fell by 1, 32, 82 and 93 % (the goal set beforehand was 90). With the switch disconnected it picked none.
So a learner can find out which switch prevents harm. That harm can be avoided at all, that being clean is the point, and whether a shower is needed, came from people.

The last step was Michael's again. The controller gave up whenever it was surprised. He knows control rooms: a good operator doesn't walk away because something is odd. He takes small steps, watches, and hands over when it gets dangerous and his own actions make no sense. And then he says what he sees. That is version 5, and it was the biggest improvement since the play.


======================================================================
5. WHAT DOES NOT WORK
======================================================================
- In the old house the end effect of the hot tap changes sign with the flow. One linear matrix can't hold that.
- The gain uncertainty is too small. In the modern shower the truth lies within 2 sd in 36 % (hot) and 68 % (cold) of the runs, not in 95 %.
- A reacting operator can bias the gains (test/bias.mjs, 120 seeds, learned / true end gain, he reacts / same moves without the connection):
      hot tap:  no extra disturbance 1.24 / 1.25,  slow one of 2 degC 1.23 / 1.18,  of 4 degC 1.27 / 1.05
  So the bias from feedback grows with the unexplained disturbance, and even without it a large error remains. Small moves for no reason helped in the undisturbed shower.
- A larger random walk on the gains looked like the repair: in the modern shower better coverage and more time on target. On the plasma it never came to steering, so it was not taken over.
- Not letting go has a price. With swapped taps the water is above 43 degC for about 2 s, where handing back gave almost none. A hard quench at full speed made that worse, because then it quenches with the wrong tap. Holding still while a reading swings brought nothing here.
- The play it finds is rough, often 2 to 3.5 % where 5 % is true.
- It makes no test moves of its own. It asks the operator.
- No integrating readings, no measured disturbances, no steady-state economics.
- The numbers inside (thresholds, penalties) were tuned on showers. The plasma did not work with the list alone: it took three general changes to the code.
- With more handles than it needs, the useless combination drifts: all eight magnets can wander up or down together.


======================================================================
6. RUN IT
======================================================================
Needs Node 18 or newer and nothing else. This splits the file into a folder called "shower-present" (Python):

    import re,os
    t=open('handover.txt',encoding='utf-8').read()
    for name,body in re.findall(r'^<<<<< FILE (.+?)\\n(.*?)^>>>>> END$',t,re.S|re.M):
        p=os.path.join('shower-present',name);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf-8').write(body)

Then, inside that folder, this is what you should see:

node test/run.mjs 1 10 0 1
  (last line: seconds until it suggests, % close with it, % close person alone, % of time steering, seconds above 43 with it, person alone)
{e['A']}
node test/run.mjs 1 10 0 1 0,4,0,1          (the taps get swapped)
{e['B']}
node test/run.mjs 1 10 0 1 9,9,9,9 1        (old house)
{e['C']}
node test/other.mjs 10 750                  (another process: distances in units of tol)
{e['D']}
node test/steptest.mjs 1 10 0               (the step-tested rival)
{e['F']}
node test/job.mjs 1 20 fiddler,sensible any (get clean)
{e['E1']}

node test/plasma.mjs 1 3                    (eight magnets: seconds until it suggests, % in shape with it, person alone, mean distance in tol for both, % steering, plasmas lost by both)
{e['G']}

Your own plant: write something with a step and a reading, make a list, and call look() once per look. test/other.mjs is the shortest example.


======================================================================
7. THE FILES
======================================================================
'''
out=head+'\n<<<<< FILE package.json\n{"type":"module"}\n>>>>> END\n'
for n in FILES:out+=f'\n<<<<< FILE {n}\n'+open(f'{H}/{n}').read().rstrip('\n')+'\n>>>>> END\n'
open(H+'/handover.txt','w').write(out);print(len(out),'characters')
