import { finish } from './steps.js';
// Linear data textures, rebuilt from the current district. No network or image codecs.
function texture(THREE, data, w, h, format, repeat = false) {
  const t = new THREE.DataTexture(data, w, h, format, THREE.UnsignedByteType);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.unpackAlignment = 1;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

// One repeating aggregate for all porous surfaces. R: low-frequency albedo,
// G: rough mineral grain, BA: signed surface slopes. Wrap every octave AND
// the finite differences so magnification and mip filtering agree at edges.
export function mineralTexture(THREE) {
  const n = 1024, mask = n - 1, grain = new Uint8Array(n * n);
  let state = 911;
  for (let i = 0; i < grain.length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    grain[i] = state >>> 24;
  }
  function octave(x, y, step) {
    const u = x % step / step, v = y % step / step;
    const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    const x0 = x - x % step, x1 = (x0 + step) & mask;
    const y0 = y - y % step, y1 = (y0 + step) & mask;
    return (grain[y0 * n + x0] * (1 - a) + grain[y0 * n + x1] * a) * (1 - b)
      + (grain[y1 * n + x0] * (1 - a) + grain[y1 * n + x1] * a) * b;
  }
  const data = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = x + y * n;
    data[4 * i] = 0.5 * octave(x, y, 128) + 0.25 * octave(x, y, 64)
      + 0.15 * octave(x, y, 32) + 0.1 * octave(x, y, 16);
    data[4 * i + 1] = 0.65 * grain[i] + 0.35 * octave(x, y, 2);
    data[4 * i + 2] = 127.5 + 0.5 * (grain[y * n + ((x + 1) & mask)] - grain[y * n + ((x - 1) & mask)]);
    data[4 * i + 3] = 127.5 + 0.5 * (grain[x + ((y + 1) & mask) * n] - grain[x + ((y - 1) & mask) * n]);
  }
  return texture(THREE, new Uint8Array(data.buffer), n, n, THREE.RGBAFormat, true);
}

export function microTexture(THREE) {
  const n = 512, mask = n - 1, count = n * n, height = new Float32Array(count), pore = new Float32Array(count), data = new Uint8Array(count * 4);
  let state = 4127;
  const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  for (let step = 64; step >= 4; step /= 2) {
    const cells = n / step, cm = cells - 1, grid = new Float32Array(cells * cells).map(random), weight = Math.pow(step / 64, .82), ease = new Float32Array(step);
    for (let i = 0; i < step; i++) { const t = i / step; ease[i] = t * t * t * (t * (t * 6 - 15) + 10); }
    for (let y = 0; y < n; y++) {
      const a = (y / step | 0) * cells, b = ((y / step | 0) + 1 & cm) * cells, v = ease[y % step];
      for (let x = 0; x < n; x++) {
        const c = x / step | 0, d = c + 1 & cm, u = ease[x % step], top = grid[a + c] + (grid[a + d] - grid[a + c]) * u, low = grid[b + c] + (grid[b + d] - grid[b + c]) * u;
        height[y * n + x] += weight * (top + (low - top) * v - .5);
      }
    }
  }
  for (let i = 0; i < 1100; i++) {
    const r = 1.1 + 3.1 * Math.pow(random(), 4), x0 = random() * n, y0 = random() * n, squash = .7 + .6 * random(), deep = .5 + .5 * random(), e = Math.ceil(r * 1.6);
    for (let y = -e; y <= e; y++) for (let x = -e; x <= e; x++) {
      const d = Math.hypot(x * squash, y) / r, j = (Math.floor(y0 + y) & mask) * n + (Math.floor(x0 + x) & mask);
      if (d < 1.25) pore[j] = Math.max(pore[j], deep * Math.min(1, (1.25 - d) * 1.8));
    }
  }
  let mean = 0, spread = 0;
  for (let i = 0; i < count; i++) { mean += pore[i]; spread += height[i] * height[i]; }
  spread = Math.sqrt(spread / count);
  const level = new Float32Array(count);
  for (let i = 0; i < count; i++) level[i] = height[i] / spread - .3 * pore[i];
  const byte = v => Math.max(0, Math.min(255, Math.round(127.5 + 127.5 * v)));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, j = i * 4;
    data[j] = byte(1.5 * (level[y * n + (x + 1 & mask)] - level[y * n + (x - 1 & mask)]));
    data[j + 1] = byte(1.5 * (level[(y + 1 & mask) * n + x] - level[(y - 1 & mask) * n + x]));
    data[j + 2] = byte(height[i] / spread * .36);
    data[j + 3] = Math.round(255 * pore[i]);
  }
  const t = texture(THREE, data, n, n, THREE.RGBAFormat, true);
  t.userData.pore = mean / count;
  return t;
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d', { willReadFrequently: true });
}

function footprint(ctx, b) {
  const ring = b.ring;
  ctx.beginPath();
  ctx.moveTo(ring[0][0], ring[0][1]);
  for (let i = 1; i < ring.length; i++) ctx.lineTo(ring[i][0], ring[i][1]);
  ctx.closePath();
}

// Ground lightmap and trilinear probe grid. Rasterize the footprints once,
// then solve diffuse transfer in horizontal slices. The height field gives
// both the projected area of each sender and occlusion toward the baked sun.
function* irradiance(T, bounds, buildings, size, sun) {
  const n = size >= 2048 ? 1024 : 512, dim = n / 4, layers = 8;
  const dx = (bounds.x1 - bounds.x0) / n, dz = (bounds.z1 - bounds.z0) / n;
  const ctx = canvas(n, n);
  ctx.setTransform(1/dx,0,0,1/dz,-bounds.x0/dx,-bounds.z0/dz);
  const colors = {brick:[100,38],brownstone:[89,51],limestone:[150,142],glass:[36,46],stone:[123,114],concrete:[118,108],metal:[130,120],clapboard:[150,138],plaster:[146,128]};
  let m=0;
  for(const b of buildings){
    if(++m%150===0){ctx.getImageData(0,0,1,1);yield;}   // draws what is queued (a software canvas), a piece at a time
    if(b.minH>3 || !b.ring.length)continue;
    footprint(ctx,b);
    const [r,g]=colors[b.style]||colors.stone;
    ctx.fillStyle='rgb('+r+','+g+','+Math.min(255,Math.round((b.h||12)*4))+')';
    ctx.fill();
  }
  const raster=ctx.getImageData(0,0,n,n).data;
  ctx.canvas.width=ctx.canvas.height=1;
  const volume=new Uint8Array(dim*dim*layers*4);
  // Linear outgoing light is stored at 1/1.5 scale, leaving headroom for
  // sunlit stone. Alpha retains physical height for reflected skylines.
  function* solve(width,levels){
    const stride=n/width, count=width*width, size=count*4;
    const source=new Uint8Array(size), result=new Uint8ClampedArray(size);
    const tmp=new Uint8ClampedArray(size),sky=new Float32Array(count);
    const sx=Math.max(1,Math.round(7/(dx*stride))),sz=Math.max(1,Math.round(7/(dz*stride)));
    const rays=[],radii=[];
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(a||b){
      rays.push(a*sx+b*sz*width);
      radii.push((a*dx*sx*stride)**2+(b*dz*sz*stride)**2);
    }
    for(let i=0;i<count;i++){
      const j=i*4, k=((Math.floor(i/width)*stride+(stride>>1))*n+(i%width)*stride+(stride>>1))*4;
      const occupied=raster[k+3]>127;
      source[j]=occupied?raster[k]:54;
      source[j+1]=occupied?raster[k+1]:46;
      source[j+2]=occupied?raster[k+1]*.76:39;
      result[j+3]=source[j+3]=occupied?raster[k+2]:0;
    }
    const offsets=[5,11,22,40].map(d=>[Math.round(sun.x*d/(dx*stride))+width*Math.round(sun.z*d/(dz*stride)),d*sun.y*4]);
    const weights=new Uint8Array(8*count);
    for(let level=0;level<levels;level++){
      const y=level*4;
      for(let i=0;i<count;i++){
        if((i&4095)===4095)yield;
        const x=i%width,j=i*4;
        let blocked=0;
        if(x>=sx&&x<width-sx&&i>=width*sz&&i<count-width*sz){
          for(let k=0;k<8;k++){
            const h=Math.max(0,source[(i+rays[k])*4+3]*.25-y);
            const f=h*h/(h*h+radii[k]);
            weights[i*8+k]=Math.round(255*(.12+.84*f));
            blocked+=f*.125;
          }
        }
        let direct=1;
        const elevation=Math.max(y*4,source[j+3]);
        for(let k=0;k<offsets.length;k++){
          const ray=offsets[k];
          if(source[j+ray[0]*4+3]>elevation+ray[1]){direct=0;break;}
        }
        const ambient=sky[i]=170*(1-.65*blocked);
        result[j]=ambient+74*direct;
        result[j+1]=ambient+51*direct;
        result[j+2]=ambient+38*direct;
      }
      for(let pass=0;pass<2;pass++){
        const from=pass?tmp:result,to=pass?result:tmp;
        for(let i=0;i<count;i++){
          if((i&4095)===4095)yield;
          let r=sky[i],g=r,b=r;
          // Open sky stays neutral. In a canyon the cool sky competes with
          // the reflected warm masonry instead of inheriting its colour.
          const canyon=1-r/170;
          r*=1-.14*canyon; b*=1+.19*canyon;
          for(let k=0;k<8;k++){
            const w=weights[i*8+k]/(8*255*255);
            if(!w)continue;
            const j=(i+rays[k])*4;
            r+=w*source[j]*from[j];g+=w*source[j+1]*from[j+1];b+=w*source[j+2]*from[j+2];
          }
          const j=i*4;
          // Keep the direct contribution on the emitting patches between passes.
          if(!pass){r+=result[j]-sky[i];g+=result[j+1]-sky[i];b+=result[j+2]-sky[i];}
          to[j]=r;to[j+1]=g;to[j+2]=b;
        }
      }
      if(levels>1)volume.set(result,level*size);
    }
    return new Uint8Array(result.buffer);
  }
  const bounce=texture(T,yield* solve(n,1),n,n,T.RGBAFormat);
  yield* solve(dim,layers);
  const probes=new T.Data3DTexture(volume,dim,dim,layers);
  probes.format=T.RGBAFormat;
  probes.minFilter=probes.magFilter=T.LinearFilter;
  probes.unpackAlignment=1;
  probes.needsUpdate=true;
  return {bounce,probes};
}

// R contact/canopy occlusion and G lamp light. Use soft stamps and outlines
// instead of depending on canvas filter support or allocating full-size blurs.
export function bakeDistrict(THREE, options) { return finish(bakeSteps(THREE, options)); }
// The same, a piece at a time (js/steps.js).
export function* bakeSteps(THREE, { bounds, buildings = [], trees = [], lamps = [], size = 1024, sun = {x:-.86,y:.42,z:.29} }) {
  const w = bounds.x1 - bounds.x0, h = bounds.z1 - bounds.z0;
  const scale = Math.min(2048, Math.max(1, size)) / Math.max(w, h);
  const dim = m => 2 ** Math.floor(Math.log2(Math.max(1, m * scale)));
  const cw = dim(w), ch = dim(h);
  const {bounce,probes} = yield* irradiance(THREE, bounds, buildings, size, sun);
  yield;
  const a = canvas(cw, ch);
  a.fillStyle = '#f00';
  a.fillRect(0, 0, cw, ch);
  a.setTransform(cw / w, 0, 0, ch / h, -bounds.x0 * cw / w, -bounds.z0 * ch / h);
  a.lineJoin = 'round';
  a.fillStyle = '#000';
  // This canvas draws in software: reading a pixel draws what is queued, so the work is spread over the yields below.
  const drawn = () => a.getImageData(0, 0, 1, 1);
  let n = 0;
  for (const b of buildings) {
    if (++n % 150 === 0) { drawn(); yield; }
    if (b.minH > 3 || !b.ring.length) continue;
    footprint(a, b);
    a.lineWidth = 4;
    a.strokeStyle = 'rgba(0,0,0,0.13)';
    a.stroke();
    a.lineWidth = 1.4;
    a.strokeStyle = 'rgba(0,0,0,0.38)';
    a.stroke();
    a.fill();
  }
  const stamp = canvas(64, 64);
  function gradient(colour, strength) {
    const gr = stamp.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + colour + ',' + strength + ')');
    gr.addColorStop(0.4, 'rgba(' + colour + ',' + strength * 0.4 + ')');
    gr.addColorStop(1, 'rgba(' + colour + ',0)');
    stamp.clearRect(0, 0, 64, 64);
    stamp.fillStyle = gr;
    stamp.fillRect(0, 0, 64, 64);
  }
  gradient('0,0,0', 0.56);
  for (const t of trees) {
    if (++n % 400 === 0) { drawn(); yield; }
    const r = 5 * (t.s || 1);
    a.drawImage(stamp.canvas, t.x - r, t.z - r, 2 * r, 2 * r);
  }
  a.globalCompositeOperation = 'lighter';
  gradient('0,255,0', 0.92);
  for (const p of lamps) {
    if (++n % 400 === 0) { drawn(); yield; }
    a.drawImage(stamp.canvas, p.x - 7, p.z - 7, 14, 14);
  }
  drawn(); yield;
  const rg = new Uint8Array(cw * ch * 2);
  for (let y = 0, j = 0; y < ch; y += 128) {
    const strip = a.getImageData(0, y, cw, Math.min(128, ch - y)).data;
    yield;
    for (let i = 0; i < strip.length; i += 4) {
      rg[j++] = strip[i];
      rg[j++] = strip[i + 1];
    }
  }
  a.canvas.width = a.canvas.height = stamp.canvas.width = stamp.canvas.height = 1;
  return { contact: texture(THREE, rg, cw, ch, THREE.RGFormat), bounce, probes };
}
