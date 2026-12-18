/* Complete local navigation, with a first-frame acknowledgement before leaving the page. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;
  function reset() { pending = false; document.querySelectorAll('.d16-tap').forEach(a => a.classList.remove('d16-tap')); }
  addEventListener('pageshow', reset);
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
        a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    const h = a.getAttribute('href');
    if (!h || h.startsWith('#') || !/\.html(?:[?#]|$)/i.test(h) || /^(?:[a-z]+:|\/\/)/i.test(h)) return;
    if (pending) { e.preventDefault(); return; }
    if (reduce.matches) return;
    pending = true;
    e.preventDefault();
    a.classList.add('d16-tap');
    const url = a.href;
    if(/index\.html\?return=(build|freedom|reading|work|atlas)$/.test(url)){
      const marker=document.createElement('div');marker.className='back-mark';marker.setAttribute('aria-hidden','true');
      const plate=document.querySelector('.room-head img,.s-plate img');if(plate?.complete&&plate.naturalWidth)marker.appendChild(plate.cloneNode());
      document.body.appendChild(marker);setTimeout(()=>location.assign(url),240);
    }else setTimeout(() => location.assign(url), 110);
  });
})();
