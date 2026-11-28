# claude-jellyfin-tv

A [TizenBrew](https://github.com/reisxd/TizenBrew) module that opens our Jellyfin server's own web app full screen on a Samsung TV. The official Samsung app ships its own copy of Jellyfin, so server add-ons (Media Bar, Home Screen Sections, JavaScript Injector scripts) never load there. Through this module they do, exactly as in a browser.

- Server: `http://192.168.0.60:8096/web/` (`websiteURL` in `package.json`).
- `userScript.js` only switches Jellyfin to TV display mode on first start.
- Remote: arrows, OK and Back work as in the Jellyfin app; media keys and the four colour keys are passed to Jellyfin.

## Jellyfin Home app (what the TV uses now)

The TV runs our own small app, "Jellyfin Home", instead of the TizenBrew module below. It opens the same server page full screen.

- Source: [tizen-app](tizen-app/) (`config.xml`, `index.html`, `main.js`, `icon.png`). Package: [dist/JellyfinHome.wgt](dist/JellyfinHome.wgt), unsigned; the TizenBrew Installer signs it with the owner's Samsung certificate.
- Install: Developer Mode on with Host PC IP `192.168.0.60`, then in the TizenBrew Installer "Select file to install" > `JellyfinHome.wgt`. Steps and evidence: [docs/2026-11-28-tv-setup-report.md](docs/2026-11-28-tv-setup-report.md).
- If the server can't be reached it shows a message and retries up to 3 times (OK retries, Back closes).

To fix at the next reinstall (small, not worth a reinstall on their own; found in the 2026-11-28 review):

- `main.js` `fail()`: pressing OK during the 4 s retry wait starts a second attempt alongside the timed one. Keep the timer and `clearTimeout` it in `connect()`.
- `config.xml`: the `network.public` privilege isn't used (`internet` covers the page). Remove it.

## Add to the TV (TizenBrew module)

1. TizenBrew installed on the TV (see its guide).
2. In TizenBrew: Module Manager > Add GitHub module > `cayx-cm/claude-jellyfin-tv`.
3. Open "Jellyfin" from TizenBrew and sign in.

## Change the server address

Edit `websiteURL` in `package.json`, push, then in TizenBrew remove and add the module again. The PC running Jellyfin should keep a fixed address (a DHCP reservation in the router).

## Remove

Module Manager > remove the module. To remove TizenBrew itself, uninstall it from the TV's Apps like any other app.

Built from the idea in [Vishkky/jellyfin-tizenbrew](https://github.com/Vishkky/jellyfin-tizenbrew) (MIT).
