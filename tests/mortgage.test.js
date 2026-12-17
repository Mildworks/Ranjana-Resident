/* ==========================================================================
   RANJANA RESIDENT — tests for the illustrative mortgage calculation
   Run: npm test   (uses the built-in Node test runner, no dependencies)
   ========================================================================== */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { simulate } = require('../js/lib/amortization.js');

const near = (actual, expected, tolerance = 1) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${expected} ± ${tolerance}, got ${actual}`);

test('The Mist at 20% DP, 8% p.a., 15 years matches the annuity formula', () => {
  const r = simulate({ price: 1750000000, dpPercent: 20, annualRate: 8, years: 15 });
  // Independent hand calculation:
  // P = 1,400,000,000 ; r = 0.08/12 ; n = 180
  const P = 1400000000, rMonthly = 0.08 / 12, n = 180;
  const expected = (P * rMonthly * Math.pow(1 + rMonthly, n)) / (Math.pow(1 + rMonthly, n) - 1);

  near(r.dpAmount, 350000000, 0.01);
  near(r.principal, 1400000000, 0.01);
  near(r.monthly, expected, 0.01);
  near(r.monthly, 13379129, 2000); // sanity band around Rp 13,38 million
  near(r.totalPayment, expected * 180, 2);
  near(r.totalInterest, expected * 180 - P, 2);
  assert.equal(r.months, 180);
});

test('0% interest uses simple division of the principal', () => {
  const r = simulate({ price: 1250000000, dpPercent: 20, annualRate: 0, years: 15 });
  assert.equal(r.principal, 1000000000);
  near(r.monthly, 1000000000 / 180, 0.001);
  near(r.totalPayment, 1000000000, 0.001);
  near(r.totalInterest, 0, 0.001);
});

test('Tenor is capped at 15 years (180 months) and floored at 1 year', () => {
  assert.equal(simulate({ price: 1750000000, years: 30 }).months, 180);
  assert.equal(simulate({ price: 1750000000, years: 99 }).years, 15);
  assert.equal(simulate({ price: 1750000000, years: 0 }).years, 1);
  assert.equal(simulate({ price: 1750000000, years: -4 }).years, 1);
});

test('Down payment percentage changes principal and instalment in the right direction', () => {
  const low = simulate({ price: 1750000000, dpPercent: 10, annualRate: 8, years: 15 });
  const mid = simulate({ price: 1750000000, dpPercent: 20, annualRate: 8, years: 15 });
  const high = simulate({ price: 1750000000, dpPercent: 50, annualRate: 8, years: 15 });

  assert.ok(low.monthly > mid.monthly && mid.monthly > high.monthly);
  near(low.principal, 1575000000, 0.01);
  near(mid.principal, 1400000000, 0.01);
  near(high.principal, 875000000, 0.01);
  near(high.dpAmount, 875000000, 0.01);
});

test('A 100% down payment produces no loan and no instalment', () => {
  const r = simulate({ price: 2450000000, dpPercent: 100, annualRate: 8, years: 15 });
  assert.equal(r.principal, 0);
  assert.equal(r.monthly, 0);
  assert.equal(r.totalInterest, 0);
});

test('Every collection returns finite, positive figures across the input range', () => {
  const prices = [1250000000, 1750000000, 2450000000];
  for (const price of prices) {
    for (const dpPercent of [0, 10, 20, 35, 50]) {
      for (const annualRate of [0, 4.5, 8, 12]) {
        for (const years of [1, 5, 10, 15]) {
          const r = simulate({ price, dpPercent, annualRate, years });
          assert.ok(Number.isFinite(r.monthly) && r.monthly > 0);
          assert.ok(Number.isFinite(r.totalPayment) && r.totalPayment >= r.principal - 0.01);
          assert.ok(r.totalInterest >= -0.01);
          assert.equal(r.months, years * 12);
        }
      }
    }
  }
});

test('Shorter tenor means a higher instalment but lower total interest', () => {
  const short = simulate({ price: 2450000000, dpPercent: 20, annualRate: 8, years: 5 });
  const long = simulate({ price: 2450000000, dpPercent: 20, annualRate: 8, years: 15 });
  assert.ok(short.monthly > long.monthly);
  assert.ok(short.totalInterest < long.totalInterest);
});

test('Out-of-range and malformed inputs are clamped, never NaN', () => {
  const r = simulate({ price: 1750000000, dpPercent: 150, annualRate: -3, years: 'abc' });
  assert.equal(r.dpPercent, 100);
  assert.equal(r.annualRate, 0);
  assert.equal(r.years, 15);
  assert.ok(Number.isFinite(r.monthly));
});
