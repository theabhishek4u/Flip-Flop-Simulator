(function (global) {
  'use strict';

  const { StateManager } = global.FFLab;

  const ThemeManager = {
    mediaQuery: null,

    init() {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this.mediaQuery.addEventListener('change', () => {
        if (StateManager.getSettings().theme === 'system') {
          this.apply();
        }
      });

      StateManager.on('settings:changed', () => this.apply());

      const quickBtn = document.getElementById('theme-quick-toggle');
      if (quickBtn) {
        quickBtn.addEventListener('click', () => this.toggle());
      }

      this.apply();
    },

    getEffectiveTheme() {
      const urlTheme = new URLSearchParams(window.location.search).get('theme');
      if (urlTheme === 'light' || urlTheme === 'dark') {
        return urlTheme;
      }
      const pref = StateManager.getSettings().theme;
      if (pref === 'system') {
        return this.mediaQuery && this.mediaQuery.matches ? 'dark' : 'light';
      }
      return pref === 'dark' ? 'dark' : 'light';
    },

    apply() {
      const effective = this.getEffectiveTheme();
      document.documentElement.setAttribute('data-theme', effective);

      const sun = document.getElementById('theme-icon-sun');
      const moon = document.getElementById('theme-icon-moon');
      if (sun && moon) {
        if (effective === 'dark') {
          sun.classList.remove('hidden');
          moon.classList.add('hidden');
        } else {
          sun.classList.add('hidden');
          moon.classList.remove('hidden');
        }
      }

      const settings = StateManager.getSettings();
      document.documentElement.classList.toggle('reduced-motion', Boolean(settings.reducedMotion));
      StateManager.emit('theme:applied', effective);
    },

    toggle() {
      const current = this.getEffectiveTheme();
      const next = current === 'dark' ? 'light' : 'dark';
      StateManager.saveSettings({ theme: next });
      StateManager.showToast(`Switched to ${next} mode`, 'info', 2000);
    },

    setTheme(theme) {
      StateManager.saveSettings({ theme });
    }
  };

  global.FFLab.ThemeManager = ThemeManager;
})(window);
