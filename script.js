const STORAGE_KEY = "cult_games_db";
let gamesData = [];

function loadGamesFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if(stored) {
        try {
            gamesData = JSON.parse(stored);
        } catch(e) { gamesData = []; }
    }
    if(!gamesData || gamesData.length === 0) {
        // стартовые карточки
        gamesData = [
            {
                id: "g1",
                title: "Undertale",
                genre: "Ролевая игра / Инди",
                description: "Ролевая игра, где вы можете никого не убивать. Оригинальный юмор, персонажи и система сражений, сочетающая bullet hell и диалоги.",
                reason: "Трогательная история, мета-юмор и свобода выбора: игра меняет сюжет от ваших действий, заставляет задуматься о дружбе и прощении. Запала в душу своей искренностью."
            },
            {
                id: "g2",
                title: "Heroes of Might and Magic III",
                genre: "Пошаговая стратегия",
                description: "Классическая стратегия с фракциями, героями, замками и магией. Бездонная тактическая глубина и атмосфера фэнтези.",
                reason: "Тысячи часов в детстве и взрослой жизни. Нестареющая графика, гениальный геймплей и великолепная музыка — эталон жанра."
            },
            {
                id: "g3",
                title: "Detroit: Become Human",
                genre: "Интерактивное кино / Приключение",
                description: "История андроидов, обретающих свободу воли. Ветвящийся сюжет с огромным количеством концовок.",
                reason: "Эмоциональный накал, глубокие моральные дилеммы и реалистичные персонажи. Заставляет пересмотреть отношение к AI и человечности."
            }
        ];
        saveToLocalStorage();
    }
}

function saveToLocalStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gamesData));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36);
}

//роутинг (хэш навигация) 
function navigateTo(page, id = null) {
    let path = '';
    if(page === 'home') path = '#home';
    else if(page === 'detail' && id) path = `#detail/${id}`;
    else if(page === 'admin') path = '#admin';
    else path = '#home';
    window.location.hash = path;
    renderApp();
}

function getCurrentRoute() {
    const hash = window.location.hash.slice(1) || 'home';
    if(hash === 'admin') return { page: 'admin' };
    if(hash.startsWith('detail/')) {
        const id = hash.split('/')[1];
        return { page: 'detail', id };
    }
    return { page: 'home' };
}

//карточки
function renderHomePage() {
    const html = `
        <div class="header">
            <h1>🎮 Культовые игры</h1>
            <a href="#" class="admin-link" id="goToAdminBtn">Админка</a>
        </div>
        <div class="games-grid" id="gamesGrid">
            ${gamesData.map(game => `
                <div class="game-card" data-id="${game.id}">
                    <div class="card-img">👾🎮</div>
                    <div class="card-content">
                        <div class="game-title">${escapeHtml(game.title)}</div>
                        <div class="game-genre">${escapeHtml(game.genre)}</div>
                        <div class="game-short-reason">✨ ${escapeHtml(game.reason.substring(0, 90))}${game.reason.length > 90 ? '…' : ''}</div>
                    </div>
                </div>
            `).join('')}
            ${gamesData.length === 0 ? '<div class="empty-msg" style="grid-column:1/-1; text-align:center;">Пока нет игр, добавьте через админку 📝</div>' : ''}
        </div>
    `;
    const wrapper = document.getElementById('appRoot');
    wrapper.innerHTML = html;
    
    document.querySelectorAll('.game-card').forEach(card => {
        const id = card.dataset.id;
        card.addEventListener('click', (e) => {
            e.stopPropagation();
            navigateTo('detail', id);
        });
    });
    
    const adminBtn = document.getElementById('goToAdminBtn');
    if(adminBtn) adminBtn.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('admin');
    });
}

//детальная страница карточек
function renderDetailPage(gameId) {
    const game = gamesData.find(g => g.id === gameId);
    if(!game) {
        navigateTo('home');
        return;
    }
    const html = `
        <div class="detail-container">
            <a href="#" class="back-link" id="backHomeBtn">← На главную</a>
            <div class="detail-title">${escapeHtml(game.title)}</div>
            <div class="detail-genre">${escapeHtml(game.genre)}</div>
            <div class="detail-description">${escapeHtml(game.description)}</div>
            <div class="detail-reason"><strong>Почему игра запала в душу:</strong><br>${escapeHtml(game.reason)}</div>
            <div style="margin-top: 2rem; display: flex; gap: 1rem; justify-content: flex-end;">
                <button id="editFromDetailBtn" class="edit-btn">Редактировать в админке</button>
            </div>
        </div>
    `;
    const wrapper = document.getElementById('appRoot');
    wrapper.innerHTML = html;
    
    document.getElementById('backHomeBtn').addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('home');
    });
    
    const editBtn = document.getElementById('editFromDetailBtn');
    if(editBtn) {
        editBtn.addEventListener('click', () => {
            navigateTo('admin');
        });
    }
}

//открыт админка
let editModeId = null;

function renderAdminPage() {
    const isEditing = editModeId !== null;
    const editGame = isEditing ? gamesData.find(g => g.id === editModeId) : null;

    const formTitle = isEditing ? "Редактирование игры..." : "Добавить новую игру";
    const submitButtonText = isEditing ? "Сохранить изменения" : "Добавить игру";

    const formHtml = `
        <div class="form-card">
            <h3 style="margin-bottom: 1rem; color:#1f6182;">${formTitle}</h3>
            <form id="gameForm">
                <div class="form-group">
                    <label>Название игры </label>
                    <input type="text" id="titleInput" required value="${editGame ? escapeHtml(editGame.title) : ''}"">
                </div>
                <div class="form-group">
                    <label>Жанр</label>
                    <input type="text" id="genreInput" required value="${editGame ? escapeHtml(editGame.genre) : ''}"">
                </div>
                <div class="form-group">
                    <label>Описание</label>
                    <textarea id="descInput" rows="3">${editGame ? escapeHtml(editGame.description) : ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Причина (почему игра запала в душу)</label>
                    <textarea id="reasonInput" rows="3">${editGame ? escapeHtml(editGame.reason) : ''}</textarea>
                </div>
                <div style="display: flex; gap: 12px; margin-top: 0.8rem;">
                    <button type="submit" style="background:#3980aa;">${submitButtonText}</button>
                    ${isEditing ? `<button type="button" id="cancelEditBtn" style="background:#b0c4de; color:#1a4c6e;">Отменить</button>` : ''}
                </div>
            </form>
        </div>
    `;

    let tableRows = '';
    gamesData.forEach(game => {
        tableRows += `
            <tr>
                <td><strong>${escapeHtml(game.title)}</strong></td>
                <td>${escapeHtml(game.genre)}</td>
                <td style="max-width:200px; white-space:nowrap; overflow-x:hidden; text-overflow:ellipsis;">${escapeHtml(game.description.substring(0, 50))}…</td>
                <td class="table-actions">
                    <button class="small-btn edit-item-btn" data-id="${game.id}" style="background:#5196b9;">Ред.</button>
                    <button class="small-btn delete-item-btn danger-btn" data-id="${game.id}" style="background:#c97e5f;">Удалить</button>
                </td>
            </tr>
        `;
    });

    const tableHtml = `
        <div style="margin-top: 1.8rem;">
            <h3 style="color:#1f6182; margin-bottom: 1rem;">Список игр (${gamesData.length})</h3>
            ${gamesData.length === 0 ? '<div class="empty-msg">Нет записей. Добавьте первую игру!</div>' : `
            <table class="games-table">
                <thead>
                    <tr><th>Название</th><th>Жанр</th><th>Описание (кратко)</th><th>Действия</th></tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
            `}
        </div>
    `;

    const adminHtml = `
        <div class="admin-panel">
            <div class="admin-header">
                <h2>Панель изменения</h2>
                <a href="#" class="home-link" id="adminBackHome">← На главную</a>
            </div>
            ${formHtml}
            ${tableHtml}
        </div>
    `;

    const wrapper = document.getElementById('appRoot');
    wrapper.innerHTML = adminHtml;

    //обработка формы
    const form = document.getElementById('gameForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('titleInput').value.trim();
        const genre = document.getElementById('genreInput').value.trim();
        const description = document.getElementById('descInput').value.trim();
        const reason = document.getElementById('reasonInput').value.trim();
        if(!title || !genre || !description || !reason) {
            alert("Пожалуйста, заполните все поля!");
            return;
        }
        if(isEditing && editModeId) {
            const index = gamesData.findIndex(g => g.id === editModeId);
            if(index !== -1) {
                gamesData[index] = {
                    ...gamesData[index],
                    title, genre, description, reason
                };
                saveToLocalStorage();
            }
            editModeId = null;
        } else {
            const newGame = {
                id: generateId(),
                title, genre, description, reason
            };
            gamesData.push(newGame);
            saveToLocalStorage();
        }
        renderAdminPage();
    });

    if(isEditing) {
        const cancelBtn = document.getElementById('cancelEditBtn');
        if(cancelBtn) cancelBtn.addEventListener('click', () => {
            editModeId = null;
            renderAdminPage();
        });
    }

    document.querySelectorAll('.edit-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.dataset.id;
            editModeId = id;
            renderAdminPage();
        });
    });
    
    document.querySelectorAll('.delete-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.dataset.id;
            if(confirm('Удалить эту игру? (Это действие нельзя будет отменить)')) {
                gamesData = gamesData.filter(g => g.id !== id);
                saveToLocalStorage();
                if(editModeId === id) editModeId = null;
                renderAdminPage();
            }
        });
    });

    const homeLink = document.getElementById('adminBackHome');
    if(homeLink) homeLink.addEventListener('click', (e) => {
        e.preventDefault();
        editModeId = null;
        navigateTo('home');
    });
}

//показ при переходе по сслке (роуту)
function renderApp() {
    loadGamesFromStorage();
    const route = getCurrentRoute();
    if(route.page === 'admin') {
        editModeId = null;
        renderAdminPage();
    } else if(route.page === 'detail' && route.id) {
        renderDetailPage(route.id);
    } else {
        renderHomePage();
    }
}

function escapeHtml(str) {
    if(!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if(m === '&') return '&amp;';
        if(m === '<') return '&lt;';
        if(m === '>') return '&gt;';
        return m;
    });
}

// инициализация
window.addEventListener('load', () => {
    loadGamesFromStorage();
    renderApp();
    window.addEventListener('hashchange', () => {
        renderApp();
    });
});