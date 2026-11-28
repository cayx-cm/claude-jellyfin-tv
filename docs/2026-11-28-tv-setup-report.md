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

Remaining after round 1: the first ~10 s after opening (page and pictures loading) still stutter.

### Round 2: proportions, top menu, banners (owner photos, 15:50–16:05 AWST)

Owner reports: no library buttons in the TV top bar; flicker between focus box and underline; rough switch to Home; oversized layout (photos: two-row top bar with Jellyfin's tab strip, clipped teal home circle, huge "My Media").

Diagnostic v4 (`upload_…20261128074957….log`, 15:49 AWST) measured the real TV: window 1920×1080, dpr 1, **root text 27px** (Jellyfin's TV mode is 125% of the browser default; the Samsung's default is ~21.6px, a PC's 16px), top bar 174px, 4 cards per row, section titles 48.6px. Scrolling inside a page was smooth (52–61 s: no slow frames); stutter came from opening pages (1.0–1.4 s long tasks), the Library home 0.4 s check (100–350 ms when it read the scroll position during page loads), and Jellyfin's own start-up bitrate test (5.6 MB).

Why earlier checks missed things: my "TV-size" browser test used 20px text, the TV 27px, so items that fitted in my test wrapped on the TV.

Fixes (theme repo `tv-performance`; all TV only, PC verified unchanged):
- Text pinned to 20px on the Samsung, so the PC test at 1920×1080 now equals the TV (checked with a simulated 27px default: still 20px).
- Netflix-style top menu (`claude-tv-library-tabs.js`): Home, Movies, Shows, Cartoons, Anime; one underline style; replaces the tab strip, back arrow, home circle, page name and "My Media" row; pages without tabs get room for it.
- Banners off on the TV (home Media Bar and the library page banner); rows as dense as Jellyfin's PC layout (5 wide / 8 posters).
- Library home no longer reads the scroll position every 0.4 s.

Checked at TV settings (1920×1080, TV mode, TV scripts, simulated Samsung text): home, Movies and Cartoons library pages, "See all" list, a show page, a season page, search. Each: top bar 134px (was 174), no stray top-bar items, menu text lined up with the rows at x=63, no content under the top bar. Remote: Down/Right through rows, Up to the menu, Left/Right along it, OK opens, Back (key code 10009) returns Home with the menu updated.

Not verified on the real TV: the owner is no longer checking the TV, and the TV app was idle (it loads new scripts only when reopened). The diagnostic stays on and uploads the real measurements the next time the app is opened; remove it after that log is read.

Data issue noticed, not changed: "Recently Added Shows" shows Frieren four times (several library entries).

### Round 3: menu selection (owner report ~16:10 AWST)

Owner: the menu sometimes starts scrolling the movies, sometimes highlights a different library, and pressing Left/Right around OK opens the neighbouring library.

TV log `upload_…20261128080620….log` (16:06 AWST): root text now 20px on the real TV (round 2 fix confirmed). Each OK caused one page change, and pages took 0.3–1.2 s of busy time to build, so remote presses queued up. The menu used Jellyfin's general focus handling, so: focus could be moved into the rows when a page finished (next Left/Right scrolled the row); after Back, focus returned to the menu item used last (looked like a different library selected); a click made from the OK key could land on whichever item had focus by then.

Fix (`claude-tv-library-tabs.js`): the menu handles its own keys. Left/Right move along it at once; OK opens the item it was pressed on, on key-down (key-made clicks ignored, pointer clicks still work); a further OK within 1.5 s waits, then the last one wins; while the remote is used on the menu, focus Jellyfin moves into the page goes back to the menu; after a page change with no key pressed, focus Jellyfin puts on another menu item moves to the open page's item; Down and Back behave as before.

Tests (TV settings in the PC browser, real TV key codes sent to the page, page focused): OK then an immediate Right and a late key-made click → the OK'd library opens, focus on the Right'd item; Jellyfin focusing a card on its own → back to the menu; Down → into the rows and stays; Back (10009) twice → previous pages with the white bar on their own items; OK, Right, OK quickly → second library opens 1.5 s later; Up → nothing. All passed. Diagnostic v5 now logs, per key, where focus ended up, to confirm on the TV at the next use.

### Round 4: library flash, card spacing, cut-off ring, menu jumps (owner report ~16:25 AWST)

Owner: opening a library shows Jellyfin's full card grid for about half a second before the library layout; thumbnails not evenly spaced; the focused card's white border is cut off (and on the PC, cards are cut off when hovered, photos).

Causes found:
- **Grid flash:** the library layout hid Jellyfin's grid only once its own data had loaded (0.3–1 s on the TV).
- **Cut-off ring / hover:** Jellyfin gives every card `contain: content`, which clips anything drawn outside the card's box. The 5% grow (hover on PC, remote focus on TV) reaches past the card's left edge, so the poster and the TV's white ring were cut flat on that side (and about 1.5 px at the top on TV). My earlier clipping checks only looked at `overflow`, so they missed it.
- **Spacing:** home rows had a 0.45em gap (about 7–9 px), library rows Jellyfin's 1.2em (18–24 px); a grown card (about 9 px a side) also covered its neighbours on the home rows.
- **Menu jumps (TV log 16:18 AWST, v5 per-key focus):** Jellyfin keeps recent pages and, on reopening one, puts focus back where it was when you left: the menu item pressed then. Open Shows, Cartoons, then Shows again → the white bar jumped to Cartoons. Up from the rows also landed on the nearest item (often Home), not the open library. After Back, focus sat on Jellyfin's hidden grid (its view button).
- **Title pages with nothing focused (found while testing):** Jellyfin opens a title page without a page-change event, so for up to 0.4 s the layout's "hide the grid" rule, aimed at every `libraryPage`, also hid the title page; Jellyfin then found nothing to focus. The TV log shows the same ("KEY 13 -> nothing | #/list").

Fixes: `claude-library-home.js` hides Jellyfin's grid from the moment a library opens (8 s safety net), aims its hiding only at `#moviesPage` / `#tvRecommendedPage`, follows Jellyfin's `viewshow` event at once, moves focus from the hidden grid to the first card, and drops the zoom class on the TV like Jellyfin's own TV cards. `cinema.css` (saved through Jellyfin's branding settings, `tests\claude-verify-save.ps1` → MATCH): `.card { contain: layout style }` (no clipping), a 1.2em gap on the home rows too, and on TV 1em of room left of the title page's Cast & Crew / More Like This rows (no side padding there, so their first card was cut too). `claude-tv-performance.js`: the focused card is drawn above its neighbours. `claude-tv-library-tabs.js`: while the remote is used on the menu, focus moved anywhere else (another menu item included) goes back to the item the remote was on; Up from the page lands on the open page's item.

Tests (PC browser at 1920×1080 with the TV settings, cards without the zoom class as on the TV, real key codes):

| Check | Result |
|---|---|
| Jellyfin grid visible while opening Movies, Cartoons, Shows, Anime, Cartoons, Home, Shows from the menu | 0 of about 200 checks each |
| Menu focus after each OK, including reopened pages | stays on the item pressed |
| Up from the rows | lands on the open library |
| Open a title from a library row (twice), a genre list, "See all", then Back | Play button / first card focused, Back → a visible card |
| Gap between cards, home and library rows | 24 px everywhere (PC: 17.8 px everywhere) |
| Focused card ring vs neighbours | 12 px clear each side, card drawn on top |
| Grown card (5%, plus the 3 px ring on TV) clipped by any box around it (`overflow` or `contain`), every card on home, two libraries, "See all", a show and a film page | PC 1100 and 1920 wide: 0 of 23–118 per page. TV: 0 after the title-page fix (was 2 per title page). Check confirmed by putting `contain: content` back: all 76 library cards flagged |
| PC (no TV settings): library banner, rows, title page, Back | unchanged |

### Round 5: row titles between rows (owner report ~16:50 AWST)

Owner: moving down through rows, the remote stops on the row's title between rows; it should go from one row's cards straight to the next.

Cause: on library pages the genre row titles ("Drama >", "Mystery >") are links that "Library home" adds, so Jellyfin's remote navigation stops on them. The home page doesn't have this: Jellyfin doesn't make its row titles links in TV mode.

Fix (`claude-library-home.js`): on TV the title links get `tabindex="-1"`, which Jellyfin's remote navigation skips; a pointer can still click them, and "See all" at the bottom stays reachable.

Tests (TV settings, real key codes): Movies and Cartoons libraries, Down through every row then Up back: card → card on every step, "See all" last; Up from the top row → the menu on the open library. Home page: card → card (already). PC (no TV settings): all 4 title links still reachable with the keyboard.

### Round 6: efficiency review (owner request ~17:00 AWST)

Owner: "review all changes we've made, the scripts we've created, ensure everything is efficient and smart." Full write-up: [claude-jellyfin-theme/docs/2026-11-28-efficiency-review-report.md](file:///E:/10-projects/claude-jellyfin-theme/docs/2026-11-28-efficiency-review-report.md).

TV log 16:56 AWST confirmed home rows go card to card and the menu stays put. It also showed the library layout's check taking 816 ms once when opening Movies, and the banner timer 199 ms once; both are reduced (see the report). "TV diagnose (temporary)" is now switched off in JS Injector: it wrapped timers and watched the page on every TV session.

### Round 7: Jellyfin Home 1.0.1, TizenBrew removed (owner request ~17:15 AWST)

Owner: remove TizenBrew; keep Developer Mode on; the address is reserved; reinstall the app with the review's fixes.

- **App 1.0.1** (`tizen-app/main.js`, `config.xml`): OK during the automatic retry no longer starts a second check alongside it; unused `network.public` permission removed; version 1.0.0 → 1.0.1. `node --check` passes; `config.xml` parses (version 1.0.1). Package `dist/JellyfinHome.wgt` 6,486 bytes, SHA-256 `298E2429…B4A2CF`, checked again in the installer page before each install.
- **Blocked once:** claude-guard refused my starting the TizenBrew Installer (owner-only); the owner opened it.
- **Installer link stuck:** a closed browser-pane tab still held the installer's TV link ("ADB connection closed"), then the TV refused connections ("Could not connect to the SDB Daemon") although it reported `developerMode 1`, `developerIP 192.168.0.60` and port 26101 open. Fixed by the owner reopening the installer and restarting the TV (power button held).
- **Certificate:** the installer made a new Samsung certificate (Chrome's existing Samsung sign-in completed by itself: "Certificate creation was successful"). The TV refused the update: `install failed[118, -11], reason: Author certificate not match`. The owner deleted Jellyfin Home 1.0.0 on the TV; 1.0.1 then installed: `Resigning package → Parsing package → Installing package → Package installed` with no error. A second install over it gave the same clean sequence in 1.2 s, so updates with this certificate work.
- **TizenBrew:** the owner deletes it on the TV (there's no remote uninstall: the installer has none and the TV's network API doesn't answer app requests).
- Not verified by me: the app opening on the TV and Jellyfin sign-in (owner signs in once, as the app's data went with 1.0.0).

### Round 8: own icon (owner request ~17:45 AWST)

Owner: use the Jellyfin icon, but purple and red instead of purple and blue, to tell it apart from the official app.

- Icon: Jellyfin's logo (512×512, from jellyfin-tizen, in commit `13f6d93`) recoloured by [tools/recolor-icon.ps1](../tools/recolor-icon.ps1): fits where each pixel sits on the purple → blue gradient (from 95,465 solid gradient pixels), separates any white mixed in at the edges, and swaps only the gradient colour to purple → `#c8202f`. White ring, edges and transparency unchanged (checked by eye).
- Jellyfin Home 1.0.2: package 38,190 bytes, SHA-256 `FA5E4DEE…430CE5`. Handed to the installer page from a temporary local file server (127.0.0.1 only, stopped afterwards) instead of pasting it, and its hash checked in the page.
- Installer link stuck again after I closed its page while connected ("ADB connection closed", then "Could not connect to the SDB Daemon"); the owner reopened the installer and restarted the TV.
- The reopened installer asked for the Samsung sign-in again (completed by itself in Chrome), then: `Resigning package → Parsing package → Installing package → Package installed` in 3.6 s, no error, over 1.0.1. So the certificate stays the same across sign-ins and updates keep the Jellyfin sign-in.
- Not verified by me: the icon as it appears on the TV.

### Round 9: icon as a tile (owner photo ~17:50 AWST)

Owner photo: the bare logo was too big and out of place next to the other apps' tiles. Owner: "let me review before you push new icons. generate 4 options."

- Four 512 px tile options ([tools/icon-options.ps1](../tools/icon-options.ps1)): dark tile + logo; purple-red tile + white logo; dark tile + logo + "Home"; wine tile with logo and "Home" side by side. The owner picked 3.
- 1.0.3 (option 3 at 512 px) installed; owner: "very sharp and pixelated compared to the jellyfin logo". Samsung's design page lists only store artwork sizes (1920×1080, 512×423), nothing for the on-device icon. Likely cause: the TV shrinks a 512 px icon to a ~180–250 px tile in one rough step.
- 1.0.4: the same tile drawn directly at 256 px ([tools/icon-tile.ps1](../tools/icon-tile.ps1)). Package 13,575 bytes, SHA-256 `1B84C300…955B93`. Installed over 1.0.3: `Resigning package → Parsing package → Installing package → Package installed`, no error. Owner checked it on the TV: "Looks good".
- The installer asks for the Samsung sign-in again for most installs; once Chrome's Samsung session expired (owner signed in), and once the installer restarted itself right after a sign-in (17:54 AWST) and forgot it.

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
