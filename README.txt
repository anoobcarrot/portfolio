LEYLA FLACHS PORTFOLIO — INTERACTIONS R12
=========================================

Built on R11. If R11 is already installed, replace only index.html and
portfolio-interactions.css. For a complete update, copy all SIX files
to the ROOT of the existing portfolio folder, replacing existing files:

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
Every player-avatar dialogue (including the opening and navigation
greetings) displays the same small thought icon alongside the text.
It is removed after the dialogue ends and recreated for the next line.
The thought pose remains exclusive to the Thoughts action.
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
spotify.json is unchanged. Restored the previous R8 Spotify behavior
at the user's request. The official embed is below Currently Listening
to..., becomes visible when the custom play button is pressed, and
remains visible while playback is active. It is hidden on Stop. There
is no floating native-player popup. The original lazy loading and
desktop control behavior are restored. Phone users may need to tap
the Spotify player's own Play control after opening it.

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
All inline JavaScript syntax checks passed. WebKit tested every dialogue
emote (walk, wave, dance, cheer, rest, think) at 390x844 and 1440x900.
The icon stays beside the text, appears exactly once, and is removed
after dialogue ends, with no JavaScript errors in the test.
Spotify and other R11 features were not modified.
