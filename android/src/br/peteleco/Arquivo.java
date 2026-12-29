package br.peteleco;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/**
 * Entrega ao instalador do Android o APK da atualização, guardado no cache do app (o mesmo papel do
 * FileProvider do androidx, que este projeto sem Gradle não tem). Só lê, só esse arquivo, e só quem
 * recebeu a permissão no Intent consegue abrir.
 */
public final class Arquivo extends ContentProvider {
    static final String AUTORIDADE = "br.peteleco.arquivo", NOME = "atualizacao.apk";
    static final String TIPO = "application/vnd.android.package-archive";

    static File arquivo(android.content.Context c) { return new File(c.getCacheDir(), NOME); }
    static Uri endereco() { return Uri.parse("content://" + AUTORIDADE + "/" + NOME); }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return TIPO; }

    @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
        if (!NOME.equals(u.getLastPathSegment())) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(arquivo(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri u, String[] colunas, String onde, String[] args, String ordem) {
        File f = arquivo(getContext());
        MatrixCursor c = new MatrixCursor(new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE });
        if (f.exists()) c.addRow(new Object[] { NOME, f.length() });
        return c;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String onde, String[] args) { return 0; }
    @Override public int update(Uri u, ContentValues v, String onde, String[] args) { return 0; }
}
