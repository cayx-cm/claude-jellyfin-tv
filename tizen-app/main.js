// Jellyfin Home: register the remote's media keys, check the server answers, then open its web app.
// The server's own web app (not a bundled copy) means the Custom CSS, Media Bar and JS Injector scripts all load.
(function () {
    var SERVER = 'http://192.168.0.60:8096';
    var KEYS = ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaStop', 'MediaRewind', 'MediaFastForward',
        'MediaTrackPrevious', 'MediaTrackNext', 'ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue'];

    function registerKeys() {
        try {
            var supported = tizen.tvinputdevice.getSupportedKeys().map(function (k) { return k.name; });
            KEYS.forEach(function (k) {
                if (supported.indexOf(k) !== -1) {
                    try { tizen.tvinputdevice.registerKey(k); } catch (e) { /* key not allowed on this model */ }
                }
            });
        } catch (e) { /* not running on a TV (e.g. a desktop browser test) */ }
    }

    function show(msg, hint) {
        document.getElementById('msg').textContent = msg;
        document.getElementById('hint').textContent = hint || '';
    }

    var failed = false;
    var tries = 0;
    var retryTimer = null;   // the automatic retry, cancelled if OK starts one first (one check at a time)

    function connect() {
        clearTimeout(retryTimer);
        tries++;
        failed = false;
        show('Connecting to the server…');
        var xhr = new XMLHttpRequest();
        xhr.open('GET', SERVER + '/System/Info/Public', true);
        xhr.timeout = 8000;
        xhr.onload = function () {
            if (xhr.status === 200) {
                location.replace(SERVER + '/web/index.html');
            } else {
                fail('The server answered with error ' + xhr.status + '.');
            }
        };
        xhr.onerror = function () { fail('Can\'t reach the Jellyfin server at ' + SERVER + '.'); };
        xhr.ontimeout = xhr.onerror;
        xhr.send();
    }

    function fail(msg) {
        failed = true;
        show(msg, 'Is the PC on? Press OK to try again, or Back to close.');
        if (tries < 3) retryTimer = setTimeout(function () { if (failed) connect(); }, 4000);
    }

    document.addEventListener('keydown', function (e) {
        if (!failed) return;
        if (e.keyCode === 13) connect();
        if (e.keyCode === 10009) {
            try { tizen.application.getCurrentApplication().exit(); } catch (err) { /* desktop test */ }
        }
    });

    registerKeys();
    connect();
})();
