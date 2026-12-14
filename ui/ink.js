/* 未运行脚本、浏览器不支持观察器或减少动态效果时，永远显示完成的画。 */
(() => {
 const pref = matchMedia('(prefers-reduced-motion: reduce)');
 if (pref.matches || !('IntersectionObserver' in window)) return;
 const active = new Set();
 const settle = picture => {
   if (!active.delete(picture)) return;
   picture.classList.remove('ink-play');
   picture.querySelectorAll('[data-trace]').forEach(path=>{
     path.removeAttribute('data-trace');
     path.style.removeProperty('--ink-beat');
   });
 };
 const observer = new IntersectionObserver(records => {
   for (const {target,isIntersecting} of records) if (isIntersecting) {
     observer.unobserve(target);
     if (pref.matches) continue;
     target.querySelectorAll('path').forEach((path,step) => {
       path.setAttribute('pathLength','1');
       path.setAttribute('data-trace','');
       path.style.setProperty('--ink-beat',Math.min(step*15,105)+'ms');
     });
     target.classList.add('ink-play');active.add(target);
     requestAnimationFrame(()=>{
       if(!active.has(target))return;
       // Some embedded browsers can draw CSS but cannot query Web Animations.
       if(typeof target.getAnimations!=='function'){setTimeout(()=>settle(target),860);return;}
       const running=target.getAnimations({subtree:true}).filter(a=>a.animationName==='ink-trace');
       Promise.allSettled(running.map(a=>a.finished)).then(()=>settle(target));
     });
   }
 }, {threshold:0.2});
 const reduce = () => {
   if(!pref.matches)return;
   observer.disconnect();
   for(const picture of active)settle(picture);
 };
 if(pref.addEventListener)pref.addEventListener('change',reduce);
 else if(pref.addListener)pref.addListener(reduce);
 document.querySelectorAll('svg[data-ink],svg.mark,svg.shore').forEach(el=>observer.observe(el));
})();

/* A custom 404 can be served at any unknown path. Its local fragments stay on it. */
if (document.body.classList.contains('missing-page')) {
 document.querySelectorAll('a[href^="404.html#"]').forEach(link => {
   const fragment=link.getAttribute('href').split('#')[1];
   link.href = location.href.split('#')[0]+'#'+fragment;
 });
}
