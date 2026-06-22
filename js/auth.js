// Auth class - handles users and login
// TODO: add password strength validation and maybe 2FA?
class Auth {
    constructor() {
        // current logged in user
        this.currentUser = null;
        this.ready = false;
        // will hold all users from localStorage
        this.users = [];
    }

    async init() {
        // grab saved users
        let data = localStorage.getItem('webos_users');
        if (data) {
            try {
                this.users = JSON.parse(data);
            } catch(e) {
                // corrupted data, start fresh
                console.warn('user data corrupted, resetting');
                this.users = [];
            }
        } else {
            this.users = [];
        }
        this.currentUser = null;
        this.ready = true;
    }

    // persist users to localStorage
    _save() {
        localStorage.setItem('webos_users', JSON.stringify(this.users));
    }

    // return public info only (no passwords!)
    getUsers() {
        return this.users.map(function(u) {
            return {
                username: u.username,
                avatar: u.avatar,
                isGuest: u.isGuest
            };
        });
    }

    hasUsers() {
        return this.users.length > 0;
    }

    createUser(username, password) {
        // validate
        if (!username || username.length < 2) {
            throw new Error('Username must be at least 2 characters');
        }
        if (!password || password.length < 3) {
            throw new Error('Password must be at least 3 characters');
        }

        // check for duplicates
        let found = false;
        for (let i = 0; i < this.users.length; i++) {
            if (this.users[i].username === username) {
                found = true;
                break;
            }
        }
        if (found) {
            throw new Error('Username already exists');
        }

        let user = {
            username: username,
            password: this._hash(password),
            avatar: this._randomAvatar(),
            isGuest: false,
            createdAt: Date.now(),
            settings: {}
        };
        this.users.push(user);
        this._save();
        // dont return password hash
        return {
            username: user.username,
            avatar: user.avatar,
            isGuest: false
        };
    }

    login(username, password) {
        // find user
        let foundUser = null;
        for (let i = 0; i < this.users.length; i++) {
            if (this.users[i].username === username) {
                foundUser = this.users[i];
                break;
            }
        }
        if (!foundUser) {
            throw new Error('User not found');
        }

        // hash the incoming password and compare
        let hashed = this._hash(password);
        if (foundUser.password !== hashed) {
            throw new Error('Incorrect password');
        }

        this.currentUser = foundUser;
        this._saveSession();
        return {
            username: foundUser.username,
            avatar: foundUser.avatar,
            isGuest: false
        };
    }

    guestLogin() {
        let guest = {
            username: 'Guest_' + Math.random().toString(36).slice(2,6),
            password: '',
            avatar: 'fas fa-user-astronaut',
            isGuest: true,
            createdAt: Date.now(),
            settings: {}
        };
        this.currentUser = guest;
        return {
            username: guest.username,
            avatar: guest.avatar,
            isGuest: true
        };
    }

    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('webos_session');
    }

    // save session so it persists on refresh
    _saveSession() {
        sessionStorage.setItem('webos_session', JSON.stringify({
            username: this.currentUser.username
        }));
    }

    restoreSession() {
        let data = sessionStorage.getItem('webos_session');
        if (!data) return null;

        try {
            let parsed = JSON.parse(data);
            let username = parsed.username;
            // find matching user
            for (let i = 0; i < this.users.length; i++) {
                if (this.users[i].username === username) {
                    this.currentUser = this.users[i];
                    return {
                        username: this.users[i].username,
                        avatar: this.users[i].avatar,
                        isGuest: false
                    };
                }
            }
        } catch(e) {
            // session corrupted, ignore
        }
        return null;
    }

    // simple hash function (not cryptographically secure, just for demo)
    _hash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0; // convert to 32bit int
        }
        return 'h' + Math.abs(hash).toString(36);
    }

    _randomAvatar() {
        let icons = [
            'fas fa-user',
            'fas fa-user-astronaut',
            'fas fa-user-ninja',
            'fas fa-user-secret',
            'fas fa-user-tie',
            'fas fa-user-graduate',
            'fas fa-user-md',
            'fas fa-user-crown'
        ];
        return icons[Math.floor(Math.random() * icons.length)];
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isLoggedIn() {
        return !!(this.currentUser);
    }
}

window.auth = new Auth();
