// quality.js — the harvest roll: Normal, Silver or Gold, moved by a
// fertilised bed and by a beehive's pollination radius. Stars are
// money: Silver sells at 1.6 times, Gold at 2.4.
"use strict";

var DW = window.DW || (window.DW = {});

// rollQuality(run, bed): one harvest's quality.
DW.rollQuality = function (run, bed) {
  const B = DW.BALANCE;
  let silver = B.qualityBase.silver;
  let gold = B.qualityBase.gold;
  if (bed.fertile) {
    silver += B.qualityFertBonus.silver;
    gold += B.qualityFertBonus.gold;
  }
  if (run.props.beehive) {
    const idx = run.beds.indexOf(bed);
    const bx = idx % DW.GRID.cols;
    const by = Math.floor(idx / DW.GRID.cols);
    const hx = run.props.beehive.x;
    const hy = run.props.beehive.y;
    if (Math.max(Math.abs(bx - hx), Math.abs(by - hy)) <= B.beehiveRadius) {
      silver += B.qualityBeeBonus.silver;
      gold += B.qualityBeeBonus.gold;
    }
  }
  const roll = DW.rand(run) * 100;
  let quality = "normal";
  if (roll < gold) quality = "gold";
  else if (roll < gold + silver) quality = "silver";
  // the Chandlermelon never rolls below Silver
  const crop = DW.cropById(bed.crop);
  if (crop && crop.silverFloor && quality === "normal") quality = "silver";
  return quality;
};

// qualityMult(quality): the price multiplier a quality sells at.
DW.qualityMult = function (quality) {
  return DW.BALANCE.qualityMult[quality] || 1;
};

// sellPrice(run, crop, quality): what one item fetches today — the
// crop's price times its quality times the season's favour.
DW.sellPrice = function (run, crop, quality) {
  const B = DW.BALANCE;
  let price = crop.sell * DW.qualityMult(quality);
  price *= crop.season === DW.seasonOf(run) ? B.favouredMult : B.offSeasonMult;
  return Math.round(price);
};
