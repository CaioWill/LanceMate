/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;

/** Bounded transfer used by the native updater; no Android or network dependency. */
final class UpdateTransfer {
    static final long RESERVE = 16L * 1024 * 1024;

    interface Progress {
        void check() throws IOException;
        void report(long bytes,long total);
    }

    static boolean hasSpace(long usable,long size) {
        return size>0 && size<=UpdateManifest.MAX_APK && usable>=size+RESERVE;
    }

    static void copy(InputStream source, OutputStream destination, long limit, boolean exact,
                     Progress transfer, MessageDigest digest) throws IOException {
        if (limit<0 || limit>UpdateManifest.MAX_APK) throw new IOException("Limite inválido.");
        long size=0;
        byte[] buffer=new byte[16384];
        for (;;) {
            if (transfer!=null) transfer.check();
            int count=source.read(buffer);
            if (transfer!=null) transfer.check();
            if (count==-1) break;
            if (count==0) throw new IOException("Transferência sem progresso.");
            size+=count;
            if (size>limit) throw new IOException("Arquivo excede o limite.");
            destination.write(buffer,0,count);
            if (digest!=null) digest.update(buffer,0,count);
            if (exact&&transfer!=null) transfer.report(size,limit);
        }
        if (exact && size!=limit) throw new IOException("Arquivo incompleto.");
    }
}
