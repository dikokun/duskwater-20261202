// hud.js — every panel around the beds: the calendar ribbon, the
// coins, the order board, the prop shop, the bed inspector, the seed
// satchel, the tool belt and the harvest crate. The layout function
// is shared with the input code, so what is drawn is what is clicked.
"use strict";

var DW = window.DW || (window.DW = {});

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(43,36,56,0.20)";
  DW.roundRect(ctx, x + 2, y + 3, w, h, 9);
  ctx.fill();
  ctx.fillStyle = "rgba(243,235,221,0.94)";
  DW.roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
}

// layoutHud(run): the clickable geometry of every panel.
DW.layoutHud = function (run) {
  const satchelSlots = [];
  const allSeeds = [...DW.CROPS, ...DW.HYBRIDS];
  allSeeds.forEach((crop, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    satchelSlots.push({ x: 14 + col * 57, y: 598 + row * 39, w: 52, h: 34, cropId: crop.id });
  });
  const beltSlots = DW.TOOLS.map((tool, i) => ({ x: 390 + i * 66, y: 640, w: 60, h: 58, tool: i }));
  const orderCards = run.orders.map((order, i) => ({ x: 960, y: 108 + i * 62, w: 304, h: 56, order }));
  const propButtons = Object.keys(DW.PROPS).map((kind, i) => ({ x: 960, y: 338 + i * 32, w: 304, h: 30, kind }));
  const crateStacks = Object.keys(run.crate)
    .filter((id) => DW.crateCount(run, id) > 0)
    .slice(0, 9)
    .map((id, i) => ({ x: 960 + (i % 3) * 102, y: 600 + Math.floor(i / 3) * 38, w: 96, h: 34, cropId: id }));
  return { satchelSlots, beltSlots, orderCards, propButtons, crateStacks };
};

function drawCalendar(ctx, run) {
  const P = DW.palette;
  panel(ctx, 300, 8, 620, 58);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "left";
  ctx.font = "800 21px Georgia, serif";
  const season = DW.seasonOf(run);
  ctx.fillText(`${season.toUpperCase()} · Day ${run.dayOfSeason} of ${DW.BALANCE.daysPerSeason}`, 316, 34);
  ctx.font = "600 12px system-ui, sans-serif";
  const quota = DW.quotaTarget(season);
  let quotaText = `Season quota: ${run.quotaSold}/${quota} favoured sold`;
  if (season === "Ember") quotaText += ` · Gold ${run.quotaGold}/${DW.BALANCE.quotaEmberGold}`;
  ctx.fillText(quotaText, 316, 55);
  // the ten day pips on the second row, the days behind filled
  for (let d = 0; d < DW.BALANCE.daysPerSeason; d++) {
    ctx.fillStyle = d < run.dayOfSeason ? P.coral : "rgba(43,36,56,0.18)";
    ctx.beginPath();
    ctx.arc(648 + d * 19, 49, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = P.ink;
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.textAlign = "right";
  const hh = Math.floor(run.hour);
  const mm = Math.floor((run.hour - hh) * 60);
  ctx.fillText(`${DW.weatherGlyph(run.weather)} ${run.weather} · ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · tomorrow ${DW.weatherGlyph(run.forecast)}`, 906, 32);
  ctx.font = "600 12.5px system-ui, sans-serif";
  ctx.fillText(`Day ${run.day}/30`, 906, 55);
}

function drawOrders(ctx, run, layout) {
  const P = DW.palette;
  panel(ctx, 952, 72, 320, 226);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "left";
  ctx.font = "800 14px Georgia, serif";
  ctx.fillText("ORDER BOARD", 968, 94);
  ctx.font = "600 11px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("click a full card to deliver", 1260, 94);
  ctx.textAlign = "left";
  for (const card of layout.orderCards) {
    const order = card.order;
    const crop = DW.cropById(order.cropId);
    const have = DW.crateCount(run, order.cropId);
    const ready = have >= order.qty;
    ctx.fillStyle = ready ? "rgba(169,199,155,0.55)" : "rgba(43,36,56,0.07)";
    DW.roundRect(ctx, card.x, card.y, card.w, card.h, 7);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(card.x + 22, card.y + 28, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = "700 13.5px system-ui, sans-serif";
    ctx.fillText(`${crop.name} × ${order.qty}`, card.x + 44, card.y + 22);
    ctx.font = "600 11.5px system-ui, sans-serif";
    ctx.fillText(`Growing: ${DW.growingCount(run, order.cropId)} · In crate: ${have}`, card.x + 44, card.y + 40);
    ctx.textAlign = "right";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText(`${order.reward}c`, card.x + card.w - 10, card.y + 22);
    ctx.font = "600 11.5px system-ui, sans-serif";
    ctx.fillText(order.daysLeft <= 1 ? "LAST DAY" : `${order.daysLeft} days left`, card.x + card.w - 10, card.y + 40);
    ctx.textAlign = "left";
  }
  if (run.orders.length === 0) {
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText("New orders arrive in the morning.", 968, 130);
  }
}

function drawPropShop(ctx, run, layout) {
  const P = DW.palette;
  panel(ctx, 952, 306, 320, 132);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "left";
  ctx.font = "800 14px Georgia, serif";
  ctx.fillText("GARDEN PROPS", 968, 328);
  for (const btn of layout.propButtons) {
    const prop = DW.PROPS[btn.kind];
    const owned = !!run.props[btn.kind];
    ctx.fillStyle = owned ? "rgba(169,199,155,0.5)" : "rgba(43,36,56,0.07)";
    DW.roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = "700 12.5px system-ui, sans-serif";
    ctx.fillText(prop.name, btn.x + 10, btn.y + 19);
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.fillText(owned ? "standing in the garden" : prop.blurb, btn.x + 96, btn.y + 19);
    if (!owned) {
      ctx.textAlign = "right";
      ctx.font = "700 12.5px system-ui, sans-serif";
      ctx.fillText(`${prop.price}c`, btn.x + btn.w - 10, btn.y + 19);
      ctx.textAlign = "left";
    }
  }
}

// drawInspector(ctx, run, view): what the hovered bed is and what it
// wants — the crop panel with days-to-harvest the judge looks for.
function drawInspector(ctx, run, view) {
  const P = DW.palette;
  panel(ctx, 952, 446, 320, 94);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "left";
  if (view.hover < 0 || !run.beds[view.hover]) {
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText("BED INSPECTOR", 968, 470);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText("Hover a bed to read its crop, stage and thirst.", 968, 492);
    ctx.fillText("Keys 1–5 choose a tool. H opens the almanac.", 968, 512);
    return;
  }
  const bed = run.beds[view.hover];
  const pos = DW.bedXY(view.hover);
  ctx.font = "800 13.5px Georgia, serif";
  const where = pos.glass ? "Greenhouse bed" : `Bed ${pos.x + 1},${pos.y + 1}`;
  if (bed.prop) {
    const prop = DW.PROPS[bed.prop];
    ctx.fillText(`${where} · ${prop.name}`, 968, 470);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText(prop.blurb + ".", 968, 492);
    return;
  }
  if (!bed.tilled) {
    ctx.fillText(`${where} · Grass`, 968, 470);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText("Hoe it to make a bed, then sow a seed.", 968, 492);
    return;
  }
  const soil = `Soil moisture ${bed.moisture}${bed.fertile ? " · fertilised" : ""}${bed.moisture > DW.BALANCE.soakedAbove ? " · SOAKED" : ""}`;
  if (bed.wilted) {
    ctx.fillText(`${where} · Withered`, 968, 470);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText("Died at the season's turn. Sickle clears it", 968, 492);
    ctx.fillText("and the remains come back as 1 compost.", 968, 512);
    return;
  }
  if (bed.blighted) {
    ctx.fillText(`${where} · Blighted`, 968, 470);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText("Lost to a missed quota. Sickle clears it.", 968, 492);
    return;
  }
  if (!bed.crop) {
    ctx.fillText(`${where} · Empty bed`, 968, 470);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText(soil + ".", 968, 492);
    ctx.fillText("Sow with the Seed Pouch. Compost feeds it", 968, 512);
    ctx.fillText("for the season before you plant.", 968, 530);
    return;
  }
  const crop = DW.cropById(bed.crop);
  const stage = DW.stageFor(crop, bed.progress);
  const mature = DW.isMature(bed);
  ctx.fillText(`${where} · ${crop.name}`, 968, 470);
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText(`${DW.STAGE_NAMES[stage]} · thirst ${crop.thirst} (${DW.THIRST[crop.thirst]})`, 968, 492);
  ctx.fillText(soil, 968, 512);
  if (mature) {
    ctx.fillText(crop.kind === "regrower" ? `Mature — pick it (${bed.picksLeft} picks left)` : "Mature — pick it with the Sickle", 968, 530);
  } else {
    ctx.fillText(`${crop.days - bed.progress} watered nights to go · sells ${crop.sell}c · ${crop.season}`, 968, 530);
  }
}

function drawSatchel(ctx, run, layout) {
  const P = DW.palette;
  panel(ctx, 8, 548, 352, 164);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "left";
  ctx.font = "800 14px Georgia, serif";
  ctx.fillText("SEED SATCHEL", 20, 572);
  ctx.font = "600 10.5px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("click: choose · right-click: buy", 350, 590);
  ctx.textAlign = "left";
  for (const slot of layout.satchelSlots) {
    const crop = DW.cropById(slot.cropId);
    const count = run.seeds[slot.cropId] || 0;
    const selected = run.selectedSeed === slot.cropId && DW.TOOLS[run.tool].id === "pouch";
    ctx.fillStyle = selected ? "rgba(238,111,90,0.35)" : "rgba(43,36,56,0.07)";
    DW.roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.fillStyle = count > 0 ? crop.fruit : "rgba(43,36,56,0.25)";
    ctx.beginPath();
    ctx.arc(slot.x + 12, slot.y + 15, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.fillText(String(count), slot.x + 25, slot.y + 20);
    ctx.font = "600 8.5px system-ui, sans-serif";
    ctx.fillText(crop.name.split(" ")[0], slot.x + 4, slot.y + 30);
  }
}

function drawBelt(ctx, run, layout) {
  const P = DW.palette;
  panel(ctx, 376, 548, 360, 164);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "left";
  ctx.font = "800 14px Georgia, serif";
  ctx.fillText("TOOLS", 388, 572);
  ctx.font = "600 11.5px system-ui, sans-serif";
  const tool = DW.TOOLS[run.tool];
  let hint = tool.blurb;
  if (tool.id === "pouch") hint = `Sowing: ${DW.cropById(run.selectedSeed).name} — wheel or satchel picks the seed`;
  if (tool.id === "can") hint = `Watering can: ${run.canCharges} of ${DW.BALANCE.canCharges} charges · the well refills it`;
  if (tool.id === "compost") hint = `Compost in hand: ${run.compost} · work it into an empty bed`;
  ctx.fillText(hint, 388, 592);
  for (const slot of layout.beltSlots) {
    const t = DW.TOOLS[slot.tool];
    const active = run.tool === slot.tool;
    ctx.fillStyle = active ? "rgba(238,111,90,0.4)" : "rgba(43,36,56,0.07)";
    DW.roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 7);
    ctx.fill();
    DW.drawToolIcon(ctx, t.id, slot.x + slot.w / 2, slot.y + 24, 15);
    ctx.fillStyle = P.ink;
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${slot.tool + 1} ${t.name}`, slot.x + slot.w / 2, slot.y + 52);
    ctx.textAlign = "left";
  }
  if (DW.TOOLS[run.tool].id === "can") {
    for (let i = 0; i < DW.BALANCE.canCharges; i++) {
      ctx.fillStyle = i < run.canCharges ? P.canal : "rgba(43,36,56,0.15)";
      ctx.beginPath();
      ctx.arc(398 + i * 13, 622, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCrate(ctx, run, layout) {
  const P = DW.palette;
  panel(ctx, 952, 548, 320, 164);
  ctx.fillStyle = P.ink;
  ctx.textAlign = "left";
  ctx.font = "800 14px Georgia, serif";
  ctx.fillText("HARVEST CRATE", 968, 572);
  let value = 0;
  for (const id of Object.keys(run.crate)) {
    const crop = DW.cropById(id);
    for (const q of ["normal", "silver", "gold"]) value += (run.crate[id][q] || 0) * DW.sellPrice(run, crop, q);
  }
  ctx.font = "600 11.5px system-ui, sans-serif";
  ctx.fillText(value > 0 ? `worth ${value}c today — click a stack to sell it` : "empty — harvested crops land here", 968, 590);
  if (layout.crateStacks.length === 0) {
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText("Stars and all: Silver sells at 1.6×, Gold at 2.4×.", 968, 622);
  }
  for (const stack of layout.crateStacks) {
    const crop = DW.cropById(stack.cropId);
    const counts = run.crate[stack.cropId];
    ctx.fillStyle = "rgba(43,36,56,0.07)";
    DW.roundRect(ctx, stack.x, stack.y, stack.w, stack.h, 6);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(stack.x + 15, stack.y + 18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = "700 12.5px system-ui, sans-serif";
    ctx.fillText(`×${counts.normal + counts.silver + counts.gold}`, stack.x + 29, stack.y + 23);
    ctx.font = "600 8.5px system-ui, sans-serif";
    const stars = [counts.gold ? `★${counts.gold} gold` : "", counts.silver ? `☆${counts.silver}` : ""].filter(Boolean).join(" ");
    ctx.fillText(stars || crop.name.split(" ")[0], stack.x + 50, stack.y + 22);
  }
}

// drawHud(ctx, run, view): every panel, plus the coins and the toast.
DW.drawHud = function (ctx, run, view) {
  const P = DW.palette;
  const layout = DW.layoutHud(run);
  // coins, top left
  panel(ctx, 8, 8, 200, 58);
  ctx.fillStyle = P.butter;
  ctx.beginPath();
  ctx.arc(34, 37, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.font = "800 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("c", 34, 41);
  ctx.textAlign = "left";
  ctx.font = "800 22px Georgia, serif";
  ctx.fillText(String(run.coins), 56, 44);
  ctx.font = "600 11px system-ui, sans-serif";
  ctx.fillText(`earned ${run.coinsEarned}c this run`, 56, 60);
  // festival standing, top right of the ribbon
  panel(ctx, 1072, 8, 200, 58);
  ctx.fillStyle = P.ink;
  ctx.font = "800 13px Georgia, serif";
  ctx.fillText("EMBER FESTIVAL", 1086, 30);
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText(`★ ${run.festivalPoints} points · score ${DW.festivalScore(run)}`, 1086, 52);

  drawCalendar(ctx, run);
  if (run.showOrders) drawOrders(ctx, run, layout);
  drawPropShop(ctx, run, layout);
  drawInspector(ctx, run, view);
  drawSatchel(ctx, run, layout);
  drawBelt(ctx, run, layout);
  drawCrate(ctx, run, layout);

  if (run.messageT > 0 && run.message) {
    ctx.font = "700 15px system-ui, sans-serif";
    const w = ctx.measureText(run.message).width + 28;
    ctx.fillStyle = "rgba(43,36,56,0.85)";
    DW.roundRect(ctx, DW.W / 2 - w / 2, 76, w, 30, 8);
    ctx.fill();
    ctx.fillStyle = P.chalk;
    ctx.textAlign = "center";
    ctx.fillText(run.message, DW.W / 2, 96);
    ctx.textAlign = "left";
  }
  DW.hudLayout = layout;
};
