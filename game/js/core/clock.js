// clock.js — the day's clock and the night beat. A day runs 06:00
// to 22:00; sleeping (or the clock running out) resolves the whole
// night in one clean sequence — water, growth, crows, orders, the
// calendar — and the morning reports it on one card.
"use strict";

var DW = window.DW || (window.DW = {});

// tickClock(run, dtSeconds): advance the day; at 22:00 the day ends
// on its own.
DW.tickClock = function (run, dtSeconds) {
  if (run.over || run.morningOpen || run.benchOpen || run.helpOpen || run.paused) return;
  run.hour += (dtSeconds * DW.BALANCE.minutesPerSecond) / 60;
  if (run.hour >= DW.BALANCE.dayEndHour) DW.resolveNight(run);
};

// requestSleep(run): the player ends the day early — at the house
// door at any hour, or with N once evening comes.
DW.requestSleep = function (run) {
  if (run.over || run.morningOpen) return;
  DW.resolveNight(run);
};

// resolveNight(run): the night beat itself, in the order the
// Morning Summary reports it.
DW.resolveNight = function (run) {
  const B = DW.BALANCE;
  const lines = [];
  const endedWeather = run.weather;

  DW.drainBeds(run); // the day's weather settles into the soil
  const growth = DW.resolveGrowth(run);
  if (growth.advanced > 0) lines.push(`${growth.advanced} crops advanced a stage`);
  if (growth.rotted > 0) lines.push(`${growth.rotted} crops rotted in soaked soil`);
  if (growth.stormLost > 0) lines.push(`The storm knocked ${growth.stormLost} crops back a stage`);
  if (endedWeather === "Rain") lines.push("Rain watered every bed (+25)");
  if (endedWeather === "Heatwave") lines.push("The heatwave drained every bed (-38)");

  const raided = DW.rollRaid(run);
  if (raided) lines.push("Crows raided a bed with no scarecrow cover");

  const expired = DW.tickOrders(run);
  if (expired > 0) lines.push(`${expired} order${expired > 1 ? "s" : ""} expired unfilled`);

  run.day++;
  run.dayOfSeason++;
  if (run.day > B.daysPerSeason * B.seasons.length) {
    run.over = true;
    run.plaque = DW.plaqueFor(DW.festivalScore(run));
    lines.push("The Ember Festival is here — the season is reckoned");
  } else {
    if (run.dayOfSeason > B.daysPerSeason) {
      run.dayOfSeason = 1;
      for (const line of DW.changeSeason(run)) lines.push(line);
    }
    // tomorrow's weather is the forecast the ribbon showed all day;
    // a fresh forecast for the day after is rolled in its place
    run.weather = run.forecast || DW.rollWeather(run);
    run.forecast = DW.rollWeather(run);
    DW.fillBoard(run);
  }

  run.hour = B.dayStartHour;
  run.canCharges = B.canCharges; // a fresh can every morning
  run.lastNight = lines;
  run.morningOpen = true;
};
