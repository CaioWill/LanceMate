/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** The page chooses only YouTube or Spotify and the words, never the address. */
final class OutsideSearchTest {
    static void check(boolean ok,String name) { if (!ok) throw new AssertionError(name); System.out.println("PASS "+name); }
    public static void main(String[] args) {
        check((OutsideSearch.YOUTUBE+"Friends%20s%C3%A9rie").equals(OutsideSearch.address("youtube","Friends série")),"a search on YouTube");
        check((OutsideSearch.SPOTIFY+"Let%20It%20Be").equals(OutsideSearch.address("spotify","Let It Be")),"a search on Spotify");
        check((OutsideSearch.SPOTIFY+"..%2F..%2Fa%3Fb%3D1%26c%23d").equals(OutsideSearch.address("spotify","../../a?b=1&c#d")),"the words never leave the search");
        check(OutsideSearch.address("https://example.org/","a")==null&&OutsideSearch.address(null,"a")==null&&OutsideSearch.address("YouTube","a")==null,"no other place");
        check(OutsideSearch.address("youtube",null)==null&&OutsideSearch.address("youtube","  ")==null&&OutsideSearch.address("youtube","a\nb")==null
            &&OutsideSearch.address("youtube",new String(new char[81]).replace('\0','a'))==null,"no empty, long or hidden text");
    }
}
