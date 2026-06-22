class AppStoreManager {
    constructor() {
        this.installedApps = new Map();
        this.availableApps = [];
    }

    init() {
        var saved = localStorage.getItem('webos_installed_apps');
        if (saved) {
            try {
                var data = JSON.parse(saved);
                data.forEach(function(a) {
                    this.installedApps.set(a.id, a);
                }.bind(this));
            } catch(e) {
                // corrupted data, ignore
            }
        }
        this._registerDefaults();
    }

    _registerDefaults() {
        var defaults = [
            { id:'fileManager', name:'File Manager', icon:'fas fa-folder', color:'#ffaa00', desc:'Browse and manage files', version:'1.0.0', builtIn:true },
            { id:'browser', name:'Browser', icon:'fas fa-globe', color:'#4fc3f7', desc:'Browse the web', version:'1.0.0', builtIn:true },
            { id:'textEditor', name:'Text Editor', icon:'fas fa-file-alt', color:'#6c5ce7', desc:'Edit text documents', version:'1.0.0', builtIn:true },
            { id:'terminal', name:'Terminal', icon:'fas fa-terminal', color:'#00d68f', desc:'Command line interface', version:'1.0.0', builtIn:true },
            { id:'settings', name:'Settings', icon:'fas fa-cog', color:'#ff6b6b', desc:'System settings', version:'1.0.0', builtIn:true },
            { id:'mediaPlayer', name:'Media Player', icon:'fas fa-music', color:'#ffa726', desc:'Play audio and video', version:'1.0.0', builtIn:true },
            { id:'codeEditor', name:'Code Editor', icon:'fas fa-code', color:'#7c4dff', desc:'Edit and run code', version:'1.0.0', builtIn:true },
            { id:'appStore', name:'App Store', icon:'fas fa-store', color:'#26c6da', desc:'Browse and install apps', version:'1.0.0', builtIn:true }
        ];
        var self = this;
        defaults.forEach(function(a) {
            if (!self.installedApps.has(a.id)) {
                self.installedApps.set(a.id, a);
            }
        });
        this._save();
    }

    getAvailableApps() {
        var storeApps = [
            { id:'calculator', name:'Calculator', icon:'fas fa-calculator', color:'#ff7043', desc:'Simple calculator', version:'1.0.0', builtIn:false },
            { id:'calendar', name:'Calendar', icon:'fas fa-calendar', color:'#42a5f5', desc:'View calendar', version:'1.0.0', builtIn:false },
            { id:'clock', name:'Clock', icon:'fas fa-clock', color:'#ab47bc', desc:'Digital clock', version:'1.0.0', builtIn:false },
            { id:'notes', name:'Notes', icon:'fas fa-sticky-note', color:'#ffca28', desc:'Quick notes', version:'1.0.0', builtIn:false },
            { id:'paint', name:'Paint', icon:'fas fa-paint-brush', color:'#ef5350', desc:'Simple drawing app', version:'1.0.0', builtIn:false },
            { id:'maps', name:'Maps', icon:'fas fa-map', color:'#66bb6a', desc:'Explore places', version:'1.0.0', builtIn:false },
            { id:'weather', name:'Weather', icon:'fas fa-cloud-sun', color:'#4fc3f7', desc:'Weather forecast', version:'1.0.0', builtIn:false }
        ];
        return storeApps.concat(this._getInstalledStoreApps());
    }

    _getInstalledStoreApps() {
        var result = [];
        var self = this;
        this.installedApps.forEach(function(a) {
            if (!a.builtIn) result.push(a);
        });
        return result;
    }

    _save() {
        var data = [];
        var self = this;
        this.installedApps.forEach(function(a) {
            if (!a.builtIn) data.push(a);
        });
        localStorage.setItem('webos_installed_apps', JSON.stringify(data));
    }

    install(id) {
        var avail = this.getAvailableApps();
        var app = null;
        for (var i = 0; i < avail.length; i++) {
            if (avail[i].id === id) {
                app = avail[i];
                break;
            }
        }
        if (!app) throw new Error('App not found');
        if (this.installedApps.has(id)) throw new Error('Already installed');
        this.installedApps.set(id, Object.assign({}, app, { builtIn: false }));
        this._save();
        return app;
    }

    uninstall(id) {
        var app = this.installedApps.get(id);
        if (!app || app.builtIn) throw new Error('Cannot uninstall built-in app');
        this.installedApps.delete(id);
        this._save();
    }

    isInstalled(id) {
        return this.installedApps.has(id);
    }

    getInstalledApps() {
        var result = [];
        this.installedApps.forEach(function(a) {
            result.push(a);
        });
        return result;
    }
}

window.appStoreManager = new AppStoreManager();
