package com.facechaos.mobile;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.util.*;

/** Executes review fixes without posting a rating, sharing a message or recording media. */
final class ReviewFeedbackCheck {
 static void require(boolean ok,String message){if(!ok)throw new AssertionError(message);}
 static void render(Instrumentation test,String name){test.runOnMainSync(()->{
  CanvasSheet.Panel panel=(CanvasSheet.Panel)LibraryFlowCheck.findWindow(CanvasSheet.Panel.class);require(panel!=null,"Guide sheet missing");
  require(panel.done.getHeight()>=CanvasSheet.dp(panel.getContext(),48),"Skip/close touch target clipped");
  Bitmap image=Bitmap.createBitmap(panel.getWidth(),panel.getHeight(),Bitmap.Config.ARGB_8888);panel.draw(new Canvas(image));
  try(FileOutputStream out=new FileOutputStream(new File(test.getTargetContext().getCacheDir(),name))){image.compress(Bitmap.CompressFormat.PNG,100,out);}catch(Exception error){throw new RuntimeException(error);}finally{image.recycle();}
 });}
 static void restore(android.content.SharedPreferences prefs,String key,Map<String,?> original){android.content.SharedPreferences.Editor edit=prefs.edit();if(original.containsKey(key))edit.putBoolean(key,(Boolean)original.get(key));else edit.remove(key);edit.commit();}
 static void helpLayouts(Instrumentation test){test.runOnMainSync(()->{
  for(String code:new String[]{"en","ar","fr","es","pt"})for(int size=0;size<3;size++){
   android.content.res.Configuration config=new android.content.res.Configuration(test.getTargetContext().getResources().getConfiguration());Locale locale=new Locale(code);config.setLocale(locale);config.setLayoutDirection(locale);config.fontScale=size==1?1.6f:1f;Context context=test.getTargetContext().createConfigurationContext(config);
   HelpPanel help=new HelpPanel(context,new HelpPanel.Actions(){public void tour(){}public void face(){}public void sound(){}public void feedback(){}});CanvasSheet.Panel panel=new CanvasSheet.Panel(context,8,help,()->{});
   int width=size==2?1280:size==1?540:720,height=size==2?720:1280;
   for(int pass=0;pass<2;pass++){panel.measure(View.MeasureSpec.makeMeasureSpec(width,View.MeasureSpec.EXACTLY),View.MeasureSpec.makeMeasureSpec(height,View.MeasureSpec.EXACTLY));panel.layout(0,0,width,height);}
   require(panel.scroll.getHeight()>=CanvasSheet.dp(context,48),"No readable help viewport: "+code+" / "+size);require(panel.done.getBottom()<=height&&panel.done.getHeight()>=CanvasSheet.dp(context,48),"Help footer clipped");require(panel.getLayoutDirection()==config.getLayoutDirection(),"Help direction mismatch");
   if(size==0||code.equals("en")&&size==1){Bitmap image=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);panel.draw(new Canvas(image));try(FileOutputStream out=new FileOutputStream(new File(test.getTargetContext().getCacheDir(),"review-help-"+code+"-"+size+".png"))){image.compress(Bitmap.CompressFormat.PNG,100,out);}catch(Exception error){throw new RuntimeException(error);}finally{image.recycle();}}
  }
 });}
 static String run(Instrumentation test)throws Exception{
  MainActivity activity=(MainActivity)test.startActivitySync(new Intent(test.getTargetContext(),MainActivity.class).putExtra("skip_onboarding",true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));test.waitForIdleSync();
  android.content.SharedPreferences onboarding=activity.getSharedPreferences("onboarding",0),ratings=activity.getSharedPreferences("ratings",0);Map<String,?> introBackup=onboarding.getAll(),ratingBackup=ratings.getAll();
  final MiniGame owner=((GameOverlay)RecordingPlaybackCheck.field(activity,"overlay")).game;final int coins=owner.coins,stage=owner.stage,mode=owner.mode;final boolean recording=((Switch)RecordingPlaybackCheck.field(activity,"recordSwitch")).isChecked();
  try{
   test.runOnMainSync(()->{onboarding.edit().remove("tour_seen").remove("tour_completed").commit();activity.setIntent(new Intent().putExtra("skip_onboarding",false));RecordingPlaybackCheck.call(activity,"maybeShowGuidedIntro");});test.waitForIdleSync();
   require(onboarding.getBoolean("tour_seen",false),"First entry must offer the guide once: resumed="+RecordingPlaybackCheck.field(activity,"resumed")+", permissionPending="+RecordingPlaybackCheck.field(activity,"cameraPermissionPending")+", guide="+RecordingPlaybackCheck.field(activity,"guidedTour")+", overlayVisibility="+((GameOverlay)RecordingPlaybackCheck.field(activity,"overlay")).getVisibility()+", encoder="+RecordingPlaybackCheck.field(activity,"encoder"));render(test,"review-tour-1.png");
   RecordingPlaybackCheck.click(test,activity.getString(R.string.library_title));
   test.runOnMainSync(()->{GameLibraryPanel library=(GameLibraryPanel)LibraryFlowCheck.findWindow(GameLibraryPanel.class);require(library!=null,"Guide must open the real game library");LinearLayout rows=(LinearLayout)RecordingPlaybackCheck.field(library,"rows");((ViewGroup)rows.getChildAt(0)).getChildAt(0).performClick();});test.waitForIdleSync();render(test,"review-tour-2.png");
   RecordingPlaybackCheck.click(test,activity.getString(R.string.rv_next));render(test,"review-tour-3.png");
   RecordingPlaybackCheck.click(test,activity.getString(R.string.rv_sound_practice));
   test.runOnMainSync(()->{Object practice=RecordingPlaybackCheck.field(activity,"soundPractice");require(practice!=null,"Live sound practice missing");require(RecordingPlaybackCheck.field(practice,"microphone")==null,"Practice must not start microphone before Enable");((SoundPractice)practice).stop();((SoundPractice)practice).resume();require(RecordingPlaybackCheck.field(practice,"microphone")==null,"Resuming unrequested practice must not activate microphone");});
   RecordingPlaybackCheck.click(test,activity.getString(R.string.fc_done));
   RecordingPlaybackCheck.click(test,activity.getString(R.string.rv_next));render(test,"review-tour-4.png");
   test.runOnMainSync(()->{CanvasSheet.Panel panel=(CanvasSheet.Panel)LibraryFlowCheck.findWindow(CanvasSheet.Panel.class);Switch demo=(Switch)LibraryFlowCheck.find(panel,Switch.class);require(demo!=null,"Practice recording toggle missing");demo.setChecked(true);require(((Switch)RecordingPlaybackCheck.field(activity,"recordSwitch")).isChecked()==recording,"Guide must not change real recording choice");});
   RecordingPlaybackCheck.click(test,activity.getString(R.string.rv_next));render(test,"review-tour-5.png");
   RecordingPlaybackCheck.click(test,activity.getString(R.string.rv_finish));require(onboarding.getBoolean("tour_completed",false),"Explicit finish saves completion");
   test.runOnMainSync(()->{require(((GameOverlay)RecordingPlaybackCheck.field(activity,"overlay")).game==owner&&owner.coins==coins&&owner.stage==stage&&owner.mode==mode,"Guide changed the game session");require(RecordingPlaybackCheck.field(activity,"encoder")==null,"Guide recorded a video");RecordingPlaybackCheck.call(activity,"showHelp");});test.waitForIdleSync();render(test,"review-help.png");
   RecordingPlaybackCheck.click(test,activity.getString(R.string.rv_tour_start));
   RecordingPlaybackCheck.click(test,activity.getString(R.string.rv_skip));
   Intent appShare=StoreActions.share(activity);require("text/plain".equals(appShare.getType())&&!appShare.hasExtra(Intent.EXTRA_STREAM),"App sharing must not attach a recording");require(appShare.getStringExtra(Intent.EXTRA_TEXT).contains(StoreActions.URL),"Missing production app link");
   require(StoreActions.review(true).getDataString().equals("market://details?id=com.facechaos.mobile")&&"com.android.vending".equals(StoreActions.review(true).getPackage()),"Review must address production Play listing");require(StoreActions.review(false).getDataString().equals(StoreActions.URL),"Public HTTPS fallback missing");require(Intent.ACTION_SENDTO.equals(StoreActions.feedback(activity).getAction()),"Feedback must compose, not send");
   final Intent[] opened={null};Instrumentation.ActivityMonitor monitor=new Instrumentation.ActivityMonitor(){@Override public Instrumentation.ActivityResult onStartActivity(Intent intent){if(Intent.ACTION_VIEW.equals(intent.getAction())){opened[0]=intent;return new Instrumentation.ActivityResult(Activity.RESULT_CANCELED,null);}return null;}};
   test.addMonitor(monitor);try{test.runOnMainSync(()->{try{java.lang.reflect.Method method=MainActivity.class.getDeclaredMethod("showRating",Runnable.class);method.setAccessible(true);method.invoke(activity,new Object[]{null});}catch(Exception error){throw new RuntimeException(error);}});require(opened[0]!=null&&opened[0].getDataString().contains("com.facechaos.mobile"),"Rate button did not open store intent");}finally{test.removeMonitor(monitor);}
   test.runOnMainSync(()->{require(LibraryFlowCheck.findWindow(RatingBar.class)==null,"Private star pre-rating must be removed");require(owner.coins==coins,"Review must not reward coins");});
   helpLayouts(test);
   return "PASS: 15 localized/large-text/landscape Help layouts; first-run 5-step guide; real library practice; optional sound meter requires Enable; demo toggle never records; replay/skip; game/coin/stage isolation; Help; public Play rating route intercepted; text-only app sharing; feedback compose-only. No rating, email or social message sent.";
  }finally{test.runOnMainSync(()->activity.setIntent(new Intent().putExtra("skip_onboarding",true)));restore(onboarding,"tour_seen",introBackup);restore(onboarding,"tour_completed",introBackup);restore(ratings,"store_opened",ratingBackup);}
 }
}
