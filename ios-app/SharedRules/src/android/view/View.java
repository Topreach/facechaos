package android.view;
import android.content.Context;import android.graphics.Canvas;
public class View {private final Context context;private int width,height;public View(Context context){this.context=context;}public Context getContext(){return context;}public Object getResources(){return context.getResources();}public int getWidth(){return width;}public int getHeight(){return height;}public void layout(int l,int t,int r,int b){width=r-l;height=b-t;}public void setContentDescription(String value){}protected void onDraw(Canvas canvas){} }
