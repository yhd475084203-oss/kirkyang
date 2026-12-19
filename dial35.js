(()=>{'use strict';
 const dial=document.querySelector('#orrery'),field=document.querySelector('#dial35-field');
 if(!dial||!field)return;
 const notes=[...field.querySelectorAll('[data-dial-note]')],fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:601px)');
 let slot=null,old=null,cursor=null,fieldTimer=0,last=null;
 const home=()=>!window.orreryRoomOpen353?.()&&!document.documentElement.dataset.return&&!window.orreryFlightPhase353?.();
 function show(a){
  clearTimeout(fieldTimer);if(a===slot)return;
  old?.classList.remove('is-dial-out');old=null;
  const prev=slot&&notes[+slot.dataset.planet];
  if(prev){prev.classList.remove('is-dial-note');prev.setAttribute('aria-hidden','true')}
  slot=a;
  if(a){const el=notes[+a.dataset.planet];el.classList.add('is-dial-note');el.removeAttribute('aria-hidden');field.setAttribute('data-shown','');dial.setAttribute('data-intro-active','')}
  else{field.removeAttribute('data-shown');dial.removeAttribute('data-intro-active');if(prev){old=prev;prev.classList.add('is-dial-out')}}
 }
 function softClose(){
  clearTimeout(fieldTimer);
  fieldTimer=setTimeout(()=>{if(!cursor&&!dial.contains(document.activeElement))show(null);else if(!cursor&&!document.activeElement.matches(':focus-visible'))show(null)},300);
 }
 function reset(){last=null;cursor=null;show(null)}
 addEventListener('pointermove',e=>{
  if(!fine.matches||!home()||e.pointerType!=='mouse'||e.buttons||!e.isTrusted)return;
  const {clientX:x,clientY:y}=e;
  if(last&&last.x===x&&last.y===y)return;
  last={x,y};
  const node=e.target.closest?.('[data-planet]');if(node&&dial.contains(node)){cursor=node;show(node)}
  else if(cursor&&!dial.contains(e.target)){cursor=null;softClose()}
 },{passive:true});
 dial.addEventListener('pointerleave',()=>{cursor=null;if(slot)softClose()},{passive:true});
 dial.addEventListener('focusin',e=>{
  const a=e.target.closest('[data-planet]');if(a&&a.matches(':focus-visible')&&home()&&innerWidth>600)show(a);
 });
 dial.addEventListener('focusout',()=>{if(!cursor)softClose()});
 dial.addEventListener('click',reset,{capture:true});
 addEventListener('keydown',e=>{if(e.key==='Escape')reset()});
 addEventListener('blur',reset);addEventListener('pageshow',reset);fine.addEventListener('change',reset);
})();
