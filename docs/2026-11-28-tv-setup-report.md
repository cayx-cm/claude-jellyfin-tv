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
6. **Router:** done 2026-11-28 14:11 AWST (owner asked). See "Router address reservation" below.

Keep the official Jellyfin app installed until this is confirmed working.

## TizenBrew install log (2026-11-28, AWST)

- TV: Samsung QA77S90DAEXXY (2024, Tizen 8) at `192.168.0.217`, read from the TV's own `http://192.168.0.217:8001/api/v2/`.
- First tries: "Could not connect to the SDB Daemon". The TV reported `developerMode 0`. The owner turned Developer Mode on (12345 on the Apps page, Host PC IP `192.168.0.60`) and unplugged the TV; port 26101 then opened.
- Tizen 7+ needs a Samsung certificate: the owner signed in to their Samsung account in Chrome; the installer reported "device profile pushed to TV".
- Then every connect gave "ADB connection closed" (two installer windows had connected; the installer held a stale link). Fix: owner closed and reopened the installer, one window only.
- 14:33: connected, clicked Install TizenBrew, installer showed "Package installed".
- After install, TizenBrew on the TV asked for Developer Mode Host PC IP `127.0.0.1` (it drives the TV's own debug service). Set that on the TV and power-cycle. To reinstall from the PC later, set it back to `192.168.0.60` first. The owner set it with number keys (the slim remote has none and could not edit the field); after the reboot the TV reported `developerMode 1`, `developerIP 127.000.0.001` (same address as 127.0.0.1, written with padding). TizenBrew then still said "Could not connect to the SDB Daemon". Cause, from its source (`service-nextgen/service/index.js` line 51): it only accepts the exact text `127.0.0.1` or `1.0.0.127`, so the padded `127.000.0.001` fails. Fix: re-enter the boxes as `127`, `0`, `0`, `1` with no leading zeros, then hold the power button until the Samsung logo shows.
- With the IP right (TV reported exactly `127.0.0.1`), TizenBrew closed itself on launch. Per TizenBrew issue 104 (same 2024 Tizen 8 case) this is intended: it closes once and relaunches in debug mode; if it doesn't come back, open it again.
- Opening it again did not help: it keeps closing (crash loop). Matches open TizenBrew issues 234 ("Service Started loop", since May 2026, no maintainer fix) and 248 (Nov 2026, recent Samsung firmware). One user (issue 174, different TV) fixed a loop by going back to v2.0.1; another (issue 249, 2024 Tizen 8 TV) has v2.0.5 working. Installed here: v2.0.5 (latest release, 8 Mar 2026). Status at this point: blocked, owner to choose next step.
- Gotcha for next time: use one installer window; if "ADB connection closed" appears, restart the installer.

## Plan B: our own small TV app ("Jellyfin Home"), no TizenBrew

Why: TizenBrew opens a site module by navigating its own app to the site (`location.href = module.appPath`, `tizenbrew-ui/src/components/WebSocketClient.js`). Its crashing debug mode is only needed to inject scripts, and our module needs none (Jellyfin's web app picks TV layout itself when `browser.tv`, `layoutManager.js`). So a plain Tizen web app that does the same navigation gives the same result without TizenBrew.

- Source: `tizen-app/` (`config.xml`, `index.html`, `main.js`, `icon.png` from jellyfin-tizen). Package `dist/JellyfinHome.wgt` (unsigned; the TizenBrew Installer signs it with the owner's Samsung certificate when installing).
- What it does: registers the remote's media and colour keys, checks `http://192.168.0.60:8096/System/Info/Public` answers, then opens `http://192.168.0.60:8096/web/index.html`. If the server doesn't answer it says so (OK = retry, Back = close).
- App id `CxJfWebTv1.JellyfinServer`, name "Jellyfin Home", so it sits next to the official "Jellyfin" app.
- Checks on the PC: `config.xml` parses, `main.js` compiles (`node --check`), the server answers the check cross-origin (`200`, `Access-Control-Allow-Origin: *`), package lists the 4 files.
- Icon replaced with a small drawn one (4 KB) so the package (6,419 bytes, SHA-256 `B4D1B205…871E`) could be handed to the installer's file picker from the browser pane; the hash was checked in the page before handing over.
- Installed: owner set Host PC IP to `192.168.0.60` (TV reported `developerIP 192.168.0.60`), installer connected, "Select file to install" with `JellyfinHome.wgt` → "Package installed". Launching it over the TV's network API (`POST :8001/api/v2/applications/…`) timed out, so the first launch is from the TV's Apps.
- Install needs Host PC IP back on `192.168.0.60` (the TV only accepts installs from that address). After that the app doesn't need Developer Mode or TizenBrew.

## Router address reservation

So the TV always finds the server at the same address.

- Router: TP-Link Archer BE400 at `http://192.168.0.1`, Advanced > Network > DHCP Server > Address Reservation.
- Entry: `DESKTOP-BVVCMAO`, MAC `DC-56-7B-2D-D4-B5` (this PC's "Wi-Fi 2" adapter), reserved IP `192.168.0.60`, status On. Picked from the router's own connected-devices list.
- Evidence: the entry is still listed with its switch on after a full page reload; the PC still has `192.168.0.60` and `http://192.168.0.60:8096/web/` returns `200`. Nothing disconnected (the PC already had this address).
- Not changed: a firmware update notice was closed with the X, not installed.
- If the PC ever uses a different network adapter (cable, new Wi-Fi card), it gets a different MAC, so add a reservation for that one too.
- Undo: same page, Modify > delete the entry.

## Performance pass (Netflix / Prime approach)

The owner reported the app felt clunky with poor animation. A temporary diagnostic (`tests/claude-tv-diagnose.js`, public JS Injector script, Tizen only) measured frame rate on the TV and uploaded it via `ClientLog/Document` (files in `C:\ProgramData\Jellyfin\Server\log\upload_*.log`).

Fixes (theme repo, branch `tv-performance`, commit 723a314; all TV only):
- New public script `scripts/claude-tv-performance.js`: images requested at TV size (Media Bar backdrops were full 4K), no `backdrop-filter`/blur, no Media Bar zoom, no card transitions/shadows.
- `claude-mediabar-rotate.js` and `claude-library-home.js`: banner stands still while scrolled away; layout re-measured only when something changed (was every 0.4 s).

| Test (TV, 10 s slices) | Frame rate | Stutters (>50 ms) | Worst frame |
|---|---|---|---|
| v2, idle home, before | 27.2 fps | 56 / 15 s | 583 ms |
| v2, idle home, blur + zoom off | 58.3 fps | 3 | 117 ms |
| v3, browsing with remote, slices 2–5 (after) | 50.6–54.9 fps | 4–8 | 133–350 ms |
| v3, first 10 s after opening (after) | 27.5 fps | 30 | 400 ms |

Evidence: upload log `upload_Jellyfin Web_12.4.0_20261128073228_….log` (15:32 AWST); backdrop now `1920x1080 … maxWidth=1920`. Server script SHA-1s match the committed files.

Remaining: the first ~10 s after opening (page and pictures loading) still stutter. Remove the diagnostic script once tuning is done.

## Not verified

- Anything on the TV itself beyond the installer's "Package installed": the module, playback, subtitles, remote keys, sign-in staying put after a TV restart.
- How long a Tizen 7+ certificate lasts (TizenBrew's docs don't say); if TizenBrew stops opening one day, re-run the installer.
- Whether Developer Mode can be switched off afterwards without breaking TizenBrew (not stated in the docs).

## Roll back

- TV: remove the module in TizenBrew, uninstall TizenBrew from Apps, switch Developer Mode off (Apps, `12345`). Keep using the official app.
- GitHub: delete or make private the `claude-jellyfin-tv` repo (owner's call).

## Sources

- https://github.com/reisxd/TizenBrew (docs/README.md, docs/MODULES.md)
- https://github.com/reisxd/TizenBrewInstaller/releases/latest
- https://github.com/Vishkky/jellyfin-tizenbrew (idea, MIT)
