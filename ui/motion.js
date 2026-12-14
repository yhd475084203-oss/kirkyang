(() => {
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const stage=document.querySelector(".hero-plate"), button=stage?.querySelector(".swap");
  if(button&&stage){
    const shots=[...stage.querySelectorAll("[data-shot]")], label=stage.querySelector(".plate-title"),counter=stage.querySelector(".plate-number"), first=stage.querySelector(".hero-view");
    let i=0,pending=false;
    button.hidden=shots.length<2;
    button.addEventListener("click",async()=>{
      if(pending)return;pending=true;button.setAttribute("aria-busy","true");
      const next=(i+1)%shots.length;
      const image=shots[next].querySelector("img");
      if(image.dataset.src){image.loading="eager";if(image.dataset.srcset){image.srcset=image.dataset.srcset;delete image.dataset.srcset;}image.src=image.dataset.src;delete image.dataset.src;}
      try{await image.decode();}catch{pending=false;button.removeAttribute("aria-busy");return;}
      pending=false;button.removeAttribute("aria-busy");
      shots[i].hidden=true;shots[next].hidden=false;
      label.textContent=shots[next].dataset.label;
      counter.textContent=String(next+1).padStart(2,"0");i=next;
      if(!reduce.matches&&first.animate)first.animate([{opacity:.68},{opacity:1}],{duration:240,easing:"ease-out"});
    });
  }
  const dlg=document.querySelector("dialog"), big=dlg?.querySelector("img");
  if(dlg?.showModal&&big){
    let focus;
    const real=dlg.querySelector("[data-view]"), scroll=dlg.querySelector(".zoom-stage");
    const mark=on=>{dlg.classList.toggle("full-pixels",on);real.setAttribute("aria-pressed",String(on));real.textContent=on?"适合屏幕":"原尺寸";if(!on){scroll.scrollTop=0;scroll.scrollLeft=0;}};
    real.addEventListener("click",()=>mark(!dlg.classList.contains("full-pixels")));
    for(const a of document.querySelectorAll(".zoom"))a.addEventListener("click",e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();focus=a;big.src=a.href;big.alt=a.querySelector("img")?.alt||"原图";dlg.showModal();
    });
    dlg.querySelector("[data-close]").addEventListener("click",()=>dlg.close());
    dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close();});
    dlg.addEventListener("close",()=>{big.removeAttribute("src");mark(false);focus?.focus({preventScroll:true});});
  }
  if(location.protocol==="file:")for(const source of document.querySelectorAll("[data-local-download]")){
    source.addEventListener("click",e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const a=document.createElement("a");
      a.download=source.href.split("/").pop();
      a.href="data:text/markdown;base64,"+source.dataset.localDownload;
      document.body.append(a);a.click();a.remove();
    });
  }
  const bar=document.querySelector(".reading-bar");
  if(bar&&!reduce.matches){
    let tick=0;
    const draw=()=>{tick=0;const el=document.scrollingElement;bar.style.transform="scaleX("+Math.max(0,Math.min(1,el.scrollTop/Math.max(1,el.scrollHeight-innerHeight)))+")";};
    addEventListener("scroll",()=>{if(!tick)tick=requestAnimationFrame(draw);},{passive:true});draw();
  }
  const toc=document.querySelector(".contents");
  if(toc&&matchMedia("(min-width:851px)").matches)toc.open=true;
})();
