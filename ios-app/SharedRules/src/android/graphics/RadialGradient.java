package android.graphics;
public final class RadialGradient extends Shader {public RadialGradient(float x,float y,float r,int a,int b,TileMode mode){this(x,y,r,new int[]{a,b},null,mode);}public RadialGradient(float x,float y,float r,int[] colors,float[] positions,TileMode mode){json="[1,"+x+","+y+","+r+",0,"+Canvas.colors(colors)+","+Canvas.positions(positions)+"]";}}
