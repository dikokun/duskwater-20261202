// palette.js — every colour in Duskwater, in one place. The garden is
// lit like 6pm in late summer: warm low sun, cool violet shadows,
// produce that glows. No black outlines; contact shadows are Ink.
"use strict";

var DW = window.DW || (window.DW = {});

DW.palette = {
  ink: "#2B2438", // soil base, body text, contact shadows
  chalk: "#F3EBDD", // HUD panels, moon, paper
  dusk: "#6E5A7E", // far foliage, night wash, dry-soil tint
  sage: "#A9C79B", // sprouts, new leaves
  moss: "#5C8A5E", // mature foliage, hedge
  coral: "#EE6F5A", // roots, ripe fruit, the watering can
  butter: "#F2C14E", // coins, gold stars, sunlight
  canal: "#6FA3B7", // water, rain, moisture bars
  plum: "#8E4A5E", // hybrids, wilt, bench cloth
  // derived working colours
  soilDry: "#9A7B5F",
  soilMid: "#6E5138",
  soilWet: "#453023",
  grassA: "#7FA96F",
  grassB: "#74A065",
  pathTan: "#C9B18C",
  woodDark: "#5A4632",
  glassPale: "#CFE4E4",
};

// shade(hex, f): multiply each channel by f (f<1 darker, f>1 lighter).
DW.shade = function (hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
};

// mix(hexA, hexB, t): linear blend, t=0 gives A, t=1 gives B.
DW.mix = function (hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r},${g},${bl})`;
};
