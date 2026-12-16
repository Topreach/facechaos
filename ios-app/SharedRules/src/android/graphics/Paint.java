package android.graphics;
import org.teavm.jso.JSBody;
public class Paint {
 public static final int ANTI_ALIAS_FLAG=1,FILTER_BITMAP_FLAG=2;
 public enum Style{FILL,STROKE,FILL_AND_STROKE}public enum Align{LEFT,CENTER,RIGHT}public enum Cap{BUTT,ROUND,SQUARE}
 int color=0xff000000;float stroke=1,textSize=16,shadowRadius,shadowX,shadowY;int shadowColor;Style style=Style.FILL;Align align=Align.LEFT;Cap cap=Cap.BUTT;Shader shader;
 public Paint(int flags){}public void setColor(int c){color=c;}public void setAlpha(int a){color=(color&0xffffff)|Math.max(0,Math.min(255,a))<<24;}public void setStrokeWidth(float w){stroke=w;}public void setStyle(Style s){style=s;}public void setTextSize(float s){textSize=s;}public void setTypeface(Typeface t){}public void setTextAlign(Align a){align=a;}public void setStrokeCap(Cap c){cap=c;}public void setShader(Shader s){shader=s;}public void setFilterBitmap(boolean value){}
 public void setShadowLayer(float r,float x,float y,int c){shadowRadius=r;shadowX=x;shadowY=y;shadowColor=c;}public void clearShadowLayer(){shadowRadius=0;}
 @JSBody(params={"text","size"},script="return typeof __fcMeasureText === 'function' ? __fcMeasureText(text,size) : text.length*size*0.52;")private static native double measure(String text,double size);
 public float measureText(String text){return (float)measure(text,textSize);}
 String json(){return "["+color+","+style.ordinal()+","+stroke+","+textSize+","+align.ordinal()+","+cap.ordinal()+","+shadowRadius+","+shadowX+","+shadowY+","+shadowColor+","+(shader==null?"null":shader.json)+"]";}
}
