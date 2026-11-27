const searchInput = document.getElementById('animeSearchInput');
const searchButton = document.getElementById('searchButton');
const searchResults = document.getElementById('searchResults');
const myListContainer = document.getElementById('myAnimeList');

// Загрузка списка при старте страницы
document.addEventListener('DOMContentLoaded', displayMyList);

// Функция поиска аниме
async function searchAnime() {
    const query = searchInput.value;
    if (!query) return;

    searchResults.innerHTML = 'Загрузка...';
    
    try {
        const response = await fetch(`https://api.jikan.moe/v4/anime?q=${query}&limit=10`);
        const data = await response.json();
        renderResults(data.data);
    } catch (error) {
        console.error('Ошибка при поиске:', error);
        searchResults.innerHTML = 'Произошла ошибка при поиске.';
    }
}

// Отрисовка результатов поиска
function renderResults(animeList) {
    searchResults.innerHTML = '';
    animeList.forEach(anime => {
        const card = document.createElement('div');
        card.className = 'anime-card';
        card.innerHTML = `
            <img src="${anime.images.jpg.image_url}" alt="${anime.title}">
            <h4>${anime.title}</h4>
            <button class="add-btn" onclick="addToMyList(${anime.mal_id}, '${anime.title.replace(/'/g, "\\'")}', '${anime.images.jpg.image_url}')">Добавить</button>
        `;
        searchResults.appendChild(card);
    });
}

// Добавление в список (localStorage)
function addToMyList(id, title, image) {
    let myAnime = JSON.parse(localStorage.getItem('myAnime')) || [];
    if (myAnime.some(a => a.id === id)) {
        alert('Это аниме уже в вашем списке!');
        return;
    }
    myAnime.push({ id, title, image });
    localStorage.setItem('myAnime', JSON.stringify(myAnime));
    displayMyList();
}

// Отображение моего списка
function displayMyList() {
    const myAnime = JSON.parse(localStorage.getItem('myAnime')) || [];
    myListContainer.innerHTML = '';
    
    if (myAnime.length === 0) {
        myListContainer.innerHTML = '<p style="text-align:center; width:100%; color:#888; grid-column: 1/-1;">Ваш архив пуст. Используйте поиск в шапке, чтобы добавить аниме!</p>';
        return;
    }

    myAnime.forEach(anime => {
        const card = document.createElement('div');
        card.className = 'anime-card-dynamic';
        card.innerHTML = `
            <img src="${anime.image}" alt="${anime.title}">
            <h4>${anime.title}</h4>
            <div style="display:flex; gap:10px; justify-content:center;">
                <button class="rec-btn" onclick="getRecommendations(${anime.id})">✨ Похожие</button>
                <button class="remove-btn" onclick="removeFromList(${anime.id})">❌</button>
            </div>
        `;
        myListContainer.appendChild(card);
    });
}


// Удаление из списка
function removeFromList(id) {
    let myAnime = JSON.parse(localStorage.getItem('myAnime')) || [];
    myAnime = myAnime.filter(a => a.id !== id);
    localStorage.setItem('myAnime', JSON.stringify(myAnime));
    displayMyList();
}

searchButton.addEventListener('click', searchAnime);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchAnime();
});
// Функция для получения рекомендаций
async function getRecommendations(animeId) {
    const modal = document.getElementById('recommendationModal');
    const grid = document.getElementById('recommendationsGrid');
    
    grid.innerHTML = '<p style="text-align:center; width:100%; color:#888;">Ищем похожее...</p>';
    modal.style.display = 'block';

    try {
        // Используем эндпоинт рекомендаций Jikan API
        const response = await fetch(`https://api.jikan.moe/v4/anime/${animeId}/recommendations`);
        const data = await response.json();
        
        renderRecommendations(data.data);
    } catch (error) {
        console.error('Ошибка рекомендаций:', error);
        grid.innerHTML = '<p style="color:red;">Не удалось загрузить рекомендации.</p>';
    }
}

// Отрисовка рекомендаций в модальном окне
function renderRecommendations(recList) {
    const grid = document.getElementById('recommendationsGrid');
    grid.innerHTML = '';

    if (recList.length === 0) {
        grid.innerHTML = '<p style="text-align:center; width:100%; color:#888;">К сожалению, похожих тайтлов не нашли.</p>';
        return;
    }

    recList.forEach(item => {
        const anime = item.entry; // В API рекомендации лежат в объекте entry
        const card = document.createElement('div');
        card.className = 'anime-card-dynamic';
        card.innerHTML = `
            <img src="${anime.images.jpg.image_url}" alt="">
            <h4>${anime.title}</h4>
            <button class="add-small-btn" onclick="addToMyList(${anime.mal_id}, '${anime.title.replace(/'/g, "\\'")}', '${anime.images.jpg.image_url}')">Добавить в архив</button>
        `;
        grid.appendChild(card);
    });
}

// Закрытие модального окна
function closeModal() {
    document.getElementById('recommendationModal').style.display = 'none';
}

// Закрытие окна при клике вне его области
window.onclick = function(event) {
    const modal = document.getElementById('recommendationModal');
    if (event.target == modal) {
        closeModal();
    }
}
