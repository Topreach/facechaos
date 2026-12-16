package android.graphics;
public final class Canvas {
 private final StringBuilder commands=new StringBuilder();private int depth;
 private void add(String s){if(commands.length()>0)commands.append(',');commands.append(s);}
 public String json(){if(depth!=0)throw new IllegalStateException("Unbalanced Canvas state");return "["+commands+"]";}
 public int save(){add("[0]");return ++depth;}public void restore(){if(depth<=0)throw new IllegalStateException("Canvas restore without save");add("[1]");depth--;}
 public void translate(float x,float y){add("[2,"+x+","+y+"]");}public void scale(float x,float y){add("[3,"+x+","+y+"]");}public void rotate(float angle,float x,float y){add("[4,"+angle+","+x+","+y+"]");}public void rotate(float a){rotate(a,0,0);}
 public boolean clipRect(float l,float t,float r,float b){add("[5,"+l+","+t+","+r+","+b+"]");return true;}
 public void drawColor(int color){add("[6,"+color+"]");}
 public void drawRect(float l,float t,float r,float b,Paint p){shape(7,l,t,r,b,0,0,p);}public void drawRect(RectF r,Paint p){drawRect(r.left,r.top,r.right,r.bottom,p);}
 public void drawRoundRect(float l,float t,float r,float b,float rx,float ry,Paint p){shape(8,l,t,r,b,rx,ry,p);}public void drawRoundRect(RectF r,float rx,float ry,Paint p){drawRoundRect(r.left,r.top,r.right,r.bottom,rx,ry,p);}
 public void drawOval(float l,float t,float r,float b,Paint p){shape(9,l,t,r,b,0,0,p);}public void drawOval(RectF r,Paint p){drawOval(r.left,r.top,r.right,r.bottom,p);}public void drawCircle(float x,float y,float radius,Paint p){drawOval(x-radius,y-radius,x+radius,y+radius,p);}
 public void drawLine(float x,float y,float x2,float y2,Paint p){shape(10,x,y,x2,y2,0,0,p);}
 private void shape(int kind,float l,float t,float r,float b,float rx,float ry,Paint p){add("["+kind+","+l+","+t+","+r+","+b+","+rx+","+ry+","+p.json()+"]");}
 public void drawPath(Path path,Paint p){add("[11,"+path.json()+","+p.json()+"]");}
 public void drawText(String text,float x,float y,Paint p){add("[12,"+quote(text)+","+x+","+y+","+p.json()+"]");}
 public void drawBitmap(Bitmap image,Rect src,RectF dst,Paint p){add("[13,"+image.id+","+src.left+","+src.top+","+src.right+","+src.bottom+","+dst.left+","+dst.top+","+dst.right+","+dst.bottom+","+p.json()+"]");}
 static String colors(int[] xs){StringBuilder s=new StringBuilder("[");for(int i=0;i<xs.length;i++)s.append(i==0?"":",").append(xs[i]);return s.append(']').toString();}
 static String positions(float[] xs){if(xs==null)return "null";StringBuilder s=new StringBuilder("[");for(int i=0;i<xs.length;i++)s.append(i==0?"":",").append(xs[i]);return s.append(']').toString();}
 public static String quote(String s){return "\""+s.replace("\\","\\\\").replace("\"","\\\"").replace("\n","\\n").replace("\r","\\r").replace("\t","\\t")+"\"";}
}
