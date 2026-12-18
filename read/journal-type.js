(()=>{
 'use strict';
 const q=new URLSearchParams(location.search);
 const issue=q.getAll('issue');
 if(q.getAll('from').length!==1||q.get('from')!=='reading'||issue.length!==1||!/^0[1-4]$/.test(issue[0]))return;
 const art=document.querySelector('article.reader'), front=art?.querySelector(':scope>.front'), copy=art?.querySelector(':scope>.copy');
 if(!front||!copy)return;
 const media=matchMedia('(min-width:1000px)'), motion=matchMedia('(prefers-reduced-motion:reduce)');
 const original=[...copy.childNodes], raw=copy.textContent;
 const theme={'01':'构建与委托','02':'判断与叙事','03':'行业观察','04':'在路上'}[issue[0]];
 const running='KIRK · No.'+issue[0]+' '+theme;
 const first=original.find(n=>n.nodeType===1&&n.tagName==='P'&&n.textContent.trim()&&!n.firstElementChild?.matches('em'));
 document.body.classList.add('journal-edition');
 first?.classList.add('journal-drop');
 const runningMobile=document.createElement('p');runningMobile.className='journal-mobile-running';runningMobile.textContent=running;
 front.prepend(runningMobile);
 let panel,folio,gutter,curl,prev,next,out,plate,pages=[],i=0,anim=null,drag=null,blockClick=false,splitTimer=0;
 const urlKey=location.pathname.match(/\/read\/([a-z0-9-]+)\/index\.html$/)?.[1];
 const toc=front.querySelector(':scope>.toc'),tocPosition=toc&&document.createComment('journal: toc position');
 if(toc)toc.before(tocPosition);
 const order=[
  [['after-58b-tokens','580 亿 token 之后：关于我对 AI 使用的思考'],['personal-system-build','从驾驶舱到十八座墓碑：个人系统建造实录'],['delegation-and-care-study','拨得动的委托，拨不动的操心：一项个人多智能体系统的单案例开关追踪']],
  [['on-taste','品味：在无限可能性中做减法的判断力'],['ai-and-coachmen','AI 来了，我们会失业吗？'],['the-odyssey','诺兰把特洛伊木马拍了三次']],
  [['solar-first-power','光伏成为我国第一大电源意味着什么'],['bank-kpi','银行员工自己掏1万买业绩：他成了自己本月最后一个客户']],
  [['everest','珠峰：独自走完的七天'],['venice','威尼斯与意大利：抱团走过的一条线'],['new-zealand','新西兰 · 南岛自驾与一场事故']]
 ];
 const no=Number(issue[0])-1,at=order[no].findIndex(row=>row[0]===urlKey);
 const folioNext=document.querySelector('.reader-foot .next-article');
 const normalizeTitle=()=>{
  const h=front.querySelector('h1'), sub=h&&[...h.children].find(n=>n.tagName==='SPAN'&&!n.classList.contains('phrase')&&['：',':'].includes(n.firstElementChild?.textContent.trim()));
  if(!sub)return;
  const punctuation=sub.firstElementChild;punctuation.classList.add('journal-title-punctuation');
  // Keep the original punctuation node and text, moving its visual position only.
  const mainTail=sub.previousSibling;
  if(mainTail?.nodeType===1&&mainTail.classList.contains('phrase')){
   mainTail.append(punctuation);
  }else if(mainTail?.nodeType===3&&mainTail.data.length){
   const data=[...mainTail.data], tail=node('span','journal-title-tail',data.pop());
   mainTail.data=data.join('');sub.before(tail);tail.append(punctuation);
  }else sub.before(punctuation);
  sub.classList.add('journal-title-subtitle');
 };
 normalizeTitle();
 if(at>=0){
  const within=order[no][at+1],following=within||order[no+1]?.[0];
  if(folioNext){
   const marker=folioNext.querySelector('span');
   if(marker){marker.textContent=following?'下一篇':'下一期首篇';folioNext.replaceChildren(marker,document.createTextNode(following?following[1]:'第一性原理'))}
   folioNext.href=following?'../'+following[0]+'/index.html?from=reading&issue='+String(no+(within?1:2)).padStart(2,'0'):'../../reading.html#book-1';
  }
  for(const backlink of document.querySelectorAll('a[data-return-world]'))backlink.href='../../reading.html#shelf-'+(no+1);
 }
 const covers=new Set(['after-58b-tokens','ai-and-coachmen','bank-kpi','delegation-and-care-study','everest','new-zealand','on-taste','personal-system-build','solar-first-power','the-odyssey','venice']);
 const pad=n=>String(n).padStart(2,'0');
 function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
 function paint(j,focus=false){
  if(!pages.length)return;
  i=Math.max(0,Math.min(j,pages.length-1));
  if(i>0&&i%2===0)i--;
  const spread=i>0;
  art.classList.toggle('journal-open-spread',spread);
  for(let k=0;k<pages.length;k++)pages[k].hidden=k!==i&&(!spread||k!==i+1);
  if(toc){
   if(spread&&toc.parentNode!==panel){toc.open=false;panel.insertBefore(toc,folio)}
   else if(!spread&&toc.parentNode!==front)tocPosition.after(toc);
  }
  for(const page of pages)if(!page.hidden)page.scrollTop=0;
  pages[i].scrollTop=0;
  prev.disabled=i===0;next.disabled=nextIndex(1)>=pages.length;
  out.textContent=(spread&&i+1<pages.length?pad(i+1)+'–'+pad(i+2):pad(i+1))+' / '+pad(pages.length);
  if(focus)pages[i].focus({preventScroll:true});
 }
 function nextIndex(delta){return delta>0?(i===0?1:i+2):(i===1?0:i-2)}
 function layout(){
  if(!panel)return;
  const former=pages[i]?.firstChild;
  art.classList.remove('journal-open-spread');
  const measurement=node('section','journal-page');
  copy.replaceChildren(measurement);measurement.append(...original);
  const contentBottom=measurement.getBoundingClientRect().top;
  const lim=Math.max(260,copy.clientHeight-28);
  const entries=[];
  for(const child of original){
   if(child.nodeType!==1)continue;
   const r=child.getBoundingClientRect();
   entries.push([child,r.top-contentBottom,r.bottom-contentBottom]);
  }
  const splits=new Set();let start=entries[0]?.[1]||0;
  for(let j=1;j<entries.length;j++){
   const [elem,top,end]=entries[j];
   const paired=/^H[1-6]$/.test(elem.tagName)?entries[j+1]?.[2]||end:end;
   if(Math.max(end,paired)-start>lim&&top-start>54){
    splits.add(elem);start=top;
   }
  }
  pages=[node('section','journal-page')];let onto=pages[0];
  for(const child of original){
   if(splits.has(child)){onto=node('section','journal-page');pages.push(onto)}
   onto.append(child);
  }
  pages.forEach((p,k)=>{p.setAttribute('aria-label','第 '+(k+1)+' 页');p.tabIndex=-1;p.hidden=true});
  copy.replaceChildren(...pages);
  // Never accept an incomplete flow: leave the original scrolling article instead.
  if(copy.textContent!==raw||!original.every((n,j)=>pages.flatMap(p=>[...p.childNodes])[j]===n)){unmount();return;}
  copy.dataset.journalAudit='original-node-order-and-text-identical';
  const target=resolveHash();
  const where=target?pages.indexOf(target.closest('.journal-page')):pages.indexOf(former?.parentNode);
  paint(where>=0?where:i);
 }
 function turn(delta,focus=true){
  const dest=nextIndex(delta);
  if(!panel||anim||dest<0||dest>=pages.length)return;
  if(motion.matches){paint(dest,focus);return}
  const dir=delta<0?1:-1;
  const src=delta<0?pages[i]:(pages[i+1]&&!pages[i+1].hidden?pages[i+1]:pages[i]);
  function facsimile(source,extra){
   const leaf=source?source.cloneNode(true):node('section','journal-page');
   if(extra)leaf.classList.add(extra);
   leaf.hidden=false;leaf.removeAttribute('tabindex');leaf.removeAttribute('aria-label');
   for(const el of leaf.querySelectorAll('*'))for(const attr of ['id','name','autofocus','href','tabindex','aria-controls','aria-describedby','aria-labelledby','for'])el.removeAttribute(attr);
   leaf.querySelectorAll('img').forEach(im=>{im.loading='eager'});
   return leaf;
  }
  const book=art.getBoundingClientRect(),face=src.getBoundingClientRect();
  const leaf=facsimile(src), verso=facsimile(delta>0?pages[dest]:(pages[dest+1]||pages[dest]),'journal-verso');
  curl.style.cssText='left:'+(face.left-book.left-art.clientLeft)+'px;top:'+(face.top-book.top-art.clientTop)+'px;width:'+face.width+'px;height:'+face.height+'px;transform-origin:'+(delta<0?'right':'left')+' center';
  curl.classList.toggle('journal-curl-left',delta<0);
  curl.classList.toggle('journal-curl-wide',i>0);
  curl.replaceChildren(leaf,verso);
  curl.hidden=false;
  leaf.scrollTop=src.scrollTop;
  anim=curl.animate([
   {opacity:1,transform:'perspective(1200px) rotateY(0deg) scaleX(1)'},
   {offset:.30,opacity:1,transform:'perspective(1200px) rotateY('+(dir*43)+'deg) skewY('+(dir*1.1)+'deg) scaleX(.99)'},
   {offset:.52,opacity:1,transform:'perspective(1200px) rotateY('+(dir*93)+'deg) scaleX(.98)'},
   {offset:.92,opacity:1,transform:'perspective(1200px) rotateY('+(dir*164)+'deg) skewY('+(dir*.4)+'deg) scaleX(.98)'},
   {opacity:0,transform:'perspective(1200px) rotateY('+(dir*179)+'deg) scaleX(1)'}
  ],{duration:455,easing:'cubic-bezier(.30,.11,.49,1)'});
  let mid=setTimeout(()=>{if(panel&&anim)paint(dest,focus)},204);
  const shell=curl;
  const done=()=>{clearTimeout(mid);if(shell){shell.hidden=true;shell.replaceChildren()}anim=null};
  anim.finished.then(done,done);
 }
 function corner(btn,dir){
  btn.addEventListener('click',e=>{if(blockClick){blockClick=false;e.preventDefault();return}turn(dir)});
  btn.addEventListener('pointerdown',e=>{
   if(e.button||btn.disabled)return;blockClick=false;
   drag={id:e.pointerId,x:e.clientX,dir};btn.setPointerCapture?.(e.pointerId);
  });
  btn.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.x;drag=null;
   if(dx*(-dir)>23){blockClick=true;turn(dir);setTimeout(()=>{blockClick=false},200)}
  });
  btn.addEventListener('pointercancel',()=>{drag=null});
 }
 function resolveHash(){
  if(!location.hash)return null;
  try{const h=document.getElementById(decodeURIComponent(location.hash.slice(1)));return h&&copy.contains(h)?h:null}catch(_){return null}
 }
 function jump(){
  if(!panel)return;
  const h=resolveHash();
  if(!h)return;
  const idx=pages.indexOf(h.closest('.journal-page'));
  if(idx<0)return;
  paint(idx);const p=pages[idx];
  if(p.scrollHeight>p.clientHeight){
   const d=h.getBoundingClientRect().top-p.getBoundingClientRect().top;
   p.scrollTop=Math.max(0,d-18);
  }
 }
 function mount(){
  if(panel||!media.matches)return;
  document.body.classList.add('journal-reading');
  panel=node('div','journal-panel'); const head=node('div','journal-running',running);head.setAttribute('aria-hidden','true');
  art.insertBefore(panel,copy);panel.append(head,copy);
  folio=node('nav','journal-folio');folio.setAttribute('aria-label','本篇翻页');
  prev=node('button','journal-turn','← 上页');next=node('button','journal-turn','下页 →');prev.type=next.type='button';
  out=node('output','journal-page-number');out.setAttribute('aria-live','polite');folio.append(prev,out,next);
  curl=node('div','journal-curl');curl.hidden=true;curl.inert=true;curl.setAttribute('aria-hidden','true');panel.append(folio);art.append(curl);
  corner(prev,-1);corner(next,1);
  const physicalEdge=(e)=>{if(e.defaultPrevented||e.button||e.target.closest('a,button,input,select,summary,textarea,details')||!e.target.closest('.journal-panel'))return;
   const b=panel.getBoundingClientRect();
   if(e.clientX>=b.right-20){e.preventDefault();turn(1)}
   else if(e.clientX<=b.left+13){e.preventDefault();turn(-1)}
  };panel.addEventListener('click',physicalEdge);
  if(!front.querySelector('figure img')&&covers.has(urlKey)){
   plate=node('figure','journal-cover');const im=node('img');im.src='../../assets/v32-covers/'+urlKey+'.webp';im.alt='';plate.append(im);
   const toc=front.querySelector(':scope>.toc');if(toc)front.insertBefore(plate,toc);else front.append(plate);
  }
  layout();jump();
 }
 function unmount(){
  if(!panel)return;
  anim?.cancel();anim=null;
  copy.replaceChildren(...original);delete copy.dataset.journalAudit;
  if(toc&&toc.parentNode!==front)tocPosition.after(toc);
  art.classList.remove('journal-open-spread');
  panel.replaceWith(copy);panel=null;pages=[];plate?.remove();plate=null;curl?.remove();curl=null;
  document.body.classList.remove('journal-reading');
 }
 document.addEventListener('keydown',e=>{
  if(!panel||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target.closest?.('input,textarea,select,details,[contenteditable]'))return;
  const k=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(k&&nextIndex(k)>=0&&nextIndex(k)<pages.length){e.preventDefault();turn(k)}
 });
 document.addEventListener('click',e=>{
  if(!panel||e.defaultPrevented||e.button||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;
  const link=e.target.closest?.('a[href^="#"]');if(!link)return;
  const id=link.hash.slice(1);const h=id&&document.getElementById(id);
  if(!h||!copy.contains(h))return;
  e.preventDefault();if(location.hash!==link.hash)history.pushState(history.state,'',link.hash);jump();
 });
 let width=innerWidth,height=innerHeight;
 addEventListener('resize',()=>{if(!panel||(Math.abs(innerWidth-width)<12&&Math.abs(innerHeight-height)<15))return;width=innerWidth;height=innerHeight;clearTimeout(splitTimer);splitTimer=setTimeout(layout,100)},{passive:true});
 addEventListener('hashchange',jump);addEventListener('popstate',jump);
 media.addEventListener('change',()=>{if(media.matches)mount();else unmount()});
 if(media.matches){if(document.fonts?.ready)document.fonts.ready.then(mount);else mount()}
})();
