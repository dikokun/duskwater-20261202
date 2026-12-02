// shots.js — the staged screenshot states. Each preset builds a
// real mid-game garden by hand on a fresh seeded run, so the four
// screenshots show one garden at four moments: the same beds, the
// same camera, growth visible between frames. Reached by URL alone
// (?shot=cover|harvest|dawn|ember&seed=1), no input, no waiting.
"use strict";

var DW = window.DW || (window.DW = {});

function setBed(run, x, y, spec) {
  const bed = DW.bedAt(run, x, y);
  Object.assign(bed, { tilled: true, moisture: 50 }, spec);
  if (spec.crop) {
    const crop = DW.cropById(spec.crop);
    bed.picksLeft = crop.picks || 0;
    if (spec.picksLeft !== undefined) bed.picksLeft = spec.picksLeft;
  }
}

function setGlass(run, slot, spec) {
  const bed = run.beds[DW.GRID.cols * DW.GRID.rows + slot];
  Object.assign(bed, { tilled: true, moisture: 50 }, spec);
  if (spec.crop) {
    const crop = DW.cropById(spec.crop);
    bed.picksLeft = crop.picks || 0;
  }
}

function baseGarden(run) {
  setBed(run, 0, 0, { crop: "dewbean", progress: 3, moisture: 55 });
  setBed(run, 1, 0, { crop: "dewbean", progress: 1, moisture: 70 });
  setBed(run, 2, 0, { crop: "emberpepper", progress: 1, moisture: 48 });
  setBed(run, 3, 0, { crop: "moonmelon", progress: 6, moisture: 80 });
  setBed(run, 4, 0, { crop: "bellvine", progress: 2, moisture: 40, picksLeft: 3 });
  setBed(run, 5, 0, { crop: null, moisture: 62, fertile: true });
  setBed(run, 6, 0, { crop: "suncurl", progress: 5, moisture: 66, picksLeft: 4 });
  setBed(run, 7, 0, { crop: "glimmerwheat", progress: 4, moisture: 35 });
  setBed(run, 8, 0, { crop: null });
  run.beds[DW.bedIndex(8, 0)].prop = "scarecrow";
  run.beds[DW.bedIndex(8, 0)].tilled = false;
  run.props.scarecrow = { x: 8, y: 0 };
  setBed(run, 0, 1, { crop: "chalkradish", progress: 1, moisture: 30 });
  setBed(run, 1, 1, { crop: "moonmelon", progress: 2, moisture: 85 });
  setBed(run, 2, 1, { crop: null, moisture: 20 });
  setBed(run, 3, 1, { crop: "emberpepper", progress: 2, moisture: 50 });
  setBed(run, 6, 1, { crop: null });
  run.beds[DW.bedIndex(6, 1)].prop = "beehive";
  run.beds[DW.bedIndex(6, 1)].tilled = false;
  run.props.beehive = { x: 6, y: 1 };
  setBed(run, 5, 1, { crop: "dewbean", progress: 2, moisture: 44 });
  setBed(run, 7, 1, { crop: null, moisture: 8 });
  setBed(run, 9, 1, { crop: "amberpea", progress: 0, moisture: 58 });
  setBed(run, 1, 2, { crop: null, moisture: 44 });
  setBed(run, 4, 2, { crop: null, moisture: 90 });
  setBed(run, 0, 2, { crop: "dewbean", progress: 0, moisture: 66 });
  setBed(run, 2, 2, { crop: "emberpepper", progress: 1, moisture: 38 });
  setBed(run, 3, 2, { crop: null, moisture: 25 });
  setBed(run, 5, 2, { crop: "bellvine", progress: 3, moisture: 57, picksLeft: 5 });
  setBed(run, 6, 2, { crop: null, moisture: 71, fertile: true });
  setBed(run, 8, 2, { crop: "chalkradish", progress: 2, moisture: 49 });
  setBed(run, 1, 3, { crop: null, moisture: 33 });
  setBed(run, 3, 3, { crop: "suncurl", progress: 0, moisture: 60 });
  setBed(run, 7, 3, { crop: null, moisture: 15 });
  setBed(run, 2, 3, { crop: "mistcap", progress: 3, moisture: 71 });
  setBed(run, 5, 3, { crop: "tallcorn", progress: 5, moisture: 52 });
  setGlass(run, 0, { crop: "moonmelon", progress: 5, moisture: 77 });
  setGlass(run, 1, { crop: null, moisture: 30 });
}

const SHOT_PRESETS = {
  cover(run) {
    baseGarden(run);
    run.seasonIdx = 1;
    run.day = 16;
    run.dayOfSeason = 6;
    run.hour = 14.33;
    run.weather = "Sunny";
    run.greenhouseUnlocked = true;
    run.coins = 412;
    run.coinsEarned = 640;
    run.compost = 5;
    run.festivalPoints = 2;
    run.ordersDone = 3;
    run.quotaSold = 6;
    run.canCharges = 7;
    run.tool = 0;
    Object.assign(run.farmer, { x: 318, y: 266, facing: 1, pose: "pour" });
    run.forecast = "Rain";
    run.seeds = { dewbean: 3, emberpepper: 2, chalkradish: 4, glimmerwheat: 1, moonmelon: 2, hollowgourd: 1, bellvine: 2, suncurl: 1, amberpea: 2, mistcap: 3, paleheart: 1, tallcorn: 2, sunberry: 2, smokeroot: 1, lanternfruit: 0 };
    run.crate = {
      emberpepper: { normal: 5, silver: 0, gold: 0 },
      glimmerwheat: { normal: 2, silver: 0, gold: 1 },
      bellvine: { normal: 3, silver: 0, gold: 0 },
    };
    run.orders = [
      { cropId: "emberpepper", qty: 6, daysLeft: 2, reward: 306 },
      { cropId: "moonmelon", qty: 2, daysLeft: 4, reward: 396 },
      { cropId: "dewbean", qty: 4, daysLeft: 3, reward: 156 },
    ];
    return { hover: DW.bedIndex(2, 0), pour: true };
  },

  harvest(run) {
    baseGarden(run);
    // three days on: the sprout is mature, the pepper is fruiting,
    // the first dewbean bed was picked and stands empty
    setBed(run, 0, 0, { crop: null, progress: 0, moisture: 40 });
    setBed(run, 1, 0, { crop: "dewbean", progress: 3, moisture: 52 });
    setBed(run, 2, 0, { crop: "emberpepper", progress: 2, moisture: 46 });
    setBed(run, 3, 0, { crop: "moonmelon", progress: 9, moisture: 74 });
    setBed(run, 7, 0, { crop: "glimmerwheat", progress: 6, moisture: 30 });
    setBed(run, 6, 0, { crop: "suncurl", progress: 5, moisture: 60, picksLeft: 3 });
    setBed(run, 0, 1, { crop: "chalkradish", progress: 2, moisture: 12 });
    setBed(run, 1, 1, { crop: "moonmelon", progress: 4, moisture: 18 });
    run.seasonIdx = 1;
    run.day = 19;
    run.dayOfSeason = 9;
    run.hour = 9.67;
    run.weather = "Cloudy";
    run.greenhouseUnlocked = true;
    run.coins = 588;
    run.coinsEarned = 915;
    run.compost = 6;
    run.festivalPoints = 2;
    run.ordersDone = 3;
    run.quotaSold = 11;
    run.canCharges = 9;
    run.tool = 3; // the sickle, mid-harvest
    Object.assign(run.farmer, { x: 182, y: 198, facing: 1, pose: "pick" });
    run.forecast = "Sunny";
    run.selectedSeed = "emberpepper";
    run.seeds = { dewbean: 2, emberpepper: 1, chalkradish: 4, glimmerwheat: 1, moonmelon: 1, hollowgourd: 1, bellvine: 2, suncurl: 0, amberpea: 2, mistcap: 1, sunberry: 1, tallcorn: 1, paleheart: 0, smokeroot: 2, lanternfruit: 0 };
    run.crate = {
      emberpepper: { normal: 6, silver: 0, gold: 0 },
      moonmelon: { normal: 0, silver: 0, gold: 1 },
      bellvine: { normal: 4, silver: 1, gold: 0 },
    };
    run.orders = [
      { cropId: "emberpepper", qty: 6, daysLeft: 1, reward: 306 },
      { cropId: "moonmelon", qty: 2, daysLeft: 2, reward: 396 },
      { cropId: "suncurl", qty: 5, daysLeft: 3, reward: 315 },
    ];
    run.message = "GOLD Moonmelon — 317c in the crate!";
    run.messageT = 9999;
    return { hover: DW.bedIndex(3, 0), pour: false };
  },

  dawn(run) {
    baseGarden(run);
    // the night of Day 9 into Day 10: rain, growth, a raid, an expiry
    for (const bed of run.beds) {
      if (bed.tilled) bed.moisture = 95 + ((bed.moisture * 7) % 26);
    }
    setBed(run, 1, 0, { crop: "dewbean", progress: 3, moisture: 110 });
    setBed(run, 2, 0, { crop: "emberpepper", progress: 2, moisture: 104 });
    setBed(run, 3, 1, { crop: null, progress: 0, moisture: 118 }); // the raided bed
    setBed(run, 7, 0, { crop: "glimmerwheat", progress: 5, moisture: 96 });
    run.seasonIdx = 1;
    run.day = 20;
    run.dayOfSeason = 10;
    run.hour = 6.08;
    run.weather = "Rain";
    run.greenhouseUnlocked = true;
    run.coins = 588;
    run.coinsEarned = 915;
    run.compost = 6;
    run.festivalPoints = 2;
    run.ordersDone = 3;
    run.quotaSold = 11;
    run.canCharges = 12;
    run.tool = 0;
    Object.assign(run.farmer, { x: 92, y: 330, facing: 1, pose: null });
    run.forecast = "Cloudy";
    run.seeds = { dewbean: 2, emberpepper: 1, chalkradish: 4, glimmerwheat: 1, moonmelon: 1, hollowgourd: 1, bellvine: 2, suncurl: 0, amberpea: 2, mistcap: 1, sunberry: 1, tallcorn: 1, paleheart: 0, smokeroot: 2, lanternfruit: 0 };
    run.crate = {
      emberpepper: { normal: 6, silver: 0, gold: 0 },
      moonmelon: { normal: 0, silver: 0, gold: 1 },
      bellvine: { normal: 4, silver: 1, gold: 0 },
    };
    run.orders = [
      { cropId: "emberpepper", qty: 6, daysLeft: 1, reward: 306 },
      { cropId: "suncurl", qty: 5, daysLeft: 2, reward: 315 },
      { cropId: "dewbean", qty: 3, daysLeft: 4, reward: 117 },
    ];
    run.lastNight = [
      "4 crops advanced a stage",
      "Rain watered every bed (+25)",
      "1 order expired unfilled",
      "Crows raided a bed with no scarecrow cover",
    ];
    run.morningOpen = true;
    return { hover: -1, pour: false };
  },

  ember(run) {
    baseGarden(run);
    // the season's turn: Summer crops wither in the open field, the
    // everbearing wheat stands, the greenhouse melon fruits on
    setBed(run, 0, 0, { crop: "emberpepper", progress: 2, moisture: 44, wilted: true });
    setBed(run, 1, 0, { crop: "moonmelon", progress: 6, moisture: 50, wilted: true });
    setBed(run, 2, 0, { crop: "emberpepper", progress: 1, moisture: 48 });
    setBed(run, 3, 0, { crop: "moonmelon", progress: 6, moisture: 80 });
    setBed(run, 7, 0, { crop: "glimmerwheat", progress: 7, moisture: 47 });
    setBed(run, 0, 1, { crop: null, progress: 0, moisture: 52 });
    setGlass(run, 0, { crop: "chandlermelon", progress: 12, moisture: 82 });
    run.seasonIdx = 2;
    run.day = 21;
    run.dayOfSeason = 1;
    run.hour = 8.0;
    run.weather = "Cloudy";
    run.greenhouseUnlocked = true;
    run.coins = 764;
    run.coinsEarned = 1980;
    run.compost = 7;
    run.festivalPoints = 5;
    run.ordersDone = 6;
    run.quotaSold = 0;
    run.canCharges = 12;
    run.tool = 2;
    Object.assign(run.farmer, { x: 898, y: 262, facing: -1, pose: null });
    run.forecast = "Storm";
    run.selectedSeed = "chalkradish";
    run.discovered = ["glasschili", "chandlermelon"];
    run.seeds = { dewbean: 2, emberpepper: 1, chalkradish: 5, glimmerwheat: 0, moonmelon: 1, hollowgourd: 2, bellvine: 1, suncurl: 0, amberpea: 3, glasschili: 1, chandlermelon: 0, mistcap: 1, smokeroot: 3, lanternfruit: 1, paleheart: 0, tallcorn: 0, sunberry: 0 };
    run.crate = {
      bellvine: { normal: 2, silver: 1, gold: 0 },
      glimmerwheat: { normal: 3, silver: 0, gold: 0 },
    };
    run.orders = [
      { cropId: "chalkradish", qty: 4, daysLeft: 3, reward: 144 },
      { cropId: "hollowgourd", qty: 3, daysLeft: 5, reward: 711 },
      { cropId: "amberpea", qty: 5, daysLeft: 4, reward: 360 },
    ];
    run.benchA = "dewbean";
    run.benchB = "emberpepper";
    run.benchResult = "A new seed: Glasschili! It is in the satchel.";
    run.benchOpen = true;
    return { hover: -1, pour: false };
  },
};

DW.SHOT_NAMES = Object.keys(SHOT_PRESETS);

// applyShot(run, name): rebuild the run as the named moment. Returns
// the view hints (hovered bed, whether the can is pouring).
DW.applyShot = function (run, name) {
  const preset = SHOT_PRESETS[name];
  if (!preset) return null;
  DW.resetRun(run, 1);
  run.titleOpen = false;
  run.morningOpen = false;
  const hints = preset(run);
  return hints;
};
