// Local coordinates used by the renderer, player bounds and ghost navigation.
export const HOUSE_SCALE = 1.2;
export const YARD_GROUND_Y = -.25;
export const REAR_WALL_Z = -7;
export const WING_BACK = -11.25;
export const WING_HALF = 6.35;
export const REAR_PORTALS = [[-4.03,-2.43],[2.43,4.03]];
export const REAR_SOLID = [[-7,REAR_PORTALS[0][0]],[REAR_PORTALS[0][1],REAR_PORTALS[1][0]],[REAR_PORTALS[1][1],7]];
export const CROSS_PORTAL = [-9.76,-7.95];
export const WING_WALLS = [
  [-WING_HALF-.11,-WING_HALF+.11,WING_BACK,REAR_WALL_Z],
  [WING_HALF-.11,WING_HALF+.11,WING_BACK,REAR_WALL_Z],
  [-WING_HALF-.11,WING_HALF+.11,WING_BACK-.11,WING_BACK+.11],
  [-.09,.09,WING_BACK,CROSS_PORTAL[0]],
  [-.09,.09,CROSS_PORTAL[1],REAR_WALL_Z]
];
export const PLAY_REAR_LIMIT = (WING_BACK-.65)*HOUSE_SCALE;

export function inHouse(x,z) {
  x/=HOUSE_SCALE; z/=HOUSE_SCALE;
  return z<5.05 && (z>-6.7 ? Math.abs(x)<6.7 : z>WING_BACK && Math.abs(x)<WING_HALF);
}

export function inLaundry(x,z) {
  return x<0 && z<REAR_WALL_Z*HOUSE_SCALE && inHouse(x,z);
}

export const CLOSET_PLANS = [
  {name:"HidingCloset",x:1.31,z:2.90,yaw:-Math.PI/2,width:1.34,depth:.82,outward:true},
  {name:"LaundryCloset",x:-5.05,z:-9.15,width:1.9,depth:1.9},
  {name:"SewingCloset",x:5.05,z:-9.15,width:1.9,depth:1.9}
];
