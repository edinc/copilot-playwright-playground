// App-wide state: master data, the signed-in user and the counts for the status filter.

import { api } from './api.js';

let meta = null;
let current = null;
let counts = null;

export async function metadata() {
  if (!meta) meta = await api.get('/api/meta');
  return meta;
}

export async function currentUser() {
  if (!current) current = await api.get('/api/me');
  return current;
}

export async function login(username, password, dataset) {
  const user = await api.post('/api/login', { username, password, dataset });
  if (!current) current = user;
  return current;
}

export async function logout() {
  await api.post('/api/logout');
  counts = null;
}

export async function stats() {
  if (!counts) counts = await api.get('/api/stats');
  return counts;
}
