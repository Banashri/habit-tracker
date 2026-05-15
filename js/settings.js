import { load, save, exportData, importData, DEFAULT_SETTINGS } from './store.js';

export function renderSettings(container, data) {
  container.innerHTML = `
    <h1 class="section-title">Settings</h1>

    <div class="card">
      <div class="card-title">Supplements</div>
      <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 12px;">Manage your supplement checklist</p>
      <div id="supp-list">
        ${(data.settings.supplements || []).map((s, i) => `
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <input type="text" class="form-input supp-input" data-index="${i}" value="${s}" style="flex: 1;">
            <button class="btn btn-sm btn-danger supp-remove" data-index="${i}">x</button>
          </div>
        `).join('')}
      </div>
      <button class="btn btn-sm btn-secondary" id="supp-add">+ Add supplement</button>
    </div>

    <div class="card">
      <div class="card-title">Affirmations</div>
      <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 12px;">One is shown each day, rotating through the list</p>
      <div id="aff-list">
        ${(data.settings.affirmations || []).map((a, i) => `
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <input type="text" class="form-input aff-input" data-index="${i}" value="${a}" style="flex: 1;">
            <button class="btn btn-sm btn-danger aff-remove" data-index="${i}">x</button>
          </div>
        `).join('')}
      </div>
      <button class="btn btn-sm btn-secondary" id="aff-add">+ Add affirmation</button>
    </div>

    <div class="card">
      <div class="card-title">Data Management</div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px;">
        <button class="btn btn-primary" id="btn-export">Export JSON</button>
        <label class="btn btn-secondary" style="margin: 0;">
          Import JSON
          <input type="file" id="btn-import" accept=".json" style="display: none;">
        </label>
      </div>
      <button class="btn btn-danger" id="btn-clear">Clear All Data</button>
    </div>
  `;

  bindSettingsEvents(container, data);
}

function bindSettingsEvents(container, data) {
  function persist() { save(data); }

  container.querySelectorAll('.supp-input').forEach(input => {
    input.addEventListener('change', () => {
      const i = parseInt(input.dataset.index);
      data.settings.supplements[i] = input.value.trim();
      persist();
    });
  });

  container.querySelectorAll('.supp-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.index);
      data.settings.supplements.splice(i, 1);
      persist();
      renderSettings(container, data);
    });
  });

  container.querySelector('#supp-add').addEventListener('click', () => {
    data.settings.supplements.push('');
    persist();
    renderSettings(container, data);
    const inputs = container.querySelectorAll('.supp-input');
    inputs[inputs.length - 1].focus();
  });

  container.querySelectorAll('.aff-input').forEach(input => {
    input.addEventListener('change', () => {
      const i = parseInt(input.dataset.index);
      data.settings.affirmations[i] = input.value.trim();
      persist();
    });
  });

  container.querySelectorAll('.aff-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.index);
      data.settings.affirmations.splice(i, 1);
      persist();
      renderSettings(container, data);
    });
  });

  container.querySelector('#aff-add').addEventListener('click', () => {
    data.settings.affirmations.push('');
    persist();
    renderSettings(container, data);
    const inputs = container.querySelectorAll('.aff-input');
    inputs[inputs.length - 1].focus();
  });

  container.querySelector('#btn-export').addEventListener('click', () => {
    exportData(data);
  });

  container.querySelector('#btn-import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const imported = await importData(file);
      renderSettings(container, imported);
    } catch (err) {
      alert('Import failed: ' + err.message);
    }
  });

  container.querySelector('#btn-clear').addEventListener('click', () => {
    if (confirm('Are you sure? This will delete ALL your data permanently.')) {
      if (confirm('Really? This cannot be undone. Consider exporting first.')) {
        localStorage.removeItem('habitTracker');
        location.reload();
      }
    }
  });
}
