package com.facechaos.mobile;

import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.widget.*;

/** Offline help plus explicit user-controlled practice and feedback actions. */
final class HelpPanel extends LinearLayout {
 interface Actions{void tour();void face();void sound();void feedback();}
 HelpPanel(Context context,Actions actions){super(context);setOrientation(VERTICAL);setLayoutDirection(getResources().getConfiguration().getLayoutDirection());
  action(R.string.rv_tour_start,actions::tour,0xFFF4D452);
  section(R.string.rv_camera_title,R.string.rv_camera_help);
  section(R.string.rv_face_title,R.string.rv_face_help);action(R.string.rv_face_practice,actions::face,0xFFDDECE4);
  section(R.string.rv_sound_title,R.string.rv_sound_help);action(R.string.rv_sound_practice,actions::sound,0xFFE8DFF4);
  section(R.string.rv_controls_title,R.string.rv_controls_help);
  section(R.string.rv_record_title,R.string.rv_record_help);
  action(R.string.rv_feedback,actions::feedback,0xFFFFE2C9);
 }
 private void section(int title,int copy){TextView heading=new TextView(getContext());heading.setText(title);heading.setTextSize(17);heading.setTypeface(null,Typeface.BOLD);heading.setTextColor(0xFF173E42);heading.setPadding(0,CanvasSheet.dp(getContext(),16),0,CanvasSheet.dp(getContext(),5));addView(heading);TextView detail=new TextView(getContext());detail.setText(copy);detail.setTextSize(14);detail.setTextColor(0xFF49695F);addView(detail);}
 private void action(int label,Runnable clicked,int color){Button button=new Button(getContext());button.setText(label);button.setAllCaps(false);button.setTextColor(0xFF173E42);button.setMinHeight(CanvasSheet.dp(getContext(),48));GradientDrawable bg=new GradientDrawable();bg.setColor(color);bg.setCornerRadius(CanvasSheet.dp(getContext(),16));button.setBackground(bg);button.setOnClickListener(v->clicked.run());LayoutParams p=new LayoutParams(-1,-2);p.topMargin=CanvasSheet.dp(getContext(),10);addView(button,p);}
}
