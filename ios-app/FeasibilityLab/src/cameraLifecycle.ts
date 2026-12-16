/** iOS permission/system overlays are inactive, not an actual background exit. */
export function cameraLifecycleAction(state:string,requested:boolean):'background'|'foreground'|null {
  if(!requested)return null;
  if(state==='background')return 'background';
  if(state==='active')return 'foreground';
  return null;
}
