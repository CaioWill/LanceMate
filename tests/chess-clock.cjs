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
