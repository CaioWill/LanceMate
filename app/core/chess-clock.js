// SPDX-License-Identifier: AGPL-3.0-only
"use strict";

class ChessClock {
  constructor(mode, periods) {
    const valid = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
    if (!["fixed", "fischer", "bronstein", "delay"].includes(mode) || !periods.length || periods.length > 4 ||
        periods.some(({ time, extra, moves }, index) =>
          time.length !== 2 || !time.every(value => valid(value, 1000, 35999000)) ||
          !valid(extra, 0, 600000) ||
          !valid(moves, index === periods.length - 1 ? 0 : 1, index === periods.length - 1 ? 0 : 999))) {
      throw new RangeError("Invalid chess clock settings");
    }
    this.mode = mode;
    this.periods = periods.map(({ time, extra, moves }) => ({ time: [...time], extra, moves }));
    this.players = periods[0].time.map(time => ({
      bank: time + (mode === "fischer" ? periods[0].extra : 0), moves: 0, period: 0, periodMoves: 0
    }));
    this.side = 0;
    this.flag = null;
    this.started = false;
    this.anchor = null;
    this.elapsed = 0;
  }

  // The clock on a table outlives the app: written with the time spent so far, read back paused. Away while running still counts.
  save(now) {
    const { mode, periods, players, side, flag, started, running } = this;
    return { mode, periods, players, side, flag, started, running, elapsed: this.used(now) };
  }

  static load(saved, away) {
    const clock = new ChessClock(saved.mode, saved.periods), whole = value => Number.isInteger(value) && value >= 0;
    if (saved.players.length !== 2 || ![0, 1].includes(saved.side) || ![null, 0, 1].includes(saved.flag) || !(saved.elapsed >= 0) || !(away >= 0) ||
        saved.players.some(({ bank, moves, period, periodMoves }) => !Number.isFinite(bank) || ![moves, period, periodMoves].every(whole) || period >= clock.periods.length)) {
      throw new RangeError("Invalid saved clock");
    }
    clock.players = saved.players.map(({ bank, moves, period, periodMoves }) => ({ bank, moves, period, periodMoves }));
    Object.assign(clock, { side: saved.side, flag: saved.flag, started: Boolean(saved.started), elapsed: saved.elapsed + (saved.running ? away : 0) });
    if (saved.running && clock.view(0).time[clock.side] === 0) clock.flag = clock.side;
    return clock;
  }

  get running() { return this.anchor !== null; }

  used(now) {
    return this.elapsed + (this.running ? Math.max(0, now - this.anchor) : 0);
  }

  view(now) {
    const used = this.used(now);
    const time = this.players.map(({ bank, period }, side) => {
      if (side === this.flag) return 0;
      if (side !== this.side || this.flag !== null || !this.started) return bank;
      const { extra } = this.periods[period];
      if (this.mode === "delay") return Math.max(0, bank - Math.max(0, used - extra));
      return Math.max(0, bank - used + (this.mode === "bronstein" ? extra : 0));
    });
    const delay = this.mode === "delay" && this.started && this.flag === null
      ? Math.max(0, this.periods[this.players[this.side].period].extra - used) : 0;
    return { time, delay };
  }

  tick(now) {
    const view = this.view(now);
    if (this.running && view.time[this.side] === 0) {
      this.flag = this.side;
      this.anchor = null;
    }
    return view;
  }

  resume(now) {
    if (this.running || this.flag !== null) return;
    this.started = true;
    this.anchor = now;
  }

  pause(now) {
    this.tick(now);
    if (!this.running) return;
    this.elapsed = this.used(now);
    this.anchor = null;
  }

  press(side, now) {
    this.tick(now);
    if (!this.running || side !== this.side) return false;
    const player = this.players[side];
    const { mode, periods } = this;
    const { extra, moves } = periods[player.period];
    const used = this.used(now);
    player.bank -= mode === "delay" || mode === "bronstein" ? Math.max(0, used - extra) : used;
    player.moves++;
    player.periodMoves++;
    if (moves && player.periodMoves === moves) {
      player.period++;
      player.periodMoves = 0;
      player.bank += periods[player.period].time[side];
    }
    if (mode === "fischer") player.bank += periods[player.period].extra;
    this.side = 1 - side;
    this.elapsed = 0;
    this.anchor = now;
    return true;
  }

  adjust(deltas) {
    if (this.running || this.flag !== null || !this.started ||
        deltas.length !== 2 || !deltas.every(Number.isInteger)) return false;
    const banks = this.players.map((player, side) => player.bank + deltas[side]);
    const { extra } = this.periods[this.players[this.side].period];
    const allowance = this.mode === "delay" || this.mode === "bronstein" ? extra : 0;
    if (banks.some((bank, side) =>
      bank <= (side === this.side ? Math.max(0, this.elapsed - allowance) : 0) || bank > 35999000)) return false;
    this.players.forEach((player, side) => { player.bank = banks[side]; });
    return true;
  }
}

if (typeof module !== "undefined") module.exports = ChessClock;
