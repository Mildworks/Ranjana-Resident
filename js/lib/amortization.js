/* ==========================================================================
   RANJANA RESIDENT — illustrative annuity calculator (pure functions)
   UMD wrapper: browser global (RR.amortization) and Node require().
   Formula: M = P × r × (1 + r)^n / ((1 + r)^n − 1), where
     P = loan principal after down payment
     r = monthly interest rate (annual rate / 12 / 100)
     n = number of monthly instalments (years × 12, max 180)
   At 0% interest: M = P / n
   ========================================================================== */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RR = root.RR || {};
    root.RR.amortization = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LIMITS = {
    dpPercent: { min: 0, max: 100 },
    annualRate: { min: 0, max: 30 },
    years: { min: 1, max: 15 }
  };

  function toNumber(value, fallback) {
    var n = typeof value === 'number' ? value : parseFloat(String(value).replace(',', '.'));
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * Run a full mortgage simulation.
   * @param {{price:number, dpPercent?:number, annualRate?:number, years?:number}} input
   */
  function simulate(input) {
    var price = Math.max(0, toNumber(input.price, 0));
    var dpPercent = clamp(toNumber(input.dpPercent, 20), LIMITS.dpPercent.min, LIMITS.dpPercent.max);
    var annualRate = clamp(toNumber(input.annualRate, 8), LIMITS.annualRate.min, LIMITS.annualRate.max);
    var years = clamp(Math.round(toNumber(input.years, 15)), LIMITS.years.min, LIMITS.years.max);

    var dpAmount = price * (dpPercent / 100);
    var principal = price - dpAmount;
    var months = years * 12;
    var monthlyRate = annualRate / 100 / 12;
    var monthly;

    if (principal <= 0) {
      monthly = 0;
    } else if (monthlyRate === 0) {
      monthly = principal / months;
    } else {
      var growth = Math.pow(1 + monthlyRate, months);
      monthly = (principal * monthlyRate * growth) / (growth - 1);
    }

    var totalPayment = monthly * months;

    return {
      price: price,
      dpPercent: dpPercent,
      dpAmount: dpAmount,
      principal: principal,
      annualRate: annualRate,
      monthlyRate: monthlyRate,
      years: years,
      months: months,
      monthly: monthly,
      totalPayment: totalPayment,
      totalInterest: totalPayment - principal
    };
  }

  return { simulate: simulate, clamp: clamp, LIMITS: LIMITS };
});
