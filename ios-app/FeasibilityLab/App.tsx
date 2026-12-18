import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Alert,AppState,Button,Platform,SafeAreaView,ScrollView,StyleSheet,Text,TouchableOpacity,View,type ViewProps} from 'react-native';
import {requireOptionalNativeModule,requireNativeViewManager} from 'expo-modules-core';
import CameraScreen from './src/components/CameraScreen';
import {faceRequired,micRequired} from './src/gameInput';
import {cameraLifecycleAction} from './src/cameraLifecycle';
import {setLanguage,onLanguageChange,t,type Language} from './src/i18n';
import type {Reading,Source} from './src/inputTypes';

type Telemetry=Reading&{awaitingStart:boolean;faceStatus:string;faceSamples:number;faceEvent:number;faceAction:number;faceReady:boolean;teethThreshold:number;faceInput:boolean;soundInput:boolean;reverseHead:boolean;soundPrefs:Record<string,boolean>;bestGames:Record<string,number>;stageStars:Record<string,number>;roundGeneration:number;listening:boolean;mode:number;target:number;round:Record<string,unknown>;capturedFrames:number;renderedFrames:number;displayedFrames:number;previewAttached:boolean;clips:{name:string;bytes:number}[];stage:number;coins:number;best:number;lookMode:number;lookIntensity:number;lookWarmth:number;running:boolean;microphone:boolean;soundReady:boolean;fps:number;analysisMS:number;paused:boolean;game:string;worldTime:number;accepted:number;recording:boolean;finalizing:boolean;recordSeconds:number;written:number;dropped:number;hasClip:boolean;error:string;thermal:number;answerRequested?:boolean;notice?:string;audioEffects:boolean;audioMusic:boolean;ratingPrompt:boolean};
type LabModule={tutorial:(mode:number,action:number)=>Promise<string>;listen:()=>Promise<void>;start:()=>Promise<boolean>;enableSound:()=>Promise<void>;command:(action:string,amount:number)=>Promise<void>;language:()=>Promise<string>;rate:()=>Promise<void>;addListener:(name:string,callback:(event:Telemetry)=>void)=>{remove:()=>void}};
const lab=Platform.OS==='ios'?requireOptionalNativeModule<LabModule>('FaceChaosLab'):null;
const Camera=lab?requireNativeViewManager<ViewProps>('FaceChaosLab'):null;
const sources:Source[]=['mouth','smile','teeth','blink','eyes','squeeze','sound'];
const labels:Record<Source,string>={mouth:'Open mouth',smile:'Closed-lip smile',blink:'Blink',teeth:'Show teeth · experimental',eyes:'Widen eyes',squeeze:'Face squeeze',sound:'Gentle sound'};
const empty:Telemetry={awaitingStart:true,faceStatus:'Relax your face to calibrate',faceSamples:0,faceEvent:0,faceAction:-1,faceReady:false,teethThreshold:.6,faceInput:true,soundInput:true,reverseHead:false,soundPrefs:{},bestGames:{},stageStars:{},roundGeneration:0,listening:false,mode:-1,target:0,round:{},capturedFrames:0,renderedFrames:0,displayedFrames:0,previewAttached:false,clips:[],stage:1,coins:0,best:0,lookMode:0,lookIntensity:.55,lookWarmth:0,face:false,mouth:0,width:0,teeth:0,sound:0,running:false,microphone:false,soundReady:false,fps:0,analysisMS:0,paused:false,game:'idle',worldTime:0,accepted:0,recording:false,finalizing:false,recordSeconds:0,written:0,dropped:0,hasClip:false,error:'',thermal:0,audioEffects:true,audioMusic:true,ratingPrompt:false};


function Action({title,onPress,disabled=false}:{title:string;onPress:()=>void;disabled?:boolean}){return <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={onPress} style={[styles.button,disabled&&styles.disabled]}><Text style={styles.buttonText}>{title}</Text></TouchableOpacity>;}
export default function App(){
  const [data,setData]=useState(empty),[source,setSource]=useState<Source>('mouth'),[sensitivity,setSensitivity]=useState(1),[count,setCount]=useState(0),[message,setMessage]=useState('Choose an expression to test the Android detector.'),[busy,setBusy]=useState(false);
  const [calibration,setCalibration]=useState({ready:false,samples:0});
  const cameraRequested=useRef(false);
  const seenEvent=useRef(0),counts=useRef<Record<Source,number>>({mouth:0,smile:0,teeth:0,blink:0,eyes:0,squeeze:0,sound:0}),latest=useRef(empty),ratingShown=useRef(false);
  const command=useCallback((action:string,amount=0)=>{
    if(action==='listen')return lab?.listen().catch((e:Error)=>Alert.alert('Speech unavailable',e.message));
    if(action==='soundInput'&&amount>0)return lab?.command(action,amount).then(()=>lab.enableSound()).catch((e:Error)=>Alert.alert('Microphone unavailable',e.message));
    return lab?.command(action,amount).catch((e:Error)=>setMessage(e.message));
  },[]);

  useEffect(()=>{
    if(!lab)return;
    void lab.language().then(code=>{setLanguage(code===''?'':(code as Language));}).catch(()=>{});
    const languageListener=onLanguageChange(()=>{setData(prev=>({...prev}));});
    const listener=lab.addListener('onStatus',event=>{
      latest.current=event;setData(event);
      if(event.answerRequested){
        const quiz=event.mode>=15;
        Alert.alert(quiz?'Answer the question':'Name the country',quiz?'Say A, B or C, speak the full answer, or type it.':'Speak its English name or type your answer.',[
          {text:'Cancel',style:'cancel',onPress:()=>{void command('answerDismiss');}},
          {text:'Speak answer',onPress:()=>{void command('listen');}},
          {text:'Type answer',onPress:()=>{void command('answerEntry',1);Alert.prompt(quiz?'Your answer':'Which country?',quiz?'Say the letter or the answer text':'Enter its English name',[{text:'Cancel',style:'cancel',onPress:()=>{void command('answerEntry',0);}},{text:'Answer',onPress:answer=>{if(answer?.trim())void command('answer:'+answer);void command('answerEntry',0);}}]);}}
        ]);
      }
      if(event.notice)setMessage(event.notice);
      // RatingPolicy parity: the engine flags a due review prompt after 3+ completed
      // rounds; show it once until the player answers via ratingDone.
      if(event.ratingPrompt&&!ratingShown.current){
        ratingShown.current=true;
        Alert.alert(t('rate'),t('rate_sub'),[
          {text:t('not_now'),style:'cancel',onPress:()=>{ratingShown.current=false;void command('ratingDone',0);}},
          {text:t('never_ask'),style:'destructive',onPress:()=>{void command('ratingDone',2);}},
          {text:t('rate'),onPress:()=>{void lab?.rate();void command('ratingDone',1);}}
        ]);
      }
      if(event.error)setMessage(event.error);
      setCalibration({ready:event.faceReady,samples:event.faceSamples});
      if(event.faceEvent>seenEvent.current){
        seenEvent.current=event.faceEvent;
        const key:Source|undefined=(['mouth','smile','teeth','blink','eyes','squeeze','sound'] as Source[])[event.faceAction];
        if(key){counts.current[key]++;setCount(counts.current[key]);}
      }

    });
    const lifecycle=AppState.addEventListener('change',state=>{const action=cameraLifecycleAction(state,cameraRequested.current);if(action){void command(action);}});
    return()=>{listener.remove();languageListener();lifecycle.remove();void command('background');};
  },[command]);
  async function start(){if(!lab)return;cameraRequested.current=true;setBusy(true);setCalibration({ready:false,samples:0});try{await lab.start();setMessage('Relax your lips and eyes to calibrate, then follow the game cue.');}catch(error){cameraRequested.current=false;setMessage(String(error));}finally{setBusy(false);}}
  /** Hands-free policy (iOS): no tap/hold fallback. Every game requires its
      primary control - face tracking for face games, the microphone for any
      game with sound-driven actions or spoken answers. */
  async function launch(mode:number):Promise<boolean>{
    if(!lab)throw new Error('Install the native iPhone build to play.');
    if(faceRequired(mode)&&!latest.current.faceInput){await lab.command('faceInput',1);setMessage('Face controls are required for this game - enabled.');}
    const required=micRequired(mode);
    if(required&&!latest.current.soundInput)await lab.command('soundInput',1);
    if(required){
      try{await lab.enableSound();}
      catch{
        await new Promise<void>(resolve=>Alert.alert('Microphone needed','This game is controlled by sound only. Allow microphone access in Settings, or choose another game.',[
          {text:'Open Settings',onPress:()=>{void lab.command('openSettings',0);resolve();}},
          {text:'Choose another game',style:'cancel',onPress:async()=>{await lab.command('closeGame',0);resolve();}},
          {text:'Stay',style:'cancel',onPress:()=>resolve()}
        ]));
        return false;
      }
    }
    await lab.command('startGame',mode);
    return true;
  }
  function select(next:Source){
    if(next===source)return;
    if(data.recording||data.finalizing){setMessage('Finish recording before switching controls.');return;}
    applySource(next);
  }
  function applySource(next:Source){setSource(next);setCount(counts.current[next]);void command('source:'+next);if(next==='sound')void lab?.enableSound().catch((e:Error)=>setMessage(e.message));}
  function calibrate(){setCalibration({ready:false,samples:0});counts.current={mouth:0,smile:0,teeth:0,blink:0,eyes:0,squeeze:0,sound:0};setCount(0);void command('calibrate');setMessage('Look straight ahead with a relaxed face and remain quiet.');}


  const diagnostics=<SafeAreaView style={styles.safe}><ScrollView contentContainerStyle={styles.body}>
    <Text style={styles.heading}>{t('face_check')}</Text><Text style={styles.copy}>{t('rv_face_help')}</Text>
    {!lab||!Camera?<View style={styles.warning}><Text style={styles.heading}>Custom iOS build required</Text><Text style={styles.copy}>This screen cannot test native features in Snack, Expo Go, a browser or Android. No camera or reaction is simulated. Install the signed development build on the iPhone.</Text></View>:<>
      <Action title={data.running?'Restart camera permissions/session':'Enable camera'} onPress={start} disabled={busy||data.recording||data.finalizing}/>
      <Text style={styles.diagnostic}>{data.running?'Camera session active':'Camera stopped - tap Enable camera above'}</Text>
      {!!data.error&&<Text accessibilityRole="alert" style={styles.message}>{data.error}</Text>}
      <Text style={styles.diagnostic}>Frames: capture {data.capturedFrames} / render {data.renderedFrames} / display {data.displayedFrames}. Preview {data.previewAttached?'attached':'not attached'}. Build 11.</Text>

      <Text style={styles.heading}>{t('look_title')}</Text><Text style={styles.copy}>{t('look_note')}</Text>
      <View style={styles.wrap}>{[t('look_off'),t('look_natural'),t('look_smooth')].map((name,index)=><TouchableOpacity key={name} accessibilityRole="button" accessibilityState={{selected:data.lookMode===index}} style={[styles.lookButton,data.lookMode===index&&styles.selected]} onPress={()=>{void command('lookMode',index);}}><Text style={data.lookMode===index?styles.selectedText:styles.buttonText}>{name}</Text></TouchableOpacity>)}</View>
      <Text style={styles.copy}>{t('look_intensity')}</Text><View style={styles.wrap}>{[.25,.55,.85].map(value=><Action key={value} title={`${Math.round(value*100)}%`} onPress={()=>{void command('lookIntensity',value);}}/>)}</View>
      <Text style={styles.copy}>{t('look_warmth')}</Text><View style={styles.wrap}>{[-1,0,1].map(value=><Action key={value} title={value<0?'Cool':value>0?'Warm':'Neutral'} onPress={()=>{void command('lookWarmth',value);}}/>)}</View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('look_compare')} onPressIn={()=>{void command('compare',1);}} onPressOut={()=>{void command('compare',0);}} style={styles.chip}><Text>{t('look_compare')}</Text></TouchableOpacity>
      <Text style={styles.diagnostic}>Stage {data.stage}/5 - Coins {data.coins} - Best {data.best}</Text>
      {data.game==='complete'&&data.stage<5&&<Action title={t('next_stage')} onPress={()=>{void command('next');}}/>}

      <Text style={styles.diagnostic}>Sensitivity {Math.round(100/sensitivity)}%</Text><Text style={styles.heading}>Choose one control</Text><View style={styles.wrap}>{sources.map(item=><TouchableOpacity key={item} accessibilityRole="button" accessibilityState={{selected:source===item}} onPress={()=>select(item)} style={[styles.chip,source===item&&styles.selected]}><Text style={source===item?styles.selectedText:styles.buttonText}>{labels[item]}</Text></TouchableOpacity>)}</View>
      <Text style={styles.copy}>{source==='sound'?'Make a short soft sound, then go quiet. Use comfortable volume; never shout.':source==='teeth'?'Show your front teeth comfortably, even with a nearly closed jaw. Compare against lips and an open mouth with teeth covered.':'Relax between expressions. Keep your eyes and mouth visible.'}</Text>
      <Text style={styles.diagnostic}>{data.face?'Face found':'NO FACE'} · {calibration.ready?'Calibrated':`Calibration samples ${calibration.samples}`} · {count} accepted {source} events</Text>
      <Text style={styles.diagnostic}>{data.faceStatus}</Text><Text style={styles.diagnostic}>Jaw {data.mouth.toFixed(3)} · smile {data.width.toFixed(3)} · teeth {data.teeth.toFixed(3)} / {data.teethThreshold.toFixed(3)}</Text>
      <Text style={styles.diagnostic}>Sound {data.sound.toFixed(2)} · {data.microphone?(data.soundReady?'ready':'remain quiet to calibrate'):'microphone unavailable'}</Text>
      <View style={styles.wrap}><Action title="Recalibrate" onPress={calibrate} disabled={!data.running}/>{[.8,1,1.2].map(value=><Button key={value} title={`${value}× sensitivity`} onPress={()=>{setSensitivity(value);void command('sensitivity',value);}}/>)}</View>
      <Text style={styles.heading}>{t('your_videos')}</Text><Text style={styles.copy}>{t('review_note')}</Text>
      {data.clips.map((clip,index)=><View key={clip.name} style={styles.check}><View style={{flex:1}}><Text style={styles.checkCopy}>{t('library_recording',index+1)}</Text><Text style={styles.diagnostic}>{(clip.bytes/1048576).toFixed(1)} MB</Text><View style={styles.wrap}><Action title={t('library_open')} disabled={data.recording||data.finalizing} onPress={()=>{void command('clip:'+clip.name);}}/><Action title={t('delete')} disabled={data.recording||data.finalizing} onPress={()=>Alert.alert(t('delete_confirm'),'',[{text:t('cancel'),style:'cancel'},{text:t('delete'),style:'destructive',onPress:()=>{void command('delete:'+clip.name);}}])}/></View></View></View>)}
      <Text style={styles.diagnostic}>{data.fps} output fps · {data.analysisMS.toFixed(1)}ms landmark processing · thermal state {data.thermal}</Text>
    </>}
    <Text style={styles.message}>{message}</Text>

  </ScrollView></SafeAreaView>;
  return <CameraScreen tutorial={async (mode,action)=>{if(!lab)throw new Error('Native iPhone build required');return lab.tutorial(mode,action);}} launch={launch} data={data} command={(action,amount)=>{void command(action,amount);}} rate={()=>{if(lab)void lab.rate().catch(()=>{});}} start={()=>{void start();}} diagnostics={diagnostics} camera={Camera?<Camera style={StyleSheet.absoluteFill}/>:null}/>;
}
const styles=StyleSheet.create({lookButton:{minHeight:48,minWidth:72,padding:10,borderRadius:18,backgroundColor:'#ddece4',alignItems:'center',justifyContent:'center'},safe:{flex:1,backgroundColor:'#fffaf0'},body:{padding:20,paddingBottom:50,maxWidth:720,width:'100%',alignSelf:'center'},eyebrow:{fontSize:11,fontWeight:'800',color:'#52736b',letterSpacing:1},title:{fontSize:32,fontWeight:'800',color:'#173e42',marginTop:10},copy:{fontSize:14,lineHeight:21,color:'#49695f',marginVertical:9},heading:{fontSize:19,fontWeight:'700',color:'#173e42',marginTop:18,marginBottom:6},camera:{width:'100%',aspectRatio:720/1280,backgroundColor:'#173e42',borderRadius:22,overflow:'hidden'},wrap:{flexDirection:'row',flexWrap:'wrap',gap:8,marginVertical:8},button:{minHeight:48,paddingHorizontal:15,paddingVertical:14,borderRadius:16,backgroundColor:'#f4d452',justifyContent:'center',marginVertical:4},buttonText:{fontWeight:'700',color:'#173e42',fontSize:14},disabled:{opacity:.4},chip:{minHeight:44,padding:13,borderRadius:16,backgroundColor:'#ddece4'},selected:{backgroundColor:'#173e42'},selectedText:{color:'#fffaf0',fontWeight:'700'},diagnostic:{fontSize:12,lineHeight:19,color:'#173e42',marginVertical:3},warning:{backgroundColor:'#e8dff4',padding:18,borderRadius:20,marginTop:20},message:{padding:14,backgroundColor:'#ddece4',borderRadius:14,color:'#173e42',marginTop:14},check:{flexDirection:'row',padding:12,gap:12,minHeight:48,marginVertical:3,backgroundColor:'#eef1e7',borderRadius:14},checkMark:{fontSize:23,color:'#29675e'},checkCopy:{flex:1,fontSize:13,lineHeight:20,color:'#173e42'}});
