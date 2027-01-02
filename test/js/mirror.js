import * as T from 'three';
import { onTod } from './night.js';
import { DEPTH } from './light.js';

const LAYER=29, SIDE=1.1;

export function createMirror({renderer,light,camera,mobile,far,pieces,nearWater}) {
  const u=light.reflection,eye=new T.PerspectiveCamera(),beyond=new T.PerspectiveCamera();
  eye.layers.set(LAYER);
  const stage=new T.Scene(),sky=light.sky.clone();
  sky.material=light.sky.material.clone();
  sky.material.uniforms={...light.sky.material.uniforms,starAmt:{value:0}};
  sky.material.fragmentShader=sky.material.fragmentShader.replace('gl_FragColor=vec4(c,1.);','gl_FragColor=vec4(c,0.);');
  sky.material.blending=T.NoBlending;
  stage.add(sky);
  const budget=mobile?65536:786432,plane=new T.Vector4(),corner=new T.Vector4(),dir=new T.Vector3(),last=new T.Vector3(),from=new T.Vector3(Infinity,0,0),look=new T.Vector3(),inverse=new T.Matrix4(),turned=new T.Matrix4();
  const clean=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending,uniforms:{from:{value:null},cap:{value:4}},
    vertexShader:'varying vec2 q; void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 q; uniform sampler2D from; uniform float cap;
    void main(){
      vec4 c=texture2D(from,q);
      float top=max(c.r,max(c.g,c.b)),low=min(c.r,min(c.g,c.b));
      bool good=top<1e4&&low>-1e4&&c.a>=0.&&c.a<=1e4;
      gl_FragColor=good?vec4(max(c.rgb,0.)*min(1.,cap/max(.001,top)),min(1.,c.a)):vec4(0.);
    }`});
  const page=new T.Mesh(new T.PlaneGeometry(2,2),clean),screen=new T.Scene(),flat=new T.Camera();
  page.frustumCulled=false;
  screen.add(page);
  let target=null,calm=null,level=-.6,since=0,share=0,gone=false,clock=performance.now(),dirty=true;
  onTod('mirror:one',()=>{dirty=true;});
  function fit(aspect) {
    const h=Math.floor(Math.sqrt(budget/aspect)),w=Math.floor(budget/h);
    if(target&&target.width===w&&target.height===h) return false;
    target?.dispose();
    const depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
    target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture,samples:mobile?0:4});
    target.texture.name='Pool mirror';
    calm?.dispose();
    calm=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
    calm.texture.name='Pool mirror, calm';
    u.mirrorSize.value.set(w,h);
    return true;
  }
  function aim(y) {
    const P=camera.projectionMatrix.elements;
    camera.getWorldDirection(dir);
    eye.position.set(camera.position.x,2*y-camera.position.y,camera.position.z);
    dir.y*=-1;
    eye.near=camera.near;eye.far=camera.far;
    eye.lookAt(look.copy(eye.position).add(dir));
    eye.updateMatrixWorld();
    const flat=Math.hypot(dir.x,dir.z),horizon=flat>.02?-dir.y/flat*P[5]:-9;
    const low=Math.max(-SIDE,Math.min(.9,horizon-.06)),mid=(low+SIDE)/2,half=(SIDE-low)/2;
    eye.projectionMatrix.copy(camera.projectionMatrix);
    const e=eye.projectionMatrix.elements;
    for(let i=0;i<4;i++) {e[i*4]/=SIDE;e[i*4+1]=(e[i*4+1]-mid*e[i*4+3])/half;}
    beyond.projectionMatrix.copy(eye.projectionMatrix);
    beyond.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    beyond.position.copy(eye.position);beyond.quaternion.copy(eye.quaternion);
    beyond.updateMatrixWorld();
    inverse.copy(eye.projectionMatrix).invert();
    plane.set(0,1,0,.03-y).applyMatrix4(turned.copy(eye.matrixWorld).transpose());
    corner.set(Math.sign(plane.x)||1,Math.sign(plane.y)||1,2*DEPTH-1,1).applyMatrix4(inverse);
    const k=-2*DEPTH*corner.z/plane.dot(corner);
    e[2]=k*plane.x;e[6]=k*plane.y;e[10]=k*plane.z+1;e[14]=k*plane.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    u.mirrorVP.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    u.mirrorBack.value.copy(u.mirrorVP.value).invert();
    return half;
  }
  function paint(y,lively) {
    fit(camera.aspect);
    const half=aim(y),lit=[],shown=[];
    let root=pieces.root;
    while(root.parent) root=root.parent;
    root.traverseVisible(o=>{if(o.isLight) lit.push(o);});
    const list=pieces.list(y,lively);
    for(const o of list) if(!o.visible) {o.visible=true;shown.push(o);}
    for(const o of list) o.layers.enable(LAYER);
    for(const o of lit) o.layers.enable(LAYER);
    const pixels=far.uniforms.pixels.value,hid=[];
    for(const o of far.mirror.children) if(o.isGroup&&o.visible) {o.visible=false;hid.push(o);}
    const home=far.mirror.parent;
    if(home!==stage) stage.add(far.mirror);
    far.uniforms.pixels.value=target.height*camera.projectionMatrix.elements[5]/half/2;
    const was=renderer.getRenderTarget(),shadows=renderer.shadowMap.needsUpdate,auto=renderer.autoClear;
    renderer.shadowMap.needsUpdate=false;
    renderer.setClearColor(0,0);
    renderer.setRenderTarget(target);
    renderer.autoClear=false;
    renderer.clear();
    renderer.render(stage,beyond);
    renderer.clearDepth();
    renderer.render(root,eye);
    clean.uniforms.from.value=target.texture;
    clean.uniforms.cap.value=4+(.8-4)*far.uniforms.uNight.value;
    renderer.setRenderTarget(calm);
    renderer.render(screen,flat);
    renderer.autoClear=auto;
    renderer.setRenderTarget(was);
    renderer.setClearColor(0,1);
    renderer.shadowMap.needsUpdate=shadows;
    far.uniforms.pixels.value=pixels;
    for(const o of hid) o.visible=true;
    for(const o of list) o.layers.disable(LAYER);
    for(const o of lit) o.layers.disable(LAYER);
    for(const o of shown) o.visible=false;
    u.mirrorMap.value=calm.texture;
    u.mirrorDepth.value=target.depthTexture;
    u.mirrorLevel.value=y;
    u.mirrorSky.value=1;
  }
  function refresh(near,lively) {
    const now=performance.now(),dt=Math.min(.1,(now-clock)/1000);
    clock=now;
    const want=nearWater(level);
    if(want===null||!near) {
      share=want===null||!u.hasMirror.value?0:Math.max(0,share-dt*2.5);
      u.mirrorShare.value=share;
      if(share===0) {u.hasMirror.value=false;from.x=Infinity;}
      gone=want!==null;
      return;
    }
    if(want!==level&&share>0&&u.hasMirror.value) share=Math.max(0,share-dt*5);
    else {
      if(want!==level) {level=want;dirty=true;}
      share=u.hasMirror.value?Math.min(1,share+dt*(gone?2.5:5)):gone?.01:1;
    }
    u.mirrorShare.value=share;
    u.hasMirror.value=true;
    since++;
    camera.getWorldDirection(look);
    const slow=1+3*(light.rest||0),swung=last.dot(look),moved=from.distanceToSquared(camera.position);
    const first=!target||u.mirrorMap.value!==calm.texture||from.x===Infinity||Math.abs(target.width/target.height/camera.aspect-1)>.02;
    const shift=mobile?moved>.49||swung<.9992:moved>.0025||swung<.99998;
    const due=since>=(lively?mobile?6:3:mobile?45:20)*slow||shift&&since>=(mobile?3*slow:1)||swung<.997||dirty&&since>=(mobile?12:3);
    if(!first&&!due) return;
    since=0;dirty=false;
    last.copy(look);from.copy(camera.position);
    paint(level,lively);
  }
  function compile() {
    fit(camera.aspect||1);
    const drawn=[sky,page,...far.mirror.children.filter(o=>!o.isGroup)];
    const was=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    try {return renderer.compile({traverse:f=>drawn.forEach(f),traverseVisible() {}},beyond,stage);} finally {renderer.setRenderTarget(was);}
  }
  function dispose() {
    if(calm&&u.mirrorMap.value===calm.texture) {u.mirrorMap.value=u.mirrorDepth.value=null;u.hasMirror.value=false;}
    target?.dispose();calm?.dispose();sky.material.dispose();clean.dispose();page.geometry.dispose();stage.clear();
  }
  return {refresh,compile,dispose,get target() {return target;},get level() {return level;}};
}
