(()=>{'use strict';
 const dial=document.querySelector('#orrery'), holder=document.querySelector('#binding');
 const homeCopy=document.querySelectorAll('.home-mark,.home>main>h1,.plate-rule');
 const links=[...dial.querySelectorAll('[data-planet]')], fine=matchMedia('(hover:hover) and (pointer:fine)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let orbitFrame=0,lastTick=-1000,active=null,generation=0,prior=null,hover=null,dwell=0,paused=[],running=[];
 const layer=document.createElement('div');layer.id='warp-flight';layer.hidden=true;layer.setAttribute('aria-hidden','true');
 const wash=document.createElement('div'), warp=document.createElement('div'), globe=document.createElement('div');
 const seal=document.createElement('div');seal.className='warp-seal';
 wash.className='warp-wash';warp.className='warp-streaks';globe.className='warp-globe';layer.append(wash,warp,globe,seal);document.body.append(layer);
 const depths=Array.from({length:3},()=>{const band=document.createElement('div');band.className='warp-band';warp.append(band);return band;});
 for(let i=0;i<33;i++){const line=document.createElement('i'),d=i%3;line.style.cssText='--a:'+i*137.508+'deg;--s:'+(24+(i*53)%180)+'px;--len:'+(12+((i*11)%31)*(d+1))+'px;--d:'+(d+1)+';--ink:'+(i%4===0?'#a4733f':'#66534b');depths[d].append(line);}
 const notes=['580 亿 token 之后','珠峰 · 欧洲 · 南岛','11 篇文章 · 7 本书','光伏装机 · 银行考核','第二大脑'];
 for(const a of links){const i=+a.dataset.planet,n=document.createElement('span');n.className='warp-tag';n.setAttribute('aria-hidden','true');const b=document.createElement('b'),s=document.createElement('small');b.textContent='图版 0'+(i+1)+' · '+a.dataset.title;s.textContent=notes[i];n.append(b,s);a.append(n);}
 const proofs=links.map((a,i)=>{const im=new Image();im.src='assets/v33-materials/flight-'+i+'.webp';im.alt='';im.decode().catch(()=>{});return im;});
 // Decode one local hero per leaf while the visitor is still on the dial.
 const hero=new Map();
 const warm=a=>{
  if(hero.has(a)||!a.dataset.plate)return;
  if(a.dataset.plate.endsWith('atlas.svg'))return;
  const im=new Image();im.decoding='async';im.src=a.dataset.plate;
  hero.set(a,{im,ready:im.decode().catch(()=>{})});
 };
 const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,25));
 links.forEach((a,k)=>idle(()=>warm(a),{timeout:250+k*80}));
 function clearHover(reset=false){clearTimeout(dwell);hover?.removeAttribute('data-flight-hover');hover=null;if(reset)prior=null;}
 function clear(){generation++;clearHover(true);running.forEach(x=>x.cancel());running=[];paused.forEach(x=>{if(x.playState==='paused')x.play()});paused=[];active=null;layer.hidden=true;holder.style.removeProperty('z-index');for(const p of ['transform-origin','--cx','--cy'])dial.style.removeProperty(p);links.forEach(a=>a.classList.remove('is-pressed','in-flight'));document.documentElement.removeAttribute('data-return');queueMicrotask(restartOrbit);}
 window.orreryClear=clear;
 const restartOrbit=()=>{if(!orbitFrame&&!active&&!document.hidden&&!document.body.classList.contains('bound')&&!reduced.matches)orbitFrame=requestAnimationFrame(orbit);};
 const contains=(b,x,y)=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;
 document.addEventListener('pointermove',e=>{if(!fine.matches||e.pointerType!=='mouse'||!e.isTrusted||e.buttons||active||document.body.classList.contains('bound'))return;const before=prior;prior=[e.clientX,e.clientY];if(!before||(before[0]===prior[0]&&before[1]===prior[1]))return;const a=e.target.closest?.('[data-planet]');if(a===hover)return;clearHover();if(!a||contains(a.getBoundingClientRect(),...before))return;hover=a;dwell=setTimeout(()=>{if(hover===a)a.setAttribute('data-flight-hover','');},245);},{passive:true});
 document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!e.relatedTarget)clearHover(true)},{passive:true});window.addEventListener('blur',()=>clearHover(true));window.addEventListener('resize',()=>clearHover(true));
 document.addEventListener('keydown',e=>{if(e.key==='Tab')clearHover(true)});
 function anim(el,frames,duration){const a=el.animate(frames,{duration,fill:'both',easing:'linear'});running.push(a);if(document.hidden){a._warpPaused=true;a.pause();}return a;}
 function prepare(a,phase){clear();active=a;if(orbitFrame){cancelAnimationFrame(orbitFrame);orbitFrame=0;}const orb=a.querySelector('.orb'),r=orb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  for(const item of links)paused.push(...item.querySelector('.orb').getAnimations().filter(a=>a.playState==='running'));paused.forEach(a=>a.pause());
  const tone=getComputedStyle(a).getPropertyValue('--inkp');layer.style.cssText='--px:'+x+'px;--py:'+y+'px;--cx:'+(innerWidth/2-x)+'px;--cy:'+(innerHeight/2-y)+'px;--tone:'+tone+';--sz:'+r.width+'px';layer.dataset.phase=phase;globe.replaceChildren(proofs[links.indexOf(a)]);layer.hidden=false;
 }
 const centered='translate(calc(-50% + var(--cx)),calc(-50% + var(--cy)))';
 const gesture=[
  {offset:0,transform:'translate(-50%,-50%) scale(.99)',opacity:1},
  {offset:.075,transform:'translate(-50%,-48.5%) scale(.964)',opacity:1,easing:'cubic-bezier(.60,.06,.76,.56)'},
  {offset:.49,transform:'translate(calc(-50% + var(--cx)*.78),calc(-50% + var(--cy)*.78)) scale(2.65)',opacity:1,easing:'cubic-bezier(.53,.02,.71,.87)'},
  {offset:.78,transform:centered+' scale(10.5)',opacity:1,easing:'cubic-bezier(.48,.05,.67,.9)'},
  {offset:1,transform:centered+' scale(32)',opacity:.31}];
 const shift=[
  {offset:0,transform:'none',opacity:1},
  {offset:.10,transform:'scale(1.018)',opacity:1,easing:'cubic-bezier(.8,0,.6,1)'},
  {offset:.61,transform:'translate(calc(var(--cx)*.75),calc(var(--cy)*.75)) scale(1.93)',opacity:.64},
  {offset:1,transform:'translate(var(--cx),var(--cy)) scale(2.78)',opacity:0}];
 function motion(a,reverse,duration){
  const dr=dial.getBoundingClientRect();
  for(const axis of ['--cx','--cy'])dial.style.setProperty(axis,layer.style.getPropertyValue(axis));
  dial.style.transformOrigin=(parseFloat(layer.style.getPropertyValue('--px'))-dr.left)+'px '+(parseFloat(layer.style.getPropertyValue('--py'))-dr.top)+'px';
  a.classList.add('in-flight');
  const chain=[anim(globe,gesture,duration),anim(dial,shift,duration),anim(warp,[{opacity:0,transform:'scale(.18)'},{offset:.25,opacity:.48},{offset:.66,opacity:.83},{offset:.83,opacity:.38},{opacity:0,transform:'translate(var(--cx),var(--cy)) scale(2.25)'}],duration),anim(wash,[{opacity:0},{offset:.60,opacity:0},{offset:.84,opacity:.45},{opacity:1}],duration)];
  for(let j=0;j<depths.length;j++)chain.push(anim(depths[j],[{offset:0,transform:'scale(.23)'},{offset:.3,transform:'scale(.63)',easing:'cubic-bezier(.62,.04,.88,.65)'},{offset:1,transform:'scale('+(1.65+j*.76)+')'}],duration));
  for(const label of homeCopy)chain.push(anim(label,[{opacity:1,transform:'none'},{offset:.32,opacity:.85,transform:'translateY(-2px)'},{offset:.65,opacity:0,transform:'translateY(-12px)'},{opacity:0,transform:'translateY(-12px)'}],duration));
  if(!reverse)anim(seal,[{opacity:.56,transform:'translate(-50%,-50%) scale(.93)'},{offset:.3,opacity:.81,transform:'translate(-50%,-50%) scale(1.02)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.14)'}],245);
  if(reverse)chain.forEach(m=>{m.currentTime=duration;m.playbackRate=-1;if(!document.hidden)m.play()});
 }
 function forward(a){if(active)return;prepare(a,'outbound');const turn=generation,calm=reduced.matches;
  const mount=()=>{if(turn!==generation)return;const bound=window.bindOrreryRoom?.(a);if(!bound){clear();location.assign(a.href);return;}holder.style.zIndex='12';
   const landing=anim(holder,calm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(7px) scale(1.055)',easing:'cubic-bezier(.2,.72,.31,1)'},{opacity:1,transform:'none'}],calm?200:445);landing.finished.then(()=>{if(turn===generation)clear()},()=>{});
  };
  if(calm){globe.style.visibility='hidden';warp.style.visibility='hidden';mount();return;}
  globe.style.visibility='';warp.style.visibility='';motion(a,false,960);running[0].finished.then(()=>{const h=hero.get(a);if(!h||h.im.complete)return mount();Promise.race([h.ready,new Promise(r=>setTimeout(r,140))]).then(mount);},()=>{});
 }
 function back(a,finish){if(!a)return false;prepare(a,'inbound');const turn=generation,calm=reduced.matches;
  if(!calm){globe.style.visibility='';warp.style.visibility='';motion(a,true,900);}else{globe.style.visibility='hidden';warp.style.visibility='hidden';}
  holder.style.zIndex='12';const depart=anim(holder,calm?[{opacity:1},{opacity:0}]:[{offset:0,opacity:1,transform:'none',easing:'cubic-bezier(.3,.05,.57,.96)'},{offset:.66,opacity:.16,transform:'translateY(3px) scale(1.028)'},{offset:1,opacity:0,transform:'translateY(6px) scale(1.048)'}],calm?200:250);
  const complete=()=>{if(turn===generation){clear();finish?.();}};
  (calm?depart:running[0]).finished.then(complete,()=>{});return true;
 }
 window.orreryFurl=back;
 let touch=null,skipTouch=null;
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||active)return;skipTouch=null;clearHover(true);const a=e.target.closest?.('[data-planet]');if(!a)return;const t={a,id:e.pointerId,x:e.clientX,y:e.clientY,held:false};touch=t;hover=a;dwell=setTimeout(()=>{if(touch!==t)return;t.held=true;a.setAttribute('data-flight-hover','');},370);},{passive:true});
 document.addEventListener('pointermove',e=>{if(touch?.id===e.pointerId&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>10){touch=null;clearHover(true);}}, {passive:true});
 for(const name of ['pointerup','pointercancel'])document.addEventListener(name,e=>{if(touch?.id!==e.pointerId)return;const held=touch.held;skipTouch=held?touch.a:null;touch=null;clearTimeout(dwell);if(!held||name==='pointercancel')clearHover(true);},{passive:true});
 for(const a of links)a.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();if(skipTouch===a&&e.detail>0){skipTouch=null;return;}forward(a)});
 document.addEventListener('visibilitychange',()=>running.forEach(a=>{if(document.hidden&&a.playState==='running'){a._warpPaused=true;a.pause()}else if(!document.hidden&&a._warpPaused){a._warpPaused=false;a.play()}}));
 window.addEventListener('pageshow',e=>{if(e.persisted)clear()});
 const returnID=new URLSearchParams(location.search).get('return'), from=links.find(a=>a.getAttribute('href')===returnID+'.html');
 if(from)document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(()=>{
  const temporary=window.bindReturnSnapshot?.(from);
  back(from,()=>{if(temporary)window.dropReturnSnapshot?.();from.focus({preventScroll:true});});
 }),{once:true});else document.documentElement.removeAttribute('data-return');
 function orbit(t){orbitFrame=0;if(active||document.hidden||document.body.classList.contains('bound')||reduced.matches)return;const pause=links.some(a=>a.matches(':hover')||a===document.activeElement);if(!pause&&t-lastTick>70){lastTick=t;const mob=innerWidth<=600;
  const desktop=[[-24.2,-7.1,.01],[22,22,.009],[21,-24.4,.0068],[-30.5,23.5,.0076]],mobile=[[-28,-15,.009],[27,20,.006],[23,-20,.007],[-26,22,.0075]];
  for(let i=0;i<4;i++){const [x,y,s]=(mob?mobile:desktop)[i],k=t*s/1000;links[i].style.setProperty('--x',50+x*Math.cos(k)-y*Math.sin(k)*1.12+'%');links[i].style.setProperty('--y',50+x*Math.sin(k)*.72+y*Math.cos(k)+'%');}}
  restartOrbit();
 }
 restartOrbit();
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(orbitFrame);orbitFrame=0;clearHover(true);}
  else restartOrbit();
 });
 reduced.addEventListener('change',restartOrbit);
})();
