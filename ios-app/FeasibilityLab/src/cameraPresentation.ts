import {needsFace,micRequired} from './gameInput.ts';

export type CameraState={running:boolean;mode:number;awaitingStart:boolean;game:string;paused:boolean;finalizing:boolean;recording:boolean;face:boolean;faceReady:boolean;soundReady:boolean;microphone:boolean;listening?:boolean};

/** Camera visibility and sensor readiness are different states. Pause stays explicit. */
export function cameraStatus(state:CameraState){
 if(!state.running)return 'camera_connecting' as const;
 if(state.finalizing)return 'finishing' as const;
 if(state.awaitingStart||state.mode<0)return 'camera_choose' as const;
 if(state.game!=='running')return null;
 if(state.paused)return 'paused' as const;
 if(needsFace(state.mode)&&!state.face)return 'camera_find_face' as const;
 if(needsFace(state.mode)&&!state.faceReady)return 'camera_relax' as const;
 if(micRequired(state.mode)&&!state.microphone)return 'mic_required' as const;
 if(state.mode>=14)return state.listening?'camera_listening' as const:'camera_speak' as const;
 if(micRequired(state.mode)&&!state.soundReady)return 'camera_quiet' as const;
 return 'camera_ready' as const;
}

/** A new take requires moving gameplay; stopping an existing take is always available. */
export function canRecord(state:CameraState){
 return !state.finalizing&&state.running&&(state.recording||state.mode>=0&&!state.awaitingStart&&state.game==='running'&&!state.paused);
}
