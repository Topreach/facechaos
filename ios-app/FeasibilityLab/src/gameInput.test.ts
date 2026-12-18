import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gameSource,needsFace,faceRequired,micRequired,requiresMicrophone,soundChoiceFor,supportsMicrophone,defaultSoundChoice} from './gameInput.ts';
test('game cues select their intended physical input',()=>{
 assert.deepEqual([0,1,2,3,4].map(t=>gameSource(0,t)),['mouth','smile','teeth','eyes','squeeze']);
 assert.deepEqual([0,1,2].map(t=>gameSource(1,t)),['sound','smile','teeth']);
 assert.equal(gameSource(2,1),'blink');
 assert.equal(gameSource(5,0),'smile');assert.equal(gameSource(5,1),'sound');
 for(const mode of [3,4,8,9,11,12])assert.equal(gameSource(mode,0),'sound');
 assert(needsFace(13));assert(!needsFace(12));
});
test('microphone support mirrors Android MiniGame',()=>{
 for(const mode of [1,3,4,5,8,9,11,12])assert(supportsMicrophone(mode),`mode ${mode}`);
 for(const mode of [0,2,6,7,10,13,14])assert(!supportsMicrophone(mode),`mode ${mode}`);
 assert(requiresMicrophone(8));assert(requiresMicrophone(11));
 for(const mode of [0,1,2,3,4,5,6,7,9,10,12,13,14])assert(!requiresMicrophone(mode),`mode ${mode}`);
});
test('per-game sound choice mirrors Android SoundInputSettings',()=>{
 const prefs:Record<string,boolean>={'1':false,'5':true};
 assert(soundChoiceFor(8,{}));assert(soundChoiceFor(11,{}));
 assert(!soundChoiceFor(1,{}));assert(!soundChoiceFor(1,prefs));
 assert(soundChoiceFor(5,prefs));
 assert(soundChoiceFor(3,{}));assert(soundChoiceFor(4,{}));assert(soundChoiceFor(9,{}));assert(soundChoiceFor(12,{}));
 assert(!soundChoiceFor(0,{}));assert(!soundChoiceFor(14,{}));
 assert(defaultSoundChoice(9));assert(!defaultSoundChoice(1));
});
test('iOS hands-free policy requires each game primary control',()=>{
 // Face tracking is mandatory for every face game - there is no touch fallback.
 for(const mode of [0,1,2,5,6,7,10,13])assert(faceRequired(mode),`mode ${mode}`);
 for(const mode of [3,4,8,9,11,12,14])assert(!faceRequired(mode),`mode ${mode}`);
 // The mic is mandatory wherever a sound action has no hands-free alternative,
 // including the mixed duet/escape games and spoken flag answers.
 for(const mode of [1,3,4,5,8,9,11,12,14])assert(micRequired(mode),`mode ${mode}`);
 for(const mode of [0,2,6,7,10,13])assert(!micRequired(mode),`mode ${mode}`);
 // Every mic-supporting game is mic-required on iOS - no game can degrade to touch.
 for(let mode=0;mode<15;mode++)if(supportsMicrophone(mode))assert(micRequired(mode),`mode ${mode}`);
});
