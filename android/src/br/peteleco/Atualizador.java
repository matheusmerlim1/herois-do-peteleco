package br.peteleco;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Ao abrir, procura versão nova nas releases do GitHub, baixa o APK e instala.
 * O Android só aceita o pacote se for o mesmo app com a mesma assinatura. Primeiro tenta a instalação
 * direta (PackageInstaller), que do Android 12 em diante costuma atualizar sem perguntar. Se o sistema
 * recusar (alguns celulares, como os com MIUI, recusam às vezes), abre a tela "Instalar" do próprio
 * Android com o APK já baixado, o mesmo caminho de quando se toca num APK baixado.
 */
final class Atualizador {
    interface Aviso { void pronta(String versao, String notas); void falhou(String motivo); }
    static final boolean LOJA = false;

    private static final String RELEASE = "https://api.github.com/repos/matheusmerlim1/herois-do-peteleco/releases/latest";
    private static final String BAIXAR = "https://github.com/matheusmerlim1/herois-do-peteleco/releases/download/";
    private static final String APK = "herois-do-peteleco.apk", ACAO = "br.peteleco.INSTALACAO";
    private static final int MAXIMO = 60 * 1024 * 1024;

    private final Activity tela;
    private final Aviso aviso;
    private final SharedPreferences caixa;
    private volatile int sessao = -1;
    private volatile boolean ocupado, conferido;

    private final BroadcastReceiver resposta = new BroadcastReceiver() {
        @SuppressWarnings("deprecation")
        @Override public void onReceive(Context c, Intent i) {
            int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent pergunta = i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (pergunta == null) { pelaTelaDoSistema("sem pergunta"); return; }
                try { tela.startActivity(pergunta.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
                catch (Exception e) { pelaTelaDoSistema("pergunta: " + e); }
            } else if (s == PackageInstaller.STATUS_FAILURE_ABORTED) {
                aviso.falhou("A instalação foi cancelada.");
            } else if (s != PackageInstaller.STATUS_SUCCESS) {
                pelaTelaDoSistema("status " + s + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
            }
        }
    };

    Atualizador(Activity tela, Aviso aviso) {
        this.tela = tela; this.aviso = aviso;
        caixa = tela.getSharedPreferences("atualizacao", Context.MODE_PRIVATE);
        IntentFilter f = new IntentFilter(ACAO);
        if (Build.VERSION.SDK_INT >= 33) tela.registerReceiver(resposta, f, Context.RECEIVER_NOT_EXPORTED);
        else tela.registerReceiver(resposta, f);
    }
    void encerrar() { tela.unregisterReceiver(resposta); }

    /** Plano B: a tela "Instalar" do Android, com o APK que ficou no cache. */
    void pelaTelaDoSistema(String porque) {
        android.util.Log.w("Peteleco", "instalação direta recusada (" + porque + "): abrindo a tela do sistema");
        tela.runOnUiThread(() -> {
            try {
                if (!Arquivo.arquivo(tela).exists()) throw new IOException("APK não está no cache");
                tela.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(Arquivo.endereco(), Arquivo.TIPO)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
            } catch (Exception e) {
                android.util.Log.w("Peteleco", "tela do sistema: " + e);
                aviso.falhou("O Android não deixou instalar agora (" + porque + ").");
            }
        });
    }

    String versao() {
        try { return tela.getPackageManager().getPackageInfo(tela.getPackageName(), 0).versionName; }
        catch (Exception e) { return "0"; }
    }

    /** Notas da versão recém-instalada; vazio se não acabou de atualizar. Só responde uma vez. */
    synchronized String novidades() {
        String notas = versao().equals(caixa.getString("versao", "")) ? caixa.getString("notas", "") : "";
        if (!notas.isEmpty()) { caixa.edit().clear().apply(); Arquivo.arquivo(tela).delete(); } // já atualizou: o APK do cache não serve mais
        return notas;
    }

    /** Também é chamado ao voltar para o app: se antes não havia internet, tenta de novo. */
    synchronized void procurar() {
        if (ocupado || conferido || sessao >= 0) return;
        ocupado = true;
        new Thread(() -> {
            try {
                JSONObject r = new JSONObject(new String(ler(RELEASE), "UTF-8"));
                String nova = r.getString("tag_name").replaceFirst("^v", "");
                if (!maior(nova, versao())) { conferido = true; return; }
                JSONArray anexos = r.getJSONArray("assets");
                for (int i = 0; i < anexos.length(); i++) {
                    JSONObject a = anexos.getJSONObject(i);
                    String url = a.getString("browser_download_url");
                    if (!APK.equals(a.getString("name")) || !url.startsWith(BAIXAR)) continue;
                    byte[] apk = ler(url);
                    if (apk.length != a.getLong("size")) throw new IOException("download incompleto");
                    preparar(apk);
                    String notas = r.optString("body", "");
                    caixa.edit().putString("versao", nova).putString("notas", notas).apply();
                    conferido = true;
                    aviso.pronta(nova, notas);
                    return;
                }
            } catch (Exception e) {
                // sem internet ou GitHub fora do ar: joga a versão instalada e tenta na próxima abertura
                android.util.Log.w("Peteleco", "atualizacao: " + e);
            } finally { ocupado = false; }
        }, "atualizador").start();
    }

    private void preparar(byte[] apk) throws IOException {
        try (OutputStream f = new java.io.FileOutputStream(Arquivo.arquivo(tela))) { f.write(apk); } // guardado para o plano B
        PackageInstaller pi = tela.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo velha : pi.getMySessions()) pi.abandonSession(velha.getSessionId());
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(tela.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        try (PackageInstaller.Session s = pi.openSession(id); OutputStream o = s.openWrite("jogo", 0, apk.length)) {
            o.write(apk); s.fsync(o);
        }
        sessao = id;
    }

    void instalar() {
        int id = sessao; sessao = -1;
        if (id < 0) return;
        try (PackageInstaller.Session s = tela.getPackageManager().getPackageInstaller().openSession(id)) {
            int tipo = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(tela, 1, new Intent(ACAO).setPackage(tela.getPackageName()), tipo).getIntentSender());
        } catch (Exception e) { pelaTelaDoSistema("commit: " + e); }
    }

    private static byte[] ler(String endereco) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(endereco).openConnection();
        c.setConnectTimeout(8000); c.setReadTimeout(20000);
        c.setRequestProperty("User-Agent", "herois-do-peteleco");
        try (InputStream e = c.getInputStream(); ByteArrayOutputStream s = new ByteArrayOutputStream()) {
            byte[] b = new byte[16384]; int n;
            while ((n = e.read(b)) > 0) { s.write(b, 0, n); if (s.size() > MAXIMO) throw new IOException("grande demais"); }
            return s.toByteArray();
        } finally { c.disconnect(); }
    }

    static boolean maior(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < 3; i++) {
            int p = i < x.length ? Integer.parseInt(x[i]) : 0, q = i < y.length ? Integer.parseInt(y[i]) : 0;
            if (p != q) return p > q;
        }
        return false;
    }
}
