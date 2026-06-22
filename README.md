# WebOS — Browser Desktop Environment

A full desktop environment that runs entirely in your browser. No installation, no server, no dependencies.

![Version](https://img.shields.io/badge/version-1.0.0-purple)

---

## Quick Start

Open `index.html` in any modern browser. Create an account or use Guest mode.

## What's Inside

### Desktop
- Wallpaper system with 8 built-in gradients
- Desktop icons with drag-and-drop
- Right-click context menu
- Taskbar with app switcher, clock, battery, WiFi, volume, notifications
- Start menu with search and app launcher

### Window Manager
- Drag, resize, minimize, maximize, close
- Snap left/right/fullscreen
- Alt+Tab app switching
- Focus management with z-index stacking
- Minimized window restore from taskbar

### Built-in Apps

| App | Description |
|-----|-------------|
| **File Manager** | Browse files, create folders, upload/download, rename, delete, preview images/video/text |
| **Browser** | Multi-tab browser with bookmarks, history, new tab page |
| **Text Editor** | Create and edit text files, cursor tracking, dirty state indicator |
| **Terminal** | 20+ commands: `ls`, `cd`, `mkdir`, `theme`, `neofetch`, `uptime`, `whoami`, and more |
| **Settings** | Theme selector (7 themes), wallpaper picker, accent color, font size, glass opacity, blur, account info, storage stats |
| **Media Player** | Audio/video playback with playlist, progress bar, volume control |
| **Code Editor** | File explorer, multi-tab editing, JavaScript execution with mock console, HTML preview, JSON formatting |
| **App Store** | Browse and install additional apps (Calculator, Calendar, Clock, Notes, Paint, Maps, Weather) |

### Themes
- Dark, Light, Ocean, Forest, Sunset, Midnight, Cyber

### User System
- Account creation with password
- Guest login
- Session persistence across page reloads

### AI Assistant
- Floating chat window
- Voice input (Web Speech API)
- Commands: open apps, change wallpaper, create folders, check time/date
- General Q&A fallback

### File Storage
- IndexedDB-backed virtual filesystem
- Upload files via browser
- Create, rename, move, delete files and folders
- Storage usage tracking

### Customization
- 7 color themes
- 8 wallpapers (with blur support)
- Accent color picker
- Font size / glass opacity sliders
- Taskbar position (bottom/top)
- Animations toggle

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Alt+Tab | Switch windows |
| Alt+F4 | Close active window |
| Ctrl+Esc | Toggle Start menu |
| Win+Q | Close active window |

### PWA
- Service worker for offline support
- Manifest for installable app

---

## File Structure

```
webos/
├── index.html              # Entry point
├── manifest.json           # PWA manifest
├── sw.js                   # Service worker
├── css/
│   └── style.css           # All styles (themes, desktop, windows, apps)
├── js/
│   ├── main.js             # Bootstrap, app registry, login flow
│   ├── filesystem.js       # IndexedDB file system
│   ├── auth.js             # User accounts, login, guest mode
│   ├── settings.js         # Settings/themes/wallpaper config
│   ├── windowManager.js    # Window creation, drag, resize, focus, snap
│   ├── desktop.js          # Desktop icons, context menu, drag-drop
│   ├── taskbar.js          # Taskbar, start menu, system tray, clock
│   ├── notification.js     # Notification system
│   ├── keyboard.js         # Keyboard shortcuts, Alt+Tab
│   ├── appStore.js         # App install/uninstall management
│   ├── assistant.js        # AI assistant with voice support
│   └── apps/
│       ├── fileManager.js
│       ├── browser.js
│       ├── textEditor.js
│       ├── terminal.js
│       ├── settings.js
│       ├── mediaPlayer.js
│       ├── codeEditor.js
│       └── appStore.js
├── assets/
│   └── icons/
│       ├── icon-192.svg
│       └── icon-512.svg
└── README.md
```

## Tech Stack

- **HTML5** — Structure and semantics
- **CSS3** — Glassmorphism, CSS variables, animations, responsive design
- **JavaScript (ES6+)** — All logic, no frameworks, no build tools
- **IndexedDB** — Persistent file storage
- **localStorage** — Settings and user data
- **Web Speech API** — Voice input for assistant
- **Service Worker** — PWA offline support

## Browser Support

Chrome, Firefox, Edge, Safari (latest 2 versions). Works best in Chromium-based browsers for full feature support (battery API, speech recognition).

## License

MIT
