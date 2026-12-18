package com.facechaos.mobile;

import android.app.Instrumentation;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import java.io.File;
import java.io.FileOutputStream;

/** Exercises the actual native library on-device without changing game data. */
final class GameLibraryDeviceCheck {
    static void require(boolean ok,String message){if(!ok)throw new AssertionError(message);}
    static View button(View view,String text){
        if(view instanceof Button && text.contentEquals(((Button)view).getText()))return view;
        if(view instanceof ViewGroup)for(int i=0;i<((ViewGroup)view).getChildCount();i++){View found=button(((ViewGroup)view).getChildAt(i),text);if(found!=null)return found;}
        return null;
    }
    static String run(Instrumentation test)throws Exception{
        MainActivity activity=(MainActivity)test.startActivitySync(new android.content.Intent(test.getTargetContext(),MainActivity.class).putExtra("skip_onboarding",true).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK));
        test.waitForIdleSync();
        test.runOnMainSync(()->RecordingPlaybackCheck.call(activity,"showGames"));test.waitForIdleSync();
        GameLibraryPanel[] panel={null};
        test.runOnMainSync(()->panel[0]=(GameLibraryPanel)LibraryFlowCheck.findWindow(GameLibraryPanel.class));
        require(panel[0]!=null,"Native game picker did not open");
        int[] labels={R.string.library_all,R.string.library_face,R.string.library_sound,R.string.library_head};
        int checked=0;
        for(int category=0;category<4;category++){
            final int selected=category;
            test.runOnMainSync(()->{View b=button(panel[0],activity.getString(labels[selected]));require(b!=null,"Missing filter");b.performClick();});test.waitForIdleSync();
            test.runOnMainSync(()->{
                android.widget.LinearLayout rows=(android.widget.LinearLayout)RecordingPlaybackCheck.field(panel[0],"rows");int count=0;
                for(int row=0;row<rows.getChildCount();row++){
                    ViewGroup cards=(ViewGroup)rows.getChildAt(row);
                    for(int i=0;i<cards.getChildCount();i++)if(cards.getChildAt(i).isClickable()){
                        View card=cards.getChildAt(i);count++;require(card.getWidth()>0&&card.getHeight()>=Math.round(180*activity.getResources().getDisplayMetrics().density),"Empty game card");
                        require(card.getContentDescription()!=null,"Unlabelled game card");
                    }
                }
                int expected=0;for(GameCatalog.Entry entry:GameCatalog.ALL)if(selected==0||GameLibraryPanel.category(entry.id)==selected)expected++;
                require(count==expected,"Wrong filter count: "+count+" / "+expected);
                Bitmap image=Bitmap.createBitmap(panel[0].getWidth(),panel[0].getHeight(),Bitmap.Config.ARGB_8888);panel[0].draw(new Canvas(image));
                try(FileOutputStream out=new FileOutputStream(new File(activity.getCacheDir(),"game-library-"+selected+".png"))){image.compress(Bitmap.CompressFormat.PNG,100,out);}catch(Exception error){throw new RuntimeException(error);}finally{image.recycle();}
            });checked++;
        }
        test.runOnMainSync(()->button(panel[0],activity.getString(R.string.library_all)).performClick());test.waitForIdleSync();
        final MiniGame owner=((GameOverlay)RecordingPlaybackCheck.field(activity,"overlay")).game;
        test.runOnMainSync(()->{
            android.widget.LinearLayout rows=(android.widget.LinearLayout)RecordingPlaybackCheck.field(panel[0],"rows");
            ((ViewGroup)rows.getChildAt(0)).getChildAt(0).performClick();
        });test.waitForIdleSync();
        test.runOnMainSync(()->{
            require(((GameOverlay)RecordingPlaybackCheck.field(activity,"overlay")).game==owner,"Opening brief changed the round");
            require(LibraryFlowCheck.findWindow(GameLibraryPanel.class)!=null,"Brief discarded picker");
        });
        return "PASS: actual native Games sheet; "+checked+" filters with correct card counts and non-empty layout; four panel renders; first card opens brief without replacing the game";
    }
}
