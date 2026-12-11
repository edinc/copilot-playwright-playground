// List view: status filter, route view, table and detail panel.

import { api } from '../api.js';
import { stats } from '../store.js';
import { esc, km, longDate, shortDate, period, shortPeriod, badge, motorwayNumber } from '../format.js';
import { icons, toast, dialog } from '../ui.js';
import { roadScene, detailScene } from '../components/road3d.js';
import { routeView, callout } from '../components/route-view.js';

const STATUS_FILTER = [
  ['', 'All', 'total'],
  ['Requested', 'In review', 'Requested'],
  ['Active', 'Active', 'Active'],
  ['Approved', 'Approved', 'Approved'],
  ['Draft', 'Draft', 'Draft'],
  ['Rejected', 'Rejected', 'Rejected'],
  ['Completed', 'Completed', 'Completed'],
];

const SORT = {
  id: { label: 'No.', fn: (a, b) => a.id.localeCompare(b.id) },
  motorway: { label: 'Motorway', fn: (a, b) => motorwayNumber(a.motorway) - motorwayNumber(b.motorway) },
  period: { label: 'Period', fn: (a, b) => shortPeriod(a).localeCompare(shortPeriod(b)) },
};

const view = { sort: null, direction: 'asc', routeView: 'section', routeViewHidden: false };
let cleanUp = null;

export async function roadworksView({ navigate, params, query, user, meta, layout }) {
  cleanUp?.();
  const ac = new AbortController();
  cleanUp = () => ac.abort();

  const filter = { status: query.get('status') || '', motorway: query.get('motorway') || '', search: query.get('search') || '' };
  let selected = params[0] || null;
  let list = [];
  let all = [];
  let detail = null;
  let rvMotorway = null;
  let listToken = 0;
  let detailToken = 0;

  const main = layout(filter.status === 'Requested' ? 'review' : 'roadworks');
  const counts = await stats();
  const canCreate = user.role === 'Planning';

  main.innerHTML = `
    <div class="pagehead">
      <div><h1>Roadworks</h1><p>${counts.total} roadworks · As of ${esc(meta.asOf)}</p></div>
      <div class="actions">${canCreate ? '<a class="btn primary" href="/new">New roadworks</a>' : ''}</div>
    </div>
    <div class="toolbar">
      <div class="statusfilter" role="group" aria-label="Filter by status">
        ${STATUS_FILTER.map(([value, text, key]) => `<button type="button" data-status="${value}" aria-pressed="${filter.status === value}">${text} <span class="n">${counts[key] ?? 0}</span></button>`).join('')}
      </div>
      <form class="filters" role="search" aria-label="Filter roadworks">
        <label class="sr" for="f-motorway">Motorway</label>
        <select class="ctl" id="f-motorway">
          <option value="">All motorways</option>
          ${meta.motorways.map((m) => `<option value="${esc(m.number)}" ${m.number === filter.motorway ? 'selected' : ''}>${esc(m.number)}</option>`).join('')}
        </select>
        <label class="sr" for="f-search">Search</label>
        <input class="ctl search" id="f-search" type="search" placeholder="No., section or work type" value="${esc(filter.search)}">
      </form>
    </div>
    <div class="split">
      <div class="col">
        <section class="panel route-view ${view.routeViewHidden ? 'collapsed' : ''}" aria-labelledby="rv-title">
          <div class="rv-head">
            <h2 id="rv-title">Route view</h2>
            <label class="sr" for="rv-motorway">Motorway in route view</label>
            <select class="ctl" id="rv-motorway">${meta.motorways.map((m) => `<option value="${esc(m.number)}">${esc(m.number)}</option>`).join('')}</select>
            <span class="sub" id="rv-sub"></span>
            <div class="tools">
              <div class="seg" role="group" aria-label="Route view range">
                <button type="button" data-rv="section" aria-pressed="${view.routeView === 'section'}">Section</button>
                <button type="button" data-rv="route" aria-pressed="${view.routeView === 'route'}">Whole route</button>
              </div>
              <button class="btn ghost" type="button" data-action="toggle-route-view" aria-expanded="${!view.routeViewHidden}" aria-controls="rv-body">${view.routeViewHidden ? 'Show' : 'Hide'}</button>
            </div>
          </div>
          <div class="rv-body" id="rv-body">
            <div class="rv-stage" id="rv-stage"><div class="ribbon" role="group"></div></div>
            <div class="rv-scale" id="rv-scale" aria-hidden="true"></div>
            <div class="rv-foot">
              <div class="legend"><span><i style="background:#2f9e5b"></i>Active</span><span><i style="background:#f0b429"></i>In review</span><span><i style="background:#3b82c4"></i>Approved</span><span><i style="background:#e5484d"></i>Overlap</span><span><i style="background:#c3cad3"></i>Rejected</span></div>
              <span class="rv-note"><span id="rv-count"></span> · Height = closed lanes · Front: <span id="rv-front"></span></span>
            </div>
          </div>
        </section>
        <section class="panel tablepanel" aria-labelledby="table-caption">
          <table id="roadworks-table">
            <caption class="sr" id="table-caption"></caption>
            <thead><tr>
              <th scope="col" data-sort-col="id"><button class="sort" type="button" data-sort="id">No.</button></th>
              <th scope="col" data-sort-col="motorway"><button class="sort" type="button" data-sort="motorway">Motorway</button></th>
              <th scope="col">Section</th>
              <th scope="col">Work type</th>
              <th scope="col" data-sort-col="period"><button class="sort" type="button" data-sort="period">Period</button></th>
              <th scope="col">Status</th>
            </tr></thead>
            <tbody id="rows"></tbody>
          </table>
          <div id="table-state"></div>
          <div class="tfoot"><span id="row-count" aria-live="polite"></span></div>
        </section>
      </div>
      <aside class="panel detail" id="detail" aria-label="Roadworks details"></aside>
    </div>`;

  const $ = (sel) => main.querySelector(sel);
  const tbody = $('#rows');
  const detailEl = $('#detail');
  const stage = $('#rv-stage');

  function url() {
    const q = new URLSearchParams();
    if (filter.status) q.set('status', filter.status);
    if (filter.motorway) q.set('motorway', filter.motorway);
    if (filter.search) q.set('search', filter.search);
    const s = q.toString();
    return `/roadworks${selected ? `/${selected}` : ''}${s ? `?${s}` : ''}`;
  }

  function setTitle() {
    document.title = `${selected || 'Roadworks'} · Roadworks Cockpit`;
  }

  function markNavigation() {
    document.querySelectorAll('.rail a').forEach((a) => {
      const href = a.getAttribute('href');
      const current = href === '/roadworks?status=Requested' ? filter.status === 'Requested' : href === '/roadworks' && filter.status !== 'Requested';
      if (current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  // ---------- table ----------

  function sorted() {
    const s = SORT[view.sort];
    const rows = [...list].sort((a, b) => a.start.localeCompare(b.start));
    if (!s) return rows;
    rows.sort(s.fn);
    return view.direction === 'desc' ? rows.reverse() : rows;
  }

  function drawHeader() {
    main.querySelectorAll('th[data-sort-col]').forEach((th) => {
      if (th.dataset.sortCol === view.sort) th.setAttribute('aria-sort', view.direction === 'asc' ? 'ascending' : 'descending');
      else th.removeAttribute('aria-sort');
    });
    const by = view.sort ? `${SORT[view.sort].label}, ${view.direction === 'asc' ? 'ascending' : 'descending'}` : 'start date';
    $('#table-caption').textContent = `Roadworks, sorted by ${by}`;
  }

  function drawTable() {
    drawHeader();
    const rows = sorted();
    $('#row-count').textContent = `${rows.length} roadworks`;
    $('#table-state').innerHTML = rows.length ? '' : `<div class="state"><h2>No roadworks found</h2><p>Adjust the filters or reset them.</p><button class="btn secondary" type="button" data-action="reset-filters">Reset filters</button></div>`;
    tbody.innerHTML = rows.map((rw) => `
      <tr data-id="${esc(rw.id)}" ${rw.id === selected ? 'aria-current="true"' : ''}>
        <td class="id"><a href="/roadworks/${esc(rw.id)}">${esc(rw.id)}</a></td>
        <td>${esc(rw.motorway)}<span class="sub">${esc(rw.direction)}</span></td>
        <td>km ${km(rw.fromKm)}–${km(rw.toKm)}<span class="sub">${esc(rw.section)}</span></td>
        <td>${esc(rw.workType)}</td>
        <td><span class="nowrap">${shortPeriod(rw)}</span><span class="sub">${esc(rw.workingHours)}</span></td>
        <td>${badge(rw.status)}${rw.conflicts.length && rw.status === 'Requested' ? `<span class="warnicon" role="img" aria-label="Conflict">${icons.warn()}</span>` : ''}</td>
      </tr>`).join('');
  }

  function skeleton() {
    $('#roadworks-table').setAttribute('aria-busy', 'true');
    $('#table-state').innerHTML = '';
    tbody.innerHTML = Array.from({ length: 6 }, () => `<tr class="skeleton" aria-hidden="true">${'<td><span></span></td>'.repeat(6)}</tr>`).join('');
    $('#row-count').textContent = 'Loading roadworks …';
  }

  async function loadList() {
    const token = ++listToken;
    skeleton();
    const q = new URLSearchParams();
    if (filter.status) q.set('status', filter.status);
    if (filter.motorway) q.set('motorway', filter.motorway);
    if (filter.search) q.set('search', filter.search);
    try {
      const data = await api.get(`/api/roadworks${q.toString() ? `?${q}` : ''}`);
      if (token !== listToken) return;
      list = data;
      drawTable();
    } catch (err) {
      if (token !== listToken) return;
      list = [];
      $('#row-count').textContent = '';
      tbody.innerHTML = '';
      $('#table-state').innerHTML = `<div class="banner" role="alert">${icons.error(20)}<span>The roadworks couldn't be loaded. ${esc(err.message)}</span><button class="btn secondary" type="button" data-action="retry">Try again</button></div>`;
    } finally {
      if (token === listToken) $('#roadworks-table').removeAttribute('aria-busy');
    }
  }

  // ---------- route view ----------

  function drawRouteView() {
    const number = rvMotorway || detail?.motorway || filter.motorway || 'A 10';
    const mw = meta.motorways.find((m) => m.number === number) || meta.motorways[0];
    $('#rv-motorway').value = mw.number;
    main.querySelectorAll('[data-rv]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rv === view.routeView)));
    const items = all.filter((rw) => rw.motorway === mw.number);
    const sel = detail && detail.motorway === mw.number ? detail.id : null;
    const info = routeView({ stage, scale: $('#rv-scale'), motorway: mw, items: items.map((rw) => (rw.id === sel ? detail : rw)), selected: sel, mode: view.routeView });
    const zoomed = info.from > 0 || info.to < mw.lengthKm;
    $('#rv-sub').textContent = `${mw.name} · ${zoomed ? `km ${info.from}–${info.to}` : `${mw.lengthKm} km`}`;
    $('#rv-count').textContent = `${info.count} roadworks in view`;
    $('#rv-front').textContent = mw.directions[0];
  }

  // ---------- detail ----------

  function actions(rw) {
    if (user.role === 'Control center' && rw.status === 'Requested') {
      return '<button class="btn danger" type="button" data-action="reject">Reject</button><button class="btn primary" type="button" data-action="approve">Approve</button>';
    }
    if (user.role === 'Planning' && rw.status === 'Draft') {
      return '<button class="btn primary" type="button" data-action="submit">Submit for review</button>';
    }
    return '';
  }

  function drawDetail() {
    const rw = detail;
    if (!rw) {
      detailEl.setAttribute('aria-label', 'Roadworks details');
      detailEl.innerHTML = `<div class="empty-detail">
        <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><rect x="6" y="30" width="44" height="18" rx="3" fill="#e4e7eb"/><path d="M14 30 22 8h12l8 22" fill="#58636e"/><path d="M28 10v4M28 18v4M28 26v4" stroke="#fff" stroke-width="2"/><rect x="19" y="34" width="18" height="10" rx="2" fill="#d92d20"/><path d="M21 42l4-6M27 42l4-6M33 42l2-3" stroke="#fff" stroke-width="2"/></svg>
        <p>Select roadworks in the list or in the route view.</p></div>`;
      return;
    }
    const k = rw.conflicts[0];
    const showConflict = k && ['Requested', 'Draft'].includes(rw.status);
    const d = rw.decision;
    const buttons = actions(rw);
    detailEl.setAttribute('aria-label', `Details for ${rw.id}`);
    detailEl.innerHTML = `
      <div class="scroll">
        <div class="d-head">
          <div class="row"><span class="id">${esc(rw.id)}</span>${badge(rw.status)}<button class="close" type="button" data-action="close">✕</button></div>
          <h2 id="detail-title">${esc(rw.workType)}</h2>
          <div class="where">${esc(rw.motorway)} · km ${km(rw.fromKm)}–${km(rw.toKm)} · ${esc(rw.direction)}</div>
        </div>
        <div class="road3d" id="road" role="img"></div>
        <div class="legend"><span><i style="background:repeating-linear-gradient(-45deg,#d92d20 0 3px,#fff 3px 6px)"></i>Guide beacons</span><span><i style="background:#77828d"></i>Work zone</span>${rw.conflicts.length ? '<span><i style="background:repeating-linear-gradient(-45deg,#d92d20 0 3px,rgba(217,45,32,.3) 3px 6px)"></i>Overlap</span>' : ''}</div>
        ${showConflict ? `<div class="alert" role="note">${icons.warn(20)}<div><b>Conflict with ${esc(k.id)}</b>Overlap on km ${km(k.fromKm)}–${km(k.toKm)} from ${shortDate(k.start)} to ${shortDate(k.end)} <a href="/roadworks/${esc(k.id)}" data-select="${esc(k.id)}">Show</a></div></div>` : ''}
        ${d ? `<div class="alert ${d.type === 'rejected' ? 'bad' : 'info'}" role="note">${d.type === 'rejected' ? icons.error(20) : icons.info(20)}<div><b>${d.type === 'rejected' ? 'Rejected' : 'Approved'} by ${esc(d.by)} on ${longDate(d.on)}</b>${d.reason ? esc(d.reason) : ''}</div></div>` : ''}
        <div class="d-body">
          <dl>
            <div class="w"><dt>Section</dt><dd>${esc(rw.section)}</dd></div>
            <div><dt>Period</dt><dd>${period(rw)}</dd></div>
            <div><dt>Working hours</dt><dd>${esc(rw.workingHours)}</dd></div>
            <div><dt>Traffic management</dt><dd>${esc(rw.trafficManagement)}</dd></div>
            <div><dt>Site manager</dt><dd>${esc(rw.siteManager)}</dd></div>
            ${rw.description ? `<div class="w"><dt>Description</dt><dd>${esc(rw.description)}</dd></div>` : ''}
          </dl>
        </div>
      </div>
      ${buttons ? `<div class="d-foot">${buttons}</div>` : ''}`;
    roadScene(detailEl.querySelector('#road'), detailScene(rw));
    showMoreHint();
  }

  async function loadDetail() {
    const token = ++detailToken;
    if (!selected) {
      detail = null;
      drawDetail();
      drawRouteView();
      return;
    }
    try {
      const rw = await api.get(`/api/roadworks/${encodeURIComponent(selected)}`);
      if (token !== detailToken) return;
      if (detail?.motorway !== rw.motorway) rvMotorway = null;
      detail = rw;
      drawDetail();
    } catch (err) {
      if (token !== detailToken) return;
      detail = null;
      detailEl.innerHTML = `<div class="empty-detail" role="alert"><p>${esc(err.message)}</p></div>`;
    }
    drawRouteView();
  }

  function select(id) {
    if (id === selected) return;
    selected = id;
    history.pushState({}, '', url());
    setTitle();
    tbody.querySelectorAll('tr[data-id]').forEach((tr) => {
      if (tr.dataset.id === id) tr.setAttribute('aria-current', 'true');
      else tr.removeAttribute('aria-current');
    });
    loadDetail();
  }

  async function refresh() {
    await Promise.all([loadList(), loadAll(), loadDetail()]);
    drawRouteView();
  }

  async function loadAll() {
    try {
      all = await api.get('/api/roadworks');
    } catch {
      all = [];
    }
  }

  // ---------- decisions ----------

  async function approve(rw) {
    const k = rw.conflicts[0];
    const ok = await dialog({
      title: `Approve ${rw.id}?`,
      text: `The roadworks on the ${esc(rw.motorway)} will be approved for ${period(rw)}.`,
      fields: k ? `<div class="alert" role="note" style="margin:0">${icons.warn(20)}<div><b>Warning</b>${esc(rw.id)} overlaps with ${esc(k.id)}.</div></div>` : '',
      confirm: 'Approve',
    });
    if (!ok) return;
    try {
      await api.post(`/api/roadworks/${rw.id}/decision`, { decision: 'approve' });
      toast(`${rw.id} has been approved.`);
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function reject(rw) {
    const values = await dialog({
      title: `Reject ${rw.id}?`,
      text: 'Planning will see your reason and can register the roadworks again.',
      fields: `<div class="fld"><label for="reason">Reason</label><textarea class="ctl" id="reason" name="reason" aria-describedby="reason-error"></textarea><p class="err" id="reason-error" hidden></p></div>`,
      confirm: 'Reject',
      danger: true,
      validate: (v, form) => {
        if (v.reason.trim()) return true;
        const field = form.querySelector('#reason');
        const msg = form.querySelector('#reason-error');
        field.setAttribute('aria-invalid', 'true');
        msg.innerHTML = `${icons.error()}Please give a reason for the rejection.`;
        msg.hidden = false;
        field.focus();
        return false;
      },
    });
    if (!values) return;
    try {
      await api.post(`/api/roadworks/${rw.id}/decision`, { decision: 'reject', reason: values.reason });
      toast(`${rw.id} has been rejected.`);
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function submit(rw) {
    try {
      await api.post(`/api/roadworks/${rw.id}/submit`);
      toast(`${rw.id} has been submitted for review.`);
      await refresh();
    } catch (err) {
      const details = Object.values(err.fields || {});
      toast(details.length ? `${err.message} ${details.join(' ')}` : err.message, 'error');
    }
  }

  // ---------- events ----------

  main.querySelector('.statusfilter').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-status]');
    if (!btn) return;
    filter.status = btn.dataset.status;
    main.querySelectorAll('[data-status]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    history.replaceState({}, '', url());
    markNavigation();
    loadList();
  });

  $('#f-motorway').addEventListener('change', (e) => {
    filter.motorway = e.target.value;
    history.replaceState({}, '', url());
    loadList();
  });

  let searchTimer = 0;
  $('#f-search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      filter.search = e.target.value.trim();
      history.replaceState({}, '', url());
      loadList();
    }, 300);
  });
  main.querySelector('.filters').addEventListener('submit', (e) => e.preventDefault());

  main.querySelector('thead').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sort]');
    if (!btn) return;
    const key = btn.dataset.sort;
    view.direction = view.sort === key && view.direction === 'asc' ? 'desc' : 'asc';
    view.sort = key;
    drawTable();
  });

  $('#table-state').addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'retry') return loadList();
    if (action === 'reset-filters') {
      filter.status = '';
      filter.motorway = '';
      filter.search = '';
      $('#f-motorway').value = '';
      $('#f-search').value = '';
      main.querySelectorAll('[data-status]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.status === '')));
      history.replaceState({}, '', url());
      markNavigation();
      return loadList();
    }
  });

  tbody.addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (!tr) return;
    e.preventDefault();
    select(tr.dataset.id);
  });

  detailEl.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-select]');
    if (link) {
      e.preventDefault();
      return select(link.dataset.select);
    }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action || !detail) return;
    if (action === 'close') {
      selected = null;
      history.pushState({}, '', url());
      setTitle();
      tbody.querySelectorAll('tr[aria-current]').forEach((tr) => tr.removeAttribute('aria-current'));
      return loadDetail();
    }
    if (action === 'approve') return approve(detail);
    if (action === 'reject') return reject(detail);
    if (action === 'submit') return submit(detail);
  });

  main.querySelector('.route-view').addEventListener('click', (e) => {
    const block = e.target.closest('.blk[data-id]');
    if (block) return select(block.dataset.id);
    const mode = e.target.closest('[data-rv]');
    if (mode) {
      view.routeView = mode.dataset.rv;
      return drawRouteView();
    }
    if (e.target.closest('[data-action="toggle-route-view"]')) {
      view.routeViewHidden = !view.routeViewHidden;
      const section = main.querySelector('.route-view');
      section.classList.toggle('collapsed', view.routeViewHidden);
      const btn = e.target.closest('[data-action="toggle-route-view"]');
      btn.setAttribute('aria-expanded', String(!view.routeViewHidden));
      btn.textContent = view.routeViewHidden ? 'Show' : 'Hide';
      if (!view.routeViewHidden) drawRouteView();
    }
  });

  $('#rv-motorway').addEventListener('change', (e) => {
    rvMotorway = e.target.value;
    drawRouteView();
  });

  // The detail panel ends at the bottom of the window wherever it starts, so the decision buttons stay in view.
  const split = $('.split');
  function showMoreHint() {
    const s = detailEl.querySelector('.scroll');
    detailEl.classList.toggle('more', !!s && s.scrollHeight - s.scrollTop - s.clientHeight > 1);
  }
  function fitDetail() {
    const top = Math.max(split.getBoundingClientRect().top, parseFloat(getComputedStyle(detailEl).top) || 0);
    detailEl.style.setProperty('--fit-height', `${Math.floor(innerHeight - top - 16)}px`);
    showMoreHint();
  }
  fitDetail();
  detailEl.addEventListener('scroll', showMoreHint, { capture: true, passive: true });
  addEventListener('scroll', fitDetail, { passive: true, signal: ac.signal });
  addEventListener('resize', () => {
    fitDetail();
    if (stage.isConnected) callout(stage, detail);
  }, { signal: ac.signal });

  setTitle();
  markNavigation();
  await refresh();
}
