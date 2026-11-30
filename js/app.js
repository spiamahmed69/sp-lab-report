/* SP Lab Report — report builder. All data stays in this browser (localStorage). */
(function () {
  'use strict';

  var LS_KEY = 'spLabReport.reports.v1';
  var LS_ACTIVE = 'spLabReport.active.v1';
  var $ = function (id) { return document.getElementById(id); };
  var saveTimer = null;

  var FORMULAS = {
    mean: { label: 'Mean of a set of readings', fields: [] },
    pendulum: { label: 'Pendulum: g = 4π²L / T²', fields: [
      { key: 'L', label: 'Length L', unit: 'm' },
      { key: 'T', label: 'Period T', unit: 's' } ] },
    ohm: { label: "Ohm's law: R = V / I", fields: [
      { key: 'V', label: 'Voltage V', unit: 'V' },
      { key: 'I', label: 'Current I', unit: 'A' } ] },
    density: { label: 'Density: ρ = m / V', fields: [
      { key: 'm', label: 'Mass m', unit: 'g' },
      { key: 'V', label: 'Volume V', unit: 'cm³' } ] },
    speed: { label: 'Speed: v = d / t', fields: [
      { key: 'd', label: 'Distance d', unit: 'm' },
      { key: 't', label: 'Time t', unit: 's' } ] },
    pctErr: { label: 'Percentage error: |exp − theo| / theo × 100', fields: [
      { key: 'exp', label: 'Experimental value', unit: '' },
      { key: 'theo', label: 'Accepted value', unit: '' } ] }
  };

  function uid() {
    if (window.crypto && crypto.randomUUID) { return crypto.randomUUID(); }
    return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nl2br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function fmt(n, d) {
    if (!isFinite(n)) { return '—'; }
    return String(Math.round(n * Math.pow(10, d == null ? 2 : d)) / Math.pow(10, d == null ? 2 : d));
  }
  function today() { return new Date().toISOString().slice(0, 10); }

  /* ---------- storage ---------- */
  function loadReports() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveReports(list) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch (e) { /* storage full/blocked */ }
  }
  var reports = loadReports();
  var activeId = localStorage.getItem(LS_ACTIVE) || (reports[0] && reports[0].id) || null;
  if (activeId && !reports.some(function (r) { return r.id === activeId; })) { activeId = reports[0] ? reports[0].id : null; }

  function active() {
    return reports.find(function (r) { return r.id === activeId; }) || null;
  }
  function touch() {
    var r = active(); if (r) { r.updated = new Date().toISOString(); }
    saveReports(reports);
    showSaved();
  }
  function scheduleSave() {
    showSaving();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(touch, 400);
  }
  function showSaving() { var el = $('save-state'); if (el) { el.textContent = 'Saving…'; el.className = 'save-state'; } }
  function showSaved() {
    var el = $('save-state'); if (!el) { return; }
    el.textContent = 'Saved ' + new Date().toLocaleTimeString();
    el.className = 'save-state ok';
  }

  /* ---------- calculations ---------- */
  function computeCalc(r) {
    var c = r.calc, out = { text: '', steps: '' };
    if (c.formula === 'mean') {
      var vals = String(c.meanValues || '').split(',').map(function (s) { return parseFloat(s.trim()); }).filter(function (n) { return isFinite(n); });
      if (!vals.length) { return { text: 'Enter numbers separated by commas to calculate the mean.', steps: '' }; }
      var sum = vals.reduce(function (a, b) { return a + b; }, 0);
      var mean = sum / vals.length;
      return {
        text: 'Mean = ' + fmt(mean) + '  (from ' + vals.length + ' readings, sum = ' + fmt(sum) + ', smallest = ' + fmt(Math.min.apply(null, vals)) + ', largest = ' + fmt(Math.max.apply(null, vals)) + ')',
        steps: 'Mean = (sum of readings) ÷ (number of readings) = ' + fmt(sum) + ' ÷ ' + vals.length + ' = ' + fmt(mean)
      };
    }
    var f = FORMULAS[c.formula]; if (!f) { return out; }
    var v = {};
    var ok = true;
    f.fields.forEach(function (fld) {
      var n = parseFloat(c.inputs[fld.key]);
      v[fld.key] = n; if (!isFinite(n)) { ok = false; }
    });
    if (!ok) { return { text: 'Enter all values above to see the result.', steps: '' }; }
    if (c.formula === 'pendulum') {
      if (v.T === 0) { return { text: 'Period T must not be zero.', steps: '' }; }
      var g = 4 * Math.PI * Math.PI * v.L / (v.T * v.T);
      return { text: 'g = ' + fmt(g) + ' m/s²', steps: 'g = 4π²L / T² = 4 × π² × ' + v.L + ' ÷ (' + v.T + '²) = ' + fmt(g) + ' m/s²' };
    }
    if (c.formula === 'ohm') {
      if (v.I === 0) { return { text: 'Current I must not be zero.', steps: '' }; }
      return { text: 'R = ' + fmt(v.V / v.I) + ' Ω', steps: 'R = V / I = ' + v.V + ' ÷ ' + v.I + ' = ' + fmt(v.V / v.I) + ' Ω' };
    }
    if (c.formula === 'density') {
      if (v.V === 0) { return { text: 'Volume V must not be zero.', steps: '' }; }
      return { text: 'ρ = ' + fmt(v.m / v.V) + ' g/cm³', steps: 'ρ = m / V = ' + v.m + ' ÷ ' + v.V + ' = ' + fmt(v.m / v.V) + ' g/cm³' };
    }
    if (c.formula === 'speed') {
      if (v.t === 0) { return { text: 'Time t must not be zero.', steps: '' }; }
      return { text: 'v = ' + fmt(v.d / v.t) + ' m/s', steps: 'v = d / t = ' + v.d + ' ÷ ' + v.t + ' = ' + fmt(v.d / v.t) + ' m/s' };
    }
    if (c.formula === 'pctErr') {
      if (v.theo === 0) { return { text: 'Accepted value must not be zero.', steps: '' }; }
      var pct = Math.abs(v.exp - v.theo) / Math.abs(v.theo) * 100;
      return { text: 'Percentage error = ' + fmt(pct) + '%', steps: '|experimental − accepted| ÷ accepted × 100 = |' + v.exp + ' − ' + v.theo + '| ÷ ' + v.theo + ' × 100 = ' + fmt(pct) + '%' };
    }
    return out;
  }

  /* ---------- rendering: report list ---------- */
  function renderList() {
    var ul = $('report-list');
    var empty = $('no-reports');
    if (!ul) { return; }
    ul.innerHTML = '';
    if (!reports.length) { empty.hidden = false; return; }
    empty.hidden = true;
    reports.slice().sort(function (a, b) { return (b.updated || '').localeCompare(a.updated || ''); }).forEach(function (r) {
      var li = document.createElement('li');
      if (r.id === activeId) { li.className = 'active'; }
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<strong>' + esc(r.name || 'Untitled report') + '</strong><small>Updated ' + new Date(r.updated || r.created).toLocaleDateString() + '</small>';
      b.addEventListener('click', function () { setActive(r.id); });
      li.appendChild(b);
      ul.appendChild(li);
    });
  }
  function setActive(id) {
    activeId = id;
    try { localStorage.setItem(LS_ACTIVE, id); } catch (e) {}
    renderAll();
  }

  /* ---------- rendering: editor ---------- */
  function bindText(id, get, set) {
    var el = $(id); if (!el) { return; }
    el.value = get();
    el.oninput = function () { set(el.value); scheduleSave(); };
  }
  function renderEditor() {
    var r = active();
    var wrap = $('editor'); if (!wrap) { return; }
    if (!r) {
      wrap.innerHTML = '<div class="empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg><p><strong>No report open.</strong></p><p>Create a new report or load a starter template from the panel on the left.</p></div>';
      $('preview').innerHTML = '';
      return;
    }
    // Rebuild editor HTML each render (values come from the report object).
    wrap.innerHTML =
      '<div class="field"><label for="f-name">Report title</label><input type="text" id="f-name" value="' + esc(r.name) + '" required></div>' +
      '<div class="field-row">' +
        '<div class="field"><label for="f-exp">Experiment</label><input type="text" id="f-exp" value="' + esc(r.meta.experiment) + '"></div>' +
        '<div class="field"><label for="f-subject">Subject</label><input type="text" id="f-subject" value="' + esc(r.meta.subject) + '"></div>' +
      '</div>' +
      '<div class="field-row">' +
        '<div class="field"><label for="f-student">Student / group</label><input type="text" id="f-student" value="' + esc(r.meta.student) + '"></div>' +
        '<div class="field"><label for="f-teacher">Teacher</label><input type="text" id="f-teacher" value="' + esc(r.meta.teacher) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="f-date">Date</label><input type="date" id="f-date" value="' + esc(r.meta.date || '') + '"></div>' +
      section(1, 'Aim / Objective', 'What are you trying to find out?', '<textarea id="f-aim">' + esc(r.aim) + '</textarea>') +
      section(2, 'Theory', 'The principle behind the experiment, with formulas.', '<textarea id="f-theory">' + esc(r.theory) + '</textarea>') +
      section(3, 'Apparatus / Materials', 'One item per line.', '<textarea id="f-apparatus">' + esc(r.apparatus) + '</textarea>') +
      section(4, 'Procedure', 'Numbered steps, one per line.', '<textarea id="f-procedure">' + esc(r.procedure) + '</textarea>') +
      '<section class="card"><div class="section-head"><h2><span class="section-num">5</span>Observations</h2><span class="hint">Add rows and columns as needed</span></div>' +
        (r.obs.sample ? '<p><span class="sample-badge">Sample data — replace with your own measurements</span></p>' : '') +
        '<div class="table-wrap"><table class="data" id="obs-table" aria-label="Observation table"></table></div>' +
        '<div class="toolbar"><button class="btn small ghost" type="button" id="obs-add-row">Add row</button>' +
        '<button class="btn small ghost" type="button" id="obs-add-col">Add column</button>' +
        '<button class="btn small ghost" type="button" id="obs-del-row">Remove last row</button>' +
        '<button class="btn small ghost" type="button" id="obs-del-col">Remove last column</button></div>' +
        '<label><input type="checkbox" id="obs-sample" ' + (r.obs.sample ? 'checked' : '') + '> This table contains sample data, not my own measurements</label></section>' +
      '<section class="card"><div class="section-head"><h2><span class="section-num">6</span>Calculations</h2><span class="hint">Live — results update as you type</span></div>' +
        '<div class="field"><label for="f-formula">Formula</label><select id="f-formula">' +
          Object.keys(FORMULAS).map(function (k) { return '<option value="' + k + '"' + (r.calc.formula === k ? ' selected' : '') + '>' + esc(FORMULAS[k].label) + '</option>'; }).join('') +
        '</select></div><div id="calc-inputs"></div><div class="calc-result" id="calc-result" aria-live="polite"></div></section>' +
      section(7, 'Results', 'What the measurements show.', '<textarea id="f-results">' + esc(r.results) + '</textarea>') +
      section(8, 'Conclusion', 'What you found out, in one or two sentences.', '<textarea id="f-conclusion">' + esc(r.conclusion) + '</textarea>') +
      section(9, 'References', 'Books or sources used, one per line.', '<textarea id="f-references">' + esc(r.references) + '</textarea>');

    $('f-name').oninput = function () { r.name = this.value; scheduleSave(); renderList(); };
    bindText('f-exp', function () { return r.meta.experiment; }, function (v) { r.meta.experiment = v; });
    bindText('f-subject', function () { return r.meta.subject; }, function (v) { r.meta.subject = v; });
    bindText('f-student', function () { return r.meta.student; }, function (v) { r.meta.student = v; });
    bindText('f-teacher', function () { return r.meta.teacher; }, function (v) { r.meta.teacher = v; });
    $('f-date').oninput = function () { r.meta.date = this.value; scheduleSave(); };
    bindText('f-aim', function () { return r.aim; }, function (v) { r.aim = v; });
    bindText('f-theory', function () { return r.theory; }, function (v) { r.theory = v; });
    bindText('f-apparatus', function () { return r.apparatus; }, function (v) { r.apparatus = v; });
    bindText('f-procedure', function () { return r.procedure; }, function (v) { r.procedure = v; });
    bindText('f-results', function () { return r.results; }, function (v) { r.results = v; });
    bindText('f-conclusion', function () { return r.conclusion; }, function (v) { r.conclusion = v; });
    bindText('f-references', function () { return r.references; }, function (v) { r.references = v; });

    renderObsTable(r);
    $('obs-add-row').onclick = function () { r.obs.rows.push(r.obs.cols.map(function () { return ''; })); scheduleSave(); renderObsTable(r); renderPreview(); };
    $('obs-add-col').onclick = function () { r.obs.cols.push('Column ' + (r.obs.cols.length + 1)); r.obs.rows.forEach(function (row) { row.push(''); }); scheduleSave(); renderObsTable(r); renderPreview(); };
    $('obs-del-row').onclick = function () { if (r.obs.rows.length > 1) { r.obs.rows.pop(); scheduleSave(); renderObsTable(r); renderPreview(); } };
    $('obs-del-col').onclick = function () { if (r.obs.cols.length > 1) { r.obs.cols.pop(); r.obs.rows.forEach(function (row) { row.pop(); }); scheduleSave(); renderObsTable(r); renderPreview(); } };
    $('obs-sample').onchange = function () { r.obs.sample = this.checked; scheduleSave(); renderPreview(); };

    $('f-formula').onchange = function () { r.calc.formula = this.value; r.calc.inputs = {}; scheduleSave(); renderCalc(r); renderPreview(); };
    renderCalc(r);
  }
  function section(n, title, hint, inner) {
    return '<section class="card"><div class="section-head"><h2><span class="section-num">' + n + '</span>' + esc(title) + '</h2><span class="hint">' + esc(hint) + '</span></div>' + inner + '</section>';
  }
  function renderObsTable(r) {
    var t = $('obs-table'); if (!t) { return; }
    var html = '<thead><tr>';
    r.obs.cols.forEach(function (c, ci) {
      html += '<th><input type="text" value="' + esc(c) + '" data-col="' + ci + '" aria-label="Column ' + (ci + 1) + ' heading"></th>';
    });
    html += '</tr></thead><tbody>';
    r.obs.rows.forEach(function (row, ri) {
      html += '<tr>';
      row.forEach(function (cell, ci) {
        html += '<td><input type="text" value="' + esc(cell) + '" data-row="' + ri + '" data-col="' + ci + '" aria-label="Row ' + (ri + 1) + ', column ' + (ci + 1) + '"></td>';
      });
      html += '</tr>';
    });
    html += '</tbody>';
    t.innerHTML = html;
    t.querySelectorAll('input').forEach(function (inp) {
      inp.oninput = function () {
        var row = inp.getAttribute('data-row'), col = parseInt(inp.getAttribute('data-col'), 10);
        if (row === null) { r.obs.cols[col] = inp.value; }
        else { r.obs.rows[parseInt(row, 10)][col] = inp.value; }
        scheduleSave(); renderPreview();
      };
    });
  }
  function renderCalc(r) {
    var box = $('calc-inputs'); if (!box) { return; }
    var html = '';
    if (r.calc.formula === 'mean') {
      html = '<div class="field"><label for="f-mean">Readings (numbers separated by commas)</label><input type="text" id="f-mean" value="' + esc(r.calc.meanValues || '') + '" placeholder="e.g. 1.27, 1.55, 1.80, 2.01"></div>';
    } else {
      FORMULAS[r.calc.formula].fields.forEach(function (fld) {
        html += '<div class="field"><label for="f-calc-' + fld.key + '">' + esc(fld.label) + (fld.unit ? ' (' + esc(fld.unit) + ')' : '') + '</label>' +
          '<input type="number" step="any" id="f-calc-' + fld.key + '" value="' + esc(r.calc.inputs[fld.key] == null ? '' : r.calc.inputs[fld.key]) + '"></div>';
      });
    }
    box.innerHTML = html;
    var update = function () { renderCalcResult(r); renderPreview(); };
    if (r.calc.formula === 'mean') {
      $('f-mean').oninput = function () { r.calc.meanValues = this.value; scheduleSave(); update(); };
    } else {
      FORMULAS[r.calc.formula].fields.forEach(function (fld) {
        $('f-calc-' + fld.key).oninput = function () { r.calc.inputs[fld.key] = this.value; scheduleSave(); update(); };
      });
    }
    renderCalcResult(r);
  }
  function renderCalcResult(r) {
    var el = $('calc-result'); if (!el) { return; }
    var res = computeCalc(r);
    el.innerHTML = '<strong>Result:</strong> ' + esc(res.text) + (res.steps ? '<br><code>' + esc(res.steps) + '</code>' : '');
    r.calc.result = res.text;
  }

  /* ---------- preview ---------- */
  function linesList(text) {
    var items = String(text || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!items.length) { return '<p class="muted">Not filled in yet.</p>'; }
    return '<ol>' + items.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
  }
  function para(text) {
    var t = String(text || '').trim();
    return t ? '<p>' + nl2br(t) + '</p>' : '<p class="muted">Not filled in yet.</p>';
  }
  function renderPreview() {
    var r = active();
    var box = $('preview'); if (!box) { return; }
    if (!r) { box.innerHTML = ''; return; }
    var res = computeCalc(r);
    var html = '<article class="preview-doc">' +
      '<h1>' + esc(r.meta.experiment || r.name || 'Lab Report') + '</h1>' +
      '<div class="meta-grid">' +
        '<div><strong>Subject:</strong> ' + esc(r.meta.subject || '—') + '</div>' +
        '<div><strong>Date:</strong> ' + esc(r.meta.date || '—') + '</div>' +
        '<div><strong>Student / group:</strong> ' + esc(r.meta.student || '—') + '</div>' +
        '<div><strong>Teacher:</strong> ' + esc(r.meta.teacher || '—') + '</div>' +
      '</div>' +
      '<h2>1. Aim / Objective</h2>' + para(r.aim) +
      '<h2>2. Theory</h2>' + para(r.theory) +
      '<h2>3. Apparatus / Materials</h2>' + linesList(r.apparatus) +
      '<h2>4. Procedure</h2>' + linesList(r.procedure) +
      '<h2>5. Observations</h2>' +
      (r.obs.sample ? '<p><span class="sample-badge">Sample data — replace with your own measurements</span></p>' : '') +
      '<table><thead><tr>' + r.obs.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.obs.rows.map(function (row) { return '<tr>' + row.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table>' +
      '<h2>6. Calculations</h2><p><strong>' + esc(FORMULAS[r.calc.formula].label) + '</strong></p>' +
      '<p>' + esc(res.text) + '</p>' + (res.steps ? '<p><code>' + esc(res.steps) + '</code></p>' : '') +
      '<h2>7. Results</h2>' + para(r.results) +
      '<h2>8. Conclusion</h2>' + para(r.conclusion) +
      '<h2>9. References</h2>' + linesList(r.references) +
      '</article>';
    box.innerHTML = html;
  }

  /* ---------- export / import ---------- */
  function download(filename, text, type) {
    var blob = new Blob([text], { type: type || 'application/octet-stream' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function slug(s) { return String(s || 'lab-report').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'lab-report'; }
  function exportStandaloneHTML(r) {
    var res = computeCalc(r);
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      '<title>' + esc(r.name) + ' — Lab Report</title>\n' +
      '<style>body{font-family:Georgia,serif;max-width:800px;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#222}' +
      'h1{text-align:center;border-bottom:2px solid #175e3c;padding-bottom:.5rem}h2{border-bottom:1px solid #ccc;padding-bottom:.3rem}' +
      'table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:.4rem;text-align:left}th{background:#eee}' +
      'footer{margin-top:2rem;border-top:1px solid #ccc;padding-top:.5rem;font-size:.85rem;color:#555}</style>\n</head>\n<body>\n' +
      '<h1>' + esc(r.meta.experiment || r.name) + '</h1>\n' +
      '<p><strong>Subject:</strong> ' + esc(r.meta.subject || '—') + ' &nbsp; <strong>Date:</strong> ' + esc(r.meta.date || '—') +
      ' &nbsp; <strong>Student:</strong> ' + esc(r.meta.student || '—') + ' &nbsp; <strong>Teacher:</strong> ' + esc(r.meta.teacher || '—') + '</p>\n' +
      '<h2>1. Aim / Objective</h2>' + para(r.aim) +
      '<h2>2. Theory</h2>' + para(r.theory) +
      '<h2>3. Apparatus / Materials</h2>' + linesList(r.apparatus) +
      '<h2>4. Procedure</h2>' + linesList(r.procedure) +
      '<h2>5. Observations</h2>' + (r.obs.sample ? '<p><em>Sample data — replace with your own measurements.</em></p>' : '') +
      '<table><thead><tr>' + r.obs.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.obs.rows.map(function (row) { return '<tr>' + row.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>\n' +
      '<h2>6. Calculations</h2><p><strong>' + esc(FORMULAS[r.calc.formula].label) + ':</strong> ' + esc(res.text) + '</p>' + (res.steps ? '<p><code>' + esc(res.steps) + '</code></p>' : '') +
      '<h2>7. Results</h2>' + para(r.results) +
      '<h2>8. Conclusion</h2>' + para(r.conclusion) +
      '<h2>9. References</h2>' + linesList(r.references) +
      '<footer>Created with SP Lab Report — an SP Siam Ahmed project. Developed by SP Siam Ahmed, Full Stack Web Developer, CEO Nlith Agency.</footer>\n</body>\n</html>\n';
  }
  function validReport(obj) {
    return obj && typeof obj === 'object' && typeof obj.name === 'string' && obj.obs && Array.isArray(obj.obs.cols) && Array.isArray(obj.obs.rows);
  }

  /* ---------- wire up ---------- */
  function renderAll() { renderList(); renderEditor(); renderPreview(); }

  document.addEventListener('DOMContentLoaded', function () {
    var newName = $('new-name');
    var newBtn = $('new-report');
    var newErr = $('new-error');
    if (newBtn) {
      newBtn.addEventListener('click', function () {
        var name = (newName.value || '').trim();
        if (!name) { newErr.textContent = 'Please type a report title first.'; newName.focus(); return; }
        newErr.textContent = '';
        var r = window.SP_LAB_TEMPLATES.blank(name);
        r.meta.date = today();
        reports.push(r);
        saveReports(reports);
        newName.value = '';
        setActive(r.id);
      });
    }
    var tplSel = $('template-select');
    var tplBtn = $('load-template');
    if (tplBtn) {
      tplBtn.addEventListener('click', function () {
        var key = tplSel.value;
        if (!key) { return; }
        var r = window.SP_LAB_TEMPLATES.list[key].build();
        reports.push(r);
        saveReports(reports);
        setActive(r.id);
      });
    }
    var delBtn = $('delete-report');
    if (delBtn) {
      delBtn.addEventListener('click', function () {
        var r = active(); if (!r) { return; }
        if (!window.confirm('Delete "' + r.name + '"? This cannot be undone.')) { return; }
        reports = reports.filter(function (x) { return x.id !== r.id; });
        saveReports(reports);
        activeId = reports[0] ? reports[0].id : null;
        try { localStorage.setItem(LS_ACTIVE, activeId || ''); } catch (e) {}
        renderAll();
      });
    }
    var tabEdit = $('tab-edit'), tabPrev = $('tab-preview');
    var editorWrap = $('editor-wrap'), previewWrap = $('preview-wrap');
    function showTab(which) {
      var edit = which === 'edit';
      editorWrap.hidden = !edit;
      previewWrap.hidden = edit;
      tabEdit.setAttribute('aria-pressed', String(edit));
      tabPrev.setAttribute('aria-pressed', String(!edit));
      if (!edit) { renderPreview(); }
    }
    if (tabEdit) {
      tabEdit.addEventListener('click', function () { showTab('edit'); });
      tabPrev.addEventListener('click', function () { showTab('preview'); });
    }
    var printBtn = $('print-report');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        if (!active()) { return; }
        showTab('preview');
        setTimeout(function () { window.print(); }, 100);
      });
    }
    var expJson = $('export-json');
    if (expJson) {
      expJson.addEventListener('click', function () {
        var r = active(); if (!r) { return; }
        download(slug(r.name) + '.json', JSON.stringify(r, null, 2), 'application/json');
      });
    }
    var expHtml = $('export-html');
    if (expHtml) {
      expHtml.addEventListener('click', function () {
        var r = active(); if (!r) { return; }
        download(slug(r.name) + '.html', exportStandaloneHTML(r), 'text/html');
      });
    }
    var impFile = $('import-file');
    var impBtn = $('import-json');
    var impErr = $('import-error');
    if (impBtn) {
      impBtn.addEventListener('click', function () { impFile.click(); });
      impFile.addEventListener('change', function () {
        var file = impFile.files && impFile.files[0];
        if (!file) { return; }
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var obj = JSON.parse(String(reader.result));
            if (!validReport(obj)) { throw new Error('bad'); }
            obj.id = uid();
            obj.updated = new Date().toISOString();
            reports.push(obj);
            saveReports(reports);
            impErr.textContent = '';
            setActive(obj.id);
          } catch (e) {
            impErr.textContent = 'That file is not a valid SP Lab Report JSON file.';
          }
          impFile.value = '';
        };
        reader.readAsText(file);
      });
    }
    renderAll();
  });
})();
