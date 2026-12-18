(() => {
  'use strict';
  // Return only to known local paths. No history inspection, external lookup or storage.
  const links = {
    build: ['build.html', '构建'],
    freedom: ['freedom.html', '旅行'],
    work: ['work.html', '工作'],
    atlas: ['atlas.html', '星图'],
    reading: ['reading.html', '文章与读书']
  };
  const sources = new URLSearchParams(location.search).getAll('from');
  const source = sources.length===1 && Object.prototype.hasOwnProperty.call(links,sources[0]) ? sources[0] : 'reading';
  if(source!=='reading'){
    document.querySelectorAll('a[data-return-world]').forEach(a=>{
      const match=location.pathname.match(/\/read\/(everest|venice|new-zealand)\/index\.html$/);
      const destination=source==='freedom' && match ? '#' + (match[1]==='venice'?'europe':match[1]) : '';
      a.setAttribute('href','../../'+links[source][0]+destination);
      a.querySelector('[data-return-caption]').textContent = '回到'+links[source][1];
    });
  }
  const toc=document.querySelector('details.toc');
  if(toc){
    const wide=matchMedia('(min-width: 1160px)');
    toc.open=wide.matches;
    const setLayout=event=>{toc.open=event.matches};
    if(wide.addEventListener) wide.addEventListener('change',setLayout); else wide.addListener(setLayout);
    const parts=Array.from(toc.querySelectorAll('a[href^="#"]')).map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(pair=>pair[1]);
    let current;
    function mark(){
      let next;
      for (const [a,section] of parts) {if (section.getBoundingClientRect().top<=Math.min(190,innerHeight*.3)) next=a;}
      if(scrollY>0 && scrollY+innerHeight >= document.documentElement.scrollHeight-4 && parts.length)next=parts[parts.length-1][0];
      if(current===next)return;
      if(current)current.removeAttribute('aria-current');
      current=next;
      if(current)current.setAttribute('aria-current','location');
    }
    addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);addEventListener('load',mark);
    mark();
  }
  document.querySelectorAll('.ky-chart').forEach(chart => {
    const buttons = Array.from(chart.querySelectorAll('.ky-c-pick'));
    const details = Array.from(chart.querySelectorAll('.ky-c-detail'));
    if (buttons.length === 0 || details.length !== buttons.length) return;
    const select = active => {
      buttons.forEach((button,index) => {
        button.setAttribute('aria-pressed', String(index === active));
        details[index].hidden = index !== active;
      });
    };
    buttons.forEach((button,index) => {
      button.disabled = false;
      button.addEventListener('click', () => select(index));
    });
    select(Math.max(0, buttons.findIndex(el => el.getAttribute('aria-pressed') === 'true')));
    chart.classList.add('chart-enabled');
  });
})();
