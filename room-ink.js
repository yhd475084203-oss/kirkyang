(() => {
  if (!("IntersectionObserver" in window)) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const selectors = 'main > .edition:not(.work-edition), .work-impressions article, main > .s-catalog:not(#essays):not(#reading--essays), main > .s-books, main > .work-colophon, main > .route, main > .s-atlas, .s-essay-group';
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (motion.matches || el.matches(':target') || el.contains(document.activeElement)) continue;
      el.classList.add('ink-animation');
      el.addEventListener('animationend', () => el.classList.remove('ink-animation'), {once:true});
    }
  }, {threshold: 0, rootMargin:'0px 0px -28px 0px'});
  const watch = scope => scope.querySelectorAll(selectors).forEach(section => observer.observe(section));
  motion.addEventListener?.('change',()=>document.querySelectorAll('.ink-animation').forEach(el=>el.classList.remove('ink-animation')));
  watch(document);
  const rooms = document.querySelector('#binding');
  if (rooms) new MutationObserver(records => {
    for (const rec of records) {
      for (const node of rec.removedNodes) if (node.nodeType === 1) node.querySelectorAll(selectors).forEach(el => observer.unobserve(el));
    }
    watch(rooms);
  }).observe(rooms, {childList:true});
})();
