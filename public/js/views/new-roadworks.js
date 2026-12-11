// Form "New roadworks" with validation and a live 3D conflict check.

import { api } from '../api.js';
import { esc, km, longDate, shortDate, badge, parseKm } from '../format.js';
import { icons, toast } from '../ui.js';
import { roadScene, previewScene } from '../components/road3d.js';

const KM_FORMAT = /^\d{1,3}(\.\d)?$/;

export function newRoadworksView({ navigate, user, meta, layout }) {
  const main = layout('new');
  document.title = 'New roadworks · Roadworks Cockpit';

  if (user.role !== 'Planning') {
    main.innerHTML = `<section class="panel noaccess" aria-labelledby="no-access">
      <h1 id="no-access">No permission</h1>
      <p>Only Planning can register roadworks. You're signed in as ${esc(user.role)}.</p>
      <a class="btn secondary" href="/roadworks">Back to roadworks</a></section>`;
    return;
  }

  const options = (list, empty) => `<option value="">${empty}</option>${list.map((v) => `<option>${esc(v)}</option>`).join('')}`;
  main.innerHTML = `
    <div class="crumbs"><a href="/roadworks">Roadworks</a> / New roadworks</div>
    <div class="pagehead"><div><h1>New roadworks</h1><p>The control center reviews your request before the roadworks become active.</p></div></div>
    <div class="formsplit">
      <form class="panel formpanel" id="new-form" novalidate aria-labelledby="new-title">
        <h2 class="sr" id="new-title">Register roadworks</h2>
        <div class="summary" id="summary" role="alert" tabindex="-1" hidden></div>
        <section><div><h2>Location</h2><p>Where is the work?</p></div>
          <div class="grid2">
            <div class="fld"><label for="motorway">Motorway</label>
              <select class="ctl" id="motorway" name="motorway">${options(meta.motorways.map((m) => m.number), 'Please choose')}</select></div>
            <div class="fld"><label for="direction">Direction</label>
              <select class="ctl" id="direction" name="direction"><option value="">Choose a motorway first</option></select></div>
            <div class="fld"><label for="fromKm">From km</label><input class="ctl" id="fromKm" name="fromKm" inputmode="decimal" placeholder="e.g. 116.0" autocomplete="off"></div>
            <div class="fld"><label for="toKm">To km</label><input class="ctl" id="toKm" name="toKm" inputmode="decimal" placeholder="e.g. 119.5" autocomplete="off"></div>
            <div class="fld w"><label for="section">Section <span class="opt">(optional)</span></label><input class="ctl" id="section" name="section" placeholder="e.g. AS Ludwigsfelde-Ost – AS Genshagen" maxlength="120"></div>
          </div>
        </section>
        <section><div><h2>Period</h2><p>When is the road restricted?</p></div>
          <div class="grid2">
            <div class="fld"><label for="start">Start</label><input class="ctl" id="start" name="start" type="date" min="${meta.today}"></div>
            <div class="fld"><label for="end">End</label><input class="ctl" id="end" name="end" type="date" min="${meta.today}"></div>
            <fieldset class="fld w" id="workingHours"><legend>Working hours</legend><div class="radios">
              ${meta.workingHours.map((h) => `<label><input type="radio" name="workingHours" value="${esc(h)}"> ${esc(h)}</label>`).join('')}
            </div></fieldset>
          </div>
        </section>
        <section><div><h2>Work</h2><p>What will be done, and how will traffic flow?</p></div>
          <div class="grid2">
            <div class="fld"><label for="workType">Work type</label><select class="ctl" id="workType" name="workType">${options(meta.workTypes, 'Please choose')}</select></div>
            <div class="fld"><label for="trafficManagement">Traffic management</label><select class="ctl" id="trafficManagement" name="trafficManagement">${options(meta.trafficManagement, 'Please choose')}</select></div>
            <div class="fld w"><label for="description">Description <span class="opt">(optional)</span></label><textarea class="ctl" id="description" name="description" maxlength="1000"></textarea></div>
          </div>
        </section>
        <div class="formbar">
          <a class="btn ghost" href="/roadworks">Cancel</a>
          <button class="btn secondary" type="button" data-action="draft">Save as draft</button>
          <button class="btn primary" type="submit">Submit for review</button>
        </div>
      </form>
      <aside class="panel check" aria-labelledby="check-title">
        <div class="check-head"><h2 id="check-title">Conflict check</h2><p id="check-text" aria-live="polite">Enter the motorway, direction and section to check for overlaps.</p></div>
        <div class="road3d" id="preview" role="img"></div>
        <div class="legend" id="preview-legend"></div>
        <ul class="hits" id="hits" aria-label="Overlaps"></ul>
      </aside>
    </div>`;

  const form = main.querySelector('#new-form');
  const summary = main.querySelector('#summary');
  const fields = ['motorway', 'direction', 'fromKm', 'toKm', 'start', 'end', 'workingHours', 'workType', 'trafficManagement'];
  const LABEL = { motorway: 'Motorway', direction: 'Direction', fromKm: 'From km', toKm: 'To km', start: 'Start', end: 'End', workingHours: 'Working hours', workType: 'Work type', trafficManagement: 'Traffic management' };

  function values() {
    const data = Object.fromEntries(new FormData(form));
    data.workingHours = data.workingHours || '';
    return data;
  }

  function directions() {
    const mw = meta.motorways.find((m) => m.number === form.elements.motorway.value);
    const previous = form.elements.direction.value;
    form.elements.direction.innerHTML = mw
      ? `<option value="">Please choose</option>${[...mw.directions, 'both directions'].map((d) => `<option ${d === previous ? 'selected' : ''}>${esc(d)}</option>`).join('')}`
      : '<option value="">Choose a motorway first</option>';
  }

  function validate(v) {
    const errors = {};
    if (!v.motorway) errors.motorway = 'Choose a motorway.';
    if (!v.direction) errors.direction = 'Choose a direction.';

    const from = v.fromKm.trim();
    const to = v.toKm.trim();
    if (!KM_FORMAT.test(from)) errors.fromKm = 'Enter where the section starts in km, e.g. 116.0.';
    if (!KM_FORMAT.test(to)) errors.toKm = 'Enter where the section ends in km, e.g. 119.5.';
    if (!errors.fromKm && !errors.toKm && to <= from) errors.toKm = 'The section must end after it starts.';
    if (!v.start) errors.start = 'Enter the start date.';
    else if (v.start < meta.today) errors.start = "The start can't be in the past.";
    if (!v.end) errors.end = 'Enter the end date.';
    else if (v.start && v.end < v.start) errors.end = `The end is before the start. Choose a date on or after ${longDate(v.start)}.`;
    if (!v.workingHours) errors.workingHours = 'Choose the working hours.';
    if (!v.workType) errors.workType = 'Choose a work type.';
    if (!v.trafficManagement) errors.trafficManagement = 'Choose the traffic management.';
    return errors;
  }

  function showErrors(errors) {
    for (const name of fields) {
      const field = name === 'workingHours' ? form.querySelector('#workingHours') : form.elements[name];
      const id = `${name}-error`;
      form.querySelector(`#${id}`)?.remove();
      if (errors[name]) {
        if (name !== 'workingHours') field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', id);
        const p = document.createElement('p');
        p.className = 'err';
        p.id = id;
        p.innerHTML = `${icons.error()}<span>${esc(errors[name])}</span>`;
        (name === 'workingHours' ? field : field.closest('.fld')).appendChild(p);
      } else {
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      }
    }
    const entries = Object.entries(errors);
    summary.hidden = !entries.length;
    summary.innerHTML = entries.length
      ? `<b>Please check ${entries.length === 1 ? 'this field' : 'these fields'}:</b><ul>${entries.map(([name, text]) => `<li><a href="#${name}">${LABEL[name]}: ${esc(text)}</a></li>`).join('')}</ul>`
      : '';
    if (entries.length) summary.focus();
  }

  async function send(action) {
    const v = values();
    const errors = validate(v);
    showErrors(errors);
    if (Object.keys(errors).length) return;
    const buttons = form.querySelectorAll('.formbar button');
    buttons.forEach((b) => { b.disabled = true; });
    try {
      const created = await api.post('/api/roadworks', { ...v, action });
      toast(action === 'draft' ? `Draft ${created.id} has been saved.` : `${created.id} has been submitted for review.`);
      navigate(`/roadworks/${created.id}`);
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length) showErrors(err.fields);
      else toast(err.message, 'error');
    } finally {
      buttons.forEach((b) => { b.disabled = false; });
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    send('submit');
  });
  form.querySelector('[data-action="draft"]').addEventListener('click', () => send('draft'));
  summary.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const target = a.getAttribute('href').slice(1);
    (target === 'workingHours' ? form.querySelector('#workingHours input') : form.elements[target])?.focus();
  });

  // ---------- live conflict check ----------

  const preview = main.querySelector('#preview');
  const text = main.querySelector('#check-text');
  const hits = main.querySelector('#hits');
  const legend = main.querySelector('#preview-legend');
  let timer = 0;
  let token = 0;

  function draw(conflicts) {
    const v = values();
    const mw = meta.motorways.find((m) => m.number === v.motorway);
    roadScene(preview, previewScene({ fromKm: parseKm(v.fromKm), toKm: parseKm(v.toKm), direction: v.direction, lanes: mw?.lanes, conflicts }));
    hits.innerHTML = conflicts.map((k) => `<li><b>${esc(k.id)}</b> · ${esc(k.workType)} ${badge(k.status)}<span class="sub">Overlap km ${km(k.fromKm)}–${km(k.toKm)}${k.end ? ` · ${shortDate(k.start)}–${longDate(k.end)}` : ''}</span></li>`).join('');
    legend.innerHTML = `<span><i class="s-new"></i>New</span>${conflicts.map((k) => `<span><i class="s-${esc(k.status.toLowerCase())}"></i>${esc(k.id)}</span>`).join('')}${conflicts.length ? '<span><i class="s-hatch"></i>Overlap</span>' : ''}`;
  }

  async function checkConflicts() {
    const v = values();
    const from = parseKm(v.fromKm);
    const to = parseKm(v.toKm);
    const ready = v.motorway && v.direction && Number.isFinite(from) && Number.isFinite(to) && to > from;
    if (!ready) {
      text.className = '';
      text.textContent = 'Enter the motorway, direction and section to check for overlaps.';
      return draw([]);
    }
    const my = ++token;
    const q = new URLSearchParams({ motorway: v.motorway, direction: v.direction, fromKm: String(from), toKm: String(to) });
    if (v.start && v.end && v.end >= v.start) {
      q.set('start', v.start);
      q.set('end', v.end);
    }
    try {
      const conflicts = await api.get(`/api/conflicts?${q}`);
      if (my !== token) return;
      text.className = conflicts.length ? 'warn' : 'ok';
      text.textContent = conflicts.length
        ? `${conflicts.length} ${conflicts.length === 1 ? 'overlap' : 'overlaps'} on the ${v.motorway}, ${v.direction}.`
        : `No overlap on the ${v.motorway}, ${v.direction}.`;
      draw(conflicts);
    } catch (err) {
      text.className = '';
      text.textContent = `The check didn't work: ${err.message}`;
    }
  }

  form.elements.motorway.addEventListener('change', () => {
    directions();
    checkConflicts();
  });
  form.addEventListener('input', (e) => {
    if (!['fromKm', 'toKm', 'start', 'end', 'direction'].includes(e.target.name)) return;
    clearTimeout(timer);
    timer = setTimeout(checkConflicts, 300);
  });
  form.elements.direction.addEventListener('change', checkConflicts);

  draw([]);
  form.elements.motorway.focus();
}
