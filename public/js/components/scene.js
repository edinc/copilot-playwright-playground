// Isometric roadworks diorama for the login page. Pure decoration, drawn as SVG.

export function scene() {
  const S = 17;
  const C = Math.cos(Math.PI / 6);
  const OX = 360;
  const OY = 110;
  const P = (x, y, z = 0) => [OX + (x - y) * C * S, OY + (x + y) * 0.5 * S - z * S];
  const pts = (arr) => arr.map((q) => P(...q).map((n) => n.toFixed(1)).join(',')).join(' ');
  const poly = (arr, fill) => `<polygon points="${pts(arr)}" fill="${fill}"/>`;
  const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const box = (x0, y0, z0, x1, y1, z1, color, o = {}) =>
    poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.left || shade(color, 0.74)) +
    poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], o.right || shade(color, 0.88)) +
    poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], o.top || color);
  const faceX = (x, y, z) => {
    const [ex, ey] = P(x, y, z);
    return `matrix(${(-C * S).toFixed(2)},${(0.5 * S).toFixed(2)},0,${-S},${ex.toFixed(1)},${ey.toFixed(1)})`;
  };
  const parts = [];
  const add = (key, svg) => parts.push({ key, svg });

  let base = `<ellipse cx="${P(20, 7.5)[0]}" cy="${P(20, 7.5)[1] + 60}" rx="470" ry="120" fill="rgba(31,41,51,.10)" filter="url(#soft)"/>`;
  base += box(-3, -4, -1.4, 43, 19, 0, '#dbe3d6', { left: '#b4c1ae', right: '#c4cfbf' });
  base += poly([[-3, 0, 0.01], [43, 0, 0.01], [43, 14.4, 0.01], [-3, 14.4, 0.01]], '#5b6570');
  base += poly([[-3, -4, 0.01], [43, -4, 0.01], [43, -0.9, 0.01], [-3, -0.9, 0.01]], '#cfd8ca');
  base += poly([[-3, 10.8, 0.015], [43, 10.8, 0.015], [43, 14.4, 0.015], [-3, 14.4, 0.015]], '#66707b');
  base += poly([[14, 7.2, 0.02], [34, 7.2, 0.02], [34, 10.8, 0.02], [14, 10.8, 0.02]], '#7b8590');
  for (let x = -3; x < 43; x += 3) base += poly([[x, 3.55, 0.03], [x + 1.6, 3.55, 0.03], [x + 1.6, 3.7, 0.03], [x, 3.7, 0.03]], '#eef2f5');
  for (let x = -3; x < 8; x += 3) base += poly([[x, 7.15, 0.03], [x + 1.6, 7.15, 0.03], [x + 1.6, 7.3, 0.03], [x, 7.3, 0.03]], '#eef2f5');
  base += poly([[-3, 0.2, 0.03], [43, 0.2, 0.03], [43, 0.38, 0.03], [-3, 0.38, 0.03]], '#eef2f5');
  base += poly([[-3, 10.72, 0.03], [43, 10.72, 0.03], [43, 10.9, 0.03], [-3, 10.9, 0.03]], '#eef2f5');
  base += poly([[8, 7.05, 0.04], [36, 7.05, 0.04], [36, 7.32, 0.04], [8, 7.32, 0.04]], '#f2c200');
  add(-100, base);

  let rail = '';
  for (let x = -2.5; x < 43; x += 2.5) rail += box(x, -0.62, 0, x + 0.16, -0.48, 0.75, '#8d98a4');
  rail += box(-3, -0.66, 0.48, 43, -0.44, 0.78, '#c5cdd5');
  add(-50, rail);

  for (let x = 12; x <= 34; x += 2) {
    add(x + 7.4, box(x, 7.35, 0, x + 0.26, 7.6, 1.45, '#ffffff', { left: 'url(#rw)', right: 'url(#rw)', top: '#e8ecef' }) + box(x - 0.12, 7.25, 0, x + 0.38, 7.7, 0.12, '#2b2f33'));
  }

  for (const x of [5.6, 6.8, 8.0]) {
    const [bx, by] = P(x, 9.2, 0);
    const [tx, ty] = P(x, 9.2, 1.0);
    add(x + 9.2, `<ellipse cx="${bx}" cy="${by}" rx="7" ry="3.6" fill="#2b2f33"/><polygon points="${bx - 5.5},${by} ${bx + 5.5},${by} ${tx},${ty}" fill="#f2711c"/><polygon points="${bx - 3.3},${by - 6} ${bx + 3.3},${by - 6} ${bx + 2.2},${by - 9.5} ${bx - 2.2},${by - 9.5}" fill="#fff"/>`);
  }

  let t = box(9.4, 7.7, 0.35, 10.9, 10.3, 0.62, '#3a4048');
  for (const yy of [7.9, 10.1]) {
    const [wx, wy] = P(10.1, yy, 0.25);
    t += `<ellipse cx="${wx}" cy="${wy}" rx="5.5" ry="6.5" fill="#1f2328"/>`;
  }
  t += box(10.7, 7.6, 0.62, 10.95, 10.4, 3.2, '#2b2f33', { right: 'url(#rw)' });
  t += `<g transform="${faceX(10.95, 7.6, 0.62)}"><circle cx="1.4" cy="1.25" r="0.62" fill="#0b5cad" stroke="#fff" stroke-width="0.14"/>
    <path d="M1.05 1.6 1.8 0.85 M1.05 1.6v-0.45 M1.05 1.6h0.45" fill="none" stroke="#fff" stroke-width="0.17" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="blink"><circle cx="0.28" cy="2.36" r="0.17" fill="#ffb300"/><circle cx="2.52" cy="2.36" r="0.17" fill="#ffb300"/><circle cx="1.4" cy="2.36" r="0.17" fill="#ffb300"/></g></g>`;
  add(19.2, t);

  let truck = `<polygon points="${pts([[18.3, 8.1, 0], [25.2, 8.1, 0], [25.6, 10.8, 0], [18.7, 10.8, 0]])}" fill="rgba(31,41,51,.18)"/>`;
  truck += box(18, 7.8, 0.55, 22.2, 10.3, 1.45, '#e8711c');
  truck += box(18.1, 7.9, 1.45, 22.1, 10.2, 1.62, '#d3d9de');
  truck += box(22.2, 7.8, 0.4, 24.7, 10.3, 2.3, '#e8711c');
  truck += poly([[24.7, 8.1, 1.35], [24.7, 10.0, 1.35], [24.7, 10.0, 2.1], [24.7, 8.1, 2.1]], '#2b3440');
  truck += poly([[22.5, 10.3, 1.4], [24.4, 10.3, 1.4], [24.4, 10.3, 2.1], [22.5, 10.3, 2.1]], '#33404f');
  truck += poly([[18.2, 10.3, 0.75], [22, 10.3, 0.75], [22, 10.3, 0.95], [18.2, 10.3, 0.95]], '#f8f9fa');
  for (const x of [19.2, 23.6]) {
    const [wx, wy] = P(x, 10.3, 0.35);
    truck += `<ellipse cx="${wx}" cy="${wy}" rx="7.5" ry="8.5" fill="#1f2328"/><ellipse cx="${wx}" cy="${wy}" rx="3" ry="3.4" fill="#9aa3ad"/>`;
  }
  truck += box(23.25, 8.85, 2.3, 23.65, 9.25, 2.62, '#ffb300', { top: '#ffd24d' });
  const [bx, by] = P(23.45, 9.05, 2.5);
  truck += `<circle class="blink" cx="${bx}" cy="${by}" r="13" fill="rgba(255,179,0,.28)"/>`;
  add(30.3, truck);

  const car = (x, y, color) => {
    let c = `<polygon points="${pts([[x + 0.3, y + 0.2, 0], [x + 4, y + 0.2, 0], [x + 4.3, y + 1.9, 0], [x + 0.6, y + 1.9, 0]])}" fill="rgba(31,41,51,.18)"/>`;
    c += box(x, y, 0.28, x + 3.6, y + 1.7, 0.92, color);
    c += box(x + 0.7, y + 0.15, 0.92, x + 2.6, y + 1.55, 1.48, color, { left: '#2f3a46', right: '#3a4654' });
    for (const xx of [x + 0.8, x + 2.8]) {
      const [wx, wy] = P(xx, y + 1.7, 0.27);
      c += `<ellipse cx="${wx}" cy="${wy}" rx="4.6" ry="5.2" fill="#1f2328"/>`;
    }
    return c;
  };
  add(28, car(27, 0.95, '#0b5cad'));
  add(8.5, car(4, 4.6, '#eef2f6'));
  add(35.5, car(31, 4.6, '#8a96a3'));

  parts.sort((a, b) => a.key - b.key);
  return `<svg viewBox="0 0 1060 640" focusable="false" aria-hidden="true">
    <defs>
      <pattern id="rw" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4.5" height="9" fill="#d92d20"/><rect x="4.5" width="4.5" height="9" fill="#fff"/></pattern>
      <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>${parts.map((p) => p.svg).join('')}</svg>`;
}
