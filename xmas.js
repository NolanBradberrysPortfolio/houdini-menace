// Christmas on the block: run through the tangle of lights and every house you pass gets decorated.
// The golden doodle two doors down comes out to play, runs circles around you, and gets tangled up too.
import {T,W,C,R,rr,pick,clamp,lerp,LOW,terrain,waterAt,roofAt,insideHouse,wallPush,toWorld,houses,trees,uTime,mergeGeometries} from './gfx.js';
import {N,emit,isHost,sendFast} from './net.js';
import {puff,debris,fencesNear} from './props.js';
import {remotes,addEvent,addFast,snapMore,snapApply} from './online.js';
import {Dog} from './dog.js';
export const XM={dark:0,show:0};
const H=Math.hypot,ang=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),NEED=15,FAR=1e9,COLS=['#ff3b2e','#ffc02e','#3fe05a','#3f9dff','#ff62c8'].map(C),YUP=new T.Vector3(0,1,0),_c=new T.Color(),_m=new T.Matrix4(),_q=new T.Quaternion(),_v=new T.Vector3(),_s=new T.Vector3();
const floor=(x,z,y=99)=>Math.max(terrain(x,z),roofAt(x,z,y)),swimY=(x,z)=>waterAt(x,z)-.5;
let X,lit=0,fin=0,duskT=0,checkT=0,note=0,sm;
const uDark={value:0},uH={value:800},uSnow={value:0};

/* ---------- things that pop on when their moment comes: aOn is the time they light up ---------- */
const POP=`attribute float aOn;uniform float uT;\n`,GROW=`float gq=clamp((uT-aOn)*3.,0.,1.);gq*=1.+.8*sin(gq*3.1416);vec3 transformed=position*gq;`;
const popMat=(m,tw)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uTime;s.vertexShader=POP+(tw?'attribute float aPh;varying float vTw;\n':'')+s.vertexShader.replace('#include <begin_vertex>',GROW+(tw?'vTw=.8+.6*sin(uT*3.1+aPh);':''));if(tw)s.fragmentShader='varying float vTw;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vTw;')};m.customProgramCacheKey=()=>'pop'+(tw?1:0);return m};
const bulbM=popMat(new T.MeshBasicMaterial(),1),wireM=new T.MeshStandardMaterial({color:'#17402a',roughness:.7}),lineM=new T.LineBasicMaterial({color:'#17402a'});
function bulbs(n,size,on=0){const g=new T.OctahedronGeometry(size,0);g.scale(1,1.35,1);const a=new T.InstancedBufferAttribute(new Float32Array(n).fill(on),1);g.setAttribute('aOn',a);g.setAttribute('aPh',new T.InstancedBufferAttribute(new Float32Array(n).map((_,i)=>i*2.1),1));const m=new T.InstancedMesh(g,bulbM,n);m.frustumCulled=false;m.on=a;for(let i=0;i<n;i++){m.setMatrixAt(i,_m.makeScale(0,0,0));m.setColorAt(i,_c.copy(COLS[i%5]).multiplyScalar(1.7))}return m}

/* ---------- decorations for every house, built once and switched on later ---------- */
const deco=[],sets=[];let big,glow,canes,wreaths;   // deco[i]: {h, on, parts:[[set,from,to,tree?]]}
function plan(){const pts=[],gl=[],cn=[],wr=[],st=LOW?1.9:1.3;
  W.houses.forEach((_,i)=>{const h=houses[i];if(!h||h.s||h.shop)return;const d={h,on:0,parts:[]};deco[i]=d;const b0=pts.length,g0=gl.length,c0=cn.length,w0=wr.length;
    const put=(x,y,z)=>{if(roofAt(x,z,99)>y+.16)return;pts.push([x,y,z]);if(pts.length%3==0)gl.push([x,y,z])};
    const line=(a,b)=>{const l=H(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(l/st));for(let k=0;k<n;k++){const t=(k+.5)/n,q=toWorld(h,lerp(a[0],b[0],t),lerp(a[2],b[2],t));put(q[0],lerp(a[1],b[1],t),q[1])}};
    for(const p of h.parts){const r=p.r,o=.6,a=r[0]-o,b=r[2]+o,c=r[1]-o,e=r[3]+o,y=p.H-.55,m=Math.min(b-a,e-c)/2,top=p.top+.1,w=b-a>e-c,r1=w?[a+m,top,(c+e)/2]:[(a+b)/2,top,c+m],r2=w?[b-m,top,(c+e)/2]:[(a+b)/2,top,e-m];
      line([a,y,e],[b,y,e]);line([a,y,c],[a,y,e]);line([b,y,e],[b,y,c]);if(!LOW)line([b,y,c],[a,y,c]);line([a,y+.2,e],w?r1:r2);line([b,y+.2,e],r2);line(r1,r2)}
    d.parts.push([0,b0,pts.length]);d.g=[g0,gl.length];d.tg=[];
    // small pines become Christmas trees, bigger trunks get wrapped
    trees.filter(t=>t.k<4&&!t.xm&&H(t.x-h.x,t.z-h.z)<h.rad+9).sort((p,q)=>(q.k==3)-(p.k==3)||H(p.x-h.x,p.z-h.z)-H(q.x-h.x,q.z-h.z)).slice(0,LOW?2:4).forEach(t=>{t.xm=1;const f=pts.length,g1=gl.length,s=t.s,top=[2.4,7.5,2.1,2.35][t.k]*s,turns=[6,13,5,6][t.k],n=[34,70,26,44][t.k]*(LOW?.5:1)|0;
      for(let k=0;k<n;k++){const u=k/n,an=u*turns*6.283,rd=t.k==3?lerp(.78,.12,u)*s:[.36,.36,.24][t.k]*s;pts.push([t.x+Math.cos(an)*rd,t.y+.15+u*top,t.z+Math.sin(an)*rd]);if(k%7==0)gl.push([...pts[pts.length-1],.4])}
      d.parts.push([0,f,pts.length,t]);d.tg.push([g1,gl.length,t])});
    if(h.garage&&h.drive)for(let k=1.5;k<h.drive-1&&k<17;k+=3.4)for(const s of[-1,1]){const q=toWorld(h,h.garage[0]+s*3.25,h.garage[1]+k);cn.push([q[0],terrain(...q),q[1],-h.a+(s>0?Math.PI:0)])}
    if(h.door){const q=toWorld(h,h.door[0],h.door[1]+.14);wr.push([q[0],1.72,q[1],-h.a,.42])}
    if(h.garage){const q=toWorld(h,h.garage[0],h.garage[1]+.14);wr.push([q[0],1.55,q[1],-h.a,.72])}
    d.parts.push([1,c0,cn.length],[2,w0,wr.length])});
  return{pts,gl,cn,wr}}
function tint(g,f){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const q=C(f(i));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g}
function buildDeco(){const{pts,gl,cn,wr}=plan();
  big=bulbs(pts.length,LOW?.13:.105,FAR);pts.forEach((p,i)=>big.setMatrixAt(i,_m.makeTranslation(...p)));X.scene.add(big);
  const pop=(geo,l)=>{const a=new T.InstancedBufferAttribute(new Float32Array(l.length).fill(FAR),1);geo.setAttribute('aOn',a);const m=new T.InstancedMesh(geo,popMat(new T.MeshStandardMaterial({vertexColors:true,roughness:.45,emissive:'#fff',emissiveIntensity:.05}),0),l.length);m.on=a;m.frustumCulled=false;l.forEach((q,i)=>m.setMatrixAt(i,_m.compose(_v.set(q[0],q[1],q[2]),_q.setFromAxisAngle(YUP,q[3]),_s.setScalar(q[4]||1))));X.scene.add(m);return m};
  {const pt=[];for(let i=0;i<=5;i++)pt.push(new T.Vector3(0,i*.19,0));for(let i=1;i<=7;i++)pt.push(new T.Vector3(.17-Math.cos(i*.42)*.17,.95+Math.sin(i*.42)*.17,0));canes=pop(tint(new T.TubeGeometry(new T.CatmullRomCurve3(pt),26,.048,7),i=>Math.floor((i/8|0)/2+(i%8)/4)%2?'#e02020':'#fff6f0'),cn)}
  {const l=[tint(new T.TorusGeometry(.5,.15,8,22),i=>i%3?'#1f7a35':'#2f9a48')];for(let i=0;i<10;i++){const a=i*.628,b=new T.SphereGeometry(.055,6,5);b.translate(Math.cos(a)*.5,Math.sin(a)*.5,.14);l.push(tint(b,()=>i%2?'#ff3b2e':'#ffd23f'))}for(const s of[-1,1]){const b=new T.ConeGeometry(.15,.32,6);b.rotateZ(s*Math.PI/2);b.translate(s*.17,-.5,.17);l.push(tint(b,()=>'#d81f26'))}wreaths=pop(mergeGeometries(l),wr)}
  // soft halos around the bulbs, stronger as it gets dark
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(gl.flatMap(p=>p.slice(0,3)),3));g.setAttribute('col',new T.Float32BufferAttribute(gl.flatMap((p,i)=>COLS[(i*3+2)%5].toArray().map(v=>v*(p[3]||.8))),3));g.setAttribute('aOn',new T.Float32BufferAttribute(new Float32Array(gl.length).fill(FAR),1));
  glow=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:uTime,uD:uDark,uH},vertexShader:`attribute float aOn;attribute vec3 col;uniform float uT,uD,uH;varying vec3 vC;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);float q=clamp((uT-aOn)*2.,0.,1.);vC=col*q*(.10+.42*uD)*(.85+.3*sin(uT*3.1+position.x*2.))*clamp(1.3+p.z/170.,0.,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(120.,1.9*uH*projectionMatrix[1][1]*.5/max(.5,-p.z));if(q<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:`varying vec3 vC;void main(){float a=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(vC*a*a,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));glow.frustumCulled=false;X.scene.add(glow);
  sets.push(big,canes,wreaths);for(const m of[...sets,glow])m.visible=false;
  // snow that drifts around whoever is looking
  const p=new Float32Array((LOW?450:1100)*3).map(()=>Math.random()*36),sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(p,3));
  sm=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:uTime,uA:uSnow,uH},vertexShader:`uniform float uT,uH;void main(){vec3 q=position+vec3(uT*.7+sin(uT+position.y)*.5,-uT*1.9,sin(uT*.8+position.x)*.6);q=mod(q-cameraPosition,36.)-18.+cameraPosition;vec4 p=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(.07*uH*projectionMatrix[1][1]*.5/max(.5,-p.z),1.5,11.);}`,fragmentShader:`uniform float uA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.93,.96,1.),uA*smoothstep(1.,.3,d));}`}));sm.frustumCulled=false;sm.visible=false;X.scene.add(sm)}
const setOn=(a,f,t,v)=>{for(let i=f;i<t;i++)a.array[i]=typeof v=='function'?v(i):v;a.needsUpdate=true},halo=()=>glow.geometry.attributes.aOn;
function paint(d,t0){for(const[s,f,t,tr]of d.parts){if(f==t||tr&&tr.xgone)continue;setOn(sets[s].on,f,t,s==0&&!tr?i=>t0+(i-f)/(t-f)*.9:i=>t0+.35+(i-f)/(t-f)*.6)}const n=d.g[1]-d.g[0]||1;setOn(halo(),d.g[0],d.g[1],i=>t0+(i-d.g[0])/n*.9);for(const[f,t,tr]of d.tg)if(!tr.xgone)setOn(halo(),f,t,t0+.6);for(const m of[...sets,glow])m.visible=true}
function wipe(d){for(const[s,f,t]of d.parts)setOn(sets[s].on,f,t,FAR);setOn(halo(),d.g[0],d.g[1],FAR);for(const[f,t]of d.tg)setOn(halo(),f,t,FAR)}

/* ---------- Jingle Bells, one note per house, then the whole chorus ---------- */
const TUNE=[[659,1],[659,1],[659,2],[659,1],[659,1],[659,2],[659,1],[784,1],[523,1.5],[587,.5],[659,4],[698,1],[698,1],[698,1.5],[698,.5],[698,1],[659,1],[659,1],[659,.5],[659,.5],[784,1],[784,1],[698,1],[587,1],[523,4]];
const bell=(f,at=0,v=.15)=>{X.tone(f,f*.998,.75,v,'sine',at);X.tone(f*2,f*1.996,.4,v*.4,'triangle',at);X.tone(f*5.4,f*5.3,.12,v*.16,'sine',at)};
function chorus(){let t=.2;for(const[f,l]of TUNE){bell(f,t);bell(f/2,t,.05);t+=l*.22}}

const GLAD=['Well, that saves me a ladder.','It\'s BEAUTIFUL!','Who hung those? The DOG?','Honey, come look!','My electric bill…','That beats my inflatable Santa.'];
function lightHouse(i,x,z,loud=1){const d=deco[i];if(!d||d.on||d.h.hp<=0)return false;d.on=1;lit++;emit('XH',i);paint(d,X.time()+(loud?.05:0));X.task('xmas');
  if(loud){bell(TUNE[note++%TUNE.length][0]);X.fine(250,'Unapproved holiday cheer');if(lit<NEED)X.hint(`${lit} of ${NEED} houses lit. Keep running!`);const p=X.npcs.find(n=>!n.away&&!n.down&&!n.bub&&H(n.x-d.h.x,n.z-d.h.z)<22);if(p&&R()<.45)X.say(p,p.barb?'NO LIGHTS BEFORE THE HOA VOTES!':pick(GLAD),2.6,p.barb?'loud':'love')}
  if(lit>=NEED&&!fin&&loud&&!N.mute)finale(x,z);return true}
function finale(x,z){if(fin)return;fin=1;emit('XF',Math.round(x),Math.round(z));duskT=95;const t=X.time()+.9;deco.forEach(d=>{if(!d||d.on||d.h.hp<=0)return;d.on=1;lit++;paint(d,t+H(d.h.x-x,d.h.z-z)/55)});
  X.sfx('task');chorus();X.shake(.25);X.banner('MERRY CHRISTMAS! The whole neighborhood is lit!','task');X.fine(5000,'Lit up an entire subdivision');for(let i=0;i<34;i++)debris(x,floor(x,z)+1.2,z,rr(-7,7),rr(6,15),rr(-7,7),rr(.06,.14),pick(['#ff3b2e','#ffc02e','#3fe05a','#3f9dff','#ffffff']),3)}

/* ---------- being wrapped up ---------- */
function wrapDog(dog,small){const r=small?.26:.215,z0=small?-.33:-.38,z1=small?.27:.3,n=LOW?26:40,pt=[],grp=new T.Group(),hd=new T.Group();
  for(let i=0;i<=90;i++){const u=i/90,a=u*5*6.283,q=1+Math.sin(u*17)*.09;pt.push(new T.Vector3(Math.cos(a)*r*q,Math.sin(a)*r*q*1.02,lerp(z0,z1,u)+Math.sin(a*2+1)*.035))}
  const cv=new T.CatmullRomCurve3(pt),b=bulbs(n,.027);for(let i=0;i<n;i++){cv.getPointAt((i+.5)/n,_v);b.setMatrixAt(i,_m.makeTranslation(_v.x*1.07,_v.y*1.07,_v.z))}grp.add(new T.Mesh(new T.TubeGeometry(cv,LOW?110:180,.0065,4),wireM),b);dog.body.add(grp);
  const p2=[];for(let i=0;i<=44;i++){const a=i/44*2*6.283;p2.push(new T.Vector3(Math.cos(a)*(small?.19:.2),(small?.12:.13)+Math.sin(a*1.5)*.05,(small?0:-.03)+Math.sin(a)*.19))}const c2=new T.CatmullRomCurve3(p2),b2=bulbs(14,.025);for(let i=0;i<14;i++){c2.getPointAt((i+.5)/14,_v);b2.setMatrixAt(i,_m.makeTranslation(_v.x,_v.y,_v.z))}hd.add(new T.Mesh(new T.TubeGeometry(c2,60,.006,4),wireM),b2);dog.head.add(hd);return[grp,hd]}
function dressUp(dog,on){if(!dog)return;if(on&&!dog.xm)dog.xm=wrapDog(dog,dog.small);if(dog.xm)for(const g of dog.xm)g.visible=!!on}
/* the loose end drags behind; what falls off stays on the ground */
const TN=22;let litter,litI=0;
function strand(){const m=bulbs(TN,.06),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(TN*3),3));const l=new T.Line(g,lineM);l.frustumCulled=false;X.scene.add(m,l);return{m,l,p:[]}}
function drawStrand(s,pts){s.m.visible=s.l.visible=pts.length>1;if(pts.length<2)return;const a=s.l.geometry.attributes.position;pts.forEach((p,i)=>{a.setXYZ(i,p[0],p[1],p[2]);s.m.setMatrixAt(i,_m.makeTranslation(p[0],p[1]+.04,p[2]))});s.m.count=pts.length;s.l.geometry.setDrawRange(0,pts.length);a.needsUpdate=true;s.m.instanceMatrix.needsUpdate=true}
function trail(o,D,k,dt){o.xs=o.xs||strand();const p=o.xs.p,l=p[0];if(!l||H(D.x-l[0],D.z-l[2])>.5*Math.max(1,k*.6)){if(l&&H(D.x-l[0],D.z-l[2])>9)p.length=0;p.unshift([D.x,D.y+.15*k,D.z,floor(D.x,D.z,D.y+1)+.07]);while(p.length>TN-1){const q=p.pop();drop(q[0],q[3],q[2])}}
  for(const q of p)q[1]=Math.max(q[3],q[1]-dt*7);drawStrand(o.xs,[[D.x-Math.sin(D.yaw)*.42*k,D.y+.6*k,D.z-Math.cos(D.yaw)*.42*k],...p])}
function drop(x,y,z){if(!litter){litter=bulbs(LOW?120:320,.065);X.scene.add(litter)}litter.setMatrixAt(litI,_m.makeTranslation(x,y+.03,z));litI=(litI+1)%litter.count;litter.instanceMatrix.needsUpdate=true}
const hideTrail=o=>{if(o.xs){o.xs.p.length=0;o.xs.m.visible=o.xs.l.visible=false}};
function tangle(p,how){const D=p.D;if(D.xm)return;D.xm=1;p.xmT=X.time();X.use(p);X.sfx('spring',D);X.sfx('bell',D);puff(D.x,D.y+.6,D.z,.5,6,'#fff6d8',3);for(let i=0;i<10;i++)debris(D.x,D.y+.7,D.z,rr(-4,4),rr(3,7),rr(-4,4),.07,pick(['#ff3b2e','#ffc02e','#3fe05a','#3f9dff']),1.6);D.vy=Math.max(D.vy,4.5);
  X.banner(how||(fin?'Tangled again!':'TANGLED! Now run past the houses.'),'task');if(!how)X.hint(fin?(LOW?'Vanish: slip out':'Q: slip out'):LOW?'Every house you pass lights up. Vanish: slip out':'Every house you pass lights up. Q: slip out')}
function untangle(p){p.D.xm=0;p.xmCd=X.time()+8;hideTrail(p);X.use(p);X.hint('Slipped right out of the lights')}

/* ---------- the big tangle on the lawn ---------- */
const pile={x:0,y:0,z:0};
function buildPile(home){const f=Math.max(...home.r.map(r=>r[3])),g0=home.garage||[0,f];let b=null;for(const[a,c]of[[2.6,14],[-2.8,14],[4,14],[-4.5,13],[0,16]]){const q=toWorld(home,g0[0]*.2+a,f+c);if(!trees.some(t=>t.k<4&&H(t.x-q[0],t.z-q[1])<1.8)){b=q;break}}b=b||toWorld(home,2.6,f+13);pile.x=b[0];pile.z=b[1];pile.y=terrain(...b);
  const g=pile.g=new T.Group(),n=LOW?60:110,m=bulbs(n,.06),pt=[];for(let i=0;i<150;i++){const a=i*.55,q=.35+.55*Math.abs(Math.sin(i*.37));pt.push(new T.Vector3(Math.cos(a)*q*(1+.2*Math.sin(i)),.1+.42*Math.abs(Math.sin(i*.23+Math.cos(i*.11)*2)),Math.sin(a*1.13)*q))}const cv=new T.CatmullRomCurve3(pt);for(let i=0;i<n;i++){cv.getPointAt((i+.5)/n,_v);m.setMatrixAt(i,_m.makeTranslation(_v.x,_v.y+.03,_v.z))}
  const w=new T.Mesh(new T.TubeGeometry(cv,420,.012,4),wireM),bx=new T.Mesh(new T.BoxGeometry(.8,.45,.6),new T.MeshStandardMaterial({color:'#b58a55',roughness:.9}));bx.position.set(.95,.23,.35);bx.rotation.y=.5;w.castShadow=bx.castShadow=true;g.add(w,m,bx);g.position.set(pile.x,pile.y,pile.z);X.scene.add(g)}

/* ---------- the golden doodle two doors down ---------- */
const gd={x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,h:1.5,scale:1.02,st:'in',t:0,a:0,dir:1,ground:true,pt:0,yr:0,link:null,wt:0,wrap:0,tt:0,age:0,early:0};
export const callDoodle=()=>{gd.early=1;emit('XD')};   // picked from the quest list: come out right away
let gh,door=[0,0],link,netS=null,sendT=0;
function buildDoodle(){gh=houses[29];const f=gh.door||[0,Math.max(...gh.r.map(r=>r[3]))];door=toWorld(gh,f[0],f[1]+1.1);home();gd.dog=new Dog(X.scene,LOW||X.low(),{tip:'#e8b055',root:'#8f5a1f',light:'#f2c274',collar:'#c4281f',doodle:1});gd.dog.root.visible=false}
function home(){gd.st='in';gd.wt=0;gd.link=null;gd.xm=0;gd.x=door[0];gd.z=door[1];gd.y=floor(...door,1);gd.vx=gd.vz=gd.vy=0;gd.yaw=Math.atan2(-gh.sa,gh.ca)}
const folks=()=>{const l=[];for(const p of X.P)if(!p.D.fly)l.push(p);if(N.on)for(const r of remotes())if(r.placed&&!r.space)l.push(r);return l};
const WOOF=['WOOF!','Play! PLAY!','Chase me!','Again! AGAIN!','Best day EVER!','Zoomies!!'];
const yell=t=>{X.say(gd,t||pick(WOOF),1.6,'love');gd.dog.bark=1;X.sfx('yap',gd,.7)};
function out(){home();gd.st='run';gd.vy=6;gd.ground=false;gd.t=gd.pt=0;puff(gd.x,gd.y+.6,gd.z,.6,8,'#fff',4);X.sfx('thud',gd);yell('A FRIEND!!');X.later(1.2,()=>X.say({x:door[0],y:floor(...door,1),z:door[1],h:2.2},'GOLDIE! GET BACK IN HERE!',2.6,'loud'));greet()}
function greet(){if(!gd.met){gd.met=1;X.banner('Goldie wants to play!','task')}}
function moveTo(x,z,sp,dt){const dx=x-gd.x,dz=z-gd.z,d=H(dx,dz)||.01,v=Math.min(sp,d*5),k=1-Math.exp(-dt*(gd.ground?7:2.5));gd.vx=lerp(gd.vx,dx/d*v,k);gd.vz=lerp(gd.vz,dz/d*v,k);return d}
function hop(v=8.5){if(gd.ground){gd.vy=v;gd.ground=false}}
function think(dt){const t=X.time(),l=folks();let p=null,bd=1e9;for(const q of l){const d=H(q.D.x-gd.x,q.D.z-gd.z)-(q===gd.link?6:0);if(d<bd){bd=d;p=q}}gd.t+=dt;if(gd.st!='in')gd.pt+=dt;gd.flop=gd.bow=0;
  if(gd.st=='in'){gd.wt+=dt;if(p&&bd<64&&gd.wt>5&&(gd.age>300||gd.early))out();return}   // she waits five minutes: Danny's fireworks come first
  if(!p||bd>125){home();return}
  const D=p.D,d=H(D.x-gd.x,D.z-gd.z),s=clamp(D.scale,.7,4),sp=H(D.vx,D.vz),big=D.rage>0;
  // no way through: she turns up right behind you, like dogs do
  if(d>11&&gd.st!='fetch'){gd.far=(gd.far||0)+dt;if(gd.far>5||d>70&&gd.far>1){for(let i=0;i<12;i++){const a=D.yaw+Math.PI+(i%2?1:-1)*i*.25,x=D.x+Math.sin(a)*7,z=D.z+Math.cos(a)*7;if(!insideHouse(x,z,.6)){gd.x=x;gd.z=z;gd.y=Math.max(floor(x,z,D.y+1),swimY(x,z));puff(x,gd.y+.5,z,.5,6,'#fff',3);break}}gd.far=0}}else gd.far=0;
  if(gd.st=='run'){moveTo(D.x,D.z,Math.max(14.5,sp+3),dt);if(d<4.5*s){gd.st='play';gd.a=Math.atan2(gd.z-D.z,gd.x-D.x);gd.tt=t+3;yell()}}
  else if(gd.st=='fetch'){if(moveTo(gd.fx,gd.fz,14,dt)<1.3||gd.t>5&&gd.fx!=pile.x){gd.xm=1;gd.st='run';gd.wrap=0;X.sfx('spring',gd);puff(gd.x,gd.y+.5,gd.z,.5,6,'#fff6d8',3);hop(7);yell('LOOK WHAT I FOUND!')}else if(gd.t>14)gd.st='run'}
  else if(gd.st=='trick'){if(gd.trick=='bow'){gd.vx*=.8;gd.vz*=.8;gd.face=Math.atan2(D.x-gd.x,D.z-gd.z);gd.bow=1;if(gd.t>.5&&!gd.bk){gd.bk=1;yell()}if(gd.t>1.4)gd.st='play'}
    else if(gd.trick=='roll'){gd.vx*=.8;gd.vz*=.8;gd.flop=1;if(gd.t>1.9){gd.st='play';hop(6)}}
    else if(gd.trick=='dash'){moveTo(gd.tx,gd.tz,14,dt);if(gd.t>1.5||H(gd.tx-gd.x,gd.tz-gd.z)<1.5)gd.st='run'}
    else{moveTo(D.x*2-gd.sx,D.z*2-gd.sz,11,dt);if(gd.t>.75)gd.st='play'}}
  else{ // running circles around you
    const r=(big?1.5*s:2.5*Math.max(1,s))+Math.sin(t*1.3)*.7,w=(9.2+Math.sin(t*.9)*1.6)/r;gd.a+=w*gd.dir*dt;if(sp>4)gd.a+=ang(Math.atan2(-D.vz,-D.vx)+gd.dir*1.35,gd.a)*dt*.9;
    moveTo(D.x+D.vx*.3+Math.cos(gd.a)*r,D.z+D.vz*.3+Math.sin(gd.a)*r,Math.max(11.5,sp+5.5),dt);if(d>13)gd.st='run';
    if(D.flop&&d<5){gd.st='trick';gd.trick='roll';gd.t=0}
    else if(t>gd.tt){gd.tt=t+rr(3,6.5);gd.t=0;gd.bk=0;const q=R();if(sp>5){if(q<.5)hop(7);else gd.dir*=-1;if(q>.75)yell()}else if(q<.28){gd.st='trick';gd.trick='bow'}else if(q<.45){gd.dir*=-1;hop(6)}else if(q<.6&&!gd.xm){gd.st='trick';gd.trick='dash';const a=rr(0,6.28);gd.tx=gd.x+Math.cos(a)*11;gd.tz=gd.z+Math.sin(a)*11}else if(q<.82&&!big&&s<1.6){gd.st='trick';gd.trick='over';gd.sx=gd.x;gd.sz=gd.z;hop(9.5)}else yell()}
    // tangles: she runs through your lights, or fetches some and wraps you up
    if(D.xm&&!gd.xm&&d<4*s){if((gd.wrap+=dt)>1.5)tieUp(p)}
    else if(gd.xm&&D.xm&&!gd.link)tieUp(p);
    else if(gd.xm&&!D.xm&&!(p.xmCd>t)&&d<4.5*s&&!big&&!D.ride){if((gd.wrap+=w*dt)>8)tieUp(p)}
    else if(!D.xm&&!gd.xm&&!(p.xmCd>t)&&gd.pt>13&&!D.ride){gd.st='fetch';gd.t=gd.pt=0;const e=nearestSpot();gd.fx=e[0];gd.fz=e[1]}}
  if(gd.link){const L=gd.link.D;if(!L.xm||!l.includes(gd.link)){if((gd.lk=(gd.lk||0)+dt)>1.5)gd.link=null}else{gd.lk=0;const e=H(L.x-gd.x,L.z-gd.z);if(e>7.5){const k=Math.min(30,(e-7.5)*9)*dt*3;gd.vx+=(L.x-gd.x)/e*k;gd.vz+=(L.z-gd.z)/e*k}}}}
/* your lawn if it is close, otherwise she pulls a string off the nearest house */
function nearestSpot(){if(H(pile.x-gd.x,pile.z-gd.z)<60)return[pile.x,pile.z];let b=[gd.x+6,gd.z],bd=1e9;for(const d of deco)if(d&&d.h.hp>0&&d.h.door){const q=toWorld(d.h,d.h.door[0],d.h.door[1]+1.5),e=H(q[0]-gd.x,q[1]-gd.z);if(e<bd){bd=e;b=q}}return b}
/* both of you, one string of lights */
function tieUp(p){gd.wrap=0;gd.xm=1;gd.link=p;gd.lk=0;hop(5);yell('UH OH.');if(p.remote)emit('XT',p.slot);else tied(p)}
function tied(p){if(!p.D.xm)tangle(p,'TANGLED! Goldie wrapped you both in Christmas lights!');else X.banner('Now Goldie is tangled up too!','task');X.use(p);X.task('doodle');X.fine(600,'Two dogs, one string of lights')}
function body(dt){const o=gd,water=swimY(o.x,o.z);o.x+=o.vx*dt;o.z+=o.vz*dt;o.vy-=24*dt;o.y+=o.vy*dt;for(const p of X.P){const D=p.D,dx=o.x-D.x,dz=o.z-D.z,e=H(dx,dz)||.1,m=.45+.75*Math.max(.8,D.scale);if(e<m&&Math.abs(o.y-D.y)<1&&!D.ride){o.x+=dx/e*(m-e)*.5;o.z+=dz/e*(m-e)*.5}}wallPush(o,.45,o.y);let blocked=0;fencesNear(o.x,o.z,.4,(f,n)=>{if(o.y>f.y+1.5)return;const k=n>=0?1:-1,q=.46-Math.abs(n);o.x+=f.nx*k*q;o.z+=f.nz*k*q;blocked=1});if(blocked)hop(10.8);
  let f=floor(o.x,o.z,o.y+.5);o.swim=waterAt(o.x,o.z)>-50&&water>f;if(o.swim)f=water;if(o.y<=f){if(o.vy<-6)puff(o.x,f+.05,o.z,.2,2,'#d8ccb0',1);o.y=f;o.vy=0;o.ground=true}else if(o.y>f+.25)o.ground=false}
function pose(dt){const o=gd,sp=H(o.vx,o.vz),g=o.dog.root;g.visible=o.st!='in'&&X.nearest({x:o.x,z:o.z})<(X.low()?95:170);if(!g.visible)return;const far=X.nearest({x:o.x,z:o.z}),n=X.low()?far<7?9:6:far<12?18:11;if(o.detail!=n)o.dog.detail(o.detail=n);const old=o.yaw,w=sp>.8?Math.atan2(o.vx,o.vz):o.bow?o.face:o.yaw;o.yaw+=ang(w,o.yaw)*Math.min(1,dt*11);o.yr=lerp(o.yr,clamp(ang(o.yaw,old)/Math.max(dt,.001),-9,9),.2);o.tilt=lerp(o.tilt||0,o.bow?.36:0,Math.min(1,dt*9));
  g.position.set(o.x,o.y+o.tilt*.16+(o.bow?Math.abs(Math.sin(X.time()*11))*.05:0),o.z);g.rotation.set(o.tilt,o.yaw,0);g.scale.setScalar(o.scale);o.dog.update(dt,{speed:sp,vy:o.vy,ground:o.ground,flop:o.flop,swim:o.swim,yawRate:o.yr,hold:false,rage:false})}
function drawLink(){link=link||strand();const p=gd.st!='in'&&gd.link;if(!p||!p.D){link.m.visible=link.l.visible=false;return}const D=p.D,l=[],d=H(D.x-gd.x,D.z-gd.z),sag=clamp(1.5-d*.17,.08,1.2);for(let i=0;i<TN;i++){const t=i/(TN-1),x=lerp(gd.x,D.x,t),z=lerp(gd.z,D.z,t);l.push([x+Math.sin(t*9+d)*.1*sag,Math.max(terrain(x,z)+.07,lerp(gd.y+.55,D.y+.6*D.scale,t)-Math.sin(t*3.1416)*sag),z])}drawStrand(link,l)}

/* ---------- every frame ---------- */
let treeSet=null,tsN=-1;const inWorld=t=>{if(trees.length!=tsN){treeSet=new Set(trees);tsN=trees.length}return treeSet.has(t)};
export function stepXmas(dt){const t=X.time(),texas=X.P[0].D.x>-300;uH.value=innerHeight*Math.min(devicePixelRatio,1.4);
  pile.g.visible=X.nearest(pile)<150;
  for(const p of X.P){const D=p.D;if(!D.xm&&!(p.xmCd>t)&&!D.fly&&H(D.x-pile.x,D.z-pile.z)<1.25+.35*D.scale&&Math.abs(D.y-pile.y)<2.2)tangle(p);
    if(D.xm&&D.cool>2.4&&t-(p.xmT||0)>.5)untangle(p);dressUp(p.dog,D.xm);if(D.xm&&p.dog&&D.x>-480)trail(p,D,D.scale,dt);else hideTrail(p)}
  if(N.on)for(const r of remotes()){const on=r.s&&(r.s[8]&2048);r.D.xm=on?1:0;dressUp(r.dog,on);if(on&&r.placed&&!r.space)trail(r,r.D,r.D.scale,dt);else hideTrail(r)}
  // the doodle: one device decides, the others follow along
  gd.age+=dt;const boss=isHost();if(boss){netS=null;think(dt);if(gd.st!='in')body(dt);if(N.on&&N.R.size&&(sendT-=dt)<0){sendT=.08;const l=gd.link;sendFast('gd',...[gd.x,gd.y,gd.z,gd.yaw,gd.vx,gd.vy,gd.vz].map(v=>+v.toFixed(2)),(gd.st!='in'?1:0)|(gd.ground?2:0)|(gd.xm?4:0)|(gd.flop?8:0)|(gd.bow?16:0)|(gd.swim?32:0),l?l.remote?l.slot:N.slot:0)}}
  else if(netS){const a=netS,fl=a[7],k=1-Math.exp(-dt*12),was=gd.st;gd.st=fl&1?'run':'in';const far=was=='in'||H(a[0]-gd.x,a[2]-gd.z)>12;gd.x=far?a[0]:lerp(gd.x,a[0]+a[4]*.05,k);gd.y=far?a[1]:lerp(gd.y,a[1],k);gd.z=far?a[2]:lerp(gd.z,a[2]+a[6]*.05,k);gd.vx=a[4];gd.vy=a[5];gd.vz=a[6];gd.face=a[3];gd.ground=!!(fl&2);gd.xm=fl&4?1:0;gd.flop=fl&8;gd.bow=fl&16;gd.swim=!!(fl&32);gd.link=a[8]?a[8]==N.slot?X.P[0]:N.R.get(a[8])||null:null;if(gd.st!='in')greet()}
  pose(dt);dressUp(gd.dog,gd.xm);if(gd.xm&&gd.st!='in'&&!gd.link)trail(gd,gd,1,dt);else hideTrail(gd);drawLink();
  // who is close enough to which house
  if((checkT-=dt)<0){checkT=.12;const go=X.P.filter(p=>p.D.xm).map(p=>[p.D.x,p.D.z,p.D.rage>0?34:20]);if(boss&&gd.xm&&gd.st!='in')go.push([gd.x,gd.z,18]);
    for(const[x,z,r]of go){let b=-1,bd=1e9;deco.forEach((d,i)=>{if(!d||d.on||d.h.hp<=0)return;const e=H(d.h.x-x,d.h.z-z)-d.h.rad;if(e<r&&e<bd){bd=e;b=i}});if(b>=0){X.use(X.P[0]);lightHouse(b,x,z)}}
    if(lit)deco.forEach(d=>{if(!d||!d.on)return;if(d.h.hp<=0){if(!d.off){d.off=1;wipe(d)}return}for(const q of d.parts)if(q[3]&&!q[3].xgone&&!inWorld(q[3])){q[3].xgone=1;setOn(big.on,q[1],q[2],FAR);for(const[f,e,tr]of d.tg)if(tr===q[3])setOn(halo(),f,e,FAR)}})}
  // dusk comes on as the street lights up
  if(duskT>0)duskT-=dt;XM.show=duskT>68;const w=!texas?0:duskT>0?.86:!fin&&lit&&X.P.some(p=>p.D.xm)?.18+lit/NEED*.5:0;XM.dark=lerp(XM.dark,w,Math.min(1,dt*.7));uDark.value=XM.dark;uSnow.value=lerp(uSnow.value,texas&&duskT>0?.85:0,Math.min(1,dt*.6));sm.visible=uSnow.value>.02;X.use(X.P[0])}
export const XMAS_WHERE={xmas:()=>{const D=X.cur().D;if(!D.xm)return pile;let b=null,bd=1e9;for(const d of deco)if(d&&!d.on&&d.h.hp>0){const e=H(d.h.x-D.x,d.h.z-D.z);if(e<bd){bd=e;b=d.h}}return b},doodle:()=>gd.st=='in'?{x:door[0],z:door[1]}:gd};
export function initXmas(x,h){X=x;buildDeco();buildPile(h);buildDoodle();
  addEvent('XD',()=>{gd.early=1});addEvent('XH',(r,e)=>lightHouse(e[1]|0,r.D.x,r.D.z));
  addEvent('XF',(r,e)=>{const on=N.on;N.mute=0;N.on=0;try{finale(clamp(+e[1]||0,-500,400),clamp(+e[2]||0,-500,600))}finally{N.on=on;N.mute=1}});   // same show here, without sending it back
  addEvent('XT',(r,e)=>{if(e[1]==N.slot){N.mute=0;tied(X.P[0]);N.mute=1}});addFast('gd',(r,m)=>{if(!isHost())netS=m.slice(2)});
  snapMore.push(go=>go('xh',deco.map((d,i)=>d&&d.on?i:-1).filter(i=>i>=0)));snapApply.xh=i=>{lightHouse(i|0,0,0,0);if(lit>NEED)fin=1}}
export const xmasDebug={gd,pile,deco,XM,lightHouse,finale,tangle,get lit(){return lit},get fin(){return fin},get big(){return big}};
