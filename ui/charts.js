/* 静态图已标出所有数值。浏览器能增强交互时，才折叠其余阶段的注释。 */
;(() => {
  const figures = document.querySelectorAll('[data-ky-chart]');
  if (!figures.length) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  figures.forEach(figure => {
    const buttons = [...figure.querySelectorAll('.ky-c-pick')];
    const notes = [...figure.querySelectorAll('.ky-c-detail')];
    if (!buttons.length || buttons.length !== notes.length) return;
    const drawing = figure.querySelector('.ky-c-drawing');
    let current = -1, entry;
    const strokes = new Set();
    function stop() {
      strokes.forEach(effect => effect.cancel());
      strokes.clear();
    }
    function run(el, frames, timing) {
      const effect = el.animate(frames, timing);
      strokes.add(effect);
      effect.onfinish = () => strokes.delete(effect);
    }
    function trace(index = -1) {
      stop();
      if (motion.matches || !figure.animate) return;
      const duration = index < 0 ? 690 : 610;
      /* 只描至数据所在的位置。末端数字随笔尖显影，坐标和文字不位移。 */
      const line = (el,from,to) => run(el, [
        {clipPath:'inset(-4px '+ (100-from) +'% -4px -4px)'},
        {clipPath:'inset(-4px calc('+ (100-to) +'% - 3px) -4px -4px)'}
      ], {duration,easing:'cubic-bezier(.25,.1,.25,1)'});
      const reveal = (el,at) => run(el,[{opacity:0},{opacity:1}],
        {delay:at*duration,duration:90,easing:'ease-out',fill:'backwards'});
      if (drawing) {
        line(drawing, 100/6, 500/6);
        buttons.slice(1).forEach((button, i) => {
          button.querySelectorAll('.ky-c-dot').forEach(dot => reveal(dot, i ? .89 : .32));
        });
        reveal(figure.querySelector('.ky-c-labels'), .89);
      } else {
        const rows = index < 0 ? buttons : [buttons[index]];
        rows.forEach(row => {
          const meter = row.querySelector('.ky-c-meter');
          line(meter.querySelector('svg'), 0, parseFloat(meter.style.getPropertyValue('--ky-end')));
          meter.querySelectorAll('span').forEach(label => reveal(label, .89));
        });
      }
    }
    function choose(index) {
      if (current === index) return;
      buttons.forEach((item, i) => item.setAttribute('aria-pressed', i === index ? 'true' : 'false'));
      notes.forEach((note, i) => { note.hidden = i !== index; });
      if (current !== -1) {
        entry?.disconnect();
        trace(index);
      }
      current = index;
    }
    choose(Math.max(0, buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true')));
    figure.classList.add('ky-c-ready');
    buttons.forEach((button, i) => {
      button.disabled = false;
      button.addEventListener('click', () => choose(i));
      button.addEventListener('keydown', event => {
        const key = event.key;
        if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
        if (!['Home', 'End', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(key)) return;
        const next = key === 'Home' ? 0 : key === 'End' ? buttons.length - 1 :
          (i + (key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
        event.preventDefault();
        buttons[next].focus({ preventScroll: true });
        choose(next);
      });
    });
    if (!motion.matches && 'IntersectionObserver' in window) {
      entry = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) { entry.disconnect(); trace(); }
      }, { threshold: .04 });
      entry.observe(figure);
    }
    motion.addEventListener?.('change', () => { if (motion.matches) stop() });
  });
})();
