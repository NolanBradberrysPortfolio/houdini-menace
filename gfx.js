// Textures, terrain, houses, trees, water, sky: everything built once at load.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import W from './world.js';
import WWD from './waterway_data.js';
export const [,Z0,X1]=W.bounds,Z1=530;export let X0=-420;const TX0=-420;   // the Waterway sits south of the neighborhood
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rs=77;export const reseed=s=>{rs=s};   // same layout on every device, so online players share one world
export const R=()=>{rs|=0;rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0];
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const C=h=>new T.Color(h);

/* ---------- textures (all painted in code) ---------- */
export function tex(w,h,draw,rep=true){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const gray=(v,a=1)=>`rgba(${v},${v},${v},${a})`;
function speck(g,w,h,n,lo,hi,a,s=2){for(let i=0;i<n;i++){g.fillStyle=gray(rr(lo,hi)|0,a);g.fillRect(R()*w,R()*h,rr(1,s),rr(1,s))}}
/* Scanned materials (CC0: Poly Haven, ambientCG) live in assets/. */
export const LOW=matchMedia('(pointer:coarse)').matches,DET=LOW?.45:1;
const TL=new T.TextureLoader(),ld=async(f,srgb,rep=1)=>{const t=await TL.loadAsync('assets/'+f);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=LOW?4:8;return t};
const names={brick:['brick_c.jpg',1],brickN:['brick_n.jpg'],brick2:['brick2_c.jpg',1],brick2N:['brick2_n.jpg'],roof:['roof_c.jpg',1],roofN:['roof_n.jpg'],road:['road_c.jpg',1],roadN:['road_n.jpg'],grass:['grass_c.jpg',1],grassN:['grass_n.jpg'],bark:['bark_c.jpg',1],barkN:['bark_n.jpg'],paver:['paver_c.jpg',1],paverN:['paver_n.jpg'],stone:['stone_c.jpg',1],stoneN:['stone_n.jpg'],tile:['tile_c.jpg',1],tileN:['tile_n.jpg'],fence:['fence_c.webp',1],fenceN:['fence_n.jpg'],oak:['leaf_oak.webp',1,0],maple:['leaf_maple.webp',1,0],fall:['leaf_fall.webp',1,0],needle:['needle.webp',1,0],sky:['sky.jpg',1]};
export const TX={};await Promise.all(Object.entries(names).map(async([k,a])=>{TX[k]=await ld(...a)}));
TX.siding=tex(256,512,(g,w,h)=>{for(let i=0;i<14;i++){const y=i*h/14,b=h/14,q=g.createLinearGradient(0,y,0,y+b);q.addColorStop(0,'#6e6e6e');q.addColorStop(.09,'#d4d4d4');q.addColorStop(.2,'#f2f2f2');q.addColorStop(1,'#ffffff');g.fillStyle=q;g.fillRect(0,y,w,b+1)}speck(g,w,h,2600,150,255,.13,3);for(let i=0;i<300;i++){g.fillStyle=`rgba(120,110,95,${rr(.02,.07)})`;g.fillRect(R()*w,R()*h,rr(1,3),rr(6,40))}});
// atlas: window | front door | garage | plain wood, with a matching roughness map so glass reflects the sky
{const paint=(g,rough)=>{const f=(c,v,x,y,w,h)=>{g.fillStyle=rough?`rgb(0,${v},0)`:c;g.fillRect(x,y,w,h)};
  f('#e9e5db',150,0,0,512,512);
  if(!rough){const q=g.createLinearGradient(0,36,0,476);q.addColorStop(0,'#11181c');q.addColorStop(.5,'#1b2428');q.addColorStop(1,'#0c1012');g.fillStyle=q;g.fillRect(36,36,440,440);for(const x of[36,376]){for(let i=0;i<9;i++){g.fillStyle=`rgba(${i%2?205:168},${i%2?196:160},${i%2?176:142},.5)`;g.fillRect(x+i*11,36,11,440)}}g.fillStyle='rgba(255,214,150,.16)';g.fillRect(150,300,210,176)}else f('',14,36,36,440,440);
  f('#e9e5db',150,246,36,20,440);f('#e9e5db',150,36,246,440,20);for(const x of[140,360])f('#e2ddd2',150,x,36,8,440);if(!rough){g.strokeStyle='rgba(40,36,30,.55)';g.lineWidth=4;g.strokeRect(36,36,440,440);g.strokeRect(2,2,508,508)}
  f('#e9e5db',150,512,0,512,512);f('#4a2216',90,552,28,432,484);if(!rough)for(let i=0;i<220;i++){g.fillStyle=`rgba(${R()<.5?20:120},${R()<.5?8:60},8,.12)`;g.fillRect(552+R()*430,28,rr(1,4),484)}
  for(const y of[300])for(const x of[588,792]){f('#5a2c1c',80,x,y,156,176);if(!rough){g.strokeStyle='rgba(10,4,2,.7)';g.lineWidth=5;g.strokeRect(x,y,156,176)}}
  g.fillStyle=rough?'rgb(0,16,0)':'#2a3438';g.beginPath();g.ellipse(768,160,130,104,0,0,7);g.fill();if(!rough){g.strokeStyle='#b59a62';g.lineWidth=5;g.stroke();for(const a of[-60,0,60]){g.beginPath();g.moveTo(768+a,64);g.lineTo(768+a*.6,256);g.stroke()}}g.fillStyle=rough?'rgb(0,60,0)':'#b8954a';g.beginPath();g.arc(950,300,13,0,7);g.fill();
  f('#e6dfcf',135,1024,0,512,512);for(let y=0;y<4;y++){for(let x=0;x<4;x++)if(!rough){g.fillStyle='#d4ccb9';g.fillRect(1038+x*124,16+y*126,110,96);g.fillStyle='#eee8da';g.fillRect(1046+x*124,24+y*126,94,80);g.fillStyle='rgba(90,80,60,.25)';g.fillRect(1046+x*124,24+y*126,94,5)}if(!rough){g.fillStyle='rgba(50,42,30,.7)';g.fillRect(1024,y*126+122,512,5)}}
  f('#6d4c30',170,1536,0,512,512)};
 TX.trim=tex(2048,512,g=>paint(g,0),false);TX.trimR=tex(2048,512,g=>paint(g,1),false);TX.trimR.colorSpace=T.NoColorSpace;TX.trim.anisotropy=8}

/* ---------- terrain ---------- */
export function segDist(x,z,l){
  let b=1e9,bx=0,bz=0,bi=0;
  for(let i=0;i<l.length-1;i++){const[ax,az]=l[i],dx=l[i+1][0]-ax,dz=l[i+1][1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(d<b){b=d;bx=px;bz=pz;bi=i}}
  return[b,bx,bz,bi]}
export function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const GS=2,NX=((X1-TX0)/GS|0)+1,NZ=((Z1-Z0)/GS|0)+1,HM=new Float32Array(NX*NZ),WM=new Float32Array(NX*NZ).fill(-99),BAY=-3.1,LAKE=-.45;
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
  const x=TX0+i*GS,z=Z0+j*GS,k=j*NX+i,d=segDist(x,z,W.bayou)[0];
  if(d<24){HM[k]=-4.4*sst(19,5,d);if(d<15)WM[k]=BAY}
  else for(const P of W.water){const s=segDist(x,z,[...P,P[0]])[0];if(inPoly(x,z,P)){HM[k]=-.3-1.9*sst(0,6,s);WM[k]=LAKE}else if(s<5){HM[k]=-.35*sst(4,0,s);if(s<3.2)WM[k]=LAKE}}}
// canal: a fine yes/no grid so the banks are vertical
export const CANAL_Y=-.85,bridges=[],extraTrees=[];
const KX=Math.min(...WWD.outer.map(p=>p[0]))-1,KZ=Math.min(...WWD.outer.map(p=>p[1]))-1,KW=Math.ceil((Math.max(...WWD.outer.map(p=>p[0]))+1-KX)*2),KH=Math.ceil((Math.max(...WWD.outer.map(p=>p[1]))+1-KZ)*2),KM=new Uint8Array(KW*KH);
for(let j=0;j<KH;j++){const z=KZ+j/2+.25;for(const[P,v]of[[WWD.outer,1],...WWD.inner.map(q=>[q,0])]){const c=[];for(let i=0,k=P.length-1;i<P.length;k=i++){const a=P[i],b=P[k];if((a[1]>z)!=(b[1]>z))c.push((b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])}c.sort((a,b)=>a-b);for(let q=0;q<c.length-1;q+=2)for(let i=Math.max(0,Math.ceil((c[q]-KX)*2-.5));i<=Math.min(KW-1,(c[q+1]-KX)*2-.5);i++)KM[j*KW+i]=v}}
export const inCanal=(x,z)=>{const i=(x-KX)*2|0,j=(z-KZ)*2|0;return z>KZ&&x>KX&&i<KW&&j<KH&&KM[j*KW+i]===1};
export function nearCanal(x,z,r){if(z<KZ-r||z>KZ+KH/2+r)return false;if(inCanal(x,z))return true;for(let k=0;k<12;k++)if(inCanal(x+Math.cos(k*.5236)*r,z+Math.sin(k*.5236)*r)||inCanal(x+Math.cos(k*.5236)*r*.5,z+Math.sin(k*.5236)*r*.5))return true;return false}
export function bridgeAt(x,z,y){let b=-99;for(const B of bridges){if(B.down)continue;const dx=x-B.cx,dz=z-B.cz,u=dx*B.ux+dz*B.uz;if(Math.abs(u)>B.L/2+.3)continue;const v=dx*B.uz-dz*B.ux;if(Math.abs(v)>B.w/2+.1)continue;const h=.2+B.arch*(B.pier?Math.min(1,(u+B.L/2)/16):Math.max(0,1-(2*u/B.L)**2));if(h<=y&&h>b)b=h}return b}
/* California joins on at the west edge: its own ground and sea */
let west=null;export function extendWest(x0,edge,t,w){X0=x0;west={edge,t,w}}
export function terrain(x,z){if(west&&x<west.edge)return west.t(x,z);if(z>KZ&&inCanal(x,z))return-2.3;
  const a=clamp((x-TX0)/GS,0,NX-1.001),b=clamp((z-Z0)/GS,0,NZ-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*NX+i;
  return(HM[k]*(1-u)+HM[k+1]*u)*(1-v)+(HM[k+NX]*(1-u)+HM[k+NX+1]*u)*v}
export function waterAt(x,z){if(west&&x<west.edge)return west.w(x,z);if(z>KZ&&inCanal(x,z))return CANAL_Y;return WM[clamp(Math.round((z-Z0)/GS),0,NZ-1)*NX+clamp(Math.round((x-TX0)/GS),0,NX-1)]}
export function roadDist(x,z){let b=[1e9];for(const r of W.roads){const d=segDist(x,z,r.p);if(d[0]<b[0]){b=d;b.r=r}}return b}

/* ---------- batching: one mesh per material per map tile ---------- */
const TILE=95,NS=v=>new T.Vector2(v,v),L=o=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,...o});
/* during a rampage, whatever sits between the camera and Houdini dissolves so he is never hidden */
export const uCut={value:new T.Vector2(0,20)};
const CUTS=`if(uCut.x>0.){float ct=vViewPosition.z,cq=length(vViewPosition.xy)/max(ct,.1),ci=max(1.-smoothstep(.27,.46,cq),1.-smoothstep(3.,8.,ct))*(1.-smoothstep(uCut.y-2.6,uCut.y-.4,ct))*uCut.x;if(ci>.02+.96*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}
#include <clipping_planes_fragment>`;
function clip(m){const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.uCut=uCut;s.fragmentShader='uniform vec2 uCut;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',CUTS)};m.customProgramCacheKey=()=>'cut'+k;return m}
export const MAT={
  brick:L({map:TX.brick,normalMap:TX.brickN,normalScale:NS(1.1)}),brick2:L({map:TX.brick2,normalMap:TX.brick2N,normalScale:NS(1.1)}),siding:L({map:TX.siding,bumpMap:TX.siding,bumpScale:2.5,roughness:.7}),
  roof:L({map:TX.roof,normalMap:TX.roofN,normalScale:NS(1.3),roughness:.92}),plain:L({roughness:.7}),
  road:L({map:TX.road,normalMap:TX.roadN,normalScale:NS(.55),roughness:.88,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  trim:L({map:TX.trim,roughness:1,roughnessMap:TX.trimR,envMapIntensity:1.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})};
for(const k in MAT)if(k!='road')clip(MAT[k]);
export const addMat=(k,o)=>{MAT[k]=clip(L(o))};
const geo=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));return g};
export class Batch{
  constructor(){this.t={}}
  quad(mat,p,uv,c){
    const k=mat+'|'+Math.floor(p[0][0]/TILE)+'|'+Math.floor(p[0][2]/TILE),b=this.t[k]||(this.t[k]={mat,p:[],n:[],u:[],c:[]}),s=b.p.length/3;
    const A=p[0],B=p[1],D=p[2],ax=B[0]-A[0],ay=B[1]-A[1],az=B[2]-A[2],bx=D[0]-A[0],by=D[1]-A[1],bz=D[2]-A[2];
    let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=Math.hypot(nx,ny,nz)||1;
    for(const i of p.length==4?[0,1,2,0,2,3]:[0,1,2]){b.p.push(...p[i]);b.n.push(nx/l,ny/l,nz/l);b.u.push(...uv[i]);b.c.push(c.r,c.g,c.b)}
    return{b,s,n:b.p.length/3-s}}
  build(scene){for(const k in this.t){const b=this.t[k],g=geo(b);g.computeBoundingSphere();const m=b.mesh=new T.Mesh(g,MAT[b.mat]);m.receiveShadow=true;m.castShadow=b.mat!='road'&&b.mat!='trim'&&b.mat!='front';m.matrixAutoUpdate=false;scene.add(m)}}}
// Removes recorded pieces from their tiles and returns them as a loose group, so they can fly away.
export function cut(pieces,ox,oy,oz){
  const out={},r=new T.Group();
  for(const q of pieces){const{b,s,n}=q;if(q.gone)continue;q.gone=true;const P=b.mesh.geometry.attributes.position,o=out[b.mat]||(out[b.mat]={p:[],n:[],u:[],c:[]});
    for(let i=s;i<s+n;i++){o.p.push(b.p[i*3]-ox,b.p[i*3+1]-oy,b.p[i*3+2]-oz);for(let j=0;j<3;j++){o.n.push(b.n[i*3+j]);o.c.push(b.c[i*3+j])}o.u.push(b.u[i*2],b.u[i*2+1]);P.setXYZ(i,0,-60,0)}
    P.addUpdateRange(s*3,n*3);P.needsUpdate=true}
  for(const m in out){const e=new T.Mesh(geo(out[m]),MAT[m]);e.castShadow=true;r.add(e)}
  return r}

/* ---------- streets and houses ---------- */
export const houses=[],pools=[],drives=[],lights=[];
const PITCH=.62,OV=.55,WALLS=['#fff4ea','#f4ddcb','#ffe9d2','#efe0d0','#ffffff','#e6cdbb','#f7e6da','#fff8ee'],ROOFS=['#c9ccd4','#d8d5d2','#b9bcc4','#e0d2c4','#cbbfb4'];
export const toLocal=(h,x,z)=>{const dx=x-h.x,dz=z-h.z;return[dx*h.ca+dz*h.sa,-dx*h.sa+dz*h.ca]};
export const toWorld=(h,x,z)=>[h.x+x*h.ca-z*h.sa,h.z+x*h.sa+z*h.ca];
function groundMat(){const m=new T.MeshStandardMaterial({map:TX.grass,normalMap:TX.grassN,normalScale:NS(.8),vertexColors:true,roughness:.95});
  // blend several scales of the same scan so the lawn never looks tiled
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec3 ga=texture2D(map,vMapUv).rgb,gb=texture2D(map,vMapUv.yx*.37+.31).rgb,gc=texture2D(map,vMapUv*.021).rgb,gd=texture2D(map,vMapUv.yx*.0067+.4).rgb;
    float ma=smoothstep(.25,.45,gc.g+gd.g*.5-.1);vec3 gg=mix(ga,gb,.45);gg*=.72+1.5*gc.g+.9*(gd.g-.2);gg=mix(gg*vec3(.82,1.02,.72),gg*vec3(1.12,1.04,.78),ma);diffuseColor.rgb*=gg*1.25;`)};return m}
export function buildWorld(scene){
  const B=new Batch(),white=C('#fff');
  { // ground mesh, tinted by soft light patches and by bayou mud
    const st=LOW?4:3,nx=Math.ceil((X1-X0+132)/st),nz=Math.ceil((Z1-Z0+240)/st),p=[],u=[],c=[],ix=[],g=new T.BufferGeometry(),col=new T.Color(),mud=C('#8a7450'),dk=C('#c9d6b4');
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0-12+i*st,z=Z0-120+j*st,h=z>KZ-6&&nearCanal(x,z,3.4)?-3:terrain(clamp(x,X0,X1),clamp(z,Z0,Z1));p.push(x,h,z);u.push(x/2.6,z/2.6);
      col.copy(white).lerp(dk,.5+.5*Math.sin(x*.05+Math.sin(z*.07)*2));if(h<-.5)col.lerp(mud,sst(-.5,-2.6,h)*.85);c.push(col.r,col.g,col.b)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
    const m=new T.Mesh(g,groundMat());m.receiveShadow=true;scene.add(m)}
  // roads: pale concrete with tar cracks and cul-de-sac bulbs, no sidewalks
  const RW=4.3;
  for(const r of W.roads){
    const P=r.p;let s=0;
    const nor=P.map((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=nor[i],m=nor[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const strip=(o0,o1,y,c,mat)=>B.quad(mat,[[a[0]+n[0]*o0,y,a[1]+n[1]*o0],[a[0]+n[0]*o1,y,a[1]+n[1]*o1],[b[0]+m[0]*o1,y,b[1]+m[1]*o1],[b[0]+m[0]*o0,y,b[1]+m[1]*o0]],[[o0/8+.5,s/8],[o1/8+.5,s/8],[o1/8+.5,(s+l)/8],[o0/8+.5,(s+l)/8]],c);
      strip(-RW,RW,.045,white,'road');s+=l}
    for(const e of[0,P.length-1]){const q=P[e];if(q[0]<X0+15||q[0]>X1-15||q[1]<Z0+15||q[1]>Z1-15)continue;
      const near=W.roads.some(o=>o!=r&&segDist(q[0],q[1],o.p)[0]<9),rad=near?RW:11,uv=p=>[p[0]/8,p[2]/8],a=[q[0],.05,q[1]];
      for(let k=0;k<28;k++){const f=t=>[q[0]+Math.cos(t)*rad,.05,q[1]+Math.sin(t)*rad],b=f((k+1)/28*6.2832),c=f(k/28*6.2832);B.quad('road',[a,b,c],[uv(a),uv(b),uv(c)],white)}
      if(!near)r.bulb=q}}
  W.houses.forEach((w,hi)=>{
    const home=hi==W.home,h={...w,ca:Math.cos(w.a),sa:Math.sin(w.a),i:hi,home,hp:1,parts:[]},big=home||R()<.45;
    const tint=C(home?'#efe4dc':pick(WALLS)).multiplyScalar(rr(.94,1.06)),roof=C(home?'#d6d3d0':pick(ROOFS)),sid=C(home?'#cfc2a6':pick(['#ddd4c1','#c4b89d','#e6e1d5','#cfc4ae','#a9b0a8']));
    h.tint=tint;h.roofC=roof;h.wh=w.r.map((r,i)=>w.s?2.7:big&&i==0?6:3.3);let rad=0,frontI=0;const Q0=[],put=[];
    w.r.forEach((r,i)=>{if(r[3]>w.r[frontI][3]+.3)frontI=i});
    const pt=(x,y,z)=>{const q=toWorld(h,x,z);return[q[0],y,q[1]]},covered=(x,z,y)=>w.r.some((r,i)=>h.wh[i]>y&&x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]);
    w.r.forEach((r,i)=>{
      const[x0,z0,x1,z1]=r,H=h.wh[i],P=[],Q=[];rad=Math.max(rad,Math.hypot(x0,z0),Math.hypot(x1,z1),Math.hypot(x0,z1),Math.hypot(x1,z0));
      const wall=(ax,az,bx,bz)=>{
        const l=Math.hypot(bx-ax,bz-az),m=H>4?3:H,sd=home||hi%3,bk=!home&&hi%4==1?'brick2':'brick',dx=(bx-ax)/l,dz=(bz-az)/l,nx=-dz,nz=dx;
        P.push(B.quad(bk,[pt(ax,-.1,az),pt(bx,-.1,bz),pt(bx,m,bz),pt(ax,m,az)],[[0,0],[l/2.1,0],[l/2.1,m/2.1],[0,m/2.1]],tint));
        if(H>4)P.push(B.quad(sd?'siding':bk,[pt(ax,m,az),pt(bx,m,bz),pt(bx,H,bz),pt(ax,H,az)],[[0,0],[l/2.1,0],[l/2.1,(H-m)/2.1],[0,(H-m)/2.1]],sd?sid:tint));
        const deco=(t,y,wd,ht,c)=>{const cx=ax+dx*t,cz=az+dz*t;if(covered(cx+nx*.3,cz+nz*.3,y))return false;Q0.push({p:c==2?0:c==1?1:2,x:cx,z:cz,dx,dz,y,wd,ht,go:()=>{if(c==0){const e=.14,g=(s,yy,o)=>pt(cx+dx*(wd/2+.08)*s+nx*o,yy,cz+dz*(wd/2+.08)*s+nz*o),tr=C('#ddd8cc');P.push(B.quad('plain',[g(-1,y-.1,e),g(1,y-.1,e),g(1,y,e),g(-1,y,e)],[[0,0],[1,0],[1,1],[0,1]],tr),B.quad('plain',[g(-1,y,0),g(-1,y,e),g(1,y,e),g(1,y,0)],[[0,0],[1,0],[1,1],[0,1]],tr))}const q=(s,yy)=>pt(cx+dx*wd/2*s+nx*.06,yy,cz+dz*wd/2*s+nz*.06),u=c/4+.002,v=(c+1)/4-.002;P.push(B.quad('trim',[q(-1,y),q(1,y),q(1,y+ht),q(-1,y+ht)],[[u,0],[v,0],[v,1],[u,1]],white));}});return true};
        const front=nz>.5;
        if(w.s){if(front)deco(l/2,0,Math.min(l-1,4.8),2.3,2);return}
        if(front&&i==frontI&&l>5.5){const gx=l>10?l-3.4:l/2;
          if(deco(gx,0,4.9,2.35,2)){h.garage=[ax+dx*gx,az+dz*gx];if(l>9&&deco(1.7,.1,1.25,2.4,1)){h.door=[ax+dx*1.7,az+dz*1.7];if(l>12)deco(4.4,.9,1.8,1.6,0)}}}
        else if(front&&!h.door&&l>3&&z1>w.r[frontI][3]-7){if(deco(l/2,.1,1.3,2.4,1)){h.door=[ax+dx*l/2,az+dz*l/2];if(l>7){deco(1.6,.9,1.7,1.6,0);deco(l-1.6,.9,1.7,1.6,0)}}}
        else for(let t=2;t<l-1;t+=front?3:4.6)deco(t,.9,1.5,1.55,0);
        if(H>4)for(let t=2;t<l-1;t+=3.4)deco(t,3.9,1.4,1.5,0)};
      wall(x0,z1,x1,z1);wall(x1,z0,x0,z0);wall(x0,z0,x0,z1);wall(x1,z1,x1,z0);
      // hipped roof
      const a=x0-OV,b=x1+OV,c=z0-OV,d=z1+OV,sw=b-a,sd=d-c,m=Math.min(sw,sd)/2,top=H+m*PITCH-OV*PITCH,e=H-OV*PITCH,sl=m*1.18/2.4,f=(p,uv)=>Q.push(B.quad('roof',p,uv,roof)),U0=sw/2.4,D0=sd/2.4,M0=m/2.4;
      const r1=sw>sd?[a+m,(c+d)/2]:[(a+b)/2,c+m],r2=sw>sd?[b-m,(c+d)/2]:[(a+b)/2,d-m];
      const A=pt(a,e,c),E=pt(b,e,c),F=pt(b,e,d),D=pt(a,e,d),U=pt(r1[0],top,r1[1]),V=pt(r2[0],top,r2[1]);
      if(sw>sd){f([F,D,U,V],[[U0,0],[0,0],[M0,sl],[U0-M0,sl]]);f([A,E,V,U],[[0,0],[U0,0],[U0-M0,sl],[M0,sl]]);f([D,A,U],[[0,0],[D0,0],[M0,sl]]);f([E,F,V],[[0,0],[D0,0],[M0,sl]])}
      else{f([D,A,U,V],[[0,0],[D0,0],[D0-M0,sl],[M0,sl]]);f([E,F,V,U],[[0,0],[D0,0],[D0-M0,sl],[M0,sl]]);f([A,E,U],[[0,0],[U0,0],[M0,sl]]);f([F,D,V],[[0,0],[U0,0],[M0,sl]])}
      for(const[s,t]of[[A,E],[E,F],[F,D],[D,A]])Q.push(B.quad('plain',[[s[0],s[1]-.22,s[2]],[t[0],t[1]-.22,t[2]],t,s],[[0,0],[1,0],[1,1],[0,1]],C('#d9d3c6')));
      Q.push(B.quad('plain',[[A[0],A[1]-.2,A[2]],[E[0],E[1]-.2,E[2]],[F[0],F[1]-.2,F[2]],[D[0],D[1]-.2,D[2]]],[[0,0],[1,0],[1,1],[0,1]],C('#cfc9bc')));
      if(!w.s&&(home||hi%3==0))for(let t=0;t<sw;t+=.75)lights.push({p:pt(a+t,e-.24,d+.03),h,i});
      h.parts.push({walls:P,roof:Q,H,r,top})});
    // doors and garages win over windows where wall sections overlap
    Q0.sort((a,b)=>a.p-b.p);for(const q of Q0){if(put.some(o=>{const ax=q.x-o.x,az=q.z-o.z;return Math.abs(q.dx*o.dx+q.dz*o.dz)>.8&&Math.abs(ax*o.dx+az*o.dz)<(q.wd+o.wd)/2+.25&&Math.abs(ax*o.dz-az*o.dx)<1.2&&q.y<o.y+o.ht&&o.y<q.y+q.ht}))continue;put.push(q);q.go()}
    h.rad=rad+1;
    if(h.garage){const[gx,gz]=h.garage;let l=1;for(;l<40;l+=.5)if(roadDist(...toWorld(h,gx,gz+l))[0]<4.4)break;
      if(l<39){const c=C('#fffaf0');for(let k=0;k<l;k+=4){const e=Math.min(l+.6,k+4);B.quad('road',[pt(gx-2.7,.055,gz+k),pt(gx-2.7,.055,gz+e),pt(gx+2.7,.055,gz+e),pt(gx+2.7,.055,gz+k)],[[0,k/8],[0,e/8],[.67,e/8],[.67,k/8]],c)}h.drive=l;drives.push([h,gx,gz,l])}}
    if(!w.s&&!home&&R()<.42){const z=Math.min(...w.r.map(r=>r[1])),q=toWorld(h,0,z-6);if(roadDist(...q)[0]>13&&segDist(...q,RAIL)[0]>9&&!W.houses.some((o,j)=>j!=hi&&Math.hypot(o.x-q[0],o.z-q[1])<13)){h.pool=q;pools.push([q[0],q[1],h.a])}}
    houses.push(h)});
  B.build(scene)}

/* ---------- house lookup and collision ---------- */
const HG={},HC=30,NONE=[];
export function indexHouses(){houses.forEach(indexHouse)}
export function indexHouse(h){{const a=h.rad+2;for(let i=Math.floor((h.x-a)/HC);i<=Math.floor((h.x+a)/HC);i++)for(let j=Math.floor((h.z-a)/HC);j<=Math.floor((h.z+a)/HC);j++)(HG[i+','+j]=HG[i+','+j]||[]).push(h)}}
export const housesAt=(x,z)=>HG[Math.floor(x/HC)+','+Math.floor(z/HC)]||NONE;
export function roofAt(x,z,y){let b=z>200||x<-150?bridgeAt(x,z,y):-99;for(const h of housesAt(x,z)){if(h.hp<=0)continue;const[lx,lz]=toLocal(h,x,z);for(const p of h.parts){const r=p.r,d=Math.min(lx-r[0],r[2]-lx,lz-r[1],r[3]-lz)+(p.flat?0:OV);if(d>0){const t=p.flat?p.H:p.H-OV*PITCH+d*PITCH;if(t<=y&&t>b)b=t}}}return b}
export function insideHouse(x,z,m=0){for(const h of housesAt(x,z)){if(h.hp<=0)continue;const[a,b]=toLocal(h,x,z);for(const p of h.parts)if(!p.open&&a>p.r[0]-m&&a<p.r[2]+m&&b>p.r[1]-m&&b<p.r[3]+m)return h}return null}
// Pushes a circle out of walls. Returns the outward normal if it touched one.
export function wallPush(o,r,y){
  let hit=null;
  for(const h of housesAt(o.x,o.z)){if(h.hp<=0)continue;let[lx,lz]=toLocal(h,o.x,o.z),t=0;
    for(const p of h.parts){const q=p.r;if(p.open||y>p.H-.3)continue;const a=lx-q[0]+r,b=q[2]+r-lx,c=lz-q[1]+r,d=q[3]+r-lz;
      if(a>0&&b>0&&c>0&&d>0){const m=Math.min(a,b,c,d),nx=m==a?-1:m==b?1:0,nz=nx?0:m==c?-1:1;lx+=nx*m;lz+=nz*m;hit={x:nx*h.ca-nz*h.sa,z:nx*h.sa+nz*h.ca,h};t=1}}
    if(t)[o.x,o.z]=toWorld(h,lx,lz)}
  return hit}

/* ---------- plants ---------- */
export const trees=[],uTime={value:0};
const UPN='float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;';
function canopy(n,blob,size,cols){
  const gs=[];
  for(let i=0;i<n;i++){
    const g=new T.PlaneGeometry(1,1).toNonIndexed(),s=size*rr(.75,1.25),d=blob(i),v=new T.Vector3(...d.p),nn=new T.Vector3(...d.n).normalize();
    g.scale(s,s,s);g.rotateZ(R()*7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),nn.clone().add(new T.Vector3(rr(-.5,.5),rr(-.3,.6),rr(-.5,.5))).normalize()));g.translate(v.x,v.y,v.z);
    const N=g.attributes.normal,P=g.attributes.position,c=[],b=C(pick(cols)).multiplyScalar(lerp(.62,1.18,clamp(.5+nn.y*.5,0,1)));
    for(let k=0;k<P.count;k++){const a=new T.Vector3().fromBufferAttribute(P,k).sub(v).multiplyScalar(.35/s).add(nn).normalize();N.setXYZ(k,a.x,a.y*.8+.3,a.z);c.push(b.r,b.g,b.b)}
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));gs.push(g)}
  return mergeGeometries(gs)}
const blobs=l=>i=>{const b=l[i%l.length],a=R()*6.283,u=rr(-.55,1),s=Math.sqrt(1-u*u),k=rr(.72,1);return{p:[b[0]+Math.cos(a)*s*b[3]*k,b[1]+u*b[3]*.78*k,b[2]+Math.sin(a)*s*b[3]*k],n:[Math.cos(a)*s,u,Math.sin(a)*s]}};
function trunk(list,col){
  const g=mergeGeometries(list.map(([x0,y0,z0,x1,y1,z1,a,b])=>{const v=new T.Vector3(x1-x0,y1-y0,z1-z0),g=new T.CylinderGeometry(b,a,v.length(),7,1).toNonIndexed();{const u=g.attributes.uv,L=v.length();for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*Math.max(1,Math.round(a*7)),u.getY(k)*L/1.6)}g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g})),c=C(col),a=[];
  for(let i=0;i<g.attributes.position.count;i++){const s=rr(.86,1.1);a.push(c.r*s,c.g*s,c.b*s)}g.setAttribute('color',new T.Float32BufferAttribute(a,3));return g}
function sway(m,leafy){
  m.onBeforeCompile=s=>{s.uniforms.uT=uTime;
    s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17,am=.012*max(position.y-1.,0.);
      transformed.x+=sin(uT*1.3+ph+position.y*.3)*am;transformed.z+=cos(uT*1.1+ph+position.x*.4)*am*.7;`);
    if(leafy)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',UPN).replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.10,.12,.03)*clamp(normal.y+.6,0.,1.);\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'sway'+leafy;return clip(m)}
export const zones=[];
// a freight line through the gap behind Houdini's house
export const RAIL=[[62,190],[60,120],[58.5,60],[58.5,-60],[58,-130],[50.5,-180],[47,-235],[51,-285],[51,-330],[50,-384]];
export function plantTrees(scene){
  const leafM=map=>sway(new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.42,side:T.DoubleSide,roughness:.78,envMapIntensity:.7}),1),TM=sway(new T.MeshStandardMaterial({color:new T.Color(2.1,2,1.9),vertexColors:true,map:TX.bark,normalMap:TX.barkN,normalScale:NS(1.4),roughness:.95}),0),dn=n=>Math.round(n*DET),around=(y0,y1,w)=>i=>{const y=rr(y0,y1),a=R()*6.283,q=w(y);return{p:[Math.cos(a)*q,y,Math.sin(a)*q],n:[Math.cos(a)*.8,.6,Math.sin(a)*.8]}};
  const KIND=[
    {f:canopy(dn(250),blobs([[0,5.2,0,2.3],[1.7,4.6,.6,1.7],[-1.5,4.7,-.7,1.8],[.3,4.5,-1.7,1.6],[-.4,4.5,1.7,1.7],[.3,6.3,.2,1.5]]),LOW?2.2:1.65,['#a8b88c','#c2cc9e','#8fa57c','#d2d6a8']),t:trunk([[0,-.3,0,.1,2.6,0,.3,.2],[.1,2.5,0,1.5,4.4,.5,.15,.07],[.1,2.4,0,-1.4,4.5,-.6,.15,.07],[.1,2.6,0,.2,5,.1,.16,.08]],'#fff2e2'),m:TX.oak,r:.32},
    {f:canopy(dn(190),around(7.6,17.8,y=>(y>11?lerp(2.7,.6,(y-11)/6.5):1.8)*rr(.35,1)),LOW?2.5:2.0,['#c9d2bb','#dfe4c9','#a9b89c','#eceed6']),t:trunk([[0,-.3,0,.2,8,.1,.27,.19],[.2,7.9,.1,.1,17,0,.19,.05],[.2,8.6,.1,1.6,9.4,.6,.06,.03],[.2,9.4,.1,-1.5,10.2,-.4,.06,.03]],'#ffe9d8'),m:TX.needle,r:.3},
    {f:canopy(dn(110),blobs([[0,3.1,0,1.2],[.8,2.8,.3,.9],[-.8,2.9,-.2,.9]]),LOW?1.4:1.05,['#c9a08a','#d8b48c','#a8806c','#c8b890']),t:trunk([[0,-.2,0,.6,2.5,.2,.08,.04],[0,-.2,0,-.6,2.5,-.1,.08,.04],[0,-.2,0,.05,2.7,-.4,.08,.04]],'#fff6ea'),m:TX.fall,r:.2},
    {f:canopy(dn(110),around(.25,2.3,y=>lerp(.62,.08,y/2.4)),.62,['#aebf9c','#c4d0ac','#93a888']),t:trunk([[0,-.1,0,0,.5,0,.08,.08]],'#fff2e2'),m:TX.needle,r:.35},
    {f:canopy(dn(80),blobs([[0,.45,0,.55],[.5,.4,.1,.45],[-.5,.42,0,.45]]),.6,['#98ad80','#b3c294','#82996e','#c6cf9e']),t:trunk([[0,-.1,0,0,.3,0,.05,.05]],'#fff2e2'),m:TX.oak,r:.3}];
  reseed(1500);
  const inZone=(x,z)=>zones.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3])||segDist(x,z,RAIL)[0]<4.6;
  const ok=(x,z,m)=>!inZone(x,z)&&terrain(x,z)>-.25&&waterAt(x,z)<-90&&roadDist(x,z)[0]>m&&!W.roads.some(r=>r.bulb&&Math.hypot(r.bulb[0]-x,r.bulb[1]-z)<13)&&!insideHouse(x,z,2.2)&&!pools.some(p=>Math.hypot(p[0]-x,p[1]-z)<6)&&!drives.some(([h,gx,gz,l])=>{const[a,b]=toLocal(h,x,z);return Math.abs(a-gx)<3.9&&b>gz-1&&b<gz+l+2});
  const add=(k,x,z,s)=>trees.push({k,x,z,s:s||rr(.85,1.25),y:terrain(x,z),a:R()*7,sh:0});
  for(const h of houses){if(h.s)continue;
    const f=Math.max(...h.r.map(r=>r[3])),b=Math.min(...h.r.map(r=>r[1])),w=Math.max(...h.r.map(r=>r[2]));
    for(let i=0;i<2;i++){const q=toWorld(h,rr(-w,w),f+rr(4,8));if(ok(...q,6.5))add(R()<.55?0:R()<.5?2:1,...q)}
    for(let i=0;i<4;i++){const q=toWorld(h,rr(-w,w),b-rr(4,12));if(ok(...q,8))add(R()<.45?1:R()<.6?0:2,...q)}
    for(let x=-w;x<w;x+=1.35){let zf=-99;for(const r of h.r)if(x>r[0]&&x<r[2])zf=Math.max(zf,r[3]);if(zf<-50)continue;const p=toWorld(h,x,zf+.8);
      if(insideHouse(p[0],p[1],.3)||(h.garage&&Math.abs(x-h.garage[0])<3.4)||(h.door&&Math.abs(x-h.door[0])<1.3))continue;if(R()<.75)add(R()<.12?3:4,p[0],p[1],rr(.7,1.05))}
    if(R()<.5||h.home){const q=toWorld(h,(h.garage&&h.garage[0]>0?-1:1)*w*.55,f+6);if(ok(...q,6.5)){add(3,q[0],q[1],1);add(3,q[0]+1.3,q[1]+.4,.8);add(4,q[0]-1,q[1]+.7,.8)}}}
  for(const[k,x,z,s]of extraTrees)add(k,x,z,s);
  // woods by the lake, the pond and the bayou, then a wall of pines around the edge
  for(let i=0;i<1300&&trees.length<1850;i++){const x=rr(X0+4,X1-4),z=rr(Z0+4,Z1-4);let hd=1e9;for(const h of houses)hd=Math.min(hd,Math.hypot(h.x-x,h.z-z));if(hd>19&&segDist(x,z,W.bayou)[0]>21&&ok(x,z,10))add(R()<.6?1:R()<.7?0:4,x,z)}
  for(let i=0;i<330;i++){const s=i%4,o=rr(4,55),x=s==0?X0-o:s==1?X1+o:rr(X0-50,X1+50),z=s==2?Z0-o:s==3?Z1+o:rr(Z0-50,Z1+50);if(segDist(clamp(x,X0,X1),z,W.bayou)[0]<20)continue;trees.push({k:R()<.7?1:0,x,z,s:rr(.9,1.5),y:0,a:R()*7,sh:0})}
  KIND.forEach((K,k)=>{
    const l=trees.filter(t=>t.k==k),tm=new T.InstancedMesh(K.t,TM,l.length),fm=new T.InstancedMesh(K.f,leafM(K.m),l.length),c=new T.Color();
    l.forEach((t,i)=>{Object.assign(t,{i,r:K.r*t.s,tm,fm});placeTree(t,0,0);t.c=new T.Color(rr(.84,1.06),rr(.88,1.04),rr(.78,.98));fm.setColorAt(i,t.c)});
    for(const m of[tm,fm]){m.castShadow=true;m.receiveShadow=m==tm;m.frustumCulled=false;scene.add(m)}
    fm.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:K.m,alphaTest:.45,side:T.DoubleSide})})}
const _m=new T.Matrix4(),_q=new T.Quaternion(),_r=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3();
const _cc=new T.Color();
/* Only draw trees that are close or roughly in view. */
export function cullTrees(V,far){const n=new Map();for(const t of trees){let on=false;for(const v of V){const dx=t.x-v.x,dz=t.z-v.z,d=Math.hypot(dx,dz);if(d<48||d<far&&dx*v.fx+dz*v.fz>d*.25){on=true;break}}if(on){const k=n.get(t.fm)||0;n.set(t.fm,k+1);t.i=k;placeTree(t,0,0);t.fm.setColorAt(k,t.c)}else t.i=-1}
  const seen=new Set();for(const t of trees)if(!seen.has(t.fm)){seen.add(t.fm);t.fm.count=t.tm.count=n.get(t.fm)||0;t.fm.instanceColor.needsUpdate=true}}
export function placeTree(t,rx,rz){if(t.i<0)return;_q.setFromEuler(_e.set(rx,0,rz)).multiply(_r.setFromEuler(_e.set(0,t.a,0)));_m.compose(_v.set(t.x,t.y,t.z),_q,_s.setScalar(t.s));t.tm.setMatrixAt(t.i,_m);t.fm.setMatrixAt(t.i,_m);t.tm.instanceMatrix.needsUpdate=t.fm.instanceMatrix.needsUpdate=true}

/* ---------- soft lawn that follows the player ---------- */
export function lawn(scene,N){
  const S=LOW?40:44,p=[],n=[],g=new T.BufferGeometry();
  for(let i=0;i<12;i++){const a=rr(0,6.28),c=Math.cos(a)*.0085,s=Math.sin(a)*.0085,ox=rr(-.16,.16),oz=rr(-.16,.16),h=rr(.05,.125),bx=rr(-.07,.07),bz=rr(-.07,.07);for(const[t,y]of[[-1,0],[1,0],[0,1]]){p.push(ox+c*t+bx*y,y*h,oz+s*t+bz*y);n.push(0,1,0)}}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  // mask of where lawn may grow
  const K=1024,c=document.createElement('canvas');c.width=K;c.height=Math.round(K*(Z1-Z0)/(X1-TX0));
  const x=c.getContext('2d'),kx=K/(X1-TX0),kz=c.height/(Z1-Z0),fx=v=>(v-TX0)*kx,fz=v=>(v-Z0)*kz;x.fillStyle='#fff';x.fillRect(0,0,K,c.height);x.strokeStyle=x.fillStyle='#000';x.lineJoin=x.lineCap='round';
  const path=P=>{x.beginPath();P.forEach((q,i)=>x[i?'lineTo':'moveTo'](fx(q[0]),fz(q[1])))},line=(P,w)=>{path(P);x.lineWidth=w*kx;x.stroke()},disc=(q,r)=>{x.beginPath();x.arc(fx(q[0]),fz(q[1]),r*kx,0,7);x.fill()};
  for(const r of W.roads){line(r.p,9.2);if(r.bulb)disc(r.bulb,11.6)}line(W.bayou,40);for(const P of W.water){line([...P,P[0]],9);path(P);x.fill()}
  const poly=(h,a,b,q,d)=>{path([[a,b],[q,b],[q,d],[a,d]].map(e=>toWorld(h,...e)));x.fill()};for(const h of houses)for(const r of h.r)poly(h,r[0]-.3,r[1]-.3,r[2]+.3,r[3]+.3);for(const[h,gx,gz,l]of drives)poly(h,gx-3,gz,gx+3,gz+l);for(const q of pools)disc(q,5.5);for(const q of zones)x.fillRect(fx(q[0]),fz(q[1]),(q[2]-q[0])*kx,(q[3]-q[1])*kz);line(RAIL,4.8);for(const r of WWD.roads)line(r,9.4);for(const b of WWD.buildings){path(b.p);x.fill();line([...b.p,b.p[0]],3)}for(const q of[WWD.outer,...WWD.inner]){path(q);if(q==WWD.outer)x.fill()}for(const q of WWD.inner){x.fillStyle='#fff';path(q);x.fill();x.fillStyle='#000'}for(const q of[WWD.outer,...WWD.inner])line([...q,q[0]],13.6);x.fillRect(fx(68),fz(324),68*kx,60*kz);x.fillRect(fx(34),fz(330),34*kx,18*kz);x.fillRect(fx(272),fz(198),24*kx,328*kz);x.fillRect(fx(216),fz(290),58*kx,122*kz);x.fillRect(fx(-12),fz(216),28*kx,20*kz);x.fillRect(fx(-257),fz(249),58*kx,106*kz);x.fillRect(fx(44),fz(346),24*kx,28*kz);
  const mask=new T.CanvasTexture(c);mask.flipY=false;mask.generateMipmaps=false;mask.minFilter=T.LinearFilter;
  const u={uP:{value:new T.Vector3()},uM:{value:mask}},m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7,envMapIntensity:.8});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uT:uTime});
    s.vertexShader='uniform vec3 uP;uniform sampler2D uM;uniform float uT;varying float vY;varying float vR;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
      const float S=${S}.;vec2 b=instanceMatrix[3].xz,w=mod(b-uP.xz+S*.5,S)-S*.5,q=w+uP.xz;vR=fract(sin(dot(b,vec2(12.9,78.2)))*43758.5);
      float k=step(.6,texture2D(uM,(q-vec2(${TX0}.,${Z0}.))/vec2(${X1-TX0}.,${Z1-Z0}.)).r)*step(${TX0}.,q.x)*(1.-smoothstep(S*.34,S*.5,length(w)));
      float press=uP.y<.6?smoothstep(.7,.1,length(w)):0.;transformed*=k*(.7+vR*.9);transformed.y*=1.-press*.8;transformed.x+=sin(uT*2.+q.x*.5+q.y*.3)*.2*position.y*k;transformed.xz+=q-b;vY=position.y*8.;`);
    s.fragmentShader='varying float vY;varying float vR;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',UPN).replace('#include <color_fragment>','diffuseColor.rgb=mix(vec3(.07,.11,.028),mix(vec3(.24,.33,.08),vec3(.46,.45,.19),vR*vR),clamp(vY,0.,1.));')};
  const M=new T.InstancedMesh(g,m,N),e=new T.Matrix4();for(let i=0;i<N;i++)M.setMatrixAt(i,e.makeTranslation(rr(0,S),0,rr(0,S)));M.frustumCulled=false;M.receiveShadow=true;scene.add(M);return{mesh:M,u}}

/* ---------- water ---------- */
export function water(scene){
  const mk=(color,side)=>{const m=new T.MeshStandardMaterial({color,transparent:true,opacity:.93,roughness:.05,metalness:.05,envMapIntensity:1.25,side:side||T.FrontSide});
    m.onBeforeCompile=s=>{s.uniforms.uT=uTime;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader='uniform float uT;varying vec3 vW;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','vec2 q=vW.xz;vec3 wn=vec3(sin(q.x*1.3+uT*1.6)+sin(q.y*2.1-uT)+.5*sin(q.x*5.1+q.y*3.7+uT*2.3),0.,cos(q.y*1.7+uT*1.2)+sin(q.x*.7+q.y)+.5*cos(q.y*6.3-q.x*2.9+uT*2.));normal=normalize(normal+.035*(viewMatrix*vec4(wn,0.)).xyz);')};return m};
  for(const P of W.water){const g=new T.ShapeGeometry(new T.Shape(P.map(q=>new T.Vector2(q[0],-q[1]))));g.rotateX(-Math.PI/2);g.translate(0,LAKE,0);const e=new T.Mesh(g,mk('#243a33'));e.receiveShadow=true;scene.add(e)}
  {const p=[],ix=[],B=W.bayou;B.forEach((q,i)=>{const a=B[Math.max(0,i-1)],b=B[Math.min(B.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*13,(b[0]-a[0])/l*13];p.push(q[0]-n[0],BAY,q[1]-n[1],q[0]+n[0],BAY,q[1]+n[1]);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();scene.add(new T.Mesh(g,mk('#4a4a30',T.DoubleSide)))}
  {const g=new T.ShapeGeometry(new T.Shape(WWD.outer.map(q=>new T.Vector2(q[0],-q[1]))));g.rotateX(-Math.PI/2);g.translate(0,CANAL_Y,0);scene.add(new T.Mesh(g,mk('#101a17')))}
  const deck=[],wat=[],disc=(r,h,y,s,[x,z,a])=>{const g=new T.CylinderGeometry(r,r,h,28);g.scale(1,1,s);g.rotateY(-a);g.translate(x,y,z);return g};
  for(const q of pools){deck.push(disc(5.2,.12,.03,.8,q));wat.push(disc(3.9,.05,.1,.72,q))}
  if(deck.length){const d=new T.Mesh(mergeGeometries(deck),new T.MeshStandardMaterial({color:'#d8cfbd',map:TX.road,normalMap:TX.roadN}));d.receiveShadow=true;scene.add(d);scene.add(new T.Mesh(mergeGeometries(wat),mk('#1f9fc0')))}}

/* ---------- sky ---------- */
export const SUN=new T.Vector3(-.476,.765,.433).normalize();   // matches the sun in the sky photo
const skyMat=()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uS:{value:TX.sky},uD:{value:0},uO:{value:.5957-Math.atan2(SUN.z,SUN.x)/6.28319},uK:{value:1}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform sampler2D uS;uniform float uD;uniform float uO;uniform float uK;
  void main(){vec3 d=normalize(v);float e=acos(clamp(d.y,-1.,1.))/3.14159;vec2 q=vec2(fract(atan(d.z,d.x)/6.28319+uO),1.-min(e,.5485)/.5518);vec3 c=textureGrad(uS,q,vec2(.0002,0.),vec2(0.,.0002)).rgb;
  c=c*1.25+pow(max(c.r,max(c.g,c.b)),9.)*c*2.2;float s=max(dot(d,vec3(${SUN.x.toFixed(4)},${SUN.y.toFixed(4)},${SUN.z.toFixed(4)})),0.);c+=vec3(1.,.93,.8)*pow(s,900.)*14.*uK;
  c=mix(c,vec3(.16,.17,.18),smoothstep(.03,-.06,d.y)*.35);c=mix(vec3(.74,.80,.88),c,smoothstep(-.01,.13,d.y));c=mix(c,dot(c,vec3(.3))*vec3(.22,.26,.32)+.012,uD);
  if(uK<.5&&d.y<0.)c=vec3(.13,.14,.075);gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
export function sky(scene){const e=new T.Mesh(new T.SphereGeometry(700,32,20),skyMat());e.frustumCulled=false;e.renderOrder=5;scene.add(e);return e}
export function envLight(ren){const s=new T.Scene(),m=skyMat();m.uniforms.uK.value=.2;m.toneMapped=false;s.add(new T.Mesh(new T.SphereGeometry(50,32,20),m));const p=new T.PMREMGenerator(ren),t=p.fromScene(s,.01).texture;p.dispose();return t}
export {T,W,WWD,mergeGeometries,C};
