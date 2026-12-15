import * as THREE from "three";

// Register the authored object, not each board or screw in its mesh.
export function createHousePropRegistry(root, furniture) {
  const loose=[];
  const bounds=new THREE.Box3();
  const vec=new THREE.Vector3();
  function wrap(parent,name,nodes){
    bounds.makeEmpty();
    for(const node of nodes)bounds.expandByObject(node);
    if(bounds.isEmpty())throw new Error("No mesh for "+name);
    const minimum=bounds.min.clone(),maximum=bounds.max.clone();
    const holder=new THREE.Group();holder.name=name;parent.add(holder);
    holder.position.copy(parent.worldToLocal(bounds.getCenter(vec)));
    holder.updateWorldMatrix(true,false);
    for(const node of nodes)holder.attach(node);
    return {mesh:holder,min:minimum,max:maximum};
  }
  function floor(name,nodes,box=null,travel=[-.42,.42,-.42,.42],support=null){
    const {mesh,min,max}=wrap(nodes[0].parent??root,name,nodes);
    const footprint=box??[min.x,max.x,min.z,max.z];
    furniture.push({mesh,bounds:footprint,travel,heavy:true,support:support??max.y});
    return mesh;
  }
  function item(name,nodes,{parent=nodes[0].parent,hanging=false,floorCloth=false}={}){
    const {mesh,min,max}=wrap(parent,name,nodes);
    const baseFloor=((max.y-min.y)/2);
    loose.push({mesh,hanging,floorCloth,baseFloor,radius:Math.max(.06,Math.min(.46,Math.max(max.x-min.x,max.z-min.z)/2))});
    return mesh;
  }
  return {loose,floor,item};
}
