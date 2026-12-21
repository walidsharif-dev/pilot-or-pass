/** A fictional replacement-cost model. All cash arithmetic is in integer cents. */
export const months = 36;

export const baseline = Object.freeze({
  moves: 1000, current: 6, proposed: 2, fixed: 1500, upfront: 60000
});

export const fields = Object.freeze([
  {key: 'moves', label: 'Monthly moves', max: 1000000},
  {key: 'current', label: 'Current cost / move', max: 100000},
  {key: 'proposed', label: 'Robot cost / move', max: 100000},
  {key: 'fixed', label: 'Extra overhead / month', max: 100000000},
  {key: 'upfront', label: 'Upfront investment', max: 1000000000}
]);

/** Parse complete, non-negative decimal values. Never interpret a blank field as zero. */
export function readInputs(raw) {
  const errors = {};
  const values = {};
  for (const {key, max} of fields) {
    const value = raw?.[key];
    const s = typeof value === 'number' || typeof value === 'string' ? String(value).trim() : '';
    const format = key === 'moves' ? /^\d+$/ : /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/;
    if (!format.test(s)) {
      errors[key] = key === 'moves'
        ? 'Use a whole number of moves, zero or more.'
        : 'Use a non-negative amount with up to two decimal places.';
    } else if (Number(s) > max) {
      errors[key] = 'Maximum ' + max.toLocaleString('en-AU') + '.';
    } else {
      values[key] = Number(s);
    }
  }
  return {errors, values};
}

// Minimum whole moves covering a non-negative amount. Non-positive savings
// per move have special interpretations at zero spend, exposed by volumeRule.
function minimumVolume(amount, margin) {
  if (amount === 0) return 0;
  return margin > 0 ? Math.ceil(amount / margin) : null;
}

export function analyse(raw) {
  const {values, errors} = readInputs(raw);
  if (Object.keys(errors).length) return {errors, result: null};
  const cents = n => Math.round(n * 100);
  const margin = cents(values.current) - cents(values.proposed);
  const fixed = cents(values.fixed);
  const upfront = cents(values.upfront);
  const net = margin * values.moves - fixed;
  const cash = Array.from({length: months + 1}, (_, m) => (net * m - upfront || 0) / 100);
  const result = {
    ...values,
    margin: margin / 100,
    net: net / 100,
    operatingVolume: minimumVolume(fixed, margin),
    recoveryVolume: minimumVolume(fixed * months + upfront, margin * months),
    volumeRule: margin < 0 ? 'zero-only' : margin === 0 ? 'all' : 'minimum',
    payback: upfront === 0 ? 0 : net > 0 ? upfront / net : null,
    recoveryMonth: upfront === 0 ? 0 : net > 0 ? Math.ceil(upfront / net) : null,
    cash
  };
  return {errors, result};
}

/** Copy the full comparison case, changing only its integer demand. */
export function stressCase(base, proportion = 0.7) {
  if (!(Number.isFinite(proportion) && proportion >= 0 && proportion <= 1)) {
    throw new RangeError('Demand proportion must lie between zero and one.');
  }
  const {values, errors} = readInputs(base);
  if (Object.keys(errors).length) throw new RangeError('Invalid base case.');
  // The built-in 30% cut must round a true half-move upwards. For example,
  // 45 * 0.7 is represented just below 31.5 in binary floating point.
  const scaled = proportion === 0.7 ? values.moves * 7 / 10 : values.moves * proportion;
  return {...values, moves: Math.round(scaled)};
}
