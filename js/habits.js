import { load, save, today, getDay, getStreak, getBestStreak } from './store.js';

const WORKOUT_TYPES = ['run', 'gym', 'yoga', 'swim', 'walk', 'cycling', 'other'];
const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];

export function renderHabits(container, data) {
  const date = today();
  const day = getDay(data, date);

  container.innerHTML = `
    <h1 class="section-title">Habits</h1>
    <p style="color: var(--text-light); margin-bottom: 20px;">${formatDate(date)}</p>

    <div class="habit-grid">
      ${renderMeditation(day, data)}
      ${renderWorkout(day, data)}
      ${renderStretching(day, data)}
      ${renderPranayama(day, data)}
    </div>

    ${renderEating(day, data)}
    ${renderSupplements(day, data)}
  `;

  bindHabitEvents(container, data, date);
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

function renderMeditation(day, data) {
  const med = day.habits.meditation || { morning: false, evening: false, extra: false, minutes: 15 };
  const done = med.done || med.morning || med.evening || med.extra;
  const streak = getStreak(data, 'meditation');

  return `
    <div class="card habit-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div class="card-title">Meditation</div>
        ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
      </div>
      <div class="habit-checks">
        <label class="habit-check-label">
          <input type="checkbox" class="med-session" data-session="morning" ${med.morning ? 'checked' : ''}>
          <span>Morning</span>
        </label>
        <label class="habit-check-label">
          <input type="checkbox" class="med-session" data-session="evening" ${med.evening ? 'checked' : ''}>
          <span>Evening</span>
        </label>
        <label class="habit-check-label">
          <input type="checkbox" class="med-session" data-session="extra" ${med.extra ? 'checked' : ''}>
          <span>Extra</span>
        </label>
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label>Minutes</label>
        <input type="number" class="form-input" id="med-minutes" value="${med.minutes || 15}" min="1" max="180" style="width: 80px;">
      </div>
    </div>
  `;
}

function renderWorkout(day, data) {
  const wo = day.habits.workout || { done: false, type: 'run', minutes: 30 };
  const streak = getStreak(data, 'workout');

  return `
    <div class="card habit-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div class="card-title">Workout</div>
        ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
      </div>
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 10px;">
        <label class="toggle">
          <input type="checkbox" id="wo-done" ${wo.done ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
        <span style="font-size: 0.85rem;">${wo.done ? 'Done' : 'Not yet'}</span>
      </div>
      <div class="form-group" style="margin-bottom: 8px;">
        <label>Type</label>
        <select class="form-input" id="wo-type" style="font-size: 0.85rem;">
          ${WORKOUT_TYPES.map(t => `<option value="${t}" ${t === wo.type ? 'selected' : ''}>${t.charAt(0).toUpperCase() + t.slice(1)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label>Minutes</label>
        <input type="number" class="form-input" id="wo-minutes" value="${wo.minutes || 30}" min="1" max="300" style="width: 80px;">
      </div>
    </div>
  `;
}

function renderStretching(day, data) {
  const st = day.habits.stretching || { done: false, minutes: 10 };
  const streak = getStreak(data, 'stretching');

  return `
    <div class="card habit-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div class="card-title">Stretching</div>
        ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
      </div>
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 10px;">
        <label class="toggle">
          <input type="checkbox" id="st-done" ${st.done ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
        <span style="font-size: 0.85rem;">${st.done ? 'Done' : 'Not yet'}</span>
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label>Minutes</label>
        <input type="number" class="form-input" id="st-minutes" value="${st.minutes || 10}" min="1" max="120" style="width: 80px;">
      </div>
    </div>
  `;
}

function renderPranayama(day, data) {
  const pr = day.habits.pranayama || { done: false, minutes: 10 };
  const streak = getStreak(data, 'pranayama');

  return `
    <div class="card habit-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div class="card-title">Pranayama</div>
        ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
      </div>
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 10px;">
        <label class="toggle">
          <input type="checkbox" id="pr-done" ${pr.done ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
        <span style="font-size: 0.85rem;">${pr.done ? 'Done' : 'Not yet'}</span>
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label>Minutes</label>
        <input type="number" class="form-input" id="pr-minutes" value="${pr.minutes || 10}" min="1" max="120" style="width: 80px;">
      </div>
    </div>
  `;
}

function renderEating(day) {
  const eating = day.habits.eating || { meals: [] };

  return `
    <div class="card">
      <div class="card-title">Eating</div>
      ${MEALS.map(meal => {
        const entry = eating.meals ? eating.meals.find(m => m.meal === meal) : null;
        return `
          <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border);">
            <div style="font-weight: 500; margin-bottom: 6px; text-transform: capitalize;">${meal}</div>
            <div class="form-group">
              <input type="text" class="form-input meal-desc" data-meal="${meal}" placeholder="What did you eat?" value="${entry ? entry.description : ''}">
            </div>
            <div>
              <label style="font-size: 0.8rem; color: var(--text-light);">Quality</label>
              <div class="rating" data-meal="${meal}" data-rating="${entry ? entry.rating : 0}">
                ${[1,2,3,4,5].map(n => `<div class="rating-dot ${entry && entry.rating >= n ? 'filled' : ''}" data-value="${n}"></div>`).join('')}
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderSupplements(day, data) {
  const supps = day.habits.supplements || { taken: [] };
  const list = data.settings.supplements || [];

  return `
    <div class="card">
      <div class="card-title">Supplements</div>
      ${list.map(s => `
        <label style="display: flex; align-items: center; gap: 10px; padding: 6px 0; cursor: pointer;">
          <input type="checkbox" class="supp-check" data-name="${s}" ${supps.taken && supps.taken.includes(s) ? 'checked' : ''}>
          <span>${s}</span>
        </label>
      `).join('')}
      ${list.length === 0 ? '<p class="empty-state">Add supplements in Settings</p>' : ''}
    </div>
  `;
}

function bindHabitEvents(container, data, date) {
  const day = getDay(data, date);

  function persist() { save(data); }

  function ensureMed() {
    if (!day.habits.meditation) day.habits.meditation = { morning: false, evening: false, extra: false, minutes: 15 };
    return day.habits.meditation;
  }

  container.querySelectorAll('.med-session').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const med = ensureMed();
      med[e.target.dataset.session] = e.target.checked;
      med.done = med.morning || med.evening || med.extra;
      persist();
      renderHabits(container, data);
    });
  });

  container.querySelector('#med-minutes').addEventListener('change', (e) => {
    const med = ensureMed();
    med.minutes = parseInt(e.target.value) || 15;
    persist();
  });

  container.querySelector('#wo-done').addEventListener('change', (e) => {
    if (!day.habits.workout) day.habits.workout = { done: false, type: 'run', minutes: 30 };
    day.habits.workout.done = e.target.checked;
    persist();
    renderHabits(container, data);
  });

  container.querySelector('#wo-type').addEventListener('change', (e) => {
    if (!day.habits.workout) day.habits.workout = { done: false, type: 'run', minutes: 30 };
    day.habits.workout.type = e.target.value;
    persist();
  });

  container.querySelector('#wo-minutes').addEventListener('change', (e) => {
    if (!day.habits.workout) day.habits.workout = { done: false, type: 'run', minutes: 30 };
    day.habits.workout.minutes = parseInt(e.target.value) || 30;
    persist();
  });

  container.querySelector('#st-done').addEventListener('change', (e) => {
    if (!day.habits.stretching) day.habits.stretching = { done: false, minutes: 10 };
    day.habits.stretching.done = e.target.checked;
    persist();
    renderHabits(container, data);
  });

  container.querySelector('#st-minutes').addEventListener('change', (e) => {
    if (!day.habits.stretching) day.habits.stretching = { done: false, minutes: 10 };
    day.habits.stretching.minutes = parseInt(e.target.value) || 10;
    persist();
  });

  container.querySelector('#pr-done').addEventListener('change', (e) => {
    if (!day.habits.pranayama) day.habits.pranayama = { done: false, minutes: 10 };
    day.habits.pranayama.done = e.target.checked;
    persist();
    renderHabits(container, data);
  });

  container.querySelector('#pr-minutes').addEventListener('change', (e) => {
    if (!day.habits.pranayama) day.habits.pranayama = { done: false, minutes: 10 };
    day.habits.pranayama.minutes = parseInt(e.target.value) || 10;
    persist();
  });

  container.querySelectorAll('.meal-desc').forEach(input => {
    input.addEventListener('change', (e) => {
      const meal = e.target.dataset.meal;
      if (!day.habits.eating) day.habits.eating = { meals: [] };
      let entry = day.habits.eating.meals.find(m => m.meal === meal);
      if (!entry) {
        entry = { meal, description: '', rating: 0 };
        day.habits.eating.meals.push(entry);
      }
      entry.description = e.target.value;
      persist();
    });
  });

  container.querySelectorAll('.rating').forEach(ratingDiv => {
    ratingDiv.querySelectorAll('.rating-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const meal = ratingDiv.dataset.meal;
        const value = parseInt(dot.dataset.value);
        if (!day.habits.eating) day.habits.eating = { meals: [] };
        let entry = day.habits.eating.meals.find(m => m.meal === meal);
        if (!entry) {
          entry = { meal, description: '', rating: 0 };
          day.habits.eating.meals.push(entry);
        }
        entry.rating = value;
        ratingDiv.dataset.rating = value;
        ratingDiv.querySelectorAll('.rating-dot').forEach(d => {
          d.classList.toggle('filled', parseInt(d.dataset.value) <= value);
        });
        persist();
      });
    });
  });

  container.querySelectorAll('.supp-check').forEach(cb => {
    cb.addEventListener('change', () => {
      if (!day.habits.supplements) day.habits.supplements = { taken: [] };
      const checked = Array.from(container.querySelectorAll('.supp-check:checked')).map(c => c.dataset.name);
      day.habits.supplements.taken = checked;
      persist();
    });
  });
}
