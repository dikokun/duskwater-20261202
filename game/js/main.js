// main.js — boot and the frame loop: read the URL, build the run,
// wire the input, and draw scene, panels, hand and overlays sixty
// times a second. A ?shot= URL freezes the clock on a staged garden
// for the maker's screenshots.
"use strict";

var DW = window.DW || (window.DW = {});

// boot(): everything starts here.
DW.boot = function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get("seed") || 1) | 0;
  const run = DW.createRun(seed);
  DW.fillBoard(run);
  window.__dwRun = run; // the maker's test harness reads the run here
  run.titleOpen = true;
  run.benchA = "dewbean";
  run.benchB = "emberpepper";

  const view = { mouse: { x: -99, y: -99 }, hover: -1, t: 0, pourT: 0 };
  const shot = params.get("shot");
  let shotMode = false;
  if (shot && DW.SHOT_NAMES.includes(shot)) {
    const hints = DW.applyShot(run, shot);
    shotMode = true;
    if (hints) {
      view.hover = hints.hover;
      if (hints.hover >= 0) {
        const r = DW.bedRect(hints.hover);
        view.mouse = { x: r.x + r.w / 2 - 26, y: r.y + r.h / 2 - 20 };
      }
      if (hints.pour) view.pourT = 9999; // the cover's can pours forever
    }
  }

  DW.bindInput(canvas, run, view);
  // the festival card's own button, and the title's click-to-begin
  canvas.addEventListener("mousedown", () => {
    if (run.titleOpen) {
      run.titleOpen = false;
      return;
    }
    if (run.over) {
      const r = { x: DW.W / 2 - 90, y: 170 + 360 - 74, w: 180, h: 38 };
      if (view.mouse.x >= r.x && view.mouse.x < r.x + r.w && view.mouse.y >= r.y && view.mouse.y < r.y + r.h) {
        DW.resetRun(run, (Date.now() % 2147483647) | 0);
      }
    }
  });

  let last = performance.now();
  let ready = false;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    view.t += dt;
    if (view.pourT > 0 && view.pourT < 9000) view.pourT = Math.max(0, view.pourT - dt);
    if (run.messageT > 0 && run.messageT < 9000) run.messageT = Math.max(0, run.messageT - dt);
    if (!shotMode) DW.tickClock(run, dt);
    DW.drawScene(ctx, run, view);
    DW.drawHud(ctx, run, view);
    if (!run.morningOpen && !run.benchOpen && !run.helpOpen && !run.titleOpen && !run.over) {
      DW.drawHeldTool(ctx, run, view);
    }
    DW.drawOverlays(ctx, run, view);
    if (!ready) {
      ready = true;
      window.__dwReady = true;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};

window.addEventListener("DOMContentLoaded", DW.boot);
