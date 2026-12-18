(()=>{'use strict';
 const holder=document.querySelector('#binding'), dial=document.querySelector('#orrery'),head=document.querySelector('.home-mark'),title=document.querySelector('.home h1'),links=[...dial.querySelectorAll('[data-planet]')];
 const map=new Map(links.map(a=>[a.getAttribute('href').replace(/\.html$/,''),a]));
 const orbKey='salle-';let active=null,closing=false,pendingHistory=false,lastPath='';
 const leafFromHash=()=>location.hash.startsWith('#'+orbKey) && map.has(location.hash.slice(orbKey.length+1)) ? location.hash.slice(orbKey.length+1):null;
 const trapOff=(off)=>{for(const n of [dial,head,title]){if('inert' in n)n.inert=off;if(off)n.setAttribute('aria-hidden','true');else n.removeAttribute('aria-hidden');}if(!('inert'in dial)){for(const a of [...links,head.querySelector('a')]){a.tabIndex=off?-1:0;}}};
 const updateAtlas=(a)=>{const t=holder.querySelector('#atlas--star-caption'),k=holder.querySelector('#atlas--star-kind');if(a&&t&&k){t.textContent=a.dataset.caption;k.textContent=a.dataset.kind;}};
 function mount(key,record){
  if(!map.has(key))return false;
  const t=document.getElementById('leaf-'+key);
  if(!t?.content)return false;
  // Distinguish history created from the dial from a bookmarked room.
  const previousRoom=leafFromHash(), parent=history.state;
  const fromDial=!previousRoom||parent?.dialParent===true;
  const depth=previousRoom&&parent?.dialParent===true?(parent.depth||1)+1:1;
  const leaf=t.content.cloneNode(true);holder.textContent='';holder.appendChild(leaf);holder.hidden=false;holder.classList.remove('furl-away');holder.scrollTop=0;
  document.body.classList.add('bound');trapOff(true);active=key;closing=false;pendingHistory=false;lastPath='';
  const h=holder.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
  if(record) {try{history.pushState({boundRoom:key,dialParent:fromDial,depth},'','#'+orbKey+key)}catch(_){location.hash=orbKey+key}}
  return true;
 }
 function conceal(){
  holder.hidden=true;holder.classList.remove('furl-away');document.body.classList.remove('bound');holder.textContent='';trapOff(false);active=null;closing=false;pendingHistory=false;lastPath='';
 }
 function beginReturn(){
  if(!active||closing)return;
  const a=map.get(active);closing=true;pendingHistory=false;
  const rect=a.getBoundingClientRect();holder.style.setProperty('--turn-x',(rect.x+rect.width/2)+'px');holder.style.setProperty('--turn-y',(rect.y+rect.height/2)+'px');
  if(typeof window.orreryFurl==='function'&&window.orreryFurl(a,()=>{conceal();a.focus({preventScroll:true})}))return;
  conceal();a.focus({preventScroll:true});
 }
 holder.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||e.button)return;
  const href=a.getAttribute('href');
  if(/^index\.html\?return=/.test(href)){e.preventDefault();if(closing||pendingHistory)return;a.classList.add('warp-return-cue');pendingHistory=true;if(history.state?.dialParent===true)history.go(-Math.max(1,history.state.depth||1));else {history.replaceState(null,'',location.pathname+location.search);beginReturn();}return}
  if(href[0]==='#'){const dest=[...holder.querySelectorAll('[id]')].find(n=>n.id===href.slice(1));if(dest){e.preventDefault();dest.scrollIntoView({block:'start'});if(!dest.hasAttribute('tabindex'))dest.tabIndex=-1;dest.focus({preventScroll:true});}return}
  const m=href.match(/^(build|freedom|reading|work|atlas)\.html(?:#(.*))?$/);
  if(m){e.preventDefault();if(m[1]!==active)mount(m[1],true);if(m[2]){const d=[...holder.querySelectorAll('[id]')].find(n=>n.id===m[1]+'--'+m[2]);if(d){d.scrollIntoView({block:'start'});if(!d.hasAttribute('tabindex'))d.tabIndex=-1;d.focus({preventScroll:true});}}}
 });
 holder.addEventListener('pointerover',e=>updateAtlas(e.target.closest('.s-node')));
 holder.addEventListener('focusin',e=>updateAtlas(e.target.closest('.s-node')));
 function reconcile(reason){
  const key=leafFromHash();
  if(reason==='pop'&&!key&&active){beginReturn();return;}
  if(reason==='hash'&&((!key&&closing)||(key&&key===active&&!closing)))return;
  const previous=map.get(active);
  window.orreryClear?.();
  if(key){if(key!==active||closing||holder.hidden)mount(key,false);return;}
  conceal();previous?.focus({preventScroll:true});
 }
 window.addEventListener('popstate',()=>reconcile('pop'));
 window.addEventListener('hashchange',()=>reconcile('hash'));
 window.addEventListener('pageshow',e=>{if(e.persisted)reconcile('cache');});
 window.bindOrreryRoom=(a)=>{const key=a?.getAttribute('href')?.replace(/\.html$/,'');return key&&mount(key,true)};
 window.bindReturnSnapshot=(a)=>{const k=a?.getAttribute('href')?.replace(/\.html$/,'');return !!k&&mount(k,false);};
 window.dropReturnSnapshot=()=>conceal();
 const key=leafFromHash();if(key)mount(key,false);
})();
