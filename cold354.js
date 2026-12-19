(()=>{'use strict';
 // Keep every clone slice detached. Use native idle where supported, or
 // the shared rAF/timer scheduler's honestly labelled measured estimate.
 const mark=(event,extra)=>window.__d16QA?.push({event,ms:performance.now(),...extra});
 window.withColdIdle355=(valid,step)=>new Promise((resolve,reject)=>{
  const limit=1100,age=()=>window.orreryColdPaperAge356?.()??-1;
  let cancel=null,timer=0,serial=0,finished=false;
  function finish(ok,error){
   finished=true;serial++;cancel?.();clearTimeout(timer);removeEventListener('d16:cold-paper-hold356',cover);
   if(error)reject(error);else resolve(ok);
  }
  function next(source){if(source==='raf-timer')queue();else requestAnimationFrame(queue)}
  function cover(){
   const elapsed=age();if(finished||elapsed<0)return;
   clearTimeout(timer);
   timer=setTimeout(()=>{
    if(finished||!valid()||age()<limit)return;
    // Cancel a potentially starved native-idle registration, not a running
    // slice. A token invalidates registrations an engine can't cancel.
    cancel?.();queue();
   },Math.max(0,limit-elapsed)+3);
  }
  function queue(){
   if(finished)return;if(!valid()){finish(false);return}
   const token=++serial,forced=age()>=limit;
   cancel=window.scheduleOrreryIdle356(d=>{if(token===serial)run(d,forced)},{
    priority:'visible',forceRaf:forced,timeout:forced?0:undefined
   });
  }
  function run(deadline,forced){
   try{
    cancel=null;if(!valid()){finish(false);return}
    const free=deadline.timeRemaining(),rescue=forced&&age()>=limit;
    const micro=rescue&&(deadline.didTimeout||free<1.8);
    if(!rescue&&(deadline.didTimeout||free<1.8)){
     mark('cold-idle-yield',{remaining:free,didTimeout:deadline.didTimeout,idleSource:deadline.source});next(deadline.source);return
    }
    const start=performance.now();
    // Under a stationary, fully opaque cover only, bounded rescue can
    // progress even when the estimated spare time is repeatedly exhausted.
    const budget=micro ? .65 : Math.min(2.1,free-.75);
    if(step(start,start+budget,free,budget,{...deadline,stationaryRescue:rescue,micro})){finish(true);return}
    next(deadline.source);
   }catch(error){finish(false,error)}
  }
  addEventListener('d16:cold-paper-hold356',cover);cover();queue();
 });
 window.cloneOrreryRoom354=async(template,valid,prepareElement=()=>{})=>{
  if(!valid())return null;
  const original=template?.content?.firstElementChild;
  if(!original)return null;
  let leaf=null,stack=null,slices=0,total=0,worst=0;
  const ok=await window.withColdIdle355(valid,(t0,stop,free,budget,deadline)=>{
   if(!leaf){
    leaf=original.cloneNode(false);leaf.setAttribute('aria-hidden','true');stack=[{next:original.firstChild,to:leaf,inTemplate:false}];
    // Do only fetch/decode kickoff here; the browser owns its async work.
    const hero=original.querySelector('main img[src]');
    if(hero&&typeof Image!=='undefined'){
     const image=new Image();image.decoding='async';image.src=hero.getAttribute('src');image.decode?.().catch(()=>{});
    }
   }
   let made=0;
   while(stack.length&&made<80&&performance.now()<stop){
    const head=stack.at(-1);
    if(!head.next){stack.pop();continue}
    const source=head.next;head.next=source.nextSibling;
    const clone=source.cloneNode(false);
    if(!head.inTemplate&&clone.nodeType===1)prepareElement(clone);
    head.to.appendChild(clone);made++;
    const nested=source.content?.nodeType===11,from=nested?source.content:source;
    const to=nested?clone.content:clone;
    if(from.firstChild)stack.push({next:from.firstChild,to,inTemplate:head.inTemplate||nested});
   }
   const duration=performance.now()-t0;slices++;total+=made;worst=Math.max(worst,duration);
   mark('cold-clone-slice',{key:original.dataset.leaf,duration,nodes:made,remaining:free,budget,idleSource:deadline.source,realIdle:deadline.source==='native',cadence:deadline.cadence,stationaryRescue:deadline.stationaryRescue,micro:deadline.micro});
   return !stack.length;
  });
  if(!ok)return null;
  mark('cold-clone-detached-ready',{key:original.dataset.leaf,slices,nodes:total,maxSliceMs:worst});
  return leaf;
 };
})();
