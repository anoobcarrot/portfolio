LEYLA FLACHS PORTFOLIO — INTERACTIONS R9
=========================================

Built on the tested R8 mobile parity release. Copy all SIX files to the
ROOT of the existing portfolio folder, replacing the four older files
and adding the two new portfolio-interactions files:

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
Thoughts shows an original hand-drawn thought cloud.
Dance shows the same floating music notes used by Spotify, even when
music is not playing. The existing avatar remains unchanged.
Hobby clip thumbnails and popup controls have a new hand-drawn play stamp;
the showreel's circular button is untouched. Animation tabs share the
actual Games contribution tab styling and selected state.
Hobbies' non-looping clips keep native media controls and require a play tap.
Pixel animations continue to autoplay muted and loop when supported.

SPOTIFY
-------
spotify.json is unchanged. The controller now prepares once configuration
loads, without starting audio. The first click calls playback on the
already-ready controller. A very early tap queues the request instead.
Safari/Spotify can still restrict playback; if they do, the visible native
Spotify embed remains available. There is no attempt to bypass its rules.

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
WebKit at 390 CSS pixels and resized to desktop 1280. Live avatar canvas,
six category controls, gallery selection, locked preview/save, manual
dance while Spotify is off, thought icon, hobby tab selection/identical
SVG and font on phone and desktop, nested lock/unlock, drawer scrolling,
silent sample video readiness and looping. Spotify first-tap tested using
a simulated controller (not the live Spotify account). Actual user assets,
remote fonts and real iPhone Safari were not available in the test browser.
