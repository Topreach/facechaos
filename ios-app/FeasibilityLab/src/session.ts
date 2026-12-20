/** Shared round ownership. Controllers must supply outcomes, never mutate another round. */
export type Phase = 'instructions'|'running'|'paused'|'failed'|'complete'|'stopped';
export type Ticket = Readonly<{generation:number;game:number;stage:number}>;
export class GameSession {
  private generation=0;
  game=0;stage=1;coins=0;phase:Phase='instructions';
  recording:'off'|'recording'|'paused'|'finalizing'='off';
  readonly best:Record<number,number>={};
  get ticket():Ticket{return {generation:this.generation,game:this.game,stage:this.stage};}
  owns(ticket:Ticket){return ticket.generation===this.generation&&ticket.game===this.game&&ticket.stage===this.stage;}
  select(game:number,confirmed=false){
    if(!Number.isInteger(game)||game<0||game>14)throw new RangeError('Unknown game');
    if(this.recording!=='off')return 'finish-recording' as const;
    if((this.phase==='running'||this.phase==='paused')&&!confirmed)return 'confirm' as const;
    this.generation++;this.game=game;this.stage=1;this.coins=0;this.phase='instructions';return 'selected' as const;
  }
  start(){if(this.phase==='instructions'){this.generation++;this.phase='running';}}
  pause(){if(this.phase==='running'){this.phase='paused';if(this.recording==='recording')this.recording='paused';}}
  resume(){if(this.phase==='paused'){this.phase='running';if(this.recording==='paused')this.recording='recording';}}
  award(ticket:Ticket){if(!this.owns(ticket)||this.phase!=='running')return false;this.coins++;this.best[this.game]=Math.max(this.best[this.game]??0,this.coins);return true;}
  outcome(ticket:Ticket,won:boolean){if(!this.owns(ticket)||this.phase!=='running')return false;this.phase=won?'complete':'failed';return true;}
  retry(){if(this.phase!=='failed'&&this.phase!=='complete'&&this.phase!=='stopped')return false;this.generation++;this.stage=1;this.coins=0;this.phase='running';return true;}
  next(){if(this.phase!=='complete'||this.stage>=7)return false;this.generation++;this.stage++;this.phase='running';return true;}
  beginRecording(){if(this.phase!=='running'||this.recording!=='off')return false;this.recording='recording';return true;}
  finishRecording(){if(this.recording==='recording'||this.recording==='paused')this.recording='finalizing';}
  finalized(){if(this.recording==='finalizing')this.recording='off';}
  stop(){this.generation++;this.phase='stopped';this.finishRecording();}
}
