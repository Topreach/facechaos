import {router} from 'expo-router';
import WelcomeArt from '../components/WelcomeArt';
import {useState} from 'react';
import {Alert,Linking,Modal,Platform,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {requireOptionalNativeModule} from 'expo-modules-core';
import {languagePref,languages,setLanguage,t,prepareRTL,type Language} from '../i18n';

const lab=Platform.OS==='ios'?requireOptionalNativeModule<{command:(action:string,amount:number)=>Promise<void>}>('FaceChaosLab'):null;

export default function Welcome(){
 const [langOpen,setLangOpen]=useState(false),[pending,setPending]=useState<Language|''>('');
 const steps=[[t('home_choose'),t('home_choose_note'),'#ffe28a'],[t('home_follow'),t('home_follow_note'),'#d8d0fa'],[t('home_record'),t('home_record_note',t('record_round')),'#bde5d9']];
 function applyLanguage(){
  const directionChanged=setLanguage(pending);
  void lab?.command('language:'+pending,0).catch(()=>{});
  setLangOpen(false);
  if(directionChanged||prepareRTL())Alert.alert(t('language'),t('language_notice'),[{text:t('got_it')}]);
 }
 return <SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.scroll}><View style={s.body}>
  <View style={s.headerRow}><Text style={s.brand}>FACE CHAOS</Text><Pressable accessibilityRole="button" onPress={()=>{setPending(languagePref());setLangOpen(true);}} style={s.langButton}><Text style={s.langButtonText}>{t('language')}</Text></Pressable></View>
  <View style={s.hero}><WelcomeArt/></View>
  <Text style={s.title}>{t('home_title')}</Text>
  <Text style={s.intro}>{t('home_intro')}</Text>
  <View style={s.steps}>{steps.map(([title,copy,color],index)=><View key={title} style={s.row}><View style={[s.number,{backgroundColor:color}]}><Text style={s.numberText}>{index+1}</Text></View><View style={s.copy}><Text style={s.stepTitle}>{title}</Text><Text style={s.note}>{copy}</Text></View></View>)}</View>
  <Pressable accessibilityRole="button" onPress={()=>router.push('/camera')} style={({pressed})=>[s.start,pressed&&{opacity:.8}]}><Text style={s.startText}>{t('home_start')} →</Text></Pressable>
  <Text style={s.privacy}>{t('home_privacy_note')}</Text>
  <Pressable accessibilityRole="link" onPress={()=>{void Linking.openURL('https://topreach.github.io/facechaos/privacy.html');}} style={s.policy}><Text style={s.policyText}>{t('privacy')}</Text></Pressable>
</View></ScrollView>
<Modal visible={langOpen} transparent animationType="fade" onRequestClose={()=>setLangOpen(false)}>
 <Pressable style={s.backdrop} onPress={()=>setLangOpen(false)}><Pressable style={s.langSheet}>
  <Text style={s.langTitle}>{t('language')}</Text>
  <Text style={s.note}>{t('language_subtitle')}</Text>
  {languages.map(entry=><Pressable key={entry.code||'system'} accessibilityRole="radio" accessibilityState={{selected:pending===entry.code}} onPress={()=>setPending(entry.code)} style={s.langRow}><Text style={s.langRowText}>{entry.code===''?t('system'):entry.name}</Text><Text style={s.langRadio}>{pending===entry.code?'●':'○'}</Text></Pressable>)}
  <Pressable accessibilityRole="button" onPress={applyLanguage} style={s.langApply}><Text style={s.startText}>{t('language_apply')}</Text></Pressable>
 </Pressable></Pressable>
</Modal>
</SafeAreaView>;}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:'#eaf4ee'},scroll:{flexGrow:1,paddingHorizontal:24,paddingVertical:14},body:{width:'100%',maxWidth:560,alignSelf:'center'},headerRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},brand:{fontSize:17,fontWeight:'900',letterSpacing:1.7,color:'#173e42'},langButton:{minHeight:44,justifyContent:'center',backgroundColor:'#d8ebe4',borderRadius:12,paddingHorizontal:14},langButtonText:{fontSize:13,fontWeight:'800',color:'#173e42'},backdrop:{flex:1,backgroundColor:'rgba(23,62,66,0.45)',alignItems:'center',justifyContent:'center',padding:24},langSheet:{width:'100%',maxWidth:400,backgroundColor:'#fffef7',borderRadius:24,padding:20},langTitle:{fontSize:20,fontWeight:'900',color:'#173e42',marginBottom:8},langRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',minHeight:48},langRowText:{fontSize:15,color:'#173e42'},langRadio:{fontSize:16,color:'#29665d'},langApply:{minHeight:50,borderRadius:16,backgroundColor:'#f4d452',alignItems:'center',justifyContent:'center',padding:12,marginTop:10},hero:{height:136,borderRadius:22,backgroundColor:'#173e42',marginTop:12,marginBottom:14,alignItems:'center',justifyContent:'center',overflow:'hidden'},orbit:{position:'absolute',width:240,height:240,borderWidth:2,borderColor:'#a0cdbc',borderRadius:120,transform:[{rotate:'25deg'}]},face:{fontSize:112,color:'#173e42',lineHeight:130},badge:{position:'absolute',bottom:12,backgroundColor:'#fffaf0',borderRadius:12,paddingHorizontal:14,paddingVertical:7},badgeText:{fontSize:10,fontWeight:'900',letterSpacing:1,color:'#29665d'},title:{fontSize:30,lineHeight:35,fontWeight:'900',color:'#173e42'},intro:{fontSize:16,lineHeight:24,color:'#49695f',marginTop:12,marginBottom:20},steps:{padding:18,borderRadius:24,backgroundColor:'#fffef7',gap:18},row:{flexDirection:'row',alignItems:'flex-start',gap:12},number:{width:34,height:34,borderRadius:12,alignItems:'center',justifyContent:'center'},numberText:{fontSize:16,fontWeight:'800',color:'#173e42'},copy:{flex:1},stepTitle:{fontSize:15,fontWeight:'800',color:'#173e42'},note:{fontSize:13,lineHeight:19,color:'#49695f',marginTop:4},start:{minHeight:58,borderRadius:20,backgroundColor:'#f4d452',alignItems:'center',justifyContent:'center',padding:14,marginTop:20},startText:{fontSize:18,fontWeight:'800',color:'#173e42'},privacy:{textAlign:'center',fontSize:12,lineHeight:18,color:'#49695f',padding:12},build:{fontSize:12,lineHeight:18,textAlign:'center',color:'#49695f'},policy:{minHeight:44,alignItems:'center',justifyContent:'center'},policyText:{fontSize:12,color:'#29665d',textDecorationLine:'underline'}});
