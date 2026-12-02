// farmer.js — the gardener himself. Bed work is not done by the
// cursor: a click sends the farmer walking to the bed with the
// chosen tool in hand, and he works it when he arrives. Clicks
// queue (each remembering its tool and seed), so a player can line
// up a row of jobs and watch him work down it.
var DW = window.DW || (window.DW = {});

DW.FARMER_SPEED = 660; // px per second — brisk, never a wait

// requestWork(run, index): queue one bed job with the tool and
// seed as they are at click time.
DW.requestWork = function (run, index) {
  const farmer = run.farmer;
  if (!farmer) return;
  if (!farmer.queue) farmer.queue = [];
  const last = farmer.queue[farmer.queue.length - 1];
  if (last && last.index === index && last.tool === run.tool && farmer.actBed !== index) return;
  if (farmer.queue.length < 8) {
    farmer.queue.push({ index, tool: run.tool, seed: run.selectedSeed });
  }
};

DW.updateFarmer = function (run, view, dt) {
  const farmer = run.farmer;
  if (!farmer) return;
  if (farmer.actT > 0) {
    farmer.actT -= dt;
    return;
  }
  farmer.actBed = null;
  const job = farmer.queue && farmer.queue[0];
  if (!job) return;
  const rect = DW.bedRect(job.index);
  const tx = rect.x + rect.w / 2;
  const ty = rect.y + rect.h + 14;
  const dx = tx - farmer.x;
  const dy = ty - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) {
    farmer.queue.shift();
    farmer.actBed = job.index;
    farmer.actT = 0.3;
    // work the bed with the tool and seed from click time, then
    // hand the live selection back untouched
    const keepTool = run.tool;
    const keepSeed = run.selectedSeed;
    run.tool = job.tool;
    run.selectedSeed = job.seed;
    DW.useTool(run, view, job.index);
    run.tool = keepTool;
    run.selectedSeed = keepSeed;
    return;
  }
  const step = Math.min(dist, DW.FARMER_SPEED * dt);
  farmer.x += (dx / dist) * step;
  farmer.y += (dy / dist) * step;
  farmer.facing = dx < -2 ? -1 : dx > 2 ? 1 : farmer.facing;
  farmer.walkPhase += dt * 11;
};

DW.drawFarmer = function (ctx, run) {
  const farmer = run.farmer;
  if (!farmer) return;
  const P = DW.palette;
  const x = farmer.x;
  const ground = farmer.y;
  const walking = farmer.queue && farmer.queue.length > 0 && !(farmer.actT > 0);
  const bob = walking ? Math.abs(Math.sin(farmer.walkPhase)) * 3 : 0;
  const y = ground - bob;
  const acting = farmer.actT > 0 || farmer.pose;
  // shadow
  ctx.fillStyle = "rgba(43,36,56,0.22)";
  ctx.beginPath();
  ctx.ellipse(x, ground + 3, 15, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.18, 1.18);
  ctx.scale(farmer.facing, 1);
  // legs (boots) — alternate while walking
  ctx.fillStyle = "#4A3B2E";
  const legSwing = walking ? Math.sin(farmer.walkPhase) * 5 : 0;
  ctx.fillRect(-8 + legSwing, -12, 6, 12);
  ctx.fillRect(2 - legSwing, -12, 6, 12);
  // overalls
  ctx.fillStyle = P.dusk;
  DW.roundRect(ctx, -11, -36, 22, 26, 5);
  ctx.fill();
  // shirt sleeves
  ctx.fillStyle = P.chalk;
  ctx.fillRect(-15, -35, 5, 14);
  ctx.fillRect(10, -35, 5, 14);
  // head + straw hat
  ctx.fillStyle = "#E8B48C";
  ctx.beginPath();
  ctx.arc(0, -44, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.butter;
  ctx.beginPath();
  ctx.ellipse(0, -50, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -52, 7.5, 4.5, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // the tool in his hand
  const tool = DW.TOOLS[run.tool];
  const tilt = acting && tool.id === "can" ? -0.7 : acting ? 0.5 : 0.15;
  ctx.save();
  ctx.translate(16, -24);
  ctx.rotate(tilt);
  DW.drawToolIcon(ctx, tool.id, 0, 0, 12);
  ctx.restore();
  ctx.restore();
  // a pour arc while he waters (live action or a posed screenshot)
  if (tool.id === "can" && acting) {
    ctx.strokeStyle = "rgba(111,163,183,0.75)";
    ctx.lineWidth = 2.4;
    const sx = x + farmer.facing * 30;
    const sy = y - 26;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + farmer.facing * 12, sy + 12, sx + farmer.facing * 20, sy + 34);
    ctx.stroke();
    ctx.fillStyle = "rgba(111,163,183,0.9)";
    for (const t of [0.35, 0.6, 0.85]) {
      const px = sx + farmer.facing * (8 + t * 13);
      const py = sy + 30 * t * t + 4 * t;
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};
