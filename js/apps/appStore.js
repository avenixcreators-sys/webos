// App store - lets users find and install apps
// TODO: add app details page instead of inline cards
class AppStoreApp {
  constructor() {}

  open(winId, body) {
    body.innerHTML = '';
    var c = document.createElement('div');
    c.className = 'app-container';

    c.innerHTML = '' +
      '<div class="app-toolbar">' +
        '<div style="flex:1;font-weight:600;font-size:14px"><i class="fas fa-store"></i> App Store</div>' +
        '<input type="text" id="astore-search" placeholder="Search apps..." style="max-width:240px">' +
      '</div>' +
      '<div class="app-store-grid" id="astore-grid"></div>';

    body.appendChild(c);
    this._render();

    var searchBox = document.getElementById('astore-search');
    var self = this;
    searchBox.addEventListener('input', function(e) {
      self._render(e.target.value);
    });
  }

  _render(search) {
    var grid = document.getElementById('astore-grid');
    var allApps = window.appStoreManager ? window.appStoreManager.getAvailableApps() : [];
    var filtered = allApps;

    if (search) {
      var q = search.toLowerCase();
      filtered = [];
      for (var i = 0; i < allApps.length; i++) {
        var a = allApps[i];
        if (a.name.toLowerCase().indexOf(q) !== -1 || (a.desc || '').toLowerCase().indexOf(q) !== -1) {
          filtered.push(a);
        }
      }
    }

    grid.innerHTML = '';

    if (filtered.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1;padding:40px;text-align:center;color:var(--text-secondary)">No apps found</div>';
      return;
    }

    for (var i = 0; i < filtered.length; i++) {
      var app = filtered[i];
      var installed = window.appStoreManager ? window.appStoreManager.isInstalled(app.id) : false;

      var card = document.createElement('div');
      card.className = 'app-store-card';

      var btnHtml = '';
      if (app.builtIn) {
        btnHtml = '<button disabled class="installed">Built-in</button>';
      } else if (installed) {
        btnHtml = '<button class="installed" data-id="' + app.id + '">Installed</button>';
      } else {
        btnHtml = '<button data-id="' + app.id + '">Install</button>';
      }

      card.innerHTML = '' +
        '<div class="asc-icon" style="background:' + (app.color || 'var(--accent)') + '"><i class="' + (app.icon || 'fas fa-cube') + '"></i></div>' +
        '<div class="asc-name">' + app.name + '</div>' +
        '<div class="asc-desc">' + (app.desc || '') + '</div>' +
        '<div class="asc-version">v' + (app.version || '1.0.0') + (app.builtIn ? ' Built-in' : '') + '</div>' +
        btnHtml;

      // store refs for the click handler
      card._app = app;
      card._searchTerm = search;

      var btn = card.querySelector('button');
      if (btn && !app.builtIn) {
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          var id = e.target.dataset.id;
          if (!id) return;

          if (window.appStoreManager.isInstalled(id)) {
            if (confirm('Uninstall ' + app.name + '?')) {
              try {
                window.appStoreManager.uninstall(id);
                this._render(search);
                window.showToast(app.name + ' uninstalled', 'info');
              } catch(err) {
                window.showToast(err.message, 'error');
              }
            }
          } else {
            try {
              window.appStoreManager.install(id);
              this._render(search);
              window.showToast(app.name + ' installed', 'success');
            } catch(err) {
              window.showToast(err.message, 'error');
            }
          }
        }.bind(this));
      }

      grid.appendChild(card);
    }
  }
}

window.appStoreApp = new AppStoreApp();
