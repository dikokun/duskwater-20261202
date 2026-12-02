// raids.js — crows. On a bad night they take one unprotected crop;
// a scarecrow's 7x7 cover, or the greenhouse glass, keeps a bed safe.
"use strict";

var DW = window.DW || (window.DW = {});

// isProtected(run, x, y): inside the scarecrow's cover, or under the
// greenhouse glass (beds past the field grid).
DW.isProtected = function (run, x, y) {
  const s = run.props.scarecrow;
  if (s && Math.max(Math.abs(x - s.x), Math.abs(y - s.y)) <= DW.BALANCE.scarecrowRadius) return true;
  return false;
};

// rollRaid(run): the night's raid, if it comes. Returns the bed the
// crows took, or null.
DW.rollRaid = function (run) {
  const B = DW.BALANCE;
  const standing = [];
  for (let i = 0; i < run.beds.length; i++) {
    const bed = run.beds[i];
    if (bed.crop && !bed.wilted && !bed.blighted && bed.progress >= 2) standing.push(i);
  }
  if (standing.length < B.raidMinCrops) return null;
  let chance = B.raidChance + (run.weather === "Storm" ? B.raidStormBonus : 0);
  if (DW.rand(run) >= chance) return null;
  const exposed = standing.filter((i) => {
    if (i >= DW.GRID.cols * DW.GRID.rows) return false; // greenhouse glass
    return !DW.isProtected(run, i % DW.GRID.cols, Math.floor(i / DW.GRID.cols));
  });
  if (exposed.length === 0) return null;
  const hit = exposed[Math.floor(DW.rand(run) * exposed.length)];
  const bed = run.beds[hit];
  bed.crop = null;
  bed.progress = 0;
  bed.picksLeft = 0;
  return bed;
};
