// water.js — soil moisture, the watering can, and soaking. Moisture
// is an integer per bed from 0 to 125; it carries between days, which
// is the game's central judgement: water a bed at 80 and the pour
// takes it Soaked, and a Soaked bed can rot.
"use strict";

var DW = window.DW || (window.DW = {});

// soakState(bed): "dry", "moist" or "soaked" for the renderer and
// the growth rule.
DW.soakState = function (bed) {
  if (bed.moisture > DW.BALANCE.soakedAbove) return "soaked";
  if (bed.moisture >= 20) return "moist";
  return "dry";
};

// waterTile(run, bed): pour one charge of the can on a bed. Returns
// false when the can is empty or the tile is not soil.
DW.waterTile = function (run, bed) {
  if (!bed.tilled || bed.wilted || bed.blighted) return false;
  if (run.canCharges <= 0) return false;
  run.canCharges--;
  bed.moisture = Math.min(DW.BALANCE.moistureMax, bed.moisture + DW.BALANCE.waterPerPour);
  return true;
};

// refillCan(run): the well refills the can for free.
DW.refillCan = function (run) {
  run.canCharges = DW.BALANCE.canCharges;
};

// drainBeds(run): the overnight half of moisture — weather adds or
// drains every bed, sprinklers top up their square, and each bed
// remembers whether it spent the night Soaked. Runs before growth.
DW.drainBeds = function (run) {
  const B = DW.BALANCE;
  const delta = B.drainByWeather[run.weather] || 0;
  for (let i = 0; i < run.beds.length; i++) {
    const bed = run.beds[i];
    if (!bed.tilled) continue;
    bed.moisture = Math.max(0, Math.min(B.moistureMax, bed.moisture + delta));
  }
  if (run.props.sprinkler) {
    const { x, y } = run.props.sprinkler;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const bed = DW.bedAt(run, x + dx, y + dy);
        if (bed && bed.tilled) {
          bed.moisture = Math.min(B.moistureMax, bed.moisture + B.sprinklerWater);
        }
      }
    }
  }
  for (const bed of run.beds) {
    bed.soakedNights = bed.moisture > B.soakedAbove ? bed.soakedNights + 1 : 0;
  }
};
