class FileSystem {
  constructor() {
    this.db = null;
    this.ready = this.init();
  }

  async init() {
    var self = this;
    return new Promise(function(resolve, reject) {
      var req = indexedDB.open('WebOSFS', 1);
      req.onupgradeneeded = function(e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains('files')) {
          var store = db.createObjectStore('files', { keyPath: 'id' });
          store.createIndex('parent', 'parent', { unique: false });
          store.createIndex('name', 'name', { unique: false });
        }
      };
      req.onsuccess = function(e) {
        self.db = e.target.result;
        // console.log('fs ready');
        resolve();
      };
      req.onerror = function(e) {
        console.error('indexedDB failed', e);
        reject(e.target.error);
      };
    });
  }

  async _ensure() {
    if (!this.db) await this.ready;
  }

  _genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  // TODO: handle path traversal attacks (e.g. "../../etc")
  async mkdir(path) {
    await this._ensure();
    var parts = path.split('/').filter(Boolean);
    var parent = 'root';
    for (var i = 0; i < parts.length; i++) {
      var name = parts[i];
      var existing = await this._findChild(parent, name);
      if (!existing) {
        var entry = {
          id: this._genId(),
          name: name,
          type: 'folder',
          parent: parent,
          mime: '',
          size: 0,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
          content: null
        };
        await this._put(entry);
        parent = entry.id;
      } else {
        parent = existing.id;
      }
    }
    return parent;
  }

  async _findChild(parent, name) {
    await this._ensure();
    var self = this;
    return new Promise(function(resolve, reject) {
      var tx = self.db.transaction('files', 'readonly');
      var store = tx.objectStore('files');
      var idx = store.index('parent');
      var range = IDBKeyRange.only(parent);
      var req = idx.openCursor(range);
      req.onsuccess = function(e) {
        var cursor = e.target.result;
        if (cursor) {
          if (cursor.value.name === name) {
            resolve(cursor.value);
            return;
          }
          cursor.continue();
        } else {
          resolve(null);
        }
      };
      req.onerror = function() { resolve(null); };
    });
  }

  async _put(entry) {
    await this._ensure();
    var self = this;
    return new Promise(function(resolve, reject) {
      var tx = self.db.transaction('files', 'readwrite');
      tx.objectStore('files').put(entry);
      tx.oncomplete = function() { resolve(entry); };
      tx.onerror = function() { reject(tx.error); };
    });
  }

  async writeFile(path, content, mime) {
    await this._ensure();
    var parts = path.split('/').filter(Boolean);
    var fileName = parts.pop();
    var parent = 'root';
    // navigate to parent dir
    for (var i = 0; i < parts.length; i++) {
      var child = await this._findChild(parent, parts[i]);
      if (child) {
        parent = child.id;
      } else {
        // create parent dirs on the fly
        var dir = await this.mkdir(parts.slice(0, i + 1).join('/'));
        parent = dir;
      }
    }
    var existing = await this._findChild(parent, fileName);
    var entry = {
      id: existing ? existing.id : this._genId(),
      name: fileName,
      type: 'file',
      parent: parent,
      mime: mime || this._guessMime(fileName),
      size: typeof content === 'string' ? new Blob([content]).size : (content.size || content.length || 0),
      createdAt: existing ? existing.createdAt : Date.now(),
      modifiedAt: Date.now(),
      content: content instanceof Blob ? content : content
    };
    await this._put(entry);
    return entry;
  }

  async readFile(id) {
    await this._ensure();
    var self = this;
    return new Promise(function(resolve, reject) {
      var tx = self.db.transaction('files', 'readonly');
      var req = tx.objectStore('files').get(id);
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { reject(req.error); };
    });
  }

  // convenience, sue me
  async getItem(id) {
    return this.readFile(id);
  }

  async readFileByPath(path) {
    await this._ensure();
    var parts = path.split('/').filter(Boolean);
    var fileName = parts.pop();
    var parent = 'root';
    for (var i = 0; i < parts.length; i++) {
      var child = await this._findChild(parent, parts[i]);
      if (child) { parent = child.id; }
      else { return null; }
    }
    return this._findChild(parent, fileName);
  }

  async listDir(parentId) {
    await this._ensure();
    if (!parentId) parentId = 'root';
    var self = this;
    return new Promise(function(resolve, reject) {
      var tx = self.db.transaction('files', 'readonly');
      var idx = tx.objectStore('files').index('parent');
      var req = idx.getAll(IDBKeyRange.only(parentId));
      req.onsuccess = function() { resolve(req.result || []); };
      req.onerror = function() { reject(req.error); };
    });
  }

  async rename(id, newName) {
    await this._ensure();
    var entry = await this.readFile(id);
    if (!entry) throw new Error('File not found');
    entry.name = newName;
    entry.modifiedAt = Date.now();
    await this._put(entry);
    return entry;
  }

  async delete(id) {
    await this._ensure();
    // recurse into children first
    var children = await this.listDir(id);
    for (var i = 0; i < children.length; i++) {
      await this.delete(children[i].id);
    }
    var self = this;
    return new Promise(function(resolve, reject) {
      var tx = self.db.transaction('files', 'readwrite');
      tx.objectStore('files').delete(id);
      tx.oncomplete = function() { resolve(); };
      tx.onerror = function() { reject(tx.error); };
    });
  }

  async move(id, newParent) {
    await this._ensure();
    var entry = await this.readFile(id);
    if (!entry) throw new Error('File not found');
    if (entry.parent === newParent) return entry;
    // don't overwrite
    var existing = await this._findChild(newParent, entry.name);
    if (existing) throw new Error('File with same name exists in target');
    entry.parent = newParent;
    entry.modifiedAt = Date.now();
    await this._put(entry);
    return entry;
  }

  async getStorageInfo() {
    await this._ensure();
    var self = this;
    return new Promise(function(resolve, reject) {
      var tx = self.db.transaction('files', 'readonly');
      var req = tx.objectStore('files').getAll();
      req.onsuccess = function() {
        var used = 0;
        var files = req.result || [];
        for (var i = 0; i < files.length; i++) {
          var f = files[i];
          if (f.content) {
            if (typeof f.content === 'string') used += f.content.length;
            else if (f.content.size) used += f.content.size;
            else if (f.content.byteLength) used += f.content.byteLength;
          }
        }
        resolve({ files: files.length, used: used, max: 50 * 1024 * 1024 });
      };
      req.onerror = function() { reject(req.error); };
    });
  }

  _guessMime(name) {
    var ext = name.split('.').pop().toLowerCase();
    var map = {
      txt: 'text/plain',
      html: 'text/html',
      css: 'text/css',
      js: 'application/javascript',
      json: 'application/json',
      md: 'text/markdown',
      py: 'text/x-python',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      svg: 'image/svg+xml',
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      ogg: 'audio/ogg',
      mp4: 'video/mp4',
      webm: 'video/webm',
      avi: 'video/x-msvideo',
      pdf: 'application/pdf',
      zip: 'application/zip'
    };
    return map[ext] || 'application/octet-stream';
  }
}

window.fs = new FileSystem();
