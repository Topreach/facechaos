// Empirical face-responsiveness probe: feeds synthetic landmark readings through
// the real AppleRules.acceptFace pipeline and measures detection latency.
const rules = require('../FeasibilityLab/modules/face-chaos-lab/ios/Resources/face-chaos-rules.js');

const NEUTRAL = { jaw: .05, smile: .06, blink: .04, teeth: 0, wide: .05, squeeze: .05 };
const EXPR = {
  MOUTH:  { jaw: .55, smile: .06, blink: .04, teeth: 0, wide: .05, squeeze: .05 },
  SMILE:  { jaw: .05, smile: .60, blink: .04, teeth: 0, wide: .05, squeeze: .05 },
  BLINK:  { jaw: .05, smile: .06, blink: .85, teeth: 0, wide: .05, squeeze: .05 },
  WIDE:   { jaw: .05, smile: .06, blink: .05, teeth: 0, wide: .80, squeeze: .05 },
  SQUEEZE:{ jaw: .05, smile: .06, blink: .75, teeth: 0, wide: .05, squeeze: .60 },
  TEETH:  { jaw: .30, smile: .30, blink: .04, teeth: 0, wide: .05, squeeze: .05, upperUp: .65, lowerDown: .40 },
};

function reading(e) {
  return {
    present: 1, noseX: .5, faceWidth: .3, top: .2, bottom: .6,
    jawOpen: e.jaw, mouthSmileLeft: e.smile, mouthSmileRight: e.smile,
    eyeBlinkLeft: e.blink, eyeBlinkRight: e.blink,
    eyeWideLeft: e.wide, eyeWideRight: e.wide,
    eyeSquintLeft: e.squeeze, eyeSquintRight: e.squeeze,
    cheekSquintLeft: e.squeeze * .8, cheekSquintRight: e.squeeze * .8,
    browDownLeft: e.squeeze * .7, browDownRight: e.squeeze * .7,
    noseSneerLeft: e.squeeze * .7, noseSneerRight: e.squeeze * .7,
    mouthUpperUpLeft: e.upperUp || .05, mouthUpperUpRight: e.upperUp || .05,
    mouthLowerDownLeft: e.lowerDown || .05, mouthLowerDownRight: e.lowerDown || .05,
    pixels: [], xs: [], ys: [], cropWidth: 0, cropHeight: 0,
  };
}

let now = 0;
const DT = 33; // ~30fps
function feed(owner, expr, frames, trial) {
  const hits = [];
  for (let i = 0; i < frames; i++) {
    now += DT;
    const r = JSON.parse(rules.acceptFace(reading(expr), now, 1, false, trial === undefined ? -1 : trial));
    if (r.action >= 0) hits.push({ at: now, action: r.action, ready: r.ready });
  }
  return hits;
}

function run(label, exprName, trial, opts = {}) {
  now = 0;
  rules.resetFace();
  const owner = rules.create(opts.mode || 0, 7, opts.stage || 1, 0);
  rules.face(owner, true, true);
  for (let i = 0; i < 40; i++) rules.step(owner, 0.05); // countdown out
  // calibrate: neutral frames until ready
  let t0 = now, readyAt = -1;
  for (let i = 0; i < 200 && readyAt < 0; i++) {
    now += DT;
    const r = JSON.parse(rules.acceptFace(reading(NEUTRAL), now, 1, false, trial));
    if (r.ready) readyAt = now - t0;
  }
  // expression burst with optional flicker
  const flick = opts.flick || 0;
  let fired = -1, firedAction = -1, status = '';
  for (let i = 0; i < 90; i++) {
    now += DT;
    const e = (flick && i % 7 === 3) ? NEUTRAL : exprName;
    const r = JSON.parse(rules.acceptFace(reading(e), now, 1, false, trial));
    status = r.status;
    if (r.action >= 0 && fired < 0) { fired = now - t0 - readyAt; firedAction = r.action; }
  }
  console.log(label.padEnd(46),
    'calib', readyAt + 'ms'.padEnd(6),
    'fireAfter', (fired >= 0 ? fired + 'ms' : 'NEVER').padEnd(7),
    'action', firedAction, status ? '| ' + status.slice(0, 40) : '');
  return fired;
}

console.log('== Emoji Gates (mode 0) per-expression latency ==');
run('gates MOUTH', EXPR.MOUTH, 0);
run('gates SMILE', EXPR.SMILE, 1);
run('gates WIDE_EYES', EXPR.WIDE, 4);
run('gates FACE_SQUEEZE', EXPR.SQUEEZE, 5);
console.log('== Flicker robustness (1 neutral frame every 7th) ==');
run('squeeze w/ flicker', EXPR.SQUEEZE, 5, { flick: 1 });
run('wide w/ flicker', EXPR.WIDE, 4, { flick: 1 });
run('mouth w/ flicker', EXPR.MOUTH, 0, { flick: 1 });
console.log('== Wrong-expression suppression (expected SMILE, do MOUTH) ==');
run('gates mouth-during-smile', EXPR.MOUTH, 1);
console.log('== Rearm after fire (smile, relax, smile) ==');
now = 0;
rules.resetFace();
const owner = rules.create(0, 7, 1, 0);
rules.face(owner, true, true);
for (let i = 0; i < 40; i++) rules.step(owner, 0.05);
feed(owner, NEUTRAL, 60, 1);
const h1 = feed(owner, EXPR.SMILE, 20, 1);
const h2 = feed(owner, NEUTRAL, 6, 1);
const h3 = feed(owner, EXPR.SMILE, 20, 1);
console.log('first fire at', h1.length ? h1[0].at : 'never', '| second fire at', h3.length ? h3[0].at : 'never');

console.log('== Realistic closed-lip smile profiles (expected SMILE) ==');
run('smile jaw .22 (big grin lifts jaw)', {jaw:.22,smile:.62,blink:.04,teeth:0,wide:.05,squeeze:.05}, 1);
run('smile jaw .26', {jaw:.26,smile:.62,blink:.04,teeth:0,wide:.05,squeeze:.05}, 1);
run('smile modest .40 jaw .10', {jaw:.10,smile:.40,blink:.04,teeth:0,wide:.05,squeeze:.05}, 1);
run('smile .55 jaw .19 + jaw-flicker', {jaw:.19,smile:.55,blink:.04,teeth:0,wide:.05,squeeze:.05}, 1, {flick:0});

console.log('== Dominance smile gate (any grin counts) ==');
run('grin jaw .30 smile .55', {jaw:.30,smile:.55,blink:.04,teeth:0,wide:.05,squeeze:.05}, 1);
run('laugh jaw .45 smile .60', {jaw:.45,smile:.60,blink:.04,teeth:0,wide:.05,squeeze:.05}, 1);
run('jaw-dominant laugh jaw .6 smile .35 (mouth cue)', {jaw:.6,smile:.35,blink:.04,teeth:0,wide:.05,squeeze:.05}, 0);
run('jaw-dominant laugh jaw .5 smile .45 (mouth cue)', {jaw:.5,smile:.45,blink:.04,teeth:0,wide:.05,squeeze:.05}, 0);

console.log('== Blendshape teeth channel (lip retraction) ==');
run('teeth grin upperUp .65 (target TEETH)', {jaw:.30,smile:.30,blink:.04,teeth:0,wide:.05,squeeze:.05,upperUp:.65,lowerDown:.40}, 2);
run('teeth faint upperUp .45 (below threshold)', {jaw:.30,smile:.30,blink:.04,teeth:0,wide:.05,squeeze:.05,upperUp:.45,lowerDown:.25}, 2);
run('open-mouth lowerDown .40 upperUp .05 (mouth cue)', {jaw:.55,smile:.06,blink:.04,teeth:0,wide:.05,squeeze:.05,upperUp:.05,lowerDown:.40}, 0);
run('big jaw-drop lowerDown .75 upperUp .10 (mouth cue)', {jaw:.70,smile:.10,blink:.04,teeth:0,wide:.05,squeeze:.05,upperUp:.10,lowerDown:.75}, 0);
run('open-mouth at teeth gate (must suppress)', {jaw:.55,smile:.06,blink:.04,teeth:0,wide:.05,squeeze:.05,upperUp:.05,lowerDown:.40}, 2);
