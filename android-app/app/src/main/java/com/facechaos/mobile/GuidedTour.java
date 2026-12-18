package com.facechaos.mobile;

import android.app.Activity;
import android.app.Dialog;
import android.graphics.Typeface;
import android.widget.*;
import java.util.function.Consumer;
import java.util.function.IntConsumer;

/** Optional, replayable walkthrough. Practice never creates a round, coin or video. */
final class GuidedTour {
 interface Host{boolean active();void library(Consumer<GameCatalog.Entry> selected,Runnable cancelled);void face(IntConsumer observed);void sound(IntConsumer observed);void closed(boolean completed);}
 private final Activity activity;private final Host host;
 private Dialog dialog;private boolean transitioning,childOpen,closed,completed;
 private int step,faceEvents,soundEvents;private String selection="";
 private final int[] titles={R.string.rv_choose_title,R.string.rv_face_title,R.string.rv_sound_title,R.string.rv_record_title,R.string.rv_ready_title};
 private final int[] copies={R.string.rv_choose_help,R.string.rv_face_step,R.string.rv_sound_step,R.string.rv_record_step,R.string.rv_ready_help};
 GuidedTour(Activity activity,Host host){this.activity=activity;this.host=host;}
 void resume(){if(!closed&&!childOpen&&host.active()&&!activity.isFinishing()&&(dialog==null||!dialog.isShowing()))show();}
 private void show(){
  transitioning=false;LinearLayout body=new LinearLayout(activity);body.setOrientation(LinearLayout.VERTICAL);
  TextView progress=text(activity.getString(R.string.rv_step,step+1,5),13);progress.setTextColor(0xFF715E9D);body.addView(progress);
  TextView title=text(activity.getString(titles[step]),24);title.setTypeface(null,Typeface.BOLD);body.addView(title);
  if(step==0||step==1)body.addView(new TutorialArt(activity,0,step==0?-1:0),new LinearLayout.LayoutParams(-1,CanvasSheet.dp(activity,110)));
  TextView copy=text(activity.getString(copies[step]),15);copy.setPadding(0,CanvasSheet.dp(activity,12),0,CanvasSheet.dp(activity,14));body.addView(copy);
  if(step==0){if(!selection.isEmpty())body.addView(text(selection,17));button(body,R.string.library_title,()->child(()->host.library(entry->{selection=entry.name;step=1;returned();},this::returned)));}
  if(step==1){body.addView(text(activity.getString(faceEvents>0?R.string.rv_practice_seen:R.string.rv_practice_optional,faceEvents),14));button(body,R.string.rv_face_practice,()->child(()->host.face(count->{faceEvents=count;returned();})));}
  if(step==2){body.addView(text(activity.getString(soundEvents>0?R.string.rv_practice_seen:R.string.rv_practice_optional,soundEvents),14));button(body,R.string.rv_sound_practice,()->child(()->host.sound(count->{soundEvents=count;returned();})));}
  if(step==3){Switch demo=new Switch(activity);demo.setText(R.string.fc_record_round);demo.setTextColor(0xFF173E42);demo.setMinHeight(CanvasSheet.dp(activity,48));body.addView(demo);TextView state=text(activity.getString(R.string.rv_demo_off),14);body.addView(state);demo.setOnCheckedChangeListener((v,on)->state.setText(on?R.string.rv_demo_on:R.string.rv_demo_off));}
  if(step>0)button(body,R.string.fc_back,()->{step--;transitioning=true;dialog.dismiss();show();});
  final Dialog[] current={null};
  dialog=CanvasSheet.show(activity,6,body,()->{if(dialog!=current[0])return;if(!transitioning&&!childOpen&&!closed){closed=true;host.closed(completed);}});current[0]=dialog;
  CanvasSheet.Panel panel=(CanvasSheet.Panel)((android.view.ViewGroup)dialog.findViewById(android.R.id.content)).getChildAt(0);
  panel.removeView(panel.done);LinearLayout footer=new LinearLayout(activity);
  Button skip=new Button(activity);skip.setText(R.string.rv_skip);skip.setAllCaps(false);skip.setTextSize(13);skip.setMinHeight(CanvasSheet.dp(activity,52));skip.setTextColor(0xFF173E42);android.graphics.drawable.GradientDrawable skipShape=new android.graphics.drawable.GradientDrawable();skipShape.setColor(0xFFFFFBF0);skipShape.setCornerRadius(CanvasSheet.dp(activity,18));skipShape.setStroke(CanvasSheet.dp(activity,1),0xFFBACFC5);skip.setBackground(skipShape);skip.setBackgroundTintList(null);skip.setOnClickListener(v->dialog.dismiss());footer.addView(skip,new LinearLayout.LayoutParams(0,-2,1));
  panel.done.setText(step==4?R.string.rv_finish:R.string.rv_next);panel.done.setOnClickListener(v->{if(step==4){completed=true;dialog.dismiss();}else{step++;transitioning=true;dialog.dismiss();show();}});
  LinearLayout.LayoutParams spacing=new LinearLayout.LayoutParams(0,-2,1);spacing.setMarginStart(CanvasSheet.dp(activity,8));footer.addView(panel.done,spacing);panel.addView(footer,new LinearLayout.LayoutParams(-1,-2));
 }
 private TextView text(String value,int size){TextView view=new TextView(activity);view.setText(value);view.setTextSize(size);view.setTextColor(0xFF173E42);return view;}
 private void button(LinearLayout body,int label,Runnable action){Button button=new Button(activity);button.setText(label);button.setAllCaps(false);button.setMinHeight(CanvasSheet.dp(activity,48));button.setTextColor(0xFF173E42);android.graphics.drawable.GradientDrawable shape=new android.graphics.drawable.GradientDrawable();shape.setColor(0xFFDDECE4);shape.setCornerRadius(CanvasSheet.dp(activity,16));button.setBackground(shape);button.setBackgroundTintList(null);button.setOnClickListener(v->action.run());body.addView(button,new LinearLayout.LayoutParams(-1,-2));}
 private void child(Runnable action){childOpen=true;dialog.dismiss();action.run();}
 private void returned(){childOpen=false;resume();}
 void close(){closed=true;if(dialog!=null)dialog.dismiss();}
}
