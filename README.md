# Amer Karim — Electricity Cost

What an appliance costs to run: the energy in kWh, the bill over a month, a
whole home's worth of appliances added up, and the fuse or breaker the device
needs.

Live page: <https://amerkarim114-hab.github.io/Amer-Karim-Electricity-Cost/>

## What it works out

- **One appliance**: energy in one day and over N days, in kWh and in joules,
  with the cost per day and the cost for the period.
- **Several appliances**: a table of three appliances with each one's kWh and
  cost, and the total for the house over the period.
- **The fuse**: current = P / V, the smallest standard fuse size that holds it
  (1, 2, 3, 5, 6, 10, 13, 16, 20, 25 or 32 A), and the appliance's resistance.

The arithmetic is the school version: a kilowatt for an hour is one unit, and
the bill is units times the price per unit.

## What it does not do

It does not know your tariff. Some Egyptian tariffs are stepped, and a
standing charge or a tax is not included, so the number here is the energy cost
at the price you type, nothing else. It also assumes the appliance draws its
rated power the whole time it is on.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the test suite. The
suite checks a kilowatt for an hour (1 kWh, 3.6 million joules), 60 W for two
hours (0.12 kWh), a 2 kW heater for 2 hours a day over 30 days at 1.5 per unit
(60 units, 90), a three-appliance household (160.8 units and 321.6 at 2 per
unit), the fuse picked for a 2 kW kettle on 230 V (10 A), a 3 kW load (16 A),
and a load too big for any standard fuse.

## Run it

```sh
git clone https://github.com/amerkarim114-hab/Amer-Karim-Electricity-Cost.git
cd Amer-Karim-Electricity-Cost
node --test        # 9 tests, Node 18 or newer
```

Open `index.html` in a browser for the page. No build step, no network calls.

## Files

- `lib.js` — energy, cost, the household total and the fuse (UMD: `require("./lib.js")` in Node, `PowerLib` in the browser).
- `index.html` — the page: one appliance, several appliances, the fuse.
- `test/electricity-cost.test.mjs` — maths tests and page-wiring checks.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.
