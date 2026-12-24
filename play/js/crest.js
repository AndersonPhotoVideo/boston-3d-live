const LAYERS = [['river', .75, .5], ['parks', 0, .5], ['ponds', .45, .5], ['paths', 0, .5], ['street opening', 0, .35]];

export const HILLSIDE = new Set(['beacon', 'common', 'civic', 'backbay', 'zakim', 'chinatown', 'northend']);

export function crest(T, group) {
  const ground = group.getObjectByName('ground'), far = group.getObjectByName('ground far');
  ground.material.depthFunc = T.LessEqualDepth;
  if (far) {
    far.material = Object.assign(ground.material.clone(), { onBeforeCompile: ground.material.onBeforeCompile, customProgramCacheKey: ground.material.customProgramCacheKey });
    Object.assign(far.material, { depthFunc: T.AlwaysDepth, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 8 });
  }
  for (const [name, lift, slack] of LAYERS) {
    const mesh = group.getObjectByName(name);
    if (!mesh) continue;
    const mask = new T.Mesh(mesh.geometry, new T.ShaderMaterial({
      colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp,
      uniforms: { lift: { value: lift }, slack: { value: slack } },
      vertexShader: `uniform float lift, slack;
void main(){
  vec4 at = modelMatrix * vec4(position, 1.);
  float over = max(.1 + lift, cameraPosition.y - at.y);
  gl_Position = projectionMatrix * viewMatrix * at;
  gl_Position.z += projectionMatrix[3][2] * (over / ((over - lift) * (1. - slack)) - 1.);
}`,
      fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }',
    }));
    Object.defineProperty(mask, 'geometry', { get: () => mesh.geometry, set() {} });
    mask.name = name + ' in sight';
    mask.renderOrder = mesh.renderOrder - .05;
    Object.assign(mesh.material, { stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc, stencilZPass: T.ZeroStencilOp });
    mesh.parent.add(mask);
  }
}
