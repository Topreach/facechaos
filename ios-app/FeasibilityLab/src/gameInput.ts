import type {Source} from './inputTypes';

export function gameSource(mode:number,target:number):Source {
  if(mode===0)return (['mouth','smile','teeth','eyes','squeeze'] as Source[])[target]??'mouth';
  if(mode===1)return (['sound','smile','teeth'] as Source[])[target]??'mouth';
  if(mode===2)return target===0?'smile':'blink';
  if(mode===5)return target===0?'smile':'sound';
  if(mode===7)return 'smile';
  if(mode===10)return (['mouth','smile','teeth'] as Source[])[target]??'mouth';
  return [3,4,8,9,11,12,14].includes(mode)?'sound':'mouth';
}

/** Mirrors MiniGame.supportsMicrophone: mode 14 uses speech, not RMS sound. */
export const supportsMicrophone=(mode:number)=>[1,3,4,5,8,9,11,12].includes(mode);
/** Mirrors MiniGame.requiresMicrophone: Comet Launch and Firefly Glow are sound-only. */
export const requiresMicrophone=(mode:number)=>mode===8||mode===11;
/** Mirrors MiniGame.supportsFace. */
export const needsFace=(mode:number)=>[0,1,2,5,6,7,10,13].includes(mode);
/** iOS hands-free policy: Face Chaos is played by face, head, sound and speech
    only - unlike Android, there is no tap/hold fallback. Every game therefore
    requires its primary control: face tracking for face games, the microphone
    for games with any sound-driven action (including the duet/escape mixes and
    spoken flag answers). */
export const faceRequired=(mode:number)=>needsFace(mode);
export const micRequired=(mode:number)=>[1,3,4,5,8,9,11,12].includes(mode)||mode>=14;
/** SoundInputSettings defaults: voice-primary games start with the mic on. */
export const defaultSoundChoice=(mode:number)=>[3,4,9,12].includes(mode);
/** Modes whose microphone choice is remembered per game (Android SoundInputSettings.remember). */
export const soundPreferenceModes=[1,3,4,5,9,12];
export function soundChoiceFor(mode:number,prefs:Record<string,boolean>):boolean {
  if(requiresMicrophone(mode))return true;
  if(!supportsMicrophone(mode))return false;
  return prefs[String(mode)]??defaultSoundChoice(mode);
}
