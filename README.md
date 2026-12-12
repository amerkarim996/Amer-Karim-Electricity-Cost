# Amer Karim - Electricity Cost

What an appliance uses and what it costs, as a working page: the units from its power and hours, the bill at
the tariff, a month of daily use, several appliances ranked by what they cost, and what a more efficient one
saves.

Every number on the page comes from `lib.js`, the same file the test suite runs.

- Live page: https://amerkarim996.github.io/Amer-Karim-Electricity-Cost/
- Source: https://github.com/amerkarim996/Amer-Karim-Electricity-Cost

## What it does

- **Units**: a thousand watts for an hour is one kilowatt hour, which is the unit on the bill, with the same
  energy in joules beside it and the conversion both ways.
- **The cost**: units times the tariff, and the same tariff used for a whole month of daily use.
- **A month of several appliances**: each one's units and cost, sorted with the biggest bill first, with the
  total at the bottom, which is how a question about a household's usage is answered.
- **Savings**: the same appliance with a lower power, the units and money saved over the month, and a
  replacement that uses more refused rather than reported as a saving.
- Refusals: a zero power, a zero number of hours, days or hours per day, a list with no appliances, an
  appliance that is not written as an object, and text that is not a number.

## Run the tests

```bash
npm test
```

Eight groups cover the units, the joules and units agreeing, the cost, a month of use, several appliances
ranked, the savings, what is refused, and the file defining the global the page calls.

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module, because Node takes the
`module.exports` path and would otherwise hide a broken browser global.

## Files

- `lib.js` - the units, the cost, the month, the comparison and the savings, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/cost.test.mjs` - the suite.

## License

MIT, Amer Karim.