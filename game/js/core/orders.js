// orders.js — the order board: three standing cards, each asking
// for a crop by a deadline at one and a half times its price, plus a
// festival point. Every card shows a live Growing count, so the
// board is a plan, not just a shop.
"use strict";

var DW = window.DW || (window.DW = {});

// makeOrder(run): one fresh card. Half the board favours the current
// season, so the season's rewards are always in view.
DW.makeOrder = function (run) {
  const B = DW.BALANCE;
  const season = DW.seasonOf(run);
  const favoured = DW.CROPS.filter((c) => c.season === season);
  const pool = DW.rand(run) < 0.5 ? favoured : DW.CROPS;
  const crop = pool[Math.floor(DW.rand(run) * pool.length)];
  const qty = DW.randInt(run, B.orderQtyMin, B.orderQtyMax);
  return {
    cropId: crop.id,
    qty,
    daysLeft: DW.randInt(run, B.orderDaysMin, B.orderDaysMax),
    reward: Math.round(qty * crop.sell * B.orderRewardMult),
  };
};

// fillBoard(run): keep the board at its three cards.
DW.fillBoard = function (run) {
  while (run.orders.length < DW.BALANCE.orderSlots) run.orders.push(DW.makeOrder(run));
};

// growingCount(run, cropId): how many beds are growing a crop now —
// the number every order card shows.
DW.growingCount = function (run, cropId) {
  let n = 0;
  for (const bed of run.beds) {
    if (bed.crop === cropId && !bed.wilted && !bed.blighted) n++;
  }
  return n;
};

// crateCount(run, cropId): how many of a crop the crate holds, all
// qualities together.
DW.crateCount = function (run, cropId) {
  const stack = run.crate[cropId];
  return stack ? stack.normal + stack.silver + stack.gold : 0;
};

// tickOrders(run): a night passes on every card; the expired ones
// drop off. Returns how many expired.
DW.tickOrders = function (run) {
  let expired = 0;
  for (const order of run.orders) order.daysLeft--;
  const before = run.orders.length;
  run.orders = run.orders.filter((o) => o.daysLeft > 0);
  expired = before - run.orders.length;
  return expired;
};

// deliverOrder(run, order): hand over the crop from the crate,
// plainest quality first. Pays the reward and a festival point.
DW.deliverOrder = function (run, order) {
  if (DW.crateCount(run, order.cropId) < order.qty) return false;
  const crop = DW.cropById(order.cropId);
  const stack = run.crate[order.cropId];
  let need = order.qty;
  for (const quality of ["normal", "silver", "gold"]) {
    const take = Math.min(need, stack[quality]);
    stack[quality] -= take;
    need -= take;
    DW.noteSale(run, crop, quality, take);
    if (need === 0) break;
  }
  run.coins += order.reward;
  run.coinsEarned += order.reward;
  run.festivalPoints += DW.BALANCE.orderFestivalPoints;
  run.ordersDone++;
  run.orders = run.orders.filter((o) => o !== order);
  return true;
};
