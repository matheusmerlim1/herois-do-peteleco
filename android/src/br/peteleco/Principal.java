package br.peteleco;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import org.json.JSONObject;

/** Mostra o jogo, que vai inteiro dentro do APK. A internet só é usada pelo Atualizador, para consultar o GitHub (a versão da loja não usa). */
public class Principal extends Activity {
    private static final String SITE = "https://jogo.local/";
    private WebView web;
    private Atualizador atualizador;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x3a, 0x22, 0x30));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String caminho = r.getUrl().getPath();
                if (caminho == null || caminho.equals("/")) caminho = "/index.html";
                try {
                    return new WebResourceResponse(tipo(caminho), "utf-8", getAssets().open("jogo" + caminho));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Nao encontrado", null, new ByteArrayInputStream(new byte[0]));
                }
            }
            /** O Android matou a tela do jogo por falta de memoria: abre de novo em vez de fechar o app. */
            @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                recreate();
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(SITE);
            }
        });
        // Android 15+ desenha atrás das barras do sistema: afasta o jogo delas e do recorte da câmera
        getWindow().getDecorView().setBackgroundColor(Color.rgb(0x3a, 0x22, 0x30));
        android.widget.FrameLayout caixa = new android.widget.FrameLayout(this);
        caixa.addView(web);
        if (Build.VERSION.SDK_INT >= 30) caixa.setOnApplyWindowInsetsListener((v, i) -> {
            android.graphics.Insets s = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            v.setPadding(s.left, s.top, s.right, s.bottom);
            return WindowInsets.CONSUMED;
        });
        setContentView(caixa);
        atualizador = new Atualizador(this, new Atualizador.Aviso() {
            @Override public void pronta(String v, String notas) { js("window.atualizacaoPronta&&atualizacaoPronta(" + JSONObject.quote(v) + "," + JSONObject.quote(notas) + ")"); }
            @Override public void falhou(String motivo) { js("window.atualizacaoFalhou&&atualizacaoFalhou(" + JSONObject.quote(motivo) + ")"); }
        });
        web.addJavascriptInterface(new Ponte(), "App");
        web.loadUrl(SITE);
        // Android 13+: o botão voltar chega por aqui (com targetSdk 36 o onBackPressed não é mais chamado)
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::voltar);
    }

    private void voltar() {
        web.evaluateJavascript("window.voltar ? voltar() : false", r -> { if (!"true".equals(r)) finish(); });
    }

    private void js(String codigo) { runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript(codigo, null); }); }

    /** O que a página pode pedir ao app. */
    private final class Ponte {
        @JavascriptInterface public String versao() { return atualizador.versao(); }
        @JavascriptInterface public String novidades() { return atualizador.novidades(); }
        @JavascriptInterface public void procurar() { atualizador.procurar(); }
        @JavascriptInterface public void instalar() { runOnUiThread(() -> atualizador.instalar()); }
        @JavascriptInterface public boolean loja() { return Atualizador.LOJA; }
    }

    private static String tipo(String c) {
        if (c.endsWith(".html")) return "text/html";
        if (c.endsWith(".js")) return "text/javascript";
        if (c.endsWith(".css")) return "text/css";
        if (c.endsWith(".woff2")) return "font/woff2";
        if (c.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { voltar(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); atualizador.procurar(); }
    @Override protected void onDestroy() { atualizador.encerrar(); web.destroy(); super.onDestroy(); }
}
