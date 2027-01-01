/* Shared playback controller: keep the same video mounted through every fallback. */
(() => {
  'use strict';
  const optimized = 'https://github.com/anoobcarrot/portfolio/releases/download/showreel-phone/Showreel-Web.mp4';
  const localEnhanced = 'assets/showreel/Showreel.V3.mp4';
  const localOptimized = 'assets/showreel/Showreel-Web.mp4';
  const host = location.hostname;
  const localPreview = ['localhost','127.0.0.1','[::1]'].includes(host) ||
    /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(host);
  const connection = navigator.connection;
  const preferOptimized = () => matchMedia('(max-width: 800px)').matches ||
    connection?.saveData || ['slow-2g','2g','3g'].includes(connection?.effectiveType);
  for (const video of document.querySelectorAll('video.portfolio-showreel')) {
    const frame = video.closest('.showreel-frame');
    const button = frame?.querySelector('.reel-play');
    if (!frame || !button) continue;
    const enhanced = video.dataset.enhancedSrc;
    if (!enhanced) continue;
    const status = document.createElement('p');
    status.className = 'reel-status';
    status.setAttribute('role','status');
    status.hidden = true;
    frame.after(status);
    video.playsInline = true;
    video.setAttribute('webkit-playsinline','');
    video.preload = 'none';
    let choices = [], index = -1, generation = 0, wanted = false, changing = false;
    let failure = false, needsTap = false, lastProgress = 0, lastPosition = 0, resumeAt = 0;
    let watchdog = 0;
    function say(message='') { status.textContent = message; status.hidden = !message; }
    function listSources() {
      const main = {url: enhanced, label:'enhanced', small:false};
      const low = {url: optimized, label:'optimized', small:true};
      if (!localPreview) return preferOptimized() ? [low,main] : [main,low];
      const lm = {url:localEnhanced,label:'local enhanced',small:false};
      const ll = {url:localOptimized,label:'local optimized',small:true};
      return preferOptimized() ? [ll,low,lm,main] : [lm,main,ll,low];
    }
    function sync() {
      button.hidden = wanted && !needsTap && !failure;
      button.setAttribute('aria-label', failure ? 'Retry showreel' : video.ended ? 'Replay showreel' : video.currentTime > 0 ? 'Resume showreel' : 'Play showreel');
      // A normal pause uses the browser controls; the original themed overlay is retained.
      video.controls = index >= 0;
    }
    function stopWatch() { clearInterval(watchdog); watchdog = 0; }
    function arm() {
      stopWatch(); lastProgress = performance.now(); lastPosition = video.currentTime || 0;
      watchdog = setInterval(() => {
        if (!wanted || needsTap || document.hidden || !frame.getClientRects().length) { lastProgress = performance.now(); return; }
        const pos = video.currentTime || 0;
        if (Math.abs(pos - lastPosition) > .05) { lastPosition = pos; lastProgress = performance.now(); }
        if (performance.now() - lastProgress >= 10000) advance('Playback is taking too long');
      }, 500);
    }
    function finishFailure() {
      wanted = false; changing = false; failure = true; needsTap = false; stopWatch();
      say('The showreel could not be loaded. Tap the play button to retry.'); sync();
    }
    function tryPlay(token) {
      let result;
      try { result = video.play(); } catch (error) { rejected(error, token); return; }
      if (result?.catch) result.catch(error => rejected(error, token));
    }
    function rejected(error, token) {
      if (token !== generation || !wanted) return;
      if (error?.name === 'AbortError') return; // source switching or navigation
      if (error?.name === 'NotAllowedError') {
        changing = false; needsTap = true; wanted = false; stopWatch();
        say('Tap play to continue the showreel.'); sync(); return;
      }
      advance('This version could not be played');
    }
    function select(next) {
      if (next >= choices.length) { finishFailure(); return; }
      const source = choices[next];
      const token = ++generation;
      changing = true; needsTap = false; failure = false; index = next;
      stopWatch();
      video.dataset.reelQuality = source.label;
      video.src = source.url;
      say(next === 0 ? 'Loading showreel…' : 'Trying the ' + source.label + ' version…');
      video.load();
      sync();
      if (wanted) { arm(); tryPlay(token); }
    }
    function advance(reason) {
      if (!wanted || failure) return;
      resumeAt = Math.max(resumeAt, video.currentTime || 0);
      // Never bounce between sources; each is attempted at most once per play session.
      if (index + 1 >= choices.length) { finishFailure(); return; }
      select(index + 1);
    }
    function start() {
      wanted = true; needsTap = false;
      if (failure || index < 0 || video.error) {
        choices = listSources(); resumeAt = 0; select(0);
      } else {
        failure = false; sync(); arm(); tryPlay(generation);
      }
    }
    button.addEventListener('click',start);
    video.addEventListener('loadedmetadata',() => {
      if (resumeAt > 0 && Number.isFinite(video.duration)) {
        try { video.currentTime = Math.min(resumeAt, Math.max(0,video.duration-.1)); } catch {}
        resumeAt = 0;
      }
    });
    video.addEventListener('play',() => {
      if (failure) return;
      wanted = true; needsTap = false; sync(); if (!watchdog) arm();
    });
    video.addEventListener('playing',() => {
      changing = false; needsTap = false; lastProgress = performance.now();
      say(); sync();
    });
    video.addEventListener('timeupdate',() => {
      if (Math.abs(video.currentTime-lastPosition) > .05) {
        lastPosition = video.currentTime; lastProgress = performance.now();
      }
    });
    video.addEventListener('seeking',() => { lastProgress = performance.now(); });
    video.addEventListener('seeked',() => { lastProgress = performance.now(); lastPosition=video.currentTime; });
    video.addEventListener('pause',() => {
      if (changing || !video.paused) return;
      wanted=false; stopWatch(); sync();
    });
    video.addEventListener('ended',() => { wanted=false; changing=false; stopWatch(); say(); sync(); });
    video.addEventListener('error',() => { if (wanted && video.error) advance('Video source error'); });
    addEventListener('hashchange',() => {
      wanted=false; changing=false; ++generation; stopWatch(); video.pause(); say(); sync();
    });
    sync();
  }
})();
