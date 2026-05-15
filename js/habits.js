import { load, save, today, getDay, getStreak, getBestStreak } from './store.js';

const WORKOUT_TYPES = ['run', 'gym', 'yoga', 'swim', 'walk', 'cycling', 'other'];
const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];

export function renderHabits(container, data) {
  const date = today();
  const day = getDay(data, date);

  const customHabits = data.settings.customHabits || [];

  container.innerHTML = `
    <h1 class="section-title">Habits</h1>
    <p style="color: var(--text-light); margin-bottom: 20px;">${formatDate(date)}</p>

    <div class="habit-grid">
      ${renderMeditation(day, data)}
      ${renderWorkout(day, data)}
      ${renderStretching(day, data)}
      ${renderPranayama(day, data)}
      ${customHabits.map(h => renderCustomHabit(h, day, data)).join('')}
      <div class="card habit-card" style="display: flex; align-items: center; justify-content: center; border: 2px dashed var(--border); box-shadow: none; cursor: pointer; min-height: 120px;" id="add-habit-card">
        <div style="text-align: center; color: var(--text-light);">
          <div style="font-size: 1.5rem;">+</div>
          <div style="font-size: 0.85rem;">Add Habit</div>
        </div>
      </div>
    </div>

    <div id="add-habit-form-container" style="display: none; margin-bottom: 16px;">
      <div class="card">
        <div class="card-title">New Habit</div>
        <form id="add-habit-form">
          <div class="form-group">
            <label>Name</label>
            <input type="text" class="form-input" id="new-habit-name" placeholder="e.g. Reading, Walking" required>
          </div>
          <div style="display: flex; gap: 8px;">
            <button type="submit" class="btn btn-primary btn-sm">Add</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cancel-add-habit">Cancel</button>
          </div>
        </form>
      </div>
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
    <div class="card habit-card ${done ? 'collapsed' : ''}" data-habit-id="meditation">
      <div class="habit-header" data-toggle="meditation">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="habit-status-dot ${done ? 'done' : 'pending'}"></span>
          <div class="card-title" style="margin-bottom: 0;">Meditation</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
          <span class="chevron">&#9660;</span>
        </div>
      </div>
      <div class="habit-body">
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
    </div>
  `;
}

function renderWorkout(day, data) {
  const wo = day.habits.workout || { done: false, type: 'run', minutes: 30 };
  const streak = getStreak(data, 'workout');

  return `
    <div class="card habit-card ${wo.done ? 'collapsed' : ''}" data-habit-id="workout">
      <div class="habit-header" data-toggle="workout">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="habit-status-dot ${wo.done ? 'done' : 'pending'}"></span>
          <div class="card-title" style="margin-bottom: 0;">Workout</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
          <span class="chevron">&#9660;</span>
        </div>
      </div>
      <div class="habit-body">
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
    </div>
  `;
}

function renderStretching(day, data) {
  const st = day.habits.stretching || { done: false, minutes: 10 };
  const streak = getStreak(data, 'stretching');

  return `
    <div class="card habit-card ${st.done ? 'collapsed' : ''}" data-habit-id="stretching">
      <div class="habit-header" data-toggle="stretching">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="habit-status-dot ${st.done ? 'done' : 'pending'}"></span>
          <div class="card-title" style="margin-bottom: 0;">Stretching</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
          <span class="chevron">&#9660;</span>
        </div>
      </div>
      <div class="habit-body">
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
    </div>
  `;
}

function renderPranayama(day, data) {
  const pr = day.habits.pranayama || { done: false, minutes: 10 };
  const streak = getStreak(data, 'pranayama');

  return `
    <div class="card habit-card ${pr.done ? 'collapsed' : ''}" data-habit-id="pranayama">
      <div class="habit-header" data-toggle="pranayama">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="habit-status-dot ${pr.done ? 'done' : 'pending'}"></span>
          <div class="card-title" style="margin-bottom: 0;">Pranayama</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
          <span class="chevron">&#9660;</span>
        </div>
      </div>
      <div class="habit-body">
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
    </div>
  `;
}

function renderCustomHabit(habit, day, data) {
  const key = habit.key;
  const h = day.habits[key] || { done: false, minutes: 0, time: '', notes: '' };
  const streak = getStreak(data, key);

  return `
    <div class="card habit-card ${h.done ? 'collapsed' : ''}" data-habit-id="${key}">
      <div class="habit-header" data-toggle="${key}">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="habit-status-dot ${h.done ? 'done' : 'pending'}"></span>
          <div class="card-title" style="margin-bottom: 0;">${habit.name}</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${streak > 0 ? `<span class="streak-badge">${streak}d</span>` : ''}
          <button type="button" class="btn btn-sm btn-secondary remove-custom-habit" data-key="${key}" style="padding: 2px 6px; font-size: 0.7rem; line-height: 1;">x</button>
          <span class="chevron">&#9660;</span>
        </div>
      </div>
      <div class="habit-body">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 10px;">
          <label class="toggle">
            <input type="checkbox" class="custom-habit-done" data-key="${key}" ${h.done ? 'checked' : ''}>
            <span class="toggle-slider"></span>
          </label>
          <span style="font-size: 0.85rem;">${h.done ? 'Done' : 'Not yet'}</span>
        </div>
        <div class="form-group" style="margin-bottom: 6px;">
          <label>Duration</label>
          <input type="text" class="form-input custom-habit-duration" data-key="${key}" value="${h.duration || ''}" placeholder="e.g. 30 min, 1 hr" style="width: 120px;">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <label>Notes</label>
          <textarea class="form-input custom-habit-notes" data-key="${key}" rows="2" placeholder="Duration, how it went..." style="min-height: 36px;">${h.notes || ''}</textarea>
        </div>
      </div>
    </div>
  `;
}

function renderEating(day) {
  const eating = day.habits.eating || { meals: [] };
  const hasMeals = eating.meals && eating.meals.length > 0;

  return `
    <div class="card habit-card ${hasMeals ? 'collapsed' : ''}" data-habit-id="eating">
      <div class="habit-header" data-toggle="eating">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="habit-status-dot ${hasMeals ? 'done' : 'pending'}"></span>
          <div class="card-title" style="margin-bottom: 0;">Eating</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${hasMeals ? `<span style="font-size: 0.8rem; color: var(--text-light);">${eating.meals.length} meal${eating.meals.length > 1 ? 's' : ''}</span>` : ''}
          <span class="chevron">&#9660;</span>
        </div>
      </div>
      <div class="habit-body">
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
    </div>
  `;
}

function renderSupplements(day, data) {
  const supps = day.habits.supplements || { taken: [] };
  const list = data.settings.supplements || [];
  const hasTaken = supps.taken && supps.taken.length > 0;

  return `
    <div class="card habit-card ${hasTaken ? 'collapsed' : ''}" data-habit-id="supplements">
      <div class="habit-header" data-toggle="supplements">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="habit-status-dot ${hasTaken ? 'done' : 'pending'}"></span>
          <div class="card-title" style="margin-bottom: 0;">Supplements</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${hasTaken ? `<span style="font-size: 0.8rem; color: var(--text-light);">${supps.taken.length}/${list.length}</span>` : ''}
          <span class="chevron">&#9660;</span>
        </div>
      </div>
      <div class="habit-body">
        ${list.map(s => `
          <label style="display: flex; align-items: center; gap: 10px; padding: 6px 0; cursor: pointer;">
            <input type="checkbox" class="supp-check" data-name="${s}" ${supps.taken && supps.taken.includes(s) ? 'checked' : ''}>
            <span>${s}</span>
          </label>
        `).join('')}
        ${list.length === 0 ? '<p class="empty-state">Add supplements in Settings</p>' : ''}
      </div>
    </div>
  `;
}

function bindHabitEvents(container, data, date) {
  const day = getDay(data, date);

  function persist() { save(data); }

  container.querySelectorAll('.habit-header').forEach(header => {
    header.addEventListener('click', (e) => {
      if (e.target.closest('.remove-custom-habit') || e.target.closest('.toggle') || e.target.closest('input')) return;
      const card = header.closest('.habit-card');
      card.classList.toggle('collapsed');
    });
  });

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

  container.querySelectorAll('.custom-habit-done').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const key = e.target.dataset.key;
      if (!day.habits[key]) day.habits[key] = { done: false, minutes: 0 };
      day.habits[key].done = e.target.checked;
      persist();
      renderHabits(container, data);
    });
  });

  container.querySelectorAll('.custom-habit-duration').forEach(input => {
    input.addEventListener('change', (e) => {
      const key = e.target.dataset.key;
      if (!day.habits[key]) day.habits[key] = { done: false, duration: '', notes: '' };
      day.habits[key].duration = e.target.value;
      persist();
    });
  });

  container.querySelectorAll('.custom-habit-notes').forEach(ta => {
    ta.addEventListener('change', (e) => {
      const key = e.target.dataset.key;
      if (!day.habits[key]) day.habits[key] = { done: false, minutes: 0, time: '', notes: '' };
      day.habits[key].notes = e.target.value;
      persist();
    });
  });

  container.querySelectorAll('.remove-custom-habit').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      if (!confirm('Remove this habit?')) return;
      data.settings.customHabits = (data.settings.customHabits || []).filter(h => h.key !== key);
      persist();
      renderHabits(container, data);
    });
  });

  const addCard = container.querySelector('#add-habit-card');
  const addFormContainer = container.querySelector('#add-habit-form-container');

  addCard.addEventListener('click', () => {
    addFormContainer.style.display = '';
    addCard.style.display = 'none';
    container.querySelector('#new-habit-name').focus();
  });

  container.querySelector('#cancel-add-habit').addEventListener('click', () => {
    addFormContainer.style.display = 'none';
    addCard.style.display = '';
  });

  container.querySelector('#add-habit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#new-habit-name').value.trim();
    if (!name) return;
    const key = 'custom_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    if (!data.settings.customHabits) data.settings.customHabits = [];
    if (data.settings.customHabits.some(h => h.key === key)) {
      alert('A habit with that name already exists.');
      return;
    }
    data.settings.customHabits.push({ key, name });
    persist();
    renderHabits(container, data);
  });
}
