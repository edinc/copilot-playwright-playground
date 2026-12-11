// The route view: one motorway as a 3D ribbon with a block per roadworks.
// Mode "section" zooms to the stretch around the selected roadworks, mode "route" shows the whole route.

import { esc, km, statusLabel } from '../format.js';

const COLORS = {
  Active: ['#2f9e5b', '#23794a', '#1b5e3a'],
  Requested: ['#f0b429', '#c98f0a', '#a87505'],
  Approved: ['#3b82c4', '#2c66a0', '#23527f'],
  Draft: ['#d5dbe1', '#b9c1c9', '#a2abb5'],
  Rejected: ['#c3cad3', '#a8b1ba', '#8f99a4'],
  Completed: ['#c3cad3', '#a8b1ba', '#8f99a4'],
  Conflict: ['#e5484d', '#c03a3e', '#9e2f33'],
};

function block({ left, width, top, height, h, z = 0, colors, id, label, pressed }) {
  const [c, c2, c3] = colors;
  const style = `left:${left}%;width:${width}%;top:${top}%;height:${height}%;--h:${h}px;--z:${z}px;--c:${c};--c2:${c2};--c3:${c3}`;
  const faces = '<span class="lift"><b class="l"></b><b class="r"></b><b class="f"></b><b class="t"></b></span>';
  if (!id) return `<span class="blk" aria-hidden="true" style="${style}">${faces}</span>`;
  return `<button class="blk" type="button" data-id="${esc(id)}" aria-pressed="${pressed}" aria-label="${esc(label)}" style="${style}">${faces}</button>`;
}

export function routeView({ stage, scale, motorway, items, selected, mode }) {
  const ribbon = stage.querySelector('.ribbon');
  const sel = items.find((rw) => rw.id === selected);
  const zoom = mode === 'section' && sel;
  const L = motorway.lengthKm;
  const from = zoom ? Math.max(0, Math.floor(sel.fromKm - 8)) : 0;
  const to = zoom ? Math.min(L, Math.ceil(sel.toKm + 8)) : L;
  const span = to - from;
  const pct = (k) => ((k - from) / span) * 100;
  const visible = items.filter((rw) => rw.toKm > from && rw.fromKm < to && rw.status !== 'Completed');
  const dirs = motorway.directions;

  let html = '<i class="mid"></i><i class="dash" style="top:25%"></i><i class="dash" style="top:75%"></i>';
  const step = span > 120 ? 10 : span > 40 ? 5 : 1;
  for (let k = Math.ceil(from / step) * step; k <= to; k += step) html += `<i class="tick" style="left:${pct(k)}%"></i>`;

  const placed = visible
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((rw) => {
      const side = rw.direction === 'both directions' ? 'both' : rw.direction === dirs[0] ? 'near' : 'far';
      const l = Math.max(rw.fromKm, from);
      const r = Math.min(rw.toKm, to);
      return {
        rw, side,
        left: pct(l),
        width: Math.max(pct(r) - pct(l), zoom ? 1 : 2.2),
        top: side === 'both' ? 8 : side === 'near' ? 56 : 8,
        height: side === 'both' ? 84 : 36,
        h: rw.status === 'Rejected' ? 6 : 14 + 12 * Math.max(rw.closedLanes, 1),
      };
    });

  const caps = [];
  for (const k of sel?.conflicts || []) {
    const other = placed.find((p) => p.rw.id === k.id);
    const mine = placed.find((p) => p.rw.id === sel.id);
    if (!other || !mine) continue;
    if (mine.side !== 'both') { mine.top = mine.side === 'near' ? 74 : 8; mine.height = 18; }
    if (other.side !== 'both') { other.top = other.side === 'near' ? 54 : 28; other.height = 18; }
    const l = Math.max(k.fromKm, from);
    const r = Math.min(k.toKm, to);
    caps.push({ left: pct(l), width: Math.max(pct(r) - pct(l), 1), top: Math.min(mine.top, other.top), height: Math.abs(mine.top - other.top) + 18, z: Math.max(mine.h, other.h), colors: COLORS.Conflict, h: 8 });
  }

  for (const p of placed) {
    html += block({
      left: p.left, width: p.width, top: p.top, height: p.height, h: p.h,
      colors: COLORS[p.rw.status], id: p.rw.id, pressed: p.rw.id === selected,
      label: `${p.rw.id}, km ${km(p.rw.fromKm)} to ${km(p.rw.toKm)}, ${p.rw.direction}, ${statusLabel(p.rw.status)}`,
    });
  }
  for (const c of caps) html += block(c);
  ribbon.innerHTML = html;
  ribbon.setAttribute('aria-label', `Route view ${motorway.number}, km ${from} to ${to}`);

  const marks = [];
  const labelStep = span > 120 ? 50 : span > 40 ? 20 : span > 15 ? 5 : 2;
  for (let k = Math.ceil(from / labelStep) * labelStep; k < to; k += labelStep) {
    if (pct(k) > 90) break;
    marks.push(`<span style="left:${pct(k)}%;${k === from ? 'transform:none' : ''}">km ${k}</span>`);
  }
  marks.push(`<span style="left:100%;transform:translateX(-100%)">km ${to}</span>`);
  scale.innerHTML = marks.join('');
  callout(stage, sel);
  return { from, to, count: visible.length };
}

export function callout(stage, sel) {
  stage.querySelector('.rv-callout')?.remove();
  const top = stage.querySelector('.blk[aria-pressed="true"] .t');
  if (!top || !sel) return;
  const r = top.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  if (!r.width) return;
  const tip = document.createElement('div');
  tip.className = 'rv-callout';
  tip.setAttribute('aria-hidden', 'true');
  tip.textContent = `${sel.id} · km ${km(sel.fromKm)}–${km(sel.toKm)}${sel.conflicts?.length && sel.status === 'Requested' ? ' · Conflict' : ''}`;
  tip.style.left = `${Math.min(Math.max(r.left + r.width / 2 - s.left, 90), s.width - 90)}px`;
  tip.style.top = `${Math.max(r.top - s.top - 8, 30)}px`;
  stage.appendChild(tip);
}
