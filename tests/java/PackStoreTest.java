/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Random;

/** A pack goes on from where it stopped, and only a file with the right SHA-256 gets its name. */
final class PackStoreTest {
    static void check(boolean ok,String name) { if (!ok) throw new AssertionError(name); System.out.println("PASS "+name); }
    static String sha(byte[] data) throws Exception {
        StringBuilder text=new StringBuilder();
        for (byte value:MessageDigest.getInstance("SHA-256").digest(data)) text.append(String.format("%02x",value));
        return text.toString();
    }
    static final class Net implements PackStore.Source {
        final byte[] big; final byte[] small;
        final List<Long> asked=new ArrayList<>();
        int cut=Integer.MAX_VALUE; boolean ranges=true, missing, extra;
        Net(byte[] big, byte[] small) { this.big=big; this.small=small; }
        @Override public InputStream open(String pack,String file,long from) throws IOException {
            asked.add(from);
            if (missing) throw new PackStore.Absent();
            if (from>0 && !ranges) throw new PackStore.Whole();
            byte[] all=file.equals("grande")?big:small;
            if (extra) all=Arrays.copyOf(all,all.length+5);
            int end=(int)Math.min(all.length,from+(long)cut);
            return new FilterInputStream(new ByteArrayInputStream(Arrays.copyOfRange(all,(int)from,end))) { };
        }
    }
    static final class Stop implements UpdateTransfer.Progress {
        long last, at=Long.MAX_VALUE;
        @Override public void check() throws IOException { if (last>=at) throw new IOException("pausa"); }
        @Override public void report(long bytes,long total) { if (bytes<last) last=0; last=bytes; }
    }
    static String fails(PackStore store, UpdateTransfer.Progress progress) {
        try { store.download("p",progress); return "nada"; } catch (IOException error) { return error.getClass().getSimpleName(); }
    }

    public static void main(String[] args) throws Exception {
        byte[] big=new byte[700_000], small="fim".getBytes("UTF-8");
        new Random(7).nextBytes(big);
        File root=Files.createTempDirectory("pacotes").toFile();
        Net net=new Net(big,small);
        PackStore store=new PackStore(root,Collections.singletonMap("p",Arrays.asList(
                new PackStore.Item("grande",big.length,sha(big)),new PackStore.Item("pequeno",small.length,sha(small)))),net,1);
        try {
            check(!store.ready("p") && store.got("p")==0 && store.file("p","grande")==null,"nothing at first");
            Stop stop=new Stop(); stop.at=200_000;
            check(fails(store,stop).equals("IOException") && store.got("p")>=200_000 && store.got("p")<big.length,"a pause keeps what arrived");
            long kept=store.got("p");
            check(store.file("p","grande")==null,"half a file is not served");
            net.asked.clear(); net.cut=90_000; Stop all=new Stop(); store.download("p",all);
            check(net.asked.get(0)==kept && net.asked.size()>5,"goes on from the same byte, however many times the connection is cut");
            check(store.ready("p") && all.last==store.total("p") && Arrays.equals(big,Files.readAllBytes(store.file("p","grande").toPath())),"whole and identical");
            net.asked.clear(); store.download("p",new Stop());
            check(net.asked.isEmpty(),"a pack that is ready is not downloaded again");
            store.check("p",new Stop());
            check(store.ready("p"),"read again, a good file stays");
            File good=store.file("p","grande"); byte[] spoiled=big.clone(); spoiled[9]^=1; Files.write(good.toPath(),spoiled);
            store.check("p",new Stop());
            check(!store.ready("p") && store.got("p")==small.length,"changed on the disk with the same size, it goes away and the others stay");
            store.download("p",new Stop());
            check(net.asked.size()==1 || net.asked.get(0)==0,"and only that one is downloaded again");
            check(Arrays.equals(big,Files.readAllBytes(store.file("p","grande").toPath())),"identical once more");
            check(store.file("p","../p/grande")==null && store.file("p","grande.parte")==null && store.file("q","grande")==null && !store.known("q"),"only the files of the list");
            store.erase("p");
            check(store.got("p")==0 && !new File(root,"p").exists(),"erased");

            net.cut=Integer.MAX_VALUE; stop=new Stop(); stop.at=200_000; fails(store,stop);
            net.ranges=false; store.download("p",new Stop());
            check(store.ready("p"),"a server that does not go on starts again");
            store.erase("p"); net.ranges=true;

            net.big[3]^=1;
            check(fails(store,new Stop()).equals("Damaged") && store.got("p")==0,"a damaged file is thrown away");
            net.big[3]^=1; net.extra=true;
            check(fails(store,new Stop()).equals("Damaged") && store.got("p")==0,"a longer file too");
            net.extra=false; net.missing=true;
            check(fails(store,new Stop()).equals("Absent"),"not published yet");
            net.missing=false; net.cut=0;
            net.asked.clear();
            check(fails(store,new Stop()).equals("IOException") && net.asked.size()==4,"without internet it gives up after four tries");
        } finally {
            store.erase("p"); root.delete();
        }
    }
}
