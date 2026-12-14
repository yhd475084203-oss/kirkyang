/* 此页的所有交互仅使用已打包内容，脚本失败时链接与文章仍然可读。 */
(() => {
 const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if (!reduce.matches && 'IntersectionObserver' in window) {
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('seen');observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px 6% 0px'});
  document.querySelectorAll('[data-in]').forEach(el=>{
    if(el.getBoundingClientRect().top<innerHeight+2)el.classList.add('seen');
    else observer.observe(el);
  });
  root.classList.add('motion');
  document.addEventListener('focusin',event=>event.target.closest('[data-in]')?.classList.add('seen'));
  window.addEventListener('beforeprint',()=>root.classList.remove('motion'));
 }
 const rail=document.querySelector('.rail i');
 if(!rail)return;
 const progress=()=>{rail.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(root.scrollHeight-innerHeight,1)))+')'};
 progress();window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress);
 const toc=document.querySelector('.toc');
 if(toc){
  // Keep the chosen chapter identifiable when reopened, including after Back or a deep link.
  const setCurrent=()=>{
   for(const item of toc.querySelectorAll('a[href^="#"]')){
    if(item.hash===location.hash)item.setAttribute('aria-current','location');
    else item.removeAttribute('aria-current');
   }
  };
  setCurrent();window.addEventListener('hashchange',setCurrent);
  toc.addEventListener('click',e=>{
   const a=e.target.closest('a');
   if(a){toc.open=false;const section=document.getElementById(a.hash.slice(1));section?.classList.add('seen');}
  });
 }
 const viewer=document.querySelector('#viewer');
 if(viewer?.showModal){
   const pane=viewer.querySelector('.viewer-image'),size=viewer.querySelector('.zoom-size');
   let trigger=null;
   const setScale=large=>{
    pane.classList.toggle('full',large);
    size.textContent=large?'适应屏幕':'原始大小';
    pane.scrollTop=large?Math.max(0,(pane.scrollHeight-pane.clientHeight)/2):0;
    pane.scrollLeft=large?Math.max(0,(pane.scrollWidth-pane.clientWidth)/2):0;
   };
   const toggle=()=>setScale(!pane.classList.contains('full'));
   size.onclick=toggle;
   pane.onclick=toggle;
   viewer.querySelector('.zoom-close').onclick=()=>viewer.close();
   viewer.onclose=()=>{pane.replaceChildren();trigger?.focus({preventScroll:true});};
   document.querySelectorAll('.zoomable').forEach(a=>a.onclick=e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();trigger=a;
     const art=new Image();art.alt=a.querySelector('img').alt;art.src=a.href;pane.replaceChildren(art);
     viewer.showModal();setScale(false);
   });
 }
 if(location.protocol==='file:')document.querySelectorAll('a[data-document]').forEach(a=>a.onclick=e=>{
   const bytes=Uint8Array.from(atob(a.dataset.document),c=>c.charCodeAt(0));
   e.preventDefault();
   const temp=document.createElement('a');
   temp.download=a.download;temp.href=URL.createObjectURL(new Blob([bytes],{type:'text/markdown;charset=utf-8'}));
   document.body.appendChild(temp);temp.click();temp.remove();setTimeout(()=>URL.revokeObjectURL(temp.href),30000);
 });
})();
