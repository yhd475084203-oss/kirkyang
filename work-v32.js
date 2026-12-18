(()=>{
  'use strict';
  const scope = '.v32-work', done = new WeakSet();
  const touchOnly = matchMedia('(hover: none)');
  function sync(stage) {
    const revealed = stage.hasAttribute('data-shown') ||
      (touchOnly.matches && stage.hasAttribute('data-reached') && !stage.hasAttribute('data-dismissed'));
    const b = stage.querySelector('button');
    b.setAttribute('aria-pressed', String(revealed));
    b.textContent = revealed ? '收起图上标注' : '看图上标注';
    return revealed;
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      if (el.classList.contains('work-ledger')) el.setAttribute('data-rolled', '');
      else {
        el.setAttribute('data-reached','');
        sync(el);
      }
      io.unobserve(el);
    }
  }, {threshold:.32}) : null;
  function install() {
    for (const room of document.querySelectorAll(scope)) {
      for (const stage of room.querySelectorAll('[data-work-plate]')) {
        if (done.has(stage)) continue;
        done.add(stage);
        const b = stage.querySelector('button');
        b.hidden = false;
        b.addEventListener('click', () => {
          const next = !sync(stage);
          stage.toggleAttribute('data-shown', next);
          stage.toggleAttribute('data-dismissed', !next);
          sync(stage);
        });
        b.addEventListener('keydown', e => {
          if (e.key !== 'Escape') return;
          e.stopPropagation();
          stage.removeAttribute('data-shown');
          stage.setAttribute('data-dismissed','');
          sync(stage);
        });
        stage.addEventListener('pointerleave', e => {
          if (e.pointerType === 'mouse' && !stage.hasAttribute('data-shown')) stage.removeAttribute('data-dismissed');
        });
        if (io) io.observe(stage);
        else {
          stage.setAttribute('data-reached','');
          sync(stage);
        }
      }
      for (const ledger of room.querySelectorAll('.work-ledger')) {
        if (done.has(ledger)) continue;
        done.add(ledger);
        if (io) io.observe(ledger);
      }
    }
  }
  install();
  touchOnly.addEventListener?.('change', () => document.querySelectorAll(scope+' [data-work-plate]').forEach(sync));
  const binding = document.querySelector('#binding');
  if (binding) new MutationObserver(records => {
    if (io) for (const r of records) for (const n of r.removedNodes)
      if (n.nodeType===1) for (const el of n.querySelectorAll('[data-work-plate],.work-ledger')) io.unobserve(el);
    install();
  }).observe(binding,{childList:true});
})();
