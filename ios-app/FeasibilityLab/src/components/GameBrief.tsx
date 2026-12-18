import React,{useEffect,useState} from 'react';
import {Image,Pressable,StyleSheet,Switch,Text,View} from 'react-native';
import {ANIMAL_CHOIR,ANIMAL_NAMES,FACE_NOTE,HEAD_NOTE,MIC_REQUIRED_NOTE,SECTIONS,SOUND_NOTE,SPOKEN_SWITCH,previewNote,tutorialBody,type BriefStep} from '../gameBrief';
import {faceRequired,micRequired,needsFace,soundChoiceFor,supportsMicrophone} from '../gameInput';
import {language,t} from '../i18n';

export type BriefGame={id:number;name:string;description:string;instructions:string;color:string;controlBrief:string;singleLife:boolean;stages:{stage:number;goal:number;lives:number;speed:number}[]};
type Data={mode:number;running:boolean;bestGames:Record<string,number>;faceInput:boolean;soundInput:boolean;soundPrefs:Record<string,boolean>;round:Record<string,unknown>};
type Props={selected:BriefGame;data:Data;tutorial:(mode:number,action:number)=>Promise<string>;command:(action:string,amount?:number)=>void;record:boolean;setRecord:(value:boolean)=>void;begin:()=>void;launching:boolean;locked:boolean;onBack:()=>void};

const artCache=new Map<string,string>();
function Art({mode,action,tutorial}:{mode:number;action:number;tutorial:(mode:number,action:number)=>Promise<string>}){
 const key=`${mode}:${action}`;const [uri,setUri]=useState(artCache.get(key));
 useEffect(()=>{if(uri)return;let mounted=true;tutorial(mode,action).then(png=>{artCache.set(key,png);if(mounted)setUri(png);}).catch(()=>{});return()=>{mounted=false};},[mode,action,uri,tutorial,key]);
 if(!uri)return null;
 return <Image source={{uri}} accessibilityLabel="illustrated step" style={b.stepArt}/>;
}
function Step({step,tutorial}:{step:BriefStep;tutorial:(mode:number,action:number)=>Promise<string>}){
 return <><View style={b.stepCard}><View style={[b.badge,{backgroundColor:step.color}]}><Text style={b.badgeText}>{step.n}</Text></View><View style={b.stepWords}><Text style={b.stepTitle}>{step.title}</Text><Text style={b.stepCopy}>{step.copy}</Text>{step.art&&<Art mode={step.art.mode} action={step.art.action} tutorial={tutorial}/>}</View></View>{step.afterArt&&<Art mode={step.afterArt.mode} action={step.afterArt.action} tutorial={tutorial}/>}</>;
}

/** Port of Android MainActivity.showGameBrief: identical content order, card decoration and per-game copy. */
export default function GameBrief({selected,data,tutorial,command,record,setRecord,begin,launching,locked,onBack}:Props){
 const english=language()==='en';
 const stage=selected.stages[0],goal=[1,3,4].includes(selected.id)?8:(stage?.goal??0);
 const stageRules=data.mode===selected.id?String(data.round.instructions??''):'';
 const body=tutorialBody(selected.id,selected.color,goal,stageRules||selected.instructions,selected.controlBrief);
 const sections=english?SECTIONS[selected.id]:undefined;
 const headerUri=artCache.get(`${selected.id}:-1`);
 return <>
  <Text style={b.subtitle}>{english?selected.description:t('instructions')}</Text>
  {stage&&<Text style={b.summary}>{t('stage_summary',1,'1.00x',goal)}</Text>}
  <Text style={b.note}>{t('run_best',0,data.bestGames[String(selected.id)]??0)}</Text>
  {headerUri?<Image source={{uri:headerUri}} accessibilityLabel={selected.name+' illustrated instructions'} style={b.art}/>:<Art mode={selected.id} action={-1} tutorial={tutorial}/>}
  <Text style={b.policy}>{selected.id===12?t('rule_race'):selected.id===6?t('rule_pepper'):selected.singleLife||stage?.lives===1?t('rule_collision'):t('rule_attempts',stage?.lives??3)+([9,11].includes(selected.id)?' '+t('rule_unreachable'):'')}</Text>
  <Text style={b.note}>{(stageRules||selected.instructions)}{english?' Progress saves after each completed stage.':''}</Text>
  {sections&&<><Text style={b.sectionBrief}>{sections[0].brief}</Text><Text style={b.route}>{'Your five sections\n'+sections.map((section,i)=>`${i===0?'▶ ':' '}${i+1}. ${section.name}`).join('\n')}</Text></>}
  {english?<>
   {body.intro&&<Text style={[b.intro,{color:body.intro.color}]}>{body.intro.text}</Text>}
   {body.steps.map(step=><Step key={step.n} step={step} tutorial={tutorial}/>)}
   {body.guideGrid&&<><Text style={b.guideTitle}>Hear the rhythm, then copy it (cartoon sound guides)</Text><View style={b.grid}>{ANIMAL_NAMES.map((name,i)=><Pressable key={name} accessibilityRole="button" onPress={()=>command('guide:'+i)} style={b.guideButton}><Text style={b.guideText}>{name}</Text></Pressable>)}</View><Text style={b.note}>{ANIMAL_CHOIR}</Text></>}
   <Text style={b.note}>{previewNote(selected.id)}</Text>
  </>:<>
   <Text style={b.briefText}>{t(('brief'+selected.id) as Parameters<typeof t>[0])}</Text>
   <Text style={b.note}>{t('calibration_tip')}</Text>
  </>}
  {needsFace(selected.id)&&<><View style={b.switchRow}><Text style={b.switchLabel}>{selected.id===13?t('head_controls'):t('face_controls')}</Text><Switch value={faceRequired(selected.id)||data.faceInput} disabled={faceRequired(selected.id)} onValueChange={value=>command('faceInput',value?1:0)}/></View>{english&&<Text style={b.note}>{selected.id===13?HEAD_NOTE:FACE_NOTE}</Text>}</>}
  {english&&micRequired(selected.id)&&<Text style={b.note}>{MIC_REQUIRED_NOTE}</Text>}
  {(!english||!micRequired(selected.id))&&supportsMicrophone(selected.id)&&<><View style={b.switchRow}><Text style={b.switchLabel}>{[3,8,9,12].includes(selected.id)?t('voice_controls'):t('sound_controls')}</Text><Switch value={micRequired(selected.id)||soundChoiceFor(selected.id,data.soundPrefs)} disabled={micRequired(selected.id)} onValueChange={value=>command(`soundPref:${selected.id}:${value?1:0}`)}/></View>{english&&<Text style={b.note}>{SOUND_NOTE}</Text>}</>}
  {selected.id>=14&&<View style={b.switchRow}><Text style={b.switchLabel}>{selected.id>=15?'Say quiz answers (microphone)':SPOKEN_SWITCH}</Text><Switch value={true} disabled={true} onValueChange={value=>command('soundInput',value?1:0)}/></View>}
  <View style={b.switchRow}><Text style={b.switchLabel}>{t('record_round')}</Text><Switch value={record} onValueChange={setRecord}/></View>
  <Text style={b.note}>{t('record_session_note')}</Text>
  <Pressable accessibilityRole="button" disabled={launching||!data.running||locked} onPress={begin} style={[b.play,{backgroundColor:selected.color},(launching||!data.running||locked)&&b.dim]}><Text style={b.playText}>{launching?t('preparing'):t('lets_play')}</Text></Pressable>
  <Pressable accessibilityRole="button" onPress={onBack} style={b.back}><Text style={b.backText}>{t('back_games')}</Text></Pressable>
 </>;
}
const b=StyleSheet.create({subtitle:{fontSize:14,color:'#52736B'},summary:{fontSize:15,color:'#6F5884'},policy:{fontSize:15,color:'#82544C'},intro:{fontSize:15},sectionBrief:{fontSize:16,color:'#476B64'},route:{fontSize:14,color:'#6B5682',lineHeight:22},note:{fontSize:13,lineHeight:19,color:'#52736B'},briefText:{fontSize:16,lineHeight:24,color:'#173E42'},art:{width:'100%',aspectRatio:390/220,borderRadius:20},stepArt:{width:'100%',aspectRatio:390/220*0.7,borderRadius:14,marginTop:8},stepCard:{flexDirection:'row',gap:12,padding:12,borderRadius:18,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#D5E7DF'},badge:{width:48,height:48,borderRadius:14,alignItems:'center',justifyContent:'center'},badgeText:{fontSize:22,fontWeight:'800',color:'#173E42'},stepWords:{flex:1},stepTitle:{fontSize:18,fontWeight:'800',color:'#173E42'},stepCopy:{fontSize:15,lineHeight:22,color:'#45605C',marginTop:2},guideTitle:{fontSize:14,color:'#654565'},grid:{flexDirection:'row',flexWrap:'wrap',gap:8},guideButton:{minWidth:'30%',flexGrow:1,minHeight:44,borderRadius:14,backgroundColor:'#e5eee7',alignItems:'center',justifyContent:'center',padding:8},guideText:{fontSize:14,fontWeight:'700',color:'#173E42'},switchRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},switchLabel:{fontSize:14,lineHeight:21,color:'#173E42',flex:1},play:{minHeight:56,borderRadius:18,alignItems:'center',justifyContent:'center',marginTop:6},playText:{fontSize:18,fontWeight:'900',color:'#173E42'},dim:{opacity:.4},back:{minHeight:48,alignItems:'center',justifyContent:'center'},backText:{fontSize:14,fontWeight:'800',color:'#173E42'}});
