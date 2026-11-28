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

Version 1.0.1 (2026-11-28), from the efficiency review:

- `main.js`: pressing OK during the 4 s automatic retry no longer starts a second check alongside it (the timed retry is cancelled).
- `config.xml`: dropped the unused `network.public` permission (`internet` covers the page).

Icon (1.0.4, owner-approved on the TV 2026-11-28): a dark rounded tile like the other TV apps, the Jellyfin logo recoloured purple → red (the theme's `#c8202f` in place of Jellyfin's blue), and "Home" under it, so it stands apart from the official Jellyfin app. 256 × 256 px: at 512 px the TV's own shrinking made the edges jagged. Rebuild it with Windows PowerShell:

- Logo: [tools/recolor-icon.ps1](tools/recolor-icon.ps1) from the original logo in commit `13f6d93` → [tools/logo-purple-red.png](tools/logo-purple-red.png).
- Tile: `powershell.exe -File tools\icon-tile.ps1 -Logo tools\logo-purple-red.png -Out tizen-app\icon.png -Size 256`.
- The four options the owner chose from: [tools/icon-options.ps1](tools/icon-options.ps1).

Check a new icon on the TV before pushing it (owner rule).

Updating: the TV only accepts a new version over the old one if the same Samsung certificate signs it. The installer made a new certificate on 2026-11-28 (the first one was gone), so 1.0.0 had to be deleted on the TV before 1.0.1 would install ("Author certificate not match"), and Jellyfin needed signing in again. Installing 1.0.1 a second time over itself then worked, so later updates with this certificate install over the top (confirmed: 1.0.2 installed over 1.0.1, even after reopening the installer and signing in to Samsung again). If the installer ever makes a new certificate again, delete the app on the TV first.

Install steps that worked (2026-11-28): owner opens `TizenBrewInstaller-win-x64.exe` (one window only); in Chrome, `http://localhost:8091/ui/dist/index.html/desktop`, TV IP `192.168.0.217`, Enter; "Select file to install" with the `.wgt`; if it says "Resigning required", sign in to Samsung (an already signed-in Chrome completes by itself), then install again. "ADB connection closed" or "Could not connect to the SDB Daemon": close and reopen the installer, and restart the TV by holding the power button until the Samsung logo. This happens when the installer's page is closed while it's connected, so leave that page open until you close the installer itself.

## Add to the TV (TizenBrew module)

1. TizenBrew installed on the TV (see its guide).
2. In TizenBrew: Module Manager > Add GitHub module > `cayx-cm/claude-jellyfin-tv`.
3. Open "Jellyfin" from TizenBrew and sign in.

## Change the server address

Edit `websiteURL` in `package.json`, push, then in TizenBrew remove and add the module again. The PC running Jellyfin should keep a fixed address (a DHCP reservation in the router).

## Remove

Module Manager > remove the module. To remove TizenBrew itself, uninstall it from the TV's Apps like any other app.

Built from the idea in [Vishkky/jellyfin-tizenbrew](https://github.com/Vishkky/jellyfin-tizenbrew) (MIT).
