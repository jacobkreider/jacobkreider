// film-favorites.js
// Fills film/favorites.html with the cards from the Favorites grid on film.html,
// so each favorite is added in one place only (film.html). Relative image and
// roll links are rewritten so they work from this page too. The lightbox in
// film-gallery.js listens on the grid itself, so cards added here open in it.
(function () {
    'use strict';

    const grid = document.querySelector('[data-favorites-from]');
    if (!grid) return;

    const status = document.querySelector('.favorites-status');
    const sourceUrl = new URL(grid.getAttribute('data-favorites-from'), document.baseURI);

    function fail() {
        if (status) {
            status.innerHTML = 'Couldn’t load the favorites here. ' +
                '<a href="' + sourceUrl.pathname + '#favorites-heading">See them on the main film page</a>.';
        }
    }

    fetch(sourceUrl.href)
        .then(function (response) {
            if (!response.ok) throw new Error(response.status);
            return response.text();
        })
        .then(function (html) {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const cards = doc.querySelectorAll('.film-favorites [data-gallery] .photo-card');
            if (!cards.length) return fail();

            cards.forEach(function (card) {
                card.querySelectorAll('[href], [src]').forEach(function (el) {
                    ['href', 'src'].forEach(function (attr) {
                        const value = el.getAttribute(attr);
                        if (value) el.setAttribute(attr, new URL(value, sourceUrl).pathname);
                    });
                });
                grid.appendChild(document.importNode(card, true));
            });

            if (window.shuffleFavoritesGrid) window.shuffleFavoritesGrid(grid);
            if (status) status.remove();
        })
        .catch(fail);
})();
