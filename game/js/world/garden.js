// garden.js — the bed field's geometry: where the sixty field beds
// and the three greenhouse beds sit on the canvas, and how a bed is
// found by its grid place. The beds own the centre of the frame.
"use strict";

var DW = window.DW || (window.DW = {});

DW.FIELD = { x: 150, y: 118, tile: 64, gap: 6 }; // the open field
DW.GLASS = { x: 866, y: 184, tile: 64, gap: 6 }; // the greenhouse column
DW.GLASS_BEDS = 3;

// bedIndex(x, y): a field bed's index from its grid place.
DW.bedIndex = function (x, y) {
  return y * DW.GRID.cols + x;
};

// bedAt(run, x, y): the field bed at a grid place, or null outside.
DW.bedAt = function (run, x, y) {
  if (x < 0 || y < 0 || x >= DW.GRID.cols || y >= DW.GRID.rows) return null;
  return run.beds[DW.bedIndex(x, y)];
};

// bedXY(index): a bed's grid place — field beds by their row and
// column, greenhouse beds past the field's edge.
DW.bedXY = function (index) {
  if (index >= DW.GRID.cols * DW.GRID.rows) {
    return { x: DW.GRID.cols, y: index - DW.GRID.cols * DW.GRID.rows, glass: true };
  }
  return { x: index % DW.GRID.cols, y: Math.floor(index / DW.GRID.cols), glass: false };
};

// bedRect(index): a bed's pixel rectangle on the canvas.
DW.bedRect = function (index) {
  const pos = DW.bedXY(index);
  if (pos.glass) {
    const g = DW.GLASS;
    return { x: g.x, y: g.y + pos.y * (g.tile + g.gap), w: g.tile, h: g.tile };
  }
  const f = DW.FIELD;
  return {
    x: f.x + pos.x * (f.tile + f.gap),
    y: f.y + pos.y * (f.tile + f.gap),
    w: f.tile,
    h: f.tile,
  };
};

// tileAtPoint(px, py): the bed index under a canvas point, or -1.
DW.tileAtPoint = function (px, py) {
  const total = DW.GRID.cols * DW.GRID.rows + DW.GLASS_BEDS;
  for (let i = 0; i < total; i++) {
    const r = DW.bedRect(i);
    if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return i;
  }
  return -1;
};

// bedsInRadius(x, y, r): field bed indices within Chebyshev range.
DW.bedsInRadius = function (x, y, r) {
  const out = [];
  for (let yy = y - r; yy <= y + r; yy++) {
    for (let xx = x - r; xx <= x + r; xx++) {
      if (xx >= 0 && yy >= 0 && xx < DW.GRID.cols && yy < DW.GRID.rows) {
        out.push(DW.bedIndex(xx, yy));
      }
    }
  }
  return out;
};
