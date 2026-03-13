/**
 * User Manager System
 * Handles user registration, game progress tracking, and leaderboard display.
 */
class UserManager {
    static STORAGE_KEY_USER = 'lori_treasure_user';
    static STORAGE_KEY_ALL_USERS = 'lori_treasure_all_users';

    constructor() {
        this.currentUser = this.loadUser();
        this.allUsers = this.loadAllUsers();
        this.isAdmin = new URLSearchParams(window.location.search).get('admin') === 'true';
        this.apiUrl = window.API_CONFIG ? window.API_CONFIG.SCRIPT_URL : null;
        this.modalMode = 'register'; // 'register' or 'login'
        this.init();
    }

    init() {
        this.processServerCommands();
        this.syncOldWins();
        // Check if on index page and user is not logged in
        if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '') {
            this.renderDashboard(); // Always render board if on index
            if (!this.currentUser && !this.isAdmin) {
                this.showRegistrationModal();
            } else {
                this.updateWelcomeMessage();
            }
        }
    }

    processServerCommands() {
        // List of IDs requested for deletion by the owner
        const idsToDelete = ['2220'];

        if (idsToDelete.length > 0) {
            let found = false;
            idsToDelete.forEach(idSuffix => {
                const initialCount = this.allUsers.length;
                this.allUsers = this.allUsers.filter(u => !u.id.endsWith(idSuffix));
                if (this.allUsers.length < initialCount) {
                    found = true;
                }
            });

            if (found) {
                localStorage.setItem(UserManager.STORAGE_KEY_ALL_USERS, JSON.stringify(this.allUsers));
                console.log('Automated maintenance: Removed requested user IDs.');
            }
        }
    }

    syncOldWins() {
        if (!this.currentUser) return;

        const games = ['lori', 'church', 'dendro', 'museum'];
        let updated = false;

        games.forEach(gameId => {
            if (localStorage.getItem(`${gameId}_solved`) === 'true') {
                if (!this.currentUser.gamesWon.includes(gameId)) {
                    this.currentUser.gamesWon.push(gameId);
                    updated = true;
                }
            }
        });

        if (updated) {
            this.currentUser.wins = this.currentUser.gamesWon.length;
            this.saveUser(this.currentUser);
            console.log('Synced old wins from localStorage:', this.currentUser.gamesWon);
        }
    }

    loadUser() {
        const user = localStorage.getItem(UserManager.STORAGE_KEY_USER);
        return user ? JSON.parse(user) : null;
    }

    loadAllUsers() {
        const users = localStorage.getItem(UserManager.STORAGE_KEY_ALL_USERS);
        return users ? JSON.parse(users) : [];
    }

    async saveUser(user) {
        localStorage.setItem(UserManager.STORAGE_KEY_USER, JSON.stringify(user));

        // Update in all users list
        const index = this.allUsers.findIndex(u => u.id === user.id);
        if (index !== -1) {
            this.allUsers[index] = user;
        } else {
            this.allUsers.push(user);
        }
        localStorage.setItem(UserManager.STORAGE_KEY_ALL_USERS, JSON.stringify(this.allUsers));

        // Sync to Google Sheets
        if (this.apiUrl) {
            try {
                await fetch(this.apiUrl, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(user)
                });
                console.log('Synced user to cloud');
            } catch (error) {
                console.error('Cloud balance sync failed:', error);
            }
        }
    }

    register(name, lastname, age, email) {
        // Check if user already exists (by name and lastname)
        const existingUser = this.allUsers.find(u =>
            u.name.toLowerCase() === name.toLowerCase() &&
            u.lastname.toLowerCase() === lastname.toLowerCase()
        );

        if (existingUser) {
            // Use existing user instead of creating a new one
            this.currentUser = existingUser;
            // Update fields if they changed
            this.currentUser.age = age;
            this.currentUser.email = email;
            this.saveUser(this.currentUser);
        } else {
            const newUser = {
                id: Date.now().toString(),
                name: name,
                lastname: lastname,
                age: age,
                email: email,
                wins: 0,
                gamesWon: [] // ['lori', 'church', 'dendro', 'museum']
            };
            this.currentUser = newUser;
            this.saveUser(newUser);
        }

        this.hideRegistrationModal();
        this.syncOldWins();
        this.renderDashboard();
        this.updateWelcomeMessage();
    }

    recordWin(gameId) {
        if (!this.currentUser) return;

        if (!this.currentUser.gamesWon.includes(gameId)) {
            this.currentUser.gamesWon.push(gameId);
            this.currentUser.wins = this.currentUser.gamesWon.length;
            this.saveUser(this.currentUser);
            console.log(`Recorded win for ${gameId}. Total wins: ${this.currentUser.wins}`);
        }
    }

    deleteUser(userId) {
        if (!this.isAdmin) return;

        if (confirm('Վստա՞հ եք, որ ուզում եք ջնջել այս մասնակցին:')) {
            this.allUsers = this.allUsers.filter(u => u.id !== userId);
            localStorage.setItem(UserManager.STORAGE_KEY_ALL_USERS, JSON.stringify(this.allUsers));

            // If deleting self
            if (this.currentUser && this.currentUser.id === userId) {
                this.logout();
            } else {
                this.renderDashboard();
            }
        }
    }

    logout() {
        if (confirm('Վստա՞հ եք, որ ուզում եք դուրս գալ հաշվից:')) {
            localStorage.removeItem(UserManager.STORAGE_KEY_USER);
            // Also clear individual game states
            ['lori', 'church', 'dendro', 'museum'].forEach(id => localStorage.removeItem(`${id}_solved`));
            this.currentUser = null;
            location.reload();
        }
    }

    toggleModalMode(mode) {
        this.modalMode = mode;
        const modalTitle = document.querySelector('.modal-card h2');
        const modalDesc = document.querySelector('.modal-card > p');
        const regFields = document.getElementById('reg-fields');
        const loginFields = document.getElementById('login-fields');
        const toggleText = document.getElementById('modal-toggle-text');

        if (mode === 'login') {
            modalTitle.textContent = 'Մուտք';
            modalDesc.textContent = 'Մուտքագրեք ձեր էլ. փոստը՝ արդյունքները վերականգնելու համար';
            regFields.style.display = 'none';
            loginFields.style.display = 'block';
            toggleText.innerHTML = 'Չունե՞ք հաշիվ: <a href="#" onclick="userManager.toggleModalMode(\'register\')">Գրանցվել</a>';
        } else {
            modalTitle.textContent = 'Գրանցում';
            modalDesc.textContent = 'Մուտքագրեք ձեր տվյալները խաղը սկսելու համար';
            regFields.style.display = 'block';
            loginFields.style.display = 'none';
            toggleText.innerHTML = 'Արդեն գրանցվա՞ծ եք: <a href="#" onclick="userManager.toggleModalMode(\'login\')">Մուտք գործել</a>';
        }
    }

    async login(email) {
        if (!email) return;
        
        // Refresh users from cloud first
        await this.renderDashboard(); 

        const user = this.allUsers.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem(UserManager.STORAGE_KEY_USER, JSON.stringify(user));
            // Sync local solve states if needed
            user.gamesWon.forEach(gameId => localStorage.setItem(`${gameId}_solved`, 'true'));
            
            this.hideRegistrationModal();
            this.updateWelcomeMessage();
            this.renderDashboard();
            alert(`Բարի վերադարձ, ${user.name}!`);
            location.reload();
        } else {
            alert('Այս էլ. փոստով օգտատեր չի գտնվել: Խնդրում ենք գրանցվել:');
            this.toggleModalMode('register');
        }
    }

    clearAllData() {
        if (!this.isAdmin) return;
        if (confirm('Վստա՞հ եք, որ ուզում եք ջնջել ԲՈԼՈՐ տվյալները:')) {
            localStorage.clear();
            window.location.reload();
        }
    }

    showRegistrationModal() {
        const modal = document.getElementById('registration-modal');
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    hideRegistrationModal() {
        const modal = document.getElementById('registration-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    updateWelcomeMessage() {
        const welcomeEl = document.getElementById('user-welcome');
        if (welcomeEl && this.currentUser) {
            welcomeEl.innerHTML = `
                <span>Բարի գալուստ, ${this.currentUser.name}!</span>
                <button onclick="userManager.logout()" class="logout-btn" title="Դուրս գալ">🚪</button>
            `;
        }
    }

    async renderDashboard() {
        // Reload local data first
        this.currentUser = this.loadUser();
        this.allUsers = this.loadAllUsers();

        // Try to fetch latest data from Google Sheets
        if (this.apiUrl) {
            try {
                const response = await fetch(this.apiUrl);
                const cloudUsers = await response.json();
                if (Array.isArray(cloudUsers)) {
                    this.allUsers = cloudUsers;
                    localStorage.setItem(UserManager.STORAGE_KEY_ALL_USERS, JSON.stringify(this.allUsers));
                    
                    // Update current user from cloud if they exist
                    if (this.currentUser) {
                        const updatedSelf = cloudUsers.find(u => u.id === this.currentUser.id);
                        if (updatedSelf) {
                            this.currentUser = updatedSelf;
                            localStorage.setItem(UserManager.STORAGE_KEY_USER, JSON.stringify(this.currentUser));
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to sync with cloud:', error);
            }
        }

        const dashboard = document.getElementById('leaderboard-body');
        const championsContainer = document.getElementById('champions-container');
        const sectionTitle = document.querySelector('.section-title');

        if (!dashboard || championsContainer === null) return;

        // Sort users by wins (descending)
        const sortedUsers = [...this.allUsers].sort((a, b) => b.wins - a.wins);

        // Update title with participant count
        if (sectionTitle) {
            sectionTitle.innerHTML = `Մասնակիցների Արդյունքներ <span class="participants-count">👥 ${this.allUsers.length}</span>`;
        }

        // Render Top 10 (excluding champions)
        dashboard.innerHTML = '';
        let rank = 1;
        let currentUserDisplayed = false;

        sortedUsers.forEach(user => {
            if (user.wins < 4) { // Not a champion yet
                if (rank <= 10) {
                    const isCurrentUser = this.currentUser && user.id === this.currentUser.id;
                    if (isCurrentUser) currentUserDisplayed = true;

                    const row = document.createElement('tr');
                    if (isCurrentUser) row.style.background = 'rgba(124, 252, 0, 0.2)';

                    row.innerHTML = `
                        <td>${rank}</td>
                        <td>
                            <span class="user-id-tag">ID: ${user.id.slice(-4)}</span>
                            ${user.name} ${user.lastname} ${isCurrentUser ? '(Դու)' : ''}
                            ${this.isAdmin ? `<button onclick="userManager.deleteUser('${user.id}')" style="background:none; border:none; color:#ff4d4d; cursor:pointer; margin-left:10px; font-size:1.2rem;">🗑️</button>` : ''}
                        </td>
                        <td>${user.wins}/4</td>
                    `;
                    dashboard.appendChild(row);
                    rank++;
                }
            }
        });

        // If current user is not in top 10 and not a champion, show them at the bottom
        if (this.currentUser && !currentUserDisplayed && this.currentUser.wins < 4) {
            const userRank = sortedUsers.findIndex(u => u.id === this.currentUser.id) + 1;
            const row = document.createElement('tr');
            row.style.background = 'rgba(124, 252, 0, 0.1)';
            row.style.borderTop = '2px solid rgba(124, 252, 0, 0.3)';
            row.innerHTML = `
                <td>${userRank}</td>
                <td>
                    <span class="user-id-tag">ID: ${this.currentUser.id.slice(-4)}</span>
                    ${this.currentUser.name} ${this.currentUser.lastname} (Դու)
                    ${this.isAdmin ? `<button onclick="userManager.deleteUser('${this.currentUser.id}')" style="background:none; border:none; color:#ff4d4d; cursor:pointer; margin-left:10px; font-size:1.2rem;">🗑️</button>` : ''}
                </td>
                <td>${this.currentUser.wins}/4</td>
            `;
            dashboard.appendChild(row);
        }

        // Render Champions (4 wins)
        championsContainer.innerHTML = '';
        const champions = sortedUsers.filter(user => user.wins === 4);

        if (champions.length === 0) {
            championsContainer.innerHTML = '<p class="no-champions">Դեռ չկան հաղթողներ։ Եղիր առաջինը։</p>';
        } else {
            champions.forEach(user => {
                const card = document.createElement('div');
                card.className = 'champion-card';
                const isCurrentUser = this.currentUser && user.id === this.currentUser.id;
                if (isCurrentUser) card.style.borderColor = '#7cfc00';

                card.innerHTML = `
                    <div class="champion-icon">🏆</div>
                    <div class="champion-name">
                        <span class="champion-id-tag">ID: ${user.id.slice(-4)}</span>
                        ${user.name} ${user.lastname} ${isCurrentUser ? '(Դու)' : ''}
                        ${this.isAdmin ? `<br><button onclick="userManager.deleteUser('${user.id}')" style="background:none; border:none; color:#ff4d4d; cursor:pointer; margin-top:5px; font-size:1.2rem;">🗑️</button>` : ''}
                    </div>
                    <div class="champion-status">Լոռվա Գանձերի Պահապան</div>
                `;
                championsContainer.appendChild(card);
            });
        }

        // Add a "Clear All" button if admin
        if (this.isAdmin) {
            const clearBtnContainer = document.createElement('div');
            clearBtnContainer.style.textAlign = 'center';
            clearBtnContainer.style.marginTop = '20px';
            clearBtnContainer.style.width = '100%';
            clearBtnContainer.innerHTML = `
                <button onclick="userManager.clearAllData()" class="btn btn-secondary" style="border-color:#ff4d4d; color:#ff4d4d;">
                    ⚠️ Ջնջել բոլոր տվյալները (Reset)
                </button>
            `;
            const dashboardGrid = document.querySelector('.dashboard-grid');
            if (dashboardGrid) dashboardGrid.after(clearBtnContainer);
        }
    }
}

// Initialize on load
const userManager = new UserManager();

// Global access for pages
window.userManager = userManager;
