(function (global) {
  'use strict';

  const { StateManager } = global.FFLab;

  const ROUTES = {
    'dashboard': { title: 'Dashboard', render: null },
    'simulator': { title: 'Flip-Flop Simulator', render: null },
    'designer': { title: 'Circuit Designer', render: null },
    'truth-table': { title: 'Truth Table Explorer', render: null },
    'timing': { title: 'Timing Analyzer', render: null },
    'learning': { title: 'Learning Center', render: null },
    'virtual-lab': { title: 'Virtual Experiment Lab', render: null },
    'quiz': { title: 'Quiz Center', render: null },
    'projects': { title: 'My Projects', render: null },
    'documentation': { title: 'Documentation', render: null },
    'settings': { title: 'Settings', render: null }
  };

  const Router = {
    currentRoute: 'dashboard',
    routeParams: {},

    register(route, renderFn) {
      if (ROUTES[route]) {
        ROUTES[route].render = renderFn;
      }
    },

    navigate(route, params = {}) {
      const cleanRoute = ROUTES[route] ? route : 'dashboard';
      this.currentRoute = cleanRoute;
      this.routeParams = params;

      if (window.location.hash !== `#${cleanRoute}`) {
        window.history.replaceState(null, '', `#${cleanRoute}`);
      }

      // Update active nav item
      document.querySelectorAll('.nav-item[data-route]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.route === cleanRoute);
      });

      // Update topbar title
      const titleEl = document.getElementById('topbar-page-title');
      if (titleEl) {
        titleEl.textContent = ROUTES[cleanRoute].title;
      }

      // Close mobile drawer if open
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      if (sidebar && sidebar.classList.contains('mobile-open')) {
        sidebar.classList.remove('mobile-open');
        if (backdrop) backdrop.classList.remove('active');
      }

      // Render view
      const main = document.getElementById('main-content');
      if (main && typeof ROUTES[cleanRoute].render === 'function') {
        main.innerHTML = '';
        ROUTES[cleanRoute].render(main, params);
        main.scrollTop = 0;
      }

      StateManager.emit('route:changed', { route: cleanRoute, params });
    },

    init() {
      document.querySelectorAll('[data-route]').forEach(el => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          this.navigate(el.dataset.route);
        });
      });

      window.addEventListener('hashchange', () => {
        const hash = window.location.hash.replace('#', '').trim();
        if (hash && ROUTES[hash] && hash !== this.currentRoute) {
          this.navigate(hash);
        }
      });

      const initial = window.location.hash.replace('#', '').trim();
      this.navigate(ROUTES[initial] ? initial : 'dashboard');
    }
  };

  global.FFLab.Router = Router;
})(window);
