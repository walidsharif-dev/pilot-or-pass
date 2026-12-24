import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { baseline, fields, months, readInputs, analyse, stressCase } from './engine.mjs';

function scenario(changes = {}) {
  const {result, errors} = analyse({...baseline, ...changes});
  assert.deepEqual(errors, {});
  return result;
}

test('baseline separates operating and 36-month recovery thresholds', () => {
  const r = scenario();
  assert.equal(r.net, 2500);
  assert.equal(r.operatingVolume, 375);
  assert.equal(r.recoveryVolume, 792);
  assert.equal(r.payback, 24);
  assert.equal(r.recoveryMonth, 24);
  assert.equal(r.cash.length, 37);
  assert.equal(r.cash[0], -60000);
  assert.equal(r.cash[23], -2500);
  assert.equal(r.cash[24], 0);
  assert.equal(r.cash[36], 30000);
  assert.equal(scenario({moves: 791}).cash[36], -96);
  assert.equal(scenario({moves: 792}).cash[36], 48);
});

test('300 moves produces a loss, 375 breaks even on operating cost only', () => {
  const quiet = scenario({moves: 300});
  assert.equal(quiet.net, -300);
  assert.equal(quiet.cash[36], -70800);
  assert.equal(quiet.payback, null);
  assert.equal(quiet.recoveryMonth, null);
  const flat = scenario({moves: 375});
  assert.equal(flat.net, 0);
  assert.equal(flat.payback, null);
  assert.ok(flat.cash.every(d => d === -60000));
});

test('zero or negative saving per move cannot cover a positive fixed cost', () => {
  for (const proposed of [6, 6.01, 8]) {
    const r = scenario({proposed});
    assert.equal(r.operatingVolume, null);
    assert.equal(r.recoveryVolume, null);
    assert.equal(r.payback, null);
  }
  const equal = scenario({proposed: 6, fixed: 0});
  assert.equal(equal.operatingVolume, 0);
  assert.equal(equal.volumeRule, 'all');
  assert.equal(equal.recoveryVolume, null);
  const worse = scenario({proposed: 7, fixed: 0});
  assert.equal(worse.operatingVolume, 0);
  assert.equal(worse.volumeRule, 'zero-only');
  assert.equal(worse.net, -1000);
});

test('zero setup does not erase a monthly loss', () => {
  const positive = scenario({upfront: 0});
  assert.equal(positive.payback, 0);
  assert.equal(positive.cash[0], 0);
  assert.equal(positive.recoveryVolume, 375);
  const negative = scenario({upfront: 0, moves: 300});
  assert.equal(negative.cash[36], -10800);
  assert.equal(negative.net, -300);
  const allZero = scenario({upfront: 0, moves: 0, fixed: 0});
  assert.ok(allZero.cash.every(x => Object.is(x, 0)));
});

test('beyond the chart, exact ratio and month-end recovery are distinct', () => {
  const r = scenario({moves: 750});
  assert.equal(r.payback, 40);
  assert.equal(r.cash[36], -6000);
  const frac = scenario({upfront: 90000.01});
  assert.ok(frac.payback > 36);
  assert.equal(frac.recoveryMonth, 37);
  assert.equal(frac.cash[36], -0.01);
});

test('money rounds at input to cents and thresholds round up to whole moves', () => {
  const r = scenario({current: '0.30', proposed: '.10', fixed: 0.61, upfront: '1.23', moves: 5});
  assert.equal(r.margin, 0.20);
  assert.equal(r.net, 0.39);
  assert.equal(r.operatingVolume, 4);
  assert.equal(r.recoveryMonth, 4);
  assert.equal(r.cash[3], -0.06);
  assert.equal(r.cash[4], 0.33);
});

test('invalid edits are never coerced to zero, infinity or a stale result', () => {
  for (const {key, max} of fields) {
    for (const v of [NaN, -1, Infinity, '', '   ', null, undefined, [], {}, '1e3', 'abc', '1,000', max + 1, '0.123']) {
      const {result, errors} = analyse({...baseline, [key]: v});
      assert.equal(result, null);
      assert.ok(errors[key]);
    }
  }
  assert.ok(readInputs({...baseline, moves: '5.7'}).errors.moves);
  assert.equal(Object.keys(readInputs({}).errors).length, fields.length);
});

test('stress test changes demand without mutating the source assumptions', () => {
  const base = {...baseline, fixed: 1100, moves: 1001};
  const stress = stressCase(base);
  assert.deepEqual(stress, {...base, moves: 701});
  assert.equal(base.moves, 1001);
  assert.equal(stressCase(base, 0).moves, 0);
  assert.deepEqual(stressCase(base, 1), base);
  assert.equal(stressCase({...base, moves: 45}).moves, 32);
  assert.throws(() => stressCase(base, -0.1), RangeError);
  assert.throws(() => stressCase({}), RangeError);
});

test('whole-move thresholds straddle both inequalities across varied synthetic cases', () => {
  for (const fixed of [0, 0.03, 1, 500, 10000]) {
    for (const margin of [0.5, 1, 1.21, 4.11, 10]) {
      const sample = {fixed, current: margin, proposed: 0, upfront: 35000.23};
      const r = scenario(sample);
      const operating = scenario({...sample, moves: r.operatingVolume});
      const recovery = scenario({...sample, moves: r.recoveryVolume});
      assert.ok(operating.net >= 0);
      assert.ok(recovery.cash[months] >= 0);
      if (r.operatingVolume > 0) {
        assert.ok(scenario({...sample, moves: r.operatingVolume - 1}).net < 0);
      }
      assert.ok(scenario({...sample, moves: r.recoveryVolume - 1}).cash[months] < 0);
    }
  }
});

test('A 30% demand cut turns a 24-month payback into a shortfall at month 36', () => {
  const stress = scenario(stressCase(baseline));
  assert.equal(stress.moves, 700);
  assert.equal(stress.net, 1300);
  assert.equal(stress.cash[months], -13200);
  assert.equal(stress.recoveryMonth, 47);
  assert.equal(stress.recoveryVolume, 792);
  assert.equal(baseline.moves, 1000);
});
