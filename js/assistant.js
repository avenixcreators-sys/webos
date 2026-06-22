// WebOS Assistant - your AI buddy for the desktop
// TODO: add more commands and make the AI smarter
class Assistant {
    constructor() {
        this.isOpen = false;
        this.recognition = null;
        this.isListening = false;
    }

    init() {
        // grab all the DOM elements we need
        var btn = document.getElementById('assistant-btn');
        var win = document.getElementById('assistant-window');
        var closeBtn = document.getElementById('assistant-close');
        var sendBtn = document.getElementById('assistant-send');
        var input = document.getElementById('assistant-input');
        var micBtn = document.getElementById('assistant-mic');

        // wire up all the event listeners
        btn.addEventListener('click', () => this.toggle());
        closeBtn.addEventListener('click', () => this.close());
        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        micBtn.addEventListener('click', () => this.toggleVoice());

        // check if speech recognition is available
        var hasSpeech = ('webkitSpeechRecognition' in window) || ('SpeechRecognition' in window);
        if (hasSpeech) {
            var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SR();
            this.recognition.lang = 'en-US';
            this.recognition.interimResults = false;

            this.recognition.onresult = (e) => {
                var results = e.results;
                var lastResult = results[results.length - 1];
                var transcript = lastResult[0].transcript;
                document.getElementById('assistant-input').value = transcript;
                this.sendMessage();
                this.isListening = false;
                document.getElementById('assistant-mic').classList.remove('recording');
            };

            this.recognition.onerror = () => {
                this.isListening = false;
                document.getElementById('assistant-mic').classList.remove('recording');
            };
        } else {
            // no speech support, hide the mic button
            micBtn.style.display = 'none';
        }
    }

    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }

    open() {
        this.isOpen = true;
        document.getElementById('assistant-window').classList.remove('hidden');
        document.getElementById('assistant-input').focus();
    }

    close() {
        this.isOpen = false;
        document.getElementById('assistant-window').classList.add('hidden');
    }

    sendMessage() {
        var input = document.getElementById('assistant-input');
        var text = input.value.trim();
        if (!text) return;

        // clear input and add to chat
        input.value = '';
        this._addMessage(text, 'user');
        this._addLoading();

        // process the command (with a small delay for realism)
        this._processCommand(text);
    }

    _addMessage(text, role) {
        var body = document.getElementById('assistant-body');
        var el = document.createElement('div');
        el.className = 'assistant-message ' + role;
        el.textContent = text;
        body.appendChild(el);
        body.scrollTop = body.scrollHeight;
    }

    _addLoading() {
        var body = document.getElementById('assistant-body');
        var el = document.createElement('div');
        el.className = 'assistant-message loading';
        el.id = 'assistant-loading';
        el.innerHTML = '<span></span><span></span><span></span>';
        body.appendChild(el);
        body.scrollTop = body.scrollHeight;
    }

    _removeLoading() {
        var el = document.getElementById('assistant-loading');
        if (el) el.remove();
    }

    _processCommand(text) {
        var lower = text.toLowerCase().trim();
        var response = '';

        // check for app opening commands first
        var commands = {
            'open file manager': 'fileManager',
            'open browser': 'browser',
            'open terminal': 'terminal',
            'open settings': 'settings',
            'open text editor': 'textEditor',
            'open media player': 'mediaPlayer',
            'open code editor': 'codeEditor',
            'open app store': 'appStore',
        };

        var matched = false;
        for (var key in commands) {
            if (lower.indexOf(key) !== -1) {
                var appId = commands[key];
                if (window.openApp) window.openApp(appId);
                response = 'Opening ' + key.replace('open ', '');
                matched = true;
                break;
            }
        }

        // check for other actions
        if (!matched) {
            if (lower.indexOf('change wallpaper') !== -1 || lower.indexOf('wallpaper') !== -1) {
                if (window.openApp) window.openApp('settings');
                response = 'Opening Settings - you can change wallpaper there';
                matched = true;
            } else if (lower.indexOf('create folder') !== -1) {
                if (window.openApp) window.openApp('fileManager');
                response = 'Opening File Manager - you can create folders there';
                matched = true;
            }
        }

        // fallback to conversation responses
        if (!response) {
            if (lower.indexOf('hello') !== -1 || lower.indexOf('hi') !== -1 || lower.indexOf('hey') !== -1) {
                response = 'Hello! I am your WebOS assistant. Try saying "open browser", "change wallpaper", or "create folder".';
            } else if (lower.indexOf('time') !== -1) {
                response = 'Current time: ' + new Date().toLocaleTimeString();
            } else if (lower.indexOf('date') !== -1) {
                response = 'Today is ' + new Date().toLocaleDateString();
            } else if (lower.indexOf('help') !== -1) {
                response = 'I can help you navigate WebOS. Try: "open file manager", "change wallpaper", "open settings", "create folder". I can also answer general questions.';
            } else if (lower.indexOf('who are you') !== -1 || lower.indexOf('what are you') !== -1) {
                response = 'I am the WebOS AI Assistant. I help you control your browser desktop environment.';
            } else {
                response = this._getAIResponse(text);
            }
        }

        // show response after a short delay
        var self = this;
        setTimeout(function() {
            self._removeLoading();
            self._addMessage(response, 'bot');
        }, 500);
    }

    toggleVoice() {
        if (!this.recognition) return;
        if (this.isListening) {
            this.recognition.stop();
            this.isListening = false;
            document.getElementById('assistant-mic').classList.remove('recording');
        } else {
            this.isListening = true;
            document.getElementById('assistant-mic').classList.add('recording');
            this.recognition.start();
        }
    }

    _getAIResponse(text) {
        var lower = text.toLowerCase();
        if (lower.indexOf('how are you') !== -1) {
            return 'I am functioning optimally. How can I assist you?';
        }
        if (lower.indexOf('thank') !== -1) {
            return 'You are welcome!';
        }
        if (lower.indexOf('bye') !== -1 || lower.indexOf('goodbye') !== -1) {
            return 'Goodbye! I am always here if you need me.';
        }
        if (lower.indexOf('weather') !== -1) {
            return 'Weather checking is not yet implemented. You can install a Weather app from the App Store.';
        }
        if (lower.indexOf('calculate') !== -1 || lower.indexOf('math') !== -1) {
            var match = text.match(/[\d+\-*/.()]+/);
            if (match) {
                try {
                    return 'Result: ' + eval(match[0]);
                } catch(e) {
                    return 'Could not calculate that expression.';
                }
            }
            return 'Please provide a mathematical expression.';
        }
        return 'I understand you said: "' + text + '". For specific actions, try "open [app name]" or "help" to see what I can do.';
    }
}

window.assistant = new Assistant();
