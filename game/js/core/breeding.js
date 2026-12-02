// breeding.js — the cross-breeding bench: spend one seed of each of
// two parents and, when the pair is a true recipe, discover a hybrid
// seed. Failed crosses are not wasted: they come back as compost,
// the fertilizer currency.
"use strict";

var DW = window.DW || (window.DW = {});

// attemptCross(run, a, b): one bench attempt with parent seeds a and
// b. Returns { kind: "hybrid", id } on a discovery,
// { kind: "compost", count } on a refund, or { kind: "nothing" }.
DW.attemptCross = function (run, a, b) {
  if (a === b) return { kind: "nothing" };
  if (!run.seeds[a] || !run.seeds[b]) return { kind: "nothing" };
  run.seeds[a]--;
  run.seeds[b]--;
  const hybrid = DW.hybridFor(a, b);
  if (hybrid) {
    if (DW.rand(run) < DW.BALANCE.crossMatchChance) {
      run.seeds[hybrid.id] = (run.seeds[hybrid.id] || 0) + 1;
      if (!run.discovered.includes(hybrid.id)) run.discovered.push(hybrid.id);
      return { kind: "hybrid", id: hybrid.id };
    }
    return DW.compostRefund(run, 2);
  }
  if (DW.rand(run) < DW.BALANCE.crossMissCompostChance) return DW.compostRefund(run, 1);
  return { kind: "nothing" };
};

// compostRefund(run, count): failed crosses return as compost.
DW.compostRefund = function (run, count) {
  run.compost += count;
  return { kind: "compost", count };
};
