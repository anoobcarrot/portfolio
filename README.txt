LEYLA FLACHS PORTFOLIO — INTERACTIONS R10
=========================================

Built on R9, with targeted fixes and no general layout redesign. Copy
all SIX files to the ROOT of the existing portfolio folder, replacing
the existing files:

  index.html
  mobile.css
  mobile.js
  showreel-playback.js
  portfolio-interactions.css
  portfolio-interactions.js

Keep assets/ and spotify.json, fonts, existing videos, images and other files.
The ZIP does not contain or replace them. No GitHub files are pushed.

CREATOR
-------
The existing "Edit character" buttons in the Adventure Journal / Map
open the redesigned creator. The original name input remains. Category
arrow buttons cycle options and show the large live character preview.
Click the current value to browse that category's options. The full
gallery appears directly below that category. Click a thumbnail to
select it. Locked rewards can be tried on visually but cannot be saved
until unlocked. Outfit colour is fixed for special characters, as before.
Save uses the existing leyla-adventure-v2 storage key and all unlock rules.

AVATAR / HOBBIES
----------------
Thoughts shows the existing hand-drawn thought cloud in a reserved
space beside, rather than on top of, the dialogue text.
Equipping an unlocked accessory updates the actual character canvas
immediately; the accessory-only preview remains separate.
The footer heart burst uses the same SVG heart and sparkle on desktop
and mobile, avoiding operating-system emoji substitutions.
Dance shows the same floating music notes used by Spotify, even when
music is not playing. The existing avatar remains unchanged.
Hobby clip thumbnails and popup controls have a new hand-drawn play stamp;
the showreel's circular button is untouched. Animation tabs share the
actual Games contribution tab styling and selected state.
Hobbies' non-looping clips keep native media controls and require a play tap.
Pixel animations continue to autoplay muted and loop when supported.

SPOTIFY
-------
spotify.json is unchanged. The first tap calls Spotify's prewarmed
controller directly. The play/pause and dancing states only indicate
playback after Spotify reports actual timeline progress. Buffering or
a frozen position triggers an official Spotify player with its native
controls. That player is mounted outside the route-specific section,
so it can be used regardless of which page is open. If the API cannot
load, an official iframe and Open in Spotify link remain available.
Safari and Spotify can still require a direct tap on the official
player and can limit available playback. No restrictions are bypassed.

POPUPS
------
Game project drawers, nested contribution popups, document/hobby dialogs,
and the adventure dialog share a background scroll lock. Scrolling remains
inside the active panel, and the page returns to its saved scroll position
after closing the final popup. Original paper animations are retained.

SHOWREEL
--------
Unchanged from R8: phones/slow links try
assets/showreel/Showreel-Web.mp4 and then the optimized GitHub Release,
never automatically escalating to the large enhanced version.
Normal desktop starts with the enhanced release and then optimized fallbacks.
If testing locally, keep the exact case-sensitive optimized filename above.

TESTED
------
WebKit at a 390 x 844 CSS-pixel viewport, then desktop 1440 x 900:
- Thought icon and dialogue bounds are separate at both widths.
- Equipping and swapping accessories changes the main canvas and
  saved accessory, and preserves the separate wardrobe preview.
- Exactly 22 SVG particles render in the footer heart burst at both widths.
- Simulated Spotify controller: initial play request, buffering, no false
  playing state while stalled, official player fallback, confirmed timeline
  progress, pause, resume, and stop all pass.
- No JavaScript errors in the test. All JavaScript syntax checks passed.
Actual user assets, remote fonts, Spotify audio/authentication and a
physical iPhone were not available in the local test environment.
