// Roadworks Cockpit: a small demo server for practicing UI tests with Playwright.
// No dependencies: Node's http module serves the web app from ./public and a JSON API under /api.
// Demo data lives in datasets. Everyone who signs in normally shares the "default" one.
// A login with a `dataset` key (the test helper does that) gets its own copy, so parallel tests stay independent.

'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const LATENCY_MS = Number(process.env.LATENCY_MS ?? 250);
const PUBLIC_DIR = path.join(__dirname, 'public');
const SEED = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'seed.json'), 'utf8'));

const USERS = {
  planning: { password: 'planning', name: 'A. Baum', role: 'Planning' },
  control: { password: 'control', name: 'K. Lehmann', role: 'Control center' },
};

const STATUSES = ['Draft', 'Requested', 'Approved', 'Active', 'Completed', 'Rejected'];
const OCCUPYING = ['Requested', 'Approved', 'Active'];
const WORKING_HOURS = ['Day 9:00–15:00', 'Night 20:00–5:00', '24/7'];
const TRAFFIC_MANAGEMENT = ['1 lane closed', '2 lanes closed', 'Hard shoulder closed', 'Full closure'];
const WORK_TYPES = ['Resurfacing', 'Road repair', 'Road markings', 'Crash barrier renewal', 'Bridge inspection', 'Bridge repair', 'Drainage', 'Vegetation work', 'Noise barrier'];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

// ---------- datasets and sessions ----------

const datasets = new Map([['default', structuredClone(SEED.roadworks)]]);
const MAX_DATASETS = 500;
const sessions = new Map();
const MAX_SESSIONS = 1000;

function datasetFor(key) {
  if (!datasets.has(key)) {
    if (datasets.size >= MAX_DATASETS) {
      const oldest = [...datasets.keys()].find((k) => k !== 'default');
      datasets.delete(oldest);
    }
    datasets.set(key, structuredClone(SEED.roadworks));
  }
  return datasets.get(key);
}

function newSession(user, dataset) {
  if (sessions.size >= MAX_SESSIONS) sessions.delete(sessions.keys().next().value);
  const id = crypto.randomBytes(18).toString('base64url');
  datasetFor(dataset);
  sessions.set(id, { user, dataset });
  return id;
}

function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i <= 0) continue;
    const raw = part.slice(i + 1).trim();
    // Other apps on localhost share these cookies; one that isn't valid URI encoding must not break this app.
    try {
      out[part.slice(0, i).trim()] = decodeURIComponent(raw);
    } catch {
      out[part.slice(0, i).trim()] = raw;
    }
  }
  return out;
}

function sessionOf(req) {
  const id = cookies(req).sid;
  return id && sessions.has(id) ? sessions.get(id) : null;
}

// ---------- helpers ----------

function send(res, status, body, headers = {}) {
  const data = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(data);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) { reject(new Error('too large')); req.destroy(); }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('not JSON')); }
    });
    req.on('error', reject);
  });
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const toNumber = (v) => {
  if (typeof v === 'number') return v;
  const text = String(v ?? '').trim();
  return text === '' ? NaN : Number(text);
};
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v ?? '')) && !Number.isNaN(Date.parse(v));
const motorway = (number) => SEED.motorways.find((m) => m.number === number);

function sameRoad(a, b) {
  if (a.motorway !== b.motorway) return false;
  return a.direction === b.direction || a.direction === 'both directions' || b.direction === 'both directions';
}

function conflicts(rw, all) {
  if (!['Draft', ...OCCUPYING].includes(rw.status)) return [];
  return all
    .filter((o) => o.id !== rw.id && OCCUPYING.includes(o.status) && sameRoad(o, rw))
    .filter((o) => o.fromKm < rw.toKm && o.toKm > rw.fromKm)
    .map((o) => ({
      id: o.id,
      status: o.status,
      workType: o.workType,
      fullFromKm: o.fromKm,
      fullToKm: o.toKm,
      fromKm: Math.max(o.fromKm, rw.fromKm),
      toKm: Math.min(o.toKm, rw.toKm),
      start: o.start > rw.start ? o.start : rw.start,
      end: o.end < rw.end ? o.end : rw.end,
    }));
}

const withConflicts = (rw, all) => ({ ...rw, conflicts: conflicts(rw, all) });

function stats(all) {
  const out = { total: all.length, conflicts: 0 };
  for (const s of STATUSES) out[s] = all.filter((rw) => rw.status === s).length;
  out.conflicts = all.filter((rw) => rw.status === 'Requested' && conflicts(rw, all).length).length;
  return out;
}

function validate(input, today) {
  const errors = {};
  const mw = motorway(input.motorway);
  if (!mw) errors.motorway = 'Choose a motorway.';
  if (!input.direction || (mw && ![...mw.directions, 'both directions'].includes(input.direction))) errors.direction = 'Choose a direction.';

  const from = toNumber(input.fromKm);
  const to = toNumber(input.toKm);
  if (!Number.isFinite(from) || from < 0) errors.fromKm = 'Enter where the section starts, in km.';
  if (!Number.isFinite(to) || to < 0) errors.toKm = 'Enter where the section ends, in km.';
  if (mw && Number.isFinite(to) && to > mw.lengthKm) errors.toKm = `The ${mw.number} is only ${mw.lengthKm} km long.`;
  if (!isDate(input.start)) errors.start = 'Enter the start as a date.';
  else if (input.start < today) errors.start = "The start can't be in the past.";
  if (!isDate(input.end)) errors.end = 'Enter the end as a date.';
  else if (isDate(input.start) && input.end < input.start) errors.end = 'The end is before the start.';
  if (!WORKING_HOURS.includes(input.workingHours)) errors.workingHours = 'Choose the working hours.';
  if (!WORK_TYPES.includes(input.workType)) errors.workType = 'Choose a work type.';
  if (!TRAFFIC_MANAGEMENT.includes(input.trafficManagement)) errors.trafficManagement = 'Choose the traffic management.';
  return errors;
}

function closedLanes(trafficManagement, lanes) {
  if (trafficManagement === 'Full closure') return lanes;
  if (trafficManagement === '2 lanes closed') return Math.min(2, lanes);
  if (trafficManagement === 'Hard shoulder closed') return 0;
  return 1;
}

function nextId(all) {
  const max = Math.max(...all.map((rw) => Number(rw.id.slice(-4))));
  return `RW-26-${String(max + 1).padStart(4, '0')}`;
}

// ---------- API ----------

async function api(req, res, url) {
  const { pathname, searchParams } = url;
  const method = req.method;

  if (pathname === '/api/health') return send(res, 200, { ok: true });
  if (pathname === '/api/meta' && method === 'GET') {
    return send(res, 200, { today: SEED.today, asOf: SEED.asOf, motorways: SEED.motorways, workTypes: WORK_TYPES, trafficManagement: TRAFFIC_MANAGEMENT, workingHours: WORKING_HOURS });
  }

  if (pathname === '/api/login' && method === 'POST') {
    const body = await readJson(req);
    const user = USERS[String(body.username || '').trim().toLowerCase()];
    await delay(LATENCY_MS);
    if (!user || user.password !== body.password) return send(res, 401, { error: 'Incorrect username or password.' });
    const old = cookies(req).sid;
    if (old) sessions.delete(old);
    // A test passes its own dataset key once; the cookie keeps it for later logins in the same browser context.
    const valid = (k) => /^[\w-]{1,80}$/.test(String(k || ''));
    const dataset = valid(body.dataset) ? String(body.dataset) : valid(cookies(req).dataset) ? cookies(req).dataset : 'default';
    const sid = newSession({ name: user.name, role: user.role }, dataset);
    const setCookies = [`sid=${sid}; HttpOnly; SameSite=Lax; Path=/`];
    if (valid(body.dataset)) setCookies.push(`dataset=${dataset}; HttpOnly; SameSite=Lax; Path=/`);
    return send(res, 200, { name: user.name, role: user.role }, { 'Set-Cookie': setCookies });
  }

  if (pathname === '/api/logout' && method === 'POST') {
    const sid = cookies(req).sid;
    if (sid) sessions.delete(sid);
    return send(res, 204, undefined, { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
  }

  const session = sessionOf(req);
  if (pathname === '/api/me' && method === 'GET') return send(res, 200, session ? session.user : null);
  if (!session) return send(res, 401, { error: 'Please sign in.' });
  const user = session.user;
  const all = datasetFor(session.dataset);

  if (pathname === '/api/demo-data/reset' && method === 'POST') {
    datasets.set(session.dataset, structuredClone(SEED.roadworks));
    return send(res, 204);
  }

  if (pathname === '/api/stats' && method === 'GET') return send(res, 200, stats(all));

  if (pathname === '/api/conflicts' && method === 'GET') {
    const probe = {
      id: '',
      status: 'Draft',
      motorway: searchParams.get('motorway') || '',
      direction: searchParams.get('direction') || '',
      fromKm: toNumber(searchParams.get('fromKm')),
      toKm: toNumber(searchParams.get('toKm')),
      start: searchParams.get('start') || '',
      end: searchParams.get('end') || '',
    };
    if (!Number.isFinite(probe.fromKm) || !Number.isFinite(probe.toKm) || probe.toKm <= probe.fromKm) return send(res, 200, []);
    return send(res, 200, conflicts(probe, all));
  }

  if (pathname === '/api/roadworks' && method === 'GET') {
    await delay(LATENCY_MS);
    const status = searchParams.get('status');
    const number = searchParams.get('motorway');
    const search = (searchParams.get('search') || '').trim();
    let list = all;
    if (status) list = list.filter((rw) => rw.status === status);
    if (number) list = list.filter((rw) => rw.motorway.startsWith(number));
    if (search) list = list.filter((rw) => [rw.id, rw.motorway, rw.section, rw.workType, rw.siteManager].some((f) => f.includes(search)));
    return send(res, 200, list.map((rw) => withConflicts(rw, all)));
  }

  if (pathname === '/api/roadworks' && method === 'POST') {
    if (user.role !== 'Planning') return send(res, 403, { error: 'Only Planning can register roadworks.' });
    const body = await readJson(req);
    const action = body.action === 'draft' ? 'draft' : 'submit';
    const errors = validate(body, SEED.today);
    await delay(LATENCY_MS);
    if (Object.keys(errors).length) return send(res, 400, { error: 'Please check the marked fields.', fields: errors });
    const mw = motorway(body.motorway);
    const fromKm = toNumber(body.fromKm);
    const toKm = toNumber(body.toKm);
    const created = {
      id: nextId(all),
      motorway: mw.number,
      direction: body.direction,
      section: String(body.section || '').trim().slice(0, 120) || 'Section to be confirmed',
      fromKm: Number.isFinite(fromKm) ? fromKm : 0,
      toKm: Number.isFinite(toKm) ? toKm : 0,
      workType: WORK_TYPES.includes(body.workType) ? body.workType : 'Road repair',
      trafficManagement: TRAFFIC_MANAGEMENT.includes(body.trafficManagement) ? body.trafficManagement : '1 lane closed',
      lanes: mw.lanes,
      closedLanes: closedLanes(body.trafficManagement, mw.lanes),
      workingHours: WORKING_HOURS.includes(body.workingHours) ? body.workingHours : 'Day 9:00–15:00',
      start: isDate(body.start) ? body.start : SEED.today,
      end: isDate(body.end) ? body.end : SEED.today,
      status: action === 'draft' ? 'Draft' : 'Requested',
      siteManager: user.name,
      description: String(body.description || '').trim().slice(0, 1000),
    };
    all.push(created);
    return send(res, 201, withConflicts(created, all));
  }

  const match = pathname.match(/^\/api\/roadworks\/(RW-\d{2}-\d{4})(?:\/(decision|submit))?$/);
  if (match) {
    const rw = all.find((x) => x.id === match[1]);
    if (!rw) return send(res, 404, { error: `${match[1]} doesn't exist.` });

    if (!match[2] && method === 'GET') {
      await delay(LATENCY_MS);
      return send(res, 200, withConflicts(rw, all));
    }

    if (match[2] === 'decision' && method === 'POST') {
      if (user.role !== 'Control center') return send(res, 403, { error: 'Only the control center can approve or reject roadworks.' });
      if (rw.status !== 'Requested') return send(res, 409, { error: `${rw.id} isn't waiting for a decision.` });
      const body = await readJson(req);
      const reason = String(body.reason || '').trim().slice(0, 500);
      if (body.decision === 'reject' && !reason) return send(res, 400, { error: 'Please give a reason for the rejection.', fields: { reason: 'Please give a reason for the rejection.' } });
      if (!['approve', 'reject'].includes(body.decision)) return send(res, 400, { error: 'Unknown decision.' });
      await delay(LATENCY_MS);
      rw.status = body.decision === 'approve' ? 'Approved' : 'Rejected';
      rw.decision = { type: body.decision === 'approve' ? 'approved' : 'rejected', by: user.name, on: SEED.today, reason };
      return send(res, 200, withConflicts(rw, all));
    }

    if (match[2] === 'submit' && method === 'POST') {
      if (user.role !== 'Planning') return send(res, 403, { error: 'Only Planning can submit roadworks.' });
      if (rw.status !== 'Draft') return send(res, 409, { error: `${rw.id} isn't a draft.` });
      const errors = validate(rw, SEED.today);
      if (Object.keys(errors).length) return send(res, 400, { error: "The draft isn't complete yet.", fields: errors });
      await delay(LATENCY_MS);
      rw.status = 'Requested';
      return send(res, 200, withConflicts(rw, all));
    }
  }

  return send(res, 404, { error: "This API endpoint doesn't exist." });
}

// ---------- static files ----------

function staticFile(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (!path.extname(rel)) rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else if (req.method === 'GET' || req.method === 'HEAD') staticFile(req, res, url);
    else res.writeHead(405).end();
  } catch (err) {
    if (!res.headersSent) send(res, 400, { error: "The request couldn't be read." });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Roadworks Cockpit is running at http://localhost:${PORT}`);
  console.log('Demo accounts: planning / planning and control / control');
});

// Also answer on IPv6 localhost, so http://localhost works however it resolves.
if (HOST === '127.0.0.1') {
  const v6 = http.createServer(server.listeners('request')[0]);
  v6.on('error', () => {});
  v6.listen(PORT, '::1');
}
