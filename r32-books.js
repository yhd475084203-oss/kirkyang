(()=>{'use strict';
 const R='.r32-room',S='.r32-shelf',I='.r32-slot',H='.r32-handle';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(max-width:700px), (pointer:coarse)');
 const known=new WeakSet(), state=new WeakMap();
 const single=(s)=>{if(!state.has(s))state.set(s,{});return state.get(s)};
 function select(item){
  if(!item?.isConnected)return;const s=item.closest(S),st=single(s);if(st.turning||st.returning)return;
  clearTimeout(st.drop);s.classList.remove('is-dropping');if(st.item===item)return;
  st.item?.classList.remove('is-peeking');st.item=item;item.classList.add('is-peeking');
  const preview=s.querySelector('.r32-preview');preview.classList.add('has-book');preview.removeAttribute('aria-hidden');preview.dataset.kind=item.classList.contains('r32-essay')?'essay':item.classList.contains('r32-clip')?'clip':'book';
  preview.querySelector('.r32-content').replaceChildren(item.querySelector('template.r32-manuscript').content.cloneNode(true));
 }
 function clear(s,immediate=false){
  const st=single(s);if(st.turning||st.returning)return;
  if(!touch.matches){
   const first=s.querySelector(I);if(first)select(first);return;
  }
  const prev=s.querySelector('.r32-preview');st.item?.classList.remove('is-peeking');st.item=null;clearTimeout(st.drop);
  const done=()=>{prev.classList.remove('has-book');prev.setAttribute('aria-hidden','true');prev.querySelector('.r32-content').replaceChildren();s.classList.remove('is-dropping');};
  if(immediate||reduce.matches)done();else {s.classList.add('is-dropping');st.drop=setTimeout(done,230);}
 }
 function closestRailBook(rail){
  const b=rail.getBoundingClientRect();if(!b.width)return null;const mid=(b.left+b.right)/2;
  return [...rail.children].reduce((best,li)=>{const r=li.getBoundingClientRect(),x=Math.abs((r.left+r.right)/2-mid);return !best||x<best[0]?[x,li]:best;},null)?.[1];
 }
 function center(item,beh='auto'){
  const rail=item.closest('.r32-rail'),r=item.getBoundingClientRect(),b=rail.getBoundingClientRect();
  rail.scrollBy({left:(r.left+r.right-b.left-b.right)/2,behavior:beh});
 }
 function restore(){
  const tag=history.state?.r32Return;if(!tag)return false;
  const room=[...document.querySelectorAll(R)].find(x=>!x.closest('[hidden]'));if(!room)return false;
  const item=[...room.querySelectorAll(I)].find(x=>x.dataset.book===tag);if(!item)return false;
  try{const next={...history.state};delete next.r32Return;history.replaceState(next,'');}catch(_){/* Offline history can be locked by container. */}
  const s=item.closest(S),st=single(s);st.turning=false;s.classList.remove('is-turning');clearTimeout(st.nav);
  if(touch.matches)center(item);select(item);if(reduce.matches){clear(s,true);return true;}
  st.returning=true;s.classList.add('is-returning');setTimeout(()=>{s.classList.remove('is-returning');st.returning=false;clear(s,true);},660);return true;
 }
 function init(room){
  if(known.has(room))return;known.add(room);
  room.querySelectorAll('.r32-rail').forEach(rail=>{
   const s=rail.closest(S),st=single(s);rail.addEventListener('scroll',()=>{
    if(!touch.matches||st.turning||st.returning)return;clearTimeout(st.snap);
    st.snap=setTimeout(()=>{const slot=closestRailBook(rail);if(slot)select(slot);},112);
   },{passive:true});
  });
  requestAnimationFrame(()=>{
   if(!room.isConnected)return;
   if(!touch.matches)room.querySelectorAll(S).forEach(s=>select(s.querySelector(I)));
   if(restore())return;
   const f=location.hash.slice(1),slot=[...room.querySelectorAll(I)].find(item=>item.id===f);
   if(slot){if(touch.matches)center(slot);select(slot);}
   if(touch.matches)room.querySelectorAll('.r32-rail').forEach(rail=>{if(slot?.closest('.r32-rail')!==rail){const it=closestRailBook(rail);if(it)select(it);}});
  });
 }
 const cancelTurns=()=>document.querySelectorAll(R+' '+S+'.is-turning').forEach(s=>single(s).cancel?.());
 window.addEventListener('popstate',cancelTurns);
 window.addEventListener('hashchange',cancelTurns);
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('a[href]');
   if(a&&a.closest('[data-room="reading"]')&&a.closest('.site-head,.site-foot')) cancelTurns();
 },true);
 const discover=()=>document.querySelectorAll(R).forEach(init);discover();
 const holder=document.getElementById('binding');if(holder)new MutationObserver(discover).observe(holder,{childList:true});
 addEventListener('pageshow',()=>{discover();queueMicrotask(restore)});
 addEventListener('hashchange',()=>{
  const node=document.getElementById(location.hash.slice(1));if(node?.matches(R+' '+I)){if(touch.matches)center(node);select(node);}
 });
 document.addEventListener('focusin',e=>{const item=e.target.closest?.(R+' '+I);if(item)select(item);});
 document.addEventListener('focusout',e=>{const item=e.target.closest?.(R+' '+I);if(!item||touch.matches)return;const s=item.closest(S);if(!s.contains(e.relatedTarget)&&!s.matches(':hover'))clear(s);});
 document.addEventListener('pointerover',e=>{
  if(touch.matches||e.pointerType!=='mouse')return;const item=e.target.closest?.(R+' '+I);if(item)select(item);
 });
 document.addEventListener('pointerout',e=>{
  if(touch.matches||e.pointerType!=='mouse')return;const s=e.target.closest?.(R+' '+S),item=e.target.closest?.(I);if(!s||!single(s).item)return;
  const dest=e.relatedTarget?.closest?.(I);if(dest&&s.contains(dest)){select(dest);return;}
  const preview=e.relatedTarget?.closest?.('.r32-preview');if(preview&&s.contains(preview))return;
  if(item||e.target.closest?.('.r32-preview'))clear(s);
 });
 document.addEventListener('keydown',e=>{
  const item=e.target.closest?.(R+' '+I);if(!item)return;
  if(e.key==='Escape'){clear(item.closest(S),true);return;}
  const n=e.key==='ArrowLeft'?item.previousElementSibling:e.key==='ArrowRight'?item.nextElementSibling:null;
  if(n){e.preventDefault();n.querySelector(H)?.focus({preventScroll:true});if(touch.matches)center(n,reduce.matches?'auto':'smooth');}
 });
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  const item=e.target.closest?.(R+' '+I);
  if(item){const st=single(item.closest(S));st.touchOpener={item,ready:st.item===item};}
 },true);
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(e.target.closest?.(R+' .r32-preview:is([data-kind="essay"],[data-kind="clip"]) .r32-openface')){
   const s=e.target.closest(S);single(s).item?.querySelector(H)?.click();return;
  }
  const control=e.target.closest?.(R+' '+H);if(!control)return;const item=control.closest(I),s=item.closest(S),st=single(s);
  if(control.tagName==='BUTTON'){select(item);return;}
  const tap=st.touchOpener;st.touchOpener=null;
  if(item.classList.contains('r32-clip') && tap?.item===item && !tap.ready){
   e.preventDefault();select(item);center(item,reduce.matches?'auto':'smooth');return;
  }
  if(control.dataset.r32Open!=='yes')return;
  if(st.turning){e.preventDefault();return;} select(item);
  if(touch.matches)center(item);
  const remember=()=>{try{history.replaceState({...history.state,r32Return:item.dataset.book},'');}catch(_){}};
  if(reduce.matches){remember();return;}
  e.preventDefault();st.turning=true;s.classList.add('is-turning');
  const origin=location.href,binding=control.closest('#binding');
  const cleanup=()=>{clearTimeout(st.nav);st.nav=null;st.turning=false;s.classList.remove('is-turning');reduce.removeEventListener?.('change',goReduced);st.cancel=null;};
  const go=()=>{if(!st.turning||!control.isConnected||location.href!==origin||binding?.hidden||binding?.classList.contains('furl-away')){cleanup();return;} const href=control.href;remember();cleanup();location.assign(href);};
  const goReduced=()=>{if(reduce.matches)go();};
  st.cancel=cleanup;st.nav=setTimeout(go,890);reduce.addEventListener?.('change',goReduced);
 },true);
})();
