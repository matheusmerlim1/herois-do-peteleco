package br.peteleco;

import android.app.Activity;

/**
 * Versão da Google Play: quem atualiza é a própria loja. Mesma interface do Atualizador do GitHub
 * (android/src), sem internet e sem instalar pacotes, que a Play não permite.
 */
final class Atualizador {
    interface Aviso { void pronta(String versao, String notas); void falhou(String motivo); }
    static final boolean LOJA = true;

    private final Activity tela;

    Atualizador(Activity tela, Aviso aviso) { this.tela = tela; }
    void encerrar() {}
    String versao() {
        try { return tela.getPackageManager().getPackageInfo(tela.getPackageName(), 0).versionName; }
        catch (Exception e) { return "0"; }
    }
    String novidades() { return ""; }
    void procurar() {}
    void instalar() {}
}
