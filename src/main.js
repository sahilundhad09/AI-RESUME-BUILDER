// ============================================
// ResumeKraft — Main Entry Point & Router
// ============================================

import { renderLanding } from './pages/landing.js';
import { renderEditor } from './pages/editor.js';

class App {
  constructor() {
    this.appEl = document.getElementById('app');
    this.currentPage = null;
    this.init();
  }

  init() {
    // Simple hash-based routing
    window.addEventListener('hashchange', () => this.route());
    this.route();
  }

  route() {
    const hash = window.location.hash || '#home';

    // Clear app
    this.appEl.innerHTML = '';
    this.appEl.className = '';

    switch (hash) {
      case '#editor':
        this.currentPage = 'editor';
        renderEditor(this.appEl);
        break;
      default:
        this.currentPage = 'home';
        renderLanding(this.appEl);
        break;
    }
  }
}

// Boot
new App();
