package com.facechaos.mobile;

import org.teavm.jso.JSExport;
import org.teavm.jso.JSBody;
import org.teavm.jso.JSObject;

/** Apple bridge to the actual Android rule sources. Raw camera frames never leave the native capture queue. */
public final class AppleRules {
 private static final FaceSignals faceSignals=new FaceSignals();
 private static final HeadSignals headSignals=new HeadSignals();
 private static SoundGate soundGate=new SoundGate();
 @JSBody(params={"o","key"},script="return Number(o[key] || 0);") private static native double value(JSObject o,String key);
 @JSBody(params={"o","key"},script="return o[key] ? o[key].length : 0;") private static native int length(JSObject o,String key);
 @JSBody(params={"o","key","i"},script="return Number(o[key][i]);") private static native double item(JSObject o,String key,int i);
 @JSExport public static void language(String code){Strings.set(code);}
 @JSExport public static void resetFace(){faceSignals.reset();headSignals.reset();}
 @JSExport public static void resetSound(boolean rhythm){soundGate=new SoundGate(rhythm);if(game!=null){game.voiceActive=false;game.micReady=false;game.micLevel=game.soundStrength=0;}}
 @JSExport public static String acceptRms(double rms){
  short sample=(short)Math.round(Math.max(0,Math.min(.999969,rms))*32768);
  boolean active=soundGate.feed(new short[]{sample},1);
  if(game!=null&&game.microphoneMode)game.acceptSoundLevel(soundGate.level,soundGate.strength,active,soundGate.ready());
  return "{\"level\":"+soundGate.level+",\"strength\":"+soundGate.strength+",\"active\":"+active+",\"ready\":"+soundGate.ready()+"}";
 }
 @JSExport public static String acceptFace(JSObject data,double time,double sensitivity,boolean reverse,int trial){
  int action=FaceSignals.NONE,expected=trial>=0?trial:game==null?FaceSignals.NONE:FaceGameInput.expected(game);
  float teeth=0;boolean detail=false;
  if(value(data,"present")<1){faceSignals.lost();headSignals.lost();}
  else {
   headSignals.accept((float)value(data,"noseX"),(float)value(data,"faceWidth"),(float)sensitivity);
   int[] pixels=new int[length(data,"pixels")];float[] xs=new float[length(data,"xs")],ys=new float[length(data,"ys")];
   for(int i=0;i<pixels.length;i++)pixels[i]=(int)item(data,"pixels",i);
   for(int i=0;i<xs.length;i++)xs[i]=(float)item(data,"xs",i);
   for(int i=0;i<ys.length;i++)ys[i]=(float)item(data,"ys",i);
   teeth=TeethEvidence.measure(pixels,(int)value(data,"cropWidth"),(int)value(data,"cropHeight"),xs,ys);
   // Lip retraction blendshapes evidence a teeth display on their own; keep the
   // pixel measurement as supporting evidence so lighting cannot veto a clear grin.
   teeth=Math.max(Float.isFinite(teeth)?teeth:0,Math.max(((float)value(data,"mouthUpperUpLeft")+(float)value(data,"mouthUpperUpRight"))/2,((float)value(data,"mouthLowerDownLeft")+(float)value(data,"mouthLowerDownRight"))/2));detail=true;
   float blink=Math.min((float)value(data,"eyeBlinkLeft"),(float)value(data,"eyeBlinkRight"));
   float squeeze=FaceSignals.squeezeScore(blink,Math.min((float)value(data,"eyeSquintLeft"),(float)value(data,"eyeSquintRight")),Math.min((float)value(data,"cheekSquintLeft"),(float)value(data,"cheekSquintRight")),((float)value(data,"browDownLeft")+(float)value(data,"browDownRight"))/2,((float)value(data,"noseSneerLeft")+(float)value(data,"noseSneerRight"))/2);
   action=faceSignals.accept((float)value(data,"jawOpen"),((float)value(data,"mouthSmileLeft")+(float)value(data,"mouthSmileRight"))/2,blink,teeth,Math.min((float)value(data,"eyeWideLeft"),(float)value(data,"eyeWideRight")),squeeze,(long)time,(float)sensitivity,expected);
  }
  boolean ready=faceSignals.ready&&!faceSignals.recovering&&(expected!=FaceSignals.TEETH||detail);
  if(game!=null){game.faceReady=game.mode==13?headSignals.ready:ready;game.faceStatus=game.mode==13?headSignals.status:expected==FaceSignals.TEETH&&!detail?"Move a little closer for teeth detection":faceSignals.status;if(game.mode==13&&game.faceMode)game.headLane=(reverse?-1:1)*headSignals.lane;else if(ready)FaceGameInput.send(game,action);}
  return "{\"ready\":"+ready+",\"samples\":"+faceSignals.neutralFrames+",\"status\":"+quote(faceSignals.status)+",\"action\":"+action+",\"teeth\":"+teeth+",\"threshold\":"+FaceSignals.teethThreshold((float)sensitivity)+",\"headReady\":"+headSignals.ready+",\"lane\":"+headSignals.lane+",\"headStatus\":"+quote(headSignals.status)+",\"offset\":"+headSignals.offset+"}";
 }
 @JSExport public static void stopRound(int owner){if(owner==generation&&game!=null)game.stopRound();}
 private static MiniGame game;
 private static int generation;
 private static EmojiGatesRenderer renderer;
 private static InstructionPanel instructions;
 private static final SoundEvents audio=new SoundEvents();
 @JSExport public static void inputModes(int owner,boolean face,boolean sound){if(owner==generation&&game!=null){game.faceMode=face;game.microphoneMode=sound&&MiniGame.supportsMicrophone(game.mode)||MiniGame.requiresMicrophone(game.mode);game.touchSoundPatterns=game.mode==9;}}
 @JSExport public static void memoryTouch(int owner,double x,double y,double ground){if(owner==generation&&game!=null&&game.mode==10&&!game.faceMode){int action=ExtrasArt.memoryChoiceAt((float)x,(float)y,(float)ground);if(action>=0)game.input(action);}}
 @JSExport public static void touchDown(int owner){if(owner==generation&&game!=null)game.touchDown();}
 @JSExport public static void touchUp(int owner){if(owner==generation&&game!=null)game.touchUp();}
 @JSExport public static void cancelTouch(int owner){if(owner==generation&&game!=null)game.cancelTouch();}
 @JSExport public static void touchLane(int owner,double fraction){if(owner==generation&&game!=null)game.touchLane((float)fraction);}
 @JSExport public static double guide(int owner){if(owner!=generation||game==null||game.mode!=9)return -1;game.resetAnimalAttempt();game.animalDemoPlaying=true;return game.target();}
 @JSExport public static void endGuide(int owner){if(owner==generation&&game!=null)game.animalDemoPlaying=false;}
 @JSExport public static String guideSamples(int animal){short[] samples=AnimalGuide.samples(animal);StringBuilder s=new StringBuilder("[");for(int i=0;i<samples.length;i++)s.append(i==0?"":",").append(samples[i]);return s.append(']').toString();}
 @JSExport public static String catalog(){String s="[";for(GameCatalog.Entry e:GameCatalog.ALL){s+=(e.id==0?"":",")+"{\"id\":"+e.id+",\"name\":"+quote(e.name)+",\"description\":"+quote(e.description)+",\"instructions\":"+quote(e.instructions)+",\"controlBrief\":"+quote(e.controlBrief())+"}";}return s+"]";}
 @JSExport public static String soundEvent(){return game==null?"":audio.observe(game,!game.paused&&!game.finished);}
 @JSExport public static boolean effectsAllowed(){return game!=null&&SoundEvents.effectsAllowed(game);}
 @JSExport public static boolean musicAllowed(){return game!=null&&SoundEvents.musicAllowed(game,!game.paused&&!game.finished);}
 @JSExport public static String tutorial(int mode,int stage,int action){
  android.content.Context context=new android.content.Context();TutorialArt art=new TutorialArt(context,mode,action,stage);art.layout(0,0,390,220);android.graphics.Canvas c=new android.graphics.Canvas();art.onDraw(c);return c.json();
 }
 @JSExport public static String render(double height,double safeTop,double controls,double faceBottom,double faceX,double faceTop,int best){
  if(game==null)return "[]";
  if(renderer==null){android.content.Context context=new android.content.Context();renderer=new EmojiGatesRenderer(context);instructions=new InstructionPanel(context);}
  game.bestRunCoins=best;
  android.graphics.Canvas c=new android.graphics.Canvas();
  renderer.draw(c,game,(float)height,-1000,(float)controls);
  renderer.status(c,game,(float)safeTop);
  if(game.mode<14){instructions.draw(c,game,new OverlayLayout((float)height,(float)controls,game.mode),(float)faceBottom);renderer.faceCue(c,game,(float)faceX,(float)faceTop,(float)safeTop);}
  return c.json();
 }
 @JSExport public static int create(int mode,int seed,int stage,int carriedCoins){
  if(mode<0||mode>28)throw new IllegalArgumentException("Unknown game");
  game=new MiniGame(mode,seed,stage);game.coinsBeforeStage=Math.max(0,carriedCoins);return ++generation;
 }
 @JSExport public static void step(int owner,double delta){if(owner==generation&&game!=null&&Double.isFinite(delta)&&delta>=0)game.step((float)Math.min(.05,delta));}
 @JSExport public static void action(int owner,int action){if(owner==generation&&game!=null)game.input(action);}
 @JSExport public static void jump(int owner,double power){if(owner==generation&&game!=null&&Double.isFinite(power))game.jump((float)power);}
 @JSExport public static void pause(int owner,boolean value){if(owner==generation&&game!=null){game.paused=value;if(value){game.cancelTouch();game.voiceActive=false;game.jumpSampling=false;game.jumpArmed=false;if(game.mode==8&&!game.resolved){game.charge=0;game.wasCharging=false;game.launchQuietTime=0;}}}}
 @JSExport public static void sound(int owner,double level,boolean ready){if(owner==generation&&game!=null&&Double.isFinite(level)){game.microphoneMode=true;float value=(float)Math.max(0,Math.min(1,level));game.acceptSoundLevel(value,value,ready&&value>.15,ready);}}
 @JSExport public static void face(int owner,boolean enabled,boolean ready){if(owner==generation&&game!=null){game.faceMode=enabled;game.faceReady=ready;}}
 @JSExport public static void tracking(int owner,boolean present,boolean ready){if(owner==generation&&game!=null)game.faceStatus=ready?"Face ready - follow the cue":present?"Relax your lips and eyes to calibrate":"No face - hold the front camera toward you";}
 @JSExport public static void lane(int owner,int lane){if(owner==generation&&game!=null)game.headLane=Math.max(-1,Math.min(1,lane));}
 @JSExport public static void answer(int owner,String answer){if(owner==generation&&game!=null)game.answerText(answer);}
 @JSExport public static void listening(int owner,boolean value){if(owner==generation&&game!=null)game.quizListening=value;}
 @JSExport public static boolean quizTap(int owner,double y){return owner==generation&&game!=null&&game.quizTap((float)y);}
 @JSExport public static String snapshot(){
  if(game==null)return "{}";
  return "{\"owner\":"+generation+",\"mode\":"+game.mode+",\"stage\":"+game.stage+",\"coins\":"+game.runCoins()+",\"score\":"+game.score+",\"goal\":"+game.goal()+",\"target\":"+game.target()+",\"hearts\":"+game.hearts+",\"finished\":"+game.finished+",\"won\":"+game.won+",\"paused\":"+game.paused+",\"phase\":"+game.phase+",\"countdown\":"+game.countdown+",\"height\":"+game.height+",\"jumpHeight\":"+game.jumpHeight+",\"encounter\":"+game.encounter+",\"prompt\":"+quote(game.prompt())+",\"feedback\":"+quote(game.feedback)+",\"instructions\":"+quote(StageRules.describe(game))+details()+"}";
 }
 private static String number(String name,float value){return ",\""+name+"\":"+(Float.isFinite(value)?value:0);}
 private static String details(){
  String s=",\"section\":"+quote(game.stageName())+",\"hint\":"+quote(game.nextHint())+",\"failure\":"+quote(game.failureReason)
   +",\"resolved\":"+game.resolved+",\"gateMatched\":"+game.gateMatched+",\"gateState\":"+game.gateState
   +number("gateProgress",game.phase/game.gateApproach())+number("gateAnimation",game.gateAnimation)
   +number("windowOpen",game.windowOpens())+number("windowClose",game.windowCloses())
   +number("corridor",game.corridor())+number("voiceProgress",game.phase/game.voiceApproach())
   +number("stackOffset",game.stackOffset())+number("stackDropOffset",game.stackDropOffset)+number("stackDrop",game.stackDropProgress())
   +",\"stackDropping\":"+game.stackDropping+number("charge",game.charge)+number("powerTarget",game.powerTarget())+number("powerTolerance",game.powerTolerance())
   +number("cometProgress",game.cometFlightProgress())+number("cometX",game.cometFlightX())+number("cometBottom",game.cometFlightBottom(220))
   +number("glowProgress",game.glowFlightProgress())+number("glowX",game.glowFlightX())+number("glowY",game.glowFlightY(230))
   +number("melodyLandingX",game.melodyLandingX())+number("melodyFeet",game.melodyFeet(220))+number("melodyGap",game.melodyGapStart())
   +",\"memoryShowing\":"+game.memoryShowing()+",\"memoryIndex\":"+game.memoryIndex+",\"memoryLength\":"+game.memoryLength()
   +",\"memoryVisible\":"+game.memoryFaceVisible()+",\"watchFace\":"+game.memoryAt(game.memoryWatchIndex())+",\"snackTreat\":"+game.snackIsTreat()
   +",\"animal\":"+quote(AnimalPatterns.get(game.target()).name)+",\"pulses\":"+game.soundPulses;
  if(game.flags!=null)s+=",\"flag\":"+quote(game.flags.country(game.encounter).code);
  if(game.quiz!=null){QuizShow.Quiz item=game.quiz.question(game.encounter);s+=",\"quiz\":"+quote(item.q)+",\"quizOptions\":[\""+item.o[0].replace("\"","\\\"")+"\",\""+item.o[1].replace("\"","\\\"")+"\",\""+item.o[2].replace("\"","\\\"")+"\"],\"quizAnswerIndex\":"+item.a+",\"quizPick\":"+game.quizPick;}
  if(game.racing!=null)s+=number("playerDistance",game.racing.playerDistance)+number("rivalDistance",game.racing.rivalDistance)+number("speed",game.racing.playerSpeed)+number("steer",game.racing.steerPosition)+number("trafficProgress",game.racing.trafficProgress())+",\"trafficMask\":"+game.racing.trafficMask;
  s+=",\"stack\":[";for(int i=0;i<game.stackOffsets.length;i++)s+=(i>0?",":"")+game.stackOffsets[i];return s+"]";
 }
 private static String quote(String s){return "\""+s.replace("\\","\\\\").replace("\"","\\\"").replace("\n","\\n").replace("\r","\\r")+"\"";}
}

