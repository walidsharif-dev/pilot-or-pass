import { analyse, months, baseline, fields, stressCase } from './engine.mjs';

const names = ['Baseline', 'Alternative'];
const palette = ['#60c9ff', '#ffc16b'];
const number = new Intl.NumberFormat('en-AU', {maximumFractionDigits: 2});
const whole = new Intl.NumberFormat('en-AU', {maximumFractionDigits: 0});
const money = n => (n < 0 ? '−' : '') + 'A$' + number.format(Math.abs(n));
const moneySigned = n => (n > 0 ? '+' : '') + money(n);

function volume(r) {
  if (r.operatingVolume === null) return 'No volume';
  if (r.volumeRule === 'zero-only') return '0 only';
  if (r.volumeRule === 'all') return 'Any volume';
  return whole.format(r.operatingVolume) + (r.operatingVolume === 1 ? ' move' : ' moves');
}

function payback(r) {
  if (!r.upfront) return 'No outlay';
  if (r.payback === null) return 'No payback';
  // Avoid rounding across a cash recovery boundary such as 36.000004 months.
  const nearest = Math.round(r.payback);
  const printed = number.format(r.payback);
  const value = r.payback < 0.01 ? '&lt;0.01' :
    r.payback !== nearest && printed === number.format(nearest) ?
      (r.payback > nearest ? '&gt;' : '&lt;') + printed : printed;
  return value + ' mo' + (r.payback > months ? '<small>Beyond chart</small>' : '');
}

function caseInsight(r) {
  if (r.recoveryVolume === null) {
    return 'More moves cannot close the gap. The robot needs a lower cost per move to cover the extra spend.';
  }
  if (r.volumeRule === 'zero-only') {
    return 'Each move loses money. Only an idle fleet avoids a loss.';
  }
  if (r.volumeRule === 'all') {
    return 'All volumes leave costs unchanged. This case has no financial upside.';
  }
  if (r.recoveryVolume === 0) {
    return 'There is no fixed spend. Every move saves ' + money(r.margin) + '.';
  }
  const delta = r.moves - r.recoveryVolume;
  const count = value => whole.format(value) + (value === 1 ? ' move' : ' moves');
  return `At least <strong>${count(r.recoveryVolume)} per month</strong> ${r.recoveryVolume === 1 ? 'is' : 'are'} needed to cover all costs by month ${months}. ` +
    (delta >= 0 ? `Losing ${count(delta + 1)} a month would put this case below that threshold.` :
      `This case falls short by ${count(-delta)} a month.`);
}

function entryRow({key, label, max}) {
  const hasDollar = key !== 'moves';
  return `<tr><th scope="row">${label}</th>${names.map((name, i) => `<td>
    <label class="pp-entry">${hasDollar ? '<span aria-hidden="true">$</span>' : ''}
      <input type="text" inputmode="${hasDollar ? 'decimal' : 'numeric'}" autocomplete="off"
        id="pp-${i}-${key}" data-case="${i}" data-field="${key}"
        aria-label="${name} ${label}${hasDollar ? ' in AUD' : ''}"
        title="Maximum ${number.format(max)}${hasDollar ? ' AUD' : ' moves'}">
    </label></td>`).join('')}</tr>`;
}

function seriesName(i) {
  return `<span class="pp-key pp-c${i}">${names[i]}</span>`;
}

function frame() {
  return `<section class="pp" aria-label="Fictional harbour trial">
  <article class="pp-inputs">
    <div class="pp-top">
      <h2>Trial assumptions</h2>
      <button id="pp-reset" type="button"><svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 3v6h6M3 9a7 7 0 1 1 2 6"/></svg>Reset</button>
    </div>
    <table aria-label="Edit both scenarios">
      <thead><tr><th scope="col">Fictional AUD</th><th scope="col">${seriesName(0)}</th><th scope="col">${seriesName(1)}</th></tr></thead>
      <tbody>${fields.map(entryRow).join('')}</tbody>
    </table>
    <div id="pp-errors" role="alert"></div>
    <div class="pp-actions">
      <button id="pp-stress" type="button" title="Copy the baseline and cut monthly moves by 30%">Cut demand 30%</button>
      <button id="pp-quiet" type="button" title="Try exactly 300 monthly moves in the alternative">Try 300 moves</button>
      <button id="pp-copy" type="button">Copy baseline</button>
    </div>
    <p class="pp-hint">These shortcuts copy baseline costs to the alternative. You can also edit each column directly.</p>
    <table class="pp-metrics" aria-label="Results comparing the two cases">
      <thead><tr><th scope="col">Results</th><th scope="col">${seriesName(0)}</th><th scope="col">${seriesName(1)}</th></tr></thead>
      <tbody id="pp-results" aria-live="polite"></tbody>
    </table>
  </article>
  <article class="pp-chart">
    <div class="pp-top">
      <h2>Cumulative cash flow</h2><span class="pp-horizon">36 months</span>
    </div>
    <div class="pp-totals">
      ${names.map((_, i) => `<div>${seriesName(i)}<strong id="pp-out-${i}">—</strong></div>`).join('')}
    </div>
    <div class="pp-plot" id="pp-plot" role="img" aria-label="Cumulative cash flow by month"></div>
    <label class="pp-time" for="pp-month"><span id="pp-current">Month 36</span>
      <input type="range" id="pp-month" min="0" max="36" step="1" value="36" aria-label="Inspect cash flow at month">
    </label>
    <div class="pp-insight" id="pp-insight"></div>
  </article>
  <details class="pp-method">
    <summary>Inspect the arithmetic and trial assumptions</summary>
    <div id="pp-maths"></div>
    <p>A move is one completed container transfer. Both methods handle the same volume within each case. Extra overhead is the additional monthly fixed cost of the robot option. A positive figure means cash saved by replacing the current method. The model deducts setup at month zero and credits equal net savings at each month-end.</p>
    <p>Operating break-even is the smallest whole monthly volume that covers the extra overhead. Simple payback divides the outlay by positive monthly savings. A ring on the zero line marks that ratio if it falls within 36 months. For fractional payback, cash recovers at the next month-end. Zero upfront cost means there is no investment to recover, even when operations lose money.</p>
    <p>These fictional figures exclude financing, tax, discounting, inflation, ramp-up, resale and unexpected downtime. Before backing a pilot, log completed moves and actual labour, energy and support costs on comparable shifts, including idle time and interventions. Recheck the cost gap and monthly volume against the recovery threshold.</p>
  </details>
  </section>`;
}

function arithmetic(r, i) {
  if (!r) return `<div><h3>${names[i]}</h3>Check the highlighted inputs.</div>`;
  const net = money(r.net);
  const recovery = r.recoveryMonth ? `First non-negative month-end: ${whole.format(r.recoveryMonth)}.` : '';
  return `<div><h3>${seriesName(i)}</h3>
    <p><strong>Savings per move</strong> ${money(r.current)} − ${money(r.proposed)} = ${money(r.margin)}</p>
    <p><strong>Net per month</strong> ${whole.format(r.moves)} × (${money(r.margin)}) − ${money(r.fixed)} = ${net}</p>
    <p><strong>Operating break-even</strong> ${r.margin > 0 ? `${money(r.fixed)} ÷ ${money(r.margin)}, rounded up = ` : ''}${volume(r)}</p>
    <p><strong>Simple payback</strong> ${r.payback ? `${money(r.upfront)} ÷ ${net} ≈ ` : ''}${payback(r)}. ${recovery}</p>
    <p><strong>Month 36</strong> 36 × (${net}) − ${money(r.upfront)} = ${money(r.cash[months])}</p>
  </div>`;
}

function tickLabel(value) {
  const absolute = Math.abs(value);
  const [scale, suffix] = absolute >= 1e12 ? [1e12, 'T'] : absolute >= 1e9 ? [1e9, 'B'] :
    absolute >= 1e6 ? [1e6, 'M'] : absolute >= 1000 ? [1000, 'k'] : [1, ''];
  return (value < 0 ? '−' : '') + '$' + number.format(absolute / scale) + suffix;
}

function makePlot(results, month, width) {
  const series = results.filter(Boolean);
  if (!series.length) return {html: '<p>Correct the highlighted amounts to compare cash flow.</p>'};
  const values = [0, ...series.flatMap(r => [r.cash[0], r.cash[months]])];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 2;
  const base = 10 ** Math.floor(Math.log10(span / 4));
  const multiples = base < 0.1 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10];
  const step = Math.max(0.01, multiples.find(k => k * base >= span / 4) * base);
  const bottom = hi === lo ? -1 : Math.floor(lo / step);
  const top = hi === lo ? 1 : Math.ceil(hi / step);
  const ticks = Array.from({length: top - bottom + 1}, (_, i) => (i + bottom) * step);
  const left = Math.max(...ticks.map(n => tickLabel(n).length)) * 7 + 14;
  const height = width < 390 ? 222 : 249;
  const right = width - 14;
  const x = m => left + (right - left) * m / months;
  const y = value => 14 + (top - value / step) / (top - bottom) * (height - 49);
  const xTicks = width < 400 ? [0, 12, 24, 36] : [0, 6, 12, 18, 24, 30, 36];
  const overlap = results[0] && results[1] && results[0].cash[0] === results[1].cash[0] && results[0].cash[months] === results[1].cash[months];
  const lines = results.map((r, i) => {
    if (!r) return '';
    const path = r.cash.map((v, m) => (m ? 'L' : 'M') + x(m) + ' ' + y(v)).join(' ');
    return `<path d="${path}L${right} ${y(0)}H${left}Z" fill="url(#pp-fill-${i})"/>
      <path d="${path}" fill="none" stroke="${palette[i]}" stroke-width="${i ? 2.5 : 3}" ${i ? 'stroke-dasharray="6 5"' : ''}/>
      ${r.payback > 0 && r.payback <= months ? `<circle cx="${x(r.payback)}" cy="${y(0)}" r="4" stroke="${palette[i]}" stroke-width="2" fill="#0b1827"/>` : ''}`;
  });
  const marks = results.map((r, i) => r ? `<g fill="${palette[i]}">
    <circle cx="${x(month)}" cy="${y(r.cash[month])}" r="${i ? 8 : 10}" opacity=".16"/>
    <circle cx="${x(month)}" cy="${y(r.cash[month])}" r="${i ? 4 : 5}" stroke="#081726" stroke-width="1.5"/>
    </g>` : '');
  const html = `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" width="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>${palette.map((c, i) => `<linearGradient id="pp-fill-${i}" x1="0" x2="1" y1="0" y2="0"><stop stop-color="${c}" stop-opacity=".04"/><stop offset="1" stop-color="${c}" stop-opacity=".17"/></linearGradient>`).join('')}</defs>
    ${xTicks.map(m => `<line x1="${x(m)}" x2="${x(m)}" y1="13" y2="${height - 35}" stroke="#213748" stroke-dasharray="2 4"/>
      <text x="${x(m)}" y="${height - 12}" text-anchor="middle">${m}</text>`).join('')}
    ${ticks.map(n => `<line x1="${left}" x2="${right}" y1="${y(n)}" y2="${y(n)}" stroke="${n === 0 ? '#7895a7' : '#263d50'}" />
      <text x="${left - 10}" y="${y(n) + 4}" text-anchor="end">${tickLabel(n)}</text>`).join('')}
    ${lines.join('')}
    <line x1="${x(month)}" x2="${x(month)}" y1="8" y2="${height - 30}" stroke="#e0edf7" opacity=".5" stroke-dasharray="3 4"/>
    ${marks.join('')}
  </svg>${overlap ? '<small>Identical cash flows. Both paths coincide.</small>' : ''}`;
  return {html, left, right};
}

export function mount(root) {
  root.innerHTML = frame();
  const pick = selector => root.querySelector(selector);
  const input = (i, key) => pick(`#pp-${i}-${key}`);
  const plot = pick('#pp-plot');
  const scrubber = pick('#pp-month');
  const shortcuts = [...root.querySelectorAll('.pp-actions button')];
  const apply = (i, data) => fields.forEach(({key}) => { input(i, key).value = data[key]; });
  const read = i => Object.fromEntries(fields.map(({key}) => [key, input(i, key).value]));
  let cases = [];
  let boundaries;
  let renderedWidth;
  const plotWidth = () => Math.max(220, plot.clientWidth);
  function showMonth() {
    const m = Number(scrubber.value);
    const label = `Month ${m}`;
    pick('#pp-current').textContent = label;
    const brief = cases.map((r, i) => {
      const amount = r ? moneySigned(r.cash[m]) : '—';
      const output = pick('#pp-out-' + i);
      output.textContent = amount;
      output.classList.toggle('pp-long', amount.length > 10);
      return names[i] + ' ' + amount;
    }).join(', ');
    scrubber.setAttribute('aria-valuetext', label + ', ' + brief);
    plot.setAttribute('aria-label', `Cumulative cash flow over ${months} months. ${label}, ${brief}. Use the slider to inspect each month.`);
    renderedWidth = plotWidth();
    boundaries = makePlot(cases, m, renderedWidth);
    plot.innerHTML = boundaries.html;
  }

  function refresh() {
    const invalid = [];
    cases = names.map((name, i) => {
      const {result, errors} = analyse(read(i));
      for (const {key, label} of fields) {
        const el = input(i, key);
        if (errors[key]) {
          const id = 'pp-err-' + i + '-' + key;
          invalid.push(`<p id="${id}">${name}, ${label.toLowerCase()}. ${errors[key]}</p>`);
          el.setAttribute('aria-invalid', 'true');
          el.setAttribute('aria-describedby', id);
        } else {
          el.removeAttribute('aria-invalid');
          el.removeAttribute('aria-describedby');
        }
      }
      return result;
    });
    pick('#pp-errors').innerHTML = invalid.join('');
    shortcuts.forEach(button => { button.disabled = !cases[0]; });
    const rows = [
      ['Monthly net savings', r => moneySigned(r.net)],
      ['Operating break-even', volume],
      ['Simple payback', payback]
    ];
    pick('#pp-results').innerHTML = rows.map(([label, format]) => `<tr><th scope="row">${label}</th>${cases.map(r => `<td>${r ? format(r) : '—'}</td>`).join('')}</tr>`).join('');
    pick('#pp-maths').innerHTML = cases.map(arithmetic).join('');
    const chosen = cases[0] || cases[1];
    pick('#pp-insight').innerHTML = chosen ? `<h3>${cases[0] ? 'Baseline' : 'Alternative'} recovery threshold</h3><p>${caseInsight(chosen)}</p>` : '';
    showMonth();
  }

  function reset() {
    apply(0, baseline);
    apply(1, stressCase(baseline, 0.75));
    scrubber.value = months;
    refresh();
  }
  pick('#pp-reset').addEventListener('click', reset);
  shortcuts.forEach(button => button.addEventListener('click', () => {
    const base = read(0);
    const next = stressCase(base, button.id === 'pp-stress' ? 0.7 : 1);
    if (button.id === 'pp-quiet') next.moves = 300;
    apply(1, next);
    scrubber.value = months;
    refresh();
  }));
  root.querySelectorAll('.pp-entry input').forEach(el => el.addEventListener('input', refresh));
  scrubber.addEventListener('input', showMonth);
  function inspect(event) {
    if (!boundaries?.right) return;
    const {left, right} = boundaries;
    const offset = event.clientX - plot.getBoundingClientRect().left;
    const value = Math.min(months, Math.max(0, Math.round((offset - left) * months / (right - left))));
    if (Number(scrubber.value) !== value) {
      scrubber.value = value;
      showMonth();
    }
  }
  plot.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    plot.setPointerCapture(event.pointerId);
    inspect(event);
  });
  plot.addEventListener('pointermove', event => {
    if (plot.hasPointerCapture(event.pointerId)) inspect(event);
  });
  reset();
  if ('ResizeObserver' in window) {
    // Changing the SVG aspect ratio can also resize its container vertically.
    // Defer writes until the next frame and ignore height-only notifications.
    let pending = false;
    const observer = new ResizeObserver(() => {
      if (!plot.isConnected) return observer.disconnect();
      if (pending || plotWidth() === renderedWidth) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        if (!plot.isConnected) return observer.disconnect();
        if (plotWidth() !== renderedWidth) showMonth();
      });
    });
    observer.observe(plot);
  }
}
