/* Loan hub demo. Every borrower, property and number below is made up. */
{
  const STAGES = [['New lead', '#d6a700'], ['Follow up', '#d9742b'], ['Term sheet', '#4a55e0'], ['Closing', '#3f9b57'], ['Funded', '#16181d']];
  const TYPES = [['Apartments', '#d6a700'], ['Industrial', '#4a55e0'], ['Office', '#c2491d'], ['Retail', '#1a9aa0']];
  const REGIONS = { North: ['Sacramento', 'Oakland', 'Davis', 'Stockton', 'Tracy'], South: ['Riverside', 'Ontario', 'Pomona', 'Long Beach', 'Anaheim'] };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const LIMITS = { ltv: 70, dscr: 1.25, dy: 8 }, NOW = 11, FEE = .0175;
  const FUNDED = 4, sum = (a, f) => a.reduce((t, d) => t + f(d), 0);

  /* open deals: name, city, type, stage, loan $k, value $k, income $k, rate %, amortization */
  const OPEN = [
    ['Juniper Court', 'Sacramento', 'Apartments', 0, 3400, 5400, 362, 6.4, 30],
    ['Dockside 12', 'Stockton', 'Industrial', 0, 5800, 7700, 490, 6.7, 30],
    ['Palm & Third', 'Riverside', 'Retail', 1, 1900, 3000, 204, 6.9, 25],
    ['Larkspur Flats', 'Davis', 'Apartments', 1, 4200, 6400, 415, 6.3, 30],
    ['Alder Works', 'Oakland', 'Office', 1, 3600, 4800, 304, 7.1, 25],
    ['Quarry Road', 'Ontario', 'Industrial', 2, 6500, 10200, 668, 6.5, 30],
    ['Mesa Terrace', 'Pomona', 'Apartments', 2, 2300, 3600, 238, 6.35, 30],
    ['Copper Yard', 'Tracy', 'Industrial', 3, 3800, 6000, 395, 6.45, 30],
    ['Harbor Row', 'Long Beach', 'Retail', 3, 2700, 4300, 288, 6.6, 25]
  ];
  /* funded loans: how many in each month, then sizes from a fixed seed so everyone sees the same year */
  const PER = [3, 2, 4, 2, 3, 4, 3, 2, 4, 3, 5, 2];
  const A = ['Willow', 'Cedar', 'Magnolia', 'Canyon', 'Orchard', 'Summit', 'Bayview', 'Mission', 'Sierra', 'Laurel', 'Foothill', 'Granite', 'Sycamore'];
  const B = { Apartments: ['Gardens', 'Lofts', 'Place'], Industrial: ['Depot', 'Logistics', 'Yard'], Office: ['Center', 'Exchange'], Retail: ['Plaza', 'Market'] };

  let deals, sel, next, view = 'overview', metric = 'volume', split = '', range = 12, type = '', region = '', q = '', pick = null;
  function seed() {
    let s = 41; const r = () => (s = s * 16807 % 2147483647) / 2147483647, of = a => a[Math.floor(r() * a.length)];
    deals = OPEN.map((d, id) => ({ id, name: d[0], city: d[1], type: d[2], stage: d[3], loan: d[4], value: d[5], noi: d[6], rate: d[7], am: d[8] }));
    let n = 0;
    PER.forEach((c, month) => { for (let i = 0; i < c; i++) {
      const t = TYPES[Math.floor(r() ** 1.25 * 4)][0], loan = Math.round((600 + r() * 2900) / 25) * 25, rate = 6 + Math.round(r() * 24) / 20;
      deals.push({ id: deals.length, name: A[n++ % A.length] + ' ' + of(B[t]), city: of(REGIONS[r() < .5 ? 'North' : 'South']), type: t, stage: FUNDED, month, day: month === NOW ? 3 + i * 9 : 2 + Math.floor(r() * 26), loan, value: Math.round(loan / (.52 + r() * .16) / 25) * 25, noi: Math.round(loan * (.098 + r() * .02)), rate, am: 30 });
    } });
    sel = 4; next = 1; q = type = region = split = ''; metric = 'volume'; range = 12; pick = null;
  }
  seed();

  const full = k => '$' + Math.round(k * 1000).toLocaleString('en-US');
  const money = k => k >= 1000 ? '$' + (k / 1000).toFixed(1) + 'M' : '$' + Math.round(k) + 'K';
  const where = d => REGIONS.North.includes(d.city) ? 'North' : 'South';
  const calc = d => {
    const m = d.rate / 1200, n = d.am * 12, pay = d.loan * m / (1 - (1 + m) ** -n) * 12;
    const ltv = d.loan / d.value * 100, dscr = d.noi / pay, dy = d.noi / d.loan * 100;
    return { pay, ltv, dscr, dy, pass: [ltv <= LIMITS.ltv, dscr >= LIMITS.dscr, dy >= LIMITS.dy] };
  };
  const good = d => calc(d).pass.every(Boolean);
  const maxLoan = d => {
    const m = d.rate / 1200, n = d.am * 12, k = m / (1 - (1 + m) ** -n) * 12;
    return Math.floor(Math.min(d.value * LIMITS.ltv / 100, d.noi / LIMITS.dscr / k, d.noi / LIMITS.dy * 100) / 50) * 50;
  };
  const seen = d => (!type || d.type === type) && (!region || where(d) === region);
  const funded = () => deals.filter(d => d.stage === FUNDED && d.month > NOW - range && seen(d));
  const open = () => deals.filter(d => d.stage < FUNDED && seen(d));
  const METRICS = { volume: ['Funded volume', d => d.loan, money], count: ['Loans funded', () => 1, v => String(v)], fees: ['Fees', d => d.loan * FEE, money] };

  const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  const opts = (a, first) => (first ? `<option value="">${first}</option>` : '') + a.map(x => `<option>${x}</option>`).join('');
  const el = id => document.getElementById(id);
  el('hub').innerHTML = `
    <div class="side"><strong>Loan Hub</strong><small>Sample data</small>
      <button type="button" data-view="overview">${icon('M4 20V10M10 20V4M16 20v-8M2 20h20')}Overview</button>
      <button type="button" data-view="loans">${icon('M3 8h18v11H3zM8 8V5h8v3M3 13h18')}Loans</button>
      <button type="button" id="hubReset" class="low">${icon('M4 4v6h6M4.5 15a8 8 0 1 0 1.5-8L4 10')}Reset</button></div>
    <div><div class="hub-top"><h4 id="hubTitle"></h4>
        <label for="hubRange" id="hubRangeLabel">Date range</label><select id="hubRange"><option value="12">Year to date</option><option value="6">Last 6 months</option><option value="3">Last 3 months</option></select>
        <button class="btn" id="hubAdd" type="button">Add a deal</button><span class="who"><b>N</b>Nathan</span></div>
      <div class="view"><div class="filters"><select id="hubType" aria-label="Property type">${opts(TYPES.map(t => t[0]), 'All property types')}</select><select id="hubRegion" aria-label="Region"><option value="">All of California</option><option value="North">Northern California</option><option value="South">Southern California</option></select><input type="search" id="hubSearch" placeholder="Find a deal" aria-label="Find a deal"></div>
        <div id="hubOverview">
          <div class="kpis" id="hubKpis"></div>
          <div class="two"><section class="box2"><header><h5>Monthly production</h5><span>Pick a bar to see its loans</span></header><div class="in">
              <div class="tabs"><div class="seg" id="hubMetric" role="group" aria-label="Measure">${Object.entries(METRICS).map(([k, m]) => `<button type="button" data-m="${k}">${m[0]}</button>`).join('')}</div><label for="hubSplit">Break down by</label><select id="hubSplit"><option value="">None</option><option value="type">Property type</option></select></div>
              <div class="chart" id="hubChart"></div><div class="key" id="hubKey"></div></div></section>
            <section class="box2"><header><h5>Pipeline by stage</h5><span>Requested dollars</span></header><div class="in"><p class="soon" id="hubSoon"></p><div class="stages" id="hubStages"></div></div></section></div>
          <section class="box2 list"><header><h5 id="hubListTitle"></h5><span id="hubListNote"></span></header><div class="scroll" tabindex="0" role="group" aria-label="Loan table"><table><thead><tr><th>Loan</th><th>Type</th><th>City</th><th>When</th><th class="n">Amount</th><th class="n">Rate</th></tr></thead><tbody id="hubRows"></tbody></table></div></section>
        </div>
        <div id="hubLoans"><div class="board" id="hubBoard"></div><section class="box2 panel" id="hubPanel" aria-label="Selected deal"></section>
          <p class="note">Drag a deal to another stage, or pick one and change its numbers. Limits: loan to value up to 70%, debt coverage of at least 1.25x, debt yield of at least 8%.</p></div>
      </div></div>`;

  /* overview */
  function overview() {
    const f = funded(), o = open(), vol = sum(f, d => d.loan);
    el('hubKpis').innerHTML = [['Funded volume', full(vol), `${f.length} loans, amount at funding`], ['Loans funded', f.length, f.length ? `${money(vol / f.length)} average size` : 'None in this period'], ['Origination revenue', full(vol * FEE), '1.75% fee on each loan'], ['Active pipeline', full(sum(o, d => d.loan)), `${o.length} open deals, ${o.filter(good).length} pass every check`]]
      .map(([t, v, n]) => `<div><span>${t}</span><b>${v}</b>${n}</div>`).join('');
    el('hubMetric').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === metric));
    chart(f); stages(o); list(f, o);
  }
  function chart(f) {
    const [title, val, fmt] = METRICS[metric], box = el('hubChart'), W = Math.max(280, box.clientWidth || 600), H = innerWidth < 760 ? 230 : 270;
    const L = 46, T = 14, Bt = 40, ms = MONTHS.map((_, i) => i).filter(i => i > NOW - range), band = (W - L) / ms.length;
    const data = ms.map(m => { const ds = f.filter(d => d.month === m); return { m, total: sum(ds, val), parts: TYPES.map(([t, c]) => [t, c, sum(ds.filter(d => d.type === t), val)]) }; });
    const max = Math.max(...data.map(d => d.total), metric === 'count' ? 4 : 1), raw = max / 4, p = 10 ** Math.floor(Math.log10(raw)), step = Math.max(metric === 'count' ? 1 : 0, [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= raw && (metric !== 'count' || x % 1 === 0)));
    const topV = Math.ceil(max / step) * step, y = v => T + (H - T - Bt) * (1 - v / topV), bw = Math.min(24, band * .62);
    const tick = v => v === 0 ? (metric === 'count' ? '0' : '$0') : metric === 'count' ? v : v >= 1000 ? '$' + +(v / 1000).toFixed(1) + 'M' : '$' + v + 'K';
    let s = `<svg viewBox="0 0 ${W} ${H}" style="height:${H}px" role="group" aria-label="${title} by month"><defs><pattern id="hubHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="#fff" opacity=".75"/></pattern></defs>`;
    for (let v = 0; v <= topV + step / 9; v += step) s += `<path class="g" d="M${L} ${y(v).toFixed(1)}H${W}"/><text x="${L - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${tick(+v.toFixed(6))}</text>`;
    const cap = (x, a, b, round) => { const h = Math.max(0, a - b), r = round ? Math.min(4, h) : 0; return `M${x} ${a}V${b + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${a}z`; };
    data.forEach((d, i) => {
      const x = L + band * i + (band - bw) / 2; let base = 0, m = '';
      if (split) { const ps = d.parts.filter(p => p[2]); ps.forEach(([, c, v], j) => { m += `<path class="m" fill="${c}" d="${cap(x, y(base) - (base ? 2 : 0), Math.min(y(base) - (base ? 2 : 0), y(base + v)), j === ps.length - 1)}"/>`; base += v; }); }
      else if (d.total) m = `<path class="m" fill="#e8cf43" d="${cap(x, y(0), y(d.total), true)}"/>`;
      if (d.m === NOW && d.total) m += `<path fill="url(#hubHatch)" d="${cap(x, y(0), y(d.total), true)}"/>`;
      s += `<g class="bar${pick && pick.m === d.m ? ' on' : ''}">${m}<text x="${x + bw / 2}" y="${H - 20}" text-anchor="middle">${ms.length > 6 && band < 34 ? MONTHS[d.m][0] : MONTHS[d.m]}</text>${d.m === NOW ? `<text x="${W}" y="${H - 3}" text-anchor="end">In progress</text>` : ''}<rect class="hit" x="${L + band * i}" y="${T}" width="${band}" height="${H - T - 16}" data-m="${d.m}" tabindex="0" role="button" aria-label="${MONTHS[d.m]}: ${fmt(d.total)}. Show loans"/></g>`;
    });
    box.innerHTML = s + '</svg><div class="tip" hidden></div>';
    const tip = box.querySelector('.tip');
    const show = r => { const d = data.find(x => x.m === +r.dataset.m); tip.innerHTML = `<b>${fmt(d.total)}</b>${MONTHS[d.m]}${d.m === NOW ? ', so far' : ''}` + (split ? d.parts.filter(p => p[2]).map(p => `<span><i style="background:${p[1]}"></i>${fmt(p[2])} ${p[0]}</span>`).join('') : ''); tip.hidden = false; const cx = +r.getAttribute('x') + band / 2, tw = tip.offsetWidth / 2; tip.style.left = Math.min(W - tw, Math.max(tw, cx)) + 'px'; tip.style.top = Math.max(tip.offsetHeight, y(d.total) - 8) + 'px'; };
    box.querySelectorAll('.hit').forEach(r => {
      r.addEventListener('pointerenter', () => show(r)); r.addEventListener('focus', () => show(r));
      r.addEventListener('pointerleave', () => tip.hidden = true); r.addEventListener('blur', () => tip.hidden = true);
      const go = () => { const m = +r.dataset.m; pick = pick && pick.m === m ? null : { m }; overview(); el('hubChart').querySelector(`[data-m="${m}"]`).focus({ preventScroll: true }); };
      r.addEventListener('click', go); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    el('hubKey').innerHTML = split ? TYPES.map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('') : '';
  }
  function stages(o) {
    const by = STAGES.slice(0, FUNDED).map(([n, c], i) => { const ds = o.filter(d => d.stage === i); return [n, c, ds.length, sum(ds, d => d.loan), i]; }), max = Math.max(1, ...by.map(b => b[3]));
    const near = o.filter(d => d.stage === 3);
    el('hubSoon').innerHTML = `<b>${near.length} ${near.length === 1 ? 'deal' : 'deals'} closing, ${money(sum(near, d => d.loan))}</b>Move one to Funded in Loans and it joins this month’s bar.`;
    el('hubStages').innerHTML = by.reverse().map(([n, c, k, v, i]) => `<button type="button" data-s="${i}" aria-pressed="${!!pick && pick.s === i}"><span>${n}</span><u><i style="width:${v / max * 100}%;background:${c}"></i></u><em><b>${k}</b> · ${money(v)}</em></button>`).join('');
  }
  function list(f, o) {
    let rows, title, note;
    if (q) { rows = deals.filter(d => seen(d) && (d.name + ' ' + d.city).toLowerCase().includes(q)); title = 'Search results'; note = `${rows.length} found`; }
    else if (pick && 's' in pick) { rows = o.filter(d => d.stage === pick.s); title = STAGES[pick.s][0]; note = 'Pick the stage again to clear'; }
    else if (pick) { rows = f.filter(d => d.month === pick.m); title = 'Funded in ' + MONTHS[pick.m]; note = 'Pick the bar again to clear'; }
    else { rows = [...f].sort((a, b) => b.month - a.month || b.day - a.day).slice(0, 5); title = 'Recently funded'; note = 'Latest five'; }
    el('hubListTitle').textContent = title; el('hubListNote').textContent = note;
    el('hubRows').innerHTML = rows.map(d => `<tr><td><button type="button" data-id="${d.id}">${d.name}</button></td><td>${d.type}</td><td>${d.city}</td><td>${d.stage === FUNDED ? MONTHS[d.month] + ' ' + d.day : STAGES[d.stage][0]}</td><td class="n">${full(d.loan)}</td><td class="n">${d.rate.toFixed(2)}%</td></tr>`).join('') || '<tr><td colspan="6">No loans match.</td></tr>';
  }

  /* loans board */
  function board() {
    const ds = deals.filter(d => seen(d) && (d.stage < FUNDED || d.month === NOW || (q && d.stage === FUNDED)) && (d.name + ' ' + d.city).toLowerCase().includes(q));
    if (!ds.some(d => d.id === sel)) { const s = deals.find(d => d.id === sel); if (s && seen(s) && !q) ds.push(s); }
    el('hubBoard').innerHTML = STAGES.map(([s], i) => {
      const c = ds.filter(d => d.stage === i);
      return `<section class="col" data-stage="${i}"><h5>${s}<span>${c.length ? money(sum(c, d => d.loan)) : '$0'}</span></h5>${c.map(d => {
        const ok = good(d);
        return `<button type="button" class="deal" draggable="true" data-id="${d.id}" aria-pressed="${d.id === sel}"><b>${d.name}</b><span>${d.type}, ${d.city}</span><em>${money(d.loan)}<span class="${ok ? 'ok' : 'no'}">${ok ? 'Passes' : 'Over limits'}</span></em></button>`;
      }).join('') || '<p class="none">Nothing here. Drop a deal in.</p>'}</section>`;
    }).join('');
  }
  const FIELDS = [['loan', 'Loan', 500, 15000, 50, money], ['value', 'Property value', 1000, 25000, 100, money], ['noi', 'Net operating income', 50, 1500, 2, money], ['rate', 'Interest rate', 3, 11, .05, v => (+v).toFixed(2) + '%'], ['am', 'Amortization', 15, 35, 5, v => v + ' years']];
  function panel() {
    const d = deals.find(x => x.id === sel);
    el('hubPanel').innerHTML = `<div><h5>${d.name}</h5><p class="sub">${d.type}, ${d.city}</p>${FIELDS.map(([k, t, a, b, s, f]) => `<label for="hub_${k}"><span>${t}<output id="out_${k}">${f(d[k])}</output></span></label><input type="range" id="hub_${k}" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${d[k]}">`).join('')}</div>
      <div><label for="hubStage">Stage</label><select id="hubStage">${STAGES.map(([s], i) => `<option value="${i}"${i === d.stage ? ' selected' : ''}>${s}</option>`).join('')}</select><ul class="tests" id="hubTests"></ul><p class="verdict" id="hubVerdict" role="status"></p></div>`;
    results(d);
  }
  function results(d) {
    const r = calc(d), rows = [['Loan to value', r.ltv.toFixed(1) + '%'], ['Debt coverage', r.dscr.toFixed(2) + 'x'], ['Debt yield', r.dy.toFixed(1) + '%']];
    el('hubTests').innerHTML = rows.map(([t, v], i) => `<li><span>${t}</span><b>${v}</b><span class="${r.pass[i] ? 'ok' : 'no'}">${r.pass[i] ? 'Pass' : 'Fail'}</span></li>`).join('');
    const ok = r.pass.every(Boolean), v = el('hubVerdict');
    v.className = 'verdict' + (ok ? '' : ' bad');
    v.textContent = ok ? `Passes. Payments are ${money(r.pay)} a year.` : `Too big. ${money(maxLoan(d))} is the most that passes.`;
  }
  const move = (id, stage) => { const d = deals.find(x => x.id === id); if (stage === FUNDED && d.stage !== FUNDED) { d.month = NOW; d.day = 22; } d.stage = stage; sel = id; draw(); };

  function draw() {
    el('hub').querySelectorAll('[data-view]').forEach(b => b.dataset.view === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    el('hubTitle').textContent = view === 'loans' ? 'Loans' : 'Loan overview';
    el('hubOverview').hidden = view !== 'overview'; el('hubLoans').hidden = view !== 'loans';
    el('hubRange').hidden = el('hubRangeLabel').hidden = view !== 'overview';
    if (view === 'loans') { board(); panel(); } else overview();
  }
  const go = (v, id) => { view = v; if (id != null) sel = id; draw(); };

  el('hub').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) go(b.dataset.view); });
  el('hubRange').addEventListener('change', e => { range = +e.target.value; if (pick && pick.m <= NOW - range) pick = null; draw(); });
  el('hubType').addEventListener('change', e => { type = e.target.value; draw(); });
  el('hubRegion').addEventListener('change', e => { region = e.target.value; draw(); });
  el('hubSearch').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); draw(); });
  el('hubSplit').addEventListener('change', e => { split = e.target.value; draw(); });
  el('hubMetric').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { metric = b.dataset.m; draw(); } });
  el('hubStages').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = +b.dataset.s; pick = pick && pick.s === s ? null : { s }; draw(); el('hubStages').querySelector(`[data-s="${s}"]`).focus({ preventScroll: true }); });
  el('hubRows').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { q = ''; el('hubSearch').value = ''; go('loans', +b.dataset.id); el('hubBoard').querySelector(`[data-id="${sel}"]`).focus({ preventScroll: true }); } });
  const clear = () => { q = type = region = ''; el('hubSearch').value = el('hubType').value = el('hubRegion').value = ''; };
  el('hubReset').addEventListener('click', () => { seed(); clear(); el('hubRange').value = '12'; el('hubSplit').value = ''; draw(); });
  el('hubAdd').addEventListener('click', () => {
    clear();
    deals.push({ id: deals.length, name: 'New deal ' + next++, city: 'Anaheim', type: 'Retail', stage: 0, loan: 1500, value: 2500, noi: 165, rate: 6.5, am: 30 });
    go('loans', deals.length - 1); el('hubBoard').querySelector(`[data-id="${sel}"]`).focus({ preventScroll: true });
  });
  const B2 = el('hubBoard');
  B2.addEventListener('click', e => { const b = e.target.closest('.deal'); if (!b) return; sel = +b.dataset.id; const x = B2.scrollLeft; draw(); B2.scrollLeft = x; B2.querySelector(`[data-id="${sel}"]`).focus({ preventScroll: true }); });
  B2.addEventListener('dragstart', e => { const b = e.target.closest('.deal'); if (!b) return; e.dataTransfer.setData('text/plain', b.dataset.id); e.dataTransfer.effectAllowed = 'move'; b.classList.add('moving'); });
  B2.addEventListener('dragend', () => B2.querySelectorAll('.moving,.over').forEach(x => x.classList.remove('moving', 'over')));
  B2.addEventListener('dragover', e => { const c = e.target.closest('.col'); if (!c) return; e.preventDefault(); B2.querySelectorAll('.over').forEach(x => x !== c && x.classList.remove('over')); c.classList.add('over'); });
  B2.addEventListener('drop', e => { const c = e.target.closest('.col'), v = e.dataTransfer.getData('text/plain'); if (!c || v === '' || !deals.some(d => d.id === +v)) return; e.preventDefault(); move(+v, +c.dataset.stage); });
  el('hubPanel').addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    const d = deals.find(x => x.id === sel); d[k] = +e.target.value;
    el('out_' + k).textContent = FIELDS.find(f => f[0] === k)[5](d[k]); results(d); board();
  });
  el('hubPanel').addEventListener('change', e => { if (e.target.id === 'hubStage') { move(sel, +e.target.value); el('hubStage').focus({ preventScroll: true }); } });
  draw();
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; draw(); } });
}
