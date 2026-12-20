const assert=require('node:assert/strict');
const rules=require('./build/generated/teavm/js/face-chaos-rules.js');
function snapshot(){return JSON.parse(rules.snapshot());}
let rounds=0;
for(let mode=0;mode<29;mode++)for(let stage=1;stage<=7;stage++){
 const owner=rules.create(mode,123,stage,0);
 const initial=snapshot();assert.equal(initial.mode,mode);assert.equal(initial.stage,stage);assert.equal(initial.coins,0);assert(initial.goal>0);assert(initial.instructions.length>10);
 rules.face(owner,false,true);rules.sound(owner,0,true);
 for(let i=0;i<50;i++)rules.step(owner,.05);
 rules.pause(owner,true);const paused=snapshot();rules.step(owner,.05);assert.deepEqual(snapshot(),paused);
 rules.pause(owner,false);
 const next=rules.create(mode,124,stage,0),fresh=snapshot();
 rules.action(owner,0);rules.step(owner,.05);rules.jump(owner,1);rules.answer(owner,'France');assert.deepEqual(snapshot(),fresh,'Old round callback changed replacement');assert(next>owner);
 rounds++;
}
assert.throws(()=>rules.create(29,0,1,0));
console.log(`PASS: ${rounds} actual Android-rule game/stage combinations, pause, replacement ownership and invalid mode`);

function tick(owner,seconds){for(let i=0;i<Math.ceil(seconds/.05);i++)rules.step(owner,.05);}
// Missing a physical gate must end immediately and stay terminal.
for(const mode of [0,1,3,4,6,7,8,13]){
 const owner=rules.create(mode,39,1,0);rules.face(owner,false,true);rules.sound(owner,0,true);
 for(let i=0;i<5000&&!snapshot().finished;i++)rules.step(owner,.05);
 const failed=snapshot();assert(failed.finished,`mode ${mode} never ended without input`);assert(!failed.won);
 tick(owner,5);rules.action(owner,0);rules.jump(owner,1);
 assert.deepEqual(snapshot(),failed,`mode ${mode} changed after terminal failure`);
}
// Passing gates, completing memory sequences, dodging traffic and accelerating
// must produce real wins, not just initialise successfully.
for(const mode of [0,2,5,6,7,10,12,13,14]){
 const owner=rules.create(mode,123,1,0);rules.face(owner,true,true);
 const names={JP:'Japan',FR:'France',DE:'Germany',IT:'Italy',NG:'Nigeria',UA:'Ukraine',PL:'Poland',IE:'Ireland'};
 for(let i=0;i<12000&&!snapshot().finished;i++){
  const g=snapshot();
  if([0,2,10].includes(mode))rules.action(owner,g.target);
  if(mode===5){rules.sound(owner,g.target===1&&g.phase%1>.6?1:0,true);if(g.target===0)rules.action(owner,0);}
  if(mode===6&&g.snackTreat&&g.phase>=1&&g.phase<=2)rules.action(owner,0);
  if(mode===7&&g.phase>=.5&&Math.abs(g.stackOffset)<.1)rules.action(owner,0);
  if(mode===12)rules.sound(owner,1,true);
  if(mode===13){let lane=0;while(g.trafficMask&(1<<lane))lane++;rules.lane(owner,lane-1);}
  if(mode===14&&g.countdown===0&&!g.resolved)rules.answer(owner,names[g.flag]);
  rules.step(owner,.05);
 }
 assert(snapshot().won,`mode ${mode} could not complete with valid input: ${JSON.stringify(snapshot())}`);
}
// Quiz-show family: spoken letters A/B/C (or any option for polls) complete rounds.
for(let mode=15;mode<29;mode++){
 const owner=rules.create(mode,123,1,0);rules.face(owner,false,true);rules.sound(owner,0,true);
 const letters=['a','b','c'];
 for(let i=0;i<12000&&!snapshot().finished;i++){
  const g=snapshot();
  if(g.countdown===0&&!g.resolved)rules.answer(owner,g.quizAnswerIndex<0?'b':letters[g.quizAnswerIndex]);
  rules.step(owner,.05);
 }
 const won=snapshot();
 assert(won.won,`quiz mode ${mode} could not complete by voice: ${JSON.stringify(won)}`);
 assert(won.coins>=won.goal,`quiz mode ${mode} missed praise coins`);
}
console.log('PASS: first-collision terminal rules and positive wins for gates, garden, duet, snacks, stack, memory, racing, dodge, flags and all fourteen spoken quizzes');

for(const mode of [1,3,4,8,9,11]){
 const owner=rules.create(mode,123,1,0);rules.face(owner,true,true);rules.sound(owner,0,true);
 const patterns={Dog:[.18,.18],Cat:[.8],Bird:[.12,.12,.12],Cow:[.65,.65],Sheep:[.65,.18],Duck:[.32,.32,.32],Owl:[.36,.36],Frog:[.16,.6,.16],Rooster:[.14,.14,.18,.6],Lion:[.7,.16,.16],Monkey:[.16,.16,.16,.16],Elephant:[.6,.16,.6]};
 let previous=.5;
 for(let i=0;i<14000&&!snapshot().finished;i++){
  const g=snapshot();let level=0;
  if(mode===1){if(g.target===0)level=g.phase>=2.05&&g.phase<=2.35?.8:0;else if(g.phase>=1.1)rules.action(owner,g.target);}
  if(mode===3){const velocity=(g.height-previous)/.05;level=g.height-g.corridor+velocity*.7>0?.5:0;previous=g.height;}
  if(mode===4)level=g.phase>=2.05&&g.phase<=2.35?.65:0;
  if(mode===8)level=g.charge<g.powerTarget&&!g.resolved?.5:0;
  if(mode===9&&!g.resolved){let at=.35;for(const duration of patterns[g.animal]){if(g.phase>=at&&g.phase<at+duration)level=.5;at+=duration+.3;}}
  if(mode===11)level=.5;
  rules.sound(owner,level,true);rules.step(owner,.05);
 }
 assert(snapshot().won,`sound mode ${mode} could not complete: ${JSON.stringify(snapshot())}`);
}
console.log('PASS: continuous microphone signals complete escape, voice runner, melody, launch, animal rhythms and glow');

let drawings=0;
for(let mode=0;mode<29;mode++)for(let stage=1;stage<=7;stage++){
 const owner=rules.create(mode,321,stage,0);rules.face(owner,true,true);rules.sound(owner,0,true);
 for(const seconds of [0,2.5,1]){
  tick(owner,seconds);
  const before=snapshot(),commands=JSON.parse(rules.render(844,59,145,-1,-1,-1,0));
  assert(commands.length>20,`Missing original artwork for ${mode}/${stage}`);
  let depth=0;
  for(const c of commands){assert(c[0]>=0&&c[0]<=13);if(c[0]===0)depth++;if(c[0]===1)assert(--depth>=0);}
  assert.equal(depth,0);assert.deepEqual(snapshot(),before,'Drawing changed gameplay');drawings++;
 }
 const tutorial=JSON.parse(rules.tutorial(mode,stage,-1));assert(tutorial.some(command=>command[0]>=7),'Missing original tutorial artwork');
}
assert.equal(JSON.parse(rules.catalog()).length,29);
console.log(`PASS: ${drawings} original Android scene command streams and 145 original tutorials; balanced drawing state and no gameplay mutation`);

{
 const owner=rules.create(2,321,1,0);rules.inputModes(owner,false,false);tick(owner,2.1);
 rules.touchDown(owner);rules.touchUp(owner);assert.equal(snapshot().score,1,'Touch did not plant');
 tick(owner,.6);rules.touchDown(owner);rules.touchUp(owner);assert.equal(snapshot().score,2,'Touch did not bloom');
 const replacement=rules.create(12,321,1,0);rules.inputModes(replacement,false,false);tick(replacement,2.1);rules.touchDown(replacement);tick(replacement,2);
 assert(snapshot().speed>100,'Touch accelerator failed');
 const fresh=snapshot();rules.touchUp(owner);rules.cancelTouch(owner);assert.deepEqual(snapshot(),fresh,'Stale touch changed a new game');
 const choir=rules.create(9,321,1,0);tick(choir,2.1);const animal=rules.guide(choir),before=snapshot();tick(choir,2);assert.deepEqual(snapshot(),before,'Guide advanced the round');rules.endGuide(choir);
 const samples=JSON.parse(rules.guideSamples(animal));assert(samples.length>8000&&samples.some(s=>s!==0),'Animal guide has no audio');
}
console.log('PASS: original touch fallback, accelerator, stale-touch isolation and paused animal guides');

{
 const owner=rules.create(0,73,1,0);rules.face(owner,true,false);
 const waiting=snapshot();tick(owner,1);assert.deepEqual(snapshot(),waiting,'Untracked face advanced the gate');
 rules.pause(owner,true);assert.equal(snapshot().paused,true,'Pause failed while waiting for a face');
 rules.pause(owner,true);assert.equal(snapshot().paused,true,'Repeated pause resumed the game');
 rules.pause(owner,false);assert.equal(snapshot().paused,false,'Resume failed while waiting for a face');
 tick(owner,1);assert.equal(snapshot().countdown,waiting.countdown,'Resume bypassed face safety');
 rules.face(owner,true,true);tick(owner,.2);assert(snapshot().countdown<waiting.countdown,'Tracked face did not release the countdown');
}
console.log('PASS: Pause/Resume remain responsive during face tracking wait; face readiness releases play');
