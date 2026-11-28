// Runs inside the Jellyfin web app that the server sends to the TV.
// Turns on Jellyfin's TV display mode (remote-control navigation) the first
// time; after that the user's own choice in Settings > Display is kept.
// Nothing else: no network calls, no access to logins.
(function () {
    try {
        if (!localStorage.getItem('layout')) localStorage.setItem('layout', 'tv');
    } catch (e) { /* storage blocked: Jellyfin falls back to its default */ }
})();
