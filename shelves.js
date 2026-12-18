'use strict';
const caption = document.querySelector('#star-caption');
const kind = document.querySelector('#star-kind');
if(caption && kind){
  const reset=()=>{kind.textContent='图版 00'; caption.textContent='选择星点，进入对应条目'};
  const show=(a)=>{ kind.textContent=a.dataset.kind; caption.textContent=a.dataset.caption};
  document.querySelectorAll('.s-node').forEach(a=>{
    a.addEventListener('pointerenter',(e)=>{if(e.pointerType==='mouse') show(a)});
    a.addEventListener('pointerleave',()=>{if(document.activeElement!==a) reset()});
    a.addEventListener('focus',()=>show(a));
    a.addEventListener('blur',()=>reset());
    a.addEventListener('pointerdown',()=>show(a),{passive:true});
  });
}
