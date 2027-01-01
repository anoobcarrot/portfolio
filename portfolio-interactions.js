/* Single modal scroll owner; works with nested game drawers/contributions.
   Keeps each original animation and open/close handler, without hijacking clicks. */
(() => {
 'use strict';
 const root=document.documentElement;
 const entries=[
  ['#home-game-dialog[open]','#home-game-dialog'],
  ['#hobby-video-modal[open]','#hobby-video-modal .hobby-video-panel'],
  ['#contribution-image-zoom-v2.visible','#contribution-image-zoom-v2'],
  ['#docs-modal:not([hidden])','#docs-modal .docs-modal-panel'],
  ['#game-modal:not([hidden])','#game-modal .game-modal-panel'],
  ['#game-drawer.open','#game-drawer']
 ];
 let owner=null, saved=null, point=null;
 function active(){
  for(const [selector,panel] of entries){
   const shell=document.querySelector(selector);if(!shell)continue;
   const area=document.querySelector(panel);if(area)return area;
  }
  return null;
 }
 function synchronize(){
  owner=active();
  if(owner&&!saved){
   saved={x:scrollX,y:scrollY,hash:location.hash};
   root.style.setProperty('--portfolio-lock-top',(-saved.y)+'px');
   root.dataset.portfolioScrollLock='';
  }else if(!owner&&saved){
   const previous=saved;saved=null;
   delete root.dataset.portfolioScrollLock;root.style.removeProperty('--portfolio-lock-top');
   if(previous.hash===location.hash){
    // Do not let the site's smooth-scroll CSS animate the restoration.
    const old=root.style.scrollBehavior;root.style.scrollBehavior='auto';
    window.scrollTo(previous.x,previous.y);root.style.scrollBehavior=old;
   }
  }
 }
 // Observe only the popup shells, not canvas animations or media updates.
 for(const selector of ['#home-game-dialog','#hobby-video-modal','#contribution-image-zoom-v2','#docs-modal','#game-modal','#game-drawer']){
  const shell=document.querySelector(selector);
  if(shell)new MutationObserver(synchronize).observe(shell,{attributes:true,attributeFilter:['hidden','open','class','aria-hidden']});
 }
 function canScroll(target,dy){
  if(!owner||!owner.contains(target))return false;
  let el=target;
  while(el&&el instanceof Element){
   const css=getComputedStyle(el);
   if(/auto|scroll/.test(css.overflowY)&&el.scrollHeight>el.clientHeight+1){
    if(dy>0&&el.scrollTop+el.clientHeight<el.scrollHeight-1)return true;
    if(dy<0&&el.scrollTop>1)return true;
   }
   if(el===owner)break;el=el.parentElement;
  }
  return false;
 }
 // On old WebKit, overscroll-behavior alone does not prevent scroll chaining.
 document.addEventListener('touchstart',e=>{point=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{capture:true,passive:true});
 document.addEventListener('touchmove',e=>{
  if(!owner||!point||e.touches.length!==1)return;
  const touch=e.touches[0],dx=point.x-touch.clientX,dy=point.y-touch.clientY;
  point={x:touch.clientX,y:touch.clientY};
  if(Math.abs(dx)>Math.abs(dy)||Math.abs(dy)<1)return;
  // Native video controls and range inputs own their gestures.
  if(e.target.closest('video,input[type="range"],iframe'))return;
  if(!canScroll(e.target,dy)&&e.cancelable)e.preventDefault();
 },{capture:true,passive:false});
 document.addEventListener('touchend',()=>{point=null},{passive:true});
 document.addEventListener('touchcancel',()=>{point=null},{passive:true});
 document.addEventListener('wheel',e=>{
  if(!owner||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
  if(!canScroll(e.target,e.deltaY)&&e.cancelable)e.preventDefault();
 },{capture:true,passive:false});
 window.addEventListener('hashchange',synchronize);
 synchronize();
})();
