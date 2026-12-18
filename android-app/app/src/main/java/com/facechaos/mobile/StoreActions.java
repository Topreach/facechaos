package com.facechaos.mobile;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;

/** Public store identity is fixed even in the isolated verification application. */
final class StoreActions {
 static final String PACKAGE="com.facechaos.mobile";
 static final String URL="https://play.google.com/store/apps/details?id="+PACKAGE;
 static Intent review(boolean playStore){Intent intent=new Intent(Intent.ACTION_VIEW,Uri.parse(playStore?"market://details?id="+PACKAGE:URL));if(playStore)intent.setPackage("com.android.vending");return intent;}
 static Intent share(Context context){return new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,context.getString(R.string.rv_share_message,URL));}
 static Intent feedback(Context context){return new Intent(Intent.ACTION_SENDTO,Uri.parse("mailto:saheedseunpeter@gmail.com")).putExtra(Intent.EXTRA_SUBJECT,context.getString(R.string.rv_feedback_subject)).putExtra(Intent.EXTRA_TEXT,context.getString(R.string.rv_feedback_draft));}
 static boolean openReview(Context context){try{context.startActivity(review(true));return true;}catch(android.content.ActivityNotFoundException unavailable){try{context.startActivity(review(false));return true;}catch(android.content.ActivityNotFoundException absent){return false;}}}
}
