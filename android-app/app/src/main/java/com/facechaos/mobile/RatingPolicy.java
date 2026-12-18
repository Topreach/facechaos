package com.facechaos.mobile;
/** Optional neutral Play review reminder. Never filters by scores or star ratings. */
final class RatingPolicy {
 static final long COOLDOWN=7L*24*60*60*1000;
 static boolean due(int completed,long lastPrompt,boolean storeOpened,boolean disabled,long now){return completed>=3&&!storeOpened&&!disabled&&(lastPrompt==0||now>=lastPrompt&&now-lastPrompt>=COOLDOWN);}
}
