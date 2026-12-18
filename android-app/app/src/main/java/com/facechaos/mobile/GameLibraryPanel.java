package com.facechaos.mobile;

import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.widget.Button;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Native counterpart of the iOS design library; selection only, never owns a round. */
final class GameLibraryPanel extends LinearLayout {
    interface Listener { void select(GameCatalog.Entry entry); void close(); }
    private static final int INK=0xFF173E42, CREAM=0xFFFFFAF0, MUTED=0xFF52736B;
    private static final String[] ICONS={"\uD83D\uDE2E","\uD83C\uDFC3","\uD83C\uDF37","\uD83D\uDEEB","\uD83C\uDFB5","\uD83C\uDF1F","\uD83C\uDF53","\uD83D\uDE0A","\uD83D\uDE80","\uD83D\uDC36","\uD83E\uDDE0","\uD83D\uDD25","\uD83C\uDFCE","\uD83D\uDE97","\uD83C\uDF0D"};
    private final Listener listener;
    private final LinearLayout filters, rows;
    private final ScrollView scroll;
    private int selected=0, columns=2;
    private final int[] labels={R.string.library_all,R.string.library_face,R.string.library_sound,R.string.library_head};

    GameLibraryPanel(Context context, Listener listener) {
        super(context); this.listener=listener;
        setOrientation(VERTICAL); setPadding(dp(20),dp(12),dp(20),dp(16));
        setBackground(background(CREAM,28));
        TextView handle=text("",1,INK); handle.setBackground(background(0xFFCCD9CD,3));
        LayoutParams grip=new LayoutParams(dp(36),dp(4));grip.gravity=Gravity.CENTER;grip.bottomMargin=dp(12);addView(handle,grip);
        LinearLayout heading=new LinearLayout(context);heading.setGravity(Gravity.CENTER_VERTICAL);
        TextView title=text(context.getString(R.string.library_title),27,INK);title.setTypeface(null,Typeface.BOLD);
        heading.addView(title,new LayoutParams(0,-2,1));
        Button close=new Button(context);styleButton(close,CREAM,INK);close.setText("\u00D7");close.setTextSize(26);
        close.setContentDescription(context.getString(R.string.library_close));close.setOnClickListener(v->listener.close());
        heading.addView(close,new LayoutParams(dp(48),dp(48)));addView(heading);
        TextView subtitle=text(context.getString(R.string.library_subtitle,GameCatalog.ALL.length),13,MUTED);
        subtitle.setPadding(0,dp(3),0,dp(14));addView(subtitle);
        HorizontalScrollView strip=new HorizontalScrollView(context);strip.setHorizontalScrollBarEnabled(false);
        filters=new LinearLayout(context);strip.addView(filters);addView(strip,new LayoutParams(-1,dp(52)));
        scroll=new ScrollView(context);scroll.setFillViewport(false);scroll.setClipToPadding(false);scroll.setPadding(0,dp(8),0,dp(8));
        rows=new LinearLayout(context);rows.setOrientation(VERTICAL);scroll.addView(rows);addView(scroll,new LayoutParams(-1,0,1));
        Button done=new Button(context);styleButton(done,0xFFF3D451,INK);done.setText(context.getString(R.string.library_close));
        done.setOnClickListener(v->listener.close());addView(done,new LayoutParams(-1,dp(52)));
        renderFilters();renderCards();
    }
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private TextView text(String copy,int size,int color){TextView t=new TextView(getContext());t.setText(copy);t.setTextSize(size);t.setTextColor(color);return t;}
    private GradientDrawable background(int color,int radius){GradientDrawable g=new GradientDrawable();g.setColor(color);g.setCornerRadius(dp(radius));return g;}
    private void styleButton(Button b,int bg,int fg){b.setAllCaps(false);b.setTextColor(fg);b.setTextSize(14);b.setTypeface(null,Typeface.BOLD);b.setBackground(background(bg,18));b.setBackgroundTintList(null);b.setMinHeight(dp(48));}
    static int category(int id){return id==13?3:(id==3||id==4||id==8||id==9||id==11||id==12||id==14)?2:1;}
    private void renderFilters(){
        filters.removeAllViews();
        for(int i=0;i<labels.length;i++){
            final int choice=i;Button b=new Button(getContext());styleButton(b,selected==i?INK:0xFFE6EEE3,selected==i?CREAM:INK);
            b.setText(labels[i]);b.setSelected(selected==i);b.setOnClickListener(v->{selected=choice;renderFilters();renderCards();scroll.scrollTo(0,0);});
            LayoutParams p=new LayoutParams(-2,dp(44));p.setMarginEnd(dp(7));filters.addView(b,p);
        }
    }
    @Override protected void onSizeChanged(int w,int h,int oldw,int oldh){
        super.onSizeChanged(w,h,oldw,oldh);
        int next=(w<dp(340)||getResources().getConfiguration().fontScale>=1.3f)?1:w>=dp(620)?3:2;
        if(next!=columns){columns=next;post(this::renderCards);}
    }
    private void renderCards(){
        rows.removeAllViews();LinearLayout row=null;int index=0;
        for(GameCatalog.Entry entry:GameCatalog.ALL){
            if(selected!=0&&category(entry.id)!=selected)continue;
            if(index%columns==0){row=new LinearLayout(getContext());row.setBaselineAligned(false);LayoutParams rp=new LayoutParams(-1,-2);rp.bottomMargin=dp(10);rows.addView(row,rp);}
            LinearLayout card=new LinearLayout(getContext());card.setOrientation(VERTICAL);card.setPadding(dp(14),dp(13),dp(14),dp(15));
            card.setBackground(background(entry.color,22));card.setMinimumHeight(dp(188));card.setFocusable(true);card.setClickable(true);
            card.setContentDescription(entry.name+". "+AppText.shortBrief(getContext(),entry.id));
            card.setAccessibilityDelegate(new android.view.View.AccessibilityDelegate(){@Override public void onInitializeAccessibilityNodeInfo(android.view.View host,android.view.accessibility.AccessibilityNodeInfo info){super.onInitializeAccessibilityNodeInfo(host,info);info.setClassName(Button.class.getName());}});
            TextView icon=text(ICONS[entry.id],34,INK);icon.setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);card.addView(icon);
            TextView badge=text(getContext().getString(labels[category(entry.id)]),10,INK);badge.setTypeface(null,Typeface.BOLD);badge.setPadding(0,dp(6),0,dp(6));card.addView(badge);
            TextView name=text(entry.name,17,INK);name.setTypeface(null,Typeface.BOLD);card.addView(name);
            TextView description=text(AppText.english(getContext())?entry.description:AppText.shortBrief(getContext(),entry.id),12,INK);
            description.setMaxLines(3);description.setEllipsize(android.text.TextUtils.TruncateAt.END);description.setPadding(0,dp(5),0,0);card.addView(description);
            for(int child=0;child<card.getChildCount();child++)card.getChildAt(child).setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
            card.setOnClickListener(v->listener.select(entry));LayoutParams cp=new LayoutParams(0,-2,1);if(index%columns>0)cp.setMarginStart(dp(10));row.addView(card,cp);index++;
        }
        if(row!=null)while(index++%columns!=0){LayoutParams blank=new LayoutParams(0,1,1);blank.setMarginStart(dp(10));row.addView(new android.view.View(getContext()),blank);}
    }
}
