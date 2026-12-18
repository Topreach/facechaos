package com.facechaos.mobile;

import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.*;
import java.io.File;

/** Bounded, aspect-preserving video review with explicit local playback controls. */
final class ClipReviewPanel extends LinearLayout {
    final VideoView video;final Button save,share,delete,play;final TextView status;
    private final SeekBar seek;private final FrameLayout preview;private final Handler ui=new Handler(Looper.getMainLooper());
    private boolean ready,closed,dragging;
    private final Runnable progress=new Runnable(){public void run(){if(closed)return;if(ready&&!dragging){seek.setProgress(video.getCurrentPosition());updateTime();}ui.postDelayed(this,250);}};
    ClipReviewPanel(Context context,File clip){
        super(context);setOrientation(VERTICAL);setLayoutDirection(getResources().getConfiguration().getLayoutDirection());
        preview=new FrameLayout(context);preview.setBackground(shape(0xFF173E42));
        video=new VideoView(context);FrameLayout.LayoutParams player=new FrameLayout.LayoutParams(-1,-1,Gravity.CENTER);preview.addView(video,player);
        int height=Math.min(CanvasSheet.dp(context,300),Math.round(getResources().getDisplayMetrics().heightPixels*.38f));
        addView(preview,new LayoutParams(-1,Math.max(CanvasSheet.dp(context,140),height)));
        status=new TextView(context);status.setText(R.string.video_loading);status.setTextColor(0xFF49695F);status.setTextSize(13);status.setGravity(Gravity.CENTER);status.setPadding(0,CanvasSheet.dp(context,10),0,CanvasSheet.dp(context,6));status.setAccessibilityLiveRegion(ACCESSIBILITY_LIVE_REGION_POLITE);addView(status);
        LinearLayout controls=new LinearLayout(context);controls.setGravity(Gravity.CENTER_VERTICAL);play=button(R.string.video_pause,0xFFDDECE4);play.setEnabled(false);controls.addView(play,new LayoutParams(-2,CanvasSheet.dp(context,48)));
        seek=new SeekBar(context);seek.setEnabled(false);seek.setContentDescription(context.getString(R.string.video_seek));controls.addView(seek,new LayoutParams(0,CanvasSheet.dp(context,48),1));addView(controls);
        TextView note=new TextView(context);note.setText(R.string.video_review_short);note.setTextSize(12);note.setTextColor(0xFF49695F);note.setPadding(0,CanvasSheet.dp(context,8),0,CanvasSheet.dp(context,8));addView(note);
        LinearLayout actions=new LinearLayout(context);save=button(R.string.fc_save_gallery,0xFFF4D452);share=button(R.string.fc_share,0xFFDDECE4);actions.addView(save,new LayoutParams(0,-2,1));LayoutParams spacing=new LayoutParams(0,-2,1);spacing.setMarginStart(CanvasSheet.dp(context,8));actions.addView(share,spacing);addView(actions);
        delete=button(R.string.video_delete,0xFFF4E4DF);LayoutParams remove=new LayoutParams(-1,-2);remove.topMargin=CanvasSheet.dp(context,12);addView(delete,remove);
        play.setOnClickListener(v->{if(!ready)return;if(video.isPlaying()){video.pause();play.setText(R.string.video_play);}else{if(video.getCurrentPosition()>=video.getDuration()-100)video.seekTo(0);video.start();play.setText(R.string.video_pause);}});
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onStartTrackingTouch(SeekBar bar){dragging=true;}public void onStopTrackingTouch(SeekBar bar){if(ready)video.seekTo(bar.getProgress());dragging=false;updateTime();}public void onProgressChanged(SeekBar bar,int value,boolean user){if(user)status.setText(ClipDetails.time(value)+" / "+ClipDetails.time(video.getDuration()));}});
        video.setOnPreparedListener(media->{if(closed)return;ready=true;seek.setMax(media.getDuration());seek.setEnabled(true);play.setEnabled(true);video.start();updateTime();ui.post(progress);});
        video.setOnCompletionListener(media->{play.setText(R.string.video_replay);seek.setProgress(seek.getMax());updateTime();});
        video.setOnErrorListener((media,what,extra)->{ready=false;status.setText(R.string.video_play_error);play.setEnabled(false);seek.setEnabled(false);ui.removeCallbacks(progress);return true;});
        video.setVideoURI(Uri.fromFile(clip));
    }
    private void updateTime(){status.setText(ClipDetails.time(video.getCurrentPosition())+" / "+ClipDetails.time(video.getDuration()));}
    void fitAvailableHeight(){preview.setLayoutParams(new LayoutParams(-1,0,1));}
    private GradientDrawable shape(int color){GradientDrawable shape=new GradientDrawable();shape.setColor(color);shape.setCornerRadius(CanvasSheet.dp(getContext(),18));return shape;}
    private Button button(int text,int color){Button b=new Button(getContext());b.setText(text);b.setAllCaps(false);b.setTextColor(0xFF173E42);b.setTextSize(14);b.setTypeface(null,Typeface.BOLD);b.setMinHeight(CanvasSheet.dp(getContext(),52));b.setBackground(shape(color));b.setBackgroundTintList(null);return b;}
    void close(){if(closed)return;closed=true;ui.removeCallbacks(progress);video.stopPlayback();}
    @Override protected void onDetachedFromWindow(){close();super.onDetachedFromWindow();}
}
