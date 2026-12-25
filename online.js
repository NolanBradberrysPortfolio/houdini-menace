// Friends in the same neighborhood: their dogs, what they ride, what they wreck, and everything that has to agree between screens.
import {T,clamp,lerp,terrain,houses,trees,bridges} from './gfx.js';
import {N,emit,quiet,connect,leave,send,sendFast,flush,linkBits,linked,isHost,worldReady,newCode,cleanCode} from './net.js';
import {bodies,remove,charge,write,regridBody,fences,breakFence,explode,puff,near,fenceMesh} from './props.js';
import {shops} from './shops.js';
import {caState,setCa,netCa,rideState,netRide,brokenPieces,dropPiece} from './cafun.js';
import {parrotState,netParrot,netDrop} from './parrots.js';
import {mechState,netMech,netPunch,netShoot} from './mech.js';
import {netRocket,netHome} from './space.js';
import {trainState,setTrain,netDerail,netShow,pullLever} from './events.js';
import {hitBridge,sink,boats,takeTower,takeBridge} from './waterway.js';
import {planes,crashPlane,POWER} from './antics.js';
import {netBall,ownBall,netStick,netPop,netBody,netNpc,netTree,netTake,dropTree,segMesh,hatMesh,ufoMesh,ownUfo,netGator,gatorState,gator,netEvent,zilState,setZil,netZil,rballs} from './wild.js';
const $=i=>document.getElementById(i),H=Math.hypot,r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100,num=v=>typeof v=='number'&&isFinite(v)?v:0,ang=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const HOME='https://nolanbradberrysportfolio.github.io/houdini-menace/',COL=['#2f7f86','#c4286a','#ffb52e','#5b8def','#7bc043','#a45ee5','#ff7043','#e8e4da','#26c6b0'];
let X,all0=[],treeById=[],inbox=[],sendT=0,bodyT=0,npcT=0,slowT=0,whoT=0,rot=0,tags;
export const remotes=()=>N.R.values();
/* give everything that can move a number, the same one on every device */
export function numberThings(){bodies.forEach((b,i)=>{b.id=i;b.x0=b.x;b.z0=b.z});all0=[...bodies];trees.forEach((t,i)=>t.id=i);treeById=[...trees];let h=bodies.length*7+fences.length*31+trees.length*101+houses.length;for(const l of[bodies,trees])for(const b of l)h=(h*33+Math.round(b.x*10)+Math.round(b.z*10)*7)|0;N.world=h}

/* ---------- the other dogs ---------- */
const pool=[];
function join(k){let r=N.R.get(k);if(r)return r;r=X.mkP(10+k);Object.assign(r,{slot:k,remote:1,name:'',look:'houdini',fines:0,ready:0,s:null,seen:N.t,col:COL[k],pull:null});r.D.remote=r;N.R.set(k,r);return r}
function dress(r){if(r.dog&&r.dogLook==r.look)return;undress(r);const i=pool.findIndex(d=>d.look0==r.look&&d.col0==r.col);r.dog=i>=0?pool.splice(i,1)[0]:X.newDog(r.look,r.col);r.dog.look0=r.look;r.dog.col0=r.col;r.dogLook=r.look;r.dog.detail(X.low()?8:14);X.scene.add(r.dog.root);r.dog.root.visible=false;if(!r.tag){r.tag=document.createElement('div');r.tag.className='ntag';tags.append(r.tag)}r.tag.style.setProperty('--c',r.col);r.tag.textContent=r.name}
function undress(r){if(r.dog){X.scene.remove(r.dog.root);if(r.hatM){r.dog.head.remove(r.hatM);r.hatM=null}pool.push(r.dog);r.dog=null}}
function drop(k,msg){const r=N.R.get(k);if(!r)return;undress(r);if(r.tag)r.tag.remove();if(r.mark)r.mark.remove();if(r.segM)X.scene.remove(r.segM);if(r.ufo)r.ufo.off();netBall(k,null);netGator(k,null);netMech(r,null);netParrot(r,null);netRide(r,null);netRocket(k,null);freeRide(r,0);N.R.delete(k);delete N.links[k];if(msg&&r.name)X.note(`${r.name} went home`);board()}
function freeRide(r,kind){if(r.plane&&kind!='f'){const o=r.plane;r.plane=null;if(o.st=='net'){o.st='ghost';o.vy=0}}}
const seenName=s=>String(s||'').replace(/[^\w .!?'-]/g,'').trim().slice(0,12);

/* ---------- messages in ---------- */
const xy=(a,b)=>[clamp(num(a),-2200,400),clamp(num(b),-500,600)];
const EV={
  open(r,e,k){send(k,['w',N.name,N.look,0,N.world])},
  w(r,e){r.name=seenName(e[1])||'Dog '+r.slot;const first=!r.met;r.met=1;r.look=e[2]=='daisy'?'daisy':'houdini';r.fines=num(e[3]);if(e[4]!=null&&e[4]!==N.world&&!N.odd){N.odd=1;X.note('A friend has a different version. Everyone should refresh the page')}dress(r);r.tag.textContent=r.name;if(first)X.note(`${r.name} joined!`,1);board()},
  bye(r,e,k){drop(k,1)},
  'snap?'(r,e,k){snapshot(k)},
  snap(r,e){quiet(()=>applySnap(e[1],e[2]))},snapE(){worldReady()},
  h(r,e){const h=houses[e[1]];if(h&&h.hp>0)X.smashHouse(h,num(e[2]))},
  s(r,e){const s=shops[e[1]];if(s&&s.hp>0)X.smashShop(s,num(e[2]))},
  f(r,e){const f=fences[e[1]];f&&breakFence(f,num(e[2]),num(e[3]))},
  r(r,e){const b=all0[e[1]];if(b&&!b.dead)remove(b)},
  c(r,e){const b=all0[e[1]];if(b&&!b.dead){b.net=b.net||N.t;charge(b,'net')}},
  B(r,e){body(r.slot,e[1],1)},
  x(r,e){const[x,z]=xy(e[1],e[3]);explode(x,clamp(num(e[2]),-5,90),z,clamp(num(e[4]),1,20),clamp(num(e[5]),1,30))},
  b(r,e){const b=bridges[e[1]];b&&hitBridge(b,clamp(num(e[2]),1,9))},bs(r,e){boats[e[1]]&&sink(boats[e[1]])},
  LV(){pullLever()},DR(r,e){netDerail(e[1]|0,num(e[2]))},FW(){netShow()},
  PC(r,e){const o=planes[e[1]];if(o&&o.st!='gone'){r.plane=null;o.x=num(e[2]);o.y=num(e[3]);o.z=num(e[4]);o.yaw=num(e[5]);o.v=num(e[6]);quiet(()=>crashPlane(o),1)}},
  PK(r,e){const o=planes[e[1]];if(o&&o.st!='gone'){r.plane=null;o.st='park';o.x=num(e[2]);o.z=num(e[3]);o.yaw=num(e[4]);o.t=0}},
  L(r,e,k){const s=e[1]?shops[e[2]]:null,h=e[1]?s&&{shop:s}:houses[e[2]];if(h&&(s||h).hp>0)netStick(k,h)},
  T(r,e,k){const t=treeById[e[1]];t&&netTree(k,t)},K(r,e,k){netTake(k,e[1]|0,e[2]|0)},S(r,e,k){const b=all0[e[1]];if(b&&!b.dead)netBody(k,b)},N(r,e,k){const n=X.npcById(e[1]);n&&netNpc(k,n)},BP(r,e,k){netPop(k,e[1])},
  k(r,e){const n=X.npcById(e[1]);n&&n.knock(clamp(num(e[2]),-30,30),clamp(num(e[3]),0,30),clamp(num(e[4]),-30,30))},
  bk(r){if(!r.dog)return;r.dog.bark=1;const D=r.D;X.sfx(D.rage?'roar':r.look=='daisy'?'yap':'bark',D);puff(D.x+Math.sin(D.yaw)*.9*D.scale,D.y+.95*D.scale,D.z+Math.cos(D.yaw)*.9*D.scale,.22,3,'#fff',3);for(const n of X.npcs)if(H(n.x-D.x,n.z-D.z)<10)n.scare()},
  bp(r,e){if(e[1]!=N.slot)return;const D=X.P[0].D;if(D.ride||D.fly)return;D.vx+=clamp(num(e[2]),-30,30);D.vz+=clamp(num(e[4]),-30,30);D.vy=Math.max(D.vy,clamp(num(e[3]),0,24));D.ground=false;if(e[5]){D.rag=1;D.ragS=9;N.mute=0;X.sfx('boing',D);X.hint(`${r.name} bonked you!`);N.mute=1}},
  pl(r,e){if(e[1]!=N.slot)return;const D=X.P[0].D;if(D.ride||D.fly)return;D.vx+=clamp(num(e[2]),-20,20);D.vy+=clamp(num(e[3]),-8,8);D.vz+=clamp(num(e[4]),-20,20);if(num(e[3])>1)D.ground=false},
  ZS(r,e){const[x,z]=xy(e[1],e[2]);N.mute=0;netZil.spawn([x,z,clamp(num(e[3]),100,9000)]);X.banner('BAYOUZILLA ATTACKS! Take him down!','rage');N.mute=1},ZH(r,e){netZil.hit(num(e[1]),num(e[2]),num(e[3]),num(e[4]))},ZD(){N.mute=0;netZil.die();N.mute=1}};
EV.EV=(r,e)=>{N.mute=0;netEvent(String(e[1]));N.mute=1};EV.GS=(r,e)=>{if(e[1]!=N.slot||gator.p)return;const[x,z]=xy(e[2],e[4]);gator.x=x;gator.z=z;gator.y=num(e[3])};
EV.MP=(r,e)=>netPunch(r,e[1]);EV.MM=(r,e)=>netShoot(r,num(e[1]));
Object.assign(EV,netCa);EV.PB=(r,e)=>netDrop(e);EV.RH=(r,e)=>{const[x,z]=xy(e[1],e[2]);netHome(x,z,num(e[3]))};
export function addEvent(k,f){EV[k]=f}
const FAST={
  s(r,m){r.links=m[2]|0;r.ready=m[3]|0;r.s=m.slice(4);r.at=N.t;r.fresh=1},
  b(r,m){for(let i=2;i<m.length;i++)if(Array.isArray(m[i]))body(r.slot,m[i])},
  n(r,m){if(isHost())return;for(let i=2;i<m.length;i++){const a=m[i],n=X.npcById(a[0]);if(!n||n.down||n.stuck||n.away||n.mud)continue;const x=a[1]/10,z=a[2]/10,q=H(x-n.x,z-n.z)>9?1:.3;n.x=lerp(n.x,x,q);n.z=lerp(n.z,z,q);n.st=['walk','flee','aww','chase'][a[3]]||'walk';n.tx=a[4]/10;n.tz=a[5]/10;n.t=Math.max(n.t,1)}},
  o(r,m){if(isHost())return;setTrain(m[2]);X.setTraffic(m[3]);setCa(m[5]);m[4].forEach((a,i)=>{const b=boats[i];if(b&&b.st=='sail'&&a[2]){if(Math.abs(b.s-a[0])>3)b.s=a[0];b.d=a[1]}})},
  z(r,m){setZil(m[2])}};
export function addFast(k,f){FAST[k]=f}
function onMsg(k,m,quick){if(quick){const r=N.R.get(k)||join(k);r.seen=performance.now();if(m[0]=='s')FAST.s(r,m);else if(inbox.length<900&&FAST[m[0]])inbox.push([k,m,1]);return}if(m[0]=='bye'){drop(k,1);return}const r=join(k);r.seen=performance.now();inbox.push([k,m])}
const Q=new T.Quaternion();
function body(from,a,last){if(!Array.isArray(a))return;const b=all0[a[0]];if(!b||b.dead)return;if(b.mine&&N.t-b.kt<.5&&N.slot<from)return;b.mine=0;b.net=N.t;const x=a[1]/50,y=a[2]/50,z=a[3]/50;const far=H(x-b.x,y-b.y,z-b.z)>3||last?1:.55;b.x=lerp(b.x,x,far);b.y=lerp(b.y,y,far);b.z=lerp(b.z,z,far);Q.set(a[4],a[5],a[6],a[7]).normalize();b.q.slerp(Q,far);b.vx=a[8]/10;b.vy=a[9]/10;b.vz=a[10]/10;b.drv=null;b.shelved=b.pile=b.hung=0;b.held=false;for(const p of X.P)if(p.D.hold===b)p.D.hold=null;b.awake=!last;b.st=0;regridBody(b);write(b)}
const pack=b=>[b.id,Math.round(b.x*50),Math.round(b.y*50),Math.round(b.z*50),Math.round(b.q.x*99),Math.round(b.q.y*99),Math.round(b.q.z*99),Math.round(b.q.w*99),Math.round(b.vx*10),Math.round(b.vy*10),Math.round(b.vz*10)];

/* ---------- joining a world that is already in pieces ---------- */
function snapshot(k){const go=(w,l,n=600)=>{for(let i=0;i<l.length;i+=n)send(k,['snap',w,l.slice(i,i+n)])};const ix=(l,f)=>l.map((o,i)=>f(o)?i:-1).filter(i=>i>=0);
  go('h',ix(houses,h=>h.hp<=0&&!h.shop));go('s',ix(shops,s=>s.hp<=0));go('b',ix(bridges,b=>b.down));go('f',ix(fences,f=>f.off));const live=new Set(trees);go('t',treeById.filter(t=>!live.has(t)).map(t=>t.id));go('r',all0.filter(b=>b.dead).map(b=>b.id));go('m',all0.filter(b=>!b.dead&&b.paid&&H(b.x-b.x0,b.z-b.z0)>.25).map(pack),120);for(const f of snapMore)f(go);send(k,['snapE'])}
export const snapMore=[go=>go('cb',brokenPieces())],snapApply={cb:i=>dropPiece(i)};
function applySnap(w,l){if(!Array.isArray(l))return;for(const i of l){if(w=='h'){const h=houses[i];if(h&&h.hp>0)X.liftHouse(h)}else if(w=='s'){const s=shops[i];if(s&&s.hp>0)s.tower?takeTower(s):X.liftShop(s)}else if(w=='b'){bridges[i]&&!bridges[i].down&&takeBridge(bridges[i])}else if(w=='f'){fences[i]&&breakFence(fences[i],0,0,9)}else if(w=='t'){treeById[i]&&dropTree(treeById[i])}else if(w=='r'){all0[i]&&!all0[i].dead&&remove(all0[i])}else if(w=='m'){body(0,i,1);const b=all0[i[0]];if(b)b.paid=1}else if(snapApply[w])snapApply[w](i)}}

/* ---------- every frame ---------- */
function myState(){const p=X.P[0],D=p.D,sp=X.space(),R=D.ride,b=ownBall(),u=ownUfo();const fl=(D.ground?1:0)|(D.flop?2:0)|(D.swim?4:0)|(D.rage>0?8:0)|(D.hold?16:0)|(D.rag?32:0)|(D.seg?64:0)|(D.hat?128:0)|(sp?256:0)|(X.launching()?512:0)|(D.chute?1024:0)|(D.xm?2048:0);let ride=0;
  if(D.fly)ride=['f',planes.indexOf(D.fly),r1(D.fly.x),r1(D.fly.y),r1(D.fly.z),r2(D.fly.yaw),r2(D.fly.pitch),r2(D.fly.roll)];else if(R&&R.kind=='gator')ride=['g'];else if(R&&R===u&&u)ride=['u',r1(u.x),r1(u.y),r1(u.z),r2(u.yaw),u.beam?1:0];else if(R&&R.kind=='mech')ride=mechState(R);else if(R&&R.kind=='parrot')ride=parrotState(R);else if(R)ride=rideState(R)||0;
  return[r2(D.x),r2(D.y),r2(D.z),r1(D.vx),r1(D.vy),r1(D.vz),r2(D.yaw),r2(D.scale),fl,ride,b?[r1(b.x),r1(b.y),r1(b.z),r2(b.r),r2(b.q.x),r2(b.q.y),r2(b.q.z),r2(b.q.w),R===b?1:0]:0,gatorState()]}
const sendMe=()=>sendFast('s',linkBits(),N.ready,...myState()),who=()=>emit('w',N.name,N.look,Math.round(X.S.fines),N.world);
const rideDraw={};export const onRide=(k,f)=>{rideDraw[k]=f};
/* a tab in the background gets no frames: say hello and hand over the world all the same, or friends join an empty street */
let stepAt=0;
function greet(){inbox=inbox.filter(([k,m,q])=>{if(q||!['open','w','snap?'].includes(m[0]))return true;const r=N.R.get(k);if(r)try{quiet(()=>EV[m[0]](r,m,k))}catch(e){console.error('online',m[0],e)}return false})}
export function stepOnline(dt){if(!N.on)return;N.t+=dt;const now=performance.now();stepAt=now;
  if(inbox.length){const l=inbox.splice(0,X.space()?0:260);for(const[k,m,q]of l){const r=N.R.get(k);if(!r)continue;X.useMe();try{q?quiet(()=>FAST[m[0]](r,m)):EV[m[0]]&&quiet(()=>EV[m[0]](r,m,k))}catch(e){if(!N.err){N.err=1;console.error('online',m[0],e)}}N.mute=0;N.ghost=0}}
  X.useMe();for(const r of[...N.R.values()]){if(now-r.seen>9000){drop(r.slot,1);continue}moveRemote(r,dt)}
  sendT-=dt;if(sendT<=0){sendT=.066;sendMe();const z=zilState();if(z&&(N.zt=(N.zt||0)+1)%2)sendFast('z',z);for(const r of N.R.values())if(r.pull&&H(r.pull[0],r.pull[1],r.pull[2])>.4){emit('pl',r.slot,...r.pull.map(r1));r.pull=null}flush()}
  bodyT-=dt;if(bodyT<=0){bodyT=.12;const l=[];for(const b of bodies)if(b.id!=null&&b.mine){if(b.awake||b.held){l.push(b);b.sent=1}else if(b.sent){b.sent=0;emit('B',pack(b))}}if(l.length&&N.R.size){const n=30,o=l.length>n?rot=(rot+n)%l.length:0,s=[];for(let i=0;i<Math.min(n,l.length);i++)s.push(pack(l[(o+i)%l.length]));sendFast('b',...s)}}
  npcT-=dt;if(npcT<=0&&N.R.size){npcT=.33;if(N.ready&&isHost()){const l=[];for(const n of X.npcs)if(n.nid!=null&&!n.away&&!n.down&&!n.stuck)for(const r of N.R.values())if(H(n.x-r.D.x,n.z-r.D.z)<70){l.push([n.nid,Math.round(n.x*10),Math.round(n.z*10),{walk:0,flee:1,aww:2,chase:3}[n.st]||0,Math.round(n.tx*10),Math.round(n.tz*10)]);break}if(l.length)sendFast('n',...l)}}
  slowT-=dt;if(slowT<=0){slowT=1;if(N.ready&&isHost()&&N.R.size)sendFast('o',trainState(),X.traffic(),boats.map(b=>[r1(b.s),b.d,b.st=='sail'?1:0]),caState())}
  whoT-=dt;if(whoT<=0){whoT=2;who();board()}}
function moveRemote(r,dt){const s=r.s,D=r.D;if(!s||!r.dog)return;const age=Math.min(.3,N.t-r.at),fl=s[8]|0,x=num(s[0])+num(s[3])*age,z=num(s[2])+num(s[5])*age,y=num(s[1])+(fl&1?0:num(s[4])*age);const k=1-Math.exp(-dt*13),far=!r.placed||H(x-D.x,z-D.z)>14;r.placed=1;const ox=D.x,oz=D.z;
  D.x=far?x:lerp(D.x,x,k);D.z=far?z:lerp(D.z,z,k);D.y=far?y:lerp(D.y,y,k);D.vx=num(s[3]);D.vy=num(s[4]);D.vz=num(s[5]);const oy=D.yaw;D.yaw+=ang(num(s[6]),D.yaw)*(far?1:k);D.yawRate=lerp(D.yawRate,clamp(ang(D.yaw,oy)/Math.max(dt,.001),-9,9),.2);D.scale=lerp(D.scale,clamp(num(s[7]),.2,12),k);D.ground=!!(fl&1);D.flop=fl&2;D.swim=!!(fl&4);if(fl&8&&!(D.rage>0)){puff(D.x,D.y+1,D.z,1.3,20,'#fff',11);X.sfx('roar',D)}D.rage=fl&8?1:0;D.seg=fl&64;r.space=fl&256;D.away=r.space;
  const ride=Array.isArray(s[9])?s[9]:null,kind=ride&&ride[0];freeRide(r,kind);let roll=0,pitch=0;D.ride=ride?{kind}:null;
  if(kind=='f'&&planes[ride[1]]){const o=planes[ride[1]];if(o.st!='gone'&&o.st!='fly'){r.plane=o;o.st='net';o.net=1;o.x=lerp(o.x,ride[2],k);o.y=lerp(o.y,ride[3],k);o.z=lerp(o.z,ride[4],k);o.yaw+=ang(ride[5],o.yaw)*k;o.pitch=ride[6];o.roll=lerp(o.roll,ride[7],k);o.v=36;o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(-o.pitch,o.yaw,o.roll);pitch=-o.pitch;roll=o.roll}}
  netGator(r.slot,Array.isArray(s[11])?s[11]:null,r,dt);netRocket(r.slot,r.space?2:fl&512?1:0,dt);
  if(kind=='u'){r.ufo=r.ufo||ufoMesh();const u=r.ufo;u.g.position.lerp(new T.Vector3(ride[1],ride[2],ride[3]),far||!u.on?1:k);u.on=1;u.g.rotation.y=ride[4];const gy=terrain(u.g.position.x,u.g.position.z);u.bm.visible=!!ride[5];u.bm.position.set(u.g.position.x,u.g.position.y-1,u.g.position.z);u.bm.scale.set(1,Math.max(1,u.g.position.y-1-gy),1)}else if(r.ufo){r.ufo.off();r.ufo=null}
  netMech(r,kind=='m'?ride:null,dt);netRide(r,ride,dt);netParrot(r,kind=='q'?ride:null,dt);
  if(kind&&rideDraw[kind])rideDraw[kind](r,ride,dt);
  const b=Array.isArray(s[10])?s[10]:null;if(b||rballs[r.slot])netBall(r.slot,b,b&&b[8]?r:null,dt);
  if(D.seg){r.segM=r.segM||segMesh();if(!r.segM.parent)X.scene.add(r.segM);r.segM.position.set(D.x,D.y,D.z);r.segM.rotation.y=D.yaw}else if(r.segM&&r.segM.parent)X.scene.remove(r.segM);
  if(!!(fl&128)!=!!r.hatM){if(fl&128){r.hatM=hatMesh();r.dog.head.add(r.hatM)}else{r.dog.head.remove(r.hatM);r.hatM=null}}
  const me=X.P[0].cam.position,d=H(D.x-me.x,D.z-me.z),g=r.dog.root;g.visible=!r.space&&!(fl&512)&&d<(X.low()?95:170)*Math.max(1,D.scale)&&!X.space();
  if(g.visible){g.position.set(D.x,D.y+(D.seg?.42:0),D.z);if(fl&32){D.ragA=(D.ragA||0)+9*dt;pitch=D.ragA;roll=D.ragA*.6}else D.ragA=0;g.rotation.set(pitch,D.yaw,roll);g.scale.setScalar(D.scale);r.dog.head.scale.setScalar(POWER.head?2.1:1);const sp=H(D.vx,D.vz);r.dog.update(dt,{speed:D.seg||ride&&kind!='g'?0:D.rage?sp*.75:sp,vy:D.vy,ground:D.ground,flop:D.flop,swim:D.swim,yawRate:D.yawRate,hold:!!(fl&16),rage:D.rage>0})}}
/* floating names, drawn after the cameras have moved */
const V=new T.Vector3();
/* a red marker that never loses a friend: over their head while they are in view, at the edge of the screen with an arrow when not */
const M=new T.Vector3(),MARK='<svg viewBox="0 0 40 40"><path d="M20 38 5 14 14 14 14 3 26 3 26 14 35 14Z"/></svg><span></span>';
const feet=m=>{const f=m*3.281;return f<1000?Math.round(f/(f<100?1:10))*(f<100?1:10)+' ft':(f/5280).toFixed(f<5280?2:1)+' mi'};
function drawMark(r,show){if(!r.met||!r.placed||r.space||!show){if(r.mark)r.mark.style.display='none';return}
  if(!r.mark){r.mark=document.createElement('div');r.mark.className='pal';r.mark.innerHTML=MARK;tags.append(r.mark)}
  const D=r.D,me=X.P[0].D,c=X.P[0].cam,w=innerWidth,h=innerHeight,d=H(D.x-me.x,D.y-me.y,D.z-me.z);M.set(D.x,D.y+D.scale*1.35+.35,D.z).applyMatrix4(c.matrixWorldInverse);const front=M.z<-.1,sx=M.x;let x,y;
  if(front){M.applyMatrix4(c.projectionMatrix);x=(M.x*.5+.5)*w;y=(.5-M.y*.5)*h-6}
  const L=58,R=w-58,T0=122,B=h-Math.min(120,h*.27);let a=0;
  if(!front){x=sx<0?L:R;y=Math.abs(sx)<d*.25?B:h*.55;if(y==B)x=clamp(w/2+sx/d*w*2,L,R);a=y==B?0:sx<0?90:-90}
  else{const q=clamp(x,L,R);let v=clamp(y,T0,B);if(q!=x)v=clamp(v,Math.max(T0,h*.56),B);   /* the sides stay clear of the buttons and the scoreboard */
    if(q!=x||y<0||y>B)a=Math.atan2(y-v,x-q)*180/Math.PI-90;x=q;y=v}
  const s=r.mark.style;s.display='';s.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;r.mark.firstChild.style.transform=`rotate(${Math.round(a)}deg)`;
  const t=r.name+' '+feet(d);if(r.markT!==t)r.mark.lastChild.textContent=r.markT=t}
export function drawTags(show){for(const r of N.R.values()){drawMark(r,show);if(!r.tag)continue;const D=r.D,c=X.P[0].cam;V.set(D.x,D.y+D.scale*1.35+.35,D.z);const d=V.distanceTo(c.position);V.project(c);if(!show||r.mark&&r.mark.style.display!='none'||r.space||!r.placed||V.z>1||Math.abs(V.x)>1.05||d>260){r.tag.style.opacity=0;continue}r.tag.style.opacity=1;r.tag.style.transform=`translate(${(V.x*.5+.5)*innerWidth}px,${(.5-V.y*.5)*innerHeight}px) translate(-50%,-100%) scale(${clamp(1.15-d/90,.62,1)})`}}
/* bump into friends */
export function bumpRemotes(D,r,fast,time){for(const q of N.R.values()){const o=q.D;if(!q.placed||q.space||o.ride||D.ride)continue;const dx=o.x-D.x,dz=o.z-D.z,d=H(dx,dz)||.1,m=r+.38*o.scale*(o.rage?1.7:1);if(d>m||Math.abs(o.y-D.y)>1.1*Math.max(D.scale,o.scale))continue;D.x-=dx/d*(m-d)*.7;D.z-=dz/d*(m-d)*.7;
    if((fast||D.rage>0)&&!(D.bump>time)){D.bump=time+.8;const f=D.rage>0?22:12;emit('bp',q.slot,r1(dx/d*f),D.rage>0?13:6,r1(dz/d*f),D.rage>0||H(D.vx,D.vz)>10?1:0);X.sfx('boing',D);X.hint(`Bonked ${q.name}!`)}}}
export const pullRemote=(o,x,y,z)=>{const r=o.remote;r.pull=r.pull||[0,0,0];r.pull[0]+=x;r.pull[1]+=y;r.pull[2]+=z};

/* ---------- scoreboard, room panel ---------- */
function rows(){return[{name:N.name+' (you)',fines:X.S.fines,col:COL[N.slot],me:1},...[...N.R.values()].filter(r=>r.met).map(r=>({name:r.name,fines:r.fines,col:r.col,r}))].sort((a,b)=>b.fines-a.fines)}
function board(){const b=$('board');if(!b)return;b.replaceChildren();b.classList.toggle('on',!!N.on);if(!N.on)return;const h=document.createElement('div');h.className='bh';h.textContent=`Room ${N.code}  ${N.R.size+1}/8`;b.append(h);for(const q of rows()){const d=document.createElement('div'),i=document.createElement('i'),n=document.createElement('span'),v=document.createElement('b');i.style.background=q.col;n.textContent=q.name+(q.r&&q.r.space?' (in space)':'');v.textContent='$'+Math.round(q.fines).toLocaleString();d.append(i,n,v);b.append(d)}
  const f=$('friends');f.replaceChildren();for(const r of N.R.values())if(r.met){const e=document.createElement('button');e.textContent='Go to '+r.name;e.onclick=()=>visit(r);f.append(e)}$('onRow').style.display=N.on?'':'none';pals();$('roomTxt').textContent=N.on?`Room ${N.code}`:''}
/* always on screen while friends are here: one tap and you stand beside them */
function visit(r){$('pals').classList.remove('on');if(!r.placed){X.note(`Still looking for ${r.name}. Try again in a second`);return}if(r.space){X.note(`${r.name} is in space right now`);return}X.goTo(r)}
function pals(){const l=N.on?[...N.R.values()].filter(r=>r.met):[],b=$('palBtn'),p=$('pals');b.style.display=l.length?'':'none';b.textContent=l.length==1?'Go to '+l[0].name:'Go to a friend';b.onclick=()=>{if(l.length==1)visit(l[0]);else p.classList.toggle('on')};if(l.length<2)p.classList.remove('on');
  const key=l.map(r=>r.slot+r.name).join();if(p.dataset.k==key)return;p.dataset.k=key;p.replaceChildren();for(const r of l){const e=document.createElement('button');e.className='sm';e.textContent=r.name;e.onclick=()=>visit(r);p.append(e)}}
const store=(k,v)=>{try{if(v!=null)localStorage.setItem(k,v);return localStorage.getItem(k)||''}catch(e){return''}};
const link=()=>HOME+'?room='+N.code;
async function invite(b){const t=b.textContent;try{if(navigator.share&&X.low()){await navigator.share({title:'Houdini: Neighborhood Menace',text:'Come wreck the neighborhood with me. Room '+N.code,url:link()});return}await navigator.clipboard.writeText(link());b.textContent='Link copied!'}catch(e){if(e&&e.name=='AbortError')return;prompt('Send this link to your friends:',link());return}setTimeout(()=>b.textContent=t,1800)}
let busy=0;
async function enter(code,fresh){if(busy)return;const msg=$('netMsg');N.name=seenName($('nick').value)||(X.look()=='daisy'?'Daisy':'Houdini');N.look=X.look();store('houdini.name',N.name);if(code.length!=5){msg.textContent='Room codes are 5 letters';return}busy=1;msg.textContent='Opening the gate…';$('mkRoom').disabled=$('goRoom').disabled=true;
  try{await connect(code);$('netUi').classList.remove('on');X.startOnline();X.note(fresh?`Room ${code} is open. Pause to invite friends`:`Joining room ${code}…`,1);board()}catch(e){leave();msg.textContent=e.message=='full'?'That room already has 8 dogs in it.':'Could not reach the online service. Check the internet connection and try again.'}busy=0;$('mkRoom').disabled=$('goRoom').disabled=false}
export function openRoom(){if(!/github\.io$|^localhost$|^127\./.test(location.hostname)){window.open(HOME+'?online=1','_blank');return}$('netUi').classList.add('on');$('netMsg').textContent='';$('nick').focus({preventScroll:true})}
export function initOnline(x){X=x;tags=$('tags');N.onMsg=onMsg;N.onStatus=board;N.onBeat=()=>{if(performance.now()-stepAt>1500)greet();sendMe();who()};$('nick').value=store('houdini.name');
  const q=new URLSearchParams(location.search),c=cleanCode(q.get('room'));$('onBtn').onclick=openRoom;$('netX').onclick=()=>$('netUi').classList.remove('on');$('mkRoom').onclick=()=>enter(newCode(),1);$('goRoom').onclick=()=>enter(cleanCode($('code').value));$('code').oninput=()=>{$('code').value=cleanCode($('code').value)};$('nick').onkeydown=$('code').onkeydown=e=>e.stopPropagation();
  $('invite').onclick=e=>{if(N.on)invite(e.currentTarget);else openRoom()};$('leaveRoom').onclick=()=>{for(const k of[...N.R.keys()])drop(k);leave();board();X.note('You left the room')};addEventListener('pagehide',()=>{if(N.on)leave()});
  if(c){$('code').value=c;openRoom();$('netMsg').textContent=`You're invited to room ${c}. Pick a name and tap Join.`}else if(q.get('online'))openRoom()}
