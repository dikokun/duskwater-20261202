// controls.js — input mapping and every action a tool can take.
// Mouse aims, the left button works, the wheel switches; the
// keyboard mirrors it all: 1–5 tools, arrows move the aim, Space
// works the aimed bed, E sleeps, B the bench, H the almanac.
"use strict";

var DW = window.DW || (window.DW = {});

DW.TOOLS = [
  { id: "can", name: "Can", blurb: "Watering can: +28 moisture a pour, mind the Soaked line" },
  { id: "hoe", name: "Hoe", blurb: "Hoe: turns grass into a bed" },
  { id: "pouch", name: "Pouch", blurb: "Seed pouch: sow the chosen seed on an empty bed" },
  { id: "sickle", name: "Sickle", blurb: "Sickle: picks a mature crop, clears the dead" },
  { id: "compost", name: "Compost", blurb: "Compost: work it into an empty bed for the season" },
];

// say(run, message): a one-line toast over the field.
DW.say = function (run, message) {
  run.message = message;
  run.messageT = 2.6;
};

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

// useTool(run, view, index): the held tool meets a bed.
function useTool(run, view, index) {
  const bed = run.beds[index];
  if (!bed) return;
  if (run.placingProp) {
    if (DW.placeProp(run, run.placingProp, index)) {
      DW.say(run, `${DW.PROPS[bed.prop].name} standing`);
      DW.sfx("plant");
    } else {
      DW.say(run, "It needs an empty field bed");
      DW.sfx("error");
    }
    return;
  }
  const tool = DW.TOOLS[run.tool].id;
  if (tool === "can") {
    if (DW.waterTile(run, bed)) {
      view.pourT = 0.4;
      DW.sfx("water");
      if (bed.moisture > DW.BALANCE.soakedAbove) DW.say(run, "Careful — that bed is Soaked");
    } else if (run.canCharges <= 0) {
      DW.say(run, "The can is empty — the well refills it");
      DW.sfx("error");
    }
  } else if (tool === "hoe") {
    if (!bed.tilled && !bed.prop) {
      bed.tilled = true;
      DW.sfx("till");
    }
  } else if (tool === "pouch") {
    if (DW.plantBed(run, bed, run.selectedSeed)) {
      DW.sfx("plant");
    } else if (!run.seeds[run.selectedSeed]) {
      DW.say(run, `No ${DW.cropById(run.selectedSeed).name} seeds — right-click the satchel to buy`);
      DW.sfx("error");
    }
  } else if (tool === "sickle") {
    if (DW.isMature(bed)) {
      const crop = DW.cropById(bed.crop);
      const quality = DW.harvestBed(run, bed);
      if (quality === "gold") {
        DW.say(run, `GOLD ${crop.name}!`);
        DW.sfx("gold");
      } else {
        DW.say(run, `${crop.name} picked${quality === "silver" ? " — Silver" : ""}`);
        DW.sfx("harvest");
      }
    } else if (bed.wilted) {
      bed.wilted = false;
      bed.crop = null;
      bed.progress = 0;
      run.compost++;
      DW.say(run, "Cleared — the remains are 1 compost");
      DW.sfx("till");
    } else if (bed.blighted) {
      bed.blighted = false;
      bed.crop = null;
      bed.progress = 0;
      DW.sfx("till");
    } else if (bed.crop) {
      bed.crop = null;
      bed.progress = 0;
      bed.picksLeft = 0;
      DW.say(run, "Cleared the bed");
      DW.sfx("till");
    }
  } else if (tool === "compost") {
    if (bed.tilled && !bed.crop && !bed.fertile && !bed.wilted && !bed.blighted) {
      if (run.compost > 0) {
        run.compost--;
        bed.fertile = true;
        DW.say(run, "Fertilised for the season — better stars");
        DW.sfx("plant");
      } else {
        DW.say(run, "No compost — failed crosses and cleared wilt make it");
        DW.sfx("error");
      }
    }
  }
}

// the farmer calls this when he reaches a queued bed
DW.useTool = useTool;

// sellStack(run, cropId): sell everything the crate holds of a crop.
function sellStack(run, cropId) {
  const crop = DW.cropById(cropId);
  const stack = run.crate[cropId];
  if (!stack) return;
  let total = 0;
  for (const q of ["normal", "silver", "gold"]) {
    const n = stack[q] || 0;
    if (n > 0) {
      total += n * DW.sellPrice(run, crop, q);
      DW.noteSale(run, crop, q, n);
    }
    stack[q] = 0;
  }
  if (total > 0) {
    run.coins += total;
    run.coinsEarned += total;
    DW.say(run, `Sold the ${crop.name} for ${total}c`);
    DW.sfx("coin");
  }
}

// clickAt(run, view, x, y, button): one pointer press, routed:
// panels first, then buildings, then beds.
function clickAt(run, view, x, y, button) {
  const layout = DW.hudLayout || DW.layoutHud(run);
  for (const slot of layout.satchelSlots) {
    if (inRect(x, y, slot)) {
      const crop = DW.cropById(slot.cropId);
      if (button === 2) {
        if (crop.seed > 0) {
          if (run.coins >= crop.seed) {
            run.coins -= crop.seed;
            run.seeds[slot.cropId] = (run.seeds[slot.cropId] || 0) + 1;
            DW.sfx("coin");
          } else {
            DW.say(run, `A ${crop.name} seed costs ${crop.seed}c`);
            DW.sfx("error");
          }
        }
      } else {
        run.selectedSeed = slot.cropId;
        run.tool = 2; // the pouch
        DW.sfx("pop");
      }
      return;
    }
  }
  for (const slot of layout.beltSlots) {
    if (inRect(x, y, slot)) {
      run.tool = slot.tool;
      DW.sfx("pop");
      return;
    }
  }
  for (const card of layout.orderCards) {
    if (inRect(x, y, card)) {
      if (DW.deliverOrder(run, card.order)) {
        DW.say(run, `Order delivered — ${card.order.reward}c and a festival point`);
        DW.sfx("coin");
      } else {
        DW.say(run, `The crate needs ${card.order.qty} ${DW.cropById(card.order.cropId).name}`);
        DW.sfx("error");
      }
      return;
    }
  }
  for (const btn of layout.propButtons) {
    if (inRect(x, y, btn)) {
      if (run.props[btn.kind]) {
        DW.say(run, `The ${DW.PROPS[btn.kind].name} is already standing`);
      } else if (DW.buyProp(run, btn.kind)) {
        DW.say(run, `Click an empty bed to stand the ${DW.PROPS[btn.kind].name}`);
        DW.sfx("coin");
      } else {
        DW.say(run, `The ${DW.PROPS[btn.kind].name} costs ${DW.PROPS[btn.kind].price}c`);
        DW.sfx("error");
      }
      return;
    }
  }
  for (const stack of layout.crateStacks) {
    if (inRect(x, y, stack)) {
      sellStack(run, stack.cropId);
      return;
    }
  }
  for (const [kind, rect] of Object.entries(DW.BUILDINGS)) {
    if (inRect(x, y, rect)) {
      if (kind === "house") {
        DW.requestSleep(run);
        DW.sfx("night");
      } else if (kind === "well") {
        DW.refillCan(run);
        DW.say(run, "Can refilled");
        DW.sfx("water");
      } else if (kind === "bench") {
        run.benchOpen = true;
        DW.sfx("pop");
      }
      return;
    }
  }
  const index = DW.tileAtPoint(x, y);
  if (index >= 0 && button === 0) DW.requestWork(run, index);
}

// cycleSeed(run, dir): the wheel walks the satchel while the pouch
// is held, and walks the tools otherwise.
function cycleSeed(run, dir) {
  const all = [...DW.CROPS, ...DW.HYBRIDS].map((c) => c.id);
  const i = all.indexOf(run.selectedSeed);
  run.selectedSeed = all[(i + dir + all.length) % all.length];
}

// bindInput(canvas, run, view): every listener, once.
DW.bindInput = function (canvas, run, view) {
  const pos = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * DW.W,
      y: ((ev.clientY - rect.top) / rect.height) * DW.H,
    };
  };
  canvas.addEventListener("mousemove", (ev) => {
    const p = pos(ev);
    view.mouse = p;
    view.hover = DW.tileAtPoint(p.x, p.y);
  });
  canvas.addEventListener("mousedown", (ev) => {
    DW.initAudio();
    const p = pos(ev);
    view.mouse = p;
    if (run.titleOpen) {
      run.titleOpen = false;
      return;
    }
    if (run.morningOpen) {
      run.morningOpen = false;
      return;
    }
    if (run.benchOpen) {
      DW.benchClick(run, p.x, p.y);
      return;
    }
    if (run.helpOpen) {
      run.helpOpen = false;
      return;
    }
    if (run.over) return;
    clickAt(run, view, p.x, p.y, ev.button);
  });
  canvas.addEventListener("contextmenu", (ev) => ev.preventDefault());
  canvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const dir = ev.deltaY > 0 ? 1 : -1;
    if (DW.TOOLS[run.tool].id === "pouch") cycleSeed(run, dir);
    else run.tool = (run.tool + dir + DW.TOOLS.length) % DW.TOOLS.length;
  }, { passive: false });
  window.addEventListener("keydown", (ev) => {
    DW.initAudio();
    if (ev.key === "Tab") {
      ev.preventDefault();
      run.showOrders = !run.showOrders;
      return;
    }
    if (run.morningOpen) {
      if (ev.key === " " || ev.key === "Enter") run.morningOpen = false;
      return;
    }
    if (run.benchOpen) {
      if (ev.key === "Escape" || ev.key.toLowerCase() === "b") run.benchOpen = false;
      return;
    }
    if (run.helpOpen) {
      run.helpOpen = false;
      return;
    }
    if (run.over) return;
    const key = ev.key.toLowerCase();
    if (key >= "1" && key <= "5") run.tool = Number(key) - 1;
    else if (key === " ") {
      ev.preventDefault();
      if (view.hover >= 0) DW.requestWork(run, view.hover);
    } else if (key === "e") {
      DW.requestSleep(run);
      DW.sfx("night");
    } else if (key === "n" && run.hour >= 18) {
      DW.requestSleep(run);
      DW.sfx("night");
    } else if (key === "r") {
      DW.refillCan(run);
      DW.say(run, "Can refilled");
    } else if (key === "b") run.benchOpen = true;
    else if (key === "h") run.helpOpen = true;
    else if (key === "m") DW.audio.muted = !DW.audio.muted;
    else if (key === "escape") run.paused = !run.paused;
    else if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
      ev.preventDefault();
      let idx = view.hover >= 0 ? view.hover : 0;
      const posXY = DW.bedXY(idx);
      let x = posXY.x;
      let y = posXY.y;
      if (key === "arrowup" || key === "w") y--;
      if (key === "arrowdown" || key === "s") y++;
      if (key === "arrowleft" || key === "a") x--;
      if (key === "arrowright" || key === "d") x++;
      x = Math.max(0, Math.min(DW.GRID.cols - 1, x));
      y = Math.max(0, Math.min(DW.GRID.rows - 1, y));
      view.hover = DW.bedIndex(x, y);
      const r = DW.bedRect(view.hover);
      view.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    }
  });
};
