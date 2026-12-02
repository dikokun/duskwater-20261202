// crops.js — the Duskwater crop and hybrid tables. Days are watered
// nights to maturity; thirst is the soil moisture a bed must hold for
// the crop to advance one stage that night (Low 20, Medium 45,
// High 70). Shape names the silhouette the renderer draws, so every
// crop is recognisable at every stage.
"use strict";

var DW = window.DW || (window.DW = {});

DW.THIRST = { Low: 20, Medium: 45, High: 70 };

DW.CROPS = [
  // fast crops: cheap, quick, fund the early season
  { id: "dewbean", name: "Dewbean", kind: "fast", season: "Spring", days: 3, thirst: "Low", seed: 10, sell: 26, shape: "bush", leaf: "#5C8A5E", fruit: "#A9C79B", flower: "#F3EBDD" },
  { id: "emberpepper", name: "Emberpepper", kind: "fast", season: "Summer", days: 2, thirst: "Medium", seed: 14, sell: 34, shape: "bush", leaf: "#4E7D4A", fruit: "#EE6F5A", flower: "#F2C14E" },
  { id: "chalkradish", name: "Chalk Radish", kind: "fast", season: "Ember", days: 3, thirst: "Low", seed: 9, sell: 24, shape: "mound", leaf: "#6FA36B", fruit: "#F3EBDD", flower: "#E8B7C4" },
  { id: "mistcap", name: "Mistcap", kind: "fast", season: "Spring", days: 4, thirst: "High", seed: 18, sell: 44, shape: "cap", leaf: "#D8D2C0", fruit: "#7E6FA8", flower: "#B9A8D9" },
  { id: "smokeroot", name: "Smokeroot", kind: "fast", season: "Ember", days: 3, thirst: "Medium", seed: 12, sell: 30, shape: "mound", leaf: "#7A7D5A", fruit: "#C9B18C", flower: "#D9C9A8" },
  // slow crops: one bed, most of the season, the big payoff
  { id: "glimmerwheat", name: "Glimmerwheat", kind: "slow", season: "Spring", days: 8, thirst: "Low", seed: 34, sell: 88, shape: "stalk", leaf: "#A9C79B", fruit: "#F2C14E", flower: "#F2C14E", everbearing: true },
  { id: "moonmelon", name: "Moonmelon", kind: "slow", season: "Summer", days: 9, thirst: "High", seed: 45, sell: 132, shape: "vine", leaf: "#5C8A5E", fruit: "#CFE4E4", flower: "#F2C14E" },
  { id: "hollowgourd", name: "Hollowgourd", kind: "slow", season: "Ember", days: 10, thirst: "Medium", seed: 52, sell: 158, shape: "vine", leaf: "#4E7D4A", fruit: "#E08A3C", flower: "#F3EBDD" },
  { id: "paleheart", name: "Paleheart", kind: "slow", season: "Spring", days: 7, thirst: "Medium", seed: 30, sell: 74, shape: "mound", leaf: "#8FBF7F", fruit: "#EAF2DC", flower: "#F3EBDD" },
  { id: "tallcorn", name: "Tallcorn", kind: "slow", season: "Summer", days: 8, thirst: "Medium", seed: 38, sell: 96, shape: "corn", leaf: "#6FA36B", fruit: "#F2A93B", flower: "#F2C14E" },
  { id: "lanternfruit", name: "Lanternfruit", kind: "slow", season: "Ember", days: 9, thirst: "High", seed: 48, sell: 148, shape: "bush", leaf: "#4E7D4A", fruit: "#F2A93B", flower: "#F2C14E", everbearing: true },
  // regrowers: plant once, pick again and again
  { id: "bellvine", name: "Bellvine", kind: "regrower", season: "Spring", days: 4, thirst: "Low", seed: 28, sell: 30, shape: "trellis", leaf: "#5C8A5E", fruit: "#8E4A5E", flower: "#E8B7C4", regrowNights: 2, picks: 5 },
  { id: "suncurl", name: "Suncurl", kind: "regrower", season: "Summer", days: 5, thirst: "Medium", seed: 40, sell: 42, shape: "trellis", leaf: "#6FA36B", fruit: "#F2C14E", flower: "#F2C14E", regrowNights: 2, picks: 6 },
  { id: "amberpea", name: "Amberpea", kind: "regrower", season: "Ember", days: 4, thirst: "Low", seed: 34, sell: 48, shape: "bush", leaf: "#5C8A5E", fruit: "#E08A3C", flower: "#F3EBDD", regrowNights: 3, picks: 4, everbearing: true },
  { id: "sunberry", name: "Sunberry", kind: "regrower", season: "Summer", days: 3, thirst: "Low", seed: 26, sell: 24, shape: "bush", leaf: "#6FA36B", fruit: "#C44536", flower: "#F3EBDD", regrowNights: 2, picks: 6 },
];

// Hybrids are discovered at the cross-breeding bench from two parent
// seeds. They join the crop table so the garden treats them alike.
DW.HYBRIDS = [
  { id: "glasschili", name: "Glasschili", kind: "regrower", season: "Summer", days: 4, thirst: "Medium", seed: 0, sell: 70, shape: "bush", leaf: "#4E7D4A", fruit: "#BFE3EA", flower: "#EE6F5A", regrowNights: 2, picks: 6, parents: ["dewbean", "emberpepper"], heatproof: true },
  { id: "chandlermelon", name: "Chandlermelon", kind: "slow", season: "Ember", days: 12, thirst: "High", seed: 0, sell: 340, shape: "vine", leaf: "#5C8A5E", fruit: "#F2C14E", flower: "#F3EBDD", parents: ["moonmelon", "hollowgourd"], everbearing: true, silverFloor: true },
];

DW.cropById = function (id) {
  for (const c of DW.CROPS) if (c.id === id) return c;
  for (const c of DW.HYBRIDS) if (c.id === id) return c;
  return null;
};

// hybridFor(a, b): the hybrid whose parents are seeds a and b, in
// either order, or null when the pair is not a recipe.
DW.hybridFor = function (a, b) {
  for (const h of DW.HYBRIDS) {
    if ((h.parents[0] === a && h.parents[1] === b) || (h.parents[0] === b && h.parents[1] === a)) return h;
  }
  return null;
};

// stageFor(crop, progress): the growth stage a crop shows for a
// count of watered nights. Stages: 0 Seed, 1 Sprout, 2 Growing,
// 3 Flowering, 4 Mature. Every crop passes through all five so a bed
// reads at a glance.
DW.stageFor = function (crop, progress) {
  if (progress >= crop.days) return 4;
  const f = progress / crop.days;
  if (f <= 0) return 0;
  if (f < 0.34) return 1;
  if (f < 0.67) return 2;
  return 3;
};

DW.STAGE_NAMES = ["Seed", "Sprout", "Growing", "Flowering", "Mature"];
