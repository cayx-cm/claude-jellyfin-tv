# 2026-11-28 Samsung TV setup: TizenBrew + claude-jellyfin-tv

All times AWST.

## What was built

- This repo: a TizenBrew "site modification" module. `package.json` points TizenBrew at `http://192.168.0.60:8096/web/` (Jellyfin on the PC, Wi-Fi address) and registers the remote's media and colour keys. `userScript.js` turns on Jellyfin's TV display mode the first time.
- Published (owner approved, 2026-11-28): public repo https://github.com/cayx-cm/claude-jellyfin-tv, commit `7ae5661`. Public because TizenBrew fetches modules from GitHub. It reveals only a private home-network address.

## Evidence

- `package.json` parses and `userScript.js` compiles (node).
- `curl http://192.168.0.60:8096/web/` → `200` (the server answers on the LAN address, not just localhost).
- Published files are readable: raw.githubusercontent.com returns the `package.json` above; `cdn.jsdelivr.net/gh/cayx-cm/claude-jellyfin-tv@main/package.json` → `200`.

## Steps for the owner (needs you at the TV and PC)

1. **PC:** download `TizenBrewInstaller-win-x64.exe` (59 MB, v1.1.3, 28 Jul 2026) from https://github.com/reisxd/TizenBrewInstaller/releases/latest. Run it.
2. **TV:** open Apps, then type `12345` on the remote's number keys (or the on-screen keypad). In the Developer Mode box, switch it On and set Host PC IP to `192.168.0.60`. OK, then restart the TV (hold the power button until it restarts, or unplug for 30 s).
3. **PC installer:** pick the TV and click Install TizenBrew. If the TV runs Tizen 7 or newer (2023+ models), it asks you to sign in to a Samsung account to create a certificate. Follow its prompts (you sign in; I don't).
4. **TV:** open TizenBrew from Apps. In its module manager, add the GitHub module `cayx-cm/claude-jellyfin-tv`.
5. Open "Jellyfin" from TizenBrew, sign in to Jellyfin as usual. You should see the rotating banner on Home and on Movies, Shows, Cartoons and Anime.
6. **Router (recommended):** reserve `192.168.0.60` for this PC (DHCP reservation), so the TV keeps finding the server.

Keep the official Jellyfin app installed until this is confirmed working.

## Not verified

- Anything on the TV itself: TizenBrew install, playback, subtitles, remote keys, sign-in staying put after a TV restart.
- How long a Tizen 7+ certificate lasts (TizenBrew's docs don't say); if TizenBrew stops opening one day, re-run the installer.
- Whether Developer Mode can be switched off afterwards without breaking TizenBrew (not stated in the docs).

## Roll back

- TV: remove the module in TizenBrew, uninstall TizenBrew from Apps, switch Developer Mode off (Apps, `12345`). Keep using the official app.
- GitHub: delete or make private the `claude-jellyfin-tv` repo (owner's call).

## Sources

- https://github.com/reisxd/TizenBrew (docs/README.md, docs/MODULES.md)
- https://github.com/reisxd/TizenBrewInstaller/releases/latest
- https://github.com/Vishkky/jellyfin-tizenbrew (idea, MIT)
