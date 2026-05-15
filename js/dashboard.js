import { load, save, today, getDay, getStreak, getLearningStreak, getTodayAffirmation, getWeekSummary, getMilestone } from './store.js';

export function renderDashboard(container, data) {
  const date = today();
  const day = getDay(data, date);
  const greeting = getGreeting();
  const affirmation = day.journal.affirmation || getTodayAffirmation(data);
  const weekSummary = getWeekSummary(data);

  const milestones = checkMilestones(data);

  container.innerHTML = `
    <div style="margin-bottom: 24px;">
      <h1 class="section-title" style="margin-bottom: 4px;">${greeting}</h1>
      <p style="color: var(--text-light);">${formatDate(date)}</p>
    </div>

    ${milestones}

    <div class="card" style="background: linear-gradient(135deg, var(--bg-card), var(--bg)); border: 1px solid var(--border);">
      <p style="font-style: italic; color: var(--accent); font-size: 1.05rem; text-align: center; line-height: 1.6;">"${affirmation}"</p>
    </div>

    <div class="card">
      <div class="card-title">Habits</div>
      ${renderHabitQuickToggles(day, data)}
    </div>

    <div class="card">
      <div class="card-title">Mood</div>
      ${renderMoodSummary(day)}
    </div>

    <div class="card">
      <div class="card-title">Learning</div>
      ${renderLearningStatus(day, data)}
    </div>

    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
      <div class="card" style="flex: 1; min-width: 140px;">
        <div class="card-title">Todos</div>
        ${renderTodoSummary(data)}
      </div>
      <div class="card" style="flex: 1; min-width: 140px;">
        <div class="card-title">Daily Log</div>
        ${renderLogSummary(day)}
      </div>
    </div>

    <div class="card">
      <div class="card-title">Weekly Summary</div>
      <p style="font-size: 0.9rem; color: var(--text-light);">${weekSummary}</p>
    </div>
  `;

  bindDashboardEvents(container, data, date);
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

function checkMilestones(data) {
  const habits = ['meditation', 'workout', 'stretching', 'pranayama'];
  const langs = data.settings.languages || [];
  let html = '';

  for (const h of habits) {
    const streak = getStreak(data, h);
    const m = getMilestone(streak);
    if (m) html += `<div class="milestone-banner">${m}-day ${h} streak! Keep going!</div>`;
  }

  for (const lang of langs) {
    const streak = getLearningStreak(data, lang);
    const m = getMilestone(streak);
    if (m) html += `<div class="milestone-banner">${m}-day ${lang} streak! Amazing!</div>`;
  }

  return html;
}

function renderHabitQuickToggles(day, data) {
  const customHabits = (data.settings.customHabits || []).map(h => ({ key: h.key, label: h.name }));
  const habits = [
    { key: 'meditation', label: 'Meditation' },
    { key: 'workout', label: 'Workout' },
    { key: 'stretching', label: 'Stretching' },
    { key: 'pranayama', label: 'Pranayama' },
    ...customHabits,
    { key: 'eating', label: 'Eating', isSpecial: true },
    { key: 'supplements', label: 'Supplements', isSpecial: true }
  ];

  return habits.map(h => {
    let done = false;
    let streakCount = 0;

    if (h.isSpecial && h.key === 'eating') {
      done = day.habits.eating && day.habits.eating.meals && day.habits.eating.meals.length > 0;
    } else if (h.isSpecial && h.key === 'supplements') {
      done = day.habits.supplements && day.habits.supplements.taken && day.habits.supplements.taken.length > 0;
    } else {
      done = day.habits[h.key] && day.habits[h.key].done;
      streakCount = getStreak(data, h.key);
    }

    return `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border);">
        <div style="display: flex; align-items: center; gap: 10px;">
          ${h.isSpecial ? '' : `<label class="toggle"><input type="checkbox" class="dash-habit-toggle" data-habit="${h.key}" ${done ? 'checked' : ''}><span class="toggle-slider"></span></label>`}
          ${h.isSpecial ? `<span style="font-size: 1.2rem;">${done ? '✅' : '⬜'}</span>` : ''}
          <span>${h.label}</span>
        </div>
        <div>
          ${done ? '<span class="badge badge-green">Done</span>' : '<span class="badge badge-yellow">Pending</span>'}
          ${streakCount > 0 ? `<span class="streak-badge" style="margin-left: 8px;">${streakCount}d</span>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function renderMoodSummary(day) {
  if (!day.journal.mood || !day.journal.mood.level) {
    return '<p style="color: var(--text-light); font-size: 0.9rem;">No mood logged yet. <a href="#journal" style="color: var(--accent);">Log now</a></p>';
  }
  const emojis = { great: '\u{1F604}', good: '\u{1F60A}', okay: '\u{1F610}', low: '\u{1F614}', rough: '\u{1F61E}' };
  const mood = day.journal.mood;
  return `
    <div style="display: flex; align-items: center; gap: 10px;">
      <span style="font-size: 2rem;">${emojis[mood.level] || ''}</span>
      <div>
        <div style="font-weight: 500; text-transform: capitalize;">${mood.level}</div>
        ${mood.note ? `<div style="font-size: 0.85rem; color: var(--text-light);">${mood.note}</div>` : ''}
      </div>
    </div>
  `;
}

function renderLearningStatus(day, data) {
  const langs = data.settings.languages || [];
  const flags = { german: '\u{1F1E9}\u{1F1EA}', french: '\u{1F1EB}\u{1F1F7}', english: '\u{1F1EC}\u{1F1E7}' };

  return langs.map(lang => {
    const l = day.learning[lang];
    const done = l && l.done;
    const streak = getLearningStreak(data, lang);
    const label = lang.charAt(0).toUpperCase() + lang.slice(1);

    return `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 6px 0;">
        <span>${flags[lang] || ''} ${label}</span>
        <div>
          ${done ? `<span class="badge badge-green">${l.minutes || 0} min</span>` : '<span class="badge badge-yellow">Not yet</span>'}
          ${streak > 0 ? `<span class="streak-badge" style="margin-left: 8px;">${streak}d</span>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function renderTodoSummary(data) {
  const todos = data.todos || [];
  const pending = todos.filter(t => !t.done);
  const todayStr = today();
  const overdue = pending.filter(t => t.due && t.due < todayStr);
  const todayDue = pending.filter(t => t.due === todayStr);

  return `
    <div style="font-size: 2rem; font-weight: 600; color: var(--accent);">${pending.length}</div>
    <div style="font-size: 0.85rem; color: var(--text-light);">pending</div>
    ${overdue.length > 0 ? `<div style="font-size: 0.8rem; color: var(--red); margin-top: 4px;">${overdue.length} overdue</div>` : ''}
    ${todayDue.length > 0 ? `<div style="font-size: 0.8rem; color: var(--blue); margin-top: 2px;">${todayDue.length} due today</div>` : ''}
  `;
}

function renderLogSummary(day) {
  const count = day.log ? day.log.length : 0;
  return `
    <div style="font-size: 2rem; font-weight: 600; color: var(--accent);">${count}</div>
    <div style="font-size: 0.85rem; color: var(--text-light);">logged today</div>
  `;
}

function bindDashboardEvents(container, data, date) {
  container.querySelectorAll('.dash-habit-toggle').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const habit = e.target.dataset.habit;
      const day = getDay(data, date);
      if (!day.habits[habit]) day.habits[habit] = { done: false };
      day.habits[habit].done = e.target.checked;
      save(data);
      renderDashboard(container, data);
    });
  });
}
