class CodeEditorApp {
    constructor() {
        this.files = [];
        this.currentFile = null;
    }

    open(winId, body) {
        body.innerHTML = '';
        var c = document.createElement('div');
        c.className = 'app-container code-editor';
        c.innerHTML = [
            '<div class="code-editor-sidebar" id="ce-sidebar">',
                '<div style="padding:8px;border-bottom:1px solid var(--border);font-size:12px;font-weight:600">EXPLORER</div>',
                '<div id="ce-files"></div>',
                '<div style="padding:8px">',
                    '<button id="ce-new-file" style="width:100%;padding:6px;border-radius:6px;background:rgba(255,255,255,0.06);font-size:12px"><i class="fas fa-plus"></i> New File</button>',
                '</div>',
            '</div>',
            '<div class="code-editor-main">',
                '<div class="code-editor-tabs" id="ce-tabs"></div>',
                '<textarea class="code-editor-textarea" id="ce-textarea" placeholder="Open or create a file to start coding..." spellcheck="false"></textarea>',
                '<div class="code-editor-output" id="ce-output">',
                    '<div style="color:var(--text-secondary)">Console output will appear here</div>',
                '</div>',
                '<div class="app-toolbar" style="border-top:1px solid var(--border);border-bottom:none">',
                    '<button id="ce-run" title="Run"><i class="fas fa-play"></i> Run</button>',
                    '<button id="ce-format" title="Format"><i class="fas fa-indent"></i> Format</button>',
                    '<button id="ce-save" title="Save"><i class="fas fa-save"></i> Save</button>',
                    '<select id="ce-lang" style="background:rgba(255,255,255,0.06);border:1px solid var(--border);border-radius:6px;padding:4px 8px;color:var(--text-primary);font-size:12px">',
                        '<option value="javascript">JavaScript</option><option value="html">HTML</option><option value="css">CSS</option><option value="python">Python</option>',
                        '<option value="json">JSON</option><option value="markdown">Markdown</option>',
                    '</select>',
                '</div>',
            '</div>'
        ].join('');
        body.appendChild(c);
        this._bindEvents();
        this._renderFiles();
    }

    _bindEvents() {
        document.getElementById('ce-new-file').addEventListener('click', () => this._newFile());
        document.getElementById('ce-run').addEventListener('click', () => this._runCode());
        document.getElementById('ce-format').addEventListener('click', () => this._format());
        document.getElementById('ce-save').addEventListener('click', () => this._save());
        document.getElementById('ce-textarea').addEventListener('input', () => {
            if (this.currentFile) this.currentFile.dirty = true;
        });
    }

    _newFile() {
        var name = prompt('File name (e.g., script.js):');
        if (!name) return;

        var ext = name.split('.').pop();
        var langMap = {
            js: 'javascript',
            html: 'html',
            css: 'css',
            py: 'python',
            json: 'json',
            md: 'markdown',
            txt: 'text'
        };

        var file = {
            name: name,
            content: '',
            lang: langMap[ext] || 'text',
            dirty: false
        };

        this.files.push(file);
        this.currentFile = file;
        this._renderFiles();
        this._renderTabs();
        document.getElementById('ce-textarea').value = '';
        document.getElementById('ce-textarea').focus();
    }

    async _save() {
        if (!this.currentFile) return;
        try {
            await window.fs.writeFile(
                this.currentFile.name,
                document.getElementById('ce-textarea').value || '',
                'text/plain'
            );
            this.currentFile.dirty = false;
            this._renderTabs();
            window.showToast('Saved ' + this.currentFile.name, 'success');
        } catch(e) {
            window.showToast('Save error: ' + e.message, 'error');
        }
    }

    _renderFiles() {
        var container = document.getElementById('ce-files');
        container.innerHTML = '';

        if (!this.files.length) {
            container.innerHTML = '<div style="padding:8px;font-size:11px;color:var(--text-secondary)">No open files</div>';
            return;
        }

        for (var i = 0; i < this.files.length; i++) {
            var f = this.files[i];
            var el = document.createElement('div');
            el.className = 'ce-file' + (f === this.currentFile ? ' active' : '');

            var iconMap = {
                javascript: 'fa-js',
                html: 'fa-html5',
                css: 'fa-css3-alt',
                python: 'fa-python'
            };
            var icon = iconMap[f.lang] || 'fa-file';
            el.innerHTML = '<i class="fab ' + icon + '" style="width:16px"></i><span>' + f.name + '</span>';

            (function(file) {
                el.addEventListener('click', function() {
                    this._openFile(file);
                }.bind(this));
            }.bind(this)(f));

            container.appendChild(el);
        }
    }

    _renderTabs() {
        var container = document.getElementById('ce-tabs');
        container.innerHTML = '';

        for (var i = 0; i < this.files.length; i++) {
            var f = this.files[i];
            var el = document.createElement('div');
            el.className = 'code-editor-tab' + (f === this.currentFile ? ' active' : '');
            el.textContent = f.name + (f.dirty ? ' *' : '');

            (function(file) {
                el.addEventListener('click', function() {
                    this._openFile(file);
                }.bind(this));
            }.bind(this)(f));

            container.appendChild(el);
        }
    }

    _openFile(f) {
        this.currentFile = f;
        document.getElementById('ce-textarea').value = f.content || '';
        document.getElementById('ce-lang').value = f.lang || 'text';
        this._renderFiles();
        this._renderTabs();
    }

    _runCode() {
        var code = document.getElementById('ce-textarea').value;
        var lang = document.getElementById('ce-lang').value;
        var output = document.getElementById('ce-output');

        if (!code) {
            output.innerHTML = '<div class="out-err">No code to run</div>';
            return;
        }

        output.innerHTML = '';

        if (lang === 'javascript') {
            try {
                var logs = [];
                var mockConsole = {
                    log: function() {
                        var args = Array.prototype.slice.call(arguments);
                        logs.push(args.map(function(a) {
                            return typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a);
                        }).join(' '));
                    },
                    error: function() {
                        var args = Array.prototype.slice.call(arguments);
                        logs.push('Error: ' + args.join(' '));
                    }
                };
                var fn = new Function('console', code);
                fn(mockConsole);
                if (logs.length) {
                    output.innerHTML = logs.map(function(l) { return '<div>' + l + '</div>'; }).join('');
                } else {
                    output.innerHTML = '<div style="color:var(--text-secondary)">No output</div>';
                }
            } catch(e) {
                output.innerHTML = '<div class="out-err">' + e.message + '</div>';
            }
        } else if (lang === 'html') {
            var w = window.open('', '_blank', 'width=600,height=400');
            if (w) {
                w.document.write(code);
                w.document.close();
            }
            output.innerHTML = '<div style="color:#00d68f">HTML preview opened in new window</div>';
        } else {
            output.innerHTML = '<div class="out-err">Runtime not available for ' + lang + '. Only JavaScript can be executed in-browser.</div>';
        }

        if (this.currentFile) {
            this.currentFile.content = code;
        }
    }

    _format() {
        var ta = document.getElementById('ce-textarea');
        var lang = document.getElementById('ce-lang').value;
        var code = ta.value;

        if (lang === 'json') {
            try {
                code = JSON.stringify(JSON.parse(code), null, 2);
            } catch(e) {
                window.showToast('Invalid JSON', 'error');
            }
        } else if (lang === 'html') {
            code = code.replace(/>\s+</g, '>\n<');
        }

        ta.value = code;
        if (this.currentFile) this.currentFile.content = code;
    }
}

window.codeEditorApp = new CodeEditorApp();
