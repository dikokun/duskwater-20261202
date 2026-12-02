// props.js — the placed things that are not crops: the scarecrow,
// the beehive and the sprinkler. Each is bought once, stands on one
// field bed, and works its radius every night.
"use strict";

var DW = window.DW || (window.DW = {});

DW.PROPS = {
  scarecrow: { name: "Scarecrow", price: DW.BALANCE.scarecrowPrice, blurb: "Crows keep out of its 7x7 cover" },
  beehive: { name: "Beehive", price: DW.BALANCE.beehivePrice, blurb: "Better quality within 3 tiles" },
  sprinkler: { name: "Sprinkler", price: DW.BALANCE.sprinklerPrice, blurb: "Waters its 3x3 by +20 a night" },
};

// buyProp(run, kind): pay for a prop and arm its placement; the
// next field click stands it on that bed.
DW.buyProp = function (run, kind) {
  const prop = DW.PROPS[kind];
  if (!prop || run.props[kind]) return false;
  if (run.coins < prop.price) return false;
  run.coins -= prop.price;
  run.placingProp = kind;
  return true;
};

// placeProp(run, kind, index): stand a bought prop on an empty
// field bed. The bed gives up growing to hold it.
DW.placeProp = function (run, kind, index) {
  if (index < 0 || index >= DW.GRID.cols * DW.GRID.rows) return false;
  const bed = run.beds[index];
  if (bed.crop || bed.prop || bed.wilted || bed.blighted) return false;
  bed.prop = kind;
  bed.tilled = false;
  const pos = DW.bedXY(index);
  run.props[kind] = { x: pos.x, y: pos.y };
  if (run.placingProp === kind) run.placingProp = null;
  return true;
};

// propAt(run, index): the prop standing on a bed, or null.
DW.propAt = function (run, index) {
  const bed = run.beds[index];
  return bed && bed.prop ? bed.prop : null;
};
