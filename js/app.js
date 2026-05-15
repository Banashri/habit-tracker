import { load, save, today, getDay } from './store.js';
import { renderDashboard } from './dashboard.js';
import { renderHabits } from './habits.js';
import { renderLearning } from './learning.js';
import { renderJournal } from './journal.js';
import { renderDailyLog } from './daily-log.js';
import { renderTodos } from './todos.js';
import { renderStats } from './stats.js';
import { renderSettings } from './settings.js';

const VIEWS = {
  dashboard: renderDashboard,
  habits: renderHabits,
  learning: renderLearning,
  journal: renderJournal,
  log: renderDailyLog,
  todos: renderTodos,
  stats: renderStats,
  settings: renderSettings
};

let currentView = null;

const PIN_HASH_KEY = 'habitTracker_pinHash';

async function hashPin(pin) {
  const encoded = new TextEncoder().encode(pin);
  const buffer = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function initLockScreen() {
  const lockScreen = document.getElementById('lock-screen');
  const app = document.getElementById('app');
  const form = document.getElementById('lock-form');
  const pinInput = document.getElementById('lock-pin');
  const subtitle = document.getElementById('lock-subtitle');
  const error = document.getElementById('lock-error');
  const submitBtn = form.querySelector('button');

  const storedHash = localStorage.getItem(PIN_HASH_KEY);
  const isFirstUse = !storedHash;

  if (isFirstUse) {
    subtitle.textContent = 'Set a PIN to protect your data';
    submitBtn.textContent = 'Set PIN';
  }

  pinInput.focus();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = pinInput.value;
    if (!pin) return;

    if (isFirstUse) {
      const hash = await hashPin(pin);
      localStorage.setItem(PIN_HASH_KEY, hash);
      unlock(lockScreen, app);
    } else {
      const hash = await hashPin(pin);
      if (hash === storedHash) {
        unlock(lockScreen, app);
      } else {
        error.textContent = 'Wrong PIN. Try again.';
        pinInput.value = '';
        pinInput.focus();
      }
    }
  });

  const forgotBtn = document.getElementById('forgot-pin');
  if (forgotBtn) {
    if (isFirstUse) {
      forgotBtn.style.display = 'none';
    } else {
      forgotBtn.onclick = function() {
        if (confirm('This will erase your PIN. You will set a new one. Your data will NOT be deleted. Continue?')) {
          localStorage.removeItem(PIN_HASH_KEY);
          window.location.reload();
        }
      };
    }
  }
}

function unlock(lockScreen, app) {
  sessionStorage.setItem('ht_unlocked', 'true');
  lockScreen.classList.add('hidden');
  app.style.display = '';
  if (!location.hash) location.hash = '#dashboard';
  navigate();
}

function getHash() {
  return (location.hash || '#dashboard').slice(1);
}

function navigate() {
  const view = getHash();
  if (!VIEWS[view]) {
    location.hash = '#dashboard';
    return;
  }

  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-link, .tab').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });

  const container = document.getElementById('view-' + view);
  container.classList.add('active');

  const data = load();
  VIEWS[view](container, data);
  currentView = view;
}

function refreshCurrentView() {
  if (currentView && VIEWS[currentView]) {
    const container = document.getElementById('view-' + currentView);
    const data = load();
    VIEWS[currentView](container, data);
  }
}

window.addEventListener('hashchange', navigate);

document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('ht_unlocked')) {
    document.getElementById('lock-screen').classList.add('hidden');
    document.getElementById('app').style.display = '';
    if (!location.hash) location.hash = '#dashboard';
    navigate();
  } else {
    initLockScreen();
  }
});

export { refreshCurrentView };
