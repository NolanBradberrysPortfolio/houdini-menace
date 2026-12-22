// The wild green cheeks of Tustin: hop on one and the whole flock comes along.
import {emit,N} from './net.js';
import {T,R,rr,pick,clamp,lerp,LOW,X0,X1,Z0,Z1,terrain,waterAt,insideHouse,roofAt} from './gfx.js';
import {prim as P,join as M,box,sph,cone,near,kick,charge,debris} from './props.js';
import {mounts,rideThis,steer,ang} from './wild.js';
import {START} from './california.js';
let X;const HP=Math.hypot,vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}),mesh=g=>{const e=new T.Mesh(g,vm);e.castShadow=true;return e},SC=1.15,NB=7;
const birds=[],bombs=[],splats=[];let geo,splatG,splatM,bombG,said=0;
const HOME=[[-5.5,1.2],[-8,-2],[-6.5,-2.6],[-10.5,1.6],[-12.5,-.6],[-4,-1.6],[-15,1.2]];
const floor=(x,z,y=99)=>Math.max(terrain(x,z),waterAt(x,z)+.15,roofAt(x,z,y));

/* real green cheek colors: gray-brown cap and scalloped breast, green cheeks and back, maroon belly and tail, blue flight feathers */
function shapes(){const G='#4f9636',G2='#6bb545',H='#4b423b',BR='#9a937c',MR='#7d2a2a',BL='#2f6fae';
  const body=M(P(sph(1,18),G,0,.64,-.05,.25,0,0,.42,.42,.74),P(sph(1,16),BR,0,.66,.3,0,0,0,.37,.4,.42),...Array.from({length:15},(_,i)=>P(sph(1,6),'#c9c2a2',((i%5)-2)*.13,.86-Math.floor(i/5)*.13,.655-Math.abs(i%5-2)*.035-Math.floor(i/5)*.012,0,0,0,.055,.018,.03)),P(sph(1,14),MR,0,.43,.05,0,0,0,.27,.22,.36),P(sph(1,12),'#4c86a8',0,1.0,.33,0,0,0,.27,.1,.25),
    ...[-2,-1,0,1,2].map(i=>P(box(.13,.035,1.15-Math.abs(i)*.14),i%2?MR:'#93383a',i*.075,.5-Math.abs(i)*.01,-1.1+Math.abs(i)*.06,.16,i*-.05,0)),...[-1,1].flatMap(s=>[P(box(.07,.26,.07),'#8b837c',s*.16,.14,.05),P(box(.18,.05,.3),'#8b837c',s*.16,.03,.1)]));
  const head=M(P(sph(1,18),H,0,.12,.06,0,0,0,.31,.31,.34),...[-1,1].flatMap(s=>[P(sph(1,14),G2,s*.17,.03,.12,0,0,0,.18,.18,.22),P(sph(1,12),'#f3efe6',s*.265,.16,.19,0,s*1.1,0,.09,.09,.045),P(sph(1,10),'#0d0b0a',s*.29,.16,.205,0,s*1.1,0,.055,.055,.035)]),P(sph(1,12),'#d8c9ba',0,.14,.36,0,0,0,.1,.06,.06),P(sph(1,14),'#37322f',0,.03,.4,0,0,0,.12,.17,.14),P(cone(.09,.24,10),'#37322f',0,-.12,.49,Math.PI-.25),P(sph(1,10),'#37322f',0,-.1,.34,0,0,0,.09,.07,.1));
  const wing=s=>M(P(sph(1,14),G,s*.34,.02,.04,0,0,0,.42,.07,.3),P(sph(1,12),G2,s*.2,.05,.14,0,0,0,.24,.05,.14),...Array.from({length:8},(_,i)=>P(box(.17,.025,.62-i*.02),i<5?BL:G,s*(1.12-i*.125),0,-.2-i*.012+(i==0?.06:0),0,s*(-.55+i*.075),0)));
  geo={body,head,w:[wing(-1),wing(1)]}}
function model(){if(!geo)shapes();const g=new T.Group();g.rotation.order='YXZ';g.add(mesh(geo.body));const head=new T.Group();head.position.set(0,1.02,.5);head.add(mesh(geo.head));g.add(head);const w=[-1,1].map((s,i)=>{const q=new T.Group();q.rotation.order='YZX';q.position.set(s*.3,.86,.12);q.add(mesh(geo.w[i]));g.add(q);return q});g.scale.setScalar(SC);X.scene.add(g);return{g,head,w}}
function pose(m,b,dt){const air=b.air,s=X.time(),up=(b.vy||0)>1;b.ph=(b.ph||0)+dt*(air?9+(up?9:0)+(b.v||0)*.12:0);b.fold=lerp(b.fold??1,air?0:1,Math.min(1,dt*7));const f=Math.sin(b.ph)*(up||(b.v||0)<14?.85:.42);
  m.w.forEach((q,i)=>{const k=i?1:-1;q.rotation.set(-1.15*b.fold,k*b.fold*1.36,k*lerp(f+.12,-.1,b.fold))});
  m.g.position.set(b.x,b.y+(air?Math.sin(b.ph)*-.05:Math.abs(Math.sin(s*(b.dance?9:2.2)+b.k))*(b.dance?.16:.02)),b.z);m.g.rotation.set(air?clamp(-(b.vy||0)*.03,-.45,.45)+.12:0,b.yaw,b.bank||0);
  m.head.rotation.set(Math.sin(s*3.1+b.k*2)*.12+(b.dance?Math.sin(s*9+b.k)*.35:0),Math.sin(s*.9+b.k*1.7)*.5*b.fold,Math.sin(s*.7+b.k*3)*.3*b.fold)}
const chat=['SNACK? SNACK. SNACK!','Step up! STEP UP!','Pretty bird! PRETTY BIRD!','*microwave noises*','BEEP. BEEP. BEEP.','Whatcha doin?','I bite!','Good boy! GOOD BOY!'];

/* ---------- riding ---------- */
function hopOn(p,b){rideThis(p,b,11);b.st='ride';b.y=Math.max(b.y,floor(b.x,b.z,b.y+1));b.v=0;b.vy=7;b.air=1;b.dance=0;for(const q of birds)if(q!==b&&q.st!='ride'){q.st='flock';q.lead=b}
  X.sfx('squawk',b);X.sfx('spring',b);X.task('parrot');X.fine(900,'Unlicensed bird taxi');X.banner('PARROT TAXI!','task');X.hint(LOW?'Hold Jump: flap up. Bark: drop a surprise. Flop: hop off':'Hold Space: flap up. Shift: fast. F: drop a surprise. R: hop off')}
function ride(p,dt){const D=p.D,[ax,az]=steer(p),m=HP(ax,az),run=p.inp.run,b=this,old=b.yaw;if(m>.1)b.yaw+=ang(Math.atan2(ax,az),b.yaw)*Math.min(1,dt*3.6);b.bank=lerp(b.bank||0,clamp(-ang(b.yaw,old)/Math.max(dt,.001)*.22,-.6,.6),Math.min(1,dt*5));
  b.v=lerp(b.v,m*(b.air?run?31:19:run?9:5),Math.min(1,dt*(m>.1?1.9:1.3)));b.vy=lerp(b.vy,p.inp.jh?11:b.air?-2.6:0,Math.min(1,dt*3.4));const s=Math.sin(b.yaw),c=Math.cos(b.yaw);
  const nx=b.x+s*1.5,nz=b.z+c*1.5,h=b.v>1?insideHouse(nx,nz,.3):null;   // slow: flutter up the wall. Fast: go through it
  if(h&&roofAt(nx,nz,99)>b.y+.8){if(run&&b.v>17){X.smash(h,b.yaw);b.v*=.55;feathers(b,16);X.shake(.5);X.sfx('squawk',b)}else{b.v*=Math.exp(-dt*9);b.vy=Math.max(b.vy,8)}}
  b.x=clamp(b.x+s*b.v*dt,X0+4,X1-4);b.z=clamp(b.z+c*b.v*dt,Z0+4,Z1-4);b.y=Math.min(72,b.y+b.vy*dt);const f=floor(b.x,b.z,b.y+1.2);
  if(b.y<=f+.02){b.y=f;if(b.vy<0)b.vy=0;b.air=0}else if(b.y>f+.15)b.air=1;if(p.inp.jh)b.air=1;
  if(b.v>13)near(b.x,b.z,2.4,o=>{if(!o.held&&HP(o.x-b.x,o.z-b.z)<1.2+o.K.r&&Math.abs(o.y-b.y)<1.6){const k=Math.sqrt(o.K.m+.3);kick(o,s*b.v*.7/k,4/k,c*b.v*.7/k);charge(o,'parrot')}});
  if(b.v>9)for(const n of X.npcs)if(!n.down&&!n.away&&!n.stuck&&HP(n.x-b.x,n.z-b.z)<1.5&&Math.abs(n.y+1-b.y)<1.8)n.knock(s*9,6,c*9);
  if((p.tap.bark||p.tap.grab||p.tap.hook)&&!(b.cd>X.time())){b.cd=X.time()+.4;bomb(b.x-s*.8,b.y+.2,b.z-c*.8,s*b.v,c*b.v,1);emit('PB',...[b.x,b.y,b.z,s*b.v,c*b.v].map(Math.round));let i=0;for(const q of birds)if(q.st=='flock'&&q.lead===b)X.later(.09*++i,()=>bomb(q.x,q.y,q.z,s*b.v,c*b.v,1));X.sfx('raspberry',b);if(R()<.4)X.sfx('squawk',b)}
  if(b.v>22&&R()<dt*4)X.sfx('wind',b,.4);if(R()<dt*(b.v>24?3:.6))feathers(b,1);
  Object.assign(D,{x:b.x-s*.12,z:b.z-c*.12,y:b.y+.92*SC,yaw:b.yaw,vx:0,vz:0,vy:0,ground:true,swim:false,sit:1,camD:9.5+b.v*.16})}
function feathers(b,n){for(let i=0;i<n;i++)debris(b.x+rr(-.6,.6),b.y+rr(.4,1.3),b.z+rr(-.6,.6),rr(-3,3),rr(1,5),rr(-3,3),[.05,.015,.2],pick(['#4f9636','#6bb545','#2f6fae','#7d2a2a']),2.4)}

/* ---------- surprises from above ---------- */
function bomb(x,y,z,vx,vz,own){if(bombs.length>40)return;bombG=bombG||M(P(sph(.16,8),'#f3f1e6'),P(sph(.09,6),'#6f7d3a',.05,.08,.03));const m=mesh(bombG);X.scene.add(m);bombs.push({m,x,y,z,vx:vx*.85,vy:-2,vz:vz*.85,own})}
function splat(o,f){if(!splatG){splatG=new T.CircleGeometry(1,14).rotateX(-Math.PI/2);const q=splatG.attributes.position;for(let k=1;k<q.count-1;k++){const w=.72+.4*Math.sin(k*2.4);q.setX(k,q.getX(k)*w);q.setZ(k,q.getZ(k)*w)}q.setXYZ(q.count-1,q.getX(1),0,q.getZ(1));splatM=new T.MeshStandardMaterial({color:'#f0eee2',roughness:.35})}
  const s=new T.Mesh(splatG,splatM),k=rr(.5,.95);s.position.set(o.x,f+.07+rr(0,.02),o.z);s.rotation.y=rr(0,6);s.scale.set(k,1,k);X.scene.add(s);splats.push(s);if(splats.length>36)X.scene.remove(splats.shift());for(let q=0;q<7;q++)debris(o.x,f+.2,o.z,rr(-4,4),rr(1,5),rr(-4,4),rr(.05,.13),'#f3f1e6',1,1);if(R()<.5)X.sfx('splash',o,.4)}
function stepBombs(dt){for(let i=bombs.length-1;i>=0;i--){const o=bombs[i];o.vy-=20*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.m.position.set(o.x,o.y,o.z);o.m.scale.set(1,clamp(1-o.vy*.03,1,1.8),1);const f=floor(o.x,o.z,o.y+1.2);if(o.y>f+.1)continue;X.scene.remove(o.m);bombs.splice(i,1);splat(o,f);if(!o.own)continue;let n=0;
    near(o.x,o.z,3,b=>{if(!b.held&&HP(b.x-o.x,b.z-o.z)<1.2+b.K.r&&Math.abs(b.y-f)<2.6){n++;if(b.K.car){b.al=8;X.sfx('alarm',b,.6)}else kick(b,rr(-2,2),3/Math.sqrt(b.K.m+.3),rr(-2,2));charge(b,'parrot')}});
    for(const q of X.npcs)if(!q.away&&!q.down&&!q.stuck&&HP(q.x-o.x,q.z-o.z)<2.1){n++;q.knock(rr(-3,3),5,rr(-3,3));X.say(q,pick(['IS THAT MAYO?!','My good hat!','That is supposed to be LUCKY?!','It got in my LATTE!','Direct hit… respect.']),2.6,'loud')}
    if(n){X.task('poop',n);X.fine(250*n,'Special delivery')}}}

/* ---------- the flock ---------- */
function goTo(b,x,z,sp,dt){const y=floor(x,z),dx=x-b.x,dz=z-b.z,d=HP(dx,dz)||.001,v=Math.min(sp,d*2+1.5);if(d<.25&&b.y-y<.3){b.y=y;b.air=0;b.v=b.vy=0;return true}
  b.air=1;b.v=v;b.yaw+=ang(Math.atan2(dx,dz),b.yaw)*Math.min(1,dt*5);const k=Math.min(d,v*dt)/d;b.x+=dx*k;b.z+=dz*k;b.vy=clamp((y+Math.min(9,d*.42)-b.y)*2.4,-11,9);b.y=Math.max(b.y+b.vy*dt,d<4?y:-3);return false}
function stepBird(b,dt){const t=X.time();
  if(b.st=='ride'){if(!b.p)settle(b)}
  else if(b.st=='flock'){const l=b.lead;if(!l||l.st!='ride'){settle(b);return}const r=Math.ceil(b.slot/2),s=b.slot%2?1:-1,sn=Math.sin(l.yaw),c=Math.cos(l.yaw),tx=l.x-sn*(r*1.5-.6)+c*s*r*2.7,tz=l.z-c*(r*1.5-.6)-sn*s*r*2.7,ty=Math.max(l.y+.5+Math.sin(t*1.7+b.k)*.5,floor(tx,tz)+.8),q=1-Math.exp(-dt*3.2),ox=b.x,oz=b.z,oy=b.y;
    b.x+=sn*(l.v||0)*dt;b.z+=c*(l.v||0)*dt;b.x=lerp(b.x,tx,q);b.z=lerp(b.z,tz,q);b.y=lerp(b.y,ty,q);b.vy=(b.y-oy)/Math.max(dt,.001);b.v=HP(b.x-ox,b.z-oz)/Math.max(dt,.001);b.air=1;b.yaw+=ang(b.v>2?Math.atan2(b.x-ox,b.z-oz):l.yaw,b.yaw)*Math.min(1,dt*6);b.bank=(l.bank||0)*.8;if(R()<dt*.12)X.sfx('squawk',b,.5)}
  else if(b.st=='go'){b.bank=0;if(goTo(b,b.tx,b.tz,24,dt)){b.st='sit';b.hop=t+rr(4,14)}}
  else{const d=X.nearest(b),D=X.P.reduce((a,q)=>HP(a.D.x-b.x,a.D.z-b.z)<=HP(q.D.x-b.x,q.D.z-b.z)?a:q).D;b.dance=d<16&&Math.sin(t*.23+b.k*.4)>.35;if(d<18)b.yaw+=ang(Math.atan2(D.x-b.x,D.z-b.z),b.yaw)*Math.min(1,dt*2);
    b.y=lerp(b.y,floor(b.x,b.z,b.y+.6),Math.min(1,dt*8));   // the roof they sat on can go away
    if(d<13&&t>said){said=t+rr(3.5,6.5);X.say({x:b.x,y:b.y,z:b.z,h:1.9},pick(chat),2.4);X.sfx('squawk',b,.8)}
    if(t>b.hop){b.hop=t+rr(6,16);const x=b.x+rr(-2.2,2.2),z=b.z+rr(-2.2,2.2);if(HP(D.x-x,D.z-z)>2&&Math.abs(floor(x,z)-b.y)<1.5){b.tx=x;b.tz=z;b.st='go'}}
    if(d>60){b.lost=(b.lost||0)+dt;if(b.lost>25)home(b)}else b.lost=0}}
/* land where the ride ended, spread out so there is room to walk */
function settle(b){const l=b.st=='flock'&&b.lead||b,a=b.slot*2.4,r=l===b?0:2.5+b.slot*.6;b.lead=null;b.st='go';b.lost=0;b.dance=0;b.bank=0;b.tx=clamp(l.x+Math.cos(a)*r,X0+6,X1-6);b.tz=clamp(l.z+Math.sin(a)*r,Z0+6,Z1-6)}
function home(b){const q=HOME[b.k];b.lost=0;b.st='sit';b.lead=null;b.hop=X.time()+rr(4,14);b.x=START.x+q[0];b.z=START.z+q[1];b.y=floor(b.x,b.z);b.air=0;b.v=b.vy=b.bank=0;b.yaw=Math.PI/2}
/* the opening: they come screaming in over the roofs and land right in front of the dog */
export function arrive(){if(!birds.length||birds.some(b=>b.st=='ride'))return;birds.forEach((b,i)=>{home(b);b.tx=b.x;b.tz=b.z;b.x-=34+i*5;b.z+=(i-3)*3;b.y=17+i*1.4;b.air=1;b.st='go'});said=X.time()+2.6;X.later(.3,()=>X.sfx('squawk',birds[0],1.4));X.later(1,()=>X.sfx('squawk',birds[2],1.4));X.later(2.4,()=>{if(!X.P.some(p=>p.D.ride))X.banner('Wild parrots! Jump on one.','task')})}
export const freeParrot=()=>{let b=null,bd=1e9;for(const q of birds){if(q.st=='ride'||q.st=='flock')continue;const d=X.nearest(q);if(d<bd){bd=d;b=q}}return b};
export function initParrots(x){X=x;for(let i=0;i<NB;i++){const b={kind:'parrot',k:i,slot:i+1,ride,off(p){if(this.y>floor(this.x,this.z,this.y+1)+7)p.D.chute=1;X.sfx('squawk',this)}};b.m=model();home(b);birds.push(b)}
  mounts.push(p=>{const D=p.D;let b=null,bd=2.7;for(const q of birds){if(q.st=='ride'||q.net>X.time())continue;const d=HP(q.x-D.x,q.z-D.z);if(d<bd&&Math.abs(q.y-D.y)<2.4){bd=d;b=q}}if(!b)return false;hopOn(p,b);return true})}
export function stepParrots(dt){const t=X.time();
  // coming down on a bird's back is enough, no button needed
  for(const p of X.P){const D=p.D;if(D.ride||D.fly||D.rage>0||D.hold||D.ground||D.vy>0||D.rag)continue;for(const b of birds)if(b.st!='ride'&&b.st!='flock'&&!(b.net>t)&&!(p.birdT>t)&&HP(b.x-D.x,b.z-D.z)<1.15&&D.y>b.y+.45&&D.y<b.y+2.1){hopOn(p,b);break}}
  for(const p of X.P)if(p.D.ride&&p.D.ride.kind=='parrot')p.birdT=t+1.6;   // hopping off does not put you straight back on
  let k=0;for(const b of birds){if(b.st=='flock')b.slot=++k;stepBird(b,dt);const v=X.nearest(b)<230&&!(b.net>t);b.m.g.visible=v;if(v)pose(b.m,b,dt)}stepBombs(dt)}

/* ---------- online ---------- */
export const parrotState=b=>['q',+b.x.toFixed(1),+b.y.toFixed(1),+b.z.toFixed(1),+b.yaw.toFixed(2),+b.v.toFixed(1),b.k,b.air?1:0];
export function netParrot(r,a,dt){let o=r.bird;if(!a){if(o){X.scene.remove(o.m.g);r.bird=null}return}if(!o)o=r.bird={k:a[6]|0,x:a[1],y:a[2],z:a[3],yaw:a[4],m:model()};
  const q=1-Math.exp(-dt*12),oy=o.y;o.x=lerp(o.x,a[1],q);o.y=lerp(o.y,a[2],q);o.z=lerp(o.z,a[3],q);o.yaw+=ang(a[4],o.yaw)*q;o.v=a[5];o.vy=(o.y-oy)/Math.max(dt,.001);o.air=a[7];pose(o.m,o,dt);const b=birds[a[6]];if(b&&b.st!='ride')b.net=X.time()+.6}
export const netDrop=e=>bomb(...e.slice(1,6).map(v=>clamp(+v||0,-2200,2200)),0);
export const parrotDebug={birds,bombs,splats};
