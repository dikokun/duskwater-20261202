// weather.js — the day's weather, rolled from the season's odds. It
// changes the day's work: rain waters every bed for free, a heatwave
// drains them hard, a storm can knock a stage off a crop.
"use strict";

var DW = window.DW || (window.DW = {});

// rollWeather(run): tomorrow's weather, weighted by the season.
DW.rollWeather = function (run) {
  const odds = DW.BALANCE.weatherOdds[DW.seasonOf(run)];
  let roll = DW.rand(run) * 100;
  for (let i = 0; i < odds.length; i++) {
    if (roll < odds[i]) return DW.BALANCE.weatherNames[i];
    roll -= odds[i];
  }
  return "Sunny";
};

// weatherGlyph(weather): the one-character sky mark the calendar
// ribbon and the morning card draw.
DW.weatherGlyph = function (weather) {
  return { Sunny: "☀", Cloudy: "☁", Rain: "☂", Storm: "⚡", Heatwave: "♨" }[weather] || "☀";
};
