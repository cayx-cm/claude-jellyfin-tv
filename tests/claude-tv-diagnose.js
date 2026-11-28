// TEMPORARY diagnostic (JS Injector, public). Runs only on the Samsung TV (user agent contains "Tizen").
// v3: measure only. 60 s in 10 s slices: frame rate, stutters (>50 ms frames), remote key presses, page.
// Also reports the Media Bar backdrop size actually loaded. Uploads via Jellyfin's client-log endpoint.
(function () {
    if (navigator.userAgent.indexOf('Tizen') === -1) return;
    var t0 = Date.now(), log = [], keys = 0;
    function add(m) { if (log.length < 400) log.push(((Date.now() - t0) / 1000).toFixed(1) + 's ' + m); }
    window.addEventListener('error', function (e) {
        var t = e.target;
        if (t && t !== window && (t.src || t.href)) add('LOADFAIL ' + (t.src || t.href));
        else add('ERROR ' + e.message + ' @ ' + e.filename + ':' + e.lineno);
    }, true);
    document.addEventListener('keydown', function () { keys++; }, true);

    function slice(n) {
        var frames = 0, long = 0, worst = 0, k0 = keys, last = performance.now(), start = last;
        function tick(now) {
            var dt = now - last; last = now; frames++;
            if (dt > 50) long++;
            if (dt > worst) worst = dt;
            if (now - start < 10000) { requestAnimationFrame(tick); return; }
            add('SLICE ' + n + ': ' + (frames * 1000 / (now - start)).toFixed(1) + ' fps, stutters ' + long +
                ', worst ' + worst.toFixed(0) + ' ms, keys ' + (keys - k0) + ', page ' + location.hash.split('?')[0] +
                ', lite ' + document.documentElement.classList.contains('tv-lite'));
            if (n < 6) slice(n + 1); else send();
        }
        requestAnimationFrame(tick);
    }
    function send() {
        var bd = document.querySelector('#slides-container img.backdrop');
        add('mediabar backdrop ' + (bd ? bd.naturalWidth + 'x' + bd.naturalHeight + ' ' + bd.currentSrc.split('?')[1] : 'none'));
        var ac = window.ApiClient, token = ac && ac.accessToken && ac.accessToken();
        if (!token) { setTimeout(send, 10000); return; }
        var x = new XMLHttpRequest();
        x.open('POST', ac.getUrl('ClientLog/Document'), true);
        x.setRequestHeader('Content-Type', 'text/plain');
        x.setRequestHeader('Authorization', 'MediaBrowser Token="' + token + '"');
        x.send('UA: ' + navigator.userAgent + '\n' + log.join('\n') + '\n');
    }
    setTimeout(function () { add('start, page ' + location.hash.split('?')[0]); slice(1); }, 5000);
})();
