// calendar.js — days, seasons, quotas and the turn of the season:
// the ten-day rhythm the whole run is played against. At a season
// change the out-of-season crops wither, the quota is settled, and
// the garden's choices come due.
"use strict";

var DW = window.DW || (window.DW = {});

// quotaTarget(season): favoured items the season asks the garden to
// sell or deliver.
DW.quotaTarget = function (season) {
  return DW.BALANCE.quotaItems[season];
};

// quotaMet(run): the current season's quota, settled at its end.
DW.quotaMet = function (run) {
  const season = DW.seasonOf(run);
  if (run.quotaSold < DW.quotaTarget(season)) return false;
  if (season === "Ember" && run.quotaGold < DW.BALANCE.quotaEmberGold) return false;
  return true;
};

// noteSale(run, crop, quality, count): every favoured item sold or
// delivered counts toward the season quota; gold ones doubly matter
// in Ember.
DW.noteSale = function (run, crop, quality, count) {
  if (crop.season !== DW.seasonOf(run)) return;
  run.quotaSold += count;
  if (quality === "gold") run.quotaGold += count;
};

// witherOutOfSeason(run): at a season change, crops the new season
// does not favour die back — unless they are everbearing or stand
// under the greenhouse glass. Returns how many withered.
DW.witherOutOfSeason = function (run) {
  const season = DW.seasonOf(run);
  const fieldBeds = DW.GRID.cols * DW.GRID.rows;
  let count = 0;
  for (let i = 0; i < run.beds.length; i++) {
    const bed = run.beds[i];
    if (!bed.crop || bed.wilted || bed.blighted) continue;
    if (i >= fieldBeds) continue; // greenhouse glass: no withering
    const crop = DW.cropById(bed.crop);
    if (!crop || crop.everbearing) continue;
    if (crop.season !== season) {
      bed.wilted = true;
      count++;
    }
  }
  return count;
};

// settleSeason(run): the quota verdict for the season that just
// ended — a Seed Grant for meeting it, a blighted bed for missing.
// Returns the Morning Summary lines.
DW.settleSeason = function (run, endedSeason) {
  const B = DW.BALANCE;
  const lines = [];
  const met = run.quotaSold >= B.quotaItems[endedSeason] &&
    (endedSeason !== "Ember" || run.quotaGold >= B.quotaEmberGold);
  if (met) {
    run.coins += B.grantCoins;
    run.festivalPoints += B.grantFestivalPoints;
    const favoured = DW.CROPS.filter((c) => c.season === DW.seasonOf(run));
    const gift = favoured[Math.floor(DW.rand(run) * favoured.length)];
    run.seeds[gift.id] = (run.seeds[gift.id] || 0) + B.grantSeeds;
    lines.push(`${endedSeason} quota met — Seed Grant: ${B.grantCoins} coins, 3 ${gift.name} seeds`);
  } else {
    const planted = run.beds.filter((b) => b.crop && !b.wilted && !b.blighted);
    if (planted.length > 0) {
      const bed = planted[Math.floor(DW.rand(run) * planted.length)];
      bed.blighted = true;
      lines.push(`${endedSeason} quota missed — one bed woke blighted`);
    } else {
      lines.push(`${endedSeason} quota missed`);
    }
  }
  run.quotaSold = 0;
  run.quotaGold = 0;
  return lines;
};

// changeSeason(run): move the calendar into the next season, settle
// the old one, wither what the new one does not favour, and unlock
// the greenhouse when Summer comes. Returns summary lines.
DW.changeSeason = function (run) {
  const ended = DW.seasonOf(run);
  const lines = DW.settleSeason(run, ended);
  run.seasonIdx++;
  // compost worked into a bed lasts one season, no longer
  for (const bed of run.beds) bed.fertile = false;
  const withered = DW.witherOutOfSeason(run);
  if (withered > 0) lines.push(`${withered} out-of-season crops withered in the turn`);
  if (DW.seasonOf(run) === DW.BALANCE.greenhouseUnlockSeason && !run.greenhouseUnlocked) {
    run.greenhouseUnlocked = true;
    lines.push("The greenhouse row is open — three beds under glass, safe from the seasons");
  }
  lines.push(`${DW.seasonOf(run)} begins`);
  return lines;
};

// festivalScore(run): the run's final reckoning on Day 30's night.
DW.festivalScore = function (run) {
  const B = DW.BALANCE;
  return run.coinsEarned + run.ordersDone * B.scorePerOrder + run.festivalPoints * B.scorePerFestivalPoint;
};

DW.plaqueFor = function (score) {
  const B = DW.BALANCE;
  if (score >= B.plaqueGold) return "Gold";
  if (score >= B.plaqueSilver) return "Silver";
  if (score >= B.plaqueBronze) return "Bronze";
  return null;
};
