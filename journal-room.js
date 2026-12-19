(()=>{'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), registry=new WeakMap();
 const scopes=()=>[...document.querySelectorAll('.journal-room')];
 const names=['构建与委托','判断与叙事','行业观察','在路上','读书','收藏'];
 const key=i=>String(i+1).padStart(2,'0');
 const getIndex=x=>/^0[1-6]$/.test(x||'')?Number(x)-1:0;
 const remember=(i,name)=>{try{history.replaceState({...history.state,jmIssue:key(i),jmDetail:name||null},'')}catch(_){}};
 const focused=()=>document.activeElement;
 function init(room){
  if(registry.has(room))return registry.get(room);
  const tabs=[...room.querySelectorAll('.jm-tab')], panels=[...room.querySelectorAll('.jm-panel')], pages=[...room.querySelectorAll('.jm-detail')];
  const indicator=room.querySelector('.jm-status'),quickNav=room.querySelector('.jm-quick'),quick=quickNav?.querySelector('span'),stage=room.querySelector('.jm-stage');
  let current=0,detail=null,requested=0,job=0,anims=[],swipe=null,touchSwipe=null,blockTap=0;
  // Build a clear mobile issue pill rail directly below .jm-quick (which becomes the top swipe row on mobile).
  let mobilePills=[];
  if(quickNav&&!room.querySelector('.jm-swipe-pills')){
   const rail=document.createElement('nav');rail.className='jm-swipe-pills';rail.setAttribute('aria-label','左右滑动切换期刊');
   mobilePills=names.map((nm,idx)=>{
    const b=document.createElement('button');b.type='button';b.className='jm-pill';b.dataset.jmPill=key(idx);
    b.innerHTML='<b>'+key(idx)+'</b> '+nm;
    rail.append(b);return b;
   });
   quickNav.insertAdjacentElement('afterend',rail);
  }
  const warmedCovers=new Set();
  function warmCovers(center){
   const order=[center,(center+1)%6,(center+5)%6,(center+2)%6,(center+4)%6,(center+3)%6];
   order.forEach((idx,rank)=>{
    const img=panels[idx]?.querySelector('.jm-plate img');if(!img)return;
    img.loading='eager';img.decoding='async';
    if(rank===0)img.fetchPriority='high';
    const src=img.getAttribute('src');
    if(!src||warmedCovers.has(src))return;
    warmedCovers.add(src);
    if(rank>0&&typeof Image!=='undefined'){const pre=new Image();pre.decoding='async';pre.src=src;}
   });
  }
  function announce(i){
   requested=i;room.dataset.currentIssue=key(i);indicator.textContent='No.'+key(i)+' · '+names[i];if(quick)quick.textContent=key(i)+' / 06';
   mobilePills.forEach((p,j)=>{
    if(j===i){p.setAttribute('aria-current','true');const pr=p.parentElement;if(pr&&pr.scrollWidth>pr.clientWidth){const target=p.offsetLeft-(pr.clientWidth-p.offsetWidth)/2;pr.scrollTo?.({left:Math.max(0,target),behavior:'smooth'});}}
    else p.removeAttribute('aria-current');
   });
   tabs.forEach((t,j)=>j===i?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current'));
   const rail=tabs[i].parentElement;
   if(rail.scrollWidth>rail.clientWidth){const l=tabs[i].offsetLeft-rail.offsetLeft,r=l+tabs[i].offsetWidth;if(l<rail.scrollLeft||r>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=Math.max(0,l-8);}
   warmCovers(i);
  }
  function cancel(){
   anims.forEach(a=>a.cancel());anims=[];room.classList.remove('jm-changing');
   for(const el of [...panels,...pages]){el.classList.remove('jm-outgoing','jm-arriving');el.inert=false;el.removeAttribute('aria-hidden');}
  }
  function show(i,{motion=true,write=true}={}){
   if(!room.isConnected)return;
   i=(i+6)%6;
   const serial=++job,dir=i===((current+5)%6)?-1:1;
   const old=detail||panels[current],next=panels[i],willFocus=old.contains(focused());
   cancel();announce(i);if(write)remember(i,null);
   for(const el of [...panels,...pages])el.hidden=el!==old;
   const activate=()=>{if(serial!==job||!room.isConnected)return;for(const el of [...panels,...pages])el.hidden=el!==next;
    detail=null;current=i;cancel();
   };
   if(!motion||old===next){activate();if(willFocus&&old!==next)tabs[i].focus({preventScroll:true});return;}
   const calm=reduce.matches;
   room.classList.add('jm-changing');old.classList.add('jm-outgoing');old.inert=true;old.setAttribute('aria-hidden','true');
   next.hidden=false;next.classList.add('jm-arriving');next.inert=true;next.setAttribute('aria-hidden','true');
   detail=null;current=i;
   if(willFocus)tabs[i].focus({preventScroll:true});
   // Carry only one legible jacket at a time; both layers retain their paper shadows.
   const duration=calm?220:400;
   const from=old.animate(calm?[{opacity:1},{offset:.5,opacity:0},{opacity:0}]:[
    {opacity:1,transform:'none'},{offset:.21,opacity:1,transform:'translate('+(-dir*1)+'px,3px) rotate('+(-dir*1)+'deg)'},
    {offset:.41,opacity:.93,transform:'translate('+(-dir*18)+'px,10px) rotate('+(-dir*3)+'deg)'},{offset:.5,opacity:0,transform:'translate('+(-dir*25)+'px,14px) rotate('+(-dir*4)+'deg)'},{opacity:0,transform:'translate('+(-dir*25)+'px,14px) rotate('+(-dir*4)+'deg)'}
   ],{duration,easing:'linear',fill:'both'});
   const to=next.animate(calm?[{opacity:0},{offset:.5,opacity:0},{opacity:1}]:[
    {opacity:0,transform:'translate('+dir*27+'px,-11px) rotate('+dir*4+'deg)'},
    {offset:.5,opacity:0,transform:'translate('+dir*27+'px,-11px) rotate('+dir*4+'deg)'},
    {offset:.59,opacity:.91,transform:'translate('+dir*14+'px,-5px) rotate('+dir*2+'deg)'},{offset:.77,opacity:1,transform:'translate('+dir*4+'px,-1px) rotate('+dir*.9+'deg)'},{opacity:1,transform:'none'}
   ],{duration,easing:'linear',fill:'both'});
   anims.push(from,to);
   to.finished.then(activate,()=>{});
  }
  function open(name,write=true,focus=true){
   const page=pages.find(p=>p.dataset.page===name),src=room.querySelector('[data-jm-detail="'+CSS.escape(name)+'"]'),idx=src?panels.indexOf(src.closest('.jm-panel')):-1;
   if(!page||idx<0)return false;
   ++job;cancel();announce(idx);current=idx;detail=page;for(const el of [...panels,...pages])el.hidden=el!==page;
   if(write)remember(idx,name);
   if(focus){page.focus({preventScroll:true});page.scrollIntoView({block:'start',behavior:'instant'});}
   return true;
  }
  function tagged(hash,focus=false){
   const id=hash.replace(/^#/,'').replace(/^reading--/,'');
   if(!id)return false;
   if(/^page-(book|clip)-\d+$/.test(id))return open(id.slice(5),true,focus);
   if(/^(book|clip)-\d+$/.test(id))return open(id,true,focus);
   const t=[...room.querySelectorAll('[id]')].find(x=>x.id===id||x.id==='reading--'+id);
   if(!t)return false;
   const on=panels.indexOf(t.closest('.jm-panel'));
   if(on>=0){show(on,{motion:false});if(focus)t.focus({preventScroll:true});return true;}
   if(t.hasAttribute('data-route')){show(+t.dataset.route,{motion:false});return true;}
   return false;
  }
  room.addEventListener('click',e=>{
   if(performance.now()<blockTap){e.preventDefault();e.stopPropagation();return;}
   const t=e.target.closest('.jm-tab');if(t){show(getIndex(t.dataset.issue));return;}
   const pill=e.target.closest('[data-jm-pill]');if(pill){show(getIndex(pill.dataset.jmPill));return;}
   const q=e.target.closest('[data-jm-quick]');if(q){show(requested+Number(q.dataset.jmQuick));return;}
   if(e.target.closest('.jm-next')){show(requested+1);return;}
   if(e.target.closest('.jm-prev')){show(requested-1);return;}
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button)return;
   const item=e.target.closest('[data-jm-detail]');
   if(item){e.preventDefault();e.stopPropagation();open(item.dataset.jmDetail);return;}
   if(e.target.closest('[data-jm-close]')){e.preventDefault();e.stopPropagation();show(current,{motion:false});tabs[current].focus({preventScroll:true});}
  },true);
  room.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='Escape'&&detail){e.preventDefault();show(current,{motion:false});tabs[current].focus({preventScroll:true});return;}
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   e.preventDefault();const i=(requested+(e.key==='ArrowRight'?1:5))%6;show(i);
   if(e.target.closest('.jm-tab'))tabs[i].focus({preventScroll:true});
  });
  // Native passive touch events are far more reliable than pointerup on iOS Safari
  // where horizontal gestures often trigger pointercancel while pan-y is active.
  stage.addEventListener('touchstart',e=>{
   if(e.touches.length!==1||detail)return;
   const t=e.touches[0];touchSwipe={id:t.identifier,x:t.clientX,y:t.clientY,t:performance.now()};
  },{passive:true});
  stage.addEventListener('touchcancel',()=>{touchSwipe=null},{passive:true});
  stage.addEventListener('touchend',e=>{
   const s=touchSwipe;touchSwipe=null;if(!s||detail)return;
   const t=[...e.changedTouches].find(c=>c.identifier===s.id)||e.changedTouches[0];if(!t)return;
   const x=t.clientX-s.x,y=t.clientY-s.y;
   if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.25&&performance.now()-s.t<900){
    blockTap=performance.now()+320;show(requested+(x<0?1:-1));
   }
  },{passive:true});
  stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!('ontouchstart'in window))swipe={id:e.pointerId,x:e.clientX,y:e.clientY};},{passive:true});
  stage.addEventListener('pointercancel',()=>swipe=null,{passive:true});
  stage.addEventListener('pointerup',e=>{const s=swipe;swipe=null;if(!s||s.id!==e.pointerId||detail)return;
   const x=e.clientX-s.x,y=e.clientY-s.y;if(Math.abs(x)>47&&Math.abs(x)>Math.abs(y)*1.4){blockTap=performance.now()+290;show(requested+(x<0?1:-1));}
  },{passive:true});
  const restore=()=>{const saved=history.state;if(saved?.jmDetail&&open(saved.jmDetail,false,false))return;if(tagged(location.hash))return;show(getIndex(saved?.jmIssue),{motion:false,write:false})};
  const api={restore,tagged};registry.set(room,api);restore();return api;
 }
 const discover=()=>scopes().forEach(init);
 discover();const shell=document.getElementById('binding');
 if(shell)new MutationObserver(discover).observe(shell,{childList:true});
 // The flight controller caches the same room node between admissions.
 document.addEventListener('journal:room-activated',e=>{
  if(e.target.matches?.('.journal-room'))init(e.target).restore();
 });
 addEventListener('pageshow',()=>scopes().forEach(r=>init(r).restore()));
 addEventListener('hashchange',()=>scopes().forEach(r=>init(r).tagged(location.hash)));
 // The frozen dial still owns scene routing. Resolve deep links once its room is mounted.
 document.addEventListener('click',e=>{
  if(!shell||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||e.button)return;
  const h=e.target.closest?.('a[href]')?.getAttribute('href'),m=h?.match(/^reading\.html#([^#]+)$/);
  // At document bubble the binding handler has already finished its mount.
  if(m)scopes().forEach(r=>init(r).tagged(m[1],true));
 });
})();
