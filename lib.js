// Amer Karim Electricity Cost - what an appliance uses in units and what those units cost (no DOM)
(function (root) {
  'use strict';

  var JOULES_PER_KWH = 3600000;

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // One kilowatt hour is the energy of a thousand watts for an hour.
  function kwh(powerWatts, hours) {
    return positive(powerWatts, 'القدرة') / 1000 * positive(hours, 'عدد الساعات');
  }

  function joulesToKwh(joules) {
    return num(joules, 'الطاقة بالجول') / JOULES_PER_KWH;
  }

  function kwhToJoules(units) {
    return num(units, 'عدد الوحدات') * JOULES_PER_KWH;
  }

  // What those units cost at the tariff, which is the price of one kilowatt hour.
  function costOf(powerWatts, hours, tariff) {
    return kwh(powerWatts, hours) * num(tariff, 'سعر الوحدة');
  }

  // The same appliance used every day for a month.
  function monthly(powerWatts, hoursPerDay, days, tariff) {
    var units = kwh(powerWatts, positive(hoursPerDay, 'ساعات الاستخدام في اليوم') * positive(days, 'عدد الأيام'));
    return {
      units: units,
      cost: units * num(tariff, 'سعر الوحدة'),
      hours: positive(hoursPerDay, 'ساعات الاستخدام في اليوم') * positive(days, 'عدد الأيام')
    };
  }

  // Several appliances in one month, biggest first, which is the order a question asks for.
  function compare(appliances, days, tariff) {
    if (!Array.isArray(appliances) || appliances.length === 0) throw new Error('اكتب الأجهزة');
    var d = positive(days, 'عدد الأيام');
    var t = num(tariff, 'سعر الوحدة');
    var rows = appliances.map(function (item, i) {
      if (!item || typeof item !== 'object') throw new Error('الجهاز ' + (i + 1) + ' مش مكتوب صح');
      var month = monthly(item.powerWatts, item.hoursPerDay, d, t);
      return {
        name: item.name || ('جهاز ' + (i + 1)),
        powerWatts: Number(item.powerWatts),
        units: month.units,
        cost: month.cost
      };
    });
    rows.sort(function (x, y) { return y.cost - x.cost; });
    return {
      days: d,
      tariff: t,
      totalUnits: rows.reduce(function (sum, r) { return sum + r.units; }, 0),
      totalCost: rows.reduce(function (sum, r) { return sum + r.cost; }, 0),
      rows: rows
    };
  }

  // What a more efficient appliance saves over the same month.
  function savings(oldWatts, newWatts, hoursPerDay, days, tariff) {
    var before = monthly(oldWatts, hoursPerDay, days, tariff);
    var after = monthly(newWatts, hoursPerDay, days, tariff);
    if (after.units > before.units) throw new Error('الجهاز الجديد مش بيوفّر: بيستهلك أكتر');
    return {
      unitsSaved: before.units - after.units,
      costSaved: before.cost - after.cost,
      before: before,
      after: after
    };
  }

  var api = {
    JOULES_PER_KWH: JOULES_PER_KWH,
    kwh: kwh,
    joulesToKwh: joulesToKwh,
    kwhToJoules: kwhToJoules,
    costOf: costOf,
    monthly: monthly,
    compare: compare,
    savings: savings
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ElectricityCost = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);