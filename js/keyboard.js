class KeyboardManager {
  constructor() {
    this.altTabActive = false;
    this.altTabIndex = -1;
  }

  init() {
    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        this._handleAltTab(e);
        return;
      }

      if (e.altKey && e.key === 'F4') {
        e.preventDefault();
        if (window.wm?.activeId) {
          window.wm.destroy(window.wm.activeId);
        }
        return;
      }

      if (e.ctrlKey && e.shiftKey && e.key === 'Escape') {
        e.preventDefault();
        window.openApp?.('taskManager');
        return;
      }

      if (e.ctrlKey && e.key === 'Escape') {
        e.preventDefault();
        window.taskbar?.toggleStart();
        return;
      }

      if (e.key === 'Escape') {
        const ctx = document.getElementById('context-menu');
        if (ctx && !ctx.classList.contains('hidden')) ctx.classList.add('hidden');

        const altSwitcher = document.getElementById('alt-tab-switcher');
        if (altSwitcher && !altSwitcher.classList.contains('hidden')) {
          altSwitcher.classList.add('hidden');
          this.altTabActive = false;
        }
        return;
      }

      if (e.metaKey && e.key === 'q') {
        if (window.wm?.activeId) {
          e.preventDefault();
          window.wm.destroy(window.wm.activeId);
        }
      }
    });

    document.addEventListener('keyup', (e) => {
      if (e.key === 'Tab' && this.altTabActive) {
        this._finishAltTab();
      }
    });
  }

  _handleAltTab(e) {
    const switcher = document.getElementById('alt-tab-switcher');

    if (!this.altTabActive) {
      this.altTabActive = true;
      const wins = window.wm?.getAllWindows().filter((w) => w.state !== 'minimized') ?? [];
      if (!wins.length) return;

      switcher.innerHTML =
        '<div class="alt-tab-list">' +
        wins
          .map((w) => {
            const icon = this._iconFor(w.appId);
            const active = w.id === window.wm?.activeId ? ' active' : '';
            return `<div class="alt-tab-item${active}" data-id="${w.id}"><div class="alt-icon"><i class="fas fa-${icon}"></i></div><div class="alt-label">${w.title}</div></div>`;
          })
          .join('') +
        '</div>';

      switcher.classList.remove('hidden');
      this.altTabIndex = wins.findIndex((w) => w.id === window.wm?.activeId);
      if (this.altTabIndex < 0) this.altTabIndex = 0;
    } else {
      const wins = window.wm?.getAllWindows().filter((w) => w.state !== 'minimized') ?? [];
      if (!wins.length) return;

      const items = switcher.querySelectorAll('.alt-tab-item');
      items.forEach((it) => it.classList.remove('active'));
      this.altTabIndex = (this.altTabIndex + 1) % wins.length;
      if (items[this.altTabIndex]) items[this.altTabIndex].classList.add('active');
    }
  }

  _finishAltTab() {
    if (!this.altTabActive) return;
    const switcher = document.getElementById('alt-tab-switcher');
    const active = switcher.querySelector('.alt-tab-item.active');
    if (active && window.wm) {
      const id = active.dataset.id;
      if (window.wm.getWindow(id)) window.wm.focus(id);
    }
    switcher.classList.add('hidden');
    this.altTabActive = false;
    this.altTabIndex = -1;
  }

  _iconFor(appId) {
    const map = {
      fileManager: 'folder',
      browser: 'globe',
      textEditor: 'file-alt',
      terminal: 'terminal',
      settings: 'cog',
      mediaPlayer: 'music',
      codeEditor: 'code',
      appStore: 'store',
    };
    return map[appId] || 'window-maximize';
  }
}

window.keyboardManager = new KeyboardManager();
