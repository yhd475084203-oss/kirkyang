(()=>{'use strict';
 const dial=document.querySelector('#orrery'), holder=document.querySelector('#binding');
 const homePlane=dial.parentElement,surface=document.querySelector('#dial-surface');
 const links=[...dial.querySelectorAll('[data-planet]')], fine=matchMedia('(hover:hover) and (pointer:fine)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let active=null,phase=null,generation=0,prior=null,hover=null,dwell=0,settled=true;
 const open=()=>!!window.orreryRoomOpen353?.();
 let restRoom=false,shield;
 const BASE=1405,BACK=900,SPAN=86400000;
 const query=new URLSearchParams(location.search);
 const opacityCap=query.get('opaque')==='full'?1:.996;
 const cap=value=>Math.min(value,opacityCap);
 const capped=frames=>frames.map(k=>typeof k.opacity==='number'?{...k,opacity:cap(k.opacity)}:k);
 const fastAdmission=()=>typeof window.orreryAdmitVisible3511==='function';
 const oldGround=query.get('ground')==='scale';
 // Diagnostic 2×2: all four keep the exact same warm admission/commit.
 const handoff=['legacy','surface','optics','split'].includes(query.get('handoff'))?query.get('handoff'):'legacy';
 const lateSurface=handoff==='surface'||handoff==='split', heldOptics=handoff==='optics'||handoff==='split';
 // Explicit handoff variants remain v3.5.9 transition controls.
 const sharedPaper=!query.has('handoff')&&query.get('paper')!=='baseline';
 const softReturnLayer=sharedPaper&&query.get('returnLayer')!=='step';
 const splitCommit=sharedPaper&&query.get('commit')!=='baseline';
 const tailControl=query.get('returnTail')==='baseline';
 const slowColdReveal=query.get('coldReveal')==='delay';
 window.orrerySetHomeShield354=on=>{if(shield)shield.style.pointerEvents=on?'auto':'none'};
 shield=document.createElement('div');shield.className='dial-input-shield';shield.setAttribute('aria-hidden','true');surface.prepend(shield);
 window.orreryFlightPhase353=()=>phase;
 window.orrerySurfaceRoute353=value=>{
  if(phase)return;
  if(restRoom!==value){
   generation++;pendingReturn=null;restRoom=value;
   // Native hash/BFCache/standalone restoration is a stationary path,
   // not an input operation on the normal return animation.
   resetStationary();
   if(sharedPaper)paperPose(value);else surface.style.opacity=value?'0':String(opacityCap);layer.style.opacity='0';
   mark('rail-native-still-pose',{room:value});
  }
  restartOrbit();
 };
 const layer=document.createElement('div');layer.id='warp-flight';layer.setAttribute('aria-hidden','true');
 const wash=document.createElement('div'), warp=document.createElement('div'), globe=document.createElement('div');
 const seal=document.createElement('div');seal.className='warp-seal';
 const returnGlobe=globe.cloneNode(),returnWarp=warp.cloneNode();
 wash.className='warp-wash-bank';warp.className=returnWarp.className='warp-streaks';globe.className=returnGlobe.className='warp-globe';
 returnGlobe.style.opacity='0';returnWarp.style.opacity='0';layer.append(wash,warp,globe,returnWarp,returnGlobe,seal);surface.append(layer);
 // Rasterize the thirty-three lengths once; only this one streak texture
 // moves through the flight (instead of re-layerizing three SVG/DOM bands).
 const streak=document.createElement('canvas');streak.width=streak.height=842;streak.className='warp-streak-texture';
 const ctx=streak.getContext('2d');if(ctx){
  ctx.translate(421,421);
  for(let i=0;i<33;i++){
   const depth=i%3,d=depth+1,start=(24+(i*53)%143)*(.72+d*.34),length=(12+((i*11)%31)*d)*1.15;
   ctx.save();ctx.rotate(i*137.508*Math.PI/180);
   const ink=ctx.createLinearGradient(start,0,start+length,0);
   ink.addColorStop(0,'#66534b00');ink.addColorStop(.75,i%4===0?'#a4733f':'#66534b');ink.addColorStop(1,'#66534b00');
   ctx.globalAlpha=.42+.16*d;ctx.strokeStyle=ink;ctx.lineWidth=.65+depth*.26;
   ctx.beginPath();ctx.moveTo(start,0);ctx.lineTo(start+length,0);ctx.stroke();ctx.restore();
  }
  warp.append(streak);
  const returnStreak=streak.cloneNode();returnStreak.getContext('2d')?.drawImage(streak,0,0);returnWarp.append(returnStreak);
 }
 const notes=['580 亿 token 之后','珠峰 · 欧洲 · 南岛','11 篇文章 · 7 本书','光伏装机 · 银行考核','第二大脑'];
 const tones=links.map(a=>getComputedStyle(a).getPropertyValue('--inkp'));
 const washes=tones.map(t=>{const paper=document.createElement('div');paper.className='warp-wash';paper.style.setProperty('--tone',t);wash.append(paper);return paper});
 for(const a of links){const i=+a.dataset.planet,n=document.createElement('span');n.className='warp-tag';n.setAttribute('aria-hidden','true');const b=document.createElement('b'),s=document.createElement('small');b.textContent='图版 0'+(i+1)+' · '+a.dataset.title;s.textContent=notes[i];n.append(b,s);a.append(n);}
 const textureReady=new Set(),textureDecode=[];
 const proofs=links.map((a,i)=>{const im=new Image();im.src='assets/v33-materials/flight-'+i+'.webp';im.alt='';im.style.opacity='0';globe.append(im);
  textureDecode[i]=im.decode().then(()=>{textureReady.add(i);mark('flight-texture-decode',{planet:i,ok:true});return true},()=>{mark('flight-texture-decode',{planet:i,ok:false});return false;});return im;});
 const returnProofs=proofs.map(im=>{const q=im.cloneNode();returnGlobe.append(q);return q});
 let proofIndex=-1,geometry=null;
 const num=v=>Number(v.toFixed(6));
 const smooth=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)};
 const path=t=>{const a=.10,b=.85,c=.15;let q=t-a/2;
  if(t<a){const u=t/a;q=a*(u*u*u-.5*u*u*u*u)}
  else if(t>b){const u=(t-b)/c;q=b-a/2+c*(u-u*u*u+.5*u*u*u*u)}
  return q/.875;
 };
 const samples=(fn,n=60)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return {offset:t,...fn(path(t),t)}});
 const reverse=frames=>frames.slice().reverse().map(k=>({...k,offset:1-k.offset}));
 const opticalTrack=(x,y,dx,dy,unit)=>samples((p,t)=>({transform:'translate3d('+num(x-64+dx*p)+'px,'+num(y-64+dy*p)+'px,0) scale('+num(unit*Math.exp(Math.log(8)*p))+')',opacity:1-smooth((t-.77)/.23)}));
 const ground=samples((p,t)=>({opacity:1-smooth((t-.31)/.58),...(oldGround?{transform:'translate3d(0,0,0) scale('+num(Math.exp(Math.log(1.05)*p))+')'}:{})}),36);
 const streakTrack=(x,y,dx,dy)=>samples((p,t)=>({transform:'translate3d('+num(x+dx*p)+'px,'+num(y+dy*p)+'px,0) scale('+num(.23+1.32*p)+')',opacity:.69*smooth((t-.09)/.23)*(1-smooth((t-.65)/.30))}),36);
 const ink=samples((p,t)=>({opacity:smooth((t-.55)/.32)}),30);
 const room=samples((p,t)=>({opacity:1-smooth((t-.75)/.25)}),60);
 const calmRoom=[{offset:0,opacity:1},{offset:1,opacity:0}];
 // Two effects are allocated at boot for the two preference modes, but only
 // one can target the paper at a time. Never layer separate leg effects.
 const sharedRoom=[{offset:0,opacity:1},{offset:.75,opacity:1,easing:'cubic-bezier(.333333,0,.666667,1)'},{offset:1,opacity:0}];
 const paperDeck=sharedPaper?[sharedRoom,calmRoom].map(frames=>
  new Animation(new KeyframeEffect(surface,capped(frames),{duration:BASE,fill:'both',easing:'linear'}),document.timeline)):null;
 let paperMotion=paperDeck?.[reduced.matches?1:0]??null;
 if(paperMotion){paperMotion.currentTime=0;paperMotion.pause()}
 function paperPose(inRoom){
  if(!paperMotion)return;
  paperMotion.pause();paperMotion.currentTime=inRoom?BASE:0;
 }
 function startPaper(direction,calm,covered=false){
  const back=direction==='inbound';
  const rate=(back?-1:1)*BASE/(calm?200:back?BACK:BASE);
  // Preference changes are admitted at home, outside the return input.
  const track=paperMotion;
  if(covered&&!calm){
   // The old cold route holds stationary opaque ink here. The skipped
   // 0..75% samples all have opacity 1; their visual result is identical.
   track.currentTime=BASE*.75;
   mark('paper-covered-seek',{phase:direction,time:track.currentTime});
  }
  if(track.playbackRate!==rate)track.updatePlaybackRate(rate);
  track.play();effects.add(track);
  mark('paper-shared-play',{phase:direction,rate,covered,mode:track===paperDeck[1]?'reduce':'motion'});
  return track;
 }
 function adoptPaperPreference(){
  if(!sharedPaper||phase||restRoom||open())return;
  const wanted=paperDeck[reduced.matches?1:0];
  if(wanted===paperMotion)return;
  paperMotion.cancel();effects.delete(paperMotion);paperMotion=wanted;paperPose(false);
 }
 const warmed=new Map(), effects=new Set();
 const prepMode=query.get('prep')==='room'?'room':'load';
 let armed=null,refreshTimer=0,queued=null,priming=false,currentBank=null,pendingReturn=null,homeRestAt=0;
 const idle=(fn,timeout=120)=>window.scheduleOrreryIdle356(fn,{timeout});
 const afterTwo=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
 const idleQuiet=(fn,min=3.5)=>window.scheduleOrreryIdle356(d=>{
  if(d.didTimeout||d.timeRemaining()<min){afterTwo(()=>idleQuiet(fn,min));return}fn(d);
 });
 const tailOpacity=[{offset:0,opacity:1},{offset:.98,opacity:1},{offset:1,opacity:0}];
 const coldFade=room.filter(k=>k.offset>=.75).map(k=>({...k,offset:(k.offset-.75)/.25}));
 const coldFadeTime=BASE*.25, gate=.01;
 function rail(el,frames,duration,lag=0){
  frames=capped(frames);const last=frames.at(-1);
  const a=new Animation(new KeyframeEffect(el,[...frames.map((k,i)=>({...k,offset:(k.offset??i/(frames.length-1))*duration/SPAN})),{...last,offset:1}],{delay:gate+lag,duration:SPAN,fill:'forwards',easing:'linear'}),document.timeline);
  // The parked pre-start time is outside the effect, so higher-priority
  // banks do not override a lower playing bank. Preserve held endpoints.
  a.persist?.();
  return {a,duration:duration+gate+lag,el};
 }
 function play(item){item.a.play();effects.add(item.a);if(currentBank)currentBank.used.add(item.a);if(document.hidden){item.a._warpPaused=true;item.a.pause()}return item}
 function pauseBeforeReturn(item){
  item.a.currentTime=0;item.a.pause();
 }
 function makeOutbound(){
  return {normal:sharedPaper?null:lateSurface?rail(surface,coldFade,coldFadeTime,BASE-coldFadeTime):rail(surface,room,BASE),calm:sharedPaper?null:rail(surface,calmRoom,200),
   ground:rail(homePlane,ground,BASE),wash:rail(wash,ink,BASE),
   tail:heldOptics?null:rail(layer,tailOpacity,BASE),coldOptics:rail(layer,[{opacity:1},{opacity:1}],BASE),
   reveal:sharedPaper?null:rail(surface,coldFade,coldFadeTime),revealCalm:sharedPaper?null:rail(surface,calmRoom,200),
   revealTail:heldOptics?null:rail(layer,tailOpacity,coldFadeTime)};
 }
 function makeReturn(calm){
  const duration=calm?200:BACK, definitions=calm?
   [[surface,reverse(calmRoom)],[homePlane,[{opacity:1},{opacity:1}]],[wash,[{opacity:0},{opacity:0}]],[layer,[{opacity:0},{opacity:0}]]]:[
    [surface,reverse(room)],[homePlane,reverse(ground)],[wash,reverse(ink)],
    [layer,softReturnLayer?[{offset:0,opacity:0},{offset:.08,opacity:1},{offset:.93,opacity:1},{offset:1,opacity:0}]:[{offset:0,opacity:0},{offset:.01,opacity:1},{offset:.99,opacity:1},{offset:1,opacity:0}]]
   ];
  return definitions.filter(([el])=>!sharedPaper||el!==surface).map(([el,frame])=>rail(el,frame,duration));
 }
 const banks=[];let roomOrderFloor=0;
 function makeBank(){
  // Composite order is creation order: each bank has outbound below return.
  // Reserve the next order slots up front for consecutive rapid round trips.
  const out=makeOutbound(), ret=prepMode==='load'?makeReturn(false):[], calm=prepMode==='load'?makeReturn(true):[];
  const b={id:banks.length,out,ret,calm,used:new Set(),armed:new Set(),compactDone:false};
  banks.push(b);mark('shell-bank-allocated',{bank:b.id,mode:prepMode,returnTracks:ret.length,calmTracks:calm.length,outboundTracks:Object.values(out).filter(Boolean).length});return b;
 }
 let armTicket=false;
 function armHome(){
  if(restRoom||phase||document.hidden||armTicket)return;
  armTicket=true;
  idleQuiet(()=>{
   armTicket=false;
   if(restRoom||phase||document.hidden)return;
   for(const b of banks){
    const item=[...b.ret,...b.calm,...Object.values(b.out)].find(x=>x&&!b.armed.has(x)&&!b.used.has(x.a));
    if(item){pauseBeforeReturn(item);b.armed.add(item);afterTwo(armHome);break}
   }
  });
 }
 function makeRoomComparisonDeck(bank){
  if(prepMode!=='room'||bank.ret.length)return;
  // Deliberate diagnostic control only. Never used without ?prep=room.
  bank.ret=makeReturn(false);bank.calm=makeReturn(true);roomOrderFloor=banks.length;
  for(const item of [...bank.ret,...bank.calm]){pauseBeforeReturn(item);bank.armed.add(item)}
  mark('return-track-created-in-room',{bank:bank.id,diagnostic:true});
 }
 function pickBank(){const edge=banks.reduce((n,b)=>b.used.size?b.id:n,-1);
  const next=Math.max(edge+1,prepMode==='room'&&edge>=0?roomOrderFloor:0);
  if(banks[next])return banks[next];
  // Exceptional continuous rapid repeats: never create in the press stack.
  return null;
 }
 function resetStationary(){
  // Hash, BFCache or standalone restore, not the trusted hot input route.
  for(const a of effects){if(paperDeck?.includes(a))continue;a.cancel();a.currentTime=0;a.pause()}
  effects.clear();
  for(const b of banks){b.used.clear();if(prepMode==='room'){b.ret=[];b.calm=[]}}
  currentBank=null;
 }
 // Allocate the stable shell and reserve creation order before user input.
 for(let i=0;i<3;i++)makeBank();
 for(const item of [...banks[0].ret,...banks[0].calm]){pauseBeforeReturn(item);banks[0].armed.add(item)}
 mark('shell-bank-created-at-load',{mode:prepMode,banks:banks.length,oldGround,handoff,tailControl,slowColdReveal,sharedPaper,softReturnLayer});
 function clearHover(reset=false){clearTimeout(dwell);hover?.removeAttribute('data-flight-hover');hover=null;if(reset)prior=null;}
 function wakeWarm(){queueMicrotask(()=>window.dispatchEvent(new Event('warp:finished')))}
 let boundary=null;
 function afterRest(turn,delay,fn){
  setTimeout(()=>idle(()=>{if(turn===generation&&!active)fn()},170),delay);
 }
 function observeStop(item,fn){
  const tick=()=>{if(boundary!==item)return;
   if(item.done?item.done():((item.a.currentTime??0)+.05>=item.duration)){boundary=null;fn();return}
   requestAnimationFrame(tick)
  };
  boundary=item;requestAnimationFrame(tick);
 }
 function observePaper(track,back,fn){observeStop({a:track,done:()=>track.playState==='finished'&&(back?(track.currentTime??0)<.05:(track.currentTime??0)>=BASE-.05)},fn)}
 function mark(event,extra={}){window.__d16QA?.push({event,ms:performance.now(),...extra})}
 function retireHome(turn){
  // Do not retire or reset during the first 1.5s after returned home.
  if(turn!==generation||restRoom||phase||performance.now()-homeRestAt<1500)return;
  const usedBanks=banks.filter(b=>b.used.size);
  // The top return keeps the home pose while lower outbound effects leave.
  const list=usedBanks.flatMap(b=>[...b.used].reverse().sort((a,c)=>
   +(b.ret.concat(b.calm).some(x=>x.a===a))- +(b.ret.concat(b.calm).some(x=>x.a===c))
  ).map(a=>[b,a]));
  function part(){
   if(turn!==generation||restRoom||phase||!list.length)return;
   const [b,a]=list.shift(),el=a.effect?.target,isShell=[...Object.values(b.out),...b.ret,...b.calm].some(x=>x?.a===a);
   if(effects.has(a)){
    a.cancel();if(isShell){a.currentTime=0;a.pause()}
    effects.delete(a);b.used.delete(a);mark('rail-home-quiet-retire',{bank:b.id,target:el?.id||el?.className||el?.tagName,afterHome:performance.now()-homeRestAt,rearmed:isShell});
   }
   if(!b.used.size&&prepMode==='room'){b.ret=[];b.calm=[]}
   if(list.length)afterTwo(()=>idleQuiet(part));
  }
  const bed=sharedPaper?[[layer,'0'],[wash,'0'],[warp,'0']]:[[surface,String(opacityCap)],[layer,'0'],[wash,'0'],[warp,'0']];
  function normalize(){
   if(turn!==generation||restRoom||phase)return;
   const row=bed.shift();if(!row){part();return}
   const [el,value]=row;if(el.style.opacity!==value)el.style.opacity=value;
   afterTwo(()=>idleQuiet(normalize));
  }
  afterTwo(()=>idleQuiet(normalize));
 }
 function clear(){const outgoing=!!phase;boundary=null;pendingReturn=null;
  queued?.a.classList.remove('is-pressed');queued=null;
  window.cancelPreparedOrreryRoom?.();generation++;clearHover(true);active=null;phase=null;settled=true;restRoom=open();
  resetStationary();
  if(sharedPaper)paperPose(restRoom);else surface.style.opacity=restRoom?'0':String(opacityCap);layer.style.opacity='0';wash.style.opacity='0';warp.style.opacity='0';
  warmed.clear();
  links.forEach(a=>a.classList.remove('is-pressed','in-flight'));document.documentElement.removeAttribute('data-return');
  queueMicrotask(restartOrbit);if(outgoing)wakeWarm()
 }
 function park(turn){
  if(turn!==generation)return;
  mark('flight-fade-end',{phase:'outbound'});active=null;settled=true;restRoom=true;
  mark('rail-room-hold',{retained:3});
  // The scheduled cover/opacities complete inside the outward track. No
  // .cancel(), inline endpoint write or optics hide at this boundary.
  if(prepMode==='room')afterRest(turn,95,()=>{if(currentBank)makeRoomComparisonDeck(currentBank)});
  // The input route changes at the visual boundary, not the delayed semantic tail.
  if(fastAdmission()&&window.orreryAdmitVisible3511()){
   phase=null;mark('room-visible-owns-input');wakeWarm();return;
  }
  const commit=()=>{
   if(turn!==generation||!restRoom)return;
   window.commitActiveOrreryRoom?.();phase=null;restartOrbit();wakeWarm();
  };
  afterRest(turn,splitCommit?310:265,()=>{
   mark('room-commit-prepare-start');window.prepareOrreryCommit355?.();mark('room-commit-prepare-end');
   // Leave distinct idle/render opportunities for AX pre-gate, logical
   // commit and warm/orbit notification. No render proof is inferred.
   afterTwo(()=>idleQuiet(()=>{if(splitCommit)afterTwo(()=>idleQuiet(commit));else commit()}));
  });
 }
 function settleReturn(turn,a,finish){
  if(turn!==generation)return;
  mark('flight-fade-end',{phase:'inbound'});active=null;settled=true;restRoom=false;
  a.classList.remove('is-pressed','in-flight');
  afterRest(turn,query.get('returnSettle')==='delay'?300:72,()=>{
   mark('return-logical-finish-start');finish?.();mark('return-logical-finish-end');phase=null;
   if(sharedPaper)adoptPaperPreference();
   currentBank=null;homeRestAt=performance.now();
   const restoreOrbit=()=>{if(turn!==generation)return;document.documentElement.removeAttribute('data-return');restartOrbit();mark('return-orbit-resume');wakeWarm()};
   // Let the home hit/keyboard ownership frame settle before touching the
   // planet compositor tracks. Origin focus is restored first on this frame.
   if(tailControl)requestAnimationFrame(restoreOrbit);else afterTwo(()=>requestAnimationFrame(restoreOrbit));
   afterRest(turn,1505,()=>retireHome(turn));
   afterRest(turn,1850,()=>{warmRound();armHome()});
  });
 }
 window.orreryClear=clear;
 const contains=(b,x,y)=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;
 document.addEventListener('pointermove',e=>{if(!fine.matches||e.pointerType!=='mouse'||!e.isTrusted||e.buttons||active||open())return;const before=prior;prior=[e.clientX,e.clientY];if(!before||(before[0]===prior[0]&&before[1]===prior[1]))return;const a=e.target.closest?.('[data-planet]');if(a===hover)return;clearHover();if(!a||contains(a.getBoundingClientRect(),...before))return;hover=a;dwell=setTimeout(()=>{if(hover===a)a.setAttribute('data-flight-hover','');},245);},{passive:true});
 document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!e.relatedTarget)clearHover(true)},{passive:true});window.addEventListener('blur',()=>clearHover(true));window.addEventListener('resize',()=>clearHover(true));
 document.addEventListener('keydown',e=>{if(e.key==='Tab')clearHover(true)});
 function chooseProof(idx){
  if(proofIndex===idx)return;
  if(proofIndex>=0){proofs[proofIndex].style.opacity=returnProofs[proofIndex].style.opacity='0';washes[proofIndex].style.opacity='0'}
  proofs[idx].style.opacity=returnProofs[idx].style.opacity=String(opacityCap);washes[idx].style.opacity=String(opacityCap);proofIndex=idx;seal.style.setProperty('--tone',tones[idx]);
 }
 function warmTarget(idx,force=false){
  if(!geometry||active)return;
  const g=geometry,live=g.planets[idx],d=orbitOffset(idx,g);
  const x=g.left+live.x+d.x,y=g.top+live.y+d.y,unit=live.size/128;
  const old=warmed.get(idx);
  if(!force&&old&&!old.spent&&old.unit===unit&&old.width===g.viewportWidth&&old.height===g.viewportHeight&&Math.hypot(x-old.x,y-old.y)<1.55)return;
  const dx=g.viewportWidth/2-x,dy=g.viewportHeight/2-y;
  const p=opticalTrack(x,y,dx,dy,unit),w=streakTrack(x,y,dx,dy);
  const stamp='translate3d('+num(x-64)+'px,'+num(y-64)+'px,0) scale(';
  const move=[rail(globe,p,BASE),rail(warp,w,BASE)],pulse=rail(seal,[{opacity:.72,transform:stamp+unit+')'},{opacity:0,transform:stamp+(unit*1.14)+')'}],220);
  const backGlobe=reverse(p).slice(0,-1);backGlobe.push({...p[0],offset:.99},{...p[0],offset:1,opacity:0});
  const backMove=[rail(returnGlobe,backGlobe,BACK),rail(returnWarp,reverse(w),BACK)];
  warmed.set(idx,{x,y,unit,width:g.viewportWidth,height:g.viewportHeight,move,pulse,backMove});
  mark('warp-tracks-ready',{planet:idx,returnCompact:backMove.length});
 }
 const presentedWarp=new Set();
 function primeWarp(idx){
  if(presentedWarp.has(idx)||!textureReady.has(idx)||phase||queued||document.hidden||open()||priming)return;
  chooseProof(idx);priming=true;
  // Same stable compositor layers, with a single faint raster opportunity.
  layer.style.opacity='.004';wash.style.opacity=String(opacityCap);warp.style.opacity=String(opacityCap);
  mark('warp-presentation-opportunity',{planet:idx});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!phase){layer.style.opacity='0';wash.style.opacity='0';warp.style.opacity='0'}
   priming=false;presentedWarp.add(idx);mark('warp-prime-frame',{planet:idx});
  }));
 }
 addEventListener('d16:room-ready',e=>{
  const idx=links.findIndex(a=>a.getAttribute('href')===e.detail.key+'.html');
  if(idx<0||active||open()||document.hidden)return;
  idle(()=>{if(active||!window.isOrreryRoomWarm352?.(links[idx]))return;
   chooseProof(idx);warmTarget(idx);primeWarp(idx);
  },160);
 });
 const warmQueue=new Map();let warmScheduled=false;
 // One home image at a time. This is a decode opportunity, not a guarantee
 // that the native GPU retains every home texture across a room visit.
 function warmHomeImages(){
  if(query.get('prewarm')==='off')return;
  const imgs=[...dial.querySelectorAll('img[src]')];let index=0;
  const advance=()=>idleQuiet(()=>{
   if(phase||open()||document.hidden||index>=imgs.length)return;
   const im=imgs[index++];if(!im.decode){afterTwo(advance);return}
   const src=im.getAttribute('src');
   im.decode().then(()=>mark('home-image-decoded',{src}),()=>mark('home-image-decode-error',{src})).finally(()=>afterTwo(advance));
  },2.5);
  afterTwo(advance);
 }
 addEventListener('load',warmHomeImages,{once:true});
 // Quietly warm the primary journal cover after the home dial settles so the
 // first journal plate appears immediately on mobile networks.
 addEventListener('load',()=>setTimeout(()=>idleQuiet(()=>{
  if(phase||open()||document.hidden||typeof Image==='undefined')return;
  const im=new Image();im.decoding='async';im.src='assets/v34-journal/issue-01.webp';
 },2.5),1600),{once:true});
 function requestWarm(idx,priority=false){
  warmQueue.set(idx,priority||!!warmQueue.get(idx));
  if(!warmScheduled){warmScheduled=true;idle(drainWarm,priority?90:500)}
 }
 function drainWarm(){
  warmScheduled=false;
  if(phase||queued||document.hidden){warmQueue.clear();return}
  const picked=[...warmQueue].find(([,p])=>p)||warmQueue.entries().next().value;
  if(!picked)return;
  const [idx,p]=picked;warmQueue.delete(idx);
  if(!queued||queued.a===links[idx])warmTarget(idx,p);
  if(p&&!open()&&(links[idx].matches(':hover')||links[idx]===document.activeElement))chooseProof(idx);
  if(!queued)primeWarp(idx);
  if(warmQueue.size){warmScheduled=true;idle(drainWarm,160)}
 }
 function warmRound(){
  clearTimeout(refreshTimer);
  if(!active&&!queued&&!document.hidden&&!open()&&!reduced.matches&&(!homeRestAt||performance.now()-homeRestAt>=1500))for(let i=0;i<links.length;i++)requestWarm(i);
  refreshTimer=setTimeout(warmRound,1400);
 }
 function begin(a,direction){
  const idx=links.indexOf(a);
  generation++;active=a;phase=direction;settled=false;restartOrbit();clearHover(true);
  if(direction==='inbound')links.forEach(n=>n.classList.remove('in-flight','is-pressed'));
  chooseProof(idx);mark('flight-start',{phase,planet:idx});
 }
 function motion(a,cold){
  const outbound=currentBank.out;armed.spent=true;
  a.classList.add('in-flight');
  for(const part of armed.move)play(part);play(armed.pulse);
  play(outbound.ground);play(outbound.wash);
  play(cold||heldOptics?outbound.coldOptics:outbound.tail);
 }
 function abortCold(a){
  const disposition=window.orreryColdFailureDisposition3511?.();
  clear();
  if(disposition==='back')history.back();
  else if(disposition!=='cancel')location.assign(a.href);
 }
 function landCold(a,turn,ticket,calm,optics=null){
  mark('cold-paper-hold');mark('cold-paper-opaque-stationary');
  window.setOrreryColdPaper356?.(true);
  ticket.detached=Promise.resolve(window.prepareColdOrreryRoom355?.());
  // The paper is still stationary at its near-opaque ceiling. Seed the
  // real route separately from the covered attachment; optics may still move.
  const coveredTask=fn=>afterTwo(()=>window.scheduleOrreryIdle356(fn,{timeout:160,priority:'visible'}));
  // Never attach during the reveal. Do not describe the .996 paper as
  // pixel-perfect occlusion; the optics can still be moving.
  coveredTask(()=>{
   if(turn!==generation||queued!==ticket)return;
   window.seedColdOrreryHistory356?.();
   ticket.detached.then(ok=>{
   if(turn!==generation||queued!==ticket)return;
   if(!ok){abortCold(a);return}
   coveredTask(()=>{
    if(turn!==generation||queued!==ticket)return;
    if(!window.attachColdOrreryRoom355?.()){abortCold(a);return}
    mark('cold-room-attached-under-cover');
    window.exposeOrreryCoveredAX359?.();
    const reveal=()=>(optics?afterTwo:coveredTask)(function startWhenDue(){
     if(turn!==generation||queued!==ticket)return;
     if(optics&&(optics.a.currentTime??0)<BASE-coldFadeTime-1){
      requestAnimationFrame(startWhenDue);return;
     }
     queued=null;mark('cold-paper-release',{earlierPrestage:!!optics});
     const r=sharedPaper?startPaper('outbound',calm,true):play(calm?currentBank.out.revealCalm:currentBank.out.reveal);
     // The opaque optics live inside the fading paper. Fading the parent
     // already hides them; don't start a second full-size reveal animation.
     if(!calm&&currentBank.out.revealTail)play(currentBank.out.revealTail);
     if(sharedPaper)observePaper(r,false,()=>park(turn));else observeStop(r,()=>park(turn));
    });
    Promise.resolve(window.releaseColdRoomLayout3512?.()??true).then(ok=>{
     if(turn!==generation||queued!==ticket)return;
     if(!ok){abortCold(a);return}
     if(slowColdReveal)setTimeout(reveal,300);else reveal();
    },()=>{if(turn===generation&&queued===ticket)abortCold(a)});
   });
   },()=>{if(turn===generation)abortCold(a)});
  });
 }
 function forward(a){
  if(active||queued||phase||open()||pendingReturn)return;
  const idx=links.indexOf(a);
  const bank=pickBank();
  if(!bank){
   // Preserve immediate button feedback. After three+ back-to-back round
   // trips, add a reserve in quiet home, never while a room is exposed.
   a.classList.add('is-pressed');const epoch=generation;
   idleQuiet(()=>{if(epoch!==generation||phase||open())return;makeBank();mark('shell-bank-extra-home-idle');forward(a)});
   return;
  }
  if(!warmed.has(idx)||warmed.get(idx).spent)warmTarget(idx,true);
  armed=warmed.get(idx);if(!armed){location.assign(a.href);return}
  a.classList.add('is-pressed');const warm=window.isOrreryRoomWarm352?.(a)===true;
  if(!window.bindOrreryRoom?.(a,{deferCold:!warm})){location.assign(a.href);return}
  const calm=reduced.matches;currentBank=bank;const outbound=currentBank.out;begin(a,'outbound');const turn=generation;
  if(warm){
   if(!calm)motion(a,false);
   mark('warm-handoff',{lateSurface,heldOptics,sharedPaper});
   if(sharedPaper){const r=startPaper('outbound',calm);observePaper(r,false,()=>park(turn))}
   else{const r=play(calm?outbound.calm:outbound.normal);observeStop(r,()=>park(turn))}return;
  }
  mark('cold-lock-start',{planet:idx});
  const ticket=queued={a,detached:null};
  if(calm){landCold(a,turn,ticket,true);return}
  motion(a,true);
  const optics=outbound.coldOptics;
  const fastCold=false; // Never mount a cold room while moving optics are visible.
  // Physically covered by the stable home paper. Start assembling before the
  // old 1405ms stop so the same .75–1 reveal can land on the nominal beat.
  const watch=fastCold?{a:optics.a,duration:575}:optics;
  observeStop(watch,()=>landCold(a,turn,ticket,false,fastCold?optics:null));
 }
 function launchReturn(a,finish,b){
  if(phase)return false;
  const calm=reduced.matches,tracks=calm?b.calm:b.ret;
  if(!tracks.length)return false;
  pendingReturn=null;currentBank=b;begin(a,'inbound');const turn=generation;
  const idx=links.indexOf(a), target=warmed.get(idx), compact=target?.backMove;
  if(!calm&&target)target.spent=true;
  if(!calm){a.classList.add('in-flight')}
  // Reuse the paper's settled endpoint; only that one effect changes rate.
  const paper=sharedPaper?startPaper('inbound',calm):null;
  for(const item of tracks)play(item);
  if(!calm&&compact)for(const item of compact)play(item);
  if(paper)observePaper(paper,true,()=>settleReturn(turn,a,finish));else observeStop(tracks[0],()=>settleReturn(turn,a,finish));return true;
 }
 function back(a,finish){
  if(!a||phase||pendingReturn)return false;
  const b=currentBank||pickBank();if(!b)return false;
  const tracks=reduced.matches?b.calm:b.ret;
  mark('return-input',{planet:links.indexOf(a),prepared:tracks.length>0&&tracks.every(x=>x.a.playState==='paused'&&x.a.currentTime===0&&!x.a.pending),bank:b.id,mode:prepMode});
  if(tracks.length)return launchReturn(a,finish,b);
  pendingReturn={a,finish};
  idleQuiet(()=>{if(pendingReturn?.a!==a)return;makeRoomComparisonDeck(b);launchReturn(a,finish,b)});
  return true;
 }
 window.orreryFurl=back;
 let touchTap=null,lastTouchLaunch=0;
 for(const a of links){
  a.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||e.button)return;
   touchTap={a,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
  },{passive:true});
  a.addEventListener('pointercancel',()=>{touchTap=null},{passive:true});
  a.addEventListener('pointerup',e=>{
   const tap=touchTap;touchTap=null;
   if(!tap||tap.a!==a||tap.id!==e.pointerId||e.pointerType!=='touch')return;
   if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<18&&performance.now()-tap.t<650){
    lastTouchLaunch=performance.now();
    forward(a);
   }
  },{passive:true});
  a.addEventListener('click',e=>{
   if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   e.preventDefault();
   if(performance.now()-lastTouchLaunch<500)return;
   forward(a);
  });
 }
 document.addEventListener('visibilitychange',()=>effects.forEach(a=>{if(document.hidden&&a.playState==='running'){a._warpPaused=true;a.pause()}else if(!document.hidden&&a._warpPaused){a._warpPaused=false;a.play()}}));
 window.addEventListener('pageshow',e=>{if(e.persisted)clear()});
 const returnID=new URLSearchParams(location.search).get('return'), from=links.find(a=>a.getAttribute('href')===returnID+'.html');
 if(from)document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(()=>{
  const temporary=window.bindReturnSnapshot?.(from);
  const epoch=generation;
  // Let the complete, locked fallback journal and initial orbit observers
  // settle before its optical return; the normal same-document path is unchanged.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(epoch!==generation)return;
   back(from,()=>{if(temporary)window.dropReturnSnapshot?.();from.focus({preventScroll:true});});
  }));
 }),{once:true});else document.documentElement.removeAttribute('data-return');
 const desktop=[[-24.2,-7.1,.01],[22,22,.009],[21,-24.4,.0068],[-30.5,23.5,.0076]],mobile=[[-28,-15,.009],[27,20,.006],[23,-20,.007],[-26,22,.0075]];
 const orbit=[];let initialWarm=true,drift=[];
 function orbitOffset(i,g){
  if(i===4||!orbit[i])return {x:0,y:0};
  const [x,y,s]=g.pos[i],tau=2*Math.PI,at=((Number(orbit[i].currentTime)||0)*s/1000%tau+tau)%tau/tau*64;
  const offset=j=>{const k=tau*j/64;return [(x*(Math.cos(k)-1)-y*Math.sin(k)*1.12)*g.w/100,(x*Math.sin(k)*.72+y*(Math.cos(k)-1))*g.h/100]};
  const n=Math.floor(at),u=at-n,l=offset(n),r=offset(n+1);
  return {x:l[0]+(r[0]-l[0])*u,y:l[1]+(r[1]-l[1])*u};
 }
 function captureGeometry(){
  const w=dial.clientWidth,h=dial.clientHeight;if(!w||!h)return;
  let left=dial.offsetLeft,top=dial.offsetTop;for(let el=dial.offsetParent;el;el=el.offsetParent){left+=el.offsetLeft;top+=el.offsetTop}
  geometry={left:left-scrollX,top:top-scrollY,w,h,viewportWidth:innerWidth,viewportHeight:innerHeight,pos:innerWidth<=600?mobile:desktop,planets:links.map(a=>({x:a.offsetLeft,y:a.offsetTop,size:a.clientWidth}))};
 }

 function restartOrbit(){
  const stop=active||document.hidden||open()||reduced.matches||dial.hasAttribute('data-intro-active')||links.some(a=>(fine.matches&&a.matches(':hover'))||a===document.activeElement);
  for(const a of orbit)if(stop){if(a.playState==='running')a.pause()}else if(a.playState!=='running')a.play();
  for(const a of drift)if(phase||open()){if(a.playState==='running')a.pause()}else if(a.playState==='paused')a.play();
 }
 function measure(){
  const width=dial.clientWidth,height=dial.clientHeight,pos=innerWidth<=600?mobile:desktop,steps=64;
  if(!width||!height)return;captureGeometry();
  for(let i=0;i<4;i++){
   const old=orbit[i],elapsed=old?.currentTime||0;old?.cancel();
   const [x,y,s]=pos[i],tau=2*Math.PI;
   const frames=Array.from({length:steps+1},(_,j)=>{const k=tau*j/steps;
    const dx=(x*(Math.cos(k)-1)-y*Math.sin(k)*1.12)*width/100,dy=(x*Math.sin(k)*.72+y*(Math.cos(k)-1))*height/100;
    return {translate:dx.toFixed(3)+'px '+dy.toFixed(3)+'px'};
   });
   orbit[i]=links[i].animate(frames,{duration:tau*1000/s,iterations:Infinity,easing:'linear'});
   orbit[i].currentTime=elapsed;
  }
  restartOrbit();
  if(initialWarm){initialWarm=false;for(let i=0;i<links.length;i++)warmTarget(i,true);warmRound()}
  else for(let i=0;i<links.length;i++)requestWarm(i);
 }
 measure();setTimeout(armHome,0);drift=links.flatMap(a=>a.querySelector('.orb')?.getAnimations()||[]);new ResizeObserver(measure).observe(dial);
 addEventListener('scroll',()=>{if(!active&&!open()){captureGeometry();for(let i=0;i<links.length;i++)requestWarm(i)}},{passive:true});
 new MutationObserver(restartOrbit).observe(dial,{attributes:true,attributeFilter:['data-intro-active']});
 for(const [i,a] of links.entries())for(const evt of ['pointerenter','focus'])a.addEventListener(evt,()=>{if(evt!=='focus'||!window.orreryRestoreOriginInProgress357?.())requestWarm(i,true)},{passive:true});
 for(const a of links)for(const evt of ['pointerenter','pointerleave','focus','blur'])a.addEventListener(evt,()=>queueMicrotask(restartOrbit),{passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)clearHover(true);else warmRound();
  restartOrbit();
 });
 reduced.addEventListener('change',()=>{adoptPaperPreference();restartOrbit()});
})();
