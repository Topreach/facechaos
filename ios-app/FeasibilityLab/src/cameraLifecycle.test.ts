import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cameraLifecycleAction} from './cameraLifecycle.ts';
test('camera permission and transient inactive overlays never stop capture',()=>{
 assert.equal(cameraLifecycleAction('inactive',true),null);
 assert.equal(cameraLifecycleAction('unknown',true),null);
});
test('real background stops capture and foreground restores only an opted-in camera',()=>{
 assert.equal(cameraLifecycleAction('background',true),'background');
 assert.equal(cameraLifecycleAction('active',true),'foreground');
 for(const state of ['active','background','inactive'])assert.equal(cameraLifecycleAction(state,false),null);
});
