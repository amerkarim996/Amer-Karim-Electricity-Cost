import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const C = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("units from watts and hours", () => {
  close(C.kwh(2000, 3), 6);
  close(C.kwh(1000, 1), 1);
  close(C.kwh(100, 5), 0.5);
  assert.equal(C.JOULES_PER_KWH, 3600000);
});

test("joules and units are the same energy", () => {
  close(C.joulesToKwh(21600000), 6);
  close(C.kwhToJoules(6), 21600000);
  close(C.joulesToKwh(C.kwhToJoules(4.5)), 4.5);
});

test("what the units cost", () => {
  close(C.costOf(2000, 3, 1.5), 9);
  close(C.costOf(100, 5, 2), 1);
  close(C.costOf(1000, 1, 0), 0);
});

test("an appliance used every day for a month", () => {
  const month = C.monthly(100, 5, 30, 1.5);
  close(month.units, 15);
  close(month.cost, 22.5);
  close(month.hours, 150);
});

test("several appliances, biggest bill first", () => {
  const month = C.compare([
    { name: 'heater', powerWatts: 2000, hoursPerDay: 2 },
    { name: 'lamp', powerWatts: 10, hoursPerDay: 5 },
    { name: 'fridge', powerWatts: 150, hoursPerDay: 24 }
  ], 30, 1.5);
  assert.equal(month.rows[0].name, 'heater');
  assert.equal(month.rows[2].name, 'lamp');
  close(month.totalUnits, 120 + 1.5 + 108);
  close(month.totalCost, (120 + 1.5 + 108) * 1.5);
});

test("what a more efficient appliance saves", () => {
  const saved = C.savings(100, 20, 5, 30, 1.5);
  close(saved.before.units, 15);
  close(saved.after.units, 3);
  close(saved.unitsSaved, 12);
  close(saved.costSaved, 18);
  assert.throws(() => C.savings(20, 100, 5, 30, 1.5), /بيستهلك أكتر/);
});

test("what is refused", () => {
  assert.throws(() => C.kwh(0, 3), /القدرة/);
  assert.throws(() => C.kwh(100, 0), /عدد الساعات/);
  assert.throws(() => C.monthly(100, 0, 30, 1.5), /ساعات الاستخدام/);
  assert.throws(() => C.compare([], 30, 1.5), /اكتب الأجهزة/);
  assert.throws(() => C.joulesToKwh("lots"), /رقم/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.ElectricityCost, "object");
  assert.equal(context.ElectricityCost.kwh(2000, 3), 6);
});