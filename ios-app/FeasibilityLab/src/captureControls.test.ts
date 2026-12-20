import {test} from 'node:test';
import assert from 'node:assert/strict';
import {primaryIntent} from './captureControls.ts';
const round={mode:0,game:'running',paused:false,stage:1,finalizing:false};
test('native round controls work without a separate UI-start flag',()=>{
 assert.deepEqual(primaryIntent(round),{action:'setPaused',value:true});
 assert.deepEqual(primaryIntent({...round,paused:true}),{action:'setPaused',value:false});
 assert.deepEqual(primaryIntent({...round,mode:-1}),{action:'choose'});
 assert.deepEqual(primaryIntent({...round,paused:true,awaitingStart:true}),{action:'brief'});
});
test('result controls distinguish retry, next stage and final completion',()=>{
 assert.deepEqual(primaryIntent({...round,game:'failed'}),{action:'retry'});
 assert.deepEqual(primaryIntent({...round,game:'complete'}),{action:'next'});
 assert.deepEqual(primaryIntent({...round,game:'complete',stage:7}),{action:'retry'});
 assert.deepEqual(primaryIntent({...round,finalizing:true}),{action:'none'});
});
