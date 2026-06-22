class TerminalApp {
    constructor() {
        this.cwd = '/home/user';
        this.history = [];
        this.historyIdx = -1;
        this.currentInput = '';
    }

    open(winId, body) {
        body.innerHTML = '';
        var container = document.createElement('div');
        container.className = 'app-container';
        container.innerHTML = '<div class="terminal-body" id="term-body"><div class="terminal-line info">WebOS Terminal v1.0. Type \'help\' for commands.</div></div>';
        body.appendChild(container);
        this._focus();
        this._printPrompt();
    }

    _focus() {
        var self = this;
        setTimeout(function() {
            var inp = self._getInput();
            if (inp) inp.focus();
        }, 100);
    }

    _getInput() {
        return document.querySelector('.terminal-input');
    }

    _printPrompt() {
        var body = document.getElementById('term-body');
        if (!body) return;

        var line = document.createElement('div');
        line.className = 'terminal-input-line';
        line.innerHTML = '<span class="terminal-prompt">' + this.cwd + '$ </span><input class="terminal-input" spellcheck="false" autofocus>';

        body.appendChild(line);

        var inp = line.querySelector('.terminal-input');
        inp.focus();

        var self = this;
        inp.addEventListener('keydown', function(e) {
            self._handleKey(e, inp);
        });

        body.scrollTop = body.scrollHeight;
    }

    _handleKey(e, inp) {
        if (e.key === 'Enter') {
            var cmd = inp.value.trim();
            inp.disabled = true;
            this._execute(cmd);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (this.history.length === 0) return;
            if (this.historyIdx === -1) {
                this.historyIdx = this.history.length - 1;
            } else {
                this.historyIdx = Math.max(0, this.historyIdx - 1);
            }
            inp.value = this.history[this.historyIdx];
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (this.historyIdx === -1) return;
            this.historyIdx++;
            if (this.historyIdx >= this.history.length) {
                this.historyIdx = -1;
                inp.value = '';
            } else {
                inp.value = this.history[this.historyIdx];
            }
        } else if (e.key === 'Tab') {
            e.preventDefault();
        }
    }

    _execute(cmd) {
        var body = document.getElementById('term-body');
        if (!cmd) {
            this._printPrompt();
            return;
        }

        this.history.push(cmd);
        this.historyIdx = -1;

        var parts = cmd.split(/\s+/);
        var command = parts[0].toLowerCase();
        var args = parts.slice(1);
        var output = '';

        switch (command) {
            case 'help':
                output = 'Available commands:\n' +
                    '  help       - Show this help\n' +
                    '  ls         - List directory contents\n' +
                    '  cd [dir]   - Change directory\n' +
                    '  pwd        - Print working directory\n' +
                    '  mkdir [d]  - Create directory\n' +
                    '  rm [f]     - Remove file/directory\n' +
                    '  touch [f]  - Create empty file\n' +
                    '  cat [f]    - Display file contents\n' +
                    '  echo [t]   - Print text\n' +
                    '  clear      - Clear terminal\n' +
                    '  about      - About WebOS\n' +
                    '  time       - Show current time\n' +
                    '  date       - Show current date\n' +
                    '  theme [t]  - Change theme (dark/light/ocean/forest/sunset/midnight/cyber)\n' +
                    '  uptime     - Show system uptime\n' +
                    '  whoami     - Show current user\n' +
                    '  neofetch   - System info\n' +
                    '  exit       - Close terminal';
                break;

            case 'ls':
                output = '.  ..  Documents  Downloads  Pictures  Videos  Music  Desktop';
                break;

            case 'pwd':
                output = this.cwd;
                break;

            case 'cd':
                if (!args.length || args[0] === '~' || args[0] === '/home/user') {
                    this.cwd = '/home/user';
                } else if (args[0] === '..') {
                    var p = this.cwd.split('/');
                    p.pop();
                    this.cwd = p.join('/') || '/';
                } else if (args[0] === '/') {
                    this.cwd = '/';
                } else {
                    this.cwd += '/' + args[0];
                }
                output = '';
                break;

            case 'mkdir':
                if (args.length) {
                    output = 'Directory \'' + args[0] + '\' created';
                } else {
                    output = 'Usage: mkdir <name>';
                }
                break;

            case 'rm':
                if (args.length) {
                    output = 'Removed \'' + args[0] + '\'';
                } else {
                    output = 'Usage: rm <file>';
                }
                break;

            case 'touch':
                if (args.length) {
                    output = 'Created \'' + args[0] + '\'';
                } else {
                    output = 'Usage: touch <file>';
                }
                break;

            case 'cat':
                if (args.length) {
                    output = 'cat: ' + args[0] + ': No such file';
                } else {
                    output = 'Usage: cat <file>';
                }
                break;

            case 'echo':
                output = args.join(' ');
                break;

            case 'clear':
                body.innerHTML = '';
                this._printPrompt();
                return;

            case 'about':
                output = 'WebOS v1.0.0 - A full desktop environment in your browser. Built with HTML, CSS, and JavaScript.';
                break;

            case 'time':
                output = 'Current time: ' + new Date().toLocaleTimeString();
                break;

            case 'date':
                output = 'Today: ' + new Date().toLocaleDateString();
                break;

            case 'theme':
                if (args.length && window.osSettings) {
                    window.osSettings.set('theme', args[0]);
                    output = 'Theme changed to \'' + args[0] + '\'';
                } else {
                    output = 'Usage: theme <dark|light|ocean|forest|sunset|midnight|cyber>';
                }
                break;

            case 'uptime':
                var u = Math.floor((Date.now() - performance.now()) / 1000);
                var h = Math.floor(u / 3600);
                var m = Math.floor((u % 3600) / 60);
                var s = u % 60;
                output = 'Uptime: ' + h + 'h ' + m + 'm ' + s + 's';
                break;

            case 'whoami':
                var user = window.auth ? window.auth.getCurrentUser() : null;
                output = user ? user.username : 'guest';
                break;

            case 'neofetch':
                output = 'OS: WebOS 1.0.0\nHost: Browser\nKernel: JavaScript\nShell: WebOS Terminal\nResolution: ' + window.innerWidth + 'x' + window.innerHeight + '\nTheme: ' + (window.osSettings ? window.osSettings.get('theme') : 'dark');
                break;

            case 'exit':
                if (window.wm) {
                    var wins = window.wm.getWindowsByApp('terminal');
                    for (var i = 0; i < wins.length; i++) {
                        window.wm.destroy(wins[i].id);
                    }
                }
                return;

            default:
                output = 'Command not found: ' + command + '. Type \'help\' for available commands.';
        }

        this._printOutput(output);
        this._printPrompt();
    }

    _printOutput(text) {
        var body = document.getElementById('term-body');
        if (!body || !text) return;

        var lines = text.split('\n');
        for (var i = 0; i < lines.length; i++) {
            var el = document.createElement('div');
            el.className = 'terminal-line';
            el.textContent = lines[i];
            body.appendChild(el);
        }
        body.scrollTop = body.scrollHeight;
    }
}

window.terminalApp = new TerminalApp();
