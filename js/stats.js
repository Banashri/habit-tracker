import { load, today, getStreak, getLearningStreak, getBestStreak, getWeekSummary } from './store.js';

export function renderStats(container, data) {
  container.innerHTML = `
    <h1 class="section-title">Stats</h1>

    <div class="card">
      <div class="card-title">Streaks</div>
      ${renderStreaks(data)}
    </div>

    <div class="card">
      <div class="card-title">Activity Heatmap (last 90 days)</div>
      <div id="heatmap-container" style="overflow-x: auto; padding: 8px 0;"></div>
    </div>

    <div class="card">
      <div class="card-title">Habit Completion (last 30 days)</div>
      <canvas id="chart-habits" width="700" height="250" style="width: 100%; height: auto;"></canvas>
    </div>

    <div class="card">
      <div class="card-title">Study Time by Language (last 30 days)</div>
      <canvas id="chart-learning" width="700" height="250" style="width: 100%; height: auto;"></canvas>
    </div>

    <div class="card">
      <div class="card-title">Mood Trend (last 30 days)</div>
      <canvas id="chart-mood" width="700" height="200" style="width: 100%; height: auto;"></canvas>
    </div>

    <div class="card">
      <div class="card-title">Weekly Summary</div>
      <p style="font-size: 0.9rem; color: var(--text-light);">${getWeekSummary(data)}</p>
    </div>
  `;

  renderHeatmap(container, data);
  drawHabitChart(container, data);
  drawLearningChart(container, data);
  drawMoodChart(container, data);
}

function renderStreaks(data) {
  const customHabits = (data.settings.customHabits || []).map(h => ({ key: h.key, label: h.name }));
  const habits = [
    { key: 'meditation', label: 'Meditation' },
    { key: 'workout', label: 'Workout' },
    { key: 'stretching', label: 'Stretching' },
    { key: 'pranayama', label: 'Pranayama' },
    ...customHabits
  ];
  const langs = (data.settings.languages || []).map(l => ({
    key: l, label: l.charAt(0).toUpperCase() + l.slice(1), isLang: true
  }));

  const all = [...habits, ...langs];

  return `
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px;">
      ${all.map(h => {
        const streak = h.isLang ? getLearningStreak(data, h.key) : getStreak(data, h.key);
        const best = h.isLang ? 0 : getBestStreak(data, h.key);
        return `
          <div style="text-align: center; padding: 12px; background: var(--bg); border-radius: var(--radius-sm);">
            <div style="font-size: 1.8rem; font-weight: 600; color: var(--accent);">${streak}</div>
            <div style="font-size: 0.85rem; font-weight: 500;">${h.label}</div>
            <div style="font-size: 0.75rem; color: var(--text-light);">current streak</div>
            ${best > 0 ? `<div style="font-size: 0.75rem; color: var(--text-light); margin-top: 2px;">best: ${best}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderHeatmap(container, data) {
  const heatmapEl = container.querySelector('#heatmap-container');
  const days = 90;
  const cellSize = 14;
  const gap = 3;
  const d = new Date();
  const cells = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(d);
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    const dayData = data.days[key];
    let score = 0;

    if (dayData) {
      if (dayData.habits) {
        if (dayData.habits.meditation && dayData.habits.meditation.done) score++;
        if (dayData.habits.workout && dayData.habits.workout.done) score++;
        if (dayData.habits.eating && dayData.habits.eating.meals && dayData.habits.eating.meals.length > 0) score++;
        if (dayData.habits.supplements && dayData.habits.supplements.taken && dayData.habits.supplements.taken.length > 0) score++;
      }
      if (dayData.learning) {
        for (const lang of Object.keys(dayData.learning)) {
          if (dayData.learning[lang].done) score++;
        }
      }
      if (dayData.journal && dayData.journal.mood && dayData.journal.mood.level) score++;
      if (dayData.log && dayData.log.length > 0) score++;
    }

    cells.push({ date: key, score });
  }

  const maxScore = Math.max(1, ...cells.map(c => c.score));
  const colors = ['var(--border)', '#D4E4C8', '#A8CB8B', '#7BA05B', '#5A8040'];

  const weeks = Math.ceil(days / 7);
  let html = '<div style="display: flex; gap: ' + gap + 'px;">';

  for (let w = 0; w < weeks; w++) {
    html += '<div style="display: flex; flex-direction: column; gap: ' + gap + 'px;">';
    for (let d = 0; d < 7; d++) {
      const idx = w * 7 + d;
      if (idx >= cells.length) {
        html += `<div style="width: ${cellSize}px; height: ${cellSize}px;"></div>`;
      } else {
        const cell = cells[idx];
        const level = cell.score === 0 ? 0 : Math.ceil((cell.score / maxScore) * 4);
        const color = colors[level];
        html += `<div title="${cell.date}: ${cell.score} activities" style="width: ${cellSize}px; height: ${cellSize}px; background: ${color}; border-radius: 2px;"></div>`;
      }
    }
    html += '</div>';
  }

  html += '</div>';
  heatmapEl.innerHTML = html;
}

function drawHabitChart(container, data) {
  const canvas = container.querySelector('#chart-habits');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };

  ctx.clearRect(0, 0, w, h);

  const days = 30;
  const labels = [];
  const medData = [];
  const woData = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    labels.push(d.getDate());
    const dayData = data.days[key];
    medData.push(dayData && dayData.habits.meditation && dayData.habits.meditation.done ? 1 : 0);
    woData.push(dayData && dayData.habits.workout && dayData.habits.workout.done ? 1 : 0);
  }

  const chartW = w - padding.left - padding.right;
  const chartH = h - padding.top - padding.bottom;
  const barW = chartW / days;

  ctx.strokeStyle = '#E8DDD3';
  ctx.beginPath();
  ctx.moveTo(padding.left, h - padding.bottom);
  ctx.lineTo(w - padding.right, h - padding.bottom);
  ctx.stroke();

  for (let i = 0; i < days; i++) {
    const x = padding.left + i * barW;
    if (medData[i]) {
      ctx.fillStyle = '#7BA05B';
      ctx.fillRect(x + 2, padding.top, barW / 2 - 2, chartH);
    }
    if (woData[i]) {
      ctx.fillStyle = '#6B9DAD';
      ctx.fillRect(x + barW / 2 + 1, padding.top, barW / 2 - 2, chartH);
    }

    if (i % 5 === 0) {
      ctx.fillStyle = '#8C7B6B';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW / 2, h - padding.bottom + 16);
    }
  }

  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#7BA05B';
  ctx.fillRect(w - 180, 6, 10, 10);
  ctx.fillStyle = '#3D3229';
  ctx.fillText('Meditation', w - 165, 15);
  ctx.fillStyle = '#6B9DAD';
  ctx.fillRect(w - 90, 6, 10, 10);
  ctx.fillStyle = '#3D3229';
  ctx.fillText('Workout', w - 75, 15);
}

function drawLearningChart(container, data) {
  const canvas = container.querySelector('#chart-learning');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };

  ctx.clearRect(0, 0, w, h);

  const langs = data.settings.languages || [];
  const langColors = { german: '#C4956A', french: '#6B9DAD', english: '#9B7DB8' };
  const days = 30;
  const chartW = w - padding.left - padding.right;
  const chartH = h - padding.top - padding.bottom;

  const langData = {};
  let maxMin = 0;

  for (const lang of langs) {
    langData[lang] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayData = data.days[key];
      const mins = dayData && dayData.learning[lang] && dayData.learning[lang].done
        ? (dayData.learning[lang].minutes || 0)
        : 0;
      langData[lang].push(mins);
      if (mins > maxMin) maxMin = mins;
    }
  }

  if (maxMin === 0) maxMin = 60;

  ctx.strokeStyle = '#E8DDD3';
  ctx.beginPath();
  ctx.moveTo(padding.left, h - padding.bottom);
  ctx.lineTo(w - padding.right, h - padding.bottom);
  ctx.stroke();

  for (const lang of langs) {
    ctx.strokeStyle = langColors[lang] || '#C4956A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < days; i++) {
      const x = padding.left + (i / (days - 1)) * chartW;
      const y = padding.top + chartH - (langData[lang][i] / maxMin) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  let legendX = w - 220;
  ctx.font = '11px sans-serif';
  for (const lang of langs) {
    ctx.fillStyle = langColors[lang] || '#C4956A';
    ctx.fillRect(legendX, 6, 10, 10);
    ctx.fillStyle = '#3D3229';
    const label = lang.charAt(0).toUpperCase() + lang.slice(1);
    ctx.fillText(label, legendX + 14, 15);
    legendX += 70;
  }

  ctx.fillStyle = '#8C7B6B';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(maxMin + ' min', padding.left - 5, padding.top + 4);
  ctx.fillText('0', padding.left - 5, h - padding.bottom + 4);
}

function drawMoodChart(container, data) {
  const canvas = container.querySelector('#chart-mood');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };

  ctx.clearRect(0, 0, w, h);

  const moodMap = { great: 5, good: 4, okay: 3, low: 2, rough: 1 };
  const days = 30;
  const chartW = w - padding.left - padding.right;
  const chartH = h - padding.top - padding.bottom;
  const points = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayData = data.days[key];
    const mood = dayData && dayData.journal && dayData.journal.mood && dayData.journal.mood.level
      ? moodMap[dayData.journal.mood.level] || 0
      : 0;
    points.push(mood);
  }

  ctx.strokeStyle = '#E8DDD3';
  ctx.beginPath();
  ctx.moveTo(padding.left, h - padding.bottom);
  ctx.lineTo(w - padding.right, h - padding.bottom);
  ctx.stroke();

  const moodLabels = ['', 'Rough', 'Low', 'Okay', 'Good', 'Great'];
  ctx.fillStyle = '#8C7B6B';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'right';
  for (let i = 1; i <= 5; i++) {
    const y = padding.top + chartH - ((i / 5) * chartH);
    ctx.fillText(moodLabels[i], padding.left - 5, y + 4);
    ctx.strokeStyle = '#F0EBE5';
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#C4956A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  let started = false;

  for (let i = 0; i < days; i++) {
    if (points[i] === 0) { started = false; continue; }
    const x = padding.left + (i / (days - 1)) * chartW;
    const y = padding.top + chartH - ((points[i] / 5) * chartH);
    if (!started) { ctx.moveTo(x, y); started = true; }
    else ctx.lineTo(x, y);

    ctx.fillStyle = '#C4956A';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#C4956A';
  ctx.stroke();
}
