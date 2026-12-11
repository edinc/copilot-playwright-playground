// Entry point: routing, the app shell and the login guard.

import { api, whenUnauthorized } from './api.js';
import { currentUser, metadata, stats, logout } from './store.js';
import { esc } from './format.js';
import { icons, toast } from './ui.js';
import { loginView } from './views/login.js';
import { roadworksView } from './views/roadworks.js';
import { newRoadworksView } from './views/new-roadworks.js';

const root = document.getElementById('app');

const routes = [
  { re: /^\/login$/, view: loginView, isPublic: true },
  { re: /^\/roadworks$/, view: roadworksView },
  { re: /^\/roadworks\/(RW-\d{2}-\d{4})$/, view: roadworksView },
  { re: /^\/new$/, view: newRoadworksView },
];

const NAV_ICONS = {
  roadworks: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 2 5 15h8L9 2ZM3 16h12M6.5 10h5"/></svg>',
  review: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9.5 7 13l8-8"/></svg>',
  new: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="9" cy="9" r="7"/><path d="M9 5.5v7M5.5 9h7"/></svg>',
  reset: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9a6 6 0 1 0 2-4.5M3 3v3.5h3.5"/></svg>',
};

export function navigate(url, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState']({}, '', url);
  render();
}

function initials(name) {
  return name.split(/[\s.]+/).filter(Boolean).map((t) => t[0]).join('').slice(0, 2).toUpperCase();
}

function layout(user, active) {
  root.innerHTML = `
    <header class="topbar">
      <a class="product" href="/roadworks">${icons.logo} Roadworks Cockpit</a>
      <div class="right">
        <span class="demo">Demo data</span>
        <div class="user"><span class="avatar" aria-hidden="true">${esc(initials(user.name))}</span><span>${esc(user.name)}<small>${esc(user.role)}</small></span></div>
        <button class="btn secondary" type="button" id="logout">Sign out</button>
      </div>
    </header>
    <div class="shell">
      <nav class="rail" aria-label="Main navigation">
        <a href="/roadworks" ${active === 'roadworks' ? 'aria-current="page"' : ''}>${NAV_ICONS.roadworks}Roadworks</a>
        <a href="/roadworks?status=Requested" ${active === 'review' ? 'aria-current="page"' : ''}>${NAV_ICONS.review}Review queue<span class="count" id="nav-review"></span></a>
        ${user.role === 'Planning' ? `<a href="/new" ${active === 'new' ? 'aria-current="page"' : ''}>${NAV_ICONS.new}New roadworks</a>` : ''}
        <hr>
        <button class="railbtn" type="button" id="reset-demo">${NAV_ICONS.reset}Reset demo data</button>
      </nav>
      <main class="content" id="content" tabindex="-1"></main>
    </div>`;
  root.querySelector('#logout').addEventListener('click', async () => {
    await logout().catch(() => {});
    navigate('/login');
  });
  root.querySelector('#reset-demo').addEventListener('click', async () => {
    try {
      await api.post('/api/demo-data/reset');
      toast('The demo data has been reset.');
      setTimeout(() => location.reload(), 600);
    } catch (err) {
      toast(err.message, 'error');
    }
  });
  stats().then((s) => {
    const badge = root.querySelector('#nav-review');
    if (badge) badge.textContent = s.Requested;
  }).catch(() => {});
  return root.querySelector('#content');
}

function notFound() {
  document.title = 'Not found · Roadworks Cockpit';
  root.innerHTML = `<main class="panel noaccess" id="content" tabindex="-1">
    <h1>Page not found</h1>
    <p>This address doesn't exist in the Roadworks Cockpit.</p>
    <a class="btn secondary" href="/roadworks">Back to roadworks</a></main>`;
}

let renderToken = 0;
let lastPath = null;

async function render() {
  const token = ++renderToken;
  if (location.pathname === '/') history.replaceState({}, '', `/roadworks${location.search}`);
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const query = new URLSearchParams(location.search);
  const route = routes.find((r) => r.re.test(path));
  try {
    const meta = await metadata();
    if (!route) return notFound();
    const user = route.isPublic ? null : await currentUser();
    if (token !== renderToken) return;
    if (!route.isPublic && !user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
      return;
    }
    const params = path.match(route.re).slice(1);
    await route.view({ root, navigate, params, query, user, meta, layout: (active) => layout(user, active) });
    if (lastPath !== null && lastPath !== path) document.getElementById('content')?.focus({ preventScroll: true });
    lastPath = path;
  } catch (err) {
    root.innerHTML = `<main class="panel noaccess" id="content"><h1>Something went wrong</h1><p>${esc(err.message)}</p>
      <button class="btn secondary" type="button" onclick="location.reload()">Reload</button></main>`;
  }
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  const href = a.getAttribute('href');
  if (href.startsWith('#')) {
    // In-page links such as the skip link move focus without touching the URL, so the view is not rebuilt.
    const target = document.getElementById(decodeURIComponent(href.slice(1)));
    if (target) {
      e.preventDefault();
      target.focus();
    }
    return;
  }
  e.preventDefault();
  navigate(url.pathname + url.search);
});

addEventListener('popstate', render);

whenUnauthorized(() => {
  if (location.pathname !== '/login') navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
});

render();
