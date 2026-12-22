/* SPDX-License-Identifier: AGPL-3.0-only
 * Tensor and move layout: CSSLab Maia-3 and Dash1971 Mobile Maia.
 */
(() => {
  const pieces = "PNBRQKpnbrqk";

  function encodeMaia(fen) {
    const [placement,turn] = fen.split(" ");
    const black = turn === "b";
    const result = new Float32Array(64 * 97);
    placement.split("/").forEach((rank, index) => {
      let file = 0;
      for (const symbol of rank) {
        if (symbol >= "1" && symbol <= "8") { file += Number(symbol); continue; }
        const channel = (pieces.indexOf(symbol) + (black ? 6 : 0)) % 12;
        const row = black ? index : 7 - index;
        const square = 8 * row + file++;
        for (let frame = 0; frame < 8; frame++) result[97 * square + 12 * frame + channel] = 1;
      }
    });
    return result;
  }

  function maiaMoveIndex(uci, black) {
    const fromFile = uci.charCodeAt(0) - 97;
    const toFile = uci.charCodeAt(2) - 97;
    if (uci.length === 5) return 4096 + (fromFile * 8 + toFile) * 4 + "qrbn".indexOf(uci[4]);
    const row = rank => black ? 8 - Number(rank) : Number(rank) - 1;
    return (8 * row(uci[1]) + fromFile) * 64 + 8 * row(uci[3]) + toFile;
  }

  self.MaiaEncoding = {encodeMaia, maiaMoveIndex};
})();
