// Small deterministic 2-D A* grid. A route is recomputed only when the target,
// door or a short timer changes; the ghost never moves through blocked cells.
export class GridNavigator {
  constructor(isBlocked, { minX=-6.1, maxX=6.1, minZ=-6.1, maxZ=4.8, step=.35 } = {}) {
    this.isBlocked = isBlocked; this.minX=minX; this.minZ=minZ; this.step=step;
    this.width=Math.floor((maxX-minX)/step)+1; this.height=Math.floor((maxZ-minZ)/step)+1;
  }
  point(i) { return { x:this.minX+(i%this.width)*this.step, z:this.minZ+Math.floor(i/this.width)*this.step }; }
  clearSegment(a,b) {
    const distance=Math.hypot(b.x-a.x,b.z-a.z), count=Math.max(1,Math.ceil(distance/.08));
    for(let i=1;i<=count;i++) { const t=i/count; if(this.isBlocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)) return false; }
    return true;
  }
  nearest(point, allowed) {
    let best=-1, bestDistance=Infinity;
    for(let i=0;i<allowed.length;i++) if(allowed[i]) {
      const p=this.point(i), d=(p.x-point.x)**2+(p.z-point.z)**2;
      if(d<bestDistance){best=i;bestDistance=d;}
    }
    return best;
  }
  findPath(start, target) {
    if(!this.isBlocked(target.x,target.z) && this.clearSegment(start,target)) return [{x:target.x,z:target.z}];
    const total=this.width*this.height, allowed=new Uint8Array(total);
    for(let i=0;i<total;i++){const p=this.point(i);allowed[i]=this.isBlocked(p.x,p.z)?0:1;}
    const begin=this.nearest(start,allowed), end=this.nearest(target,allowed);
    if(begin<0 || end<0) return [];
    const cost=new Float64Array(total); cost.fill(Infinity); cost[begin]=0;
    const previous=new Int32Array(total); previous.fill(-1);
    const closed=new Uint8Array(total), queue=[{id:begin,score:0}];
    const goal=this.point(end);
    // The graph is small (under 1,300 cells); a sorted queue avoids a dependency.
    while(queue.length) {
      queue.sort((a,b)=>b.score-a.score);
      const current=queue.pop().id;
      if(closed[current]) continue;
      if(current===end) break;
      closed[current]=1;
      const x=current%this.width,z=Math.floor(current/this.width);
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
        const nx=x+dx,nz=z+dz;
        if(nx<0||nz<0||nx>=this.width||nz>=this.height) continue;
        const next=nz*this.width+nx;
        if(!allowed[next]||closed[next]) continue;
        if(dx&&dz&&(!allowed[z*this.width+nx]||!allowed[nz*this.width+x])) continue;
        if(!this.clearSegment(this.point(current),this.point(next))) continue;
        const nextCost=cost[current]+(dx&&dz?Math.SQRT2:1);
        if(nextCost>=cost[next]) continue;
        cost[next]=nextCost;previous[next]=current;
        const p=this.point(next), heuristic=Math.hypot(goal.x-p.x,goal.z-p.z)/this.step;
        queue.push({id:next,score:nextCost+heuristic});
      }
    }
    if(begin!==end && previous[end]===-1) return [];
    const cells=[]; for(let i=end;i!==-1;i=previous[i]) {cells.push(this.point(i));if(i===begin)break;} cells.reverse();
    // Pick the furthest visible waypoint; this reduces the grid-like motion.
    const path=[]; let current=start,index=0;
    while(index<cells.length) {
      let furthest=index;
      for(let j=index;j<cells.length;j++){if(this.clearSegment(current,cells[j])) furthest=j; else break;}
      if(!this.clearSegment(current,cells[furthest])) return [];
      path.push(cells[furthest]); current=cells[furthest]; index=furthest+1;
    }
    if(!this.isBlocked(target.x,target.z) && this.clearSegment(current,target)) path.push({x:target.x,z:target.z});
    return path;
  }
}
