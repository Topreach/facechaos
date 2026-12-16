package android.content;
public final class Context {
 public Object getResources(){return this;}
 public String getString(int key,Object... args){String value=com.facechaos.mobile.Strings.get(key);return args==null||args.length==0?value:String.format(java.util.Locale.US,value,args);}
}
