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
  if (!location.hash) location.hash = '#dashboard';
  navigate();
});

export { refreshCurrentView };
