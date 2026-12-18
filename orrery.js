(()=>{const d=document.querySelector('#rift'),links=[...document.querySelectorAll('[data-planet]')],reveal=d.querySelector('.reveal'),img=reveal.querySelector('img'),go=reveal.querySelector('a'),skip=d.querySelector('[data-skip]'),esc=d.querySelector('[data-cancel]'),frag=d.querySelector('.fragments'),impression=document.createElement('div'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');let active,dwell,timer,closing,generation=0,commit=false,frameID=0,queued=null,lastTick=-1000;
 impression.className='impression';impression.setAttribute('aria-hidden','true');d.insertBefore(impression,frag);
 const impressions=links.map((a,j)=>{const host=document.createElement('div'),orig=a.querySelector('.orb').firstElementChild;
 for(let i=0;i<2;i++){const h=document.createElement('div'),svg=orig.cloneNode(true);h.className='split';[...svg.querySelectorAll('[id]')].forEach(el=>{const id=el.id,repl='copy'+j+'-'+i+'-'+id;el.id=repl;svg.querySelectorAll('[clip-path]').forEach(n=>{if(n.getAttribute('clip-path')==='url(#'+id+')')n.setAttribute('clip-path','url(#'+repl+')');});});h.appendChild(svg);host.appendChild(h);}
 return [...host.children];});
 const proofs=new Map();
 function plate(a){if(!proofs.has(a)){const preview=new Image();preview.src=a.dataset.plate;proofs.set(a,preview);}return proofs.get(a);}
 const preload=()=>links.forEach(plate);
 if('requestIdleCallback'in window)requestIdleCallback(preload,{timeout:350});else setTimeout(preload,180);
 function stamp(a){impression.textContent='';for(const node of impressions[Number(a.dataset.planet)])impression.appendChild(node);}
 const inkSets=[['#73502a','#b58242','#ead3a5'],['#30465e','#536f9a','#c2d3d9'],['#784836','#a57c5d','#e8d2b0'],['#454b35','#927355','#c9b99a'],['#7a2e26','#ac4841','#d19369']];
 const cuts=[
  [[38,17],[43,25],[49,33],[54,41],[56,52],[50,64],[44,76],[41,85]],
  [[57,17],[50,28],[44,35],[42,45],[46,53],[51,62],[49,72],[44,83]],
  [[40,17],[46,26],[58,35],[55,43],[52,53],[55,63],[49,74],[48,83]],
  [[53,17],[47,30],[51,38],[45,47],[47,60],[55,67],[58,77],[54,83]],
  [[46,17],[48,26],[44,36],[51,43],[57,53],[55,64],[48,75],[51,85]]
 ];
 const ns='http://www.w3.org/2000/svg';
 const shardPlates=new Map();
 const printedShards=inkSets.map((_,i)=>{const im=new Image();im.src='assets/typeplates/shard-'+i+'.webp';im.alt='';return im;});
 function getPlateCuts(i,mobile){
  const cacheKey=i+':'+mobile;
  if(shardPlates.has(cacheKey))return shardPlates.get(cacheKey);
  const seam=cuts[i],colors=inkSets[i];
  const knots=seam.map(([x,y])=>x+'% '+y+'%').join(',');
  const reversed=[...seam].reverse().map(([x,y])=>x+'% '+y+'%').join(',');
  const edge=document.createElementNS(ns,'svg');edge.setAttribute('class','cut-ink');edge.setAttribute('viewBox','0 0 100 100');
  const str='M'+seam.map(x=>x.join(' ')).join(' L');
  for(let j=0;j<2;j++){const path=document.createElementNS(ns,'path');path.setAttribute('d',str);edge.appendChild(path);}
  const group=[];
  for(let j=0;j<12;j++){
   const z=document.createElement('i'),a=j*2.399963+.8*i,reach=(mobile?51:82)+(j*61)%(mobile?112:191),sw=10+(j*11)%24;
   const turn=29+(j*47)%348;
   z.className='shard';
   z.style.cssText='--dx:'+Math.cos(a)*reach+'px;--dy:'+Math.sin(a)*reach+'px;--sz:'+sw+'px;--spin:'+turn+'deg;--roll:'+j*21+'deg;--lift:'+(j%3?16:65)+'px;--reach:'+(1+j%4*.17)+';--shard-cut:'+(['polygon(8% 11%,75% 2%,93% 53%,61% 92%,0 60%)','polygon(27% 2%,88% 21%,100% 74%,55% 95%,4% 70%,11% 31%)','polygon(63% 3%,96% 42%,90% 72%,54% 95%,3% 73%,13% 26%)'][j%3]);
   const printed=printedShards[i].cloneNode();printed.setAttribute('aria-hidden','true');z.appendChild(printed);
   group.push(z);
  }
  const ret={edge,group,left:'polygon(0 0,35% 0,'+knots+',52% 100%,0 100%)',right:'polygon(35% 0,100% 0,100% 100%,52% 100%,'+reversed+')'};
  shardPlates.set(cacheKey,ret);return ret;
 }
 const primeCuts=()=>{for(let i=0;i<5;i++)getPlateCuts(i,innerWidth<=600);};
 if('requestIdleCallback' in window)requestIdleCallback(primeCuts,{timeout:700});else setTimeout(primeCuts,200);
 function renderEtch(a){
  const plate=getPlateCuts(Number(a.dataset.planet),innerWidth<=600);
  impression.style.setProperty('--seam-left',plate.left);
  impression.style.setProperty('--seam-right',plate.right);
  impression.appendChild(plate.edge);
  frag.replaceChildren(...plate.group);
 }
 function orbit(t){const pause=d.open||document.body.classList.contains('bound')||reduced.matches||links.some(a=>(a.matches(':hover')||a===document.activeElement));if(!pause&&!queued&&t-lastTick>70){lastTick=t;const mob=innerWidth<=600;
 const desktop=[[24.2,-7.1,0.01],[22,22,0.009],[21,-24.4,0.0068],[-30.5,23.5,0.0076]],mobile=[[-28,-15,.009],[27,20,.006],[23,-20,.007],[-26,22,.0075]];
 const pos=mob?mobile:desktop;
 for(let i=0;i<4;i++){let [x,y,s]=pos[i];if(!mob&&i===0)x=-x;const k=t*s/1000;links[i].style.setProperty('--x',50+x*Math.cos(k)-y*Math.sin(k)*1.12+'%');links[i].style.setProperty('--y',50+x*Math.sin(k)*.72+y*Math.cos(k)+'%');}}
 frameID=requestAnimationFrame(orbit);}frameID=requestAnimationFrame(orbit);

 let previousPoint=null,prepared=null,hoverFlight=null;
 const hoverAllowed=()=>fine.matches&&!reduced.matches;
 const bounds=a=>[a.getBoundingClientRect(),a.querySelector('.planet-label').getBoundingClientRect()];
 const over=(p,rects)=>rects.some(r=>p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom);
 function dropPreparation(reset=false){
  clearTimeout(dwell);prepared?.classList.remove('hover-preparing');prepared=null;
  if(reset)previousPoint=null;
 }
 // History restores the document state, not a transient dialog.
 function clearInk(){
  ++generation;
  dropPreparation(true);clearTimeout(timer);
  if(d.open)d.close();
  d.className='';reveal.removeAttribute('style');img.onload=null;
  document.documentElement.removeAttribute('data-return');
  document.body.classList.remove('firing','firing-return','mark-pressed');
  for(const a of links)a.classList.remove('is-pressed','in-flight');
  active=null;queued=null;closing=false;commit=false;hoverFlight=null;
 }
 window.orreryClear=clearInk;
 function rewindHover(){
  if(!hoverFlight||closing||d.classList.contains('is-ready'))return;
  closing=true;clearTimeout(timer);dropPreparation(true);d.classList.add('hover-unwinding');
  const wave=d.querySelector('.wave'),dialArt=document.querySelector('.dial');
  const motions=new Set([...d.getAnimations({subtree:true}),...dialArt.getAnimations()]);
  let tail=0;
  for(const m of motions){
   if(m.effect?.target===skip||m.effect?.target===esc)continue;
   const t=m.currentTime;
   if(typeof t!=='number'||t<=0){m.pause();m.currentTime=0;continue;}
   tail=Math.max(tail,t);
   m.updatePlaybackRate(-1);m.play();
  }
  const turn=generation;
  if(!tail){clearInk();return;}
  // Avoid both a jump to the end keyframe and a stale timer after history changes.
  timer=setTimeout(()=>{if(turn===generation)clearInk();},Math.min(tail,1400)+28);
 }
 function giveUpHover(){
  dropPreparation(true);
  if(hoverFlight&&!d.classList.contains('is-ready'))rewindHover();
 }
 document.addEventListener('pointermove',e=>{
  if(!hoverAllowed()||e.pointerType!=='mouse'||!e.isTrusted||e.buttons)return;
  const here={x:e.clientX,y:e.clientY};
  const before=previousPoint;
  if(before&&here.x===before.x&&here.y===before.y)return;
  previousPoint=here;
  if(d.open){if(hoverFlight&&!over(here,hoverFlight.rects))rewindHover();return;}
  if(document.body.classList.contains('bound')||queued){dropPreparation(true);return;}
  const hit=e.target.closest?.('[data-planet]');
  const a=prepared&&over(here,bounds(prepared))?prepared:hit;
  if(a===prepared)return;
  dropPreparation();
  if(!before||!a||over(before,bounds(a)))return;
  prepared=a;a.classList.add('hover-preparing');
  const turn=generation;
  dwell=setTimeout(()=>{
   if(turn!==generation||prepared!==a||!previousPoint||!over(previousPoint,bounds(a))||d.open||queued||!hoverAllowed())return;
   const rects=bounds(a);dropPreparation();hoverFlight={rects};
   open(a);
  },900);
 },{passive:true});
 document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!e.relatedTarget)giveUpHover();},{passive:true});
 window.addEventListener('blur',giveUpHover);
 window.addEventListener('resize',giveUpHover,{passive:true});
 fine.addEventListener('change',giveUpHover);reduced.addEventListener('change',giveUpHover);
 // A physical press on the active star can take over an in-progress mouse preview.
 d.addEventListener('click',e=>{
  if(!hoverFlight||commit||closing||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  if(e.target.closest?.('.reveal, .rift-actions button'))return;
  if(d.classList.contains('is-ready')){close();return;}
  if(over({x:e.clientX,y:e.clientY},hoverFlight.rects)){
   hoverFlight=null;commit=true;d.dataset.commit='1';
  }else rewindHover();
 });
 const done=()=>{if(!d.open||closing)return;clearTimeout(timer);d.classList.add('is-ready');go.tabIndex=0;reveal.style.animation='none';reveal.style.transform='none';reveal.style.clipPath='none';reveal.style.opacity='1';if(commit&&!closing){const a=active;d.close();d.className='';document.body.classList.remove('firing','firing-return');a?.classList.remove('in-flight','is-pressed');active=null;commit=false;hoverFlight=null;dropPreparation(true);if(!window.bindOrreryRoom?.(a))location.assign(go.href);return;}if(document.activeElement===skip)go.focus({preventScroll:true});};
 function open(a,mode='preview'){if(d.open)return;clearTimeout(dwell);active=a;commit=mode==='commit';d.dataset.commit=commit?'1':'0';const b=a.querySelector('.orb').getBoundingClientRect();d.style.setProperty('--ox',b.left+b.width/2+'px');d.style.setProperty('--oy',b.top+b.height/2+'px');d.style.setProperty('--rx',Math.max(0,Math.min(100,b.x/innerWidth*100))+'%');d.style.setProperty('--ry',Math.max(0,Math.min(100,b.y/innerHeight*100))+'%');d.style.setProperty('--tone',getComputedStyle(a).getPropertyValue('--inkp'));reveal.removeAttribute('style');d.className='';d.style.setProperty('--planet-size',b.width+'px');stamp(a);renderEtch(a);d.style.setProperty("--ring-size",innerWidth<=600?3.65:5.8);a.classList.add('in-flight');go.tabIndex=-1;const proof=plate(a);d.dataset.ready=proof.complete&&proof.naturalWidth?'1':'0';img.onload=()=>{if(active===a)d.dataset.ready='1'};if(img.getAttribute('src')!==a.dataset.plate)img.src=a.dataset.plate;if(img.complete&&img.naturalWidth)d.dataset.ready='1';reveal.querySelector('h2').textContent=a.dataset.title;reveal.querySelector('p').textContent=a.dataset.desc;go.href=a.href;document.body.classList.add('firing');d.showModal();esc.focus({preventScroll:true});timer=setTimeout(done,reduced.matches?165:1340);}
 function close(after=null){if(!d.open||closing)return;closing=true;commit=false;dropPreparation(true);hoverFlight=null;document.body.classList.remove('firing');document.body.classList.add('firing-return');clearTimeout(timer);reveal.removeAttribute('style');d.classList.add('is-closing');timer=setTimeout(()=>{d.close();d.className='';document.body.classList.remove('firing','firing-return');active?.classList.remove('in-flight','is-pressed');if(typeof after==='function')after();else active?.focus({preventScroll:true});active=null;closing=false;},reduced.matches?142:typeof after==='function'?695:484);}
 for(const a of links){a.addEventListener('pointerdown',()=>{dropPreparation(true);a.classList.add('is-pressed');document.body.classList.add('mark-pressed')});for(const evt of ['pointerup','pointercancel'])a.addEventListener(evt,()=>setTimeout(()=>(a.classList.remove('is-pressed'),document.body.classList.remove('mark-pressed')),165));a.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();if(d.open)return;dropPreparation(true);queued=a;a.classList.add('is-pressed');const turn=generation;setTimeout(()=>{if(turn!==generation||queued!==a)return;queued=null;open(a,'commit');},96);});}
 const returnID=new URLSearchParams(location.search).get('return');if(returnID){const match=links.find(a=>a.getAttribute('href')===returnID+'.html');if(match){const turn=generation;const restore=()=>{if(turn!==generation||d.open)return;document.documentElement.removeAttribute("data-return");open(match);if(!reduced.matches)close();else{d.close();d.className='';document.body.classList.remove('firing','firing-return');active.classList.remove('in-flight');active.focus({preventScroll:true});active=null;}};const previous=plate(match);if(previous.decode)previous.decode().then(restore,()=>{if(turn!==generation)return;document.documentElement.removeAttribute("data-return");match.focus({preventScroll:true});});else if(previous.complete)restore();else previous.addEventListener('load',restore,{once:true});}}
 document.addEventListener('keydown',e=>{if(e.key==='Tab')dropPreparation(true);if(e.key==='Escape'&&!d.open){dropPreparation(true);queued?.classList.remove('is-pressed');queued=null;}});
 window.orreryFurl=(a,finish)=>{if(!a)return false;clearInk();open(a,'preview');d.classList.add('from-leaf');close(finish);return true;};
 go.addEventListener('click',e=>{if(e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||closing)return;e.preventDefault();commit=true;done();});
 skip.addEventListener('click',done);
esc.addEventListener('click',close);d.addEventListener('cancel',e=>{e.preventDefault();close()});d.addEventListener('click',e=>{if(e.target===d&&!hoverFlight&&!closing)close()});window.addEventListener('pageshow',e=>{if(e.persisted)clearInk();});})();
