// Toasts, dialogs and small inline icons.

import { esc } from './format.js';

export const icons = {
  warn: (size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 15 14H1L8 1.5Z" fill="#e0a100"/><path d="M8 6v4M8 11.8v.2" stroke="#1f2933" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  error: (size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#b42318"/><path d="M8 4.5v4.5M8 11v.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  info: (size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#52606d"/><path d="M8 7v4.5M8 4.6v.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  logo: `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="6" fill="#0b5cad"/><path d="M11 6 8 22M17 6l3 16M14 7v3M14 13v3M14 19v3" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
};

export function toast(text, kind = 'ok') {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = `toast ${kind === 'error' ? 'error' : ''}`;
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), 6000);
}

// Opens the shared <dialog>. Resolves with the submitted form values, or null when canceled.
export function dialog({ title, text = '', fields = '', confirm, cancel = 'Cancel', danger = false, validate }) {
  const dlg = document.getElementById('dialog');
  dlg.setAttribute('aria-labelledby', 'dialog-title');
  dlg.innerHTML = `
    <form method="dialog" novalidate>
      <h2 id="dialog-title">${esc(title)}</h2>
      ${text ? `<p>${text}</p>` : ''}
      ${fields}
      <div class="buttons">
        <button class="btn secondary" type="button" value="cancel">${esc(cancel)}</button>
        <button class="btn ${danger ? 'danger' : 'primary'}" type="submit" value="ok">${esc(confirm)}</button>
      </div>
    </form>`;
  const form = dlg.querySelector('form');
  return new Promise((resolve) => {
    const close = (value) => {
      dlg.close();
      resolve(value);
    };
    dlg.querySelector('button[value="cancel"]').addEventListener('click', () => close(null));
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(null); }, { once: true });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      if (validate && !validate(values, form)) return;
      close(values);
    });
    dlg.showModal();
    (form.querySelector('textarea, input') || form.querySelector('button[type="submit"]')).focus();
  });
}
