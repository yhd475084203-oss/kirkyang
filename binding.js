(()=>{'use strict';
 const holder=document.querySelector('#binding'), dial=document.querySelector('#orrery'),head=document.querySelector('.home-mark'),title=document.querySelector('.home h1'),intro=document.querySelector('#dial35-field'),links=[...dial.querySelectorAll('[data-planet]')];
 const map=new Map(links.map(a=>[a.getAttribute('href').replace(/\.html$/,''),a]));
 const orbKey='salle-';let active=null,closing=false,pendingHistory=false;
 const warmRooms=new Map(),readyRooms=new Set(),dirtyRooms=new Set(),roomViewports=new WeakMap();
 let shifting=null,focusFrame=0,handoff=null,flightScene=null,navEpoch=0,returnCommit=false;
 let speculative=null,warmJob=null,releaseWarm=0,touchTimer=0,round=0;
 const accessQuery=new URLSearchParams(location.search);
 const baselineReturnTail=accessQuery.get('returnTail')==='baseline';
 const accessMode=['v358','legacy','none'].includes(accessQuery.get('access'))?accessQuery.get('access'):'route';
 const routeAccess=accessMode==='route';
 const nativeAccess=!routeAccess&&accessMode!=='legacy'&&'inert' in HTMLElement.prototype;
 const poolEnabled=routeAccess&&accessQuery.get('prewarm')==='on';
 const limitedDecode=matchMedia('(pointer:coarse)').matches||Number(navigator.deviceMemory||8)<=2;
 let frontReadyKey=null,poolStarted=false,poolScheduled=false,poolNotBefore=0;
 const poolRetries=new Map();
 const roomPark=(leaf,on)=>{
  if(!poolEnabled||!leaf)return;
  if(on){if(!leaf.hasAttribute('data-pool-parked')){leaf.setAttribute('data-pool-parked','');leaf.setAttribute('aria-hidden','true');}}
  else {if(leaf.hasAttribute('data-pool-parked'))leaf.removeAttribute('data-pool-parked');if(leaf.hasAttribute('aria-hidden'))leaf.removeAttribute('aria-hidden');}
 };
 function showResident(key,below=null){
  if(!poolEnabled)return;
  const leaf=warmRooms.get(key);if(!leaf)return;
  const prev=warmRooms.get(frontReadyKey);
  if(prev&&prev!==leaf&&prev.dataset.leaf!==active)roomPark(prev,true);
  if(below&&below.parentNode===holder&&leaf.nextElementSibling!==below)holder.insertBefore(leaf,below);
  roomPark(leaf,false);frontReadyKey=key;
 }
 const routeAX=routeAccess&&accessQuery.get('ax')!=='e-onr';
 const opacityCap=accessQuery.get('opaque')==='full'?1:.996;
 const emitAccess=accessQuery.get('releaseProbe')!=='noevent';
 let firstRoomTab=null;
 function gateRoomTree(open){
  if(!routeAX)return;
  if(open===!holder.hasAttribute('aria-hidden'))return;
  if(open)holder.removeAttribute('aria-hidden');else holder.setAttribute('aria-hidden','true');
  mark('room-holder-ax-gate',{open});
 }
 let originFocus=null;
 window.orreryRestoreOriginInProgress357=()=>!!originFocus;
 holder.classList.add('flight-cache');
 const idle=(callback,options)=>window.scheduleOrreryIdle356(callback,options);
 const keys=[...map.keys()],layerActive=()=>!!window.orreryFlightPhase353?.();
 const hoverDevice=matchMedia('(hover:hover) and (pointer:fine)');
 const mark=(event,extra={})=>window.__d16QA?.push({event,ms:performance.now(),...extra});
 gateRoomTree(false);
 const roomKey=a=>a?.getAttribute('href')?.match(/^([a-z]+)\.html(?:#.*)?$/)?.[1];
 const laterFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 const onMaybeIdle=(run,timeout=400)=>idle(run,{timeout});
 function quiet(f,timeout=400){
  onMaybeIdle(()=>{
   if(document.hidden){const resume=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',resume);quiet(f,timeout)}};document.addEventListener('visibilitychange',resume);return}
   if(layerActive()){addEventListener('warp:finished',()=>quiet(f,timeout),{once:true});return}
   if(shifting){shifting.done.then(()=>quiet(f,timeout));return}
   f();
  },timeout);
 }
 const focusable='a[href],area[href],button,input,select,textarea,summary,iframe,object,embed,[tabindex],[contenteditable],audio[controls],video[controls]';
 const focusRecords=new WeakMap(),suppressed=new Set();
 let interactiveLeaf=null,introOpen=true,focusGuard=false;
 const roomOwner=()=>routeAccess?warmRooms.get(active):interactiveLeaf;
 window.orreryLeafInteractive354=leaf=>!!leaf&&leaf===roomOwner()&&!closing&&!shifting;
 const leafFor=n=>n?.closest?.('#binding > .bound-leaf')||null;
 const tabsUnder=root=>[...(root.matches?.(focusable)?[root]:[]),...root.querySelectorAll(focusable)];
 function setTab(node,value){if(value===null){if(node.hasAttribute('tabindex'))node.removeAttribute('tabindex')}else if(node.getAttribute('tabindex')!==value)node.setAttribute('tabindex',value)}
 function rememberTab(rec,node){if(!rec.saved.has(node))rec.saved.set(node,node.getAttribute('tabindex'))}
 function recordLeaf(leaf,prepared=null){
  const rec={saved:prepared||new Map(),muted:new Set(prepared?.keys()||[]),epoch:0,watch:null};
  focusRecords.set(leaf,rec);
  if(!prepared)for(const node of tabsUnder(leaf)){rememberTab(rec,node);rec.muted.add(node);setTab(node,'-1')}
  rec.watch=new MutationObserver(changes=>{
   const locked=leaf!==interactiveLeaf;
   for(const change of changes)for(const added of change.addedNodes)if(added.nodeType===1)
    for(const node of tabsUnder(added)){rememberTab(rec,node);if(locked){rec.muted.add(node);setTab(node,'-1')}}
  });
  rec.watch.observe(leaf,{childList:true,subtree:true});
 }
 function batchTabs(leaf,enable,done=()=>{}){
  const rec=focusRecords.get(leaf);if(!rec){done();return}
  const epoch=++rec.epoch,entries=[...rec.saved],step=24;let i=0;
  suppressed.add(leaf);
  const chunk=()=>{
   if(epoch!==rec.epoch||!leaf.isConnected)return;
   const stop=Math.min(i+step,entries.length);
   for(;i<stop;i++){
    const [node,previous]=entries[i];if(!node.isConnected)continue;
    if(enable){setTab(node,previous);rec.muted.delete(node)}
    else if(!rec.muted.has(node)){rec.saved.set(node,node.getAttribute('tabindex'));rec.muted.add(node);setTab(node,'-1')}
   }
   if(i<entries.length)requestAnimationFrame(chunk);
   else{suppressed.delete(leaf);done()}
  };
  requestAnimationFrame(chunk);
 }
 function stage(key,supplied=null,prepared=null){
  if(!map.has(key))return null;
  if(warmRooms.has(key))return warmRooms.get(key);
  const leaf=supplied?.matches?.('.bound-leaf')?supplied:supplied?.firstElementChild||document.getElementById('leaf-'+key)?.content?.firstElementChild?.cloneNode(true);
  if(!leaf)return null;
  if(!prepared){
   for(const image of leaf.querySelectorAll('img[src]')){
    const eager=!!image.closest('.jm-plate,.room-head figure');
    image.loading=eager?'eager':'lazy';
    image.decoding='async';
    if(eager)image.fetchPriority='high';
   }
   if(!routeAccess&&!nativeAccess)leaf.setAttribute('aria-hidden','true');
   const h=leaf.querySelector('h1');if(h)h.tabIndex=-1;
  }
  if(routeAccess){leaf.removeAttribute('aria-hidden');}
  else if(nativeAccess){
   // Closed before insertion: native focus, hit testing and the AX tree are
   // all gated without touching descendants' authored tabindex values.
   leaf.removeAttribute('aria-hidden');leaf.inert=true;
  }else recordLeaf(leaf,prepared);
  // Keep parked siblings resident but outside hit testing and the AX tree.
  if(poolEnabled)roomPark(leaf,true);
  const current=warmRooms.get(active);
  if(current)holder.insertBefore(leaf,current);else holder.append(leaf);
  warmRooms.set(key,leaf);return leaf;
 }
 function drop(key){
  if(!key||key===active||key===flightScene?.key||key===shifting?.key)return;
  const leaf=warmRooms.get(key);if(!leaf)return;
  focusRecords.get(leaf)?.watch?.disconnect();suppressed.delete(leaf);leaf.remove();warmRooms.delete(key);readyRooms.delete(key);dirtyRooms.delete(key);
  mark('room-speculative-removed',{key});
 }
 function invalidateWarm(){
  if(warmJob){const j=warmJob;warmJob=null;j.resolve(false)}
 }
 function keepOnly(key){
  if(speculative!==key){
   const prior=speculative;speculative=key;if(warmJob?.key!==key)invalidateWarm();if(!poolEnabled)drop(prior);
  }
 }
 function endWarm(job,ok){
  if(warmJob!==job)return;
  warmJob=null;job.resolve(ok);
  if(poolEnabled){if(!ok)poolRetries.set(job.key,(poolRetries.get(job.key)||0)+1);schedulePool()}

 }
 function warm(key,timeout=400){
  if(!map.has(key))return false;
  if(readyRooms.has(key)){if(poolEnabled&&!active&&!flightScene&&frontReadyKey!==key)poolSlice(()=>!active&&!flightScene&&!closing,()=>{gateRoomTree(false);showResident(key);return true},'switch-presented',key);return true;}
  if(warmJob?.key===key)return warmJob.promise;
  invalidateWarm();
  let resolve;const promise=new Promise(r=>{resolve=r});const job={key,promise,resolve};warmJob=job;
  quiet(async()=>{
   const valid=()=>warmJob===job&&!flightScene&&!closing&&!document.hidden;
   if(!valid()){endWarm(job,false);return}
   keepOnly(key);
   let leaf=warmRooms.get(key);
   if(!leaf&&poolEnabled){
    const saved=new Map();const cloned=await window.cloneOrreryRoom354?.(document.getElementById('leaf-'+key),valid,coldAccessRecorder(saved)).catch(error=>{mark('pool-clone-error',{key,error:String(error)});return null});
    if(!valid()||!cloned){endWarm(job,false);return}
    await new Promise(resolve=>poolSlice(valid,()=>{
     leaf=stage(key,cloned,saved);return true;
    },'attach',key).then(resolve));
   }else if(!leaf)leaf=stage(key);
   if(!valid()||!leaf){endWarm(job,false);return}
   if(poolEnabled){
    const presented=await poolSlice(valid,()=>{if(!active){gateRoomTree(false);showResident(key)}resetRoom(key,leaf);return true},'present',key);
    if(!presented){endWarm(job,false);return}
   }else resetRoom(key,leaf);
   mark('room-staged',{key});
   // Yield to the document's own room observers and its normal layout pass;
   // then collect/prepare only resources crossing the first-screen boundary.
   await laterFrame();
   if(warmJob!==job)return;
   let viewport;
   try{viewport=roomViewports.get(leaf)||await window.stageRoomViewport22?.(leaf,key,poolEnabled?{valid,slice:poolSlice,limitedDecode}:null);if(viewport&&!viewport.errors.length)roomViewports.set(leaf,viewport)}catch(error){mark('viewport-warm-error',{key,error:String(error)})}
   if(warmJob!==job)return;
   if(!viewport||viewport.errors.length){endWarm(job,false);return}
   mark('room-presentation-opportunity',{key,opacity:opacityCap,opaqueCover:true});
   await laterFrame();await laterFrame();await laterFrame();
   if(warmJob!==job)return;
   readyRooms.add(key);
   mark('room-ready',{key,viewport:leaf.dataset.roomViewport,presentationOpportunities:2});
   endWarm(job,true);
   if(!active&&!flightScene)dispatchEvent(new CustomEvent('d16:room-ready',{detail:{key}}));
  },timeout);
  return promise;
 }
 window.prepareOrreryRoom22=a=>warm(roomKey(a),60);
 window.isOrreryRoomWarm352=a=>readyRooms.has(roomKey(a));
 window.orreryRoomOpen353=()=>!!(active||flightScene||closing);
 window.hasOrreryRoomAdmission352=()=>!!flightScene||!!active;
 function warmNext(){
  clearTimeout(touchTimer);
  if(hoverDevice.matches||active||flightScene)return;
  const wait=()=>{
   touchTimer=setTimeout(warmNext,1700);
  };
  const key=keys[round++%keys.length];
  Promise.resolve(warm(key)).then(wait);
 }
 function poolSlice(valid,work,kind,key){
  return new Promise(resolve=>{
   const ask=()=>idle(deadline=>{
    if(!valid()){resolve(false);return}
    if(deadline.didTimeout||deadline.timeRemaining()<2.5){requestAnimationFrame(ask);return}
    const start=performance.now();
    try{
     const done=work(Math.min(start+4,start+deadline.timeRemaining()-.75));
     const spent=performance.now()-start;
     mark('prewarm-task',{key,kind,duration:spent,over8:spent>8,source:deadline.source});
     if(done)resolve(true);else requestAnimationFrame(ask);
    }catch(error){mark('prewarm-task-error',{key,kind,error:String(error)});resolve(false)}
   },{priority:'visible'});
   ask();
  });
 }
 function schedulePool(){
  if(!poolEnabled||!poolStarted||poolScheduled||warmJob||active||flightScene||closing||document.hidden)return;
  if(performance.now()<poolNotBefore){poolScheduled=true;setTimeout(()=>{poolScheduled=false;schedulePool()},poolNotBefore-performance.now()+10);return;}
  const key=keys.find(k=>!readyRooms.has(k)&&(poolRetries.get(k)||0)<2);
  if(!key){mark('prewarm-queue-idle',{ready:[...readyRooms],resident:[...warmRooms.keys()],limitedDecode});return;}
  poolScheduled=true;
  requestAnimationFrame(()=>idle(d=>{
   poolScheduled=false;
   if(active||flightScene||closing||warmJob||document.hidden)return;
   if(d.didTimeout||d.timeRemaining()<2.5){schedulePool();return}
   warm(key,160);
  },{}));
 }
 window.orreryPrewarmState3512=()=>({enabled:poolEnabled,ready:[...readyRooms],resident:[...warmRooms.keys()],limitedDecode});
 if(poolEnabled){
  addEventListener('load',()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   poolStarted=true;mark('prewarm-queue-start',{limitedDecode});schedulePool();
  }))),{once:true});
  addEventListener('visibilitychange',()=>{if(!document.hidden)schedulePool()});
  addEventListener('warp:finished',schedulePool);
 }
 for(const [key,a] of map){
  const preferred=e=>{if(e?.type==='focus'&&originFocus===a)return;clearTimeout(releaseWarm);if(!active&&!flightScene&&!closing)warm(key,60)};
  const departed=()=>{if(poolEnabled||!hoverDevice.matches)return;clearTimeout(releaseWarm);releaseWarm=setTimeout(()=>{
   if(active||flightScene)return;
   if(warmJob?.key===key)invalidateWarm();
   if(speculative===key){speculative=null;quiet(()=>{if(speculative!==key)drop(key)})}
  },850)};
  const mouseEnter=e=>{if(e.pointerType==='mouse'&&hoverDevice.matches)preferred(e)};
  a.addEventListener('pointerenter',mouseEnter,{passive:true});a.addEventListener('focus',preferred);
  a.addEventListener('pointerleave',departed,{passive:true});a.addEventListener('blur',departed);
 }
 const leafFromHash=()=>location.hash.startsWith('#'+orbKey) && map.has(location.hash.slice(orbKey.length+1)) ? location.hash.slice(orbKey.length+1):null;
 const homeNodes=[dial,head,title,intro].filter(Boolean),homeControls=[head?.querySelector('a'),...links].filter(Boolean),homeTabs=new Map(homeControls.map(a=>[a,a.getAttribute('tabindex')]));
 function trapOff(off){
  introOpen=!off;window.orrerySetHomeShield354?.(!off);
  if(off&&homeNodes.some(n=>n.contains(document.activeElement)))document.activeElement?.blur();
  for(const n of homeNodes){if(off)n.setAttribute('aria-hidden','true');else n.removeAttribute('aria-hidden')}
  for(const [a,start] of homeTabs)setTab(a,off?'-1':start);
  mark('access-home-controls',{available:!off,count:homeTabs.size});
 }
 const updateAtlas=(a)=>{const t=holder.querySelector('#atlas--star-caption'),k=holder.querySelector('#atlas--star-kind');if(a&&t&&k){t.textContent=a.dataset.caption;k.textContent=a.dataset.kind;}};
 function park(leaf){
  if(!leaf||routeAccess)return;
  if(leaf.contains(document.activeElement))document.activeElement?.blur();
  if(leaf===interactiveLeaf){interactiveLeaf=null;emitAccess&&window.dispatchEvent(new CustomEvent('d16:access-change',{detail:{leaf,interactive:false}}));}
  if(nativeAccess){
   if(!leaf.inert){leaf.inert=true;mark('room-access-native',{key:leaf.dataset.leaf,open:false});}
   return;
  }
  if(leaf.getAttribute('aria-hidden')!=='true')leaf.setAttribute('aria-hidden','true');
  // Invalidate any in-progress restore even if history switched back before
  // the first enable had reached exposure. Original -1/null stay distinct.
  batchTabs(leaf,false);
 }
 function release(leaf,done=()=>{}){
  if(!leaf)return;
  if(leaf===interactiveLeaf){done();return}
  if(nativeAccess){
   if(warmRooms.get(active)!==leaf||closing)return;
   leaf.inert=false;interactiveLeaf=leaf;
   mark('room-access-native',{key:leaf.dataset.leaf,open:true});
   emitAccess&&window.dispatchEvent(new CustomEvent('d16:access-change',{detail:{leaf,interactive:true}}));done();return;
  }
  batchTabs(leaf,true,()=>{
   if(warmRooms.get(active)!==leaf||closing)return;
   leaf.removeAttribute('aria-hidden');interactiveLeaf=leaf;
   emitAccess&&window.dispatchEvent(new CustomEvent('d16:access-change',{detail:{leaf,interactive:true}}));done();
  });
 }
 function focusRoom(leaf=warmRooms.get(active),dest=null){
  cancelAnimationFrame(focusFrame);
  focusFrame=requestAnimationFrame(()=>{focusFrame=requestAnimationFrame(()=>{
   if(!window.orreryLeafInteractive354(leaf)||warmRooms.get(active)!==leaf)return;
   const node=dest||leaf.querySelector('h1');if(node){if(!node.hasAttribute('tabindex'))node.tabIndex=-1;node.focus({preventScroll:true})}
  })});
 }
 function tellJournal(leaf){
  const room=leaf.querySelector('.journal-room');
  if(room)room.dispatchEvent(new CustomEvent('journal:room-activated',{bubbles:true}));
 }
 function resetRoom(key,leaf){
  if(!dirtyRooms.has(key))return;
  leaf.scrollTop=0;
  if(key==='reading')tellJournal(leaf);
  dirtyRooms.delete(key);
 }
 function journalLinkState(leaf,id){
  if(!id||leaf.dataset.leaf!=='reading')return {};
  const target=document.getElementById(id),detail=id.replace(/^reading--(?:page-)?/,'');
  const page=/^(book|clip)-\d+$/.test(detail)?leaf.querySelector('[data-jm-detail="'+detail+'"]'):null;
  const kind=(page||target)?.closest('.jm-panel')?.dataset.panel;
  const route=target?.dataset.route;
  return {jmIssue:kind||(route!==undefined?String(+route+1).padStart(2,'0'):'01'),jmDetail:page?detail:null};
 }
 function scrollToTarget(leaf,id){
  if(!id)return null;
  let dest=document.getElementById(id);if(!dest||!leaf.contains(dest))return null;
  if(dest.dataset.jmDetail)dest=leaf.querySelector('[data-page="'+dest.dataset.jmDetail+'"]')||dest;
  dest.scrollIntoView({block:'start',behavior:'instant'});return dest;
 }
 function mount(key,record,opts={}){
  const leaf=warmRooms.get(key)||stage(key);if(!leaf)return false;
  const oldKey=active&&active!==key?active:null;
  if(oldKey){const previous=warmRooms.get(oldKey);park(previous);roomPark(previous,true);}
  showResident(key);
  if(speculative===key)speculative=null;
  const previousRoom=leafFromHash(),parent=history.state;
  const fromDial=!previousRoom||parent?.dialParent===true;
  const depth=previousRoom&&parent?.dialParent===true?(parent.depth||1)+1:1;
  if(!opts.fromFlight)resetRoom(key,leaf);
  if(!opts.fromFlight||!flightScene?.gated){
   mark('room-input-gate-start',{key});trapOff(true);mark('room-input-gate-end',{key});
  }
  active=key;closing=false;pendingHistory=false;
  if(!opts.fromFlight){
   window.orrerySurfaceRoute353?.(true);
   if(!opts.snapshot)gateRoomTree(true);
  }
  if(routeAccess)firstRoomTab=opts.snapshot||opts.skipSemantic?null:leaf;
  if(record){
   mark('room-history-write-start',{key});
   try{history.pushState({boundRoom:key,dialParent:fromDial,depth,...journalLinkState(leaf,opts.anchor)},'','#'+orbKey+key)}catch(_){location.hash=orbKey+key}
   mark('room-history-write-end',{key});
  }
  const ownerEpoch=navEpoch;
  const ownsTail=()=>active===key&&warmRooms.get(key)===leaf&&!closing&&navEpoch===ownerEpoch;
  const semanticTail=()=>{
   if(!ownsTail())return;
   tellJournal(leaf);const dest=scrollToTarget(leaf,opts.anchor);
   if(opts.snapshot||routeAccess)return;
   const expose=()=>{
    if(ownsTail())release(leaf,()=>{if(!opts.skipFocus)focusRoom(leaf,dest)});
   };
   // The pre-gate, journal bookkeeping, room access flip, and heading
   // focus no longer converge on one render opportunity. No forced wait
   // before optical landing, and no change to journal or anchor content.
   if(nativeAccess&&opts.fromFlight)requestAnimationFrame(()=>onMaybeIdle(expose,120));
   else expose();
  };
  if(!opts.skipSemantic&&accessMode!=='none'){
   if(opts.admitEarly){
    // Fresh/parked rooms are initialized before exposure. Never restore an
    // older issue on top of a first click or an ensuing article navigation.
    const snapshot=history.state;
    if(key==='reading'||opts.anchor){
     const ms=accessQuery.get('commit')==='baseline'?265:310;
     setTimeout(()=>quiet(()=>{
      if(!opts.ticket?.touched&&ownsTail()&&history.state?.jmIssue===snapshot?.jmIssue&&history.state?.jmDetail===snapshot?.jmDetail){
       mark('room-semantic-tail-start',{key});semanticTail();mark('room-semantic-tail-end',{key});
      }
     },180),ms);
    }
   }else if(opts.fromFlight)requestAnimationFrame(()=>onMaybeIdle(semanticTail,240));
   else semanticTail();
  }
  if(oldKey&&!poolEnabled)quiet(()=>drop(oldKey));
  return true;
 }
 function finishShift(commit=true){
  if(!shifting)return;
  const {key,old,leaf,run,resolve,record,anchor}=shifting;shifting=null;
  if(commit){
   mark('room-crossfade-end',{key});mount(key,record,{anchor});
   // This runs after the optical boundary in idle time. Remove the
   // opacity-zero outgoing sibling before cancelling its animation.
   if(poolEnabled)roomPark(old,true);else drop(old.dataset.leaf);run.cancel();
   if(routeAccess&&key==='atlas')dispatchEvent(new Event('d16:atlas-route-settled'));
  }else{if(poolEnabled){roomPark(leaf,true);showResident(old.dataset.leaf)}run.cancel();if(!routeAccess)release(old);if(old===interactiveLeaf)emitAccess&&window.dispatchEvent(new CustomEvent('d16:access-change',{detail:{leaf:old,interactive:true}}));}
  resolve();
 }
 function crossfade(key,record,anchor){
  const epoch=++navEpoch,old=warmRooms.get(active);
  function start(ok){
   if(!ok||epoch!==navEpoch||!old||warmRooms.get(active)!==old||closing)return;
   finishShift(false);const leaf=warmRooms.get(key);if(!leaf)return;
   showResident(key,old);
   let resolve;const done=new Promise(r=>{resolve=r}),duration=240,hold=1500;
   const run=old.animate([
    {opacity:opacityCap,offset:0,easing:'cubic-bezier(.24,.63,.30,1)'},
    {opacity:0,offset:duration/hold},{opacity:0,offset:1}
   ],{duration:hold,fill:'both'});
   const state={key,old,leaf,run,done,resolve,record,anchor};
   shifting=state;mark('room-crossfade-start',{key,from:old.dataset.leaf});
   const settle=()=>{
    if(shifting!==state)return;
    if((run.currentTime??0)<duration){requestAnimationFrame(settle);return}
    mark('room-crossfade-optical-end',{key});
    setTimeout(()=>onMaybeIdle(()=>{if(shifting===state)finishShift()},280),90);
   };
   requestAnimationFrame(settle);
  }
  const ok=warm(key,45);
  if(ok===true)start(true);
  else Promise.resolve(ok).then(isReady=>{if(!isReady&&epoch===navEpoch&&!closing&&active){keepOnly(key);isReady=!!stage(key)}start(isReady)});
 }
 window.focusActiveOrreryRoom=()=>focusRoom();
 function cancelScene(){
  if(!flightScene)return;
  const {key,gated}=flightScene;window.setOrreryColdPaper356?.(false);flightScene=null;
  if(gated&&!active)trapOff(false);
  if(!active)gateRoomTree(false);
  if(key!==active)quiet(()=>{if(key!==active&&key!==flightScene?.key){if(poolEnabled)roomPark(warmRooms.get(key),true);else if(key!==speculative)drop(key)}});
 }
 window.cancelPreparedOrreryRoom=cancelScene;
 function coldAccessRecorder(saved){
  let heading=false;
  return node=>{
   if(!heading&&node.localName==='h1'){heading=true;node.tabIndex=-1}
   if(node.localName==='img'&&node.hasAttribute('src')){
    const src=node.getAttribute('src')||'';
    const eager=/\/v34-journal\/issue-0[1-6]\.webp$|\/plates\/(build|travel|read|work)\.webp$/.test(src);
    node.loading=eager?'eager':'lazy';node.decoding='async';
    if(eager)node.fetchPriority='high';
   }
   if(!routeAccess&&!nativeAccess&&node.matches(focusable)){saved.set(node,node.getAttribute('tabindex'));setTab(node,'-1')}
  };
 }
 // Both cold phases use the same ticket; preparation cannot change live DOM.
 window.prepareColdOrreryRoom355=async()=>{
  const ticket=flightScene;
  if(!ticket)return false;if(ticket.leaf||ticket.payload)return true;
  if(ticket.loading)return ticket.loading;
  ticket.loading=(async()=>{
   const {key}=ticket,known=warmRooms.get(key);
   if(known){ticket.payload={known};mark('room-cold-payload-ready',{key,resident:true});return true}
   if(!window.cloneOrreryRoom354)return false;
   try{
    const saved=new Map();
    const leaf=await window.cloneOrreryRoom354(document.getElementById('leaf-'+key),()=>flightScene===ticket,coldAccessRecorder(saved));
    if(flightScene!==ticket||!leaf)return false;
    ticket.payload={leaf,saved};mark('room-cold-payload-ready',{key,resident:false});return true;
   }catch(error){mark('room-cold-clone-error',{key,error:String(error)});return false}
  })();
  return ticket.loading;
 };
 // Called only under the fully opaque paper, in a frame selected by flight.js.
 window.attachColdOrreryRoom355=()=>{
  const ticket=flightScene;
  if(!ticket)return false;if(ticket.leaf)return true;
  if(!ticket.payload)return false;
  const {key,payload}=ticket,prior=speculative;speculative=key;invalidateWarm();
  const old=payload.known,started=performance.now();
  // The cold shell can be attached atomically without asking the renderer
  // to lay out all below-fold sections in that same update. These holds
  // are temporary and are released one branch at a time under the cover.
  const deferred=!old&&routeAccess&&payload.leaf?[...payload.leaf.querySelectorAll('main > section,main > article')]:[];
  for(const part of deferred)part.setAttribute('data-cold-layout-hold','');
  ticket.layoutSections=deferred;
  const leaf=old?.isConnected?old:payload.leaf?stage(key,payload.leaf,payload.saved):null;
  if(!leaf)return false;
  // A returned/scrolled resident needs its idle reset, but a new leaf needs
  // only append here; no forced geometry reads or paint during attach.
  if(old?.isConnected)resetRoom(key,leaf);
  ticket.leaf=leaf;ticket.payload=null;showResident(key);
  mark('room-cold-staged',{key,assembly:old?.isConnected?'resident':'chunked',duration:performance.now()-started,covered:true});
  if(prior&&prior!==key&&!poolEnabled)quiet(()=>{if(speculative!==prior)drop(prior)},550);
  return true;
 };

 window.releaseColdRoomLayout3512=async()=>{
  const ticket=flightScene;
  if(!ticket?.leaf)return false;
  const valid=()=>flightScene===ticket&&ticket.covered&&!closing;
  for(const node of ticket.layoutSections||[]){
   if(!await poolSlice(valid,()=>{node.removeAttribute('data-cold-layout-hold');return true},'cold-unhold-section',ticket.key))return false;
   await laterFrame();
  }
  // After the final staged layout has its own render opportunity, hand
  // off to the optical reveal; cancellation keeps native history intact.
  return valid();
 };
 window.bindOrreryRoom=a=>{
  const key=roomKey(a),known=warmRooms.get(key),isReady=readyRooms.has(key)&&!!known;
  if(!map.has(key)||active||flightScene)return false;
  navEpoch++;clearTimeout(releaseWarm);clearTimeout(touchTimer);
  flightScene={key,leaf:isReady?known:null,cold:!isReady,seeded:false,covered:false,navigation:null};
  // Keep a speculative job from measuring live geometry after its rAF
  // await while a cold request owns the flight. Detached clone stays separate.
  invalidateWarm();
  if(isReady)showResident(key);
  // The selected room is painted already. Expose the outer AX container
  // while the paper still covers it; no per-room write at touchdown.
  if(isReady)gateRoomTree(true);
  mark('room-layer-show',{key,mode:isReady?'warm':'cold',viewport:known?.dataset.roomViewport});
  return true;
 };
 const coldReturnHit=document.createElement('button');
 coldReturnHit.type='button';coldReturnHit.id='cold-return-hit356';coldReturnHit.className='d35-return';
 coldReturnHit.setAttribute('aria-hidden','true');coldReturnHit.tabIndex=-1;
 Object.assign(coldReturnHit.style,{opacity:'0',pointerEvents:'none',zIndex:'40',transform:'none',transition:'none'});
 document.getElementById('dial-surface')?.append(coldReturnHit);
 let coldTouch=null;
 coldReturnHit.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')coldTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
  e.preventDefault();
 });
 coldReturnHit.addEventListener('pointercancel',()=>{coldTouch=null});
 coldReturnHit.addEventListener('pointerup',e=>{
  const start=coldTouch;coldTouch=null;
  // Some mobile WebKit configurations omit click after prevented pointerdown.
  if(e.pointerType!=='touch'||!start||e.pointerId!==start.id||Math.hypot(e.clientX-start.x,e.clientY-start.y)>12)return;
  e.preventDefault();e.stopPropagation();if(flightScene?.covered&&!flightScene.navigation)window.queueOrreryReturn356();
 });
 coldReturnHit.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(!flightScene?.navigation)window.queueOrreryReturn356()});
 window.setOrreryColdPaper356=on=>{
  const covered=!!on&&!!flightScene?.cold;
  if(flightScene){
   if(covered&&!flightScene.covered)flightScene.coveredAt=performance.now();
   flightScene.covered=covered;
  }
  coldReturnHit.style.pointerEvents=covered?'auto':'none';
  if(covered)dispatchEvent(new Event('d16:cold-paper-hold356'));
 };
 window.orreryColdPaperAge356=()=>flightScene?.covered?performance.now()-flightScene.coveredAt:-1;
 function queueCold(kind,destination=null){
  const ticket=flightScene;
  if(!ticket?.cold)return false;
  // A later explicit request must not overwrite an actual browser-history
  // destination, but a later real pop can refine that destination.
  if(kind==='return'&&ticket.navigation?.kind==='pop')return true;
  ticket.navigation={kind,destination};
  mark('room-cold-navigation-queued',{key:ticket.key,kind,destination,covered:ticket.covered});
  return true;
 }
 window.orreryColdFailureDisposition3511=()=>{
  const ticket=flightScene,navigation=ticket?.navigation;
  if(!navigation)return 'fallback';
  if(navigation.kind==='pop')return 'cancel';
  return ticket.seeded&&leafFromHash()===ticket.key?'back':'cancel';
 };
 window.queueOrreryReturn356=()=>queueCold('return');
 window.seedColdOrreryHistory356=()=>{
  const ticket=flightScene;
  if(!ticket?.cold||ticket.seeded||ticket.navigation?.kind==='pop')return false;
  // Actual legal room route, never a dummy entry. A cold Back can now be a
  // native same-document pop even from a newly opened offline index.
  try{
   history.pushState({boundRoom:ticket.key,dialParent:true,depth:1},'','#'+orbKey+ticket.key);
   ticket.seeded=true;mark('room-cold-history-seeded',{key:ticket.key});return true;
  }catch(error){mark('room-cold-history-error',{key:ticket.key,error:String(error)});return false}
 };
 window.exposeOrreryCoveredAX359=()=>gateRoomTree(true);
 window.prepareOrreryCommit355=()=>{
  if(flightScene?.leaf&&!flightScene.gated){flightScene.gated=true;trapOff(true);mark('room-state-access-pre-gated',{key:flightScene.key})}
 };
 if(routeAccess)window.orreryAdmitVisible3511=()=>commitFlight(true);
 window.commitActiveOrreryRoom=()=>commitFlight(false);
 function commitFlight(early){

  if(!flightScene?.leaf)return false;
  const ticket=flightScene,{key,navigation,seeded}=ticket;
  const replay=!!navigation&&!(navigation.kind==='pop'&&navigation.destination===key);
  mark('room-state-commit-start',{key});
  const ok=mount(key,!seeded&&navigation?.kind!=='pop',{fromFlight:true,skipFocus:replay,skipSemantic:replay,admitEarly:early,ticket});
  cancelScene();mark('room-state-commit-end',{key,ok});
  if(ok&&replay)addEventListener('warp:finished',()=>{
   if(active!==key||layerActive())return;
   const {kind,destination}=navigation;
   mark('room-cold-navigation-replay',{key,kind,destination});
   if(kind==='pop'&&destination)crossfade(destination,false);
   else beginReturn(kind==='return');
  },{once:true});
  if(ok&&early)admittedTicket=ticket;
  return ok;
 }
 let admittedTicket=null;
 function conceal(){
  if(poolEnabled)poolNotBefore=performance.now()+690;
  admittedTicket=null;navEpoch++;finishShift(false);cancelScene();cancelAnimationFrame(focusFrame);
  const prior=active;
  if(prior){
   if(routeAccess&&warmRooms.get(prior)?.contains(document.activeElement))document.activeElement?.blur();
   if(!poolEnabled&&speculative&&speculative!==prior){const obsolete=speculative;quiet(()=>drop(obsolete),550)}
   speculative=prior;park(warmRooms.get(prior));
  }
  trapOff(false);active=null;closing=false;pendingHistory=false;firstRoomTab=null;
  if(routeAX&&prior){
   const epoch=navEpoch;
   setTimeout(()=>quiet(()=>{
    if(navEpoch!==epoch||active||flightScene||closing)return;
    if(poolEnabled&&!baselineReturnTail){
     const leaf=warmRooms.get(prior);
     mark('return-leaf-ax-start',{key:prior});leaf?.setAttribute('aria-hidden','true');mark('return-leaf-ax-end',{key:prior});
     // There is no accessible sibling left. Keep the outer write out of
     // the first-return window; a new ticket invalidates this callback.
     setTimeout(()=>quiet(()=>{if(navEpoch===epoch&&!active&&!flightScene&&!closing){
      mark('return-holder-ax-start');gateRoomTree(false);mark('return-holder-ax-end');
     }},180),430);
    }else{mark('return-holder-ax-start');gateRoomTree(false);mark('return-holder-ax-end');}
   },180),310);
  }
  const resetParked=()=>quiet(()=>{if(speculative===prior&&!active&&!flightScene){
   const leaf=warmRooms.get(prior);if(leaf){mark('return-parked-room-reset',{key:prior});resetRoom(prior,leaf)}
   if(hoverDevice.matches){clearTimeout(releaseWarm);releaseWarm=setTimeout(()=>{if(speculative===prior&&!active&&!flightScene){speculative=null;quiet(()=>drop(prior))}},950)}
  }},550);
  if(prior){
   if(poolEnabled&&!baselineReturnTail){
    // Do not scroll/rebuild the parked leaf around the original +1335ms window.
    setTimeout(()=>quiet(()=>{if(active||flightScene||closing||warmJob?.key===prior||readyRooms.has(prior))return;roomPark(warmRooms.get(prior),true);schedulePool()},220),680);
   }else if(baselineReturnTail)resetParked();
   else setTimeout(resetParked,240);
  }

  handoff=null;
 }
 function beginReturn(explicit=false){
  if(!active){if(explicit)queueCold('return');return}
  if(closing)return;
  navEpoch++;finishShift(false);
  const a=map.get(active),state=history.state;closing=true;pendingHistory=false;
  if(!routeAccess&&warmRooms.get(active)?.contains(document.activeElement))document.activeElement?.blur();
  // A previously visible room may be scrolled. Invalidate its hot token
  // without reading layout in the return input; only the cold admission
  // or post-return idle path resets the scroll box.
  readyRooms.delete(active);dirtyRooms.add(active);
  const finish=()=>{
   conceal();
   const restoreFocus=()=>{
    if(active||flightScene||closing)return;
    originFocus=baselineReturnTail?null:a;
    try{mark('return-origin-focus-start',{key:roomKey(a)});a.focus({preventScroll:true});mark('return-origin-focus',{key:roomKey(a)})}
    finally{originFocus=null}
   };
   if(baselineReturnTail)requestAnimationFrame(restoreFocus);
   else requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(restoreFocus)));
   if(!explicit)return;
   if(state?.dialParent===true){
    returnCommit=true;history.go(-Math.max(1,state.depth||1));
   }else history.replaceState(null,'',location.pathname+location.search);
  };
  if(typeof window.orreryFurl==='function'&&window.orreryFurl(a,finish))return;
  window.orrerySurfaceRoute353?.(false);finish();
 }
 // Keep logical controls from executing against a retiring room, with no
 // compositing/state-selector changes while either motion is on-screen.
 for(const kind of ['click','auxclick','dblclick','keydown','contextmenu'])holder.addEventListener(kind,e=>{
  const leaf=leafFor(e.target);
  if(leaf&&!window.orreryLeafInteractive354(leaf)){e.preventDefault();e.stopImmediatePropagation();return}
  if(leaf&&admittedTicket?.leaf===leaf&&e.isTrusted)admittedTicket.touched=true;
 },{capture:true,passive:false});
 document.addEventListener('focusin',e=>{
  if(focusGuard)return;
  const leaf=leafFor(e.target),home=homeNodes.some(n=>n.contains(e.target));
  if(routeAccess&&firstRoomTab===leaf&&window.orreryLeafInteractive354(leaf))firstRoomTab=null;
  if((leaf&&!window.orreryLeafInteractive354(leaf))||(home&&!introOpen)){
   e.stopImmediatePropagation();focusGuard=true;
   e.target.blur?.();
   const owner=roomOwner();
   const target=window.orreryLeafInteractive354(owner)&&owner?.querySelector('h1')||(introOpen?head?.querySelector('a'):null);
   target?.focus({preventScroll:true});focusGuard=false;
  }
 },true);
 // During the short batched handoff, emulate only the dial's six entries
 // to prevent stale parked-room tabindex values from intercepting Tab.
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&flightScene?.covered&&queueCold('return')){e.preventDefault();return}
  if(e.key!=='Tab'||e.altKey||e.metaKey||e.ctrlKey)return;
  if(closing||shifting){e.preventDefault();return}
  if(routeAccess){
   const owner=roomOwner();
   if(window.orreryLeafInteractive354(owner)&&firstRoomTab===owner&&!layerActive()){
    if(!e.shiftKey){
     const heading=owner.querySelector('h1');firstRoomTab=null;
     if(heading){e.preventDefault();heading.focus({preventScroll:true});mark('room-first-tab-heading',{key:active});return;}
    }
   }
   if(!introOpen&&!owner){e.preventDefault();return}
   if(introOpen&&!owner){
    const current=homeControls.indexOf(document.activeElement),last=homeControls.length-1;
    // Preserve six native entries, then keep Tab on the visible dial
    // rather than reaching a speculative leaf or the document scroller.
    if(current<0||(!e.shiftKey&&current===last)||(e.shiftKey&&current===0)){
     e.preventDefault();homeControls[e.shiftKey?last:0]?.focus({preventScroll:true});return;
    }
   }
   return;
  }
  if(!introOpen||!suppressed.size)return;
  const current=homeControls.indexOf(document.activeElement);
  const next=(current<0?(e.shiftKey?homeControls.length-1:0):(current+(e.shiftKey?-1:1)+homeControls.length)%homeControls.length);
  e.preventDefault();homeControls[next]?.focus({preventScroll:true});
 },true);
 holder.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||e.button)return;
  const href=a.getAttribute('href');
  if(/^index\.html\?return=/.test(href)){e.preventDefault();if(closing||pendingHistory)return;handoff=a;pendingHistory=true;beginReturn(true);return}
  if(href[0]==='#'){const dest=document.getElementById(href.slice(1));if(dest&&warmRooms.get(active)?.contains(dest)){e.preventDefault();dest.scrollIntoView({block:'start'});if(!dest.hasAttribute('tabindex'))dest.tabIndex=-1;dest.focus({preventScroll:true});}return}
  const m=href.match(/^(build|freedom|reading|work|atlas)\.html(?:#(.*))?$/);
  if(m){
   e.preventDefault();const anchor=m[2]?m[1]+'--'+m[2]:null;
   if(m[1]!==active){if(m[1]==='reading'&&anchor)e.stopPropagation();crossfade(m[1],true,anchor)}
   else if(anchor){const leaf=warmRooms.get(active),dest=scrollToTarget(leaf,anchor);if(dest)focusRoom(leaf,dest)}
  }
 });
 function warmNeighbour(e){
  const a=e.target.closest('.site-nav a[href],.s-node[href]');
  const key=roomKey(a);
  if(!routeAccess&&active&&key&&key!==active&&!closing&&!shifting&&!flightScene)warm(key,110);
 }
 holder.addEventListener('pointerover',e=>{updateAtlas(e.target.closest('.s-node'));if(hoverDevice.matches)warmNeighbour(e)});
 holder.addEventListener('focusin',warmNeighbour);
 holder.addEventListener('focusin',e=>updateAtlas(e.target.closest('.s-node')));
 function reconcile(reason){
  const key=leafFromHash();
  if(flightScene?.cold&&(reason==='pop'||reason==='hash')){
   if(reason==='pop'||flightScene.navigation?.kind!=='pop')queueCold('pop',key);
   return;
  }
  if(returnCommit&&!key&&!active){if(reason==='pop')returnCommit=false;return}
  if(reason==='hash'&&!key&&!active&&!flightScene)return;
  if(reason==='pop'&&!key&&active){beginReturn();return;}
  if(reason==='hash'&&((!key&&closing)||(key&&key===active&&!closing)))return;
  const previous=map.get(active);
  if(!active||closing||reason==='cache'||layerActive())window.orreryClear?.();
  if(key){
   if(key!==active||closing){
    if(reason==='pop'&&active&&!closing)crossfade(key,false);
    else{finishShift(false);mount(key,false)}
   }else if(reason==='cache')window.orrerySurfaceRoute353?.(true);
   return;
  }
  window.orrerySurfaceRoute353?.(false);conceal();previous?.focus({preventScroll:true});
 }
 window.addEventListener('popstate',()=>reconcile('pop'));
 window.addEventListener('hashchange',()=>reconcile('hash'));
 window.addEventListener('pageshow',e=>{if(e.persisted)reconcile('cache');});
 window.bindReturnSnapshot=(a)=>{const k=roomKey(a),ok=!!k&&mount(k,false,{skipFocus:true,snapshot:true});if(ok){closing=true;gateRoomTree(false)}return ok;};
 window.dropReturnSnapshot=()=>conceal();
 const key=leafFromHash();if(key)mount(key,false);
})();
