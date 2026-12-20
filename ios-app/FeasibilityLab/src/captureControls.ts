export type CaptureState={mode:number;game:string;paused:boolean;stage:number;finalizing:boolean;awaitingStart?:boolean};
export type CaptureIntent={action:'choose'|'brief'|'retry'|'next'|'none'}|{action:'setPaused';value:boolean};

/** The native round is authoritative, including after returning from a sheet. */
export function primaryIntent(state:CaptureState):CaptureIntent {
  if(state.finalizing)return {action:'none'};
  if(state.mode<0)return {action:'choose'};
  if(state.awaitingStart)return {action:'brief'};
  if(state.game==='complete'&&state.stage<7)return {action:'next'};
  if(state.game!=='running')return {action:'retry'};
  return {action:'setPaused',value:!state.paused};
}
