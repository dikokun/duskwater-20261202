// hand.js — the tool icons: one drawing of each tool, shared by
// the tool belt and by the farmer's hand in the field, so the tool
// a player picks is the tool the gardener is seen carrying.
"use strict";

var DW = window.DW || (window.DW = {});

// drawToolIcon(ctx, id, cx, cy, s): one tool, centred, s its size.
DW.drawToolIcon = function (ctx, id, cx, cy, s) {
  const P = DW.palette;
  ctx.save();
  ctx.translate(cx, cy);
  if (id === "can") {
    ctx.fillStyle = P.coral;
    ctx.beginPath(); // body
    ctx.moveTo(-s * 0.55, -s * 0.3);
    ctx.lineTo(s * 0.35, -s * 0.3);
    ctx.lineTo(s * 0.5, s * 0.55);
    ctx.lineTo(-s * 0.4, s * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = DW.shade(P.coral, 0.75); // spout
    ctx.lineWidth = s * 0.16;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.1);
    ctx.lineTo(s * 0.85, -s * 0.35);
    ctx.stroke();
    ctx.fillStyle = P.canal; // rose head
    ctx.beginPath();
    ctx.arc(s * 0.9, -s * 0.4, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = DW.shade(P.coral, 0.75); // handle
    ctx.lineWidth = s * 0.13;
    ctx.beginPath();
    ctx.arc(-s * 0.1, -s * 0.42, s * 0.34, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else if (id === "hoe") {
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = s * 0.15;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.6);
    ctx.lineTo(s * 0.3, -s * 0.3);
    ctx.stroke();
    ctx.fillStyle = "#8D8578";
    ctx.beginPath();
    ctx.moveTo(s * 0.15, -s * 0.5);
    ctx.lineTo(s * 0.75, -s * 0.35);
    ctx.lineTo(s * 0.35, s * 0.05);
    ctx.lineTo(s * 0.05, -s * 0.2);
    ctx.closePath();
    ctx.fill();
  } else if (id === "pouch") {
    ctx.fillStyle = DW.shade(P.butter, 0.9);
    ctx.beginPath();
    ctx.moveTo(-s * 0.15, -s * 0.55);
    ctx.lineTo(s * 0.15, -s * 0.55);
    ctx.lineTo(s * 0.5, s * 0.1);
    ctx.quadraticCurveTo(s * 0.55, s * 0.6, 0, s * 0.6);
    ctx.quadraticCurveTo(-s * 0.55, s * 0.6, -s * 0.5, s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.coral;
    ctx.lineWidth = s * 0.1;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, -s * 0.35);
    ctx.lineTo(s * 0.2, -s * 0.35);
    ctx.stroke();
    ctx.fillStyle = P.moss;
    ctx.beginPath();
    ctx.arc(0, s * 0.15, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === "sickle") {
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = s * 0.14;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * 0.55);
    ctx.lineTo(-s * 0.1, s * 0.1);
    ctx.stroke();
    ctx.strokeStyle = "#B9BDC4";
    ctx.lineWidth = s * 0.17;
    ctx.beginPath();
    ctx.arc(s * 0.18, s * 0.05, s * 0.5, -2.2, -0.4);
    ctx.stroke();
  } else if (id === "compost") {
    ctx.fillStyle = P.soilWet;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.25, s * 0.55, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.butter;
    ctx.fillRect(-s * 0.3, s * 0.1, 3.4, 3.4);
    ctx.fillRect(s * 0.15, s * 0.3, 3.4, 3.4);
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = s * 0.12;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, s * 0.2);
    ctx.lineTo(s * 0.55, -s * 0.5);
    ctx.stroke();
  }
  ctx.restore();
};
