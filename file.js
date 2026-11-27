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
    
    myAnime.forEach(anime => {
        const card = document.createElement('div');
        card.className = 'anime-card';
        card.innerHTML = `
            <img src="${anime.image}" alt="${anime.title}">
            <h4>${anime.title}</h4>
            <button class="remove-btn" onclick="removeFromList(${anime.id})">Удалить</button>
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
