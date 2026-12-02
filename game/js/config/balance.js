// balance.js — every tuned number in Duskwater, in one place, so the
// economy and the weather can be rebalanced without hunting the code.
"use strict";

var DW = window.DW || (window.DW = {});

DW.BALANCE = {
  // the run: three seasons of ten days, then the Ember Festival
  daysPerSeason: 10,
  seasons: ["Spring", "Summer", "Ember"],
  dayStartHour: 6,
  dayEndHour: 22,
  minutesPerSecond: 3, // one real second is three in-game minutes
  startCoins: 120,
  startCompost: 2,

  // water and soil
  moistureMax: 125,
  soakedAbove: 100, // above this a bed is Soaked
  waterPerPour: 28, // one can charge on one tile
  canCharges: 12,
  rotChanceSoaked: 0.45, // a bed soaked two nights running
  drainByWeather: { Sunny: -22, Cloudy: -12, Rain: 25, Storm: 15, Heatwave: -38 },
  stormStageLossChance: 0.15,

  // weather odds per season, in percent: Sunny, Cloudy, Rain, Storm, Heatwave
  weatherOdds: {
    Spring: [45, 25, 20, 5, 5],
    Summer: [50, 20, 15, 10, 5],
    Ember: [35, 30, 20, 5, 10],
  },
  weatherNames: ["Sunny", "Cloudy", "Rain", "Storm", "Heatwave"],

  // quality: base odds in percent, then additive bonuses
  qualityBase: { normal: 70, silver: 22, gold: 8 },
  qualityBeeBonus: { silver: 10, gold: 8 }, // a beehive within 3 tiles
  qualityFertBonus: { silver: 16, gold: 14 }, // a fertilised bed
  qualityMult: { normal: 1.0, silver: 1.6, gold: 2.4 },

  // seasons: favoured crops sell at a premium, the rest at a discount
  favouredMult: 1.4,
  offSeasonMult: 0.8,

  // crows
  raidChance: 0.3, // per night, when enough crops stand unprotected
  raidStormBonus: 0.1,
  raidMinCrops: 4,
  scarecrowRadius: 3, // tiles, Chebyshev — a 7x7 cover
  beehiveRadius: 3,

  // orders
  orderSlots: 3,
  orderRewardMult: 1.5, // of the crop's sell value
  orderQtyMin: 2,
  orderQtyMax: 6,
  orderDaysMin: 2,
  orderDaysMax: 5,

  // cross-breeding bench
  crossMatchChance: 0.85, // a true recipe pair yields the hybrid seed
  crossMatchCompostChance: 0.15, // ...or two compost instead
  crossMissCompostChance: 0.4, // a wrong pair sometimes returns one compost

  // season quotas: items of favoured crops to deliver per season
  quotaItems: { Spring: 12, Summer: 18, Ember: 24 },
  quotaEmberGold: 3, // the Ember quota also asks for gold harvests
  grantCoins: 60,
  grantSeeds: 3,
  grantFestivalPoints: 3,
  orderFestivalPoints: 1,

  // props and their prices
  sprinklerPrice: 120,
  sprinklerWater: 20, // per night, to its 3x3
  scarecrowPrice: 90,
  beehivePrice: 150,
  greenhouseUnlockSeason: "Summer",

  // festival scoring (a full-season autoplay that plays the field
  // well scores about 8,500, so the plaques sit under that)
  scorePerOrder: 100,
  scorePerFestivalPoint: 150,
  plaqueBronze: 2800,
  plaqueSilver: 5200,
  plaqueGold: 7600,
};
