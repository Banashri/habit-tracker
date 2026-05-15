import { load, save, today, getDay, generateId } from './store.js';

const CATEGORIES = ['video', 'article', 'link', 'learning note', 'project', 'other'];

export function renderDailyLog(container, data) {
  const date = today();
  const day = getDay(data, date);

  container.innerHTML = `
    <h1 class="section-title">Daily Log</h1>

    <div class="card">
      <div class="card-title">Log an accomplishment</div>
      <form id="log-form">
        <div class="form-group">
          <label>Title *</label>
          <input type="text" class="form-input" id="log-title" placeholder="What did you do?" required>
        </div>
        <div class="form-group">
          <label>Category *</label>
          <select class="form-input" id="log-category" required>
            ${CATEGORIES.map(c => `<option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>URL</label>
          <input type="url" class="form-input" id="log-url" placeholder="https://...">
        </div>
        <div class="form-group">
          <label>Tags</label>
          <input type="text" class="form-input" id="log-tags" placeholder="Comma-separated tags">
        </div>
        <div class="form-group">
          <label>Notes</label>
          <textarea class="form-input" id="log-notes" rows="3" placeholder="Takeaways, summary, thoughts..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary">Add Entry</button>
      </form>
    </div>

    ${renderLogFilters()}
    ${renderLogEntries(data)}
  `;

  bindLogEvents(container, data);
}

function renderLogFilters() {
  return `
    <div style="display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; align-items: center;">
      <input type="text" class="form-input" id="log-search" placeholder="Search..." style="width: 200px; padding: 6px 10px; font-size: 0.85rem;">
      <select class="form-input" id="log-filter-cat" style="width: 140px; padding: 6px 10px; font-size: 0.85rem;">
        <option value="">All categories</option>
        ${CATEGORIES.map(c => `<option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>`).join('')}
      </select>
    </div>
  `;
}

function renderLogEntries(data, searchTerm, filterCat) {
  const dates = Object.keys(data.days).sort().reverse();
  let html = '';
  let totalShown = 0;

  for (const date of dates) {
    const day = data.days[date];
    if (!day.log || day.log.length === 0) continue;

    let entries = day.log;

    if (filterCat) {
      entries = entries.filter(e => e.category === filterCat);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      entries = entries.filter(e =>
        (e.title && e.title.toLowerCase().includes(term)) ||
        (e.notes && e.notes.toLowerCase().includes(term))
      );
    }

    if (entries.length === 0) continue;
    totalShown += entries.length;

    const dateLabel = new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric'
    });

    html += `<div style="margin-bottom: 8px; font-weight: 500; color: var(--text-light); font-size: 0.85rem;">${dateLabel}</div>`;

    for (const entry of entries) {
      const tags = entry.tags && entry.tags.length > 0
        ? entry.tags.map(t => `<span class="tag">${t}</span>`).join('')
        : '';
      const catBadgeClass = {
        video: 'badge-purple', article: 'badge-blue', link: 'badge-green',
        'learning note': 'badge-yellow', project: 'badge-red', other: 'badge-blue'
      }[entry.category] || 'badge-blue';

      html += `
        <div class="card" style="padding: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
              <div style="font-weight: 500;">${entry.title}</div>
              <span class="badge ${catBadgeClass}" style="margin-top: 4px;">${entry.category}</span>
            </div>
            <button class="btn btn-sm btn-secondary log-delete" data-id="${entry.id}" data-date="${date}">x</button>
          </div>
          ${entry.url ? `<a href="${entry.url}" target="_blank" rel="noopener" style="font-size: 0.8rem; color: var(--blue); word-break: break-all; display: block; margin-top: 4px;">${entry.url}</a>` : ''}
          ${entry.notes ? `<p style="font-size: 0.85rem; color: var(--text-light); margin-top: 6px;">${entry.notes}</p>` : ''}
          ${tags ? `<div style="margin-top: 6px;">${tags}</div>` : ''}
        </div>
      `;
    }
  }

  if (totalShown === 0 && !searchTerm && !filterCat) {
    html = '<p class="empty-state">No entries yet. Log your first accomplishment above.</p>';
  } else if (totalShown === 0) {
    html = '<p class="empty-state">No entries match your search.</p>';
  }

  return `<div id="log-entries-list">${html}</div>`;
}

function bindLogEvents(container, data) {
  const form = container.querySelector('#log-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#log-title').value.trim();
    if (!title) return;

    const date = today();
    const day = getDay(data, date);
    const tagsRaw = container.querySelector('#log-tags').value;
    const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];

    day.log.push({
      id: generateId('log'),
      title,
      category: container.querySelector('#log-category').value,
      url: container.querySelector('#log-url').value.trim(),
      tags,
      notes: container.querySelector('#log-notes').value.trim()
    });

    save(data);
    renderDailyLog(container, data);
  });

  container.addEventListener('click', (e) => {
    if (e.target.classList.contains('log-delete')) {
      const id = e.target.dataset.id;
      const date = e.target.dataset.date;
      if (data.days[date]) {
        data.days[date].log = data.days[date].log.filter(l => l.id !== id);
        save(data);
        renderDailyLog(container, data);
      }
    }
  });

  const searchInput = container.querySelector('#log-search');
  const filterCat = container.querySelector('#log-filter-cat');

  function applyFilters() {
    const list = container.querySelector('#log-entries-list');
    list.innerHTML = renderLogEntries(data, searchInput.value.trim(), filterCat.value)
      .replace('<div id="log-entries-list">', '').replace(/<\/div>$/, '');
  }

  searchInput.addEventListener('input', applyFilters);
  filterCat.addEventListener('change', applyFilters);
}
