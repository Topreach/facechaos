package com.facechaos.mobile;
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
 void scene(Canvas c,MiniGame g,float height,float safe,float reserved){
  QuizShow.Quiz item=g.quiz.question(g.encounter);
  panel(c,18,safe+82,354,53,0xED173E42);text(c,g.paused?"Paused":g.countdown>0?"Get ready for the next question":"Tap or say A, B or C",32,safe+106,17,Color.WHITE);
  text(c,"Correct answers earn +1 coin",32,safe+125,12,0xFFFFDF7F);
  float bottom=height-Math.max(110,reserved)+2,top=Math.max(height*.48f,bottom-330)-(item.icon.length()>0?38:0);
  float enter=g.resolved?0:Math.max(0,1-g.phase/.55f)*40;
  panel(c,18,top,354,bottom-top,0xF5FFF9E9);
  text(c,QuizShow.label(g.mode),34,top+25,12,0xFF47776E);text(c,"QUESTION "+(g.encounter+1),270,top+25,12,0xFF47776E);
  rect(c,34,top+33,322,3,0xFFDDE6DA);rect(c,34,top+33,322*Math.max(0,1-g.phase/g.flagLimit()),3,0xFFDEAF3D);
  float y=top+58;
  if(item.icon.length()>0){p.setTextSize(34);text(c,item.icon,195-p.measureText(item.icon)/2,y+26,34,0xFF173E42);y+=38;}
  for(String line:wrap(item.q,320+enter,16)){text(c,line,34+enter,y,16,0xFF173E42);y+=21;}
  String[] letters={"A","B","C"};y+=6;
  for(int i=0;i<item.o.length&&y<bottom-70;i++){
   boolean correct=item.a<0?g.resolved:g.resolved&&i==item.a,wrongPick=g.resolved&&i==g.quizPick&&i!=item.a;
   int bg=correct?0xFF7DCBA4:wrongPick?0xFFF0A8A8:0xFF173E42;
   panel(c,30,y,330,30,bg);
   text(c,letters[i],44,y+20,15,correct||wrongPick?0xFF173E42:0xFFFFDF7F);
   text(c,fit(item.o[i],278,13),66,y+20,13,correct||wrongPick?0xFF173E42:Color.WHITE);
   g.quizRowTop[i]=y;g.quizRowBottom[i]=y+30;g.quizRows=i+1;
   y+=36;
  }
  String line=g.resolved?g.feedback:g.quizStatus;
  text(c,fit(line,320,13),34,bottom-52,13,g.earnedCoin?0xFF247E53:0xFF173E42);
  panel(c,30,bottom-37,330,29,0xFF173E42);text(c,g.quizListening?"Listening...  Tap for other options":"Tap here: say answer or type answer",43,bottom-17,12,Color.WHITE);
 }
 void tutorial(Canvas c,float w,float h){c.drawColor(0xFFE6F2E7);panel(c,w*.06f,h*.1f,w*.88f,h*.8f,0xFFFFFAE9);text(c,"Quiz show",w*.12f,h*.24f,h*.09f,0xFF173E42);text(c,"Say: A, B or C",w*.12f,h*.42f,h*.08f,0xFF173E42);text(c,"Or the full answer",w*.12f,h*.58f,h*.08f,0xFF173E42);text(c,"Good job! +1 coin",w*.12f,h*.76f,h*.07f,0xFF247E53);}
}
