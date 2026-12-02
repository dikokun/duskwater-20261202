// growth.js — how crops advance at night: a stage for every watered
// night at or above the crop's thirst, rot for the soaked, regrowth
// for the regrowers. Growth is resolved in the night beat, never
// while the player watches, so the morning is the reveal.
"use strict";

var DW = window.DW || (window.DW = {});

// isMature(bed): the crop standing in a bed can be picked.
DW.isMature = function (bed) {
  if (!bed.crop || bed.wilted || bed.blighted) return false;
  const crop = DW.cropById(bed.crop);
  return crop !== null && bed.progress >= crop.days;
};

// resolveGrowth(run): advance every crop the night allows. Returns
// counts the Morning Summary reports.
DW.resolveGrowth = function (run) {
  const B = DW.BALANCE;
  let advanced = 0;
  let rotted = 0;
  let stormLost = 0;
  for (const bed of run.beds) {
    if (!bed.crop || bed.wilted || bed.blighted) continue;
    const crop = DW.cropById(bed.crop);
    if (!crop) continue;
    // a bed soaked two nights running can rot its crop away
    if (bed.soakedNights >= 2 && DW.rand(run) < B.rotChanceSoaked) {
      bed.crop = null;
      bed.progress = 0;
      bed.picksLeft = 0;
      rotted++;
      continue;
    }
    // storms knock a stage off some crops
    if (run.weather === "Storm" && bed.progress > 0 && DW.rand(run) < B.stormStageLossChance) {
      bed.progress--;
      stormLost++;
      continue;
    }
    // the night's growth: moisture at or above thirst, and not soaked
    const thirst = DW.THIRST[crop.thirst];
    if (bed.moisture >= thirst && bed.moisture <= B.soakedAbove && bed.progress < crop.days) {
      bed.progress++;
      advanced++;
    }
  }
  return { advanced, rotted, stormLost };
};

// harvestBed(run, bed): pick what stands in a bed. A normal crop
// leaves empty soil; a regrower drops back by its regrow nights and
// comes again until its picks run out. Returns the quality rolled,
// or null when nothing was ripe.
DW.harvestBed = function (run, bed) {
  if (!DW.isMature(bed)) return null;
  const crop = DW.cropById(bed.crop);
  const quality = DW.rollQuality(run, bed);
  if (!run.crate[bed.crop]) run.crate[bed.crop] = { normal: 0, silver: 0, gold: 0 };
  run.crate[bed.crop][quality]++;
  if (crop.kind === "regrower") {
    bed.picksLeft--;
    if (bed.picksLeft > 0) {
      bed.progress = crop.days - crop.regrowNights;
    } else {
      bed.crop = null;
      bed.progress = 0;
    }
  } else {
    bed.crop = null;
    bed.progress = 0;
  }
  return quality;
};

// plantBed(run, bed, cropId): sow a seed on tilled, empty soil.
DW.plantBed = function (run, bed, cropId) {
  if (!bed.tilled || bed.crop || bed.wilted || bed.blighted) return false;
  if (!run.seeds[cropId]) return false;
  const crop = DW.cropById(cropId);
  if (!crop) return false;
  run.seeds[cropId]--;
  bed.crop = cropId;
  bed.progress = 0;
  bed.picksLeft = crop.picks || 0;
  return true;
};
