import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GameSession} from './session.ts';
test('every game requires confirmation and rejects old callbacks after a switch',()=>{
  for(let id=0;id<15;id++){const s=new GameSession();s.select(id);s.start();const old=s.ticket;s.award(old);assert.equal(s.select((id+1)%15),'confirm');assert(s.owns(old));assert.equal(s.select((id+1)%15,true),'selected');assert.equal(s.award(old),false);assert.equal(s.outcome(old,true),false);assert.equal(s.coins,0);assert.equal(s.stage,1);assert.equal(s.phase,'instructions');}
});
test('terminal failure cannot become a win and retry resets round but retains best',()=>{
 const s=new GameSession();s.start();const t=s.ticket;s.award(t);assert(s.outcome(t,false));assert.equal(s.outcome(t,true),false);assert.equal(s.award(t),false);assert(s.retry());assert.equal(s.coins,0);assert.equal(s.best[0],1);assert.equal(s.outcome(t,false),false);
});
test('seven stage progression retains coins and invalidates previous stage callbacks',()=>{
 const s=new GameSession();s.start();for(let stage=1;stage<=7;stage++){assert.equal(s.stage,stage);const t=s.ticket;s.award(t);s.outcome(t,true);assert.equal(s.next(),stage<7);if(stage<7)assert.equal(s.outcome(t,false),false);}assert.equal(s.coins,7);assert.equal(s.stage,7);
});
test('recording remains one take across pauses, retry and stages; switching waits for finalization',()=>{
 const s=new GameSession();s.start();assert(s.beginRecording());s.pause();assert.equal(s.recording,'paused');s.resume();assert.equal(s.recording,'recording');s.outcome(s.ticket,false);s.retry();assert.equal(s.recording,'recording');assert.equal(s.select(1,true),'finish-recording');s.finishRecording();assert.equal(s.beginRecording(),false);assert.equal(s.select(1,true),'finish-recording');s.finalized();assert.equal(s.select(1,true),'selected');
});
