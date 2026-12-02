// overlays.js — the modal screens: the title, the Morning Summary
// card that proves the day ended cleanly, the cross-breeding bench,
// the almanac, and the Ember Festival reckoning.
"use strict";

var DW = window.DW || (window.DW = {});

function dim(ctx) {
  ctx.fillStyle = "rgba(43,36,56,0.45)";
  ctx.fillRect(0, 0, DW.W, DW.H);
}

function card(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(43,36,56,0.3)";
  DW.roundRect(ctx, x + 3, y + 5, w, h, 12);
  ctx.fill();
  ctx.fillStyle = DW.palette.chalk;
  DW.roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
}

function drawTitle(ctx, run) {
  dim(ctx);
  const P = DW.palette;
  ctx.textAlign = "center";
  ctx.fillStyle = P.chalk;
  ctx.font = "800 64px Georgia, serif";
  ctx.fillText("DUSKWATER", DW.W / 2, 240);
  ctx.font = "600 19px system-ui, sans-serif";
  ctx.fillText("A thirty-day twilight market garden.", DW.W / 2, 282);
  ctx.fillText("Water by day, grow by night, and reach the Ember Festival", DW.W / 2, 312);
  ctx.fillText("with a cart worth selling.", DW.W / 2, 338);
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.fillStyle = P.butter;
  ctx.fillText("Click to begin · Spring, Day 1", DW.W / 2, 400);
  ctx.font = "600 14.5px system-ui, sans-serif";
  ctx.fillStyle = P.chalk;
  ctx.fillText("Hoe a bed, sow a seed, water it — but never soak it. Sleep to grow.", DW.W / 2, 452);
  ctx.fillText("H is the almanac: every crop, its days, its thirst, its season.", DW.W / 2, 478);
  ctx.textAlign = "left";
}

function drawMorning(ctx, run) {
  dim(ctx);
  const P = DW.palette;
  const x = DW.W / 2 - 300;
  const y = 150;
  const w = 600;
  const h = 130 + run.lastNight.length * 24 + 60;
  card(ctx, x, y, w, h);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "center";
  ctx.font = "800 24px Georgia, serif";
  ctx.fillText(`Morning of Day ${run.day} · ${DW.seasonOf(run)}`, DW.W / 2, y + 42);
  ctx.font = "600 14.5px system-ui, sans-serif";
  ctx.fillText(`Today: ${DW.weatherGlyph(run.weather)} ${run.weather} · the can is full · quota ${run.quotaSold}/${DW.quotaTarget(DW.seasonOf(run))}`, DW.W / 2, y + 68);
  ctx.textAlign = "left";
  ctx.font = "600 15.5px system-ui, sans-serif";
  if (run.lastNight.length === 0) {
    ctx.fillText("A quiet night. Nothing stirred, nothing grew.", x + 36, y + 106);
  }
  run.lastNight.forEach((line, i) => {
    ctx.fillText("· " + line, x + 36, y + 106 + i * 24);
  });
  ctx.fillStyle = P.coral;
  DW.roundRect(ctx, DW.W / 2 - 90, y + h - 52, 180, 36, 8);
  ctx.fill();
  ctx.fillStyle = P.chalk;
  ctx.textAlign = "center";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText("Begin the day", DW.W / 2, y + h - 29);
  ctx.textAlign = "left";
}

function drawBench(ctx, run) {
  dim(ctx);
  const P = DW.palette;
  const x = DW.W / 2 - 380;
  const y = 130;
  const w = 600;
  const h = 460;
  card(ctx, x, y, w, h);
  ctx.fillStyle = P.plum;
  DW.roundRect(ctx, x, y, w, 54, 12);
  ctx.fill();
  ctx.fillStyle = P.chalk;
  ctx.textAlign = "center";
  ctx.font = "800 21px Georgia, serif";
  ctx.fillText("THE CROSS-BREEDING BENCH", x + w / 2, y + 35);
  ctx.fillStyle = P.ink;
  ctx.font = "600 13.5px system-ui, sans-serif";
  ctx.fillText(`Compost: ${run.compost} · click a parent to change its seed · failures return compost`, x + w / 2, y + 78);
  const a = DW.cropById(run.benchA || "dewbean");
  const b = DW.cropById(run.benchB || "emberpepper");
  for (const [crop, sx, label] of [[a, x + 40, "PARENT A"], [b, x + 390, "PARENT B"]]) {
    ctx.fillStyle = "rgba(43,36,56,0.08)";
    DW.roundRect(ctx, sx, y + 92, 150, 64, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(sx + 26, y + 124, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.textAlign = "left";
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.fillText(crop.name, sx + 48, y + 118);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText(`${label} · ${run.seeds[crop.id] || 0} seeds`, sx + 48, y + 140);
  }
  ctx.fillStyle = P.coral;
  DW.roundRect(ctx, x + w / 2 - 70, y + 96, 140, 56, 9);
  ctx.fill();
  ctx.fillStyle = P.chalk;
  ctx.textAlign = "center";
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.fillText("CROSS", x + w / 2, y + 131);
  if (run.benchResult) {
    ctx.fillStyle = P.ink;
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillText(run.benchResult, x + w / 2, y + 196);
  }
  // the almanac of crosses
  ctx.textAlign = "left";
  ctx.fillStyle = P.ink;
  ctx.font = "800 14px Georgia, serif";
  ctx.fillText("KNOWN CROSSES", x + 40, y + 244);
  ctx.font = "600 13.5px system-ui, sans-serif";
  DW.HYBRIDS.forEach((hybrid, i) => {
    const yy = y + 272 + i * 26;
    const pa = DW.cropById(hybrid.parents[0]);
    const pb = DW.cropById(hybrid.parents[1]);
    const found = run.discovered.includes(hybrid.id);
    ctx.fillText(`${pa.name} + ${pb.name}  →  ${found ? hybrid.name : "an undiscovered hybrid"}`, x + 40, yy);
    if (found) ctx.fillText(`${hybrid.sell}c · ${hybrid.kind} · ${hybrid.season}`, x + 370, yy);
  });
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText("Hybrids are planted like any seed, from the satchel. A true pair gives the", x + 40, y + 356);
  ctx.fillText("hybrid seed most times; the rest, and some wrong pairs, come back as compost.", x + 40, y + 378);
  ctx.fillStyle = P.ink;
  ctx.font = "700 13.5px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("B or Esc closes the bench", x + w / 2, y + h - 22);
  ctx.textAlign = "left";
}

// benchClick(run, x, y): the bench panel's own clicks.
DW.benchClick = function (run, px, py) {
  const x0 = DW.W / 2 - 380;
  const y0 = 130;
  const inR = (rx, ry, rw, rh) => px >= rx && px < rx + rw && py >= ry && py < ry + rh;
  const cycle = (current) => {
    const owned = [...DW.CROPS, ...DW.HYBRIDS].filter((c) => (run.seeds[c.id] || 0) > 0);
    if (owned.length === 0) return current;
    const ids = owned.map((c) => c.id);
    const i = ids.indexOf(current);
    return ids[(i + 1) % ids.length];
  };
  if (inR(x0 + 40, y0 + 92, 150, 64)) {
    run.benchA = cycle(run.benchA || "dewbean");
    DW.sfx("pop");
  } else if (inR(x0 + 390, y0 + 92, 150, 64)) {
    run.benchB = cycle(run.benchB || "emberpepper");
    DW.sfx("pop");
  } else if (inR(x0 + 230, y0 + 96, 140, 56)) {
    const result = DW.attemptCross(run, run.benchA || "dewbean", run.benchB || "emberpepper");
    if (result.kind === "hybrid") {
      run.benchResult = `A new seed: ${DW.cropById(result.id).name}! It is in the satchel.`;
      DW.sfx("gold");
    } else if (result.kind === "compost") {
      run.benchResult = `No hybrid — the cross returned ${result.count} compost.`;
      DW.sfx("pop");
    } else {
      run.benchResult = "The cross came to nothing. Two seeds, spent.";
      DW.sfx("error");
    }
  } else if (!inR(x0, y0, 600, 460)) {
    run.benchOpen = false;
  }
};

function drawAlmanac(ctx, run) {
  dim(ctx);
  const P = DW.palette;
  const x = DW.W / 2 - 360;
  const y = 90;
  const w = 720;
  const h = 540;
  card(ctx, x, y, w, h);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "center";
  ctx.font = "800 22px Georgia, serif";
  ctx.fillText("THE GARDENER'S ALMANAC", DW.W / 2, y + 38);
  ctx.textAlign = "left";
  ctx.font = "700 12.5px system-ui, sans-serif";
  ctx.fillText("CROP            DAYS  THIRST  FAVOURED   SEED  SELL  KIND", x + 36, y + 72);
  ctx.font = "600 13px system-ui, sans-serif";
  [...DW.CROPS, ...DW.HYBRIDS].forEach((crop, i) => {
    const yy = y + 96 + i * 21;
    const row = `${crop.name.padEnd(16)}${String(crop.days).padEnd(6)}${crop.thirst.padEnd(9)}${crop.season.padEnd(11)}${(crop.seed ? crop.seed + "c" : "—").padEnd(6)}${crop.sell + "c"}  ${crop.kind}${crop.everbearing ? " · everbearing" : ""}${crop.regrowNights ? ` · regrows ${crop.regrowNights}` : ""}`;
    ctx.fillText(row, x + 36, yy);
  });
  const base = y + 96 + 11 * 21 + 18;
  ctx.font = "600 13.5px system-ui, sans-serif";
  const lines = [
    "Growth counts watered nights: a crop advances when its bed ends the night at or above",
    "its thirst — and a bed over 100 moisture is Soaked. Two soaked nights can rot a crop.",
    "Rain waters every bed; a heatwave drains them. Compost worked into an empty bed lasts",
    "the season and lifts Silver and Gold. Favoured crops sell +40% in their season; at the",
    "season's turn, crops the new season does not favour wither — everbearing crops and the",
    "greenhouse row never do. Fill the season quota for a Seed Grant and festival points.",
    "Tools: 1 Can · 2 Hoe · 3 Pouch · 4 Sickle · 5 Compost · E sleep · B bench · Tab orders · M mute",
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + 36, base + i * 20));
  ctx.textAlign = "center";
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.fillText("Any key closes the almanac", DW.W / 2, y + h - 18);
  ctx.textAlign = "left";
}

function drawFestival(ctx, run) {
  dim(ctx);
  const P = DW.palette;
  const x = DW.W / 2 - 280;
  const y = 170;
  const w = 560;
  const h = 360;
  card(ctx, x, y, w, h);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "center";
  ctx.font = "800 27px Georgia, serif";
  ctx.fillText("THE EMBER FESTIVAL", DW.W / 2, y + 52);
  ctx.font = "600 15px system-ui, sans-serif";
  const score = DW.festivalScore(run);
  const rows = [
    `Coins earned across the run: ${run.coinsEarned}c`,
    `Orders delivered: ${run.ordersDone} × 100 = ${run.ordersDone * 100}`,
    `Festival points: ${run.festivalPoints} × 150 = ${run.festivalPoints * 150}`,
    `Final score: ${score}`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, DW.W / 2, y + 104 + i * 30));
  ctx.font = "800 21px Georgia, serif";
  ctx.fillStyle = P.coral;
  ctx.fillText(run.plaque ? `The garden takes the ${run.plaque} plaque` : "No plaque this year — the garden fed itself", DW.W / 2, y + 248);
  ctx.fillStyle = P.coral;
  DW.roundRect(ctx, DW.W / 2 - 90, y + h - 74, 180, 38, 8);
  ctx.fill();
  ctx.fillStyle = P.chalk;
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText("Garden again", DW.W / 2, y + h - 50);
  ctx.textAlign = "left";
}

// resetRun(run, seed): start over in place, so every reference the
// input code holds stays valid.
DW.resetRun = function (run, seed) {
  const fresh = DW.createRun(seed);
  DW.fillBoard(fresh);
  for (const key of Object.keys(run)) delete run[key];
  Object.assign(run, fresh);
  run.titleOpen = false;
};

// drawOverlays(ctx, run, view): modals over the scene, topmost last.
DW.drawOverlays = function (ctx, run, view) {
  if (run.morningOpen) drawMorning(ctx, run);
  if (run.benchOpen) drawBench(ctx, run);
  if (run.helpOpen) drawAlmanac(ctx, run);
  if (run.over) drawFestival(ctx, run);
  else if (run.titleOpen) drawTitle(ctx, run);
  if (run.paused && !run.over) {
    ctx.fillStyle = "rgba(43,36,56,0.5)";
    ctx.fillRect(0, 0, DW.W, DW.H);
    ctx.fillStyle = DW.palette.chalk;
    ctx.font = "800 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", DW.W / 2, DW.H / 2);
    ctx.textAlign = "left";
  }
};
