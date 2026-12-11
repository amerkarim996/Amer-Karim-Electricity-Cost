import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../lib.js");

const near = (got, want, tol, msg) => assert.ok(Math.abs(got - want) <= tol, `${msg || ""} got ${got}, wanted ${want} ± ${tol}`);

test("energy from power and time", () => {
  const r = E.energy(1000, 1);
  assert.equal(r.ok, true);
  assert.equal(r.kwh, 1, "a kilowatt for an hour is one unit");
  assert.equal(r.joules, 3.6e6);
  assert.equal(r.wh, 1000);
  near(E.energy(60, 2).kwh, 0.12, 1e-12);
  assert.equal(E.energy(0, 5).kwh, 0);
});

test("energy refuses impossible inputs", () => {
  assert.equal(E.energy(-1, 1).ok, false);
  assert.equal(E.energy(1, -1).ok, false);
  assert.equal(E.energy(NaN, 1).ok, false);
  assert.match(E.energy(-1, 1).reason, /zero or more/);
});

test("the cost of running one appliance", () => {
  const r = E.cost(1000, 2, 30, 1.5);
  assert.equal(r.ok, true);
  assert.equal(r.perDay, 2, "2 kWh a day");
  assert.equal(r.kwh, 60, "60 kWh in 30 days");
  assert.equal(r.cost, 90);
  assert.equal(r.costPerDay, 3);
  near(r.joules, 60 * 3.6e6, 1e-3);
});

test("a price of zero is allowed, a negative price is not", () => {
  assert.equal(E.cost(1000, 1, 1, 0).cost, 0);
  assert.equal(E.cost(1000, 1, 1, -1).ok, false);
  assert.equal(E.cost(1000, 1, -1, 1).ok, false);
});

test("adding up several appliances", () => {
  const r = E.total([
    { name: "Fridge", powerW: 200, hoursPerDay: 24 },
    { name: "TV", powerW: 100, hoursPerDay: 5 },
    { name: "Lamp", powerW: 10, hoursPerDay: 6 }
  ], 2, 30);
  assert.equal(r.ok, true);
  near(r.kwh, 160.8, 1e-9, "144 + 15 + 1.8 units");
  near(r.cost, 321.6, 1e-9);
  assert.equal(r.rows.length, 3);
  assert.equal(r.rows[0].name, "Fridge");
  near(r.rows[0].kwh, 144, 1e-9);
  assert.equal(r.count, 3);
});

test("the list refuses a bad appliance and says which one", () => {
  const bad = E.total([{ powerW: 100, hoursPerDay: 1 }, { powerW: -5, hoursPerDay: 1 }], 1, 30);
  assert.equal(bad.ok, false);
  assert.match(bad.reason, /Appliance 2/);
  assert.equal(E.total([{ powerW: 100, hoursPerDay: 1 }], 1, 0).ok, false, "zero days is refused");
  assert.equal(E.total([{ powerW: 100, hoursPerDay: 1 }], -1, 30).ok, false);
});

test("the fuse a device needs", () => {
  const kettle = E.current(2000, 230);
  assert.equal(kettle.ok, true);
  near(kettle.amps, 8.6957, 1e-3);
  assert.equal(kettle.fuse, 10, "the smallest standard size that holds it");
  near(kettle.resistance, 26.45, 0.01);
  assert.equal(E.current(3000, 230).fuse, 16);
  assert.equal(E.current(200, 230).fuse, 1);
  assert.equal(E.current(8000, 230).fuse, null, "more than 32 A is not a fuse, the load has to be split");
});

test("the fuse card refuses bad numbers", () => {
  assert.equal(E.current(-5, 230).ok, false);
  assert.equal(E.current(100, 0).ok, false);
  assert.match(E.current(100, 0).reason, /voltage/);
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.PowerLib = api/);
  for (const fn of ["cost", "total", "current"]) {
    assert.match(html, new RegExp("PowerLib\\." + fn + "\\("), `page never calls PowerLib.${fn}`);
  }
  assert.match(html, /Amer Karim/);
});
