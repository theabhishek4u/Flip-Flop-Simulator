(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    SETTINGS: 'fflab_settings_v2',
    ACTIVITY: 'fflab_activity_v2',
    EXPERIMENTS: 'fflab_experiments_v2',
    QUIZ: 'fflab_quiz_v2',
    UI: 'fflab_ui_v2'
  };

  const DEFAULT_SETTINGS = {
    theme: 'system', // 'light' | 'dark' | 'system'
    simulationSpeed: 1, // 0.5, 1, 2
    defaultClockEdge: 'rising', // 'rising' | 'falling'
    reducedMotion: false,
    studentName: '',
    studentId: ''
  };

  const DEFAULT_ACTIVITY = {
    recentSimulator: null,
    recentProject: null,
    lastExperiment: null,
    latestQuiz: null
  };

  const listeners = new Map();

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  const StateManager = {
    getSettings() {
      const saved = safeParse(localStorage.getItem(STORAGE_KEYS.SETTINGS), {});
      return Object.assign({}, DEFAULT_SETTINGS, saved);
    },

    saveSettings(partial) {
      const next = Object.assign(this.getSettings(), partial);
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
      this.emit('settings:changed', next);
      return next;
    },

    getActivity() {
      const saved = safeParse(localStorage.getItem(STORAGE_KEYS.ACTIVITY), {});
      return Object.assign({}, DEFAULT_ACTIVITY, saved);
    },

    recordActivity(key, value) {
      const activity = this.getActivity();
      activity[key] = Object.assign({}, value, { timestamp: Date.now() });
      localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(activity));
      this.emit('activity:changed', activity);
    },

    getCompletedExperiments() {
      return safeParse(localStorage.getItem(STORAGE_KEYS.EXPERIMENTS), {});
    },

    saveExperimentRecord(expId, record) {
      const all = this.getCompletedExperiments();
      all[expId] = Object.assign({}, record, { updatedAt: Date.now() });
      localStorage.setItem(STORAGE_KEYS.EXPERIMENTS, JSON.stringify(all));
      this.recordActivity('lastExperiment', { id: expId, title: record.title });
      this.emit('experiments:changed', all);
    },

    getQuizProgress() {
      return safeParse(localStorage.getItem(STORAGE_KEYS.QUIZ), {
        attempts: 0,
        bestScore: 0,
        totalAnswered: 0,
        totalCorrect: 0,
        history: []
      });
    },

    saveQuizResult(result) {
      const prog = this.getQuizProgress();
      prog.attempts += 1;
      prog.totalAnswered += result.total;
      prog.totalCorrect += result.correct;
      if (result.percentage > prog.bestScore) {
        prog.bestScore = result.percentage;
      }
      prog.history.unshift(Object.assign({}, result, { date: Date.now() }));
      prog.history = prog.history.slice(0, 20);
      localStorage.setItem(STORAGE_KEYS.QUIZ, JSON.stringify(prog));
      this.recordActivity('latestQuiz', {
        category: result.category,
        score: `${result.correct}/${result.total} (${result.percentage}%)`
      });
      this.emit('quiz:changed', prog);
    },

    getUIState() {
      return safeParse(localStorage.getItem(STORAGE_KEYS.UI), { sidebarCollapsed: false });
    },

    saveUIState(partial) {
      const next = Object.assign(this.getUIState(), partial);
      localStorage.setItem(STORAGE_KEYS.UI, JSON.stringify(next));
      return next;
    },

    clearAllLocalData() {
      Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
      this.emit('data:cleared');
    },

    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(fn);
      return () => this.off(event, fn);
    },

    off(event, fn) {
      if (listeners.has(event)) listeners.get(event).delete(fn);
    },

    emit(event, payload) {
      if (!listeners.has(event)) return;
      listeners.get(event).forEach(fn => {
        try { fn(payload); } catch (err) { console.error(`Event error [${event}]:`, err); }
      });
    },

    escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    showToast(message, type = 'info', duration = 3200) {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const toast = document.createElement('div');
      toast.className = `toast ${type}`;
      toast.innerHTML = `<span>${this.escapeHtml(message)}</span>`;
      const closeBtn = document.createElement('button');
      closeBtn.className = 'btn-icon';
      closeBtn.setAttribute('aria-label', 'Dismiss');
      closeBtn.textContent = '×';
      closeBtn.onclick = () => toast.remove();
      toast.appendChild(closeBtn);
      container.appendChild(toast);
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
      }, duration);
    },

    openModal({ title, bodyHtml, footerButtons = [] }) {
      const root = document.getElementById('modal-root');
      const titleEl = document.getElementById('modal-title');
      const bodyEl = document.getElementById('modal-body');
      const footerEl = document.getElementById('modal-footer');
      if (!root) return;

      titleEl.textContent = title;
      bodyEl.innerHTML = bodyHtml;
      footerEl.innerHTML = '';

      footerButtons.forEach(btn => {
        const el = document.createElement('button');
        el.className = `btn ${btn.className || 'btn-secondary'}`;
        el.textContent = btn.label;
        el.onclick = () => {
          if (btn.onClick) btn.onClick();
          if (btn.close !== false) this.closeModal();
        };
        footerEl.appendChild(el);
      });

      if (footerButtons.length === 0) {
        const closeEl = document.createElement('button');
        closeEl.className = 'btn btn-secondary';
        closeEl.textContent = 'Close';
        closeEl.onclick = () => this.closeModal();
        footerEl.appendChild(closeEl);
      }

      root.classList.remove('hidden');
    },

    closeModal() {
      const root = document.getElementById('modal-root');
      if (root) root.classList.add('hidden');
    }
  };

  global.FFLab = global.FFLab || {};
  global.FFLab.StateManager = StateManager;
})(window);
