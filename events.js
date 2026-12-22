// Set pieces: the train (and the lever that derails it) and Danny's fireworks.
import {N,emit,quiet} from './net.js';
import {T,C,R,rr,pick,clamp,lerp,terrain,insideHouse,roofAt,TX,RAIL,X0,X1,Z0,Z1,LOW} from './gfx.js';
import {prim as P,join as M,box,cyl,sph,cone,tor,near,kick,charge,spawn,fencesNear,breakFence,debris,puff,explode} from './props.js';
let X;const std=(o)=>new T.MeshStandardMaterial(o),paint=std({vertexColors:true,roughness:.42,metalness:.35});

/* ---------- track ---------- */
const cum=[0];for(let i=1;i<RAIL.length;i++)cum.push(cum[i-1]+Math.hypot(RAIL[i][0]-RAIL[i-1][0],RAIL[i][1]-RAIL[i-1][1]));
const LEN=cum[cum.length-1];
function rawAt(s){let i=1;while(i<RAIL.length-1&&cum[i]<s)i++;const a=RAIL[i-1],b=RAIL[i],t=(s-cum[i-1])/(cum[i]-cum[i-1]);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
// smooth the corners by averaging nearby points
export function at(s){let x=0,z=0;for(let k=-3;k<=3;k++){const q=rawAt(s+k*4);x+=q[0];z+=q[1]}const a=rawAt(s+5),b=rawAt(s-5);return{x:x/7,z:z/7,yaw:Math.atan2(a[0]-b[0],a[1]-b[1])}}
const LEVER_S=(()=>{let b=0,d=1e9;for(let s=0;s<LEN;s+=1){const q=at(s);if(Math.abs(q.z+128)<d){d=Math.abs(q.z+128);b=s}}return b})();
export const lever={x:0,z:0,on:0,a:0};let arm,disc,sigs=[];
function buildTrack(scene){
  const m4=new T.Matrix4(),q=new T.Quaternion(),U=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),v=new T.Vector3(),put=(me,i,s,off,y)=>{const a=at(s);q.setFromAxisAngle(U,a.yaw);me.setMatrixAt(i,m4.compose(v.set(a.x+Math.cos(a.yaw)*off,y,a.z-Math.sin(a.yaw)*off),q,one))};
  const nt=LEN/.62|0,ties=new T.InstancedMesh(box(2.5,.16,.24),std({map:TX.bark,color:'#8a7668',roughness:.95}),nt);for(let i=0;i<nt;i++)put(ties,i,i*.62,rr(-.04,.04),.1);
  const nr=Math.ceil(LEN/2),rail=new T.InstancedMesh(box(.075,.16,2.08),std({color:'#8d8781',metalness:.9,roughness:.3}),nr*2);for(let i=0;i<nr;i++){put(rail,i*2,i*2+1,.72,.25);put(rail,i*2+1,i*2+1,-.72,.25)}
  for(const e of[ties,rail]){e.receiveShadow=e.castShadow=true;e.frustumCulled=false;scene.add(e)}
  const p=[],u=[],ix=[],n=Math.ceil(LEN/3);for(let i=0;i<=n;i++){const a=at(i*3),c=Math.cos(a.yaw),s=-Math.sin(a.yaw);[[-2.3,.02],[-1.5,.13],[1.5,.13],[2.3,.02]].forEach(([o,y],k)=>{p.push(a.x+c*o,y,a.z+s*o);u.push(k*1.3,i*2.6)});if(i)for(let k=0;k<3;k++){const b=i*4+k;ix.push(b-4,b,b-3,b-3,b,b+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const bal=new T.Mesh(g,std({map:TX.road,normalMap:TX.roadN,normalScale:new T.Vector2(3,3),color:'#77706a',side:T.DoubleSide}));bal.receiveShadow=true;scene.add(bal);
  // the lever, right behind Houdini's house
  const a=at(LEVER_S);const sd=Math.cos(a.yaw)>0?-2.9:2.9;lever.x=a.x+Math.cos(a.yaw)*sd;lever.z=a.z-Math.sin(a.yaw)*sd;const L=new T.Group();L.position.set(lever.x,0,lever.z);L.rotation.y=a.yaw;
  const base=new T.Mesh(M(P(box(.7,.22,.9),'#3a3d40',0,.11,0),P(box(.3,.3,.3),'#c8a02a',0,.3,0)),paint);L.add(base);arm=new T.Group();arm.position.y=.35;const am=new T.Mesh(M(P(cyl(.035,.045,1.25,10),'#c4281f',0,.62,0),P(sph(.09,12),'#f2f2ee',0,1.28,0)),paint);arm.add(am);L.add(arm);disc=new T.Mesh(M(P(cyl(.03,.03,1.9,8),'#777',0,.95,0),P(cyl(.3,.3,.03,20),'#38a24a',0,1.9,0,Math.PI/2)),paint);disc.position.set(-.6,0,.3);L.add(disc);L.traverse(o=>{o.castShadow=true});scene.add(L);
  // crossing signals where the track meets Wooded Way
  let xs=0,bd=1e9;for(let s=0;s<LEN;s++){const c=at(s),d=X.roadDist(c.x,c.z)[0];if(d<bd){bd=d;xs=s}}const c=at(xs);sigs.s=xs;
  for(const k of[-1,1]){const S=new T.Group();S.position.set(c.x+Math.cos(c.yaw)*3.6*k+Math.sin(c.yaw)*5.6*k,0,c.z-Math.sin(c.yaw)*3.6*k+Math.cos(c.yaw)*5.6*k);S.rotation.y=c.yaw+Math.PI/2;S.add(new T.Mesh(M(P(cyl(.06,.07,3.4,10),'#b9bcbf',0,1.7,0),P(box(1.5,.2,.04),'#f4f4f0',0,3,.06,0,0,.75),P(box(1.5,.2,.04),'#f4f4f0',0,3,.08,0,0,-.75),P(box(1.1,.1,.08),'#222',0,2.3,.05)),paint));for(const e of[-.42,.42]){const l=new T.Mesh(sph(.14,14),new T.MeshBasicMaterial({color:'#300'}));l.position.set(e,2.3,.12);S.add(l);sigs.push(l)}S.traverse(o=>{o.castShadow=true});scene.add(S)}}

/* ---------- the train ---------- */
const CL=9.1,HW=1.35,HH=3.5,cars=[];let tr={s:-60,v:15,on:false,wait:22,bell:0,horn:0,dead:0};
const bogie=z=>[-1,1].flatMap(s=>[-.62,.62].flatMap(d=>[P(cyl(.4,.4,.14,18),'#2c2b2a',s*.72,.4,z+d,0,0,Math.PI/2),P(cyl(.12,.12,.18,8),'#77736c',s*.72,.4,z+d,0,0,Math.PI/2)])).concat([P(box(1.3,.28,1.9),'#232221',0,.55,z)]);
const bed=[P(box(2.5,.28,8.2),'#2a2826',0,.92,0),P(box(.3,.22,1),'#1b1a19',0,.8,4.4),P(box(.3,.22,1),'#1b1a19',0,.8,-4.4)];
function carGeo(k){const b=[...bogie(2.8),...bogie(-2.8),...bed];
  if(k=='loco')b.push(P(box(2.1,1.7,5.4),'#1d4f8f',0,1.95,-1.2),P(box(2.55,2.35,1.9),'#1d4f8f',0,2.25,2.15),P(box(2.1,1.1,1.2),'#e8a11d',0,1.62,3.6),P(box(2.6,.16,2.1),'#e8a11d',0,3.48,2.15),P(box(2.57,.34,1.94),'#e8a11d',0,1.5,2.15),P(box(2.14,.3,5.42),'#e8a11d',0,1.5,-1.2),P(box(2.3,.7,.06),'#0d1317',0,2.85,3.12),P(box(2.6,.65,1.1),'#0d1317',0,2.85,2.2),P(cyl(.34,.34,.3,14),'#26292c',0,2.92,-.6),P(cyl(.34,.34,.3,14),'#26292c',0,2.92,-2),P(box(.4,.24,.5),'#26292c',0,2.9,-3.2),P(sph(.17,12),'#fffbe2',-.35,2.02,4.18),P(sph(.17,12),'#fffbe2',.35,2.02,4.18),P(box(2.3,.5,.2),'#c4281f',0,.75,4.35),...[-1,1].flatMap(s=>[-3.6,-2.4,-1.2,0,1].map(z=>P(cyl(.02,.02,.8,6),'#e9e9e4',s*1.2,1.5,z))));
  if(k=='box')b.push(P(box(2.55,2.4,8),'#7c2f22',0,2.25,0),P(box(2.62,2.1,1.9),'#933c2c',0,2.2,0),...Array.from({length:11},(_,i)=>P(box(2.6,2.35,.07),'#6a281d',0,2.25,-3.75+i*.75)),P(box(2.65,.12,8.1),'#4b4a48',0,3.5,0));
  if(k=='tank')b.push(P(cyl(1.18,1.18,7,28),'#c3c8cc',0,2.25,0,Math.PI/2),P(sph(1.18,22),'#c3c8cc',0,2.25,3.5,0,0,0,1,1,.4),P(sph(1.18,22),'#c3c8cc',0,2.25,-3.5,0,0,0,1,1,.4),P(cyl(.4,.4,.4,16),'#9da3a8',0,3.45,0),P(cyl(1.2,1.2,.9,28),'#c4281f',0,2.25,0,Math.PI/2));
  if(k=='flat')b.push(P(box(2.4,.1,8),'#8a6a48',0,1.1,0),...[-1,1].flatMap(s=>[-3,3].map(z=>P(box(.08,.9,.08),'#555',s*1.15,1.5,z))));
  if(k=='hop')b.push(P(box(2.5,1.7,7.8),'#3d6b4a',0,2,0),P(box(2.3,.1,7.5),'#cfe63a',0,2.86,0),...Array.from({length:60},()=>P(sph(.17,7),'#cfe63a',rr(-1,1),2.95,rr(-3.5,3.5))));
  if(k=='cab')b.push(P(box(2.4,2.1,6),'#b3271d',0,2.1,0),P(box(2.7,.14,7.2),'#4b1a14',0,3.2,0),P(box(1.7,.8,1.7),'#b3271d',0,3.6,0),P(box(1.9,.1,2),'#4b1a14',0,4.05,0),P(box(2.44,.6,.8),'#0d1317',0,2.4,1.6),P(box(2.44,.6,.8),'#0d1317',0,2.4,-1.6),P(box(1.74,.4,1.2),'#0d1317',0,3.65,0));
  return M(...b)}
const duckG=()=>M(P(sph(1.25,22),'#f7c71f',0,1.1,0,0,0,0,1,.82,1.3),P(sph(.8,20),'#f7c71f',0,2.35,.85),P(sph(.36,14),'#ea7a1a',0,2.2,1.65,0,0,0,1.1,.4,1),P(sph(.11,10),'#111',.34,2.6,1.5),P(sph(.11,10),'#111',-.34,2.6,1.5),P(cone(.5,1,12),'#f7c71f',0,1.6,-1.5,-.9));
const flingers=[];
function buildTrain(scene){['loco','box','tank','flat','hop','cab'].forEach((k,i)=>{const g=new T.Group();g.rotation.order='YXZ';const m=new T.Mesh(carGeo(k),paint);m.castShadow=m.receiveShadow=true;g.add(m);if(k=='flat'){const d=new T.Mesh(duckG(),std({vertexColors:true,roughness:.3}));d.position.y=1.15;d.castShadow=true;g.add(d);g.duck=d}g.visible=false;scene.add(g);cars.push({k,i,g,x:0,y:0,z:0,yaw:0,st:'rail',vx:0,vy:0,vz:0})})}
function resetTrain(){for(const c of cars){c.st='rail';c.g.rotation.set(0,0,0);c.g.scale.setScalar(1);c.t=0;if(c.g.duck)c.g.duck.visible=true}tr.on=true;tr.s=lever.on?LEVER_S-165:-8;tr.v=17;tr.bell=0;tr.dead=0;X.sfx('horn')}
export function pullLever(){if(lever.on)return X.hint('Already pulled. Here it comes…'),true;lever.on=1;lever.mine=!N.mute;emit('LV');X.sfx('metal');X.sfx('spring');X.fine(120,'Railroad tampering');X.banner(tr.on&&tr.s<LEVER_S?'Track switched. Stand back!':'Track switched. Next train is on its way…');if(!tr.on&&!tr.dead)tr.wait=Math.min(tr.wait,1.5);return true}
export function derail(from=0){if(tr.dead)return;tr.dead=1;tr.net=N.mute;emit('DR',from,+tr.s.toFixed(1));tr.on=false;X.banner('DERAILED!','rage');X.task('train');X.slowmo();X.sfx('boom');X.sfx('horn');const side=R()<.5?-1:1;
  cars.forEach(c=>{const wait=Math.abs(c.i-from)*.16;c.wait=wait;c.st='going';c.side=(c.i%2?1:-1)*side})}
function launch(c){const y=c.yaw,v=tr.v*rr(.85,1.25),l=rr(4,10)*c.side;c.st='off';c.y=.1;c.vx=Math.sin(y)*v+Math.cos(y)*l;c.vz=Math.cos(y)*v-Math.sin(y)*l;c.vy=rr(6,12);c.wr=rr(1.4,3)*-c.side;c.wy=rr(-1.2,1.2);c.wp=rr(-.6,.6);c.roll=0;c.t=0;X.fine(2500,'Train car '+(c.i+1)+' off the rails');X.shake(.9,c.x,c.z);X.sfx('clatter',c);X.sfx('thud',c);puff(c.x,1,c.z,1.2,8,'#cfc4ae',6);
  const at2=(k,n,s=1)=>{for(let i=0;i<n;i++){const b=spawn(k,c.x+rr(-2,2),c.z+rr(-2,2),rr(0,6),2.6);if(!b.dead){b.paid=1;kick(b,c.vx*rr(.2,.9)+rr(-6,6),rr(5,12),c.vz*rr(.2,.9)+rr(-6,6),s)}}};
  if(c.k=='hop')at2('tennis',34);if(c.k=='box'){at2('tort',9);at2('treat',9);at2('cereal',9)}
  if(c.k=='tank'){X.say({x:c.x,y:3,z:c.z},'(it was salsa)',3);for(let i=0;i<90;i++)debris(c.x+rr(-2,2),rr(1,3),c.z+rr(-2,2),rr(-9,9),rr(4,13),rr(-9,9),rr(.08,.3),pick(['#b8271a','#d8432a','#8f1c12']),3,1)}
  if(c.g.duck&&c.g.duck.visible){c.g.duck.visible=false;const d=new T.Mesh(c.g.duck.geometry,c.g.duck.material);d.castShadow=true;X.scene.add(d);flingers.push({g:d,x:c.x,y:2,z:c.z,vx:c.vx*1.1,vy:15,vz:c.vz*1.1,wx:rr(-3,3),wz:rr(-3,3),t:26})}}
function stepTrain(dt){
  if(!tr.on&&!tr.dead){tr.wait-=dt;if(tr.wait<=0)resetTrain()}
  if(tr.dead){tr.dead+=dt;if(tr.dead>52){for(const c of cars){if(c.g.visible)puff(c.x,1,c.z,2,6,'#fff',5);c.g.visible=false}tr.dead=0;tr.wait=18;lever.on=0}}
  if(tr.on){const s0=tr.s;tr.s+=tr.v*dt;if(lever.on&&s0<LEVER_S&&tr.s>=LEVER_S){if(!N.on||lever.mine)derail(0)}else if(tr.s-6*CL>LEN+6){tr.on=false;lever.on=0;tr.wait=30;for(const c of cars)c.g.visible=false}
    const h=cars[0];if(Math.abs(tr.s-LEVER_S+50)<.3||Math.abs(tr.s-sigs.s+45)<.3)X.sfx('horn',h);tr.bell-=dt;if(tr.bell<0){tr.bell=.42;if(Math.abs(tr.s-sigs.s)<75)X.sfx('bell',{x:sigs[0].parent.position.x,z:sigs[0].parent.position.z});X.sfx('chug',h)}}
  const act=tr.on&&Math.abs(tr.s-30-sigs.s)<85;sigs.forEach((l,i)=>l.material.color.setRGB(act&&(Math.floor(X.time()*2.4)+i)%2?4:.12,0,0));
  lever.a=lerp(lever.a,lever.on?.9:-.7,Math.min(1,dt*9));arm.rotation.x=lever.a;disc.rotation.y=lerp(disc.rotation.y,lever.on?Math.PI/2:0,Math.min(1,dt*6));
  for(const c of cars){c.dx=c.dz=0;if(c.st=='rail'||c.st=='going'){if(!tr.on&&c.st=='rail'){c.g.visible=false;continue}if(c.st=='going')c.wait-=dt;const s=(c.gs=(c.st=='going'?c.gs+tr.v*dt:tr.s-c.i*CL));c.g.visible=s>-4&&s<LEN+4;const a=at(clamp(s,0,LEN));c.dx=a.x-c.x;c.dz=a.z-c.z;c.x=a.x;c.z=a.z;c.yaw=a.yaw;c.y=.13;c.g.position.set(c.x,c.y+Math.sin(X.time()*17+c.i)*.012,c.z);c.g.rotation.set(0,c.yaw,Math.sin(X.time()*5+c.i)*.006);if(!c.g.visible){if(c.st=='going')c.st='rail';continue}if(c.st=='going'&&c.wait<=0){launch(c);continue}
      plow(c,Math.sin(c.yaw)*tr.v,Math.cos(c.yaw)*tr.v)}
    else if(c.st=='off'){c.t+=dt;const sp=Math.hypot(c.vx,c.vz);if(sp<.2&&c.rest)continue;c.vy-=21*dt;c.x=clamp(c.x+c.vx*dt,X0+4,X1-4);c.z=clamp(c.z+c.vz*dt,Z0+4,Z1-4);c.y+=c.vy*dt;c.roll=clamp(c.roll+c.wr*dt,-1.62,1.62);c.yaw+=c.wy*dt;const g=terrain(c.x,c.z)+Math.abs(Math.sin(c.roll))*1.2;
      if(c.y<g){c.y=g;if(c.vy<-4){X.sfx('clatter',c);X.sfx('thud',c);X.shake(.6,c.x,c.z);puff(c.x,.4,c.z,1.2,6,'#cfc4ae',5);c.vy*=-.32}else{c.vy=0;c.rest=1}const f=Math.exp(-dt*.95);c.vx*=f;c.vz*=f;c.wy*=f;if(Math.abs(c.roll)<1.6)c.wr=(c.roll<0?-1:1)*2.4;if(sp>3&&R()<dt*50)debris(c.x+rr(-1,1),.2,c.z+rr(-3,3),rr(-5,5),rr(2,7),rr(-5,5),.05,pick(['#ffd27a','#ff9a3c','#fff2c0']),.6)}
      const h=insideHouse(c.x,c.z,1.2);if(h&&sp>2.5&&c.y<4.5){X.smash(h,Math.atan2(c.vx,c.vz));c.vx*=.62;c.vz*=.62}
      if(sp>1.5)plow(c,c.vx,c.vz);c.g.position.set(c.x,c.y,c.z);c.g.rotation.set(0,c.yaw,c.roll)}}
  for(let i=flingers.length-1;i>=0;i--){const f=flingers[i];f.t-=dt;f.vy-=17*dt;f.x=clamp(f.x+f.vx*dt,X0+3,X1-3);f.y+=f.vy*dt;f.z=clamp(f.z+f.vz*dt,Z0+3,Z1-3);const g=Math.max(terrain(f.x,f.z),roofAt(f.x,f.z,f.y+1));if(f.y<g){f.y=g;if(f.vy<-3){f.vy*=-.72;X.sfx('squeak',f);X.shake(.3,f.x,f.z);for(const n of X.npcs)if(Math.hypot(n.x-f.x,n.z-f.z)<2.4)n.knock(f.vx,7,f.vz)}else f.vy=0;f.vx*=.86;f.vz*=.86;f.wx*=.7;f.wz*=.7}const h=insideHouse(f.x,f.z,.8);if(h&&f.y<3){f.vx*=-.8;f.vz*=-.8;f.x+=f.vx*dt*3;f.z+=f.vz*dt*3}f.g.position.set(f.x,f.y,f.z);f.g.rotation.x+=f.wx*dt;f.g.rotation.z+=f.wz*dt;if(f.t<.6)f.g.scale.setScalar(Math.max(.01,f.t/.6));if(f.t<=0){X.scene.remove(f.g);flingers.splice(i,1)}}}
const loc=(c,x,z)=>{const dx=x-c.x,dz=z-c.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw);return[dx*k-dz*s,dx*s+dz*k]};
function plow(c,vx,vz){near(c.x,c.z,5.4,b=>{if(b.held)return;const[a,l]=loc(c,b.x,b.z);if(Math.abs(a)<HW+b.K.r&&Math.abs(l)<4.4+b.K.r&&b.y<3.4){b.drv=null;const m=1/Math.pow(b.K.m,.3);kick(b,vx*1.1*m+rr(-5,5),rr(4,10)*m,vz*1.1*m+rr(-5,5));charge(b,'train')}});
  for(const n of X.npcs)if(!n.down&&!n.away){const[a,l]=loc(c,n.x,n.z);if(Math.abs(a)<HW+.4&&Math.abs(l)<4.7&&n.y<3)n.knock(vx*.8+rr(-5,5),10,vz*.8+rr(-5,5))}
  if(c.st=='off')fencesNear(c.x,c.z,3,f=>breakFence(f,vx*.6,vz*.6))}
/* called for each player after they move */
export function playerTrain(p,dt){const D=p.D,r=.4*D.scale;for(const c of cars){if(!c.g.visible)continue;const[a,l]=loc(c,D.x,D.z);if(Math.abs(a)>HW+r||Math.abs(l)>4.3+r)continue;const off=c.st=='off',top=off?1.2+Math.abs(Math.cos(c.roll))*2.4+c.y*.5:HH+.05;
    if(D.rage>0){if(!off&&c.st=='rail'){derail(c.i);X.shake(1)}else if(off&&!(c.kt>X.time())){c.kt=X.time()+.6;c.vx=Math.sin(D.yaw)*19;c.vz=Math.cos(D.yaw)*19;c.vy=9;c.rest=0;X.sfx('metal',c)}return}
    if(D.y>=top-.75&&D.vy<=.5){D.y=top;D.vy=0;D.ground=true;D.jumps=0;D.x+=c.dx;D.z+=c.dz;D.riding=X.time();return}
    if(D.y<top-.4){const s=a>=0?1:-1,q=HW+r-Math.abs(a);D.x+=Math.cos(c.yaw)*s*q;D.z-=Math.sin(c.yaw)*s*q;if(!off&&!(D.bonkT>X.time())){D.bonkT=X.time()+1.2;D.vx=Math.cos(c.yaw)*s*12+Math.sin(c.yaw)*8;D.vz=-Math.sin(c.yaw)*s*12+Math.cos(c.yaw)*8;D.vy=9;D.ground=false;X.sfx('bonk');X.sfx('metal');X.shake(.7);puff(D.x,D.y+1,D.z,.4,6,'#fff');X.fine(80,'Lost to a train')}}}}
export const allCars=cars;
export function takeCar(c){if(!c.g.visible||c.st=='ball')return null;if(c.st=='rail')derail(c.i);const m=c.g.clone();m.position.set(0,0,0);m.rotation.set(0,c.yaw,0);m.visible=true;c.st='ball';c.g.visible=false;X.fine(40000,'Train car, off the rails for good');X.sfx('metal',c);return{m:new T.Group().add(m),x:c.x,z:c.z,rad:5.2,h:3.6}}
export const trainCars=()=>tr.on?cars.filter(c=>c.g.visible&&c.st=='rail'):[];

/* ---------- sparks (fireworks) ---------- */
const SN=LOW?1400:3600,sp=[];let pts,si=0,flash;
function buildSparks(scene){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(SN*3).fill(-99),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(SN*3),3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,255,255,.6)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);pts=new T.Points(g,new T.PointsMaterial({size:.42,map:new T.CanvasTexture(c),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));pts.frustumCulled=false;scene.add(pts);for(let i=0;i<SN;i++)sp.push({l:0});if(!LOW){flash=new T.PointLight('#fff',0,60,1.6);scene.add(flash)}}
function spark(x,y,z,vx,vy,vz,c,l,g=5){const i=si=(si+1)%SN;Object.assign(sp[i],{x,y,z,vx,vy,vz,c,l,m:l,g})}
function stepSparks(dt){const P=pts.geometry.attributes.position,K=pts.geometry.attributes.color;for(let i=0;i<SN;i++){const s=sp[i];if(s.l<=0)continue;s.l-=dt;const f=Math.exp(-dt*1.5);s.vx*=f;s.vy=s.vy*f-s.g*dt;s.vz*=f;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;const k=s.l<=0?0:Math.min(1,s.l/s.m*1.6)*(s.l<.4&&R()<.4?.2:1)*2.4;P.setXYZ(i,s.x,s.l<=0?-99:s.y,s.z);K.setXYZ(i,s.c.r*k,s.c.g*k,s.c.b*k)}P.needsUpdate=K.needsUpdate=true;if(flash)flash.intensity*=Math.exp(-dt*7)}

/* ---------- Danny ---------- */
export const danny={x:-7,z:-127,ready:false,show:0,dark:0,wait:0,n:null};const lit=[],rockets=[],COL=['#ff4a3a','#ffc23a','#4aff78','#4ab4ff','#d25aff','#ff7ad0','#ffffff'].map(C);
function stockDanny(){danny.ready=true;danny.show=0;for(let i=0;i<8;i++){const a=i*.8;spawn('fw',danny.x+Math.cos(a)*(1.3+(i%3)*.7),danny.z+Math.sin(a)*(1.3+(i%3)*.7),rr(0,6))}}
export function litBox(b){if(!danny.ready&&!danny.show)return;lit.push({b,t:9,n:0,x:b.x,y:b.y,z:b.z});X.sfx('fuse',b);if(!danny.show){danny.net=N.mute;emit('FW');danny.show=26;danny.ready=false;X.banner('Fireworks! Everywhere!','rage');X.task('fw');X.fine(2000,'Unlicensed fireworks show');X.say(danny.n,'NOT YET! NOT YET! NOT YET!',4,'loud');danny.n.scare();near(danny.x,danny.z,9,q=>{if(q.K.fw&&q!==b)X.later(rr(.6,5),()=>{if(!q.dead){kick(q,rr(-5,5),rr(5,10),rr(-5,5),2);charge(q,'chain')}})})}}
function rocket(o){const wild=R()<.5,a=rr(0,6.283),v=wild?rr(12,21):rr(1,6);rockets.push({x:o.x,y:o.y+.4,z:o.z,vx:Math.sin(a)*v,vy:wild?rr(3,9):rr(22,31),vz:Math.cos(a)*v,t:wild?rr(.9,2.1):rr(.9,1.35),wild,cu:rr(-4,4),c:pick(COL)});X.sfx('whistle',o,.8)}
function burst(r){const n=LOW?46:110,s=rr(7,13),c2=pick(COL);for(let i=0;i<n;i++){const u=rr(-1,1),a=rr(0,6.283),q=Math.sqrt(1-u*u),v=s*rr(.75,1.05);spark(r.x,r.y,r.z,Math.cos(a)*q*v,u*v+2,Math.sin(a)*q*v,i%3?r.c:c2,rr(.8,1.7))}X.sfx('pow',r);if(flash){flash.position.set(r.x,r.y+1,r.z);flash.color.copy(r.c);flash.intensity=420}
  if(r.y<7){X.shake(.35,r.x,r.z);near(r.x,r.z,4.5,b=>{const dx=b.x-r.x,dz=b.z-r.z,d=Math.hypot(dx,dz)||1;if(d<4.5){const f=8*(1-d/4.5)/Math.sqrt(b.K.m+.3);kick(b,dx/d*f,f,dz/d*f);charge(b,'boom')}});fencesNear(r.x,r.z,2,f=>breakFence(f,rr(-5,5),rr(-5,5)));for(const n of X.npcs){const d=Math.hypot(n.x-r.x,n.z-r.z);if(d<2.6)n.knock((n.x-r.x)*3,8,(n.z-r.z)*3);else if(d<11)n.scare()}for(const p of X.P){const D=p.D,d=Math.hypot(D.x-r.x,D.z-r.z);if(d<3&&!(D.rage>0)){D.vx+=(D.x-r.x)/d*9;D.vz+=(D.z-r.z)/d*9;D.vy=8;D.ground=false}}}}
function stepDanny(dt){const n=danny.n;danny.wait-=dt;if(danny.show>0){danny.show-=dt;if(danny.show<=0){danny.wait=70;danny.net=0}}else if(!danny.ready&&danny.wait<=0){stockDanny();if(X.time()>4){X.banner('Danny\'s setting up fireworks','task');X.say(n,'Okay, NOBODY touch anything.',4)}}
  danny.dark=lerp(danny.dark,danny.show>0?1:0,Math.min(1,dt*.9));
  if(danny.ready&&X.nearest(n)<16&&!(danny.sayT>X.time())){danny.sayT=X.time()+9;X.say(n,pick(['Careful! These are the good ones.','I got these in Louisiana.','Houdini, buddy, stay back.','My wife said "just a few".','Do NOT sniff the crates.']),3.2)}
  for(let i=lit.length-1;i>=0;i--){const l=lit[i];l.t-=dt;l.n-=dt;if(!l.b.dead){l.x=l.b.x;l.y=l.b.y;l.z=l.b.z}if(R()<dt*70)spark(l.x,l.y+.3,l.z,rr(-2,2),rr(2,6),rr(-2,2),COL[1],.5);if(l.n<=0){l.n=rr(.16,.5);rocket(l);if(!l.b.dead&&R()<.4)kick(l.b,rr(-3,3),rr(2,5),rr(-3,3))}if(l.t<=0){if(!l.b.dead){puff(l.x,l.y,l.z,.5,5,'#ddd');X.remove(l.b)}lit.splice(i,1)}}
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t-=dt;if(r.wild){const a=r.cu*dt,c=Math.cos(a),s=Math.sin(a),x=r.vx;r.vx=x*c-r.vz*s;r.vz=x*s+r.vz*c;r.vy-=5*dt}else r.vy-=7*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;for(let k=0;k<2;k++)spark(r.x,r.y,r.z,rr(-1,1),rr(-1,1),rr(-1,1),COL[1],rr(.25,.6),2);const g=terrain(r.x,r.z);if(r.y<g+.3){r.y=g+.3;r.vy=Math.abs(r.vy)*.5+1}if(r.t<=0||r.y<7&&r.wild&&insideHouse(r.x,r.z)&&r.y<Math.max(3,roofAt(r.x,r.z,99))){burst(r);rockets.splice(i,1)}}}

export function initEvents(x,scene){X=x;{const a=at(4),g=new T.Group();g.position.set(a.x,0,a.z);g.rotation.y=a.yaw;const add=(e,m,x,y,z)=>{const q=new T.Mesh(e,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q)},c=std({map:TX.stone,normalMap:TX.stoneN,roughness:.9});for(const s of[-1,1])add(box(1.6,5.4,9),c,s*2.9,2.7,-3);add(box(7.4,1.6,9),c,0,5.8,-3);add(box(4.4,5.2,.3),std({color:'#050505',roughness:1}),0,2.6,-6);scene.add(g)}X.scene=scene;buildTrack(scene);buildTrain(scene);buildSparks(scene)}
/* online: the first player in the room keeps the timetable */
export const trainState=()=>[tr.on?1:0,+tr.s.toFixed(1),+tr.wait.toFixed(1),tr.dead?1:0];
export function setTrain([on,s,w,dead]){if(tr.dead||dead)return;if(on&&!tr.on)quiet(resetTrain);if(!on&&tr.on){tr.on=false;for(const c of cars)c.g.visible=false}tr.wait=w;if(on&&Math.abs(tr.s-s)>4)tr.s=s}
export function netDerail(from,s){if(tr.dead)return;if(!tr.on)quiet(resetTrain);tr.s=s;quiet(()=>derail(from))}
export function netShow(){const b=danny.ready&&!danny.show&&[...function*(){const l=[];near(danny.x,danny.z,9,q=>{if(q.K.fw&&!q.dead)l.push(q)});yield*l}()][0];if(b)quiet(()=>charge(b,'net'))}
export function stepEvents(dt){if(tr.dead&&tr.net)quiet(()=>stepTrain(dt),1);else stepTrain(dt);if(danny.net)quiet(()=>stepDanny(dt));else stepDanny(dt);stepSparks(dt)}
