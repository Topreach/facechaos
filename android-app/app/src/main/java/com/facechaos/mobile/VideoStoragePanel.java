package com.facechaos.mobile;

import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Explains private originals and exported copies, with a route to playable clips. */
final class VideoStoragePanel extends LinearLayout {
    VideoStoragePanel(Context context,Runnable open){
        super(context);setOrientation(VERTICAL);setLayoutDirection(getResources().getConfiguration().getLayoutDirection());
        section(R.string.video_private_title,R.string.video_private_copy,0xFFDDEDE3);
        section(R.string.fc_save_gallery,R.string.video_gallery_copy,0xFFE8DFF4);
        TextView note=label(context.getString(R.string.fc_review_note),13);note.setPadding(0,CanvasSheet.dp(context,6),0,CanvasSheet.dp(context,16));addView(note);
        Button recordings=new Button(context);recordings.setText(R.string.fc_recordings);recordings.setAllCaps(false);recordings.setTextColor(0xFF173E42);recordings.setTextSize(16);recordings.setTypeface(null,Typeface.BOLD);recordings.setMinHeight(CanvasSheet.dp(context,52));GradientDrawable bg=new GradientDrawable();bg.setColor(0xFFF4D452);bg.setCornerRadius(CanvasSheet.dp(context,18));recordings.setBackground(bg);recordings.setOnClickListener(v->open.run());addView(recordings,new LayoutParams(-1,-2));
    }
    private TextView label(String text,int size){TextView view=new TextView(getContext());view.setText(text);view.setTextSize(size);view.setTextColor(0xFF173E42);return view;}
    private void section(int heading,int copy,int color){LinearLayout box=new LinearLayout(getContext());box.setOrientation(VERTICAL);int pad=CanvasSheet.dp(getContext(),16);box.setPadding(pad,pad,pad,pad);GradientDrawable bg=new GradientDrawable();bg.setColor(color);bg.setCornerRadius(pad);box.setBackground(bg);TextView title=label(getContext().getString(heading),17);title.setTypeface(null,Typeface.BOLD);box.addView(title);TextView detail=label(getContext().getString(copy),14);detail.setPadding(0,CanvasSheet.dp(getContext(),8),0,0);box.addView(detail);LayoutParams spacing=new LayoutParams(-1,-2);spacing.bottomMargin=CanvasSheet.dp(getContext(),12);addView(box,spacing);}
}
