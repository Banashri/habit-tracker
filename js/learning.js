import { load, save, today, getDay, getLearningStreak } from './store.js';

const ACTIVITIES = ['vocabulary', 'grammar', 'reading', 'listening', 'speaking', 'writing'];
const LANG_LABELS = { german: 'German', french: 'French', english: 'English' };
const LANG_FLAGS = { german: '\u{1F1E9}\u{1F1EA}', french: '\u{1F1EB}\u{1F1F7}', english: '\u{1F1EC}\u{1F1E7}' };

export function renderLearning(container, data) {
  const date = today();
  const day = getDay(data, date);
  const langs = data.settings.languages || ['german', 'french', 'english'];

  container.innerHTML = `
    <h1 class="section-title">Learning</h1>
    ${langs.map(lang => renderLanguageCard(lang, day, data)).join('')}
    ${renderWeeklyConfidence(data, langs)}
  `;

  bindLearningEvents(container, data, date, langs);
}

function renderLanguageCard(lang, day, data) {
  const l = day.learning[lang] || { done: false, minutes: 0, activity: '', notes: '', resource: '' };
  const streak = getLearningStreak(data, lang);
  const label = LANG_LABELS[lang] || lang.charAt(0).toUpperCase() + lang.slice(1);
  const flag = LANG_FLAGS[lang] || '';

  return `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div class="card-title">${flag} ${label}</div>
        <div class="streak-badge">${streak > 0 ? streak + ' day streak' : ''}</div>
      </div>
      <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
        <label class="toggle">
          <input type="checkbox" class="lang-done" data-lang="${lang}" ${l.done ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
        <span>${l.done ? 'Studied' : 'Not yet'}</span>
      </div>
      <div style="display: flex; gap: 12px; flex-wrap: wrap;">
        <div class="form-group">
          <label>Duration (min)</label>
          <input type="number" class="form-input lang-minutes" data-lang="${lang}" value="${l.minutes || ''}" min="1" max="480" style="width: 100px;" placeholder="0">
        </div>
        <div class="form-group">
          <label>Activity</label>
          <select class="form-input lang-activity" data-lang="${lang}" style="width: 150px;">
            <option value="">Select...</option>
            ${ACTIVITIES.map(a => `<option value="${a}" ${a === l.activity ? 'selected' : ''}>${a.charAt(0).toUpperCase() + a.slice(1)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Notes</label>
        <textarea class="form-input lang-notes" data-lang="${lang}" placeholder="What did you learn?">${l.notes || ''}</textarea>
      </div>
      <div class="form-group">
        <label>Resource URL</label>
        <input type="url" class="form-input lang-resource" data-lang="${lang}" placeholder="https://..." value="${l.resource || ''}">
      </div>
    </div>
  `;
}

function renderWeeklyConfidence(data, langs) {
  const date = today();
  const day = data.days[date];
  const label = LANG_LABELS;

  return `
    <div class="card">
      <div class="card-title">Weekly Confidence</div>
      <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 12px;">How confident do you feel about each language this week?</p>
      ${langs.map(lang => {
        const conf = day && day.learning[lang] ? (day.learning[lang].confidence || 0) : 0;
        return `
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
            <span style="width: 70px; font-weight: 500;">${(label[lang] || lang)}</span>
            <div class="rating confidence-rating" data-lang="${lang}" data-rating="${conf}">
              ${[1,2,3,4,5].map(n => `<div class="rating-dot ${conf >= n ? 'filled' : ''}" data-value="${n}"></div>`).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function bindLearningEvents(container, data, date, langs) {
  const day = getDay(data, date);
  function persist() { save(data); }

  function ensureLang(lang) {
    if (!day.learning[lang]) {
      day.learning[lang] = { done: false, minutes: 0, activity: '', notes: '', resource: '' };
    }
    return day.learning[lang];
  }

  container.querySelectorAll('.lang-done').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const l = ensureLang(e.target.dataset.lang);
      l.done = e.target.checked;
      persist();
      renderLearning(container, data);
    });
  });

  container.querySelectorAll('.lang-minutes').forEach(input => {
    input.addEventListener('change', (e) => {
      const l = ensureLang(e.target.dataset.lang);
      l.minutes = parseInt(e.target.value) || 0;
      persist();
    });
  });

  container.querySelectorAll('.lang-activity').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const l = ensureLang(e.target.dataset.lang);
      l.activity = e.target.value;
      persist();
    });
  });

  container.querySelectorAll('.lang-notes').forEach(ta => {
    ta.addEventListener('change', (e) => {
      const l = ensureLang(e.target.dataset.lang);
      l.notes = e.target.value;
      persist();
    });
  });

  container.querySelectorAll('.lang-resource').forEach(input => {
    input.addEventListener('change', (e) => {
      const l = ensureLang(e.target.dataset.lang);
      l.resource = e.target.value;
      persist();
    });
  });

  container.querySelectorAll('.confidence-rating').forEach(ratingDiv => {
    ratingDiv.querySelectorAll('.rating-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const lang = ratingDiv.dataset.lang;
        const value = parseInt(dot.dataset.value);
        const l = ensureLang(lang);
        l.confidence = value;
        ratingDiv.dataset.rating = value;
        ratingDiv.querySelectorAll('.rating-dot').forEach(d => {
          d.classList.toggle('filled', parseInt(d.dataset.value) <= value);
        });
        persist();
      });
    });
  });
}
