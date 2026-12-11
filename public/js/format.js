// Formatting helpers. Everything that ends up in innerHTML goes through esc().

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const km = (n) => (Number.isFinite(n) ? n.toFixed(1) : '–');

export function longDate(iso) {
  const [y, m, d] = String(iso).split('-');
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

export function shortDate(iso) {
  const [, m, d] = String(iso).split('-');
  return `${MONTHS[Number(m) - 1]} ${Number(d)}`;
}

export function period(rw) {
  return rw.start === rw.end ? longDate(rw.start) : `${shortDate(rw.start)}–${longDate(rw.end)}`;
}

export const shortPeriod = (rw) => `${shortDate(rw.start)}–${shortDate(rw.end)}`;

export const statusLabel = (s) => (s === 'Requested' ? 'In review' : s);

export const badgeClass = (s) => `b-${s.toLowerCase()}`;

export const badge = (s) => `<span class="badge ${badgeClass(s)}">${esc(statusLabel(s))}</span>`;

export const motorwayNumber = (motorway) => Number(String(motorway).replace(/\D/g, ''));

export const parseKm = (text) => Number(String(text ?? '').trim());
