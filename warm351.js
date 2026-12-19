(()=>{'use strict';
 // Speculative room is opaque in the DOM and masked by the separately
 // composited dial. Layout, decode and a display opportunity are distinct.
 const probe=(event,key,extra={})=>window.__d16QA?.push({event,key,ms:performance.now(),...extra});
 window.stageRoomViewport22=async(leaf,key,plan=null)=>{
  if(!leaf?.isConnected)return null;
  if(plan)return readSliced(leaf,key,plan);
  const viewport=leaf.getBoundingClientRect(),main=leaf.querySelector('main');
  if(!viewport.width||!viewport.height||!main)return null;
  const fold=viewport.top+viewport.height,staged=[];
  // Keep below-fold natural heights so journal/atlas anchors don't jump.
  for(const el of main.querySelectorAll(':scope > section, :scope > article')){
   if(el.hidden)continue;
   const box=el.getBoundingClientRect();
   if(!box.height||box.top<fold+110)continue;
   const cs=getComputedStyle(el),extra=['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'].reduce((n,k)=>n+(parseFloat(cs[k])||0),0);
   staged.push([el,Math.max(1,box.height-extra)]);
  }
  const screen=[],later=[];
  for(const im of leaf.querySelectorAll('img[src]')){
   const mask=im.closest('[hidden]');
   if(mask&&mask!==leaf&&leaf.contains(mask))continue;
   const box=im.getBoundingClientRect();
   if(box.top<fold+100&&box.bottom>=viewport.top&&box.width>0)screen.push(im);
   else later.push(im.getAttribute('src'));
  }
  for(const [node,h] of staged){node.style.setProperty('--room-viewport-height',h.toFixed(2)+'px');node.classList.add('defer-room-viewport22')}
  leaf.dataset.roomViewport='layout';
  probe('viewport-layout',key,{width:viewport.width,height:viewport.height,deferredSections:staged.length,images:screen.map(im=>im.getAttribute('src')),later});
  await document.fonts?.ready;
  if(!leaf.isConnected)return null;
  const hits=await Promise.allSettled(screen.map(im=>{
   im.loading='eager';im.decoding='async';
   if(typeof im.decode!=='function')return Promise.reject(Error('image.decode unavailable'));
   return im.decode().then(()=>{if(!im.naturalWidth)throw Error('invalid dimensions');return {src:im.getAttribute('src'),width:im.naturalWidth,height:im.naturalHeight}});
  }));
  if(!leaf.isConnected)return null;
  const success=hits.flatMap(r=>r.status==='fulfilled'?[r.value]:[]);
  const errors=hits.flatMap((r,i)=>r.status==='rejected'?[screen[i].getAttribute('src')]:[]);
  leaf.dataset.roomViewport=errors.length?'decode-error':'decoded';
  probe('viewport-decode',key,{ok:success,errors});
  return {visibleImages:screen.length,decoded:success,errors,deferredSections:staged.length};
 };
 async function readSliced(leaf,key,{slice,valid,limitedDecode}){
  let viewport,sections,images;const bits=[],screen=[],success=[],errors=[];
  const run=(kind,work)=>slice(()=>valid()&&leaf.isConnected,work,kind,key);
  if(!await run('measure-shell',()=>{
   viewport=leaf.getBoundingClientRect();
   const main=leaf.querySelector('main');
   sections=[...(main?.querySelectorAll(':scope > section, :scope > article')||[])];
   images=[...leaf.querySelectorAll('img[src]')];return true;
  })||!viewport.width||!viewport.height)return null;
  const fold=viewport.bottom;let i=0,j=0;
  if(!await run('measure-sections',end=>{
   for(let n=0;i<sections.length&&n<5&&performance.now()<end;n++){
    const node=sections[i++];if(node.hidden)continue;
    const r=node.getBoundingClientRect();
    if(!r.height||r.top<fold+110)continue;
    const c=getComputedStyle(node),extra=['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'].reduce((sum,k)=>sum+(parseFloat(c[k])||0),0);
    bits.push([node,Math.max(1,r.height-extra)]);
   }
   return i>=sections.length;
  }))return null;
  if(!await run('measure-images',end=>{
   for(let n=0;j<images.length&&n<12&&performance.now()<end;n++){
    const im=images[j++],hidden=im.closest('[hidden]');if(hidden&&hidden!==leaf&&leaf.contains(hidden))continue;
    const r=im.getBoundingClientRect();if(r.width&&r.top<fold+100&&r.bottom>=viewport.top)screen.push(im);
   }
   return j>=images.length;
  }))return null;
  let q=0;
  if(!await run('contain-below-fold',end=>{
   for(let n=0;q<bits.length&&n<6&&performance.now()<end;n++){
    const [node,h]=bits[q++];node.style.setProperty('--room-viewport-height',h.toFixed(2)+'px');node.classList.add('defer-room-viewport22');
   }
   leaf.dataset.roomViewport='layout';return q>=bits.length;
  }))return null;
  const chosen=limitedDecode?screen.slice(0,1):screen;
  probe('viewport-layout',key,{width:viewport.width,height:viewport.height,deferredSections:bits.length,images:chosen.map(im=>im.getAttribute('src')),retainedDecodeBudget:limitedDecode?'first-screen-primary':'all-first-screen',deferredVisible:screen.length-chosen.length});
  for(const im of chosen){
   let promise;
   if(!await run('decode-dispatch',()=>{
    im.loading='eager';im.decoding='async';promise=im.decode?.();return true;
   }))return null;
   try{
    if(!promise)throw Error('image.decode unavailable');
    await promise;if(!im.naturalWidth)throw Error('invalid dimensions');
    success.push({src:im.getAttribute('src'),width:im.naturalWidth,height:im.naturalHeight});
   }catch(_){errors.push(im.getAttribute('src'))}
   if(!valid()||!leaf.isConnected)return null;
  }
  if(!await run('decode-state',()=>{leaf.dataset.roomViewport=errors.length?'decode-error':limitedDecode?'primary-decoded':'decoded';return true}))return null;
  probe('viewport-decode',key,{ok:success,errors,deferredVisible:screen.length-chosen.length});
  return {visibleImages:screen.length,decoded:success,errors,deferredSections:bits.length};
 }
})();
