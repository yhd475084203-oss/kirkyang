(() => {
  'use strict';
  // Native navigation/scroll handling is not intercepted.
  const selector = '[data-room="build"] .exhibits > article a,[data-room="freedom"] .station a';
  const pressed = new Map();
  function release(event) {
    const target = pressed.get(event.pointerId);
    if (!target) return;
    target.classList.remove('room-touch-pressed');
    pressed.delete(event.pointerId);
  }
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || event.button > 0) return;
    const anchor = event.target.closest?.(selector);
    if (!anchor) return;
    release(event);
    anchor.classList.add('room-touch-pressed');
    pressed.set(event.pointerId, anchor);
  }, { capture: true, passive: true });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(type, release, { capture: true, passive: true });
  }
  function clear() {
    for (const target of pressed.values()) target.classList.remove('room-touch-pressed');
    pressed.clear();
  }
  for (const type of ['blur','pagehide','popstate']) window.addEventListener(type, clear);
})();
