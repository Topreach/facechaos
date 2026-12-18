package com.facechaos.mobile;
import android.content.Context;
import android.widget.LinearLayout;
import android.widget.TextView;
/** Neutral invitation to Google Play. Never asks for or stores a private star score. */
final class RatingPanel extends LinearLayout {
 RatingPanel(Context context){super(context);setOrientation(VERTICAL);setPadding(CanvasSheet.dp(context,20),CanvasSheet.dp(context,14),CanvasSheet.dp(context,20),CanvasSheet.dp(context,14));setBackgroundColor(0xFFFFFBF0);TextView message=new TextView(context);message.setText(R.string.rv_rate_body);message.setTextSize(16);message.setTextColor(0xFF173E42);addView(message,new LayoutParams(-1,-2));}
}
