package com.facechaos.mobile;

import android.Manifest;
import android.app.Activity;
import android.app.Dialog;
import android.content.pm.PackageManager;
import android.os.Handler;
import android.os.Looper;
import android.widget.*;
import java.util.function.IntConsumer;

/** Foreground-only real microphone practice, independent of every game session. */
final class SoundPractice {
 private final Activity activity;private final Runnable permission;private final Handler ui=new Handler(Looper.getMainLooper());
 private final TextView state;private final ProgressBar meter;private final Dialog dialog;private MicrophoneInput microphone;
 private int events,generation;private boolean previous,closed,requested;
 SoundPractice(Activity activity,Runnable permission,IntConsumer finished){this.activity=activity;this.permission=permission;
  LinearLayout body=new LinearLayout(activity);body.setOrientation(LinearLayout.VERTICAL);
  TextView copy=new TextView(activity);copy.setText(R.string.rv_sound_step);copy.setTextSize(15);copy.setTextColor(0xFF173E42);body.addView(copy);
  state=new TextView(activity);state.setText(R.string.rv_sound_start);state.setTextColor(0xFF173E42);state.setPadding(0,CanvasSheet.dp(activity,14),0,CanvasSheet.dp(activity,14));body.addView(state);
  meter=new ProgressBar(activity,null,android.R.attr.progressBarStyleHorizontal);meter.setMax(100);meter.setContentDescription(activity.getString(R.string.rv_sound_title));body.addView(meter,new LinearLayout.LayoutParams(-1,CanvasSheet.dp(activity,32)));
  Button start=new Button(activity);start.setText(R.string.rv_sound_enable);start.setAllCaps(false);start.setMinHeight(CanvasSheet.dp(activity,48));start.setOnClickListener(v->{requested=true;stop();if(activity.checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)resume();else permission.run();});body.addView(start);
  dialog=CanvasSheet.show(activity,7,body,()->{closed=true;stop();finished.accept(events);});
 }
 void resume(){if(closed||!requested||!dialog.isShowing()||microphone!=null)return;if(activity.checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){state.setText(R.string.rv_sound_denied);return;}
  final int owner=++generation;previous=false;
  microphone=new MicrophoneInput(new MicrophoneInput.Listener(){public void level(float level,float strength,boolean active,boolean ready){ui.post(()->{if(owner!=generation||closed)return;if(ready&&active&&!previous)events++;previous=ready&&active;meter.setProgress(Math.round(100*strength));state.setText(ready?activity.getString(R.string.rv_sound_level,Math.round(100*strength),events):activity.getString(R.string.rv_sound_wait));});}public void failed(){ui.post(()->{if(owner!=generation||closed)return;stop();state.setText(R.string.rv_sound_failed);});}});microphone.start();
 }
 void stop(){generation++;if(microphone!=null){microphone.stop();microphone=null;}previous=false;}
 void close(){stop();dialog.dismiss();}
}
