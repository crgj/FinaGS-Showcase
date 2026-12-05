// A gesture suspends the user's auto-rotation preference without changing it.
export function createRotationPause(now=()=>performance.now(),delay=3000) {
  let dragging=false,resumeAt=0;
  return {
    begin(){dragging=true;},
    end(){if(!dragging)return;dragging=false;resumeAt=now()+delay;},
    state(){return dragging?"dragging":now()<resumeAt?"waiting":"running";},
    allowsRotation(){return !dragging && now()>=resumeAt;}
  };
}
