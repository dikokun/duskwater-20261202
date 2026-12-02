// crops.js (render) — the procedural crop sprites. Every crop is
// drawn from a few primitives in its own colours and silhouette, and
// the silhouette changes at every stage, so a bed reads at a glance:
// seed dots, a two-leaf sprout, a growing shape, blossom, fruit.
"use strict";

var DW = window.DW || (window.DW = {});

function leafPair(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x - s * 0.5, y, s * 0.55, s * 0.28, -0.6, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.5, y, s * 0.55, s * 0.28, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function leafBall(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.arc(x - r * 0.7, y + r * 0.25, r * 0.7, 0, Math.PI * 2);
  ctx.arc(x + r * 0.7, y + r * 0.25, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
}

function blossom(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = DW.palette.butter;
  ctx.beginPath();
  ctx.arc(x, y, s * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function fruitDot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

// drawCropShape(ctx, crop, stage, cx, cy, s): one plant, centred at
// (cx, cy) with s the bed's half-size. Stage 0 and 1 are shared by
// every shape; from Growing on, the silhouette is the crop's own.
function drawCropShape(ctx, crop, stage, cx, cy, s) {
  const P = DW.palette;
  if (stage === 0) {
    ctx.fillStyle = DW.shade(crop.fruit, 0.8);
    for (const [dx, dy] of [[-0.3, 0.15], [0.05, 0.3], [0.35, 0.1]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, s * 0.09, s * 0.06, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = P.moss;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.35);
    ctx.lineTo(cx, cy + s * 0.05);
    ctx.stroke();
    leafPair(ctx, cx, cy, s * 0.5, P.sage);
    return;
  }
  const grow = stage === 2 ? 0.62 : 1; // Growing is the same shape, smaller
  if (crop.shape === "bush") {
    leafBall(ctx, cx, cy + s * 0.1, s * 0.52 * grow, crop.leaf);
    leafBall(ctx, cx - s * 0.3, cy + s * 0.28, s * 0.34 * grow, DW.shade(crop.leaf, 1.12));
    if (stage === 3) {
      blossom(ctx, cx - s * 0.25, cy - s * 0.1, s * 0.22, crop.flower);
      blossom(ctx, cx + s * 0.3, cy + s * 0.05, s * 0.18, crop.flower);
    }
    if (stage === 4) {
      fruitDot(ctx, cx - s * 0.28, cy + s * 0.05, s * 0.16, crop.fruit);
      fruitDot(ctx, cx + s * 0.22, cy - s * 0.12, s * 0.19, crop.fruit);
      fruitDot(ctx, cx + s * 0.05, cy + s * 0.3, s * 0.15, crop.fruit);
    }
  } else if (crop.shape === "mound") {
    leafBall(ctx, cx, cy + s * 0.22, s * 0.5 * grow, crop.leaf);
    leafPair(ctx, cx - s * 0.2, cy + s * 0.05, s * 0.55, DW.shade(crop.leaf, 1.1));
    if (stage === 3) blossom(ctx, cx + s * 0.25, cy, s * 0.18, crop.flower);
    if (stage === 4) {
      // radish shoulders pushing out of the soil
      ctx.fillStyle = crop.fruit;
      for (const dx of [-0.28, 0.02, 0.3]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx * s, cy + s * 0.38, s * 0.16, s * 0.13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.shape === "stalk") {
    ctx.strokeStyle = DW.shade(crop.leaf, 0.9);
    ctx.lineWidth = 2.5;
    for (const dx of [-0.35, -0.12, 0.12, 0.35]) {
      const h = s * (0.75 + (dx === -0.12 || dx === 0.12 ? 0.25 : 0)) * grow;
      ctx.beginPath();
      ctx.moveTo(cx + dx * s, cy + s * 0.4);
      ctx.quadraticCurveTo(cx + dx * s * 1.2, cy, cx + dx * s * 0.7, cy - h);
      ctx.stroke();
    }
    if (stage >= 3) {
      // wheat ears: golden beads along the stalk tops
      ctx.fillStyle = crop.fruit;
      for (const dx of [-0.35, -0.12, 0.12, 0.35]) {
        const h = s * (0.75 + (dx === -0.12 || dx === 0.12 ? 0.25 : 0)) * grow;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(cx + dx * s * 0.7, cy - h + i * s * 0.14, s * 0.07, s * 0.12, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (crop.shape === "vine") {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.55, cy + s * 0.3);
    ctx.bezierCurveTo(cx - s * 0.2, cy - s * 0.05, cx + s * 0.2, cy + s * 0.45, cx + s * 0.55, cy + s * 0.05);
    ctx.stroke();
    leafBall(ctx, cx - s * 0.3, cy + s * 0.15, s * 0.3 * grow, crop.leaf);
    leafBall(ctx, cx + s * 0.32, cy + s * 0.25, s * 0.34 * grow, DW.shade(crop.leaf, 1.1));
    if (stage === 3) {
      blossom(ctx, cx, cy + s * 0.05, s * 0.24, crop.flower);
      blossom(ctx, cx + s * 0.4, cy + s * 0.3, s * 0.18, crop.flower);
    }
    if (stage === 4) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx - s * 0.15, cy + s * 0.28, s * 0.34, s * 0.24, -0.3, 0, Math.PI * 2);
      ctx.ellipse(cx + s * 0.38, cy + s * 0.32, s * 0.26, s * 0.19, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.beginPath();
      ctx.ellipse(cx - s * 0.22, cy + s * 0.2, s * 0.12, s * 0.07, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.shape === "trellis") {
    ctx.strokeStyle = DW.palette.woodDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.45, cy + s * 0.45);
    ctx.lineTo(cx - s * 0.45, cy - s * 0.5);
    ctx.moveTo(cx + s * 0.45, cy + s * 0.45);
    ctx.lineTo(cx + s * 0.45, cy - s * 0.5);
    ctx.moveTo(cx - s * 0.5, cy - s * 0.35);
    ctx.lineTo(cx + s * 0.5, cy - s * 0.35);
    ctx.stroke();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.45, cy + s * 0.45);
    ctx.bezierCurveTo(cx - s * 0.1, cy + s * 0.1, cx + s * 0.1, cy - s * 0.1, cx + s * 0.4, cy - s * 0.35);
    ctx.stroke();
    leafPair(ctx, cx - s * 0.15, cy + s * 0.1, s * 0.45 * grow, crop.leaf);
    leafPair(ctx, cx + s * 0.2, cy - s * 0.15, s * 0.4 * grow, DW.shade(crop.leaf, 1.12));
    if (stage === 3) blossom(ctx, cx + s * 0.05, cy - s * 0.3, s * 0.2, crop.flower);
    if (stage === 4) {
      fruitDot(ctx, cx - s * 0.2, cy + s * 0.12, s * 0.15, crop.fruit);
      fruitDot(ctx, cx + s * 0.22, cy - s * 0.05, s * 0.17, crop.fruit);
    }
  } else if (crop.shape === "cap") {
    // mushrooms: pale stems under violet caps, spotted when mature
    for (const [dx, h, r] of [[-0.32, 0.34, 0.3], [0.02, 0.46, 0.38], [0.36, 0.28, 0.26]]) {
      const hh = s * h * (stage === 2 ? 0.6 : 1);
      ctx.fillStyle = crop.leaf;
      ctx.fillRect(cx + dx * s - s * 0.07, cy + s * 0.38 - hh, s * 0.14, hh);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + s * 0.38 - hh, s * r * (stage === 2 ? 0.7 : 1), s * r * 0.55, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      if (stage === 4) {
        ctx.fillStyle = "rgba(243,235,221,0.85)";
        ctx.beginPath();
        ctx.arc(cx + dx * s - s * r * 0.3, cy + s * 0.34 - hh, s * 0.05, 0, Math.PI * 2);
        ctx.arc(cx + dx * s + s * r * 0.25, cy + s * 0.3 - hh, s * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (stage === 3) blossom(ctx, cx + s * 0.42, cy + s * 0.3, s * 0.14, crop.flower);
  } else if (crop.shape === "corn") {
    // one thick stalk, long leaves, ears at the waist when ripe
    ctx.strokeStyle = DW.shade(crop.leaf, 0.85);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.42);
    ctx.lineTo(cx, cy - s * 0.55 * grow);
    ctx.stroke();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    for (const [dir, yy] of [[-1, 0.15], [1, -0.05], [-1, -0.25]]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * yy);
      ctx.quadraticCurveTo(cx + dir * s * 0.4, cy + s * (yy - 0.1), cx + dir * s * 0.55, cy + s * (yy + 0.22));
      ctx.stroke();
    }
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + dir * s * 0.2, cy + s * 0.05, s * 0.11, s * 0.2, dir * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// drawCrop(ctx, bed, rect, t): the plant standing in a bed, or its
// remains. Wilted crops droop in Plum; blighted ones rot dark.
DW.drawCrop = function (ctx, bed, rect, t) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const s = rect.w / 2 - 4;
  if (bed.blighted) {
    ctx.fillStyle = "rgba(43,36,56,0.55)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.2, s * 0.5, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (!bed.crop) return;
  const crop = DW.cropById(bed.crop);
  if (!crop) return;
  if (bed.wilted) {
    // a dead plant, drawn large and pale so the loss reads at a
    // glance: thick drooping stems, a fallen heap, grey leaves
    const wilt = DW.mix(DW.palette.plum, DW.palette.chalk, 0.22);
    ctx.strokeStyle = wilt;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    for (const dx of [-0.3, 0, 0.3]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * s, cy + s * 0.42);
      ctx.quadraticCurveTo(cx + dx * s * 1.7, cy - s * 0.05, cx + dx * s * 2.0, cy + s * 0.34);
      ctx.stroke();
    }
    ctx.lineCap = "butt";
    ctx.fillStyle = DW.palette.plum;
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.38, s * 0.46, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = DW.mix(DW.palette.dusk, DW.palette.chalk, 0.3);
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.34, cy + s * 0.3, s * 0.16, s * 0.08, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + s * 0.3, cy + s * 0.42, s * 0.15, s * 0.07, 0.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const stage = DW.stageFor(crop, bed.progress);
  drawCropShape(ctx, crop, stage, cx, cy, s);
  if (stage === 4) DW.drawSparkle(ctx, cx, cy, s, t);
};

// drawSparkle(ctx, ...): the mature glint — two Butter stars that
// breathe with t, so a ripe bed is visible across the field.
DW.drawSparkle = function (ctx, cx, cy, s, t) {
  const P = DW.palette;
  const tw = 0.6 + 0.4 * Math.sin(t * 2.4 + cx);
  ctx.fillStyle = P.butter;
  ctx.globalAlpha = tw;
  for (const [dx, dy, r] of [[-0.45, -0.4, 0.1], [0.5, -0.25, 0.07]]) {
    const x = cx + dx * s;
    const y = cy + dy * s;
    const rr = s * r * tw;
    ctx.beginPath();
    ctx.moveTo(x, y - rr * 1.6);
    ctx.lineTo(x + rr * 0.45, y - rr * 0.45);
    ctx.lineTo(x + rr * 1.6, y);
    ctx.lineTo(x + rr * 0.45, y + rr * 0.45);
    ctx.lineTo(x, y + rr * 1.6);
    ctx.lineTo(x - rr * 0.45, y + rr * 0.45);
    ctx.lineTo(x - rr * 1.6, y);
    ctx.lineTo(x - rr * 0.45, y - rr * 0.45);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};
