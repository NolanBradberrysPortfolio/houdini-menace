// Buildings that come apart in stages: walls crack outward from the hit, the roof hangs for a beat and drops, rubble piles up and stays.
import {T,C,R,rr,pick,clamp,MAT,TX,terrain,LOW,cut,tex} from './gfx.js';
import {debris,dust,ash} from './props.js';
let X;const pools={},live=[],pile=new Map(),YA=new T.Vector3(0,1,0),HP=Math.hypot;
const _m=new T.Matrix4(),_q=new T.Quaternion(),_v=new T.Vector3(),_s=new T.Vector3(),_a=new T.Vector3(),_b=new T.Vector3(),_n=new T.Vector3(),_c=new T.Color();
const CAP={brick:1300,brick2:600,siding:700,roof:1500,plain:1000},G=22,SZ=LOW?2.5:1.75;
export function initRubble(x,scene){X=x;for(const k in CAP){const n=LOW?CAP[k]*.45|0:CAP[k],g=new T.BoxGeometry(1,1,1);g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(72).fill(1),3));const m=new T.InstancedMesh(g,MAT[k],n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;_m.makeScale(0,0,0);for(let i=0;i<n;i++){m.setMatrixAt(i,_m);m.setColorAt(i,_c.set('#fff'))}m.count=0;m.visible=false;scene.add(m);pools[k]={m,n,i:0,own:[]}}
  ashM=new T.MeshBasicMaterial({map:tex(256,256,g=>{for(let i=0;i<230;i++){const a=R()*6.283,d=Math.pow(R(),.7)*104,r=rr(6,30)*(1.1-d/125),q=g.createRadialGradient(128+Math.cos(a)*d,128+Math.sin(a)*d,0,128+Math.cos(a)*d,128+Math.sin(a)*d,r);q.addColorStop(0,`rgba(${rr(24,62)|0},${rr(22,56)|0},${rr(20,52)|0},.34)`);q.addColorStop(1,'rgba(30,28,26,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}},false),transparent:true,depthWrite:false,opacity:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});X.scene=scene}
let ashM;
function take(k,col){const p=pools[k]||pools.plain,i=p.i,o=p.own[i];p.i=(i+1)%p.n;if(o)o.dead=1;const c={p,i,q:new T.Quaternion()};p.own[i]=c;if(i>=p.m.count){p.m.count=i+1;p.m.visible=true}p.m.setColorAt(i,_c.set(col));p.m.instanceColor.needsUpdate=true;return c}
function put(c,k=1){_m.compose(_v.set(c.x,c.y,c.z),c.q,_s.set(c.sx*k,c.sy*k,c.sz*k));c.p.m.setMatrixAt(c.i,_m);c.p.m.instanceMatrix.needsUpdate=true}
/* one panel becomes a chunk that waits its turn, then falls */
function chunk(k,col,x,y,z,q,sx,sy,sz,rel,vx,vy,vz,w){sx=Math.max(sx,.06);sy=Math.max(sy,.06);sz=Math.max(sz,.06);const c=take(k,col);Object.assign(c,{x,y,z,sx,sy,sz,rel,vx,vy,vz,wx:rr(-w,w),wy:rr(-w,w),wz:rr(-w,w),st:0,h:Math.min(sx,sy,sz)*.5+.05,big:Math.max(sx,sy)});c.q.copy(q);put(c);live.push(c)}
/* splits a flat panel A-B-C-D into a grid of chunks. hit = {x,z,vx,vz} */
function shatter(k,col,A,B,Cc,D,th,hit,roof){const lu=Math.max(A.distanceTo(B),D.distanceTo(Cc)),lv=Math.max(A.distanceTo(D),B.distanceTo(Cc)),sz=roof?SZ*1.25:SZ,nu=clamp(Math.round(lu/sz),1,12),nv=clamp(Math.round(lv/(sz*.86)),1,6);
  const U=_a.subVectors(lu==A.distanceTo(B)?B:Cc,lu==A.distanceTo(B)?A:D).normalize().clone(),V=new T.Vector3().subVectors(D,A).add(new T.Vector3().subVectors(Cc,B));V.addScaledVector(U,-V.dot(U)).normalize();_n.crossVectors(U,V).normalize();const q=new T.Quaternion().setFromRotationMatrix(_m.makeBasis(U,V,_n)),nx=_n.x,nz=_n.z,p=new T.Vector3(),e=new T.Vector3();
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=(i+.5)/nu,v=(j+.5)/nv;p.copy(A).lerp(B,u);e.copy(D).lerp(Cc,u);const wu=(A.distanceTo(B)*(1-v)+D.distanceTo(Cc)*v)/nu;p.lerp(e,v);if(wu<.35)continue;const dx=p.x-hit.x,dz=p.z-hit.z,d=HP(dx,dz)||1,b=Math.exp(-d/6.5),jt=rr(.9,1.12);
    if(roof)chunk(k,shade(col),p.x,p.y,p.z,q,wu*1.04,lv/nv*1.05,th,.24*hit.f+d/24+rr(0,.14),hit.vx*(7*b+rr(0,1.6))-dx/d*rr(0,1.2),b*rr(1,5)-rr(0,1),hit.vz*(7*b+rr(0,1.6))-dz/d*rr(0,1.2),1.2+4*b);
    else chunk(k,shade(col),p.x,p.y,p.z,q,wu*1.03*jt,lv/nv*1.04,th*rr(.8,1.3),d/30+(p.y>3.2?.07:0)+rr(0,.05),hit.vx*(17*b+rr(0,2))+dx/d*6*b+nx*rr(-1.4,1.4),rr(1,7)*b-rr(0,1),hit.vz*(17*b+rr(0,2))+dz/d*6*b+nz*rr(-1.4,1.4),1.4+7*b)}}
const shade=c=>_c.set(c).multiplyScalar(rr(.78,1.08)).getHex();
const jobs=[],smolder=[];
export function demolish(h,hit){const col='#'+h.tint.getHexString(),rc='#'+h.roofC.getHexString();let glass=0;
  h.parts.forEach(p=>{for(const q of [...p.walls,...p.roof]){if(q.gone)continue;const P=q.b.p,s=q.s*3,v=i=>new T.Vector3(P[s+i*3],P[s+i*3+1],P[s+i*3+2]),A=v(0),B=v(1),Cc=v(2),D=q.n>3?v(5):v(2).clone(),k=q.b.mat,vc=_c.setRGB(q.b.c[s],q.b.c[s+1],q.b.c[s+2]).getHex();
      if(k=='trim'||k=='front'){if(glass++<16){const x=(A.x+Cc.x)/2,y=(A.y+Cc.y)/2,z=(A.z+Cc.z)/2,d=HP(x-hit.x,z-hit.z);jobs.push([d/34,()=>{for(let i=0;i<5;i++)debris(x+rr(-.6,.6),y+rr(-.5,.5),z+rr(-.6,.6),hit.vx*rr(1,7)+rr(-3,3),rr(1,5),hit.vz*rr(1,7)+rr(-3,3),[rr(.05,.2),rr(.05,.24),.02],pick(['#d8eef4','#f3efe4','#9fc4d2']),2.4);X.sfx('glass',{x,z},.6)}])}}
      else if(k=='plain'){if(Math.abs(A.y-D.y)>.05&&R()<.6)shatter('plain',vc,A,B,Cc,D,.12,hit,1)}
      else if(k=='roof')shatter('roof',vc,A,B,Cc,D,.2,hit,1);else shatter(k,vc,A,B,Cc,D,.3,hit,0)}
    const g=cut([...p.walls,...p.roof],0,0,0);g.traverse(o=>o.geometry&&o.geometry.dispose());
    // framing timbers, revealed as the walls go
    const r=p.r,w=r[2]-r[0],d=r[3]-r[1],n=Math.min(LOW?5:11,Math.round(w*d/14));for(let i=0;i<n;i++){const lx=rr(r[0],r[2])*.9,lz=rr(r[1],r[3])*.9,x=h.x+lx*h.ca-lz*h.sa,z=h.z+lx*h.sa+lz*h.ca,e=HP(x-hit.x,z-hit.z);chunk('plain',pick(['#b98a55','#a0733f','#8a6242']),x,rr(1,p.H),z,_q.setFromEuler(new T.Euler(rr(-.4,.4),rr(0,3),rr(-.4,.4))),.16,rr(2,3.4),.16,e/28+.05,hit.vx*rr(0,5),rr(0,3),hit.vz*rr(0,5),3)}
    const mx=(r[0]+r[2])/2,mz=(r[1]+r[3])/2;finish(h.x+mx*h.ca-mz*h.sa,h.z+mx*h.sa+mz*h.ca,Math.min(11,Math.max(w,d)*.5),hit,p.H)})}
/* the layered part: impact burst, ground-hugging dust, falling ash, embers, a smouldering heap */
function finish(x,z,r,hit,H){const e=HP(x-hit.x,z-hit.z)/24;for(let i=0;i<5;i++)dust(hit.x+hit.vx*2+rr(-1,1),rr(.6,2.6),hit.z+hit.vz*2+rr(-1,1),hit.vx*rr(3,10)+rr(-3,3),rr(.2,2),hit.vz*rr(3,10)+rr(-3,3),rr(1,1.8),rr(.7,1.1),'#cdbfa6',.34);
  jobs.push([e+.62,()=>{X.sfx('rubble',{x,z},1.3);X.sfx('boom',{x,z},.75);X.shake(.34,x,z);const n=LOW?9:16;for(let i=0;i<n;i++){const a=i/n*6.283+rr(-.2,.2),v=rr(5,9);dust(x+Math.cos(a)*r*.6,rr(.25,.9),z+Math.sin(a)*r*.6,Math.cos(a)*v,rr(.1,.7),Math.sin(a)*v,rr(1.4,2.4),rr(1.5,2.5),pick(['#cfc3ae','#b9ad9a','#a59b8b']),.3)}
    for(let i=0;i<(LOW?30:95);i++)ash(x+rr(-r,r)*.8,rr(.6,H+1.5),z+rr(-r,r)*.8,rr(-1.6,1.6),rr(1.5,5.5),rr(-1.6,1.6),0);for(let i=0;i<(LOW?14:42);i++)ash(x+rr(-r,r)*.6,rr(.3,2),z+rr(-r,r)*.6,rr(-1.4,1.4),rr(2,6.5),rr(-1.4,1.4),1);
    const q=new T.Mesh(new T.PlaneGeometry(r*3,r*3).rotateX(-Math.PI/2),ashM);q.position.set(x,.115+R()*.02,z);q.rotation.y=R()*6;q.renderOrder=1;X.scene.add(q)}],[e+1.05,()=>{X.sfx('clatter',{x,z},.5);X.sfx('rubble',{x,z},.6)}]);if(e<.1)jobs.push([.1,()=>X.sfx('creak',{x,z},1)]);smolder.push({x,z,r:r*.55,t:-e-1,n:0})}
/* shops and other box-built things: swap each big slab for chunks */
export function crumble(mesh,hit){const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,w=b.max.x-b.min.x,h=b.max.y-b.min.y,d=b.max.z-b.min.z,p=mesh.position,mt=Array.isArray(mesh.material)?mesh.material[0]:mesh.material,k=mt.map===TX.brick2?'brick2':'plain',col=mt.map&&k=='plain'?'#d8d2c4':mt.color?mt.color.getHex():0xcccccc;mesh.parent&&mesh.parent.remove(mesh);const dd=HP(p.x-hit.x,p.z-hit.z);
  if(mt.transparent||Math.max(w,h,d)<1.1){jobs.push([dd/30,()=>{for(let i=0;i<4;i++)debris(p.x+rr(-w,w)*.4,p.y+rr(-h,h)*.4,p.z+rr(-d,d)*.4,hit.vx*rr(1,8)+rr(-3,3),rr(1,6),hit.vz*rr(1,8)+rr(-3,3),rr(.08,.3),mt.transparent?'#cfe6ee':col,2.6);if(mt.transparent)X.sfx('glass',p,.6)}]);return}
  const thick=Math.min(w,h,d)>1.4,sz=thick?(LOW?2.8:2):LOW?4.2:3,nx=clamp(Math.round(w/sz),1,9),ny=clamp(Math.round(h/sz),1,4),nz=clamp(Math.round(d/sz),1,7);_q.identity();const top=p.y>3.8&&h<1.6;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let l=0;l<nz;l++){const x=p.x+b.min.x+w*(i+.5)/nx,y=p.y+b.min.y+h*(j+.5)/ny,z=p.z+b.min.z+d*(l+.5)/nz,dx=x-hit.x,dz=z-hit.z,e=HP(dx,dz)||1,f=Math.exp(-e/8);if(thick&&i>0&&i<nx-1&&j<ny-1&&l>0&&l<nz-1)continue;const ax=!thick?-1:j==ny-1?1:l==0||l==nz-1?2:0;chunk(k,shade(col),x,y,z,_q,ax==0?.3:w/nx*1.02,ax==1?.3:h/ny*1.02,ax==2?.3:d/nz*1.02,e/28+(top?.26*hit.f:0)+rr(0,.08),hit.vx*(13*f+rr(0,2))+dx/e*5*f,rr(0,6)*f-(top?rr(0,1):0),hit.vz*(13*f+rr(0,2))+dz/e*5*f,1+5*f)}}
export const settle=(x,z,r,hit,H)=>finish(x,z,r,hit,H);
const key=(x,z)=>Math.floor(x/1.6)*8192+Math.floor(z/1.6);
let bump=0;
export function stepRubble(dt){for(let i=jobs.length-1;i>=0;i--)if((jobs[i][0]-=dt)<=0)jobs.splice(i,1)[0][1]();
  for(let i=smolder.length-1;i>=0;i--){const s=smolder[i];s.t+=dt;if(s.t<0)continue;if(s.t>16){smolder.splice(i,1);continue}s.n-=dt;if(s.n<=0){s.n=rr(.18,.5)*(1+s.t*.1);if(X.nearest(s)<90){dust(s.x+rr(-s.r,s.r),.5,s.z+rr(-s.r,s.r),rr(-.3,.3),rr(1.2,2.2),rr(-.3,.3),rr(.5,1),rr(2,3),'#6d6864',.2*(1-s.t/17));for(let j=0;j<3;j++)ash(s.x+rr(-s.r,s.r)*1.5,.4,s.z+rr(-s.r,s.r)*1.5,rr(-.7,.7),rr(1.4,4),rr(-.7,.7),R()<.45?1:0)}}}
  const big=X.P.filter(p=>p.D.rage>0&&p.D.y<4);bump-=dt;let landed=0;
  for(let i=live.length-1;i>=0;i--){const c=live[i];if(c.dead){live.splice(i,1);continue}
    if(c.st==2){// at rest: a giant dog wades through and kicks it up again
      for(const p of big){const D=p.D,dx=c.x-D.x,dz=c.z-D.z,d=HP(dx,dz),s=HP(D.vx,D.vz);if(d<2.6&&s>5){c.st=1;c.rel=0;c.vx=D.vx*rr(.3,.8)+dx*2;c.vz=D.vz*rr(.3,.8)+dz*2;c.vy=rr(3,8);c.wx=rr(-6,6);c.wz=rr(-6,6);if(bump<=0){bump=.09;X.sfx('clack',c,.7)}break}}continue}
    if(c.rel>0){c.rel-=dt;if(c.rel<.09&&c.rel>0){c.y-=dt*1.1;put(c)}continue}   // sags a touch before it lets go
    c.st=1;c.vy-=G*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;const w=HP(c.wx,c.wy,c.wz);if(w>.01)c.q.premultiply(_q.setFromAxisAngle(_a.set(c.wx/w,c.wy/w,c.wz/w),w*dt)).normalize();
    const k=key(c.x,c.z),g=terrain(c.x,c.z)+(pile.get(k)||0)+c.h;if(c.y<g&&c.vy<0){const hit=-c.vy;c.y=g;
      if(hit>4){c.vy=hit*rr(.14,.3);c.vx*=.55;c.vz*=.55;c.wx*=.5;c.wy*=.4;c.wz*=.5;if(landed++<3&&R()<.3){dust(c.x,g,c.z,rr(-1.5,1.5),rr(.2,.9),rr(-1.5,1.5),rr(.5,1.1),rr(.6,1.1),'#c4b8a4',.26);if(R()<.5)X.sfx(R()<.6?'clack':'thud',c,clamp(hit/22,.15,.55))}
        if(hit>9&&R()<.2)for(let j=0;j<2;j++)debris(c.x,g+.1,c.z,rr(-3,3),rr(1.5,4),rr(-3,3),rr(.08,.22),_c.set(c.p.m.instanceColor?0:0).setRGB(...[0,1,2].map(a=>c.p.m.instanceColor.array[c.i*3+a]*(c.p.m===pools.brick.m||c.p.m===pools.brick2.m?.55:.8))).getHex(),2.6)}
      else{c.st=2;pile.set(k,Math.min(1.5,(pile.get(k)||0)+c.h*.5));_n.set(0,0,1).applyQuaternion(c.q);if(c.sz<.5&&c.sz<c.sy){_b.set(rr(-.25,.25),_n.y<0?-1:1,rr(-.25,.25)).normalize();c.q.premultiply(_q.setFromUnitVectors(_n,_b))}put(c);continue}}
    put(c,view(c))}}
/* anything passing between the camera and Houdini shrinks out of the way */
let sight=[];
export function setSight(l){sight=l}
export function view(c,r=0){let k=1;for(const s of sight){_a.set(c.x-s.cx,c.y-s.cy,c.z-s.cz);const t=_a.x*s.dx+_a.y*s.dy+_a.z*s.dz;if(t<-1||t>s.l-1.5)continue;const q=Math.sqrt(Math.max(0,_a.lengthSq()-t*t)),n=1.4+r+(1-Math.max(0,t)/s.l)*2.2;if(q<n)k=Math.min(k,clamp((q/n-.45)*1.9,.02,1))}return k}
export const rubbleCount=()=>live.length;
