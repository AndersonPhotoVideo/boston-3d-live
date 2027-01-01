import { SURF_U } from '../surfaces.js';

export function plainMaterial(T) {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
  material.onBeforeCompile = shader => {
    shader.uniforms.uNight = SURF_U.uNight;
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMass;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvMass=vec3(uv,normal.y);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMass;\nuniform float uNight;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 cell=vMass.xy/vec2(2.42,3.51);
      vec2 cellWidth=max(fwidth(cell),vec2(.001));
      vec2 margin=abs(fract(cell)-.5);
      vec2 windowMask=1.-smoothstep(vec2(.254,.30)-cellWidth*.55,vec2(.254,.30)+cellWidth*.55,margin);
      float variation=fract(sin(dot(floor(cell),vec2(19.62,21.91)))*652.3);
      float filterWeight=1.-smoothstep(.25,.82,max(cellWidth.x,cellWidth.y));
      float opening=mix(.32,windowMask.x*windowMask.y,filterWeight);
      vec3 base=diffuseColor.rgb;
      vec3 glass=vec3(.039,.065,.09)*(.72+variation*.57);
      vec3 facade=mix(base*.66,glass,opening);
      float roof=step(.5,vMass.z);
      float seam=smoothstep(.4,.5,margin.x)*filterWeight;
      diffuseColor.rgb=mix(facade,vec3(.099,.095,.09)+base*.134-seam*.032,roof);
      if(uNight>0.){
        float bs=fract(sin(dot(base,vec3(127.1,311.7,74.7)))*43758.5);
        float occ=mix(.3,.64,bs)+.16*(fract(sin(dot(vec2(floor(cell.y),bs*37.),vec2(12.99,78.23)))*43758.5)-.5);
        float on=mix(occ*.85,step(1.-occ,variation),filterWeight);
        float tall=smoothstep(22.,60.,vMass.y)*step(.4,fract(bs*9.7));
        vec3 lampC=mix(mix(vec3(1.,.58,.27),vec3(1.,.77,.5),fract(bs*5.3)),vec3(.86,.94,1.),tall);
        totalEmissiveRadiance+=lampC*uNight*(.45+.21*uNight*filterWeight)*opening*on*(1.-roof);
      }`);
  };
  return material;
}
