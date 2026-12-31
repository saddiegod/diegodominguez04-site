// Distances are in metres. Positive Z is the approach, the threshold is at 0.
export const exterior=23;
export const rotunda=-2.85;
const clamp=x=>Math.min(1,Math.max(0,x));
function fade(x){
  const u=clamp(x);
  return u*u*(3-2*u);
}
export function approach(z,aspect){
  const narrow=Math.min(.6,clamp(1-aspect));
  const distance=fade((z-4)/(exterior-4));
  const x=distance*(3.55-5*narrow);
  return {
    x,eye:1.66+1.23*clamp((7.15-z)/3.36),
    tilt:.175+.105*distance,
    angle:Math.atan2(x,z+9),
    fov:50+42*narrow+24*(1-distance),
    door:1-fade((z-1.65)/3.8)
  };
}
