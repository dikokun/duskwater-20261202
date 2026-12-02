// scene.js — the garden itself: sky by the hour, grass and paths,
// the house, well and bench along the west edge, every bed with its
// soil coloured by its moisture, the props, and the greenhouse. The
// beds are drawn to be the hero of the frame.
"use strict";

var DW = window.DW || (window.DW = {});

DW.W = 1280;
DW.H = 720;

// Building rectangles on the west path; controls.js clicks these.
DW.BUILDINGS = {
  house: { x: 14, y: 118, w: 122, h: 108, label: "HOUSE · sleep" },
  well: { x: 14, y: 244, w: 122, h: 84, label: "WELL · refill" },
  bench: { x: 14, y: 346, w: 122, h: 96, label: "BENCH · cross seeds" },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
DW.roundRect = roundRect;

// skyFor(run): the light of the hour — a warm day sliding into the
// violet dusk the garden is named for.
function skyFor(run) {
  const P = DW.palette;
  const f = (run.hour - 6) / 16; // 0 at dawn, 1 at 22:00
  const top = DW.mix("#BFD9C8", "#4A3A63", Math.max(0, f - 0.35) * 1.4);
  const low = DW.mix("#E9E4C8", "#6E5A7E", Math.max(0, f - 0.3) * 1.3);
  return [top, low];
}

function drawBuilding(ctx, rect, kind, label) {
  const P = DW.palette;
  ctx.fillStyle = "rgba(43,36,56,0.18)";
  roundRect(ctx, rect.x + 3, rect.y + 5, rect.w, rect.h, 8);
  ctx.fill();
  if (kind === "house") {
    ctx.fillStyle = "#8A6A4E";
    roundRect(ctx, rect.x, rect.y + 22, rect.w, rect.h - 22, 6);
    ctx.fill();
    ctx.fillStyle = P.coral;
    ctx.beginPath();
    ctx.moveTo(rect.x - 4, rect.y + 26);
    ctx.lineTo(rect.x + rect.w / 2, rect.y - 6);
    ctx.lineTo(rect.x + rect.w + 4, rect.y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.ink;
    roundRect(ctx, rect.x + rect.w / 2 - 13, rect.y + rect.h - 44, 26, 44, 4);
    ctx.fill();
    ctx.fillStyle = P.butter;
    ctx.fillRect(rect.x + 12, rect.y + 38, 18, 14);
    ctx.fillRect(rect.x + rect.w - 30, rect.y + 38, 18, 14);
  } else if (kind === "well") {
    ctx.fillStyle = "#8D8578";
    ctx.beginPath();
    ctx.ellipse(rect.x + rect.w / 2, rect.y + rect.h - 22, 42, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.canal;
    ctx.beginPath();
    ctx.ellipse(rect.x + rect.w / 2, rect.y + rect.h - 26, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rect.x + 22, rect.y + rect.h - 30);
    ctx.lineTo(rect.x + 22, rect.y + 14);
    ctx.lineTo(rect.x + rect.w - 22, rect.y + 14);
    ctx.lineTo(rect.x + rect.w - 22, rect.y + rect.h - 30);
    ctx.stroke();
    ctx.fillStyle = P.coral;
    ctx.fillRect(rect.x + rect.w / 2 - 9, rect.y + 16, 18, 14);
  } else {
    // the cross-breeding bench: a plum-clothed table with seed bowls
    ctx.fillStyle = P.woodDark;
    roundRect(ctx, rect.x, rect.y + 30, rect.w, rect.h - 30, 6);
    ctx.fill();
    ctx.fillStyle = P.plum;
    roundRect(ctx, rect.x - 3, rect.y + 18, rect.w + 6, 22, 6);
    ctx.fill();
    for (const dx of [0.28, 0.55, 0.78]) {
      ctx.fillStyle = P.chalk;
      ctx.beginPath();
      ctx.ellipse(rect.x + rect.w * dx, rect.y + 30, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.butter;
      ctx.beginPath();
      ctx.arc(rect.x + rect.w * dx, rect.y + 28, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = DW.palette.ink;
  ctx.font = "600 10.5px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h + 14);
}

function drawProp(ctx, kind, rect) {
  const P = DW.palette;
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  if (kind === "scarecrow") {
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 26);
    ctx.lineTo(cx, cy - 20);
    ctx.moveTo(cx - 20, cy - 8);
    ctx.lineTo(cx + 20, cy - 12);
    ctx.stroke();
    ctx.fillStyle = P.moss;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.butter;
    ctx.beginPath();
    ctx.arc(cx, cy - 20, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 15, cy - 22, 30, 4);
  } else if (kind === "beehive") {
    ctx.fillStyle = P.butter;
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, cx - 16 + i * 2, cy - 14 + i * 11, 32 - i * 4, 10, 5);
      ctx.fill();
    }
    ctx.fillStyle = P.ink;
    ctx.beginPath();
    ctx.arc(cx, cy + 12, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.beginPath();
    ctx.arc(cx + 14, cy - 18, 2.4, 0, Math.PI * 2);
    ctx.arc(cx - 18, cy - 8, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "sprinkler") {
    ctx.strokeStyle = P.canal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 22);
    ctx.lineTo(cx, cy - 6);
    ctx.stroke();
    ctx.fillStyle = DW.shade(P.canal, 0.8);
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(111,163,183,0.65)";
    ctx.lineWidth = 1.6;
    for (const a of [-0.9, -0.3, 0.3, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12);
      ctx.quadraticCurveTo(cx + Math.sin(a) * 18, cy - 24, cx + Math.sin(a) * 26, cy - 2);
      ctx.stroke();
    }
  }
}

// drawBed(ctx, run, index, t): soil or grass, the crop, the moisture
// bar, and the marks of soaking and fertility.
function drawBed(ctx, run, index, t) {
  const P = DW.palette;
  const bed = run.beds[index];
  const r = DW.bedRect(index);
  if (bed.prop) {
    ctx.fillStyle = P.grassB;
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    drawProp(ctx, bed.prop, r);
    return;
  }
  if (!bed.tilled) {
    ctx.fillStyle = ((index % DW.GRID.cols) + Math.floor(index / DW.GRID.cols)) % 2 === 0 ? P.grassA : P.grassB;
    if (index >= DW.GRID.cols * DW.GRID.rows) ctx.fillStyle = P.grassB;
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(43,36,56,0.16)";
    ctx.fillRect(r.x + 10, r.y + 12, 3, 7);
    ctx.fillRect(r.x + r.w - 16, r.y + r.h - 18, 3, 7);
    ctx.fillRect(r.x + r.w / 2 - 2, r.y + r.h / 2, 3, 6);
    return;
  }
  // tilled soil: colour slides from dry tan to wet ink-brown
  const wet = Math.min(1, bed.moisture / 100);
  ctx.fillStyle = DW.mix(P.soilDry, P.soilWet, wet);
  roundRect(ctx, r.x, r.y, r.w, r.h, 7);
  ctx.fill();
  ctx.strokeStyle = "rgba(43,36,56,0.35)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6);
  ctx.stroke();
  // furrows
  ctx.strokeStyle = "rgba(43,36,56,0.22)";
  ctx.lineWidth = 2;
  for (const fy of [0.32, 0.55, 0.78]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 7, r.y + r.h * fy);
    ctx.lineTo(r.x + r.w - 7, r.y + r.h * fy);
    ctx.stroke();
  }
  if (bed.fertile) {
    ctx.fillStyle = "rgba(242,193,78,0.5)";
    for (const [fx, fy] of [[0.2, 0.2], [0.75, 0.3], [0.45, 0.65], [0.85, 0.8], [0.15, 0.85]]) {
      ctx.fillRect(r.x + r.w * fx, r.y + r.h * fy, 3, 3);
    }
  }
  DW.drawCrop(ctx, bed, r, t);
  if (bed.moisture > DW.BALANCE.soakedAbove) {
    // the soaked ring: canal droplets standing on the soil
    ctx.fillStyle = "rgba(111,163,183,0.75)";
    for (const [fx, fy] of [[0.16, 0.14], [0.84, 0.2], [0.7, 0.86], [0.24, 0.8]]) {
      ctx.beginPath();
      ctx.arc(r.x + r.w * fx, r.y + r.h * fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // moisture bar along the bed's foot
  ctx.fillStyle = "rgba(43,36,56,0.55)";
  ctx.fillRect(r.x + 5, r.y + r.h - 7, r.w - 10, 3.4);
  ctx.fillStyle = bed.moisture > DW.BALANCE.soakedAbove ? P.plum : P.canal;
  ctx.fillRect(r.x + 5, r.y + r.h - 7, (r.w - 10) * Math.min(1, bed.moisture / DW.BALANCE.moistureMax), 3.4);
}

// drawScene(ctx, run, view): the whole garden for one frame. view
// carries the hovered tile and the animation clock.
DW.drawScene = function (ctx, run, view) {
  const P = DW.palette;
  const [top, low] = skyFor(run);
  const grad = ctx.createLinearGradient(0, 0, 0, DW.H);
  grad.addColorStop(0, top);
  grad.addColorStop(1, low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, DW.W, DW.H);

  // the west path the buildings stand on
  ctx.fillStyle = P.pathTan;
  ctx.fillRect(0, 100, 146, 460);
  ctx.fillStyle = "rgba(43,36,56,0.08)";
  for (let y = 108; y < 556; y += 26) ctx.fillRect(0, y, 146, 2);

  drawBuilding(ctx, DW.BUILDINGS.house, "house", DW.BUILDINGS.house.label);
  drawBuilding(ctx, DW.BUILDINGS.well, "well", DW.BUILDINGS.well.label);
  drawBuilding(ctx, DW.BUILDINGS.bench, "bench", DW.BUILDINGS.bench.label);

  // hedge line behind the field
  ctx.fillStyle = DW.shade(P.moss, 0.85);
  roundRect(ctx, DW.FIELD.x - 8, DW.FIELD.y - 16, (DW.FIELD.tile + DW.FIELD.gap) * DW.GRID.cols + 4, 12, 6);
  ctx.fill();

  const total = DW.GRID.cols * DW.GRID.rows + DW.GLASS_BEDS;
  for (let i = 0; i < total; i++) drawBed(ctx, run, i, view.t);

  // the greenhouse glass over its three beds
  const g = DW.GLASS;
  const gh = (g.tile + g.gap) * DW.GLASS_BEDS - g.gap;
  ctx.fillStyle = "rgba(207,228,228,0.20)";
  roundRect(ctx, g.x - 7, g.y - 26, g.tile + 14, gh + 34, 9);
  ctx.fill();
  ctx.strokeStyle = "rgba(243,235,221,0.8)";
  ctx.lineWidth = 2;
  roundRect(ctx, g.x - 7, g.y - 26, g.tile + 14, gh + 34, 9);
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.font = "700 10.5px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(run.greenhouseUnlocked ? "GREENHOUSE" : "GREENHOUSE · SUMMER", g.x + g.tile / 2, g.y - 32);

  DW.drawFarmer(ctx, run);

  // rain, when the day has it
  if (run.weather === "Rain" || run.weather === "Storm") {
    ctx.strokeStyle = "rgba(111,163,183,0.5)";
    ctx.lineWidth = 1.4;
    const off = (view.t * 260) % 46;
    for (let x = 20; x < DW.W; x += 46) {
      for (let y = -20; y < DW.H; y += 46) {
        ctx.beginPath();
        ctx.moveTo(x + ((y / 46) % 3) * 9, y + off - 20);
        ctx.lineTo(x + ((y / 46) % 3) * 9 - 4, y + off - 8);
        ctx.stroke();
      }
    }
  }

  // the hovered tile's chalk outline
  if (view.hover >= 0) {
    const r = DW.bedRect(view.hover);
    ctx.strokeStyle = P.chalk;
    ctx.lineWidth = 2;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 8);
    ctx.stroke();
    if (run.placingProp) {
      ctx.fillStyle = "rgba(243,235,221,0.85)";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`click to stand the ${DW.PROPS[run.placingProp].name}`, DW.W / 2, 96);
    }
  }
};
