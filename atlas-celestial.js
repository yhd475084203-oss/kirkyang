(() => {
 'use strict';
 const NS='http://www.w3.org/2000/svg', known=new Map(), reduce=matchMedia('(prefers-reduced-motion:reduce)'), TAU=2*Math.PI;
 const clamp=(v,n,x)=>Math.max(n,Math.min(x,v));
 function sky(fig){
  const host=fig.querySelector('.cel-surface'), grid=host.querySelector('.cel-grid'), tip=host.querySelector('.cel-tip');
  const labels=[...host.querySelectorAll('.cel-star')], rosters=[...fig.parentNode.querySelectorAll('.cel-list a[data-star]')], edges=[...host.querySelectorAll('.cel-edges line')];
  const points=new Map(labels.map(a=>[a.dataset.star,{a,v:a.dataset.xyz.split(',').map(Number),out:null}]));
  const curve=[];
  const make=(vectors,kind)=>{
   const l=document.createElementNS(NS,'path'),f=document.createElementNS(NS,'path');
   l.classList.add('cel-far');f.classList.add('cel-near',kind);grid.append(l,f);curve.push([vectors,l,f]);
  };
  for(let j=-3;j<=3;j++){
   const a=j*Math.PI/9;
   make(Array.from({length:65},(_,i)=>{const b=i*TAU/64;return [Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)];}),j===0?'cel-equator':'cel-parallel');
  }
  for(let j=0;j<11;j++){
   const a=j*Math.PI/11;
   make(Array.from({length:61},(_,i)=>{const b=i*TAU/60;return [Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];}),'cel-meridian');
  }
  fig.dataset.celReady='';
  const ctrl=fig.querySelector('.cel-controls');ctrl.hidden=false;
  const play=ctrl.querySelector('[data-spin]');
  let yaw=0,pitch=-.19,raf=0,last=0,visible=false,paused=false,hot=null,drag=null,lockClick=0,needs=true;
  let dims={width:720,height:550};
  const compact=matchMedia('(max-width:600px)'), svg=host.querySelector('.cel-engraving');
  function view(){ const n=compact.matches; svg.setAttribute('viewBox',n?'85 0 550 550':'0 0 720 550'); return n?[85,550]:[0,720]; }
  let panel=view();
  const adjust=()=>{panel=view();ask();};
  compact.addEventListener('change',adjust);
  const horizontal=x=>(x-panel[0])/panel[1];
  const resize=new ResizeObserver(()=>{const r=host.getBoundingClientRect();dims={width:r.width||720,height:r.height||550};ask();});resize.observe(host);
  const resident=fig.closest('#binding > .bound-leaf');
  const canSpin=()=>visible&&!document.hidden&&!reduce.matches&&!paused&&!hot&&!drag&&(!resident||(window.orreryLeafInteractive354?.(resident)&&!window.orreryFlightPhase353?.()));
  const onTripRest=()=>{if(resident&&window.orreryLeafInteractive354?.(resident))ask(false)};
 
  if(resident){addEventListener('warp:finished',onTripRest);addEventListener('d16:access-change',onTripRest);addEventListener('d16:atlas-route-settled',onTripRest)}
  function step(ts){
   raf=0;if(!fig.isConnected)return;
   const dt=last?Math.min(48,ts-last):0;
   if(canSpin()&&last&&dt<32){raf=requestAnimationFrame(step);return;}
   last=ts;if(canSpin()&&dt){yaw=(yaw+dt*.00011)%TAU;needs=true;}if(needs)draw();
   if(canSpin())ask(false);else last=0;
  }
  function ask(update=true){if(update)needs=true;if(!raf && !document.hidden)raf=requestAnimationFrame(step);}
  const visibility=new IntersectionObserver(([e])=>{
   visible=e.isIntersecting;
   if(!visible){cancelAnimationFrame(raf);raf=0;last=0;}else ask();
  },{threshold:0});visibility.observe(host);
  function draw(){
   needs=false;
   const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
   function position([x,y,z]){
    const xx=cy*x+sy*z,zz=cy*z-sy*x,yy=cx*y-sx*zz,d=sx*y+cx*zz,k=1/(1-.18*d);
    return [360+218*xx*k,275+218*yy*k,d];
   }
   const join=(x,y)=>x.toFixed(1)+','+y.toFixed(1);
   for(const [vs,l,f] of curve){
    const d=['',''];let old=-1,prev;
    for(const v of vs){
     const o=position(v),idx=o[2]>=0?1:0;
     if(idx!==old){
      if(prev){const t=prev[2]/(prev[2]-o[2]),xy=join(prev[0]+t*(o[0]-prev[0]),prev[1]+t*(o[1]-prev[1]));d[old]+='L'+xy;d[idx]+='M'+xy+'L';}
      else d[idx]+='M';
      old=idx;
     } else d[idx]+='L';
     d[idx]+=join(o[0],o[1]);prev=o;
    }
    l.setAttribute('d',d[0]);f.setAttribute('d',d[1]);
   }
   for(const [k,obj] of points){
    const p=position(obj.v);obj.out=p;const isHot=k===hot,z=p[2],a=obj.a;
    a.style.left=(horizontal(p[0])*100)+'%';a.style.top=(p[1]/5.5)+'%';a.style.zIndex=''+(isHot?149:Math.round((z+1)*50));
    a.style.setProperty('--scale',(isHot?1.24:(.76+z*.31)*Number(a.dataset.mag)).toFixed(3));
    a.style.setProperty('--dim',(isHot?1:(.71+z*.27)).toFixed(3));
   }
   for(const e of edges){
    const a=points.get(e.dataset.a)?.out,b=points.get(e.dataset.b)?.out;if(!a||!b)continue;
    e.setAttribute('x1',a[0]);e.setAttribute('y1',a[1]);e.setAttribute('x2',b[0]);e.setAttribute('y2',b[1]);
    e.style.opacity=(.42+.22*(a[2]+b[2])+.16*Number(hot===e.dataset.a||hot===e.dataset.b)).toFixed(3);
   }
   const p=points.get(hot)?.out;
   tip.hidden=!p;
   if(p){const width=dims.width,m=Math.min(135,width*.43);tip.style.left=clamp(width*horizontal(p[0]),m,width-m)+'px';tip.style.top=(dims.height*p[1]/550)+'px';tip.classList.toggle('below',p[1]<120);}
  }
  function activate(a){
   const key=a?.dataset.star||null;if(hot===key)return;hot=key;
   for(const x of [...labels,...rosters])x.classList.toggle('star-lit',x.dataset.star===hot);
   if(a){tip.querySelector('span').textContent=a.dataset.family;tip.querySelector('strong').textContent=a.dataset.name;}
   ask();
  }
  for(const a of [...labels,...rosters]){
   if(!a.classList.contains('cel-star')){
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag)activate(a);});
    a.addEventListener('pointerleave',()=>{if(document.activeElement!==a)activate(null);});
   }
   a.addEventListener('focus',()=>activate(a));a.addEventListener('blur',()=>activate(null));
  }
  // A far star and a near star may overlap after rotation. Use the nearer
  // projected centre, not whichever CSS hitbox happens to stack in front.
  function pick(x,y){
   const r=host.getBoundingClientRect(), hit=matchMedia('(max-width:640px)').matches?18:22;
   let best=null,distance=hit*hit;
   for(const obj of points.values()){
    const p=obj.out;if(!p)continue;
    const dx=x-r.left-horizontal(p[0])*r.width,dy=y-r.top-p[1]*r.height/550;
    const d=dx*dx+dy*dy;
    if(d<distance || (best&&d===distance&&p[2]>best.out[2])){best=obj;distance=d;}
   }
   return best?.a||null;
  }
  host.addEventListener('pointerleave',()=>{if(!host.contains(document.activeElement))activate(null);});
  host.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId,fromX:yaw,fromY:pitch,move:false,touch:e.pointerType==='touch'};},{passive:true});
  host.addEventListener('pointermove',e=>{
   if(!drag){if(e.pointerType==='mouse')activate(pick(e.clientX,e.clientY));return;}
   if(e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.move){
    if(drag.touch&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)*1.1){drag=null;return;}
    if(Math.hypot(dx,dy)<(drag.touch?10:7))return;
    drag.move=true;host.setPointerCapture?.(e.pointerId);host.classList.add('cel-dragging');activate(null);
   }
   yaw=drag.fromX+dx*.008;pitch=clamp(drag.fromY-dy*.007,-1.2,1.2);ask();
  }, {passive:true});
  function released(e){
   if(!drag||e.pointerId!==drag.id)return;
   if(drag.move)lockClick=performance.now()+260;
   drag=null;host.classList.remove('cel-dragging');ask();
  }
  window.addEventListener('pointerup',released);window.addEventListener('pointercancel',released);
  host.addEventListener('click',e=>{
   if(e.detail&&performance.now()<lockClick){e.preventDefault();e.stopImmediatePropagation();return;}
   if(!e.detail||e.altKey||e.metaKey||e.shiftKey||e.ctrlKey)return;
   const target=e.target.closest('.cel-star'), chosen=pick(e.clientX,e.clientY);
   if(chosen&&chosen!==target){e.preventDefault();e.stopImmediatePropagation();chosen.click();}
  },true);
  host.addEventListener('lostpointercapture',released);
  function mark(){const quiet=reduce.matches;play.disabled=quiet;play.textContent=quiet?'已减少动态':paused?'继续转动':'暂停转动';play.setAttribute('aria-pressed',String(paused||quiet));}
  ctrl.querySelectorAll('[data-turn]').forEach(b=>b.addEventListener('click',()=>{yaw+=Number(b.dataset.turn)*.39;ask();}));
  play.addEventListener('click',()=>{paused=!paused;mark();ask();});
  function preference(){mark();last=0;ask();}
  function documentState(){if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;}else ask();}
  reduce.addEventListener('change',preference);document.addEventListener('visibilitychange',documentState);
  mark();draw();ask();
  return ()=>{compact.removeEventListener('change',adjust);cancelAnimationFrame(raf);visibility.disconnect();resize.disconnect();if(resident){removeEventListener('warp:finished',onTripRest);removeEventListener('d16:access-change',onTripRest);removeEventListener('d16:atlas-route-settled',onTripRest)}reduce.removeEventListener('change',preference);document.removeEventListener('visibilitychange',documentState);window.removeEventListener('pointerup',released);window.removeEventListener('pointercancel',released);};
 }
 const scan=()=>{
  for(const [fig,off] of known)if(!fig.isConnected){off();known.delete(fig);}
  document.querySelectorAll('.celestial').forEach(f=>{if(!known.has(f))known.set(f,sky(f));});
 };
 scan();const binding=document.querySelector('#binding');if(binding)new MutationObserver(scan).observe(binding,{childList:true});
})();
