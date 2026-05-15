import { load, save, today, getDay, getTodayAffirmation, getTodayReflectionPrompt } from './store.js';

const MOODS = [
  { level: 'great', emoji: '\u{1F604}', label: 'Great' },
  { level: 'good', emoji: '\u{1F60A}', label: 'Good' },
  { level: 'okay', emoji: '\u{1F610}', label: 'Okay' },
  { level: 'low', emoji: '\u{1F614}', label: 'Low' },
  { level: 'rough', emoji: '\u{1F61E}', label: 'Rough' }
];

export function renderJournal(container, data) {
  const date = today();
  const day = getDay(data, date);
  const journal = day.journal;
  const todayAffirmation = getTodayAffirmation(data);
  const todayPrompt = getTodayReflectionPrompt(data);

  if (!journal.reflection.prompt && todayPrompt) {
    journal.reflection.prompt = todayPrompt;
  }

  container.innerHTML = `
    <h1 class="section-title">Journal</h1>

    <div class="card">
      <div class="card-title">How are you feeling?</div>
      <div class="mood-selector">
        ${MOODS.map(m => `
          <button class="mood-btn ${journal.mood && journal.mood.level === m.level ? 'selected' : ''}" data-level="${m.level}" title="${m.label}">
            ${m.emoji}
          </button>
        `).join('')}
      </div>
      ${journal.mood ? `<p style="margin-top: 8px; font-size: 0.9rem; color: var(--text-light);">Feeling ${journal.mood.level}</p>` : ''}
      <div class="form-group" style="margin-top: 12px;">
        <input type="text" class="form-input" id="mood-note" placeholder="Why? (optional)" value="${journal.mood && journal.mood.note ? journal.mood.note : ''}">
      </div>
    </div>

    <div class="card">
      <div class="card-title">Gratitude</div>
      <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 12px;">What are you grateful for today?</p>
      ${[0, 1, 2].map(i => `
        <div class="form-group">
          <input type="text" class="form-input gratitude-input" data-index="${i}" placeholder="${i + 1}." value="${journal.gratitude[i] || ''}">
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title">Today's Affirmation</div>
      <p style="font-size: 1.1rem; font-style: italic; color: var(--accent); margin-bottom: 12px; line-height: 1.6;">
        "${journal.affirmation || todayAffirmation}"
      </p>
      <div class="form-group">
        <label>Or write your own</label>
        <input type="text" class="form-input" id="custom-affirmation" placeholder="I am..." value="${journal.affirmation && journal.affirmation !== todayAffirmation ? journal.affirmation : ''}">
      </div>
    </div>

    <div class="card">
      <div class="card-title">Reflection</div>
      <p style="font-size: 0.95rem; font-weight: 500; margin-bottom: 8px;">${journal.reflection.prompt || todayPrompt}</p>
      <div class="form-group">
        <textarea class="form-input" id="reflection-response" rows="4" placeholder="Take a moment to reflect...">${journal.reflection.response || ''}</textarea>
      </div>
    </div>
  `;

  bindJournalEvents(container, data, date, todayAffirmation);
}

function bindJournalEvents(container, data, date, todayAffirmation) {
  const day = getDay(data, date);
  const journal = day.journal;
  function persist() { save(data); }

  container.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const level = btn.dataset.level;
      if (!journal.mood) journal.mood = { level: '', note: '' };
      journal.mood.level = level;
      container.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      persist();
      renderJournal(container, data);
    });
  });

  const moodNote = container.querySelector('#mood-note');
  if (moodNote) {
    moodNote.addEventListener('change', () => {
      if (!journal.mood) journal.mood = { level: '', note: '' };
      journal.mood.note = moodNote.value;
      persist();
    });
  }

  container.querySelectorAll('.gratitude-input').forEach(input => {
    input.addEventListener('change', () => {
      const i = parseInt(input.dataset.index);
      journal.gratitude[i] = input.value;
      persist();
    });
  });

  const customAff = container.querySelector('#custom-affirmation');
  if (customAff) {
    customAff.addEventListener('change', () => {
      journal.affirmation = customAff.value || todayAffirmation;
      persist();
      renderJournal(container, data);
    });
  }

  const reflectionResp = container.querySelector('#reflection-response');
  if (reflectionResp) {
    reflectionResp.addEventListener('change', () => {
      journal.reflection.response = reflectionResp.value;
      persist();
    });
  }
}
