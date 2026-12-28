// SPDX-License-Identifier: AGPL-3.0-only
"use strict";

const physicalClockPanel = (() => {
  const selector = id => document.getElementById("physicalClock" + id);
  const dialog = selector("");
  const setup = selector("Setup");
  const play = selector("Play");
  const periods = selector("Periods");
  const add = selector("Add");
  const remove = selector("Remove");
  const mode = selector("Mode");
  const preset = selector("Preset");
  const run = selector("Run");
  const reset = selector("Reset");
  const configure = selector("Configure");
  const adjust = selector("Adjust");
  const adjustPanel = selector("AdjustPanel");
  const closeButton = selector("Close");
  const adjustStatus = selector("AdjustmentStatus");
  const status = selector("Status");
  const delay = selector("Delay");
  const pads = [...dialog.querySelectorAll("[data-clock-side]")];
  const sides = ["Brancas", "Pretas"];
  const presets = {
    blitz: ["fischer", [[300, 300, 3, 0]]],
    rapid: ["fischer", [[600, 600, 5, 0]]],
    bronstein: ["bronstein", [[3600, 3600, 3, 0]]],
    delay: ["delay", [[300, 300, 5, 0]]],
    classical: ["fischer", [[5400, 5400, 30, 40], [1800, 1800, 30, 0]]]
  };
  let clock = null;
  let timer = null;
  let previous = readTime();
  let hidden = document.hidden;
  let elapsed = 0;
  let flaggedClock = null;
  const summary = selector("Summary"), previousGame = selector("Previous");
  const showPrevious = () => { previousGame.hidden = !last(); };
  summary.onclick = previousGame.onclick = () => openSummary();

  // The moves of the game that ended or was restarted stay here until the next one has moves of its own. Only on this device.
  const LAST = "lcPhysicalClockLast", MOST = 1400;
  function keepLast() {
    if (!clock || clock.log.length + clock.missed === 0 || !clock.log.length) return;
    const { log, missed, flag, elapsed } = clock;
    try { localStorage.setItem(LAST, JSON.stringify({ at: Date.now(), log, missed, flag, last: flag === null ? 0 : elapsed })); } catch (_) {}
  }
  function last() {
    try {
      const { log, missed, flag, last } = JSON.parse(localStorage.getItem(LAST));
      const time = value => Number.isFinite(value) && value >= 0;
      if (Array.isArray(log) && log.length && log.length <= MOST && log.every(time) && Number.isInteger(missed) && missed >= 0 && [null, 0, 1].includes(flag) && time(last)) return { log, missed, flag, last };
    } catch (_) {}
    return null;
  }

  const KEPT = "lcPhysicalClock";
  function keep() {
    try {
      if (clock?.started && clock.flag === null) localStorage.setItem(KEPT, JSON.stringify({ wall: Date.now(), clock: clock.save(now()) }));
      else localStorage.removeItem(KEPT);
    } catch (_) {}
  }
  // A game left for more than half a day is over.
  function kept() {
    try {
      const { wall, clock: saved } = JSON.parse(localStorage.getItem(KEPT)), away = Math.max(0, Date.now() - wall);
      if (away < 12 * 3600000) return ChessClock.load(saved, away);
    } catch (_) {}
    try { localStorage.removeItem(KEPT); } catch (_) {}
    return null;
  }

  function readTime() {
    return { monotonic: performance.now(), wall: Date.now() };
  }

  function now() {
    const sample = readTime();
    const delta = sample.monotonic - previous.monotonic;
    elapsed += hidden ? Math.max(delta, sample.wall - previous.wall) : delta;
    previous = sample;
    return elapsed;
  }

  function updateControls() {
    [...periods.children].forEach((fieldset, index) => {
      const last = index === periods.children.length - 1;
      const moves = fieldset.querySelector('[name="moves"]');
      const extra = fieldset.querySelector('[name="extra"]');
      moves.disabled = moves.parentElement.hidden = last;
      extra.disabled = extra.parentElement.hidden = mode.value === "fixed";
    });
    add.disabled = periods.children.length === 4;
    remove.disabled = periods.children.length === 1;
  }

  function addPeriod([white, black, extra, moves]) {
    const fieldset = document.createElement("fieldset");
    const number = periods.children.length + 1;
    fieldset.innerHTML = '<legend></legend><div class="clock-fields"></div>';
    fieldset.querySelector("legend").textContent = uiText("Período {number}", { number });
    const fields = [
      ["white", "Brancas (min)", white / 60, .01, 599],
      ["black", "Pretas (min)", black / 60, .01, 599],
      ["extra", "Adicional por lance (s)", extra, 0, 600],
      ["moves", "Lances para o próximo período", moves || 40, 1, 999]
    ];
    for (const [name, text, value, min, max] of fields) {
      const label = document.createElement("label");
      const caption = document.createElement("span");
      caption.dataset.uiText = text;
      caption.textContent = uiText(text);
      const input = document.createElement("input");
      Object.assign(input, { name, type: "number", min, max, value, required: true, step: ["white", "black"].includes(name) ? "any" : 1 });
      label.append(caption, input);
      fieldset.querySelector(".clock-fields").append(label);
    }
    periods.append(fieldset);
    updateControls();
  }

  function applyPreset(value) {
    if (value === "custom") return;
    const [type, settings] = presets[value];
    mode.value = type;
    periods.replaceChildren();
    settings.forEach(addPeriod);
  }

  function formatTime(ms) {
    const seconds = Math.ceil(ms / 1000);
    if (ms > 0 && ms < 10000) {
      return "0:" + (Math.ceil(ms / 100) / 10).toLocaleString(uiLanguage, {
        minimumIntegerDigits: 2, minimumFractionDigits: 1, maximumFractionDigits: 1
      });
    }
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }

  // Exact, never rounded up as on the face: the tenth only where it says something.
  function spent(ms) {
    const tenths = Math.round(ms / 100), short = tenths < 600;
    if (short) return uiText("{seconds} s", { seconds: (tenths / 10).toLocaleString(uiLanguage, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) });
    const seconds = Math.round(ms / 1000);
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }
  const node = (tag, text, name) => { const made = document.createElement(tag); if (text !== undefined) made.textContent = text; if (name) made.className = name; return made; };

  function openSummary() {
    const current = clock?.log.length ? clock.summary() : null, kept = current ? null : last();
    const data = current || kept && ChessClock.summarize(kept);
    if (!data) return;
    const { body, dialog: view } = appWindows.open({ title: uiText(current ? "Lances e tempos" : "Lances e tempos da última partida"), className: "clock-log" });
    const cards = node("div", undefined, "clock-log-sides"), longest = Math.max(1, ...data.sides.map(side => side.longest));
    data.sides.forEach((side, index) => {
      const card = node("section"), heading = node("h3", uiText(sides[index])), list = node("dl");
      card.dataset.side = index;
      heading.prepend(node("i"));
      card.append(heading, node("strong", String(side.moves), "clock-log-count"), node("span", uiText(side.moves === 1 ? "lance" : "lances"), "clock-log-unit"));
      for (const [name, value] of [["Pensou", spent(side.total)], ["Média", spent(side.average)], ["Mais longo", spent(side.longest)]]) list.append(node("dt", uiText(name)), node("dd", side.known ? value : "–"));
      card.append(list);
      cards.append(card);
    });
    const table = node("table"), head = node("thead"), row = node("tr"), rows = node("tbody");
    table.append(node("caption", uiText("Tempo de cada lance"), "sr-only"));
    for (const name of ["Lance", ...sides]) { const cell = node("th", uiText(name)); cell.scope = "col"; row.append(cell); }
    head.append(row);
    for (const { number, times } of data.moves) {
      const line = node("tr"), name = node("th", String(number));
      name.scope = "row";
      line.append(name);
      times.forEach((time, side) => {
        const cell = node("td", time === null ? "" : spent(time));
        if (time !== null) {
          cell.style.setProperty("--part", Math.round(time / longest * 100) + "%");
          if (data.sides[side].at === number && data.sides[side].known > 1) cell.dataset.longest = "";
        }
        line.append(cell);
      });
      rows.append(line);
    }
    table.append(head, rows);
    const notes = [];
    if (data.flag !== null) notes.push(uiText("O tempo de {side} acabou no lance {number}, depois de {time}.", { side: uiText(sides[data.flag]).toLowerCase(), number: data.sides[data.flag].moves + 1, time: spent(data.last) }));
    if (data.missed) notes.push(uiText("Os primeiros {count} lances foram feitos antes desta versão e não têm tempo anotado.", { count: data.missed }));
    body.append(cards, ...notes.map(text => node("p", text, "clock-log-note")), table);
    const back = node("button", "", "clock-log-back"), title = view.querySelector("h2"), bar = node("header");
    back.type = "button";
    title.before(bar);
    bar.append(back, title);
    windowBack(back, bar);
    back.onclick = () => view.close();
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }

  function write(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function paint() {
    if (!dialog.open || !clock) return;
    const reading = clock.tick(now());
    for (const [index, pad] of pads.entries()) {
      const player = clock.players[index], active = clock.running && clock.side === index;
      pad.dataset.active = String(active);
      pad.setAttribute("aria-disabled", String(!active));
      write(pad.firstElementChild, uiText(player.moves === 1
        ? "{side} · 1 lance · período {period}"
        : "{side} · {count} lances · período {period}", {
        side: uiText(sides[index]), count: player.moves, period: player.period + 1
      }));
      write(pad.querySelector("time"), formatTime(reading.time[index]));
      write(pad.querySelector(".clock-turn"), uiText(clock.flag===index?"Tempo esgotado":active?"Em andamento":clock.running?"Aguardando":clock.started?"Relógio pausado":"Toque após seu lance"));
    }
    play.classList.toggle("clock-started",clock.started);
    const flagged = clock.flag !== null;
    write(status, flagged
      ? uiText("Tempo esgotado · {side}", { side: uiText(sides[clock.flag]) })
      : clock.running ? uiText("Vez de jogar · {side}", { side: uiText(sides[clock.side]) })
      : clock.started ? uiText("Relógio pausado") : "");
    delay.hidden = reading.delay <= 0;
    if (!delay.hidden) write(delay, uiText("Atraso restante: {seconds} s", { seconds: Math.ceil(reading.delay / 1000) }));
    run.disabled = flagged;
    run.setAttribute("aria-label",uiText(clock.running ? "Pausar relógio" : clock.started ? "Retomar relógio" : "Iniciar pelas brancas"));
    write(run,uiText(clock.running?"Pausar":clock.started?"Retomar":"Iniciar"));
    reset.disabled = configure.disabled = clock.running;
    // Between games and in a pause: nothing more to look at, or to touch by accident, while the clocks run.
    summary.hidden = clock.running || !clock.log.length;
    adjust.hidden = adjustPanel.hidden = !clock.started || clock.running || flagged;
    if(adjustPanel.hidden) adjustPanel.open=false;
    if (clock.running && dialog.open && !document.hidden) {
      if (timer === null) timer = setInterval(paint, 50);
    } else {
      clearInterval(timer);
      timer = null;
    }
    if (flagged) { if (flaggedClock !== clock) { flaggedClock = clock; keepLast(); } syncWakeLock(); keep(); }
  }

  function syncWakeLock() {
    screenAwake.set("clock",Boolean(dialog.open&&clock?.running));
  }

  function close() {
    if (!dialog.open) return false;
    clock?.pause(now());
    keep();
    dialog.close();
    clearInterval(timer);
    timer = null;
    syncWakeLock();
    return true;
  }

  function showPlayLayout(active) {
    dialog.classList.toggle("clock-session",active);
    if(active) {
      selector("Actions").prepend(closeButton);
      closeButton.classList.remove("window-back");
      closeButton.removeAttribute("aria-label");
      closeButton.dataset.uiText="Sair";
      write(closeButton,uiText("Sair"));
    } else {
      selector("Header").prepend(closeButton);
      delete closeButton.dataset.uiText;
      windowBack(closeButton);
    }
  }
  closeButton.onclick = close;
  dialog.addEventListener("cancel", event => { event.preventDefault(); close(); });
  dialog.addEventListener("keydown", event => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
  });
  document.addEventListener("visibilitychange", () => {
    now();
    hidden = document.hidden;
    if (hidden && clock) keep();
    paint();
    syncWakeLock();
  });
  window.addEventListener("pagehide", () => { if (clock) keep(); });
  window.addEventListener("pageshow", () => { paint(); syncWakeLock(); });

  preset.onchange = () => applyPreset(preset.value);
  mode.onchange = () => { preset.value = "custom"; updateControls(); };
  periods.oninput = () => { preset.value = "custom"; };
  add.onclick = () => { preset.value = "custom"; addPeriod([1800, 1800, 0, 0]); };
  remove.onclick = () => {
    preset.value = "custom";
    periods.lastElementChild.remove();
    updateControls();
    if (remove.disabled) add.focus();
  };

  setup.onsubmit = event => {
    event.preventDefault();
    const settings = [...periods.children].map(node => {
      const value = name => node.querySelector('[name="' + name + '"]').valueAsNumber;
      const count = node.querySelector('[name="moves"]');
      return {
        time: ["white", "black"].map(name => Math.round(value(name) * 60) * 1000), extra: mode.value === "fixed" ? 0 : value("extra") * 1000,
        moves: count.disabled ? 0 : count.valueAsNumber
      };
    });
    clock = new ChessClock(mode.value, settings);
    setup.hidden = true;
    play.hidden = false;
    showPlayLayout(true);
    paint();
    run.focus();
  };
  run.onclick = () => {
    const time = now();
    if (clock.running) clock.pause(time);
    else {
      adjust.reset();
      write(adjustStatus, "");
      clock.resume(time);
    }
    keep();
    paint();
    syncWakeLock();
  };
  for (const [index, pad] of pads.entries()) {
    pad.onclick = () => { if (clock.press(index, now())) keep(); paint(); };
  }
  // The clock keeps running behind the question; another one may have taken its place.
  const mayRestart = async () => {
    const asked = clock;
    return !asked.started || await appAsk({ title: "Reiniciar o relógio?", text: asked.log.length ? "Os dois tempos voltam ao começo. Os lances e tempos desta partida continuam em Configurar." : "Os dois tempos voltam ao começo.", yes: "Reiniciar" }) && clock === asked;
  };
  reset.onclick = async () => {
    if (!await mayRestart()) return;
    keepLast();
    clock = new ChessClock(clock.mode, clock.periods);
    keep();
    paint();
    run.focus();
  };
  configure.onclick = async () => {
    if (!await mayRestart()) return;
    keepLast();
    clock = null;
    showPrevious();
    keep();
    setup.hidden = false;
    play.hidden = true;
    showPlayLayout(false);
    preset.focus();
  };
  adjust.onsubmit = event => {
    event.preventDefault();
    const deltas = ["white", "black"].map(name => adjust.elements[name].valueAsNumber * 1000);
    const changed = clock.adjust(deltas);
    if (changed) { adjust.reset(); keep(); }
    write(adjustStatus, uiText(changed ? "Ajustes aplicados." : "O ajuste deve deixar tempo no relógio."));
    paint();
    adjustStatus.scrollIntoView({ block: "nearest", behavior: "instant" });
  };

  return {
    open() {
      if (!periods.hasChildNodes()) applyPreset(preset.value);
      [...periods.children].forEach((field, index) =>
        write(field.querySelector("legend"), uiText("Período {number}", { number: index + 1 })));
      if (!clock && (clock = kept())) { setup.hidden = true; play.hidden = false; }
      showPrevious();
      showPlayLayout(Boolean(clock));
      dialog.showModal();
      paint();
      if (clock && !run.disabled) run.focus();
      else if (!clock) preset.focus();
    },
    close
  };
})();

function openPhysicalClock() { physicalClockPanel.open(); }
function closePhysicalClock() { return physicalClockPanel.close(); }
