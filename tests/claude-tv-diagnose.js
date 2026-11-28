// TEMPORARY diagnostic (JS Injector, public). Runs only on the Samsung TV (user agent contains "Tizen").
// v2: measures frame rate for 15 s as-is, then 15 s with "TV light mode" on (no blur, no banner zoom,
// no card animations), keeps light mode on, and uploads the numbers through Jellyfin's client-log endpoint.
(function () {
    if (navigator.userAgent.indexOf('Tizen') === -1) return;
    var t0 = Date.now();
    var log = [];
    function add(m) { if (log.length < 400) log.push(((Date.now() - t0) / 1000).toFixed(1) + 's ' + m); }
    function str(a) { try { return typeof a === 'string' ? a : (a && (a.stack || a.message)) || JSON.stringify(a); } catch (e) { return String(a); } }
    window.addEventListener('error', function (e) {
        var t = e.target;
        if (t && t !== window && (t.src || t.href)) add('LOADFAIL ' + (t.src || t.href));
        else add('ERROR ' + e.message + ' @ ' + e.filename + ':' + e.lineno);
    }, true);
    window.addEventListener('unhandledrejection', function (e) { add('REJECT ' + str(e.reason)); });

    var LITE_CSS = [
        'html.tv-lite *, html.tv-lite *::before, html.tv-lite *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
        'html.tv-lite #slides-container, html.tv-lite #slides-container * { filter: none !important; animation: none !important; }',
        'html.tv-lite .card, html.tv-lite .cardBox, html.tv-lite .cardScalable, html.tv-lite .cardImageContainer, html.tv-lite .cardOverlayContainer { transition: none !important; }',
        'html.tv-lite .card:not(:focus) .cardScalable { box-shadow: none !important; }'
    ].join('\n');
    function lite(on) {
        var el = document.getElementById('claude-tv-lite');
        if (on && !el) { el = document.createElement('style'); el.id = 'claude-tv-lite'; el.textContent = LITE_CSS; document.head.appendChild(el); }
        document.documentElement.classList.toggle('tv-lite', on);
        try { if (window.slideshowPure && window.slideshowPure.CONFIG) window.slideshowPure.CONFIG.slideAnimationEnabled = !on; } catch (e) {}
    }

    // Frame-rate sampler: counts frames and long frames (>50 ms = visibly janky) in a window.
    function measure(label, ms, done) {
        var frames = 0, long = 0, worst = 0, last = performance.now(), start = last;
        function tick(now) {
            var dt = now - last; last = now; frames++;
            if (dt > 50) long++;
            if (dt > worst) worst = dt;
            if (now - start < ms) requestAnimationFrame(tick);
            else {
                add('FPS ' + label + ': avg ' + (frames * 1000 / (now - start)).toFixed(1) + ' fps, long frames (>50ms) ' + long + ', worst ' + worst.toFixed(0) + ' ms, page ' + location.hash);
                done();
            }
        }
        requestAnimationFrame(tick);
    }

    function send() {
        var ac = window.ApiClient;
        var token = ac && ac.accessToken && ac.accessToken();
        if (!token) { add('waiting for sign-in'); setTimeout(send, 10000); return; }
        var body = 'UA: ' + navigator.userAgent + '\n' + log.join('\n') + '\n';
        var x = new XMLHttpRequest();
        x.open('POST', ac.getUrl('ClientLog/Document'), true);
        x.setRequestHeader('Content-Type', 'text/plain');
        x.setRequestHeader('Authorization', 'MediaBrowser Token="' + token + '"');
        x.send(body);
    }

    setTimeout(function () {
        add('mediabar=' + !!document.getElementById('slides-container') + ' hash=' + location.hash);
        measure('normal', 15000, function () {
            lite(true);
            add('light mode ON');
            setTimeout(function () {
                measure('light', 15000, send);
            }, 1000);
        });
    }, 6000);
})();
