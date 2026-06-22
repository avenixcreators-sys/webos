class MediaPlayerApp {
    constructor() {
        this.playlist = [];
        this.currentIdx = -1;
        this.audio = new Audio();
        this.isPlaying = false;
    }

    open(winId, body) {
        body.innerHTML = '';
        var c = document.createElement('div');
        c.className = 'app-container media-player';
        c.innerHTML = [
            '<div style="padding:16px;flex-shrink:0">',
                '<div class="media-cover" id="mp-cover"><i class="fas fa-music"></i></div>',
                '<div class="media-info"><div class="mi-title" id="mp-title">No track selected</div><div class="mi-artist" id="mp-artist">Select a file to play</div></div>',
                '<div class="media-controls">',
                    '<button id="mp-prev" title="Previous"><i class="fas fa-step-backward"></i></button>',
                    '<button id="mp-play" class="play-btn" title="Play"><i class="fas fa-play"></i></button>',
                    '<button id="mp-next" title="Next"><i class="fas fa-step-forward"></i></button>',
                '</div>',
                '<div class="media-progress">',
                    '<span id="mp-current">0:00</span>',
                    '<input type="range" id="mp-progress" min="0" max="100" value="0">',
                    '<span id="mp-duration">0:00</span>',
                '</div>',
                '<div class="media-volume">',
                    '<i class="fas fa-volume-up"></i>',
                    '<input type="range" id="mp-volume" min="0" max="100" value="80">',
                '</div>',
            '</div>',
            '<div class="media-playlist" id="mp-playlist">',
                '<div style="padding:20px;text-align:center;color:var(--text-secondary)">Upload audio/video files to build a playlist</div>',
            '</div>',
            '<input type="file" id="mp-upload" style="display:none" accept="audio/*,video/*" multiple>'
        ].join('');
        body.appendChild(c);
        this._bindEvents();
    }

    _bindEvents() {
        var $ = function(id) { return document.getElementById(id); };

        $('mp-play').addEventListener('click', () => this._togglePlay());
        $('mp-prev').addEventListener('click', () => this._prev());
        $('mp-next').addEventListener('click', () => this._next());

        $('mp-progress').addEventListener('input', (e) => {
            if (this.audio.src) {
                var t = (e.target.value / 100) * this.audio.duration;
                this.audio.currentTime = t;
            }
        });

        $('mp-volume').addEventListener('input', (e) => {
            this.audio.volume = e.target.value / 100;
        });

        this.audio.addEventListener('timeupdate', () => this._updateProgress());
        this.audio.addEventListener('ended', () => this._next());
        this.audio.addEventListener('loadedmetadata', () => this._updateInfo());

        // add the upload button to the media player toolbar area
        var container = document.querySelector('.media-player');
        var uploadBtn = document.createElement('button');
        uploadBtn.style.cssText = 'position:absolute;top:16px;right:16px;padding:6px 12px;border-radius:6px;background:rgba(255,255,255,0.06);font-size:12px';
        uploadBtn.innerHTML = '<i class="fas fa-plus"></i> Add Files';
        uploadBtn.addEventListener('click', function() {
            $('mp-upload').click();
        });
        container.style.position = 'relative';
        container.appendChild(uploadBtn);

        $('mp-upload').addEventListener('change', (e) => this._addFiles(e.target.files));
    }

    async _addFiles(files) {
        for (var i = 0; i < files.length; i++) {
            var file = files[i];
            var url = URL.createObjectURL(file);
            this.playlist.push({
                name: file.name,
                url: url,
                type: file.type,
                size: file.size
            });
        }
        this._renderPlaylist();
        if (this.currentIdx < 0 && this.playlist.length) {
            this.currentIdx = 0;
            this._load(0);
        }
        window.showToast('Added ' + files.length + ' file(s)', 'success');
    }

    _renderPlaylist() {
        var pl = document.getElementById('mp-playlist');
        if (!pl) return;

        if (!this.playlist.length) {
            pl.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-secondary)">Upload audio/video files to build a playlist</div>';
            return;
        }

        pl.innerHTML = '';
        for (var i = 0; i < this.playlist.length; i++) {
            var item = this.playlist[i];
            var el = document.createElement('div');
            el.className = 'playlist-item' + (i === this.currentIdx ? ' active' : '');
            var icon = item.type.startsWith('video/') ? 'fas fa-video' : 'fas fa-music';
            el.innerHTML = '<div class="pi-icon"><i class="' + icon + '"></i></div><div class="pi-info"><div class="pi-name">' + item.name + '</div><div class="pi-meta">' + (item.size / 1024 / 1024).toFixed(2) + ' MB</div></div>';

            (function(idx, self) {
                el.addEventListener('click', function() {
                    self.currentIdx = idx;
                    self._load(idx);
                });
            })(i, this);

            pl.appendChild(el);
        }
    }

    _load(idx) {
        if (idx < 0 || idx >= this.playlist.length) return;
        var item = this.playlist[idx];
        this.audio.src = item.url;
        this.audio.load();
        this.isPlaying = true;
        this.audio.play();

        var playIcon = document.querySelector('#mp-play i');
        if (playIcon) playIcon.className = 'fas fa-pause';

        document.getElementById('mp-cover').innerHTML = item.type.startsWith('video/') ? '<i class="fas fa-video"></i>' : '<i class="fas fa-music"></i>';
        document.getElementById('mp-title').textContent = item.name;
        document.getElementById('mp-artist').textContent = item.type.startsWith('video/') ? 'Video' : 'Audio';
        this._renderPlaylist();
    }

    _togglePlay() {
        if (!this.audio.src) {
            if (this.playlist.length) {
                this.currentIdx = 0;
                this._load(0);
            }
            return;
        }
        if (this.isPlaying) {
            this.audio.pause();
            this.isPlaying = false;
            document.querySelector('#mp-play i').className = 'fas fa-play';
        } else {
            this.audio.play();
            this.isPlaying = true;
            document.querySelector('#mp-play i').className = 'fas fa-pause';
        }
    }

    _prev() {
        if (this.playlist.length) {
            this.currentIdx = (this.currentIdx - 1 + this.playlist.length) % this.playlist.length;
            this._load(this.currentIdx);
        }
    }

    _next() {
        if (this.playlist.length) {
            this.currentIdx = (this.currentIdx + 1) % this.playlist.length;
            this._load(this.currentIdx);
        }
    }

    _updateProgress() {
        var prog = document.getElementById('mp-progress');
        var cur = document.getElementById('mp-current');
        var dur = document.getElementById('mp-duration');
        if (prog && this.audio.duration) {
            prog.value = (this.audio.currentTime / this.audio.duration) * 100;
        }
        if (cur) cur.textContent = this._fmt(this.audio.currentTime);
        if (dur) dur.textContent = this._fmt(this.audio.duration);
    }

    _updateInfo() {
        var dur = document.getElementById('mp-duration');
        if (dur) dur.textContent = this._fmt(this.audio.duration);
    }

    _fmt(s) {
        if (!s || !isFinite(s)) return '0:00';
        var m = Math.floor(s / 60);
        var sec = Math.floor(s % 60);
        return m + ':' + String(sec).padStart(2, '0');
    }
}

window.mediaPlayerApp = new MediaPlayerApp();
