// SPDX-License-Identifier: AGPL-3.0-only
package br.com.lancecerto.caneta.lab142;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
import android.widget.FrameLayout;
public final class Pauta extends Activity {
    // Somente a geometria da pauta. Não há acesso aos exemplos nem ao sistema de arquivos.
    public static final class Area {
        volatile android.graphics.RectF box=new android.graphics.RectF();
        volatile android.graphics.RectF penBox=new android.graphics.RectF();
        @JavascriptInterface public void penArea(float l,float t,float r,float b) {
            penBox=new android.graphics.RectF(l,t,r,b);
        }
        @JavascriptInterface public void area(float l,float t,float r,float b) {
            box=new android.graphics.RectF(l,t,r,b);
        }
    }
    static final class InkView extends WebView {
        private final Area area=new Area();
        private int writing=-1,penTap=-1;
        private static final int SIDE=MotionEvent.BUTTON_STYLUS_PRIMARY
            |MotionEvent.BUTTON_STYLUS_SECONDARY|MotionEvent.BUTTON_SECONDARY;
        InkView(Activity context){
            super(context);
            addJavascriptInterface(area,"LabPad");
        }
        private static boolean pen(MotionEvent e,int i){
            int t=e.getToolType(i);
            return t==MotionEvent.TOOL_TYPE_STYLUS||t==MotionEvent.TOOL_TYPE_ERASER;
        }
        private boolean inside(MotionEvent e,int i){
            float w=getWidth();
            return w>0&&area.box.contains(e.getX(i)/w,e.getY(i)/w);
        }
        private void endInk(String action){
            writing=-1;
            evaluateJavascript("window.labStylus?.('"+action+"',false,[])",null);
        }
        private void forward(MotionEvent e,int i,String phase){
            float w=Math.max(1,getWidth());
            boolean erase=(e.getButtonState()&SIDE)!=0||e.getToolType(i)==MotionEvent.TOOL_TYPE_ERASER;
            if(e.getActionMasked()==MotionEvent.ACTION_BUTTON_PRESS&&(e.getActionButton()&SIDE)!=0)erase=true;
            if(e.getActionMasked()==MotionEvent.ACTION_BUTTON_RELEASE)erase=false;
            StringBuilder js=new StringBuilder("window.labStylus?.('").append(phase).append("',").append(erase).append(",[");
            int n=e.getHistorySize();
            for(int j=0;j<=n;j++){
                float x=j==n?e.getX(i):e.getHistoricalX(i,j);
                float y=j==n?e.getY(i):e.getHistoricalY(i,j);
                float p=j==n?e.getPressure(i):e.getHistoricalPressure(i,j);
                long ms=j==n?e.getEventTime():e.getHistoricalEventTime(j);
                if(j>0)js.append(',');
                js.append('[').append(x/w).append(',').append(y/w).append(',').append(p).append(',').append(ms).append(']');
            }
            evaluateJavascript(js.append("])").toString(),null);
        }
        @Override public boolean dispatchTouchEvent(MotionEvent e){
            int a=e.getActionMasked(),i=e.getActionIndex();
            // Reconhecer o toque no ícone antes que o navegador agrupe os toques da S Pen.
            float w=Math.max(1,getWidth());
            if(a==MotionEvent.ACTION_DOWN){
                penTap=-1;
                if(pen(e,i)&&area.penBox.contains(e.getX(i)/w,e.getY(i)/w)){
                    if(writing>=0)endInk("cancel");
                    penTap=e.getPointerId(i);
                    return true;
                }
            }
            if(penTap>=0){
                if(a==MotionEvent.ACTION_CANCEL)penTap=-1;
                else if((a==MotionEvent.ACTION_UP||a==MotionEvent.ACTION_POINTER_UP)&&e.getPointerId(i)==penTap){
                    penTap=-1;
                    if(area.penBox.contains(e.getX(i)/w,e.getY(i)/w))
                        evaluateJavascript("window.labPenTap?.()",null);
                }
                return true;
            }
            if(writing>=0&&a==MotionEvent.ACTION_DOWN)endInk("cancel");
            if(writing<0){
                if((a!=MotionEvent.ACTION_DOWN&&a!=MotionEvent.ACTION_POINTER_DOWN)||!pen(e,i)||!inside(e,i))
                    return super.dispatchTouchEvent(e);
                if(a==MotionEvent.ACTION_POINTER_DOWN){
                    MotionEvent cancel=MotionEvent.obtain(e);
                    cancel.setAction(MotionEvent.ACTION_CANCEL);
                    super.dispatchTouchEvent(cancel);cancel.recycle();
                }
                writing=e.getPointerId(i);
                forward(e,i,"start");
                return true;
            }
            int index=e.findPointerIndex(writing);
            if(a==MotionEvent.ACTION_CANCEL||index<0)endInk("cancel");
            else if(a==MotionEvent.ACTION_UP||(a==MotionEvent.ACTION_POINTER_UP&&index==i))endInk("end");
            else if(a==MotionEvent.ACTION_MOVE)forward(e,index,"move");
            return true;
        }
        @Override public boolean dispatchGenericMotionEvent(MotionEvent e){
            if(e.getPointerCount()>0&&pen(e,0)){
                int a=e.getActionMasked();
                if(a==MotionEvent.ACTION_HOVER_EXIT&&writing<0)endInk("exit");
                if(inside(e,0)&&(a==MotionEvent.ACTION_HOVER_ENTER||a==MotionEvent.ACTION_HOVER_MOVE||
                        a==MotionEvent.ACTION_BUTTON_PRESS||a==MotionEvent.ACTION_BUTTON_RELEASE)){
                    forward(e,0,"hover");
                    return true;
                }
                if(a==MotionEvent.ACTION_HOVER_MOVE&&writing<0)endInk("exit");
            }
            return super.dispatchGenericMotionEvent(e);
        }
        @Override public void onWindowFocusChanged(boolean focus){
            if(!focus&&writing>=0)endInk("cancel");
            super.onWindowFocusChanged(focus);
        }
    }
    private WebView web;
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout frame=new FrameLayout(this);
        frame.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),
                i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i.consumeSystemWindowInsets();
        });
        web=new InkView(this);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        if(android.os.Build.VERSION.SDK_INT>=34) web.setAutoHandwritingEnabled(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
        });
        frame.addView(web);
        setContentView(frame);
        web.loadUrl("file:///android_asset/caneta.html");
    }
    @Override protected void onDestroy(){
        if(web!=null){((ViewGroup)web.getParent()).removeView(web);web.destroy();}
        super.onDestroy();
    }
}
