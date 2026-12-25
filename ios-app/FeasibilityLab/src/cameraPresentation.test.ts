import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cameraStatus,canRecord} from './cameraPresentation.ts';
const live={running:true,mode:0,awaitingStart:false,game:'running',paused:false,finalizing:false,recording:false,face:true,faceReady:true,soundReady:true,microphone:true};
test('camera status separates missing face, calibration, pause and readiness',()=>{
 assert.equal(cameraStatus({...live,face:false}),'camera_find_face');
 assert.equal(cameraStatus({...live,faceReady:false}),'camera_relax');
 assert.equal(cameraStatus({...live,face:false,paused:true}),'paused');
 assert.equal(cameraStatus({...live,awaitingStart:true}),'camera_choose');
 assert.equal(cameraStatus(live),'camera_ready');
 assert.equal(cameraStatus({...live,mode:3,face:false,soundReady:false}),'camera_quiet');
 assert.equal(cameraStatus({...live,mode:3,face:false}),'camera_ready');
 assert.equal(cameraStatus({...live,game:'failed'}),null);
 assert.equal(cameraStatus({...live,mode:14,soundReady:false,listening:true}),'camera_listening');
 assert.equal(cameraStatus({...live,mode:28,soundReady:false,listening:false}),'camera_speak');
});
test('new recordings cannot start on a frozen preview but existing takes can be stopped',()=>{
 assert.equal(canRecord(live),true);
 for(const changed of [{awaitingStart:true},{paused:true},{game:'failed'},{game:'complete'},{mode:-1},{running:false},{finalizing:true}])assert.equal(canRecord({...live,...changed}),false);
 assert.equal(canRecord({...live,paused:true,recording:true}),true);
 assert.equal(canRecord({...live,game:'failed',recording:true}),true);
});
