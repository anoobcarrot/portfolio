LEYLA FLACHS PORTFOLIO — MOBILE PARITY R8
=======================================

Replace these four existing files at the ROOT of your portfolio folder:
  index.html
  mobile.css
  mobile.js
  showreel-playback.js

Keep your existing assets folder, fonts, images, videos and spotify.json.
This ZIP does not contain or replace those assets.

SHOWREEL
--------
The local optimized file must have this exact path (case matters on GitHub):
  assets/showreel/Showreel-Web.mp4

If your local video has a different filename, rename it or change the
data-local-fallback attribute on BOTH portfolio-showreel videos in index.html.
Only commit the optimized file as a normal Git file if it is below 100 MiB.
For the published website to use it, the file must be included in the
deployed website, not merely present on your computer.

Phone / narrow viewport / data-saving connection:
  1. assets/showreel/Showreel-Web.mp4
  2. Existing optimized GitHub Release (showreel-phone)
  No automatic switch to the huge enhanced file.

Desktop, normal connection, published website:
  1. Existing enhanced GitHub Release (showreel-v3)
  2. Existing optimized GitHub Release (showreel-phone)
  3. assets/showreel/Showreel-Web.mp4

Local desktop preview (localhost or private LAN): also tries
  assets/showreel/Showreel.V3.mp4 first, if present.

An error or 12 seconds without forward playback progress triggers the next
source. Safari may require a fresh tap after switching to a new source;
the existing doodle play button will reappear if that happens.

What's changed:
- More Projects and Back to Top stay bare ink links, even on touch.
- Only controls that actually have the original desktop SVG button shape
  receive the mobile single-art treatment. No generic outline is invented.
- Menu social tiles use the exact artwork of the desktop floating dock.
- Category posters fit the original frame and show the original
  title/plus-minus description panel inside the card.
- The original desktop HTML, style rules, fonts, trailer/reveal animations
  and Spotify controls remain in place.
- Hidden desktop social links cannot intercept keyboard/programmatic clicks.
- Mobile file version query strings updated to r8.

TESTING:
WebKit layout checked at 320, 390, 430, 1280 CSS px.
Phone menu and category expand/collapse interaction verified; desktop
restores ordinary button styling. Source-selection and error/stall,
Safari gesture rejection, resume and retry tested using simulated events.
Actual portfolio media files were not available in this workspace.
A silent H.264 test MP4 also played successfully from the exact local
assets path in the WebKit phone-width test. That test video is not included.
The real showreel's codec, deployment and release response still need an
actual iPhone check. The local test browser could not load remote fonts,
but the portfolio's original font declarations were retained.
