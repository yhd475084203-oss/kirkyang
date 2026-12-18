// Each passage is a verbatim sample from the linked essay. Never infer a read history.
(() => {
  const rows = [...document.querySelectorAll('.essay-list [data-sample]')];
  const sample = document.getElementById('sample'), label = document.getElementById('from');
  const wide = matchMedia('(min-width: 1001px)');
  const initial = rows.find(a => '#' + a.parentElement.id === location.hash) || rows[0];
  let picked;
  function choose(a) {
    if(!a || picked === a)return;
    if (picked) picked.classList.remove('is-picked');
    picked = a;
    a.classList.add('is-picked');
    sample.textContent = a.dataset.sample;
    label.textContent = '《' + a.dataset.name + '》';
  }
  choose(wide.matches ? initial : rows[0]);
  rows.forEach(a=>{
    a.addEventListener('pointerenter',e=>{if(wide.matches && e.pointerType==='mouse') choose(a)});
    a.addEventListener('focus',()=>{if(wide.matches) choose(a)});
  });
})();
