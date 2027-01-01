export function connectWater(world) {
  for(const [name,key] of [['river','river'],['ponds','water']]) {
    const mesh=world.group.getObjectByName(name);
    if(mesh) mesh.material.uniforms=world.materials[key].uniforms;
  }
}
