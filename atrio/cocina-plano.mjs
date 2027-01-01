// Local metres. The freestanding consoles are angled toward the entrance.
// Overlapping narrow boxes follow their outline without closing the aisles.
export const kitchenDog={x:-1.04,z:-5.27};
export const kitchenTV={x:3.97,z:-3.62,yaw:-.7};
export const kitchenCoffee={x:-5.3,z:-3.32,yaw:.71};
export function onSideboard(b,u,v){
  return [b.x+u*Math.cos(b.yaw)+v*Math.sin(b.yaw),b.z+v*Math.cos(b.yaw)-u*Math.sin(b.yaw)];
}
const board=(b,n)=>Array.from({length:n},(_,j)=>[...onSideboard(b,(j-(n-1)/2)*.7,0),1.08,1.08]);
function point(id,[x,z],y,r=2.85){return {id,x,y,z,r}}
export const cocinaPlan={
  points:[
    point('hogar',[kitchenDog.x,kitchenDog.z],.9,3.62),
    point('antesala-de-mi-muerte',onSideboard(kitchenTV,-.45,.29),1.53,3.85),
    point('mirarte',onSideboard(kitchenTV,1.15,.13),1.27),
    point('javier',onSideboard(kitchenCoffee,.21,.19),1.18),
    point('familia',[-3.21,-8.12],1.14,3.25),
    point('mama',[7.1,-8.23],1.47,3.25),
    point('sabios',[-5.86,-11.87],1.26),
    point('2074',[4.56,-11.72],1.03)
  ],
  blocks:[
    ...board(kitchenTV,5),...board(kitchenCoffee,4),
    [kitchenDog.x,kitchenDog.z,.91,1.08],
    [-3.21,-8.53,2.14,4.14],
    ...[-4.56,-1.86].flatMap(x=>[-9.68,-8.53,-7.38].map(z=>[x,z,.61,.62])),
    [7.26,-8.27,1.52,6.39],
    [-5.62,-11.94,3.38,.92],[5.01,-11.94,2.82,.92],
    ...[-1,1].flatMap(s=>[[5.68*s,-12.49,4.64,.43],[3.37*s,-12.49,.87,.87],
      [2.34*s,-12.09,.48,.48],[7.02*s,-15.4,1.84,4.7],[5.06*s,-.43,4.86,.86]]),
    [.57,-15.67,2.37,2.37],[0,-17.81,12,.4]
  ],
  seats:[]
};
