// Sign-in page with the two demo accounts and the roadworks diorama.

import { login } from '../store.js';
import { icons } from '../ui.js';
import { scene } from '../components/scene.js';

export function loginView({ root, navigate, query }) {
  document.title = 'Sign in · Roadworks Cockpit';
  root.innerHTML = `
    <div class="login">
      <main class="login-panel" id="content" tabindex="-1" aria-labelledby="login-title">
        <div class="product">${icons.logo} Roadworks Cockpit</div>
        <h1 id="login-title">Sign in</h1>
        <p class="lead">Sign in with one of the demo accounts. Each account has its own role.</p>
        <form id="login-form" novalidate>
          <p class="formerror" id="login-error" role="alert" hidden></p>
          <div class="fld"><label for="username">Username</label><input class="ctl" id="username" name="username" autocomplete="username" spellcheck="false"></div>
          <div class="fld"><label for="password">Password</label><input class="ctl" id="password" name="password" type="password" autocomplete="current-password"></div>
          <button class="btn primary wide" type="submit">Sign in</button>
        </form>
        <section class="accounts" aria-labelledby="accounts-title">
          <h2 id="accounts-title">Demo accounts</h2>
          <table>
            <tr><td><code>planning</code> / <code>planning</code></td><td>Planning: registers roadworks</td></tr>
            <tr><td><code>control</code> / <code>control</code></td><td>Control center: approves or rejects</td></tr>
          </table>
        </section>
        <p class="foot">Demo data · no real roadworks</p>
      </main>
      <div class="login-art" aria-hidden="true">
        <div class="scene">${scene()}</div>
        <p class="caption">Illustration · synthetic scene</p>
      </div>
    </div>`;

  const form = root.querySelector('#login-form');
  const error = root.querySelector('#login-error');
  const button = form.querySelector('button[type="submit"]');
  const showError = (text) => {
    error.textContent = text;
    error.hidden = false;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = form.username.value.trim();
    const password = form.password.value;
    if (!username || !password) return showError('Please enter your username and password.');
    button.setAttribute('aria-busy', 'true');
    button.disabled = true;
    try {
      await login(username, password, query.get('dataset') || undefined);
      const next = query.get('next');
      navigate(next && next.startsWith('/') && !next.startsWith('//') ? next : '/roadworks', { replace: true });
    } catch (err) {
      showError(err.message);
      form.password.value = '';
      form.password.focus();
    } finally {
      button.removeAttribute('aria-busy');
      button.disabled = false;
    }
  });
}
