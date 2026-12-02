// state.js — the run and bed models: everything a Duskwater game is,
// in plain data. One run is thirty days; one bed is one tile of soil.
"use strict";

var DW = window.DW || (window.DW = {});

DW.GRID = { cols: 10, rows: 6 }; // the bed field, 60 beds

// rand(run): the run's seeded generator (mulberry32). Every random
// roll in the game comes from here, so a seed replays exactly.
DW.rand = function (run) {
  run.rngState = (run.rngState + 0x6d2b79f5) | 0;
  let t = run.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

DW.randInt = function (run, lo, hi) {
  return lo + Math.floor(DW.rand(run) * (hi - lo + 1));
};

DW.createBed = function () {
  return {
    tilled: false, // grass until the hoe passes
    crop: null, // crop id while something grows here
    progress: 0, // watered nights toward maturity
    moisture: 0, // 0..125, see water.js
    fertile: false, // compost worked in; lasts the season
    soakedNights: 0, // consecutive nights spent Soaked
    regrowLeft: 0, // nights until a regrower can be picked again
    picksLeft: 0, // harvests remaining on a regrower
    wilted: false, // died at a season change; clear it for compost
    blighted: false, // lost to a missed quota; clear it like a wilt
  };
};

DW.createRun = function (seed) {
  const B = DW.BALANCE;
  const run = {
    seed: seed | 0,
    rngState: seed | 0,
    day: 1, // 1..30 across the whole run
    seasonIdx: 0,
    dayOfSeason: 1,
    hour: B.dayStartHour,
    weather: "Sunny",
    coins: B.startCoins,
    compost: B.startCompost,
    coinsEarned: 0,
    seeds: { dewbean: 6, emberpepper: 4, chalkradish: 4, bellvine: 2, mistcap: 2 },
    crate: {}, // cropId -> { normal, silver, gold } counts
    canCharges: B.canCharges,
    tool: 0, // index into DW.TOOLS
    selectedSeed: "dewbean",
    farmer: { x: 480, y: 486, queue: [], actT: 0, actBed: null, facing: 1, walkPhase: 0, pose: null },
    beds: [],
    props: { scarecrow: null, beehive: null, sprinkler: null },
    greenhouseUnlocked: false,
    orders: [],
    festivalPoints: 0,
    ordersDone: 0,
    quotaSold: 0, // favoured items sold or delivered this season
    quotaGold: 0, // gold items among them (the Ember quota asks)
    discovered: [], // hybrid ids the bench has revealed
    lastNight: [], // lines for the Morning Summary card
    over: false,
    plaque: null,
    paused: false,
    showOrders: true,
    benchOpen: false,
    helpOpen: false,
    morningOpen: false,
    message: "", // a one-line toast over the field
    messageT: 0,
  };
  // the field's beds, then the greenhouse row past the field's edge
  const total = DW.GRID.cols * DW.GRID.rows + (DW.GLASS_BEDS || 3);
  for (let i = 0; i < total; i++) run.beds.push(DW.createBed());
  run.forecast = DW.rollWeather(run); // tomorrow's sky, known today
  return run;
};

// seasonOf(run): the current season's name.
DW.seasonOf = function (run) {
  return DW.BALANCE.seasons[run.seasonIdx];
};

// snapshot(run): a deep copy a trial (a probe, a shot) can mutate
// without touching the live run.
DW.snapshot = function (run) {
  return JSON.parse(JSON.stringify(run));
};
