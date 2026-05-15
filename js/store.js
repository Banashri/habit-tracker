const STORAGE_KEY = 'habitTracker';

const DEFAULT_SETTINGS = {
  supplements: ['Vitamin D', 'Omega-3', 'Magnesium', 'B12'],
  affirmations: [
    'I am enough exactly as I am.',
    'I deserve love and kindness.',
    'I am growing every day.',
    'My feelings are valid.',
    'I choose to be kind to myself.',
    'I am worthy of good things.',
    'I trust my journey.',
    'I am proud of how far I have come.',
    'I release what I cannot control.',
    'I am becoming the best version of myself.',
    'I am resilient and strong.',
    'I celebrate my small victories.',
    'I forgive myself for past mistakes.',
    'My potential is limitless.',
    'I am grateful for this moment.',
    'I choose peace over perfection.',
    'I honor my own pace.',
    'I radiate positivity and warmth.',
    'I am allowed to take up space.',
    'Today, I choose joy.'
  ],
  reflectionPrompts: [
    'What made you proud today?',
    'What is one kind thing you did for yourself?',
    'What would you tell your younger self about today?',
    'What challenge did you handle well?',
    'What are you looking forward to?',
    'What is something beautiful you noticed today?',
    'How did you show love to yourself today?',
    'What is one thing you learned about yourself?',
    'What boundary did you honor today?',
    'What made you smile today?',
    'How did you grow today?',
    'What are you most grateful for right now?',
    'What would make tomorrow great?',
    'What negative thought can you release tonight?',
    'How did you nourish your body today?',
    'What is one thing you did well today?',
    'Who or what inspired you today?',
    'What do you need more of in your life?',
    'What is one thing you want to let go of?',
    'How are you feeling right now, honestly?'
  ],
  languages: ['german', 'french', 'english'],
  customHabits: []
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return init();
    return JSON.parse(raw);
  } catch {
    return init();
  }
}

function init() {
  const data = {
    settings: { ...DEFAULT_SETTINGS },
    days: {},
    todos: []
  };
  save(data);
  return data;
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function getDay(data, date) {
  if (!date) date = today();
  if (!data.days[date]) {
    data.days[date] = {
      habits: {},
      learning: {},
      journal: {
        mood: null,
        gratitude: ['', '', ''],
        affirmation: '',
        reflection: { prompt: '', response: '' }
      },
      log: []
    };
  }
  return data.days[date];
}

function getStreak(data, habitKey) {
  let streak = 0;
  const d = new Date();
  d.setDate(d.getDate() - 1);
  while (true) {
    const key = d.toISOString().slice(0, 10);
    const day = data.days[key];
    if (!day || !day.habits[habitKey] || !day.habits[habitKey].done) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  const todayData = data.days[today()];
  if (todayData && todayData.habits[habitKey] && todayData.habits[habitKey].done) {
    streak++;
  }
  return streak;
}

function getLearningStreak(data, lang) {
  let streak = 0;
  const d = new Date();
  d.setDate(d.getDate() - 1);
  while (true) {
    const key = d.toISOString().slice(0, 10);
    const day = data.days[key];
    if (!day || !day.learning[lang] || !day.learning[lang].done) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  const todayData = data.days[today()];
  if (todayData && todayData.learning[lang] && todayData.learning[lang].done) {
    streak++;
  }
  return streak;
}

function getBestStreak(data, habitKey) {
  let best = 0;
  let current = 0;
  const dates = Object.keys(data.days).sort();
  for (const date of dates) {
    const day = data.days[date];
    if (day && day.habits[habitKey] && day.habits[habitKey].done) {
      current++;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }
  return best;
}

function getTodayAffirmation(data) {
  const list = data.settings.affirmations;
  if (!list.length) return '';
  const dayNum = Math.floor(Date.now() / 86400000);
  return list[dayNum % list.length];
}

function getTodayReflectionPrompt(data) {
  const list = data.settings.reflectionPrompts;
  if (!list.length) return '';
  const dayNum = Math.floor(Date.now() / 86400000);
  return list[dayNum % list.length];
}

function generateId(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

function exportData(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'habit-tracker-backup-' + today() + '.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data.settings || !data.days) {
          reject(new Error('Invalid backup file'));
          return;
        }
        save(data);
        resolve(data);
      } catch {
        reject(new Error('Could not parse file'));
      }
    };
    reader.readAsText(file);
  });
}

function getWeekSummary(data) {
  const summaryParts = [];
  const d = new Date();
  let meditationCount = 0;
  let workoutCount = 0;
  let logCount = 0;
  const langMinutes = {};

  for (let i = 0; i < 7; i++) {
    const key = d.toISOString().slice(0, 10);
    const day = data.days[key];
    if (day) {
      if (day.habits.meditation && day.habits.meditation.done) meditationCount++;
      if (day.habits.workout && day.habits.workout.done) workoutCount++;
      if (day.log) logCount += day.log.length;
      if (day.learning) {
        for (const lang of Object.keys(day.learning)) {
          if (day.learning[lang].done) {
            langMinutes[lang] = (langMinutes[lang] || 0) + (day.learning[lang].minutes || 0);
          }
        }
      }
    }
    d.setDate(d.getDate() - 1);
  }

  if (meditationCount) summaryParts.push('meditated ' + meditationCount + ' time' + (meditationCount > 1 ? 's' : ''));
  if (workoutCount) summaryParts.push('worked out ' + workoutCount + ' time' + (workoutCount > 1 ? 's' : ''));
  for (const [lang, mins] of Object.entries(langMinutes)) {
    const hrs = Math.round(mins / 60 * 10) / 10;
    if (hrs >= 1) {
      summaryParts.push('studied ' + lang.charAt(0).toUpperCase() + lang.slice(1) + ' for ' + hrs + ' hour' + (hrs > 1 ? 's' : ''));
    } else {
      summaryParts.push('studied ' + lang.charAt(0).toUpperCase() + lang.slice(1) + ' for ' + mins + ' min');
    }
  }
  if (logCount) summaryParts.push('logged ' + logCount + ' accomplishment' + (logCount > 1 ? 's' : ''));

  return summaryParts.length
    ? 'This week you ' + summaryParts.join(', ') + '.'
    : 'Start tracking to see your weekly summary here.';
}

function getMilestone(streak) {
  const milestones = [100, 60, 30, 14, 7];
  for (const m of milestones) {
    if (streak === m) return m;
  }
  return null;
}

export {
  load, save, today, getDay, getStreak, getLearningStreak, getBestStreak,
  getTodayAffirmation, getTodayReflectionPrompt, generateId,
  exportData, importData, getWeekSummary, getMilestone, DEFAULT_SETTINGS
};
