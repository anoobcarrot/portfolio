/* Phone-only adaptations. Existing desktop markup, art and handlers remain authoritative. */
(() => {
  'use strict';
  const mq = matchMedia('(max-width: 800px)');
  const bar = document.querySelector('.topbar');
  const nav = bar?.querySelector('.nav');
  const avatar = document.querySelector('#player-companion .pc-avatar');
  if (bar && nav) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mobile-menu-toggle';
    toggle.setAttribute('aria-label','Open navigation');
    toggle.setAttribute('aria-expanded','false');
    nav.id ||= 'mobile-navigation';
    toggle.setAttribute('aria-controls',nav.id);
    toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g class="menu-lines"><path d="M4 8 Q16 6.6 28 8 M4.5 16 Q16 14.6 27.5 16 M4 24 Q16 22.6 28 24"/><path d="M6 9.7 Q16 8.4 25 9.7 M6 17.7 Q16 16.5 25 17.7 M6 25.7 Q16 24.5 25 25.7" opacity=".3" stroke-width=".8"/></g><g class="menu-close"><path d="M7 7 Q16 15 25 25 M25 7 Q16 16 7 25"/></g></svg>';
    bar.append(toggle);
    const source = document.querySelector('aside.floating-socials');
    if (source) {
      const links = document.createElement('div');
      links.className = 'mobile-social-links';
      links.setAttribute('role','group');
      links.setAttribute('aria-label',source.getAttribute('aria-label') || 'Social profiles');
      for (const a of source.querySelectorAll('a')) links.append(a.cloneNode(true));
      nav.append(links);
    }
    function open(value, restore=false) {
      const shown = mq.matches && value;
      bar.classList.toggle('phone-open',shown);
      toggle.setAttribute('aria-expanded',String(shown));
      toggle.setAttribute('aria-label',shown?'Close navigation':'Open navigation');
      if (restore) toggle.focus({preventScroll:true});
    }
    toggle.addEventListener('click',() => open(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click',e => { if (e.target.closest('a')) open(false); });
    document.addEventListener('pointerdown',e => { if (!bar.contains(e.target)) open(false); });
    document.addEventListener('keydown',e => { if (e.key === 'Escape' && bar.classList.contains('phone-open')) open(false,true); });
    addEventListener('hashchange',() => open(false));
    const fit = () => { if (mq.matches) document.documentElement.style.setProperty('--phone-header',bar.offsetHeight+'px'); };
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fit).observe(bar);
    addEventListener('resize',fit,{passive:true});
    const update = () => {
      open(false);
      if (avatar) {
        if (mq.matches) avatar.setAttribute('aria-label','Open your adventurer actions');
        else avatar.removeAttribute('aria-label');
      }
      fit();
    };
    mq.addEventListener('change',update);
    update();
  }

  // Eliminate the iOS tiled-background bug without redrawing the user's button.
  // Read the existing ink SVG from the computed CSS for each eligible control.
  const eligible = 'a.button,button.button,.game-index-btn,.docs-index-btn,.game-controls button,.docs-controls button,.game-modal-close,.game-drawer-close,.docs-modal-close,.survival-tab,.hobby-animation-tab,.game-trailer-btn,.game-detail-actions button,.contact-form button';
  const inked = new Map();
  const parser = new DOMParser();
  function extractArt(el) {
    const bg = getComputedStyle(el).backgroundImage;
    const match = bg.match(/url\(["']?data:image\/svg\+xml,([^"']+)["']?\)/);
    try {
      // No fabricated fallback art: a text-only or bespoke control must stay
      // text-only/bespoke. Only convert a desktop control that owns this SVG.
      if (!match || el.matches('.footer-back-top,.more-projects')) return null;
      const decoded = decodeURIComponent(match[1]);
      // Only the original shared hand-drawn button silhouette. Other bespoke artwork is untouched.
      if (!decoded.includes('M5 5 Q35 2 72 5')) return null;
      const svg = parser.parseFromString(decoded,'image/svg+xml').documentElement;
      if (svg.localName !== 'svg') return null;
      return document.importNode(svg,true);
    } catch { return null; }
  }
  const props = ['background-image','background-color','position'];
  function applyInk(el) {
    if (!mq.matches || inked.has(el)) return;
    const svg = extractArt(el);
    if (!svg) return;
    const original = Object.fromEntries(props.map(k=>[k,[el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]]));
    const isStatic = getComputedStyle(el).position === 'static';
    svg.classList.add('mobile-ink-surface');
    svg.setAttribute('aria-hidden','true'); svg.setAttribute('focusable','false');
    // Inline important declarations also win over any conditional body styles.
    el.style.setProperty('background-image','none','important');
    el.style.setProperty('background-color','transparent','important');
    if (isStatic) el.style.setProperty('position','relative','important');
    el.dataset.mobileInk = '';
    el.prepend(svg);
    inked.set(el,{svg,original});
  }
  function restoreInk() {
    for (const [el,{svg,original}] of inked) {
      svg.remove(); delete el.dataset.mobileInk;
      for (const [key,[value,priority]] of Object.entries(original)) {
        if (value) el.style.setProperty(key,value,priority); else el.style.removeProperty(key);
      }
    }
    inked.clear();
  }

  // Reuse the site's actual handdrawn arrow art for remaining literal glyphs.
  // Keep all label text intact; do not split it into per-character flex items.
  const sourceArrow = [...document.querySelectorAll('.handdrawn-arrow')].find(svg => svg.querySelector('path')?.getAttribute('d')?.startsWith('M8 28 Q18 18 29 8'));
  const glyphSelector = 'button,a.button,a.hobby-video-action,.hobby-video-action,.desk-object-label';
  function replaceGlyphs(el) {
    if (!mq.matches || !sourceArrow) return;
    const walker = document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (/[↗↘]/.test(n.data) && !n.parentElement?.closest('.mobile-glyph-original,svg')) texts.push(n);
    }
    for (const n of texts) {
      const f = document.createDocumentFragment();
      for (const piece of n.data.split(/([↗↘])/)) {
        if (!piece) continue;
        if (!/^[↗↘]$/.test(piece)) { f.append(piece); continue; }
        const original = document.createElement('span');
        original.className='mobile-glyph-original';original.textContent=piece;
        const icon=sourceArrow.cloneNode(true);
        icon.classList.add('mobile-glyph-svg');icon.setAttribute('aria-hidden','true');
        if (piece==='↘') for (const path of icon.querySelectorAll('path')) path.setAttribute('transform','rotate(90 18 18)');
        // One inline group, one icon. Desktop restores literal glyph.
        const wrapper=document.createElement('span');wrapper.className='mobile-glyph';
        wrapper.append(original,icon);f.append(wrapper);
      }
      n.replaceWith(f);
    }
  }
  function scan(root) {
    if (!mq.matches || !root || root.nodeType!==1) return;
    if (root.closest('svg.mobile-ink-surface,.mobile-glyph')) return;
    if (root.matches(eligible)) applyInk(root);
    for (const el of root.querySelectorAll(eligible)) applyInk(el);
    if (root.matches(glyphSelector)) replaceGlyphs(root);
    for (const el of root.querySelectorAll(glyphSelector)) replaceGlyphs(el);
  }
  let framePending=false;
  const pending=new Set();
  function schedule(root) {
    if (!mq.matches || !root) return;
    pending.add(root);
    if (!framePending) {
      framePending=true;requestAnimationFrame(()=>{
        framePending=false;
        for(const root of pending) scan(root);
        pending.clear();
        for(const el of inked.keys()) if(!el.isConnected) inked.delete(el);
      });
    }
  }
  new MutationObserver(records=>{
    if (!mq.matches) return;
    for(const r of records) {
      for(const node of r.addedNodes) {
        if(node.nodeType===1) schedule(node);
        else if(node.nodeType===3 && /[↗↘]/.test(node.data) && !node.parentElement?.closest('.mobile-glyph')) schedule(node.parentElement);
      }
    }
  }).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('pointerdown',e=>{
    if (!mq.matches) return;
    const control=e.target.closest(eligible);
    if (control) applyInk(control);
  },true);
  mq.addEventListener('change',()=>{
    if(mq.matches) scan(document.body);
    else {
      restoreInk();
      document.querySelectorAll('.mobile-glyph').forEach(wrapper=>{
        wrapper.replaceWith(document.createTextNode(wrapper.querySelector('.mobile-glyph-original').textContent));
      });
    }
  });
  scan(document.body);
})();
