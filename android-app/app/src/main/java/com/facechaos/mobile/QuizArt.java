package com.facechaos.mobile;
import android.content.Context;
import android.graphics.*;

/** Question card for the spoken quiz games: question, three options, timer and status. */
final class QuizArt {
 private final Paint p=new Paint(3);
 private void rect(Canvas c,float x,float y,float w,float h,int color){p.setColor(color);c.drawRect(x,y,x+w,y+h,p);}
 private void text(Canvas c,String text,float x,float y,float size,int color){p.setColor(color);p.setTextSize(size);p.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));c.drawText(text,x,y,p);}
 private void panel(Canvas c,float x,float y,float w,float h,int color){p.setColor(color);c.drawRoundRect(x,y,x+w,y+h,18,18,p);}
 private String fit(String s,float max,float size){p.setTextSize(size);while(s.length()>1&&p.measureText(s)>max)s=s.substring(0,s.length()-2)+"…";return s;}
 private java.util.List<String> wrap(String s,float max,float size){
  p.setTextSize(size);java.util.List<String> lines=new java.util.ArrayList<>();StringBuilder line=new StringBuilder();
  for(String word:s.split(" ")){String test=line.length()==0?word:line+" "+word;if(p.measureText(test)>max&&line.length()>0){lines.add(line.toString());line=new StringBuilder(word);}else line=new StringBuilder(test);}
  if(line.length()>0)lines.add(line.toString());return lines;
 }
 void scene(Context ctx,Canvas c,MiniGame g,float height,float safe,float reserved){
  QuizShow.Quiz item=g.quiz.question(g.encounter);
  panel(c,18,safe+82,354,53,0xED173E42);text(c,g.paused?ctx.getString(R.string.fc_paused):g.countdown>0?ctx.getString(R.string.fc_quiz_ready):ctx.getString(R.string.fc_quiz_hint),32,safe+106,17,Color.WHITE);
  text(c,ctx.getString(R.string.fc_quiz_coins),32,safe+125,12,0xFFFFDF7F);
  float bottom=height-Math.max(110,reserved)+2,enter=g.resolved?0:Math.max(0,1-g.phase/.55f)*40;
  boolean hasIcon=item.icon.length()>0;
  java.util.List<String> qlines=wrap(item.q,hasIcon?224:318,19);
  float block=Math.max(hasIcon?74:0,qlines.size()*27f+4);
  float need=66+block+18+item.o.length*62f+110;
  float top=Math.max(height*.30f,bottom-need);
  panel(c,14,top,362,bottom-top,0xF5FFF9E9);
  text(c,QuizShow.label(g.mode),34,top+27,13,0xFF47776E);text(c,ctx.getString(R.string.fc_quiz_question,g.encounter+1),276,top+27,13,0xFF47776E);
  panel(c,34,top+38,322,6,0xFFDDE6DA);panel(c,34,top+38,322*Math.max(0,1-g.phase/g.flagLimit()),6,0xFFDEAF3D);
  float y=top+64;
  if(hasIcon){p.setTextSize(64);text(c,item.icon,318-p.measureText(item.icon)/2,y+block/2+20,64,0xFF173E42);}
  float qy=y+(block-qlines.size()*27f)/2+21;
  for(String line:qlines){text(c,line,34+enter,qy,19,0xFF173E42);qy+=27;}
  y+=block+16;
  String[] letters={"A","B","C"};
  p.setTextSize(18);
  for(int i=0;i<item.o.length&&y<bottom-104;i++){
   boolean correct=item.a<0?g.resolved:g.resolved&&i==item.a,wrongPick=g.resolved&&i==g.quizPick&&i!=item.a;
   int bg=correct?0xFF7DCBA4:wrongPick?0xFFF0A8A8:0xFF173E42;
   panel(c,28,y+3,338,50,0x2E173E42);
   panel(c,26,y,338,50,bg);
   int badge=correct||wrongPick?0xFF173E42:0xFFFFDF7F,ink=correct||wrongPick?0xFFF5FFF9:0xFF173E42;
   p.setColor(badge);c.drawCircle(57,y+25,17,p);
   text(c,letters[i],57-p.measureText(letters[i])/2,y+32,18,ink);
   text(c,fit(item.o[i],252,18),88,y+32,18,correct||wrongPick?0xFF173E42:Color.WHITE);
   g.quizRowTop[i]=y;g.quizRowBottom[i]=y+50;g.quizRows=i+1;
   y+=62;
  }
  String line=QuizShow.local(ctx,g.resolved?g.feedback:g.quizStatus);
  text(c,fit(line,320,15),34,bottom-72,15,g.earnedCoin?0xFF247E53:0xFF173E42);
  panel(c,26,bottom-48,338,40,0xFF173E42);text(c,g.quizListening?ctx.getString(R.string.fc_quiz_listening):ctx.getString(R.string.fc_quiz_bar),43,bottom-22,15,Color.WHITE);
 }
 void tutorial(Context ctx,Canvas c,float w,float h){c.drawColor(0xFFE6F2E7);panel(c,w*.06f,h*.1f,w*.88f,h*.8f,0xFFFFFAE9);text(c,ctx.getString(R.string.fc_quiz_show),w*.12f,h*.24f,h*.09f,0xFF173E42);text(c,ctx.getString(R.string.fc_quiz_say),w*.12f,h*.42f,h*.08f,0xFF173E42);text(c,ctx.getString(R.string.fc_quiz_full),w*.12f,h*.58f,h*.08f,0xFF173E42);text(c,ctx.getString(R.string.fc_good),w*.12f,h*.76f,h*.07f,0xFF247E53);}
}
