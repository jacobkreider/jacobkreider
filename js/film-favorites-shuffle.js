// film-favorites-shuffle.js
// Puts the Favorites grid in a different order on each page load: once here for
// film.html's own grid, and again from film-favorites.js once it has copied the
// cards into film/favorites.html.
(function () {
    'use strict';

    function shuffle(grid) {
        const cards = Array.from(grid.children);
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        cards.forEach(function (card) { grid.appendChild(card); });
    }

    window.shuffleFavoritesGrid = shuffle;

    const grid = document.querySelector('.film-favorites [data-gallery]:not([data-favorites-from])');
    if (grid) shuffle(grid);
})();
