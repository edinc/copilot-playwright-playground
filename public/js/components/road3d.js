// Perspective road section built with CSS 3D. Used in the detail panel and in the form preview.

import { esc, km } from '../format.js';

const kmTag = (n) => `km ${km(n)}`;

export function roadScene(el, cfg) {
  const lanes = cfg.lanes;
  const laneW = 100 / (lanes + 0.55);
  const y = (k) => 100 - ((k - cfg.from) / (cfg.to - cfg.from)) * 100;
  const lx = (lane) => (lane - 1) * laneW;
  let p = '<i class="rail"></i><i class="edge" style="left:0"></i>';
  p += `<i class="shoulder" style="left:${lanes * laneW}%;width:${100 - lanes * laneW}%"></i>`;
  for (const z of cfg.zones || []) {
    const left = z.lane === 'S' ? lanes * laneW : lx(z.lane) + (z.half === 'r' ? laneW / 2 : 0);
    const width = z.lane === 'S' ? 100 - lanes * laneW : z.half ? laneW / 2 : laneW;
    p += `<i class="zone ${z.kind}" style="left:${left}%;width:${width}%;top:${y(z.to)}%;height:${y(z.from) - y(z.to)}%"></i>`;
  }
  for (let i = 1; i < lanes; i++) p += `<i class="sep" style="left:calc(${i * laneW}% - 1.5px)"></i>`;
  p += `<i class="edge" style="left:calc(${lanes * laneW}% - 1.5px)"></i>`;
  for (const c of cfg.closures || []) {
    const top = y(c.to);
    const bottom = y(c.from);
    const x = c.lane === 'S' ? lanes * laneW : lx(c.lane);
    p += `<i class="yellow" style="left:calc(${x}% - 2px);top:${top}%;height:${bottom - top}%"></i>`;
    for (let k = 0; k < 8; k++) p += `<i class="beacon" style="left:calc(${x}% + 1px);top:calc(${top + ((bottom - top) * (k + 0.5)) / 8}% - 26px)"></i>`;
    if (c.board) p += `<i class="board" style="left:${x + laneW * 0.12}%;width:${laneW * 0.76}%;top:calc(${Math.min(bottom + 3, 97)}% - 44px)"></i>`;
  }
  if (cfg.ghost) {
    const g = cfg.ghost;
    p += `<i class="ghost" style="left:${lx(g.lane)}%;width:${laneW}%;top:${y(g.to)}%;height:${y(g.from) - y(g.to)}%"><b class="k"></b><b class="l"></b><b class="r"></b><b class="f"></b><b class="t"></b></i>`;
  }
  for (const car of cfg.cars || []) {
    p += `<i class="car ${car.blue ? 'blue' : ''}" style="left:${lx(car.lane) + laneW * 0.2}%;width:${laneW * 0.6}%;top:calc(${car.at}% - 17px)"></i>`;
  }
  el.innerHTML = `<div class="ground"></div><div class="plane">${p}</div>
    <span class="tag far">${esc(cfg.farTag || kmTag(cfg.to))}</span>
    <span class="tag near">${esc(cfg.nearTag || kmTag(cfg.from))}</span>
    <span class="tag dir">${esc(cfg.dir)}</span>
    ${cfg.hint ? `<span class="hint3d">${esc(cfg.hint)}</span>` : ''}`;
  el.setAttribute('aria-label', cfg.label);
}

// Scene for one roadworks in the detail panel.
export function detailScene(rw) {
  const len = rw.toKm - rw.fromKm;
  const pad = Math.max(len * 0.12, 0.3);
  const from = rw.fromKm - pad;
  const to = rw.toKm + pad;
  const zones = [];
  const closures = [];
  const closed = [];
  const lanes = Math.max(rw.lanes, 1);
  for (let i = lanes - rw.closedLanes + 1; i <= lanes; i++) closed.push(i);
  const shoulderOnly = !rw.closedLanes && /Hard shoulder/.test(rw.trafficManagement);
  for (const l of closed) zones.push({ lane: l, kind: 'work', from: rw.fromKm, to: rw.toKm });
  if (shoulderOnly) zones.push({ lane: 'S', kind: 'work', from: rw.fromKm, to: rw.toKm });
  if (closed.length) closures.push({ lane: closed[0], from: rw.fromKm, to: rw.toKm, board: true });
  if (shoulderOnly) closures.push({ lane: 'S', from: rw.fromKm, to: rw.toKm, board: false });

  let overlap = '';
  for (const k of rw.conflicts || []) {
    for (const l of closed.length ? closed : ['S']) zones.push({ lane: l, kind: 'hatch', from: k.fromKm, to: k.toKm });
    overlap = `, overlap with ${k.id} on km ${km(k.fromKm)} to ${km(k.toKm)}`;
  }
  const open = [];
  for (let i = 1; i <= lanes - rw.closedLanes; i++) open.push(i);
  const cars = open.slice(0, 2).map((l, i) => ({ lane: l, at: i ? 38 : 72, blue: i === 1 }));
  const closure = rw.closedLanes ? `${rw.closedLanes} of ${lanes} lanes closed` : rw.trafficManagement;
  return {
    lanes, from, to, zones, closures, cars,
    dir: rw.direction,
    nearTag: `Start km ${km(rw.fromKm)}`,
    farTag: `End km ${km(rw.toKm)}`,
    label: `3D view ${rw.motorway} ${rw.direction}: ${closure} from km ${km(rw.fromKm)} to ${km(rw.toKm)}${overlap}`,
  };
}

// Scene for the form preview: the new section as a translucent volume over existing roadworks.
export function previewScene({ fromKm, toKm, direction, lanes: laneCount, conflicts }) {
  const valid = Number.isFinite(fromKm) && Number.isFinite(toKm) && toKm > fromKm;
  const lanes = laneCount || 3;
  const ends = valid ? [fromKm, toKm] : [0, 10];
  const from = Math.floor(Math.min(ends[0], ...conflicts.map((k) => k.fullFromKm)) - 1);
  const to = Math.ceil(Math.max(ends[1], ...conflicts.map((k) => k.fullToKm)) + 1);
  const zones = [];
  conflicts.forEach((k, i) => {
    const half = conflicts.length > 1 ? (i % 2 ? 'r' : 'l') : undefined;
    zones.push({ lane: lanes, half, kind: k.status.toLowerCase(), from: k.fullFromKm, to: k.fullToKm });
    zones.push({ lane: lanes, half, kind: 'hatch', from: k.fromKm, to: k.toKm });
  });
  return {
    lanes,
    from: Math.max(from, 0),
    to,
    zones,
    ghost: valid ? { lane: lanes, from: fromKm, to: toKm } : null,
    cars: [{ lane: 1, at: 70 }, { lane: Math.min(2, lanes), at: 34, blue: true }],
    dir: direction || 'Direction not set',
    hint: valid ? '' : 'Enter the motorway, direction and section. Your roadworks then appear here.',
    label: valid
      ? `3D preview: new roadworks at km ${km(fromKm)} to ${km(toKm)}, ${conflicts.length} overlaps`
      : '3D preview: location incomplete',
  };
}
