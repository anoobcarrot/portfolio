LEYLA FLACHS — PORTFOLIO MOBILE / SHOWREEL PATCH

Installation
Back up the four existing files. Extract index.html, mobile.css, mobile.js and
showreel-playback.js into the root of the existing portfolio folder. Replace all
four together. Do not replace the assets folder or spotify.json.
Preview from your own local HTTP server before pushing. In Opera GX, DevTools
(Cmd+Option+I) > device toolbar (Cmd+Shift+M). Reload after changing files.

Showreel
On the live website, desktop starts with the enhanced GitHub Release; phones
and data-saving/slow connections start with the 140 MB Release. A playback
error or 10 seconds without playback progress tries the next source inside
the same player. If both versions fail, the themed play button lets the visitor
retry. No automatic downloads.

Optional LOCAL preview files (not required for the live website)
  assets/showreel/Showreel.V3.mp4      — the enhanced master
  assets/showreel/Showreel-Web.mp4     — optional optimized version
The player checks these paths in local HTTP previews, including common private
LAN addresses, and can fall back to the release URLs. Do not commit the local
video copies to GitHub Pages; use .git/info/exclude or your existing .gitignore
for untracked local copies. Keep the original video outside the repo as backup.

Validation
All JavaScript syntax parsed. Automated simulated playback tests covered
source order, source error, stall, resume position, pause, retry, navigation
and blocked autoplay. The real iPhone Safari layout and actual remote
video delivery have not been verified in this environment. Test in Opera GX
and on your phone before publishing.
