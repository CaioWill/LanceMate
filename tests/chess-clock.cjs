// SPDX-License-Identifier: AGPL-3.0-only
const assert = require("node:assert/strict");
const { test } = require("node:test");
const ChessClock = require("../app/core/chess-clock.js");

const period = (white, black, extra = 0, moves = 0) => ({ time: [white, black], extra, moves });

test("Fischer credits each turn, ignores a repeated press and flags exactly at zero", () => {
  const clock = new ChessClock("fischer", [period(5000, 7000, 2000)]);
  assert.deepEqual(clock.view(0).time, [7000, 9000]);
  clock.resume(0);
  assert(clock.press(0, 1500));
  assert.equal(clock.press(0, 1501), false);
  assert.deepEqual(clock.view(1501).time, [7500, 8999]);
  assert.equal(clock.press(1, 10500), false);
  assert.equal(clock.flag, 1);
  assert.deepEqual(clock.players.map(player => player.moves), [1, 0]);
  clock.resume(100000);
  assert.equal(clock.running, false);
});

test("Bronstein displays the allowance; simple delay shows the same allowance separately", () => {
  for (const mode of ["bronstein", "delay"]) {
    const clock = new ChessClock(mode, [period(5000, 5000, 3000)]);
    clock.resume(0);
    assert.deepEqual(clock.view(1000), {
      time: [mode === "bronstein" ? 7000 : 5000, 5000], delay: mode === "delay" ? 2000 : 0
    });
    clock.pause(1000);
    assert.deepEqual(clock.view(100000), clock.view(1000));
    clock.resume(100000);
    assert(clock.press(0, 101000));
    assert.equal(clock.view(101000).time[0], 5000);
    assert(clock.press(1, 105000));
    assert.equal(clock.view(105000).time[1], 4000);
    assert.equal(clock.press(0, 113000), false);
    assert.equal(clock.flag, 0);
  }
});

test("each color earns time and receives the correct increment across multiple periods", () => {
  const clock = new ChessClock("fischer", [
    period(10000, 15000, 1000, 1), period(8000, 9000, 2000, 2), period(4000, 6000, 3000)
  ]);
  clock.resume(0);
  clock.press(0, 1000);
  assert.deepEqual(clock.view(1000).time, [20000, 16000]);
  assert.deepEqual(clock.players.map(player => player.period), [1, 0]);
  clock.press(1, 2000);
  clock.press(0, 3000);
  clock.press(1, 4000);
  clock.press(0, 5000);
  assert.deepEqual(clock.players.map(({ period, moves }) => [period, moves]), [[2, 3], [1, 2]]);
  assert.deepEqual(clock.view(5000).time, [27000, 27000]);
});

test("fixed time survives a timer gap, and paused adjustments apply to both sides atomically", () => {
  const clock = new ChessClock("fixed", [period(10000, 10000, 1000)]);
  clock.resume(0);
  assert.equal(clock.adjust([1000, 1000]), false);
  clock.pause(2000);
  assert.equal(clock.adjust([1000, -10000]), false);
  assert.deepEqual(clock.view(123456).time, [8000, 10000]);
  assert(clock.adjust([-1000, 3000]));
  clock.resume(50000);
  assert.deepEqual(clock.tick(56500).time, [500, 13000]);
  assert.deepEqual(clock.tick(99999999).time, [0, 13000]);
  assert.equal(clock.flag, 0);
});

test("period settings reject missing quotas, invalid seconds, and an invalid mode", () => {
  assert.throws(() => new ChessClock("unknown", [period(1000, 1000)]), RangeError);
  assert.throws(() => new ChessClock("delay", [period(1000, 999)]), RangeError);
  assert.throws(() => new ChessClock("delay", [period(1000, 1000), period(1000, 1000)]), RangeError);
});

test("a clock comes back paused after the app is closed, counting the time away only while it was running", () => {
  const clock = new ChessClock("fischer", [period(60000, 60000, 5000, 2), period(30000, 30000, 5000)]);
  clock.resume(0);
  clock.press(0, 10000);
  const back = ChessClock.load(JSON.parse(JSON.stringify(clock.save(14000))), 20000);
  assert.equal(back.running, false);
  assert.deepEqual([back.side, back.players, back.view(999999).time], [1, clock.players, [60000, 41000]]);
  back.resume(0);
  assert(back.press(1, 1000));
  assert.deepEqual(back.view(1000).time, [60000, 45000]);
  clock.pause(15000);
  assert.deepEqual(ChessClock.load(clock.save(99999), 3600000).view(0).time, [60000, 60000]);
  const gone = ChessClock.load({ ...clock.save(0), running: true }, 3600000);
  assert.equal(gone.flag, 1);
  const saved = clock.save(0);
  for (const bad of [{ mode: "x" }, { periods: [] }, { players: [] }, { side: 2 }, { flag: 5 }, { elapsed: NaN }, { players: [{ bank: 1, moves: 0, period: 9, periodMoves: 0 }, saved.players[1]] }]) {
    assert.throws(() => ChessClock.load({ ...saved, ...bad }, 0));
  }
  assert.throws(() => ChessClock.load(saved, NaN));
});

test("every valid press writes one move with the time that ran for its player, without pauses or the time given back", () => {
  for (const [mode, extra] of [["fixed", 0], ["fischer", 2000], ["bronstein", 3000], ["delay", 3000]]) {
    const clock = new ChessClock(mode, [period(60000, 60000, extra, 2), period(30000, 30000, extra)]);
    assert.equal(clock.press(0, 5), false);
    clock.resume(0);
    assert.equal(clock.press(1, 900), false);
    assert(clock.press(0, 1500));
    assert.equal(clock.press(0, 1600), false);
    clock.pause(4000); clock.resume(900000); // 2500 before the pause
    assert(clock.press(1, 901000));
    clock.pause(901000); assert(clock.adjust([1000, -1000])); clock.resume(901000);
    clock.press(0, 921000); clock.press(1, 921400); clock.press(0, 922000);
    assert.deepEqual(clock.log, [1500, 3500, 20000, 400, 600], mode);
    const { moves, sides } = clock.summary();
    assert.deepEqual(moves, [{ number: 1, times: [1500, 3500] }, { number: 2, times: [20000, 400] }, { number: 3, times: [600, null] }], mode);
    assert.deepEqual(sides.map(({ moves, total, longest, at }) => [moves, total, longest, at]), [[3, 22100, 20000, 2], [2, 3900, 3500, 1]], mode);
    assert.deepEqual(sides.map(({ moves }) => moves), clock.players.map(({ moves }) => moves), mode);
    assert.deepEqual(ChessClock.load(JSON.parse(JSON.stringify(clock.save(923000))), 5000).log, clock.log, mode);
  }
});

test("the turn that runs out is not a move, and is told with what it really took", () => {
  for (const [mode, took] of [["fixed", 5000], ["delay", 8000], ["bronstein", 8000]]) {
    const clock = new ChessClock(mode, [period(5000, 5000, mode === "fixed" ? 0 : 3000)]);
    clock.resume(0); clock.press(0, 1000); clock.tick(60000);
    assert.deepEqual([clock.flag, clock.log, clock.summary().last, clock.summary().sides[1].moves], [1, [1000], took, 0], mode);
    const back = ChessClock.load(clock.save(99999), 0);
    assert.deepEqual([back.flag, back.summary()], [1, clock.summary()], mode);
  }
});

test("a clock kept by an older version comes back whole, and says which moves have no time", () => {
  const clock = new ChessClock("fixed", [period(60000, 60000)]);
  clock.resume(0); clock.press(0, 1000); clock.press(1, 2000); clock.press(0, 3000);
  const { log, missed, ...old } = clock.save(3500), back = ChessClock.load(old, 0);
  assert.deepEqual([back.log, back.missed, back.view(0).time], [[], 3, clock.view(3500).time]);
  back.resume(0); back.press(1, 700);
  assert.deepEqual(back.summary().moves, [{ number: 2, times: [null, 1200] }]);
  assert.deepEqual(back.summary().sides.map(side => side.moves), [2, 2]);
  for (const bad of ["x", [1, "2"], [1, 2, 3, 4], [-1]]) assert.deepEqual([ChessClock.load({ ...clock.save(3500), log: bad }, 0).log, ChessClock.load({ ...clock.save(3500), log: bad }, 0).missed], [[], 3]);
});
