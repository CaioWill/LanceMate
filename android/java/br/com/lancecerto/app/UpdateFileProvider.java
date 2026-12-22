/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.util.List;

public final class UpdateFileProvider extends ContentProvider {
    static final String APK_TYPE = "application/vnd.android.package-archive";
    static final String AUTHORITY_SUFFIX = ".updates";

    @Override public boolean onCreate() { return true; }

    private File file(Uri uri) throws FileNotFoundException {
        List<String> path = uri.getPathSegments();
        if (!"content".equals(uri.getScheme()) || getContext() == null
                || !(getContext().getPackageName()+AUTHORITY_SUFFIX).equals(uri.getAuthority())
                || path.size() != 1 || !path.get(0).matches("verified-[a-f0-9-]{36}\\.apk")) {
            throw new FileNotFoundException("Arquivo de atualização inválido.");
        }
        File apk = new File(getContext().getCacheDir(), path.get(0));
        if (!apk.isFile()) throw new FileNotFoundException("Arquivo de atualização indisponível.");
        return apk;
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException("Arquivo somente para leitura.");
        return ParcelFileDescriptor.open(file(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public String getType(Uri uri) { return APK_TYPE; }

    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String order) {
        final File apk;
        try { apk = file(uri); } catch (FileNotFoundException missing) { return null; }
        if (projection == null) projection = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor rows = new MatrixCursor(projection, 1);
        Object[] values = new Object[projection.length];
        for (int index=0; index<projection.length; index++) {
            if (OpenableColumns.DISPLAY_NAME.equals(projection[index])) values[index] = "Lance_Certo.apk";
            if (OpenableColumns.SIZE.equals(projection[index])) values[index] = apk.length();
        }
        rows.addRow(values);
        return rows;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String selection, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String selection, String[] args) { throw new UnsupportedOperationException(); }
}
