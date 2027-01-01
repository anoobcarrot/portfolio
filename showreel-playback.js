/* One showreel controller for both original players. A phone never requests
   the enhanced file automatically. Local assets also work on the live site. */
(() => {
  'use strict';
  const web = 'https://github.com/anoobcarrot/portfolio/releases/download/showreel-phone/Showreel-Web.mp4';
  const localEnhanced = 'assets/showreel/Showreel.V3.mp4';
  const localPreview = /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\..*|10\..*|172\.(1[6-9]|2\d|3[01])\..*)$/.test(location.hostname);
  const phone = () =>
    matchMedia('(max-width: 800px)').matches ||
    /iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent || '') ||
    (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches &&
      Math.min(screen.width, screen.height) <= 650);
  const preferSmall = () => phone() || navigator.connection?.saveData ||
      ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
  for (const video of document.querySelectorAll('video.portfolio-showreel')) {
    const frame = video.closest('.showreel-frame');
    const button = frame?.querySelector('.reel-play');
    if (!frame || !button || !video.dataset.enhancedSrc) continue;
    const enhanced = {url: video.dataset.enhancedSrc, label:'enhanced'};
    const local = {url: video.dataset.localFallback || 'assets/showreel/Showreel-Web.mp4', label:'local optimized'};
    const remote = {url:web, label:'web optimized'};
    const status = document.createElement('p');
    status.className = 'reel-status';
    status.setAttribute('role','status');
    status.hidden = true;
    frame.after(status);
    video.playsInline = true;
    video.setAttribute('webkit-playsinline','');
    video.preload = 'none';
    let choices = [], index = -1, generation = 0, phase = 'idle';
    let active = false, needsGesture = false, watchdog = 0;
    let lastProgress = 0, lastPosition = 0, resumeAt = 0;
    function sources() {
      if (preferSmall()) return [local, remote]; // never escalate to large file on a phone/slow link
      return localPreview
        ? [{url:localEnhanced,label:'local enhanced'}, enhanced, remote, local]
        : [enhanced, remote, local];
    }
    function say(message='') { status.textContent = message; status.hidden = !message; }
    function sync() {
      button.hidden = active && !needsGesture;
      button.setAttribute('aria-label',phase==='failed'?'Retry showreel':video.ended?'Replay showreel':needsGesture?'Continue showreel':video.currentTime>0?'Resume showreel':'Play showreel');
      video.controls = index >= 0 && phase !== 'failed';
    }
    function stopWatch() { clearInterval(watchdog); watchdog = 0; }
    function progress() { lastPosition = video.currentTime || 0; lastProgress = performance.now(); }
    function watch() {
      stopWatch(); progress();
      watchdog = setInterval(() => {
        if (!active || document.hidden || !frame.getClientRects().length) { progress(); return; }
        if (needsGesture && video.readyState >= 2) { progress(); return; }
        if (Math.abs((video.currentTime || 0)-lastPosition) > .05) progress();
        if (performance.now()-lastProgress >= 12000) advance();
      }, 500);
    }
    function failed() {
      ++generation; active = false; phase = 'failed'; needsGesture = false;
      stopWatch(); video.pause();
      say('The showreel could not be loaded. Tap play to retry.'); sync();
    }
    function rejected(error, token) {
      if (token !== generation || !active) return;
      if (error?.name === 'AbortError') return; // interrupted by source switch or navigation
      if (error?.name === 'NotAllowedError') {
        // Safari may require a new tap after changing src. Still watch the
        // source until ready; a missing/unplayable fallback must advance.
        needsGesture = true;
        say('Tap play to continue the ' + choices[index].label + ' version.');
        sync(); return;
      }
      advance();
    }
    function play(token) {
      try {
        const promise = video.play();
        promise?.catch(error => rejected(error,token));
      } catch(error) { rejected(error,token); }
    }
    function select(next) {
      if (next >= choices.length) { failed(); return; }
      const choice = choices[next];
      const token = ++generation;
      index = next; phase = 'loading'; active = true; needsGesture = false;
      stopWatch();
      video.dataset.reelQuality = choice.label;
      say((next === 0 ? 'Loading the ' : 'Trying the ') + choice.label + ' version…');
      video.src = choice.url;
      video.load();
      sync(); watch(); play(token);
    }
    function advance() {
      if (!active || phase==='failed') return;
      resumeAt = Math.max(resumeAt,video.currentTime || 0);
      select(index+1);
    }
    function start() {
      // Re-evaluate device policy on each new play session, including a
      // desktop resized into a narrow preview before it plays the reel.
      const nextChoices = sources();
      const chosen = choices[index];
      const allowed = chosen && nextChoices.some(s=>s.url===chosen.url);
      if (phase==='failed' || index<0 || video.error || !allowed) {
        choices = nextChoices; resumeAt = 0; select(0); return;
      }
      if (video.ended) { try { video.currentTime=0; } catch {} }
      active=true; needsGesture=false; phase='loading';
      sync(); watch(); play(generation);
    }
    button.addEventListener('click',start);
    video.addEventListener('loadedmetadata',() => {
      if (resumeAt>0 && Number.isFinite(video.duration)) {
        try { video.currentTime=Math.min(resumeAt,Math.max(0,video.duration-.1)); } catch {}
        resumeAt=0;
      }
      progress();
    });
    video.addEventListener('loadeddata',progress);
    video.addEventListener('canplay',progress);
    video.addEventListener('play',() => {
      if (phase==='failed') return;
      active=true; needsGesture=false; sync(); if (!watchdog) watch();
    });
    video.addEventListener('playing',() => {
      if (phase==='failed' || !active) return;
      phase='playing'; needsGesture=false; progress(); say(); sync();
    });
    video.addEventListener('timeupdate',()=> {
      if (Math.abs((video.currentTime||0)-lastPosition)>.05) progress();
    });
    video.addEventListener('seeking',progress);
    video.addEventListener('seeked',progress);
    video.addEventListener('pause',() => {
      if (phase==='loading' || phase==='failed' || !video.paused) return;
      active=false; phase='paused'; needsGesture=false; stopWatch(); sync();
    });
    video.addEventListener('ended',() => {
      active=false; phase='paused'; needsGesture=false; stopWatch(); say(); sync();
    });
    video.addEventListener('error',() => {
      if (active && video.error) advance();
    });
    addEventListener('hashchange',() => {
      active=false; phase=index<0?'idle':'paused'; needsGesture=false;
      ++generation; stopWatch(); video.pause(); say(); sync();
    });
    sync();
  }
})();
