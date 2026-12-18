/* D16 engraving: delegated listeners work on the direct page and cloned room. */
(() =>{
  'use strict';
  const get = node => node?.closest?.('.v32-itinerary [data-map-stop]');
  const stored = new WeakMap();
  const modes = window.matchMedia('(hover: hover) and (pointer: fine)');
  function paint(row) {
    const root=row.closest('.v32-itinerary');
    const key=row.dataset.mapStop;
    root.dataset.mapCurrent=key;
    root.querySelectorAll('[data-map-stop]').forEach(r=>r.classList.toggle('is-current',r===row));
  }
  function restore(root) {
    const last=stored.get(root);
    if(last?.isConnected) paint(last);
    else {
      delete root.dataset.mapCurrent;
      root.querySelectorAll('.is-current').forEach(r=>r.classList.remove('is-current'));
    }
  }
  document.addEventListener('pointerover',e=>{
    if(!modes.matches || e.pointerType==='touch') return;
    const row=get(e.target);
    if(row && !row.contains(e.relatedTarget)) paint(row);
  });
  document.addEventListener('pointerout',e=>{
    if(!modes.matches || e.pointerType==='touch') return;
    const row=get(e.target);
    if(row && !row.contains(e.relatedTarget) && !row.parentElement.contains(e.relatedTarget))
      restore(row.closest('.v32-itinerary'));
  });
  document.addEventListener('focusin',e=>{const row=get(e.target);if(row) paint(row)});
  document.addEventListener('focusout',e=>{
    const row=get(e.target);
    if(row && !row.parentElement.contains(e.relatedTarget)) restore(row.closest('.v32-itinerary'));
  });
  document.addEventListener('click',e=>{
    const button=e.target?.closest?.('.v32-itinerary button[data-map-select]');
    if(!button) return;
    const row=get(button),root=row.closest('.v32-itinerary');
    if(stored.get(root)===row){
      stored.delete(root);button.setAttribute('aria-pressed','false');restore(root);return;
    }
    stored.set(root,row);
    root.querySelectorAll('button[data-map-select]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    paint(row);
  });
})();
