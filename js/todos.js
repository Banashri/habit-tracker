import { load, save, today, generateId } from './store.js';

const PRIORITIES = ['high', 'medium', 'low'];
const REMINDERS = ['', 'morning', 'afternoon', 'evening'];

export function renderTodos(container, data) {
  const sortBy = container.dataset.sortBy || 'priority';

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

    <div style="display: flex; gap: 8px; margin-bottom: 16px;">
      <button class="btn btn-sm ${sortBy === 'priority' ? 'btn-primary' : 'btn-secondary'}" id="sort-priority">By Priority</button>
      <button class="btn btn-sm ${sortBy === 'due' ? 'btn-primary' : 'btn-secondary'}" id="sort-due">By Due Date</button>
    </div>

    ${renderTodoList(data, sortBy)}
  `;

  bindTodoEvents(container, data);
}

function renderTodoList(data, sortBy) {
  const todos = [...(data.todos || [])];
  const todayStr = today();

  if (sortBy === 'due') {
    todos.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      if (!a.due) return 1;
      if (!b.due) return -1;
      return a.due.localeCompare(b.due);
    });
  } else {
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
      <div class="card priority-${todo.priority}" style="padding: 14px; ${todo.done ? 'opacity: 0.5;' : ''}">
        <div style="display: flex; align-items: flex-start; gap: 12px;">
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

  container.querySelector('#sort-priority').addEventListener('click', () => {
    container.dataset.sortBy = 'priority';
    renderTodos(container, data);
  });

  container.querySelector('#sort-due').addEventListener('click', () => {
    container.dataset.sortBy = 'due';
    renderTodos(container, data);
  });
}
