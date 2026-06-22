class Desktop {
    constructor() {
        this.container = document.querySelector('#desktop-icons');
        this.wallpaper = document.querySelector('#desktop-wallpaper');
        this.selection = document.querySelector('#desktop-selection');
        this.icons = [];
        this.selectedIcons = [];
    }

    init() {
        this._setupContextMenu();
        this._setupDesktopEvents();
        this._setupDragDrop();
        this.renderIcons();

        var self = this;
        window.osSettings.onChange(function(key, val) {
            if (key == 'wallpaper' || key == 'wallpaperBlur') {
                self.updateWallpaper();
            }
        });
    }

    getDefaultIcons() {
        return [
            { id: 'file-manager', label: 'File Manager', icon: 'fas fa-folder', color: '#ffaa00', appId: 'fileManager', action: 'openApp' },
            { id: 'browser', label: 'Browser', icon: 'fas fa-globe', color: '#4fc3f7', appId: 'browser', action: 'openApp' },
            { id: 'text-editor', label: 'Text Editor', icon: 'fas fa-file-alt', color: '#6c5ce7', appId: 'textEditor', action: 'openApp' },
            { id: 'terminal', label: 'Terminal', icon: 'fas fa-terminal', color: '#00d68f', appId: 'terminal', action: 'openApp' },
            { id: 'settings', label: 'Settings', icon: 'fas fa-cog', color: '#ff6b6b', appId: 'settings', action: 'openApp' },
            { id: 'media-player', label: 'Media Player', icon: 'fas fa-music', color: '#ffa726', appId: 'mediaPlayer', action: 'openApp' },
            { id: 'code-editor', label: 'Code Editor', icon: 'fas fa-code', color: '#7c4dff', appId: 'codeEditor', action: 'openApp' },
            { id: 'app-store', label: 'App Store', icon: 'fas fa-store', color: '#26c6da', appId: 'appStore', action: 'openApp' }
        ];
    }

    renderIcons(icons) {
        if (!icons) {
            icons = this.getDefaultIcons();
            this.icons = icons;
        }
        this.container.innerHTML = '';
        for (var i = 0; i < icons.length; i++) {
            var ic = icons[i];
            var el = document.createElement('div');
            el.className = 'desktop-icon';
            el.dataset.id = ic.id;
            el.dataset.appId = ic.appId;
            el.dataset.action = ic.action || 'openApp';
            el.innerHTML = '<div class="icon-wrap" style="background:' + ic.color + '"><i class="' + ic.icon + '"></i></div><div class="label">' + ic.label + '</div>';

            // using closure for ic
            el.addEventListener('dblclick', function(item) {
                return function() { this._activateIcon(item); }.bind(this);
            }.call(this, ic));

            el.addEventListener('click', function(item, e) {
                if (e.ctrlKey) {
                    this._toggleSelect(el, item);
                } else {
                    this._clearSelection();
                    this._selectSingle(el, item);
                }
            }.bind(this, ic));

            this.container.appendChild(el);
        }
    }

    _activateIcon(ic) {
        if (ic.action == 'openApp' && window.openApp) {
            window.openApp(ic.appId);
        }
    }

    _setupContextMenu() {
        document.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            var ctx = document.getElementById('context-menu');
            var items = [
                { label: 'View', icon: 'fas fa-eye', children: [
                    { label: 'Large Icons', icon: 'fas fa-th-large' },
                    { label: 'Small Icons', icon: 'fas fa-th' }
                ]},
                { label: 'Sort by', icon: 'fas fa-sort', children: [
                    { label: 'Name', icon: 'fas fa-font' },
                    { label: 'Type', icon: 'fas fa-tag' },
                    { label: 'Date', icon: 'fas fa-calendar' }
                ]},
                { separator: true },
                { label: 'Change Wallpaper', icon: 'fas fa-image', action: function() { if (window.openApp) window.openApp('settings'); } },
                { label: 'Refresh', icon: 'fas fa-sync-alt', action: function() {} },
                { separator: true },
                { label: 'New Folder', icon: 'fas fa-folder-plus', action: function() { this._showToast('Not supported yet', 'info'); }.bind(this) },
                { label: 'New File', icon: 'fas fa-file', action: function() { this._showToast('Not supported yet', 'info'); }.bind(this) },
                { separator: true },
                { label: 'Display Settings', icon: 'fas fa-tv', action: function() { if (window.openApp) window.openApp('settings'); } },
                { label: 'Open Terminal', icon: 'fas fa-terminal', action: function() { if (window.openApp) window.openApp('terminal'); } }
            ];
            Desktop._renderContextMenu(ctx, items, e.clientX, e.clientY);
        }.bind(this));

        document.addEventListener('click', function() {
            var ctx = document.getElementById('context-menu');
            if (ctx) ctx.classList.add('hidden');
        });
    }

    static _renderContextMenu(ctx, items, x, y) {
        ctx.innerHTML = '';
        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            if (item.separator) {
                var sep = document.createElement('div');
                sep.className = 'context-separator';
                ctx.appendChild(sep);
            } else if (item.children) {
                var el = document.createElement('div');
                el.className = 'context-item';
                el.innerHTML = '<i class="' + item.icon + '"></i><span>' + item.label + '</span><i class="fas fa-chevron-right" style="margin-left:auto;font-size:10px"></i>';
                ctx.appendChild(el);
            } else {
                var el = document.createElement('div');
                el.className = 'context-item';
                el.innerHTML = '<i class="' + item.icon + '"></i><span>' + item.label + '</span>';
                if (item.action) {
                    el.addEventListener('click', function(action, e) {
                        e.stopPropagation();
                        action();
                        ctx.classList.add('hidden');
                    }.bind(null, item.action));
                }
                ctx.appendChild(el);
            }
        }
        var maxX = window.innerWidth - ctx.offsetWidth - 10;
        var maxY = window.innerHeight - ctx.offsetHeight - 10;
        ctx.style.left = Math.min(x, maxX) + 'px';
        ctx.style.top = Math.min(y, maxY) + 'px';
        ctx.classList.remove('hidden');
    }

    _setupDesktopEvents() {
        var selStart = null;
        var selEl = this.selection;
        this.container.addEventListener('mousedown', function(e) {
            if (e.target === this.container || e.target.closest('#desktop-icons')) {
                selStart = { x: e.clientX, y: e.clientY };
                selEl.style.left = e.clientX + 'px';
                selEl.style.top = e.clientY + 'px';
                selEl.style.width = '0';
                selEl.style.height = '0';
                selEl.classList.remove('hidden');
                this._clearSelection();
            }
        }.bind(this));

        document.addEventListener('mousemove', function(e) {
            if (!selStart) return;
            var x = Math.min(selStart.x, e.clientX);
            var y = Math.min(selStart.y, e.clientY);
            var w = Math.abs(e.clientX - selStart.x);
            var h = Math.abs(e.clientY - selStart.y);
            selEl.style.left = x + 'px';
            selEl.style.top = y + 'px';
            selEl.style.width = w + 'px';
            selEl.style.height = h + 'px';
        });

        document.addEventListener('mouseup', function() {
            if (selStart) {
                selStart = null;
                selEl.classList.add('hidden');
            }
        });
    }

    _setupDragDrop() {
        var dragEl = null;
        var offsetX, offsetY;
        var clone = null;

        this.container.addEventListener('mousedown', function(e) {
            var icon = e.target.closest('.desktop-icon');
            if (!icon || e.button !== 0) return;

            var onMove = function(ev) {
                if (!dragEl) {
                    dragEl = icon;
                    var rect = icon.getBoundingClientRect();
                    offsetX = ev.clientX - rect.left;
                    offsetY = ev.clientY - rect.top;
                    clone = icon.cloneNode(true);
                    clone.style.position = 'fixed';
                    clone.style.pointerEvents = 'none';
                    clone.style.zIndex = '9999';
                    clone.style.opacity = '0.7';
                    clone.style.left = (ev.clientX - offsetX) + 'px';
                    clone.style.top = (ev.clientY - offsetY) + 'px';
                    clone.style.width = icon.offsetWidth + 'px';
                    document.body.appendChild(clone);
                }
                if (clone) {
                    clone.style.left = (ev.clientX - offsetX) + 'px';
                    clone.style.top = (ev.clientY - offsetY) + 'px';
                }
            };
            var onUp = function() {
                if (clone) {
                    clone.remove();
                    clone = null;
                }
                dragEl = null;
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
            };
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        });
    }

    _toggleSelect(el, ic) {
        el.classList.toggle('selected');
    }

    _selectSingle(el, ic) {
        el.classList.add('selected');
        this.selectedIcons = [ic];
    }

    _clearSelection() {
        var selected = this.container.querySelectorAll('.desktop-icon.selected');
        for (var i = 0; i < selected.length; i++) {
            selected[i].classList.remove('selected');
        }
        this.selectedIcons = [];
    }

    updateWallpaper() {
        window.osSettings.applyWallpaper();
    }

    _showToast(msg, type) {
        if (window.showToast) window.showToast(msg, type);
    }
}

window.desktop = new Desktop();
