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
  boolean hasIcon=item.icon.length()>0;int n=item.o.length;
  java.util.List<String> qlines=wrap(item.q,hasIcon?224:318,19);
  boolean room=bottom-height*.30f>=64+Math.max(hasIcon?74:0,qlines.size()*27f+4)+16+n*62+88;
  float qsize=room?19:17,qlh=room?27:23;
  if(!room)qlines=wrap(item.q,hasIcon?268:318,qsize);
  float block=Math.max(hasIcon?(room?74:34):0,qlines.size()*qlh+4);
  float hdr=room?64:56,padB=room?88:80,gap=room?12:8,topMin=height*(room?.30f:.24f);
  float rowH=Math.max(36,Math.min(50,(bottom-padB-(topMin+hdr+block+16)-gap*(n-1))/n));
  float need=hdr+block+16+n*rowH+(n-1)*gap+padB,top=Math.max(topMin,bottom-need);
  panel(c,14,top,362,bottom-top,0xF5FFF9E9);
  text(c,QuizShow.label(g.mode),34,top+27,13,0xFF47776E);text(c,ctx.getString(R.string.fc_quiz_question,g.encounter+1),276,top+27,13,0xFF47776E);
  panel(c,34,top+38,322,6,0xFFDDE6DA);panel(c,34,top+38,322*Math.max(0,1-g.phase/g.flagLimit()),6,0xFFDEAF3D);
  float y=top+hdr;
  if(hasIcon){float ic=room?64:30;p.setTextSize(ic);text(c,item.icon,(room?318:336)-p.measureText(item.icon)/2,y+block/2+ic/3,ic,0xFF173E42);}
  float qy=y+(block-qlines.size()*qlh)/2+qsize+2;
  for(String line:qlines){text(c,line,34+enter,qy,qsize,0xFF173E42);qy+=qlh;}
  y+=block+16;
  String[] letters={"A","B","C"};
  float tsize=Math.min(18,rowH*.4f);p.setTextSize(tsize);
  for(int i=0;i<n;i++){
   boolean correct=item.a<0?g.resolved:g.resolved&&i==item.a,wrongPick=g.resolved&&i==g.quizPick&&i!=item.a;
   int bg=correct?0xFF7DCBA4:wrongPick?0xFFF0A8A8:0xFF173E42;
   panel(c,28,y+3,338,rowH,0x2E173E42);
   panel(c,26,y,338,rowH,bg);
   int badge=correct||wrongPick?0xFF173E42:0xFFFFDF7F,ink=correct||wrongPick?0xFFF5FFF9:0xFF173E42;
   p.setColor(badge);c.drawCircle(57,y+rowH/2,Math.min(17,rowH/2-7),p);
   text(c,letters[i],57-p.measureText(letters[i])/2,y+rowH/2+tsize/3,tsize,ink);
   text(c,fit(item.o[i],252,tsize),88,y+rowH/2+tsize/3,tsize,correct||wrongPick?0xFF173E42:Color.WHITE);
   g.quizRowTop[i]=y;g.quizRowBottom[i]=y+rowH;g.quizRows=i+1;
   y+=rowH+gap;
  }
  String line=QuizShow.local(ctx,g.resolved?g.feedback:g.quizStatus);
  float barH=room?40:34;
  text(c,fit(line,320,room?15:14),34,bottom-8-barH-(room?24:20),room?15:14,g.earnedCoin?0xFF247E53:0xFF173E42);
  panel(c,26,bottom-8-barH,338,barH,0xFF173E42);text(c,g.quizListening?ctx.getString(R.string.fc_quiz_listening):ctx.getString(R.string.fc_quiz_bar),43,bottom-8-barH/2+(room?5:4),room?15:14,Color.WHITE);
 }
 void tutorial(Context ctx,Canvas c,float w,float h){c.drawColor(0xFFE6F2E7);panel(c,w*.06f,h*.1f,w*.88f,h*.8f,0xFFFFFAE9);text(c,ctx.getString(R.string.fc_quiz_show),w*.12f,h*.24f,h*.09f,0xFF173E42);text(c,ctx.getString(R.string.fc_quiz_say),w*.12f,h*.42f,h*.08f,0xFF173E42);text(c,ctx.getString(R.string.fc_quiz_full),w*.12f,h*.58f,h*.08f,0xFF173E42);text(c,ctx.getString(R.string.fc_good),w*.12f,h*.76f,h*.07f,0xFF247E53);}
}
