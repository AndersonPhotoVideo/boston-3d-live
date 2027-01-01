const PAINT=0,GLASS=1,TRIM=2,HEAD=3,TAIL=4,UNDER=11,TYRE=15,RIM=16,UNIT=.0005;
const SHAPES={
  sedan:{roof:.585,back:1.02,s:[[0,.74,.24,.62,.70],[.5,.88,.19,.79,.87],[1.45,.918,.17,.895,1.0],[2.14,.92,.17,.915,1.37],[2.9,.92,.17,.935,1.45],[3.6,.918,.18,.965,1.36],[4.2,.895,.20,.985,1.11],[4.66,.85,.24,.96,1.07],[4.82,.78,.30,.80,.95]],glass:[2,5]},
  hatch:{roof:.575,s:[[0,.72,.24,.65,.74],[.45,.86,.19,.80,.91],[1.22,.893,.17,.92,1.05],[1.86,.895,.17,.945,1.39],[2.7,.895,.17,.975,1.485],[3.6,.885,.20,1.02,1.42],[4.06,.85,.24,1.0,1.12],[4.28,.77,.32,.85,.95]],glass:[2,5]},
  suv:{roof:.60,s:[[0,.78,.32,.80,.90],[.42,.90,.25,.94,1.06],[1.26,.93,.24,1.04,1.18],[1.90,.932,.235,1.06,1.58],[2.8,.932,.235,1.09,1.70],[3.92,.925,.27,1.14,1.64],[4.36,.90,.33,1.11,1.33],[4.64,.80,.42,.96,1.07]],glass:[2,5]},
  van:{roof:.84,s:[[0,.82,.33,.86,.96],[.45,.965,.27,1.03,1.18],[.94,.995,.25,1.13,1.37],[1.66,1.0,.25,1.17,2.17],[2.3,1.005,.25,1.19,2.32],[5.2,1.0,.28,1.20,2.32],[5.6,.94,.38,1.19,2.14]],glass:[2,3]},
  pickup:{roof:.66,s:[[0,.86,.40,.94,1.05],[.45,.975,.34,1.08,1.19],[1.46,.99,.34,1.15,1.28],[2.08,.99,.34,1.16,1.76],[2.95,.99,.34,1.17,1.91],[3.76,.99,.36,1.18,1.84],[4.02,.99,.38,1.20,1.35],[5.6,.98,.46,1.22,1.34],[5.72,.94,.50,1.20,1.30]],glass:[2,5]},
};
export function farShell(b) {
  const {roof,s,glass}=SHAPES[b.name],P=[],N=[],K=[],I=[],half=b.hl;
  const v=(p,n,k,open)=>{const l=Math.hypot(...n)||1;P.push(Math.round(p[0]/UNIT),Math.round(p[1]/UNIT),Math.round(p[2]/UNIT),0);N.push(...n.map(q=>Math.round(q/l*127)),0);K.push(k,open,0,255);return P.length/4-1;};
  const quad=(p,k,n,open=[255,255,255,255])=>{const e=p[1].map((q,i)=>q-p[0][i]),f=p[3].map((q,i)=>q-p[0][i]),g=n||[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],a=p.map((q,i)=>v(q,g,k,open[i])),d=p[2].map((q,i)=>q-p[0][i]),w=p[3].map((q,i)=>q-p[1][i]),back=(d[1]*w[2]-d[2]*w[1])*g[0]+(d[2]*w[0]-d[0]*w[2])*g[1]+(d[0]*w[1]-d[1]*w[0])*g[2]<0;if(back)a.reverse();I.push(a[0],a[1],a[2],a[0],a[2],a[3]);};
  const ring=s.map(([z,w,low,belt,top],i)=>{const g=Math.min(1,Math.max(0,(top-belt-.14)/.2)),r=w*.86*(1-g)+roof*g;return {z:z-half,w,low,belt,top,r,tall:g};});
  for(let i=0;i<ring.length-1;i++) {
    const a=ring[i],c=ring[i+1],cab=i>=glass[0]&&i<glass[1],rear=i===glass[1],front=i===glass[0];
    for(const e of [-1,1]) {
      const turn=p=>e<0?p:[p[1],p[0],p[3],p[2]];
      const m=q=>q.low+(q.belt-q.low)*.45;
      quad(turn([[e*(a.w-.09),a.low,a.z],[e*(c.w-.09),c.low,c.z],[e*c.w,m(c),c.z],[e*a.w,m(a),a.z]]),PAINT,[e,-.25,0],[70,70,190,190]);
      quad(turn([[e*a.w,m(a),a.z],[e*c.w,m(c),c.z],[e*(c.w-.02),c.belt,c.z],[e*(a.w-.02),a.belt,a.z]]),PAINT,[e,.22,0],[190,190,235,235]);
      const lid=1-.14*Math.max(a.tall,c.tall);
      if(cab) {
        const at=(q,t)=>[e*((q.w-.03)+(q.r-q.w+.03)*t),q.belt+(q.top-.05-q.belt)*t,q.z];
        quad(turn([at(a,0),at(c,0),at(c,lid),at(a,lid)]),GLASS,[e,.5,0]);
        quad(turn([at(a,lid),at(c,lid),[e*c.r,c.top-.03,c.z],[e*a.r,a.top-.03,a.z]]),PAINT,[e,.8,0]);
      } else quad(turn([[e*(a.w-.02),a.belt,a.z],[e*(c.w-.02),c.belt,c.z],[e*c.r,c.top-.03,c.z],[e*a.r,a.top-.03,a.z]]),PAINT,[e,.7,0]);
    }
    const pane=front||rear,lean=[0,c.z-a.z,a.top-c.top],k=pane&&!(b.name==='van'&&rear)?GLASS:PAINT,x=pane?.94:1;
    if(pane&&k===GLASS) for(const e of [-1,1]) quad([[e*a.r,a.top-.03,a.z],[e*c.r,c.top-.03,c.z],[e*c.r*.9,c.top,c.z],[e*a.r*.9,a.top,a.z]].map(q=>q),PAINT,lean);
    quad([[-a.r*x,a.top,a.z],[a.r*x,a.top,a.z],[c.r*x,c.top,c.z],[-c.r*x,c.top,c.z]],k,lean);
    quad([[-a.w+.1,a.low,a.z],[a.w-.1,a.low,a.z],[c.w-.1,c.low,c.z],[-c.w+.1,c.low,c.z]],UNDER,[0,-1,0],[40,40,40,40]);
  }
  for(const [q,e] of [[ring[0],-1],[ring.at(-1),1]]) {
    const w=q.w-.02,z=q.z,y0=q.low,y1=q.top,mid=y0+(y1-y0)*.36;
    quad([[-w,y0,z],[w,y0,z],[w,mid,z],[-w,mid,z]],TRIM,[0,0,e],[120,120,200,200]);
    quad([[-w,mid,z],[w,mid,z],[q.r,y1,z],[-q.r,y1,z]],PAINT,[0,.1,e]);
    for(const d of [-1,1]) {const x=d*(w-.20),y=e<0?b.lamp[0]:Math.min(b.lamp[1],y1-.1),h=e<0?.07:.10;quad([[x-.19,y-h,z+e*.012],[x+.19,y-h,z+e*.012],[x+.19,y+h,z+e*.012],[x-.19,y+h,z+e*.012]],e<0?HEAD:TAIL,[0,0,e]);}
  }
  for(let w=0;w<4;w++) {
    const e=w&1?1:-1,z=(w<2?b.nose:b.nose+b.base)-b.hl,x=e*(b.hw+.004),n=10;
    for(const [r,k,o] of [[b.R*1.14,TYRE,0],[b.R*.64,RIM,.006]]) {
      const at=(a)=>[x+e*o,b.R+Math.sin(a)*r-(k===TYRE?b.R*.14:0),z+Math.cos(a)*r],c=v([x+e*o,b.R,z],[e,0,0],k,180);
      const rim=Array.from({length:n},(_,i)=>v(at(i/n*Math.PI*2).map((q,j)=>j===1?Math.max(.005,q):q),[e,0,0],k,180));
      for(let i=0;i<n;i++)I.push(c,rim[e>0?(i+1)%n:i],rim[e>0?i:(i+1)%n]);
    }
  }
  return {position:new Int16Array(P),normal:new Int8Array(N),kind:new Uint8Array(K),index:new Uint16Array(I)};
}
