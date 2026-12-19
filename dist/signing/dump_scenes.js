// Dumps overlay command streams (JSON) for store screenshot scenes.
// Usage: node dump_scenes.js <outdir>
const rules = require('../../ios-app/SharedRules/build/generated/teavm/js/face-chaos-rules.js');
const fs = require('fs');
const path = require('path');
const outDir = process.argv[2];

const H = +(process.env.WH || 844);
const SFX = process.env.SFX || '';
let owner = 0;
function snap(){ return JSON.parse(rules.snapshot()); }
function tick(n){ for (let i = 0; i < n; i++) rules.step(owner, .05); }
function render(){ return rules.render(H, 59, 145, -1, 0); }
function save(name, raw){
  const clean = raw.replace(/[\x00-\x1f]/g, ' ');
  fs.writeFileSync(path.join(outDir, name + SFX + '.json'), clean);
  console.log(name, 'ops:', JSON.parse(clean).length);
}
function fresh(mode, stage){
  rules.resetFace();
  rules.language('en');
  owner = rules.create(mode, 1234, stage, 0);
}

// 1. Emoji Gates (mode 0) mid-game — face actions match each gate.
fresh(0, 2);
for (let i = 0; i < 400; i++) {
  const g = snap();
  if (g.countdown === 0) rules.action(owner, g.target);
  rules.face(owner, true, true);
  rules.step(owner, .05);
  if (g.score >= 3 && i > 200) break;
  if (g.finished) break;
}
save('gates', render());

// 2. Animal Choir (mode 9) mid-game — dog pattern
fresh(9, 1);
rules.face(owner, false, true);
tick(160);
const patterns = { Dog:[.18,.18], Cat:[.8], Bird:[.12,.12,.12], Cow:[.65,.65], Sheep:[.65,.18], Duck:[.32,.32,.32], Owl:[.36,.36], Frog:[.16,.6,.16], Rooster:[.14,.14,.18,.6], Lion:[.7,.16,.16], Monkey:[.16,.16,.16,.16], Elephant:[.6,.16,.6] };
for (let i = 0; i < 300 && !snap().finished; i++) {
  const g = snap();
  let level = 0;
  if (!g.resolved && patterns[g.animal]) {
    let at = .35;
    for (const d of patterns[g.animal]) {
      if (g.phase >= at && g.phase < at + d) level = .5;
      at += d + .3;
    }
  }
  rules.sound(owner, level, true);
  rules.step(owner, .05);
  if (g.score >= 2) break;
}
save('choir', render());

// 3. Flag World Tour (mode 14) mid-question, resolved with flag card up
fresh(14, 2);
rules.face(owner, false, true);
tick(200);
const names = { JP:'Japan', FR:'France', DE:'Germany', IT:'Italy', NG:'Nigeria', UA:'Ukraine', PL:'Poland', IE:'Ireland' };
for (let i = 0; i < 600; i++) {
  const g = snap();
  if (g.countdown === 0 && !g.resolved && names[g.flag]) { rules.answer(owner, names[g.flag]); tick(6); break; }
  rules.step(owner, .05);
}
save('flag', render());

// 4. Traffic & Road Signs quiz card (mode 26) — iconic image card, pre-answer
fresh(26, 1);
rules.face(owner, false, true);
tick(160);
save('traffic', render());

// 5. Brain Challenge riddle (mode 24) resolved green
fresh(24, 1);
rules.face(owner, false, true);
tick(200);
const letters = ['a','b','c'];
for (let i = 0; i < 600; i++) {
  const g = snap();
  if (g.countdown === 0 && !g.resolved) {
    rules.answer(owner, g.quizAnswerIndex < 0 ? 'b' : letters[g.quizAnswerIndex]);
    tick(8);
    break;
  }
  rules.step(owner, .05);
}
save('brain', render());

// 6. Win state — first aid quiz completed
fresh(25, 1);
rules.face(owner, false, true);
tick(200);
for (let i = 0; i < 12000 && !snap().finished; i++) {
  const g = snap();
  if (g.countdown === 0 && !g.resolved) {
    rules.answer(owner, g.quizAnswerIndex < 0 ? 'b' : letters[g.quizAnswerIndex]);
  }
  rules.step(owner, .05);
}
const end = snap();
console.log('win scene won=', end.won, 'coins=', end.coins);
tick(30);
save('win', render());

console.log('done');
