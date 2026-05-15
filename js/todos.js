import { load, save, today, generateId } from './store.js';

const PRIORITIES = ['high', 'medium', 'low'];
const REMINDERS = ['', 'morning', 'afternoon', 'evening'];

export function renderTodos(container, data) {
  const sortBy = container.dataset.sortBy || 'custom';

  container.innerHTML = `
    <h1 class="section-title">Todos</h1>

    <div class="card">
      <form id="todo-form">
        <div class="form-group">
          <input type="text" class="form-input" id="todo-title" placeholder="What needs to be done?" required>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <div class="form-group">
            <label>Priority</label>
            <select class="form-input" id="todo-priority" style="width: 120px;">
              ${PRIORITIES.map(p => `<option value="${p}">${p.charAt(0).toUpperCase() + p.slice(1)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Due date</label>
            <input type="date" class="form-input" id="todo-due" style="width: 160px;">
          </div>
          <div class="form-group">
            <label>Reminder</label>
            <select class="form-input" id="todo-reminder" style="width: 130px;">
              ${REMINDERS.map(r => `<option value="${r}">${r ? r.charAt(0).toUpperCase() + r.slice(1) : 'None'}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <textarea class="form-input" id="todo-desc" rows="2" placeholder="Description (optional)"></textarea>
        </div>
        <button type="submit" class="btn btn-primary">Add Todo</button>
      </form>
    </div>

    <div style="display: flex; gap: 8px; margin-bottom: 16px; align-items: center;">
      <button class="btn btn-sm ${sortBy === 'custom' ? 'btn-primary' : 'btn-secondary'}" id="sort-custom">Custom</button>
      <button class="btn btn-sm ${sortBy === 'priority' ? 'btn-primary' : 'btn-secondary'}" id="sort-priority">By Priority</button>
      <button class="btn btn-sm ${sortBy === 'due' ? 'btn-primary' : 'btn-secondary'}" id="sort-due">By Due Date</button>
      ${sortBy === 'custom' ? '<span style="font-size: 0.75rem; color: var(--text-light);">Drag to reorder</span>' : ''}
    </div>

    <div id="todo-list">
      ${renderTodoList(data, sortBy)}
    </div>
  `;

  bindTodoEvents(container, data);
}

function renderTodoList(data, sortBy) {
  const todos = sortBy === 'custom' ? [...(data.todos || [])] : [...(data.todos || [])];
  const todayStr = today();
  const isDraggable = sortBy === 'custom';

  if (sortBy === 'due') {
    todos.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      if (!a.due) return 1;
      if (!b.due) return -1;
      return a.due.localeCompare(b.due);
    });
  } else if (sortBy === 'priority') {
    const pOrder = { high: 0, medium: 1, low: 2 };
    todos.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return (pOrder[a.priority] || 1) - (pOrder[b.priority] || 1);
    });
  }

  if (todos.length === 0) {
    return '<p class="empty-state">No todos yet. Add one above.</p>';
  }

  return todos.map(todo => {
    const isOverdue = todo.due && !todo.done && todo.due < todayStr;
    const dueLabel = todo.due
      ? new Date(todo.due + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : '';

    return `
      <div class="card todo-item priority-${todo.priority}" data-id="${todo.id}" ${isDraggable ? 'draggable="true"' : ''} style="padding: 14px; ${todo.done ? 'opacity: 0.5;' : ''} ${isDraggable ? 'cursor: grab;' : ''}">
        <div style="display: flex; align-items: flex-start; gap: 12px;">
          ${isDraggable ? '<span class="drag-handle" style="color: var(--text-light); font-size: 1.2rem; cursor: grab; user-select: none; margin-top: 1px;">&#9776;</span>' : ''}
          <input type="checkbox" class="todo-check" data-id="${todo.id}" ${todo.done ? 'checked' : ''} style="margin-top: 3px; width: 18px; height: 18px; cursor: pointer;">
          <div style="flex: 1;">
            <div style="font-weight: 500; ${todo.done ? 'text-decoration: line-through;' : ''}">${todo.title}</div>
            ${todo.description ? `<p style="font-size: 0.85rem; color: var(--text-light); margin-top: 2px;">${todo.description}</p>` : ''}
            <div style="display: flex; gap: 8px; margin-top: 6px; flex-wrap: wrap; align-items: center;">
              <span class="badge badge-${todo.priority === 'high' ? 'red' : todo.priority === 'medium' ? 'yellow' : 'green'}">${todo.priority}</span>
              ${dueLabel ? `<span style="font-size: 0.8rem; color: ${isOverdue ? 'var(--red)' : 'var(--text-light)'}; font-weight: ${isOverdue ? '600' : '400'};">${isOverdue ? 'Overdue: ' : ''}${dueLabel}</span>` : ''}
              ${todo.reminder ? `<span style="font-size: 0.8rem; color: var(--text-light);">${todo.reminder}</span>` : ''}
            </div>
          </div>
          <button class="btn btn-sm btn-secondary todo-delete" data-id="${todo.id}">x</button>
        </div>
      </div>
    `;
  }).join('');
}

function bindTodoEvents(container, data) {
  const form = container.querySelector('#todo-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#todo-title').value.trim();
    if (!title) return;

    if (!data.todos) data.todos = [];
    data.todos.push({
      id: generateId('todo'),
      title,
      description: container.querySelector('#todo-desc').value.trim(),
      priority: container.querySelector('#todo-priority').value,
      due: container.querySelector('#todo-due').value,
      reminder: container.querySelector('#todo-reminder').value,
      done: false
    });

    save(data);
    renderTodos(container, data);
  });

  container.querySelectorAll('.todo-check').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const todo = data.todos.find(t => t.id === e.target.dataset.id);
      if (todo) {
        todo.done = e.target.checked;
        save(data);
        renderTodos(container, data);
      }
    });
  });

  container.querySelectorAll('.todo-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      data.todos = data.todos.filter(t => t.id !== btn.dataset.id);
      save(data);
      renderTodos(container, data);
    });
  });

  container.querySelector('#sort-custom').addEventListener('click', () => {
    container.dataset.sortBy = 'custom';
    renderTodos(container, data);
  });

  container.querySelector('#sort-priority').addEventListener('click', () => {
    container.dataset.sortBy = 'priority';
    renderTodos(container, data);
  });

  container.querySelector('#sort-due').addEventListener('click', () => {
    container.dataset.sortBy = 'due';
    renderTodos(container, data);
  });

  if ((container.dataset.sortBy || 'custom') === 'custom') {
    bindDragEvents(container, data);
  }
}

function bindDragEvents(container, data) {
  const list = container.querySelector('#todo-list');
  let draggedId = null;

  list.addEventListener('dragstart', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item) return;
    draggedId = item.dataset.id;
    item.style.opacity = '0.4';
    e.dataTransfer.effectAllowed = 'move';
  });

  list.addEventListener('dragend', (e) => {
    const item = e.target.closest('.todo-item');
    if (item) item.style.opacity = item.querySelector('.todo-check').checked ? '0.5' : '';
    draggedId = null;
    list.querySelectorAll('.todo-item').forEach(el => el.classList.remove('drag-over'));
  });

  list.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const target = e.target.closest('.todo-item');
    if (!target || target.dataset.id === draggedId) return;
    list.querySelectorAll('.todo-item').forEach(el => el.classList.remove('drag-over'));
    target.classList.add('drag-over');
  });

  list.addEventListener('dragleave', (e) => {
    const target = e.target.closest('.todo-item');
    if (target) target.classList.remove('drag-over');
  });

  list.addEventListener('drop', (e) => {
    e.preventDefault();
    const target = e.target.closest('.todo-item');
    if (!target || !draggedId || target.dataset.id === draggedId) return;
    target.classList.remove('drag-over');

    const fromIdx = data.todos.findIndex(t => t.id === draggedId);
    const toIdx = data.todos.findIndex(t => t.id === target.dataset.id);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = data.todos.splice(fromIdx, 1);
    data.todos.splice(toIdx, 0, moved);
    save(data);
    renderTodos(container, data);
  });
}
