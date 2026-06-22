function showToast(msg, type) {
    // TODO: make this less hacky later
    type = type || 'info';
    var container = document.getElementById('toast-container');
    var el = document.createElement('div');
    el.className = 'toast ' + type;
    var icons = { success:'fas fa-check-circle', error:'fas fa-exclamation-circle', warning:'fas fa-exclamation-triangle', info:'fas fa-info-circle' };
    el.innerHTML = '<i class="' + (icons[type] || icons.info) + '"></i> ' + msg;
    container.appendChild(el);
    setTimeout(function() {
        el.style.opacity = '0';
        el.style.transform = 'translateX(50px)';
        el.style.transition = '0.3s ease';
        setTimeout(function() { el.remove(); }, 300);
    }, 3000);
}
window.showToast = showToast;

var appRegistry = {
    fileManager: { name: 'File Manager', icon: 'fas fa-folder', color: '#ffaa00', class: 'fileManagerApp', method: 'open', defaultWidth: 750, defaultHeight: 500 },
    browser: { name: 'Browser', icon: 'fas fa-globe', color: '#4fc3f7', class: 'browserApp', method: 'open', defaultWidth: 850, defaultHeight: 550 },
    textEditor: { name: 'Text Editor', icon: 'fas fa-file-alt', color: '#6c5ce7', class: 'textEditorApp', method: 'open', defaultWidth: 700, defaultHeight: 500 },
    terminal: { name: 'Terminal', icon: 'fas fa-terminal', color: '#00d68f', class: 'terminalApp', method: 'open', defaultWidth: 650, defaultHeight: 400 },
    settings: { name: 'Settings', icon: 'fas fa-cog', color: '#ff6b6b', class: 'settingsApp', method: 'open', defaultWidth: 750, defaultHeight: 550 },
    mediaPlayer: { name: 'Media Player', icon: 'fas fa-music', color: '#ffa726', class: 'mediaPlayerApp', method: 'open', defaultWidth: 600, defaultHeight: 500 },
    codeEditor: { name: 'Code Editor', icon: 'fas fa-code', color: '#7c4dff', class: 'codeEditorApp', method: 'open', defaultWidth: 900, defaultHeight: 600 },
    appStore: { name: 'App Store', icon: 'fas fa-store', color: '#26c6da', class: 'appStoreApp', method: 'open', defaultWidth: 700, defaultHeight: 550 }
};

function openApp(appId) {
    var reg = appRegistry[appId];
    if (!reg) {
        showToast('App not found: ' + appId, 'error');
        return null;
    }
    // check minimized first
    var existing = null;
    if (window.wm) {
        existing = window.wm.getWindowsByApp(appId).find(function(w) { return w.state === 'minimized'; });
    }
    if (existing) {
        window.wm.restore(existing.id);
        return existing.id;
    }
    var existingOpen = null;
    if (window.wm) {
        existingOpen = window.wm.getWindowsByApp(appId).find(function(w) { return w.state !== 'minimized'; });
    }
    if (existingOpen) {
        window.wm.focus(existingOpen.id);
        return existingOpen.id;
    }
    var winId = window.wm.create(appId, reg.name, { width: reg.defaultWidth, height: reg.defaultHeight });
    var body = window.wm.getBody(winId);
    if (body && window[reg.class] && window[reg.class][reg.method]) {
        window[reg.class][reg.method](winId, body);
    }
    return winId;
}
window.openApp = openApp;

async function initLogin() {
    await window.auth.init();
    var loginScreen = document.getElementById('login-screen');
    var osContainer = document.getElementById('os-container');
    var session = window.auth.restoreSession();
    if (session) {
        await bootSystem();
        loginScreen.classList.add('hidden');
        osContainer.classList.remove('hidden');
        return;
    }
    renderLogin();
}

function renderLogin() {
    var userSelect = document.getElementById('user-select');
    var loginForm = document.getElementById('login-form');
    var noUsers = document.getElementById('login-no-users');
    var registerForm = document.getElementById('register-form');
    document.getElementById('login-error').classList.add('hidden');
    document.getElementById('register-error').classList.add('hidden');
    if (!window.auth.hasUsers()) {
        noUsers.classList.remove('hidden');
        userSelect.classList.add('hidden');
        loginForm.classList.add('hidden');
        registerForm.classList.add('hidden');
    } else {
        noUsers.classList.add('hidden');
        var users = window.auth.getUsers();
        userSelect.classList.remove('hidden');
        loginForm.classList.add('hidden');
        registerForm.classList.add('hidden');
        userSelect.innerHTML = '';
        users.forEach(function(u) {
            var btn = document.createElement('button');
            btn.className = 'user-select-btn';
            btn.innerHTML = '<div class="avatar"><i class="' + u.avatar + '"></i></div><div class="info"><div class="name">' + u.username + '</div><div class="type">Local Account</div></div>';
            btn.addEventListener('click', function() { showLoginForm(u); });
            userSelect.appendChild(btn);
        });
        var guestBtn = document.createElement('button');
        guestBtn.className = 'user-select-btn';
        guestBtn.innerHTML = '<div class="avatar" style="background:#666"><i class="fas fa-user-astronaut"></i></div><div class="info"><div class="name">Guest</div><div class="type">No password required</div></div>';
        guestBtn.addEventListener('click', async function() {
            window.auth.guestLogin();
            await bootSystem();
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('os-container').classList.remove('hidden');
        });
        userSelect.appendChild(guestBtn);
    }
    document.getElementById('create-account-btn').addEventListener('click', function() {
        noUsers.classList.add('hidden');
        registerForm.classList.remove('hidden');
    });
    document.getElementById('guest-login-btn').addEventListener('click', async function() {
        window.auth.guestLogin();
        await bootSystem();
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('os-container').classList.remove('hidden');
    });
    document.getElementById('register-btn').addEventListener('click', function() {
        var u = document.getElementById('reg-username').value.trim();
        var p = document.getElementById('reg-password').value;
        var c = document.getElementById('reg-confirm').value;
        var err = document.getElementById('register-error');
        err.classList.add('hidden');
        if (p != c) {
            err.textContent = 'Passwords do not match';
            err.classList.remove('hidden');
            return;
        }
        try {
            var user = window.auth.createUser(u, p);
            showLoginForm(user);
        } catch(e) {
            err.textContent = e.message;
            err.classList.remove('hidden');
        }
    });
    document.getElementById('register-back-btn').addEventListener('click', function() { renderLogin(); });
    document.getElementById('login-back-btn').addEventListener('click', function() { renderLogin(); });
}

function showLoginForm(user) {
    document.getElementById('user-select').classList.add('hidden');
    document.getElementById('login-no-users').classList.add('hidden');
    var form = document.getElementById('login-form');
    form.classList.remove('hidden');
    document.getElementById('login-username').textContent = user.username;
    document.getElementById('login-avatar').innerHTML = '<i class="' + user.avatar + '"></i>';
    document.getElementById('login-password').value = '';
    document.getElementById('login-error').classList.add('hidden');
    document.getElementById('login-password').focus();
    document.getElementById('password-toggle').addEventListener('click', function() {
        var pwd = document.getElementById('login-password');
        pwd.type = pwd.type == 'password' ? 'text' : 'password';
        document.querySelector('#password-toggle').className = pwd.type == 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
    });
    document.getElementById('login-btn').onclick = function() {
        try {
            window.auth.login(user.username, document.getElementById('login-password').value);
            bootSystem().then(function() {
                document.getElementById('login-screen').classList.add('hidden');
                document.getElementById('os-container').classList.remove('hidden');
            });
        } catch(e) {
            var err = document.getElementById('login-error');
            err.textContent = e.message;
            err.classList.remove('hidden');
        }
    };
    document.getElementById('login-password').addEventListener('keydown', function(e) {
        if (e.key == 'Enter') document.getElementById('login-btn').click();
    });
}

async function bootSystem() {
    try {
        await window.fs.ready;
        await window.osSettings.init();
        window.desktop.init();
        window.taskbar.init();
        window.wm.init();
        window.keyboardManager.init();
        window.notificationManager.init();
        window.appStoreManager.init();
        window.assistant.init();
        var user = window.auth.getCurrentUser();
        if (user) {
            var nameEl = document.getElementById('start-user-name');
            if (nameEl) nameEl.textContent = user.username;
            if (user.avatar) {
                var icon = document.querySelector('.start-user-avatar i');
                if (icon) icon.className = user.avatar;
            }
        }
        showToast('Welcome to WebOS, ' + (user ? user.username : 'User') + '!', 'success');
        setTimeout(function() {
            window.notificationManager.show('Welcome', 'Click around to explore. Right-click desktop for options.');
        }, 1000);
    } catch(e) {
        console.error('Boot error:', e);
        showToast('Boot error: ' + e.message, 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    initLogin();
});
