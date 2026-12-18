package com.facechaos.mobile;

import android.app.Instrumentation;
import android.graphics.Bitmap;
import android.view.View;
import android.view.ViewGroup;
import android.widget.VideoView;
import java.io.File;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Real clip review and cancel flows; no personal clips are modified or shared. */
final class LibraryFlowCheck {
 static void require(boolean ok,String message){if(!ok)throw new AssertionError(message);}
 static View find(View view,Class<?> type){if(type.isInstance(view))return view;if(view instanceof ViewGroup)for(int i=0;i<((ViewGroup)view).getChildCount();i++){View found=find(((ViewGroup)view).getChildAt(i),type);if(found!=null)return found;}return null;}
 static View findWindow(Class<?> type){for(View root:android.view.inspector.WindowInspector.getGlobalWindowViews()){View found=find(root,type);if(found!=null)return found;}return null;}
 static void call(MainActivity activity,String name,File file){try{java.lang.reflect.Method method=MainActivity.class.getDeclaredMethod(name,File.class);method.setAccessible(true);method.invoke(activity,file);}catch(Exception error){throw new RuntimeException(error);}}
 static void renderPanel(Instrumentation test,String name){test.runOnMainSync(()->{
  CanvasSheet.Panel panel=(CanvasSheet.Panel)findWindow(CanvasSheet.Panel.class);require(panel!=null,"Panel unavailable for render");
  Bitmap picture=Bitmap.createBitmap(panel.getWidth(),panel.getHeight(),Bitmap.Config.ARGB_8888);panel.draw(new android.graphics.Canvas(picture));
  try(java.io.FileOutputStream output=new java.io.FileOutputStream(new File(test.getTargetContext().getCacheDir(),name))){picture.compress(Bitmap.CompressFormat.PNG,100,output);}catch(Exception error){throw new RuntimeException(error);}finally{picture.recycle();}
 });}
 static String run(Instrumentation test)throws Exception{
  MainActivity activity=(MainActivity)test.startActivitySync(new android.content.Intent(test.getTargetContext(),MainActivity.class).putExtra("skip_onboarding",true).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK));test.waitForIdleSync();
  String language=AppLanguage.current(activity);
  test.runOnMainSync(()->RecordingPlaybackCheck.call(activity,"showVideoStorage"));test.waitForIdleSync();
  test.runOnMainSync(()->require(findWindow(VideoStoragePanel.class)!=null,"Your videos storage panel missing"));
  renderPanel(test,"video-storage-panel.png");
  RecordingPlaybackCheck.click(test,activity.getString(R.string.fc_recordings));
  RecordingPlaybackCheck.click(test,activity.getString(R.string.fc_done));
  test.runOnMainSync(()->RecordingPlaybackCheck.call(activity,"showLanguage"));
  RecordingPlaybackCheck.click(test,activity.getString(R.string.fc_cancel));require(language.equals(AppLanguage.current(activity)),"Cancelling changed the language");
  test.runOnMainSync(()->RecordingPlaybackCheck.call(activity,"showRecordings"));RecordingPlaybackCheck.click(test,activity.getString(R.string.fc_done));
  File clip=File.createTempFile("library-flow-",".mp4",activity.getCacheDir());Bitmap frame=Bitmap.createBitmap(480,640,Bitmap.Config.ARGB_8888);CountDownLatch ready=new CountDownLatch(1),done=new CountDownLatch(1);String[] failure={null};
  VideoEncoder encoder=new VideoEncoder(clip,480,640,new VideoEncoder.Listener(){public void ready(){ready.countDown();}public void complete(File file,int frames){done.countDown();}public void failed(String error){failure[0]=error;ready.countDown();done.countDown();}});
  try{
   test.runOnMainSync(encoder::start);require(ready.await(15,TimeUnit.SECONDS)&&failure[0]==null,"Synthetic recording startup");
   for(int i=0;i<36;i++){long end=android.os.SystemClock.uptimeMillis()+3000;while(!encoder.available()&&android.os.SystemClock.uptimeMillis()<end)Thread.sleep(5);frame.eraseColor(i%2==0?0xFF75B6A3:0xFFF4D452);require(encoder.submit(frame,System.nanoTime()),"Synthetic frame rejected");Thread.sleep(45);}
   test.runOnMainSync(encoder::stop);require(done.await(15,TimeUnit.SECONDS)&&failure[0]==null,"Synthetic video finalize");
   test.runOnMainSync(()->call(activity,"showClip",clip));VideoView[] player={null};long end=android.os.SystemClock.uptimeMillis()+10000;
   while(android.os.SystemClock.uptimeMillis()<end){test.runOnMainSync(()->player[0]=(VideoView)findWindow(VideoView.class));if(player[0]!=null&&player[0].getCurrentPosition()>100)break;Thread.sleep(100);}
   test.runOnMainSync(()->require(player[0]!=null&&player[0].getDuration()>1000&&player[0].getCurrentPosition()>100,"Review video must load and play"));
   renderPanel(test,"video-review-panel.png");
   ClipReviewPanel[] panel={null};
   test.runOnMainSync(()->{
    panel[0]=(ClipReviewPanel)findWindow(ClipReviewPanel.class);require(panel[0]!=null,"Review panel missing");
    android.graphics.Rect visible=new android.graphics.Rect();require(panel[0].save.getGlobalVisibleRect(visible)&&visible.height()>=40*activity.getResources().getDisplayMetrics().density,"Save must remain visible");require(panel[0].share.getGlobalVisibleRect(visible)&&visible.height()>=40*activity.getResources().getDisplayMetrics().density,"Share must remain visible");
    panel[0].video.seekTo(0);panel[0].video.start();panel[0].play.performClick();require(!panel[0].video.isPlaying(),"Pause must stop playback");
    panel[0].play.performClick();require(panel[0].video.isPlaying(),"Play must resume playback");
   });
   RecordingPlaybackCheck.click(test,activity.getString(R.string.fc_share));RecordingPlaybackCheck.click(test,activity.getString(R.string.fc_cancel));
   test.runOnMainSync(()->require(findWindow(ClipReviewPanel.class)==panel[0],"Cancelling Share must preserve review"));
   if(android.os.Build.VERSION.SDK_INT>=29){
    test.runOnMainSync(()->panel[0].save.performClick());
    android.net.Uri copy=null;long saveDeadline=android.os.SystemClock.uptimeMillis()+10000;
    try{
     while(copy==null&&android.os.SystemClock.uptimeMillis()<saveDeadline){
      try(android.database.Cursor cursor=activity.getContentResolver().query(android.provider.MediaStore.Video.Media.EXTERNAL_CONTENT_URI,new String[]{"_id"},"_display_name=? AND is_pending=0",new String[]{clip.getName()},null)){
       if(cursor!=null&&cursor.moveToFirst())copy=android.content.ContentUris.withAppendedId(android.provider.MediaStore.Video.Media.EXTERNAL_CONTENT_URI,cursor.getLong(0));
      }
      if(copy==null)Thread.sleep(100);
     }
     require(copy!=null,"Gallery copy did not finish");
     try(java.io.InputStream input=activity.getContentResolver().openInputStream(copy);java.io.ByteArrayOutputStream bytes=new java.io.ByteArrayOutputStream()){
      byte[] chunk=new byte[8192];int count;while((count=input.read(chunk))!=-1)bytes.write(chunk,0,count);
      require(java.util.Arrays.equals(java.nio.file.Files.readAllBytes(clip.toPath()),bytes.toByteArray()),"Gallery copy changed video bytes");
     }
    }finally{if(copy!=null)activity.getContentResolver().delete(copy,null,null);}
   }
   require(clip.isFile(),"Opening/cancelling Share must preserve clip");require(language.equals(AppLanguage.current(activity)),"Library flow changed language");
   return "PASS: Your videos opens recordings; language cancel preserves locale; synthetic MP4 plays/pauses/resumes; Share cancel retains review; Gallery copy is byte-identical and test copy removed; no personal clips changed or posted";
  }finally{encoder.stop();if(done.getCount()>0)done.await(5,TimeUnit.SECONDS);frame.recycle();clip.delete();}
 }
}
