(()=>{'use strict';
 // Share one queue when the engine has no native IdleDeadline. The timer
 // estimates spare time for that observed rAF; it is not a native idle slot.
 const native=typeof window.requestIdleCallback==='function'?window.requestIdleCallback.bind(window):null;
 const nativeCancel=typeof window.cancelIdleCallback==='function'?window.cancelIdleCallback.bind(window):null;
 const queue=[],intervals=[];
 let framePending=false,previous=null,period=null;
 const schedule=()=>{
  if(framePending||!queue.some(job=>!job.cancelled))return;
  framePending=true;requestAnimationFrame(onFrame);
 };
 function onFrame(stamp){
  if(previous!==null){
   const gap=stamp-previous;
   if(gap>=3.8&&gap<=1000){
    intervals.push(gap);if(intervals.length>9)intervals.shift();
    const ordered=[...intervals].sort((a,b)=>a-b);
    // Treat missed frames conservatively rather than as extra idle time.
    period=Math.max(4,Math.min(16.67,ordered[Math.floor((ordered.length-1)*.25)]));
   }
  }
  previous=stamp;
  if(period===null){framePending=false;schedule();return}
  const cadence=period,reserve=Math.min(4,Math.max(1.35,cadence*.23)),end=stamp+cadence-reserve;
  setTimeout(()=>{
   framePending=false;
   while(queue[0]?.cancelled)queue.shift();
   const job=queue.shift();
   if(!job){previous=null;return}
   const timeRemaining=()=>Math.max(0,end-performance.now()),started=performance.now();
   const didTimeout=Number.isFinite(job.timeout)&&started-job.enqueued>=job.timeout&&timeRemaining()<1;
   if(timeRemaining()<1&&!didTimeout){queue.unshift(job);schedule();return}
   try{job.callback({source:'raf-timer',didTimeout,timeRemaining,cadence,stamp,reserve})}
   finally{
    if(!queue.some(item=>!item.cancelled))previous=null;
    schedule();
   }
  },0);
 }
 window.scheduleOrreryIdle356=(callback,{timeout,priority,forceRaf=false}={})=>{
  if(native&&!forceRaf){
   const call=deadline=>callback({source:'native',didTimeout:deadline.didTimeout,timeRemaining:()=>deadline.timeRemaining()});
   const id=Number.isFinite(timeout)?native(call,{timeout}):native(call);
   return ()=>nativeCancel?.(id);
  }
  const job={callback,timeout,enqueued:performance.now(),cancelled:false};
  if(priority==='visible')queue.unshift(job);else queue.push(job);
  schedule();return ()=>{job.cancelled=true};
 };
 window.orreryIdleSource356=()=>native?'native':'raf-timer';
})();
