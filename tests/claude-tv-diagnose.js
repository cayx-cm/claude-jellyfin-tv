// TEMPORARY diagnostic (JS Injector, public). Runs only on the Samsung TV (user agent contains "Tizen").
// v5: keys log where focus went. v4: (a) the TV's real screen size and layout, so the page can be rebuilt at exactly that size on the PC;
//     (b) what was running at each stutter: every slow frame (>50 ms) with its time, long tasks, slow timers,
//         downloads finishing, banner slide changes, running animations.
// 60 s in 10 s slices, then one upload via Jellyfin's client-log endpoint.
(function () {
    if (navigator.userAgent.indexOf('Tizen') === -1) return;
    var t0 = performance.now(), log = [], keys = 0;
    function now() { return ((performance.now() - t0) / 1000).toFixed(2); }
    function add(m) { if (log.length < 700) log.push(now() + 's ' + m); }
    function short(u) { return String(u).replace(/^https?:\/\/[^/]+/, '').slice(0, 90); }

    window.addEventListener('error', function (e) {
        var t = e.target;
        if (t && t !== window && (t.src || t.href)) add('LOADFAIL ' + short(t.src || t.href));
        else add('ERROR ' + e.message + ' @ ' + short(e.filename) + ':' + e.lineno);
    }, true);
    // v5: each key with where the remote's focus ended up and the page (to check the TV menu behaviour).
    function focusName() {
        var a = document.activeElement;
        if (!a || a === document.body) return 'nothing';
        if (a.closest && a.closest('#claude-tvnav')) return 'menu:' + a.textContent;
        return String(a.className || a.tagName).split(' ')[0] + (a.textContent ? ':' + a.textContent.trim().slice(0, 20) : '');
    }
    document.addEventListener('keydown', function (e) {
        keys++;
        var code = e.keyCode;
        setTimeout(function () { add('KEY ' + code + ' -> ' + focusName() + ' | ' + location.hash.split('?')[0]); }, 250);
    }, true);
    window.addEventListener('hashchange', function () { add('PAGE ' + location.hash.split('&')[0].slice(0, 60)); });

    // Slow timers: wrap setTimeout / setInterval so any callback over 20 ms is named.
    ['setTimeout', 'setInterval'].forEach(function (name) {
        var orig = window[name];
        window[name] = function (fn, ms) {
            if (typeof fn !== 'function') return orig.apply(window, arguments);
            var args = [].slice.call(arguments, 2);
            var wrapped = function () {
                var a = performance.now();
                try { return fn.apply(this, args); } finally {
                    var d = performance.now() - a;
                    if (d > 20) add('TIMER ' + name + '(' + ms + ') ' + d.toFixed(0) + ' ms: ' + String(fn).replace(/\s+/g, ' ').slice(0, 80));
                }
            };
            return orig.call(window, wrapped, ms);
        };
    });

    try {
        new PerformanceObserver(function (l) {
            l.getEntries().forEach(function (e) {
                var a = e.attribution && e.attribution[0];
                add('LONGTASK at ' + ((e.startTime - t0) / 1000).toFixed(2) + 's ' + e.duration.toFixed(0) + ' ms' +
                    (a && a.containerSrc ? ' ' + short(a.containerSrc) : ''));
            });
        }).observe({ entryTypes: ['longtask'] });
    } catch (e) { add('no longtask observer'); }
    try {
        new PerformanceObserver(function (l) {
            l.getEntries().forEach(function (e) {
                add('LOADED ' + e.initiatorType + ' ' + e.duration.toFixed(0) + ' ms ' + (e.transferSize || 0) + ' B ' + short(e.name));
            });
        }).observe({ entryTypes: ['resource'] });
    } catch (e) { add('no resource observer'); }

    function rect(sel) {
        var el = document.querySelector(sel);
        if (!el) return sel + ' none';
        var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        return sel + ' ' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' font ' + cs.fontSize;
    }
    function geometry(why) {
        var vv = window.visualViewport;
        add('GEOMETRY (' + why + ') page ' + location.hash.split('?')[0] +
            ' | window ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio +
            ' | screen ' + screen.width + 'x' + screen.height + ' avail ' + screen.availWidth + 'x' + screen.availHeight +
            ' | outer ' + outerWidth + 'x' + outerHeight + (vv ? ' | visualViewport ' + vv.width + 'x' + vv.height + ' scale ' + vv.scale : '') +
            ' | html class "' + document.documentElement.className + '" root font ' + getComputedStyle(document.documentElement).fontSize +
            ' | layout ' + (window.layoutManager ? (layoutManager.tv ? 'tv' : layoutManager.mobile ? 'mobile' : 'desktop') : '?') +
            ' | elements ' + document.getElementsByTagName('*').length + ' imgs ' + document.images.length);
        ['.skinHeader', '#slides-container', '#slides-container .logo-container', '.homeSectionsContainer',
            '.verticalSection .sectionTitle', '.verticalSection .card', '.verticalSection .cardText',
            '#claude-libhome', '.mainDrawer'].forEach(function (s) { add('  ' + rect(s)); });
        var row = document.querySelector('.verticalSection .itemsContainer');
        if (row) {
            var cards = [].slice.call(row.querySelectorAll('.card')), seen = cards.filter(function (c) {
                var r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1;
            });
            add('  first row: ' + cards.length + ' cards, ' + seen.length + ' fully on screen');
        }
        if (document.getAnimations) {
            var anims = document.getAnimations().filter(function (a) { return a.playState === 'running'; });
            add('  running animations ' + anims.length + ': ' + anims.slice(0, 12).map(function (a) {
                var el = a.effect && a.effect.target;
                return (a.animationName || a.transitionProperty || 'anim') + '@' + (el ? (el.id ? '#' + el.id : el.className && String(el.className).split(' ')[0]) : '?') +
                    (a.effect && a.effect.getTiming && a.effect.getTiming().iterations === Infinity ? '(loop)' : '');
            }).join(', '));
        }
    }
    window.addEventListener('hashchange', function () { setTimeout(function () { geometry('page change'); }, 3000); });

    var lastSlide = null;
    function slice(n) {
        var frames = 0, long = 0, worst = 0, k0 = keys, last = performance.now(), start = last;
        function tick(t) {
            var dt = t - last; last = t; frames++;
            if (dt > 50) { long++; add('SLOW FRAME ' + dt.toFixed(0) + ' ms'); }
            if (dt > worst) worst = dt;
            var sp = window.slideshowPure, i = sp && sp.STATE && sp.STATE.slideshow && sp.STATE.slideshow.currentSlideIndex;
            if (i !== undefined && i !== lastSlide) { if (lastSlide !== null) add('SLIDE -> ' + i); lastSlide = i; }
            if (t - start < 10000) { requestAnimationFrame(tick); return; }
            add('SLICE ' + n + ': ' + (frames * 1000 / (t - start)).toFixed(1) + ' fps, stutters ' + long +
                ', worst ' + worst.toFixed(0) + ' ms, keys ' + (keys - k0) + ', page ' + location.hash.split('?')[0]);
            if (n < 6) slice(n + 1); else send();
        }
        requestAnimationFrame(tick);
    }
    function send() {
        geometry('end');
        var ac = window.ApiClient, token = ac && ac.accessToken && ac.accessToken();
        if (!token) { setTimeout(send, 10000); return; }
        var x = new XMLHttpRequest();
        x.open('POST', ac.getUrl('ClientLog/Document'), true);
        x.setRequestHeader('Content-Type', 'text/plain');
        x.setRequestHeader('Authorization', 'MediaBrowser Token="' + token + '"');
        x.send('UA: ' + navigator.userAgent + '\n' + log.join('\n') + '\n');
    }
    setTimeout(function () { geometry('start'); slice(1); }, 5000);
})();
