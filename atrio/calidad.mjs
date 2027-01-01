// Compare only contiguous animation frames. Include neither the pauses between
// key presses nor the deliberately slower idle animation loop.
export function resolution(compact,modest){
  const target=compact?33.34:16.67;
  let scale=modest?.78:1,slow=0,fast=0,previous=0;
  return {get scale(){return scale},sample(now,active){
    const dt=now-previous;
    previous=active?now:0;
    if(!active||now===dt||dt<=0||dt>500)return false;
    slow=dt>target*1.27?slow+1:Math.max(0,slow-1);
    fast=dt<=target*1.07?fast+1:0;
    const before=scale;
    if(slow>=15||slow>=6&&dt>target*2){
      scale=Math.max(.58,scale*.83);slow=fast=0;
    }else if(fast>=180){
      scale=Math.min(modest?.88:1,scale+.065);slow=fast=0;
    }
    return before!==scale;
  }};
}
