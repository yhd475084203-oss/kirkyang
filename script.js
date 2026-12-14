(() => {
  'use strict';
  // 直接双击 HTML 离线预览时，浏览器可能把本地下载当作新页打开。
  // 使用构建时从清单原件编码的同一份字节；在线仍然只走相对地址。
  if (location.protocol === 'file:') {
    for (const a of document.querySelectorAll('a[download][data-offline]')) {
      a.href = 'data:text/markdown;charset=utf-8;base64,' + a.dataset.offline;
    }
  }
  const desktopTOC = matchMedia('(min-width: 768px)');
  const header = document.querySelector('.masthead');

  // Native fragments still work without JS. Keep the return target focusable.
  function focusTarget(element) {
    if (!element) return;
    if (!element.matches('a[href],button,[tabindex]')) element.tabIndex = -1;
    element.focus({ preventScroll: true });
  }
  const focusReturn = () => {
    if (!location.hash.startsWith('#card-')) return;
    const card = document.getElementById(location.hash.slice(1));
    if (!card) return;
    const link = card.matches('a') ? card : card.querySelector('a');
    focusTarget(link || card);
  };
  window.addEventListener('hashchange', focusReturn);
  window.addEventListener('pageshow', event => { if (!event.persisted) focusReturn(); });

  // 移动端浏览器有时要等到松手才应用 :active。按下先给反馈，滚动和多指手势交给浏览器。
  let press;
  const release = () => {
    press?.node.removeAttribute('data-pressed');
    press = null;
  };
  const passive = { passive: true };
  document.addEventListener('pointerdown', e => {
    release();
    if (e.pointerType === 'mouse' || e.button !== 0 || !e.isPrimary) return;
    const node = e.target.closest('a[href],button:enabled,summary');
    if (!node) return;
    press = { node, x:e.clientX, y:e.clientY, id:e.pointerId };
    node.setAttribute('data-pressed','');
  }, passive);
  document.addEventListener('pointermove', e => {
    if (press && e.pointerId===press.id && Math.hypot(e.clientX-press.x,e.clientY-press.y)>9) release();
  }, passive);
  for (const type of ['pointercancel','pointerup','lostpointercapture','visibilitychange']) {
    document.addEventListener(type, release, passive);
  }
  for (const type of ['blur','pagehide','scroll']) window.addEventListener(type,release,passive);

  const toc = document.querySelector('.toc details');
  if (toc) {
    const syncTOC = () => { toc.open = desktopTOC.matches; };
    syncTOC();
    if (desktopTOC.addEventListener) desktopTOC.addEventListener('change', syncTOC);
    else desktopTOC.addListener(syncTOC);
    toc.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const heading = document.getElementById(link.hash.slice(1));
      if (!heading) return;
      if (!desktopTOC.matches) toc.open = false;
      // Let the browser update its own hash & history; never replace a deep link.
      requestAnimationFrame(() => focusTarget(heading));
    });
  }

  const nav = [...document.querySelectorAll('.site-nav a')];
  const chapters = [...document.querySelectorAll('.toc a[href^="#"]')];
  const homeSections = [...document.querySelectorAll('main > section[id]')];
  const headings = chapters.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  const progress = document.querySelector('.reading-progress');
  const active = (links, id) => links.forEach(link => {
    if (link.hash === '#' + id) {
      if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
    } else link.removeAttribute('aria-current');
  });
  const section = document.body.dataset.section;
  if (section) active(nav, section);
  let pending = false;
  const updatePosition = () => {
    pending = false;
    const range = document.documentElement.scrollHeight - innerHeight;
    const progressValue = Math.min(1, Math.max(0, range > 0 ? scrollY / range : 0));
    if (progress) progress.style.transform = 'scaleX(' + progressValue + ')';
    const cutoff = (header?.offsetHeight || 0) + Math.min(innerHeight * 0.22, 160);
    const nodes = section ? headings : homeSections;
    const atEnd = range > 0 && range - scrollY < 2;
    let id = '';
    for (const node of nodes) {
      const top = node.getBoundingClientRect().top;
      if (top <= cutoff || atEnd) id = node.id;
      // Two short closing chapters may share the same scroll limit. Respect
      // the requested fragment while its heading is still visible.
      if (atEnd && section && location.hash === '#' + node.id &&
          top >= (header?.offsetHeight || 0) - 1 && top < innerHeight) {
        id = node.id;
        break;
      }
    }
    active(section ? chapters : nav, id);
  };
  const schedulePosition = () => {
    if (!pending) { pending = true; requestAnimationFrame(updatePosition); }
  };
  window.addEventListener('scroll', schedulePosition, { passive: true });
  window.addEventListener('resize', schedulePosition, { passive: true });
  window.addEventListener('pageshow', schedulePosition);
  window.addEventListener('hashchange', schedulePosition);
  if ('ResizeObserver' in window) new ResizeObserver(schedulePosition).observe(document.body);
  updatePosition();

  // 超过正文宽度的表格仅在内部滑动，首列固定。触及右沿后，提示随方向变化。
  const tables = [...document.querySelectorAll('.table-scroll')];
  const measure = table => {
    const remaining = table.scrollWidth - table.clientWidth;
    const edge = remaining < 2 ? 'none' : table.scrollLeft < 2 ? 'start' : remaining-table.scrollLeft < 2 ? 'end' : 'both';
    table.parentElement.dataset.edge = edge;
    table.tabIndex = edge==='none' ? -1 : 0;
  };
  tables.forEach(table => {
    measure(table);
    table.addEventListener('scroll', () => measure(table), {passive:true});
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => measure(table));
      ro.observe(table);
      ro.observe(table.querySelector('table'));
    }
  });
  window.addEventListener('resize', () => tables.forEach(measure), {passive:true});
  if (document.fonts) document.fonts.ready.then(() => tables.forEach(measure));

  const dialog = document.querySelector('.lightbox');
  const photos = [...document.querySelectorAll('#gallery-data [data-src]')].map(el => el.dataset);
  const controls = [...document.querySelectorAll('[data-lightbox]')];
  // 较旧的内置浏览器没有原生 dialog 时仍可打开本站原图。
  if (!dialog || typeof dialog.showModal !== 'function') {
    for(const btn of controls.filter(b=>b.tagName==='BUTTON')) {
      btn.hidden=false;
      btn.addEventListener('click',()=>{location.href=photos[+btn.dataset.lightbox].src;});
    }
    return;
  }
  const display = dialog.querySelector('.lightbox-image');
  const viewport = dialog.querySelector('.lightbox-viewport');
  const actual = dialog.querySelector('[data-actual]');
  const counter = dialog.querySelector('.lightbox-counter');
  const caption = dialog.querySelector('.lightbox-caption');
  const close = dialog.querySelector('[data-close]');
  const steps = [...dialog.querySelectorAll('[data-photo-step]')];
  if (!photos.length || !display || !counter || !caption || !close) return;
  let current = 0, opener, touch, previousOverflow;
  counter.setAttribute('aria-live', 'polite');
  steps.forEach(button => { button.hidden = photos.length < 2; });
  if(photos.length===1) dialog.classList.add('single-photo');
  function zoom(on, x=.5, y=.5) {
    actual.setAttribute('aria-pressed', String(on));
    actual.textContent = on ? '适应屏幕' : '原尺寸';
    viewport.classList.toggle('actual',on);
    if (on) {
      viewport.scrollLeft = display.clientWidth*x - viewport.clientWidth/2;
      viewport.scrollTop = display.clientHeight*y - viewport.clientHeight/2;
    } else viewport.scrollTop = viewport.scrollLeft = 0;
  }
  actual.addEventListener('click', () => zoom(!viewport.classList.contains('actual')));
  display.addEventListener('click', e => {
    const r = display.getBoundingClientRect();
    zoom(!viewport.classList.contains('actual'),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  });
  const show = index => {
    current = Math.max(0, Math.min(photos.length - 1, index));
    zoom(false);
    display.src = photos[current].src;
    display.alt = photos[current].alt;
    counter.textContent = (current + 1) + ' / ' + photos.length;
    caption.textContent = photos[current].alt;
    const focused = document.activeElement;
    steps.forEach(button => {
      const target = current + Number(button.dataset.photoStep);
      button.disabled = target < 0 || target >= photos.length;
    });
    if (dialog.open && steps.includes(focused) && focused.disabled) {
      (steps.find(button => !button.disabled) || close).focus({ preventScroll: true });
    }
  };
  controls.forEach(button => {
    const index = Number(button.dataset.lightbox);
    if (!Number.isInteger(index) || !photos[index]) return;
    button.hidden = false;
    const open = event => {
      if(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
      event.preventDefault();
      opener = button;
      show(index);
      previousOverflow = document.documentElement.style.overflow;
      dialog.showModal();
      document.documentElement.style.overflow = 'hidden';
      close.focus({ preventScroll: true });
    };
    button.addEventListener('click', open);
    const linkedImage = button.closest('figure')?.querySelector('img');
    if(linkedImage) {
      linkedImage.classList.add('zoomable');
      linkedImage.addEventListener('click',open);
    }
  });
  close.addEventListener('click', () => dialog.close());
  steps.forEach(button => button.addEventListener('click', () => show(current + Number(button.dataset.photoStep))));
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || !['ArrowLeft','ArrowRight'].includes(event.key) || viewport.classList.contains('actual')) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  display.addEventListener('touchstart', event => {
    touch = !viewport.classList.contains('actual') && event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  display.addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  display.addEventListener('touchend', event => {
    if (!touch || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow || '';
    opener?.focus({ preventScroll: true });
    touch = null;
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();

