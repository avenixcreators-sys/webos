class Taskbar {
  constructor() {
    this.startOpen = false;
  }

  init() {
    this._setupClock();
    this._setupStartMenu();
    this._setupTray();
    this.update();
    setInterval(() => this._setupClock(), 1000);
  }

  _setupClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const el = document.getElementById('tray-clock');
    if (el) el.textContent = `${h}:${m}`;
  }

  _setupStartMenu() {
    const btn = document.getElementById('start-btn');
    const menu = document.getElementById('start-menu');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleStart();
    });

    document.addEventListener('click', (e) => {
      if (this.startOpen && !menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
        this.closeStart();
      }
    });

    document.getElementById('start-search').addEventListener('input', (e) => this._filterApps(e.target.value));
    document.getElementById('start-settings').addEventListener('click', () => {
      this.closeStart();
      if (window.openApp) window.openApp('settings');
    });
    document.getElementById('start-lock').addEventListener('click', () => {
      this.closeStart();
      this._lock();
    });
    document.getElementById('start-logout').addEventListener('click', () => {
      this.closeStart();
      this._logout();
    });
  }

  _filterApps(q) {
    const items = document.querySelectorAll('.start-app-item');
    items.forEach((item) => {
      const name = item.querySelector('.sai-name').textContent.toLowerCase();
      item.style.display = name.includes(q.toLowerCase()) ? 'flex' : 'none';
    });
  }

  toggleStart() {
    if (this.startOpen) {
      this.closeStart();
    } else {
      this.openStart();
    }
  }

  openStart() {
    this.startOpen = true;
    document.getElementById('start-menu').classList.remove('hidden');
    this._populateApps();
    document.getElementById('start-search').focus();
  }

  closeStart() {
    this.startOpen = false;
    document.getElementById('start-menu').classList.add('hidden');
    document.getElementById('start-search').value = '';
    this._filterApps('');
  }

  _populateApps() {
    const container = document.getElementById('start-apps');
    const apps = [
      { id: 'fileManager', name: 'File Manager', icon: 'fas fa-folder', color: '#ffaa00' },
      { id: 'browser', name: 'Browser', icon: 'fas fa-globe', color: '#4fc3f7' },
      { id: 'textEditor', name: 'Text Editor', icon: 'fas fa-file-alt', color: '#6c5ce7' },
      { id: 'terminal', name: 'Terminal', icon: 'fas fa-terminal', color: '#00d68f' },
      { id: 'settings', name: 'Settings', icon: 'fas fa-cog', color: '#ff6b6b' },
      { id: 'mediaPlayer', name: 'Media Player', icon: 'fas fa-music', color: '#ffa726' },
      { id: 'codeEditor', name: 'Code Editor', icon: 'fas fa-code', color: '#7c4dff' },
      { id: 'appStore', name: 'App Store', icon: 'fas fa-store', color: '#26c6da' }
    ];

    container.innerHTML = '';
    apps.forEach((a) => {
      const el = document.createElement('div');
      el.className = 'start-app-item';
      el.innerHTML = `<div class="sai-icon" style="background:${a.color}"><i class="${a.icon}"></i></div><span class="sai-name">${a.name}</span>`;
      el.addEventListener('click', () => {
        this.closeStart();
        if (window.openApp) window.openApp(a.id);
      });
      container.appendChild(el);
    });

    const user = window.auth ? window.auth.getCurrentUser() : null;
    if (user) {
      const nameEl = document.getElementById('start-user-name');
      if (nameEl) nameEl.textContent = user.username;
    }
  }

  _setupTray() {
    document.getElementById('tray-volume').addEventListener('click', () => {
      const icon = document.querySelector('#tray-volume i');
      const muted = icon.classList.contains('fa-volume-mute');
      icon.className = muted ? 'fas fa-volume-up' : 'fas fa-volume-mute';
    });

    document.getElementById('tray-wifi').addEventListener('click', () => {
      const icon = document.querySelector('#tray-wifi i');
      const off = icon.classList.contains('fa-wifi-slash');
      icon.className = off ? 'fas fa-wifi' : 'fas fa-wifi-slash';
    });

    document.getElementById('tray-notifications').addEventListener('click', () => {
      if (window.notificationManager) window.notificationManager.clearAll();
    });

    setInterval(() => this._updateBattery(), 30000);
    this._updateBattery();
  }

  async _updateBattery() {
    try {
      const bat = await navigator.getBattery();
      const icon = document.querySelector('#tray-battery i');
      const level = Math.round(bat.level * 100);

      if (bat.charging) {
        icon.className = 'fas fa-battery-charging';
      } else if (level > 75) {
        icon.className = 'fas fa-battery-full';
      } else if (level > 50) {
        icon.className = 'fas fa-battery-three-quarters';
      } else if (level > 25) {
        icon.className = 'fas fa-battery-half';
      } else if (level > 10) {
        icon.className = 'fas fa-battery-quarter';
      } else {
        icon.className = 'fas fa-battery-empty';
      }
      document.querySelector('#tray-battery').title = level + '%';
    } catch(e) {
      // battery API not supported, silently ignore
    }
  }

  _lock() {
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('os-container').classList.add('hidden');
  }

  _logout() {
    if (window.auth) window.auth.logout();
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('os-container').classList.add('hidden');
    location.reload();
  }

  update() {
    const container = document.getElementById('taskbar-apps');
    container.innerHTML = '';
    const wins = window.wm ? window.wm.getAllWindows() : [];

    wins.forEach((w) => {
      const el = document.createElement('div');
      el.className = 'taskbar-app' + (w.id === window.wm.activeId ? ' active' : '');
      el.innerHTML = `<i class="fas fa-${this._iconFor(w.appId)}"></i><span>${w.title}</span>`;

      el.addEventListener('click', () => {
        if (w.state === 'minimized') {
          window.wm.restore(w.id);
        } else if (w.id === window.wm.activeId) {
          window.wm.minimize(w.id);
        } else {
          window.wm.focus(w.id);
        }
      });
      container.appendChild(el);
    });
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
      calculator: 'calculator',
      calendar: 'calendar',
      clock: 'clock',
      camera: 'camera',
      maps: 'map',
      notes: 'sticky-note',
      paint: 'paint-brush',
      pdf: 'file-pdf',
      photos: 'image'
    };
    return map[appId] || 'window-maximize';
  }
}

window.taskbar = new Taskbar();
