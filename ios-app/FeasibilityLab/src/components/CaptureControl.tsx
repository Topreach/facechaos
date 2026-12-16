import Svg,{Circle,Path,Rect} from 'react-native-svg';

/** Android CaptureButton geometry and colours in its 80-point control. */
export default function CaptureControl({paused,recording,busy}:{paused:boolean;recording:boolean;busy:boolean}) {
 return <Svg width={80} height={80} viewBox="0 0 80 80">
  <Circle cx={40} cy={40} r={36} fill="none" stroke="white" strokeWidth={3}/>
  <Circle cx={40} cy={40} r={27} fill={recording?'#FF355E':'#268D80'}/>
  {busy?<Path d="M40 26.32 A13.68 13.68 0 1 1 27.15 44.68" fill="none" stroke="white" strokeWidth={4}/>:paused?<Path d="M31.792 26.32 L53.68 40 L31.792 53.68 Z" fill="white"/>:<><Rect x={26.32} y={26.32} width={9.8496} height={27.36} rx={3} fill="white"/><Rect x={43.8304} y={26.32} width={9.8496} height={27.36} rx={3} fill="white"/></>}
 </Svg>;
}
