/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;

/** The optional packs on the device: a file goes on from where it stopped and gets its name only with the right SHA-256.
 *  No Android or network dependency. */
final class PackStore {
    static final class Item {
        final String name, hash;
        final long size;
        Item(String name, long size, String hash) { this.name=name; this.size=size; this.hash=hash; }
    }

    interface Source {
        /** The file from this byte on; Whole when the server only sends it from the beginning. */
        InputStream open(String pack, String file, long from) throws IOException;
    }

    static final class Whole extends IOException { private static final long serialVersionUID=1L; }
    static final class Absent extends IOException { private static final long serialVersionUID=1L; }
    static final class Damaged extends IOException { private static final long serialVersionUID=1L; }
    static final class NoRoom extends IOException { private static final long serialVersionUID=1L; }

    private static final int TRIES=4;
    private final File root;
    private final Map<String,List<Item>> packs;
    private final Source source;
    private final long wait;

    PackStore(File root, Map<String,List<Item>> packs, Source source, long wait) {
        this.root=root; this.packs=packs; this.source=source; this.wait=wait;
    }

    boolean known(String pack) { return pack!=null && packs.containsKey(pack); }

    private File at(String pack, Item item) { return new File(new File(root,pack),item.name); }
    private File part(String pack, Item item) { return new File(new File(root,pack),item.name+".parte"); }
    private boolean whole(String pack, Item item) { return at(pack,item).length()==item.size; }

    boolean ready(String pack) {
        for (Item item:packs.get(pack)) if (!whole(pack,item)) return false;
        return true;
    }

    long got(String pack) {
        long sum=0;
        for (Item item:packs.get(pack)) sum+=whole(pack,item)?item.size:Math.min(item.size,part(pack,item).length());
        return sum;
    }

    long total(String pack) {
        long sum=0;
        for (Item item:packs.get(pack)) sum+=item.size;
        return sum;
    }

    /** Only a checked file of the list; anything else is null. */
    File file(String pack, String name) {
        if (!known(pack)) return null;
        for (Item item:packs.get(pack)) if (item.name.equals(name)) return whole(pack,item)?at(pack,item):null;
        return null;
    }

    void erase(String pack) {
        File folder=new File(root,pack);
        File[] files=folder.listFiles();
        if (files!=null) for (File file:files) file.delete();
        folder.delete();
    }

    /** Reads again what is here whole; a file that changed on the disk goes away and is downloaded once more. */
    void check(String pack, UpdateTransfer.Progress progress) throws IOException {
        for (Item item:packs.get(pack)) if (whole(pack,item) && !item.hash.equals(hash(at(pack,item),progress))) at(pack,item).delete();
    }

    /** Runs until the pack is whole. The progress may stop it by throwing in check(). */
    void download(String pack, UpdateTransfer.Progress progress) throws IOException {
        File folder=new File(root,pack);
        if (!folder.isDirectory() && !folder.mkdirs()) throw new NoRoom();
        if (folder.getUsableSpace()<total(pack)-got(pack)+UpdateTransfer.RESERVE) throw new NoRoom();
        long before=0;
        for (Item item:packs.get(pack)) {
            if (!whole(pack,item)) fetch(pack,item,before,progress);
            before+=item.size;
        }
    }

    private void fetch(String pack, Item item, long before, UpdateTransfer.Progress progress) throws IOException {
        File part=part(pack,item);
        if (part.length()>item.size) part.delete();
        for (int tries=0; part.length()<item.size;) {
            progress.check();
            long from=part.length();
            try (InputStream input=source.open(pack,item.name,from); FileOutputStream output=new FileOutputStream(part,true)) {
                UpdateTransfer.copy(input,output,item.size-from,true,new UpdateTransfer.Progress() {
                    @Override public void check() throws IOException { progress.check(); }
                    @Override public void report(long bytes,long total) { progress.report(before+from+bytes,total(pack)); }
                },null);
            } catch (Whole again) {
                if (!part.delete()) throw again;
            } catch (Absent | Damaged | NoRoom | UpdateTransfer.TooLong known) {
                if (known instanceof UpdateTransfer.TooLong) { part.delete(); throw new Damaged(); }
                throw known;
            } catch (IOException cut) {
                progress.check(); // a pause also cuts the connection
                if (part.getParentFile().getUsableSpace()<UpdateTransfer.RESERVE/4) throw new NoRoom();
                tries=part.length()>from?1:tries+1; // while it moves on, it may be cut as many times as it takes
                if (tries>=TRIES) throw cut;
                rest(wait<<tries,progress);
            }
        }
        if (!item.hash.equals(hash(part,progress))) { part.delete(); throw new Damaged(); }
        progress.check();
        if (!part.renameTo(at(pack,item))) throw new IOException("Arquivo não guardado.");
    }

    private static void rest(long millis, UpdateTransfer.Progress progress) throws IOException {
        for (long left=millis; left>0; left-=200) {
            progress.check();
            try { Thread.sleep(Math.min(200,left)); } catch (InterruptedException stopped) { Thread.currentThread().interrupt(); throw new IOException(stopped); }
        }
    }

    private static String hash(File file, UpdateTransfer.Progress progress) throws IOException {
        try (InputStream input=new FileInputStream(file)) {
            MessageDigest digest=MessageDigest.getInstance("SHA-256");
            byte[] buffer=new byte[1<<16];
            for (int count; (count=input.read(buffer))!=-1;) { progress.check(); digest.update(buffer,0,count); }
            StringBuilder text=new StringBuilder();
            for (byte value:digest.digest()) text.append(String.format("%02x",value));
            return text.toString();
        } catch (GeneralSecurityException impossible) { throw new IOException(impossible); }
    }
}
