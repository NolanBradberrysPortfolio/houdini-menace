// Loose objects, fences, particles and the light physics that lets everything be knocked around.
import {N,emit} from './net.js';
import {T,W,C,R,rr,pick,clamp,lerp,mergeGeometries,TX,terrain,waterAt,roadDist,segDist,roofAt,wallPush,insideHouse,houses,pools,drives,toWorld,toLocal,trees,RAIL,X0,Z0,X1,Z1,LOW} from './gfx.js';

/* ---------- shapes ---------- */
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,s=14)=>new T.CylinderGeometry(a,b,h,s),sph=(r,s=14)=>new T.SphereGeometry(r,s,s*.7|0),cone=(r,h,s=14)=>new T.ConeGeometry(r,h,s),tor=(r,t,s=20)=>new T.TorusGeometry(r,t,8,s);
function P(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
  g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));g.deleteAttribute('uv');
  const c=C(color),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g}
const M=(...a)=>mergeGeometries(a);
const wheel=(x,y,z,r=.34)=>[P(cyl(r,r,.24,16),'#23211f',x,y,z,0,0,Math.PI/2),P(cyl(r*.55,r*.55,.26,10),'#c9c9c6',x,y,z,0,0,Math.PI/2)];
function car(body,type){   // 0 SUV, 1 pickup, 2 sedan
  const ex=(pts,w,bev,arch)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))s.lineTo(...p);if(arch){for(const z of[1.42,-1.42]){s.lineTo(z+.44,-.46);s.absarc(z,-.44,.44,0,Math.PI,false);s.lineTo(z-.44,-.46)}}s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.7,bevelOffset:-bev*.7,bevelSegments:3,curveSegments:10});g.translate(0,0,-(w-bev*2)/2);g.rotateY(-Math.PI/2);return g};
  const lo=[[-2.26,-.46],[-2.3,.0],[-2.2,type==2?.16:.24],[-1,.26],[.95,.22],[1.95,.1],[2.24,-.06],[2.3,-.46]],gh=[[[-2.16,.22],[-1.92,.74],[-1.5,.84],[.1,.84],[1.12,.2]],[[-.62,.22],[-.5,.8],[-.3,.86],[.35,.84],[1.2,.2]],[[-1.75,.2],[-1.0,.62],[-.6,.7],[.05,.7],[1.12,.18]]][type],top=gh[2][1];
  const g=[P(ex(lo,1.88,.1,1),body),P(ex(gh,1.56,.16),'#0c1116'),P(ex([[gh[1][0]+.12,top-.03],[gh[2][0],top+.022],[gh[3][0]-.02,top+.022],[gh[3][0]+.16,top-.06]],1.36,.05),body),P(box(1.7,.16,4.2),'#1b1a1a',0,-.5,0)];
  for(const s of[-1,1]){const w=(z)=>[P(cyl(.36,.36,.25,22),'#191817',s*.84,-.42,z,0,0,Math.PI/2),P(cyl(.24,.24,.262,18),'#9ea2a6',s*.84,-.42,z,0,0,Math.PI/2),...[0,1,2,3,4].map(i=>P(box(.27,.05,.42),'#c8ccd0',s*.842,-.42,z,i*.628,0,0)),P(cyl(.06,.06,.275,8),'#55585b',s*.84,-.42,z,0,0,Math.PI/2)];
    g.push(...w(1.42),...w(-1.42),P(sph(.17,12),'#f4f6f8',s*.68,.0,2.13,0,0,0,1.25,.62,.7),P(box(.2,.26,.12),'#b01a14',s*.8,.06,-2.24),P(sph(.11,10),body,s*1.0,.3,.82,0,0,0,1,.75,.7),P(box(.012,.03,1.3),'#1b1a1a',s*.945,.1,.35),P(box(.012,.62,.018),'#1b1a1a',s*.943,-.1,.98),P(box(.012,.66,.018),'#1b1a1a',s*.943,-.1,-.12),P(box(.03,.035,.16),'#c8ccd0',s*.95,.08,.1));
    if(type!=1)g.push(P(box(.05,.56,.07),body,s*.755,.5,-.3))}
  g.push(P(box(1.2,.2,.05),'#1b1a1a',0,-.12,2.29),P(box(1.7,.12,.12),'#26272a',0,-.36,2.27),P(box(1.7,.12,.12),'#26272a',0,-.36,-2.27),P(box(.34,.13,.03),'#e9ecef',0,-.12,-2.31));
  if(type==1)g.push(P(box(1.5,.06,1.6),'#141313',0,.27,-1.42),P(box(.12,.16,1.62),body,.84,.33,-1.42),P(box(.12,.16,1.62),body,-.84,.33,-1.42),P(box(1.8,.16,.12),body,0,.33,-2.18));
  return M(...g)}
const stick=(x0,y0,x1,y1,z,c,r=.02)=>{const l=Math.hypot(x1-x0,y1-y0);return P(cyl(r,r,l,6),c,(x0+x1)/2,(y0+y1)/2,z,0,0,Math.atan2(-(x1-x0),y1-y0))};
/* r radius, hh half height, m mass, v fine in dollars, n label, br speed that breaks it, top can stand on it */
export const K={
  bin:{r:.34,hh:.55,m:1.4,v:35,n:'Trash cart tipped',top:1,g:M(P(box(.6,.86,.66),'#2f5a3a',0,-.06,0),P(box(.68,.08,.78),'#26492f',0,.42,.02),P(box(.5,.05,.08),'#26492f',0,.44,-.42),...wheel(.3,-.44,-.28,.12),...wheel(-.3,-.44,-.28,.12))},
  recyc:{r:.34,hh:.55,m:1.3,v:35,n:'Recycling "sorted"',top:1,g:M(P(box(.6,.86,.66),'#2c5f8e',0,-.06,0),P(box(.68,.08,.78),'#d8b43a',0,.42,.02),...wheel(.3,-.44,-.28,.12),...wheel(-.3,-.44,-.28,.12))},
  mail:{r:.16,hh:.62,m:.9,v:60,n:'Federal mailbox crime',g:M(P(box(.09,1,.09),'#1d1c1c',0,-.12,0),P(box(.2,.16,.46),'#1d1c1c',0,.42,.05),P(cyl(.1,.1,.46,12),'#1d1c1c',0,.5,.05,Math.PI/2),P(box(.02,.14,.06),'#c8281e',.11,.55,-.02),P(box(.24,.05,.24),'#e8e4da',0,-.6,0))},
  gnome:{r:.16,hh:.3,m:.35,v:45,n:'Gnome-icide',br:7,g:M(P(cone(.15,.3),'#c5372c',0,.16,0),P(sph(.1),'#eab894',0,.02,.01),P(sph(.09),'#f2eee4',0,-.05,.05),P(cyl(.1,.15,.24),'#3a6ea5',0,-.17,0),P(sph(.03,8),'#d98c70',0,.03,.11))},
  flam:{r:.17,hh:.42,m:.25,v:40,n:'Flamingo displaced',g:M(P(sph(.16),'#f0709a',0,.12,0,0,0,0,.8,.7,1.25),P(cyl(.025,.03,.34,8),'#f0709a',0,.3,.18,.35),P(sph(.06,10),'#f58bab',0,.46,.24),P(cone(.03,.09,8),'#2d2523',0,.44,.31,1.8),P(cyl(.01,.01,.44,5),'#444',.03,-.2,0),P(cyl(.01,.01,.44,5),'#444',-.03,-.2,0))},
  chair:{r:.32,hh:.4,m:.5,v:25,n:'Lawn chair relocated',g:M(P(box(.56,.05,.54),'#f4f1e8',0,0,0),P(box(.56,.6,.05),'#3c8f9c',0,.3,-.28,-.2),P(box(.05,.05,.5),'#f4f1e8',.29,.2,0),P(box(.05,.05,.5),'#f4f1e8',-.29,.2,0),...[[-.24,.22],[.24,.22],[-.24,-.22],[.24,-.22]].map(q=>P(box(.045,.4,.045),'#f4f1e8',q[0],-.2,q[1])))},
  grill:{r:.38,hh:.52,m:1.6,v:120,n:'Grill made airborne',rocket:1,top:1,g:M(P(box(.7,.5,.46),'#2a2a2c',0,-.2,0),P(cyl(.24,.24,.72,14,1),'#8c2f25',0,.16,0,0,0,Math.PI/2),P(box(1.14,.04,.4),'#b9b6ae',0,.08,0),P(cyl(.12,.12,.3,12),'#eceae4',0,-.32,.3),P(box(.44,.03,.03),'#ddd',0,.26,.25))},
  hyd:{r:.2,hh:.42,m:3,v:250,n:'Hydrant liberated',hyd:1,g:M(P(cyl(.13,.16,.62,12),'#e5b52e',0,-.08,0),P(sph(.14),'#e5b52e',0,.24,0),P(cyl(.06,.06,.44,8),'#e5b52e',0,.06,0,0,0,Math.PI/2),P(cyl(.21,.21,.06,12),'#c4982a',0,-.38,0),P(cyl(.04,.04,.1,6),'#7f2119',0,.39,0))},
  ball:{r:.2,hh:.2,m:.2,v:5,n:'Unlicensed soccer',round:1,e:.72,g:M(P(new T.IcosahedronGeometry(.2,2),'#f7f5ee'),...[[0,1,0],[0,-1,0],[1,.3,0],[-1,-.3,0],[0,.2,1],[0,-.2,-1]].map(d=>{const v=new T.Vector3(...d).normalize();return P(sph(.075,8),'#24262b',v.x*.14,v.y*.14,v.z*.14)}))},
  tennis:{r:.1,hh:.1,m:.08,v:2,n:'Ball!',round:1,e:.7,g:M(P(sph(.1),'#cfe63a'),P(tor(.086,.012),'#f6f6e8',0,0,0,.5,.4,0))},
  beach:{r:.36,hh:.36,m:.1,v:8,n:'Beach ball incident',round:1,e:.85,g:M(...[0,1,2,3,4,5].map(i=>P(new T.SphereGeometry(.36,4,12,i*Math.PI/3,Math.PI/3),['#e2483b','#f7f3e6','#f0c23a','#f7f3e6','#3a86c4','#f7f3e6'][i])))},
  box:{r:.26,hh:.2,m:.4,v:30,n:'Package intercepted',top:1,g:M(P(box(.5,.38,.42),'#c4955d'),P(box(.51,.39,.07),'#e0c48f'),P(box(.16,.01,.12),'#fff',.12,.2,.12))},
  cone:{r:.2,hh:.34,m:.3,v:15,n:'Cone knocked',g:M(P(cone(.18,.64),'#e8642a',0,.02,0),P(cyl(.095,.13,.12),'#fff',0,.03,0),P(box(.4,.05,.4),'#e8642a',0,-.31,0))},
  santa:{r:.7,hh:1.3,m:.35,v:150,n:'Santa deflated',inf:1,g:M(P(sph(.68,18),'#cc2f2a',0,-.4,0,0,0,0,1,1.05,.95),P(cyl(.69,.69,.16,18),'#26201f',0,-.42,0),P(box(.26,.22,.06),'#eec14b',0,-.42,.68),P(sph(.36,16),'#f0bf9c',0,.46,.05),P(sph(.32,14),'#fff',0,.33,.17,0,0,0,1,.9,.8),P(sph(.07,8),'#d97a62',0,.5,.41),P(sph(.035,6),'#222',.12,.58,.36),P(sph(.035,6),'#222',-.12,.58,.36),P(cone(.33,.6,16),'#cc2f2a',.05,1,0,0,0,-.16),P(tor(.31,.08),'#fff',0,.76,0,Math.PI/2),P(sph(.1,8),'#fff',.12,1.29,0),P(sph(.24,10),'#cc2f2a',.7,-.1,.1),P(sph(.24,10),'#cc2f2a',-.7,-.1,.1),P(sph(.26,10),'#26201f',.3,-1.12,.12),P(sph(.26,10),'#26201f',-.3,-1.12,.12))},
  snow:{r:.6,hh:1.15,m:.35,v:150,n:'Snowman deflated',inf:1,g:M(P(sph(.62,18),'#f7f8fb',0,-.55,0),P(sph(.45,16),'#f7f8fb',0,.22,0),P(sph(.32,16),'#f7f8fb',0,.76,0),P(cone(.05,.32,8),'#ea7a28',0,.76,.44,Math.PI/2),P(cyl(.24,.24,.3,14),'#25262c',0,1.12,0),P(cyl(.36,.36,.04,16),'#25262c',0,.98,0),P(tor(.34,.09),'#2f8a58',0,.5,0,Math.PI/2),...[[.1,.85,.29],[-.1,.85,.29],[0,.3,.45],[0,.14,.45]].map(q=>P(sph(.035,6),'#222',...q)))},
  dino:{r:.65,hh:1.2,m:.35,v:175,n:'Festive T. rex deflated',inf:1,g:M(P(sph(.55,16),'#58a34a',0,-.35,-.05,0,0,0,.95,1.15,1),P(sph(.38,16),'#58a34a',0,.6,.18,0,0,0,.85,.9,1.2),P(box(.4,.1,.36),'#f7f3e6',0,.44,.42),P(cone(.24,1,12),'#58a34a',0,-.75,-.72,-1.9),P(sph(.28,12),'#4d9140',.3,-.95,.1),P(sph(.28,12),'#4d9140',-.3,-.95,.1),P(sph(.05,8),'#1d1d1d',.22,.76,.42),P(sph(.05,8),'#1d1d1d',-.22,.76,.42),P(cone(.25,.45,14),'#cc2f2a',0,1.05,.08),P(tor(.24,.07),'#fff',0,.85,.08,Math.PI/2),P(cyl(.06,.06,.3,8),'#58a34a',.3,-.05,.5,1.2),P(cyl(.06,.06,.3,8),'#58a34a',-.3,-.05,.5,1.2))},
  deer:{r:.3,hh:.55,m:.4,v:70,n:'Reindeer grounded',g:M(P(box(.24,.3,.7),'#e8d8b4',0,.02,0),P(box(.16,.4,.16),'#e8d8b4',0,.26,.36,.3),P(box(.17,.17,.32),'#e8d8b4',0,.46,.48),P(sph(.05,8),'#d8332a',0,.46,.65),...[[-.08,.28],[.08,.28],[-.08,-.28],[.08,-.28]].map(q=>P(box(.05,.5,.05),'#e8d8b4',q[0],-.3,q[1])),stick(.05,.52,.22,.9,.42,'#c9a870'),stick(-.05,.52,-.22,.9,.42,'#c9a870'),stick(.13,.7,.3,.76,.42,'#c9a870'),stick(-.13,.7,-.3,.76,.42,'#c9a870'))},
  hoop:{r:.35,hh:1.7,m:2.2,v:90,n:'Technical foul',g:M(P(cyl(.05,.06,3.1,8),'#2d2f33',0,-.1,-.2),P(box(.7,.22,1),'#2d2f33',0,-1.58,-.2),P(box(1.2,.8,.05),'#f3f3ef',0,1.3,.18),P(box(.44,.34,.06),'#d8472c',0,1.2,.19),P(box(.36,.28,.07),'#f3f3ef',0,1.2,.19),P(tor(.23,.02),'#e8642a',0,1.02,.46,Math.PI/2))},
  tramp:{r:1.6,hh:.42,m:3.5,v:110,n:'Trampoline trespass',bounce:1,top:1,g:M(P(cyl(1.42,1.42,.04,28),'#26282c',0,.36,0),P(tor(1.52,.13,32),'#3672b0',0,.36,0,Math.PI/2),...[0,1,2,3,4,5].map(i=>P(cyl(.035,.035,.76,6),'#aeb3b8',Math.cos(i*1.047)*1.45,-.02,Math.sin(i*1.047)*1.45)))},
  ac:{r:.44,hh:.42,m:5,v:180,n:'HVAC removal',top:1,g:M(P(box(.78,.8,.78),'#565b60'),P(cyl(.32,.32,.04,18),'#1f2225',0,.41,0),...[-.3,-.15,0,.15,.3].flatMap(y=>[P(box(.8,.025,.8),'#7b8187',0,y,0)]))},
  bike:{r:.4,hh:.42,m:.6,v:35,n:'Bike "borrowed"',g:M(P(tor(.29,.03),'#26282c',0,-.12,.42,0,Math.PI/2),P(tor(.29,.03),'#26282c',0,-.12,-.42,0,Math.PI/2),P(cyl(.025,.025,.62,6),'#d5487c',0,.08,.04,1.2),P(cyl(.025,.025,.5,6),'#d5487c',0,0,-.2,-.7),P(cyl(.02,.02,.5,6),'#d5487c',0,.12,.36,-.25),P(box(.5,.03,.03),'#ddd',0,.36,.31),P(box(.13,.05,.26),'#2b2a2a',0,.26,-.26))},
  sign:{r:.12,hh:1.15,m:.9,v:80,n:'Stop sign disagreed with',g:M(P(cyl(.03,.03,2.3,6),'#8d9298',0,0,-.03),P(cyl(.36,.36,.03,8),'#c4271f',0,.85,0,Math.PI/2,0,0),P(box(.42,.12,.045),'#fff',0,.85,.005))},
  porta:{r:.62,hh:1.15,m:2.6,v:400,n:'Occupied!',porta:1,g:M(P(box(1.1,2.1,1.1),'#2f6fb0',0,0,0),P(box(1.2,.12,1.2),'#e9ecef',0,1.08,0),P(box(.8,1.8,.04),'#3f86cc',0,-.06,.56),P(box(.22,.1,.05),'#c8281e',.2,.1,.58),P(cyl(.06,.06,.3,8),'#e9ecef',.35,1.25,-.35))},
  cart:{r:.85,hh:.85,m:4,v:220,n:'Golf cart set free',run:1,top:1,g:M(P(box(1.15,.42,2.1),'#f1ede0',0,-.32,0),P(box(1.1,.16,.5),'#4c6f4c',0,.02,-.3),P(box(1.1,.5,.12),'#4c6f4c',0,.28,-.6),P(box(1.2,.07,1.5),'#f1ede0',0,.82,-.1),...[[-.52,.6],[.52,.6],[-.52,-.8],[.52,-.8]].map(q=>P(cyl(.025,.025,1.05,6),'#888',q[0],.3,q[1])),...[[-.5,.7],[.5,.7],[-.5,-.7],[.5,-.7]].flatMap(q=>wheel(q[0],-.6,q[1],.24)),P(cyl(.13,.13,.7,10),'#8a2f2a',.25,.2,-1),P(cyl(.13,.13,.7,10),'#2d4d86',-.25,.2,-1))},
  mower:{r:.36,hh:.17,m:1.2,v:130,n:'Robot uprising',auto:1,top:1,g:M(P(sph(.36,16),'#3b4046',0,0,0,0,0,0,1,.45,1.2),P(sph(.2,12),'#e0702d',0,.07,.05,0,0,0,1,.55,1.3),...wheel(.3,-.05,-.18,.13),...wheel(-.3,-.05,-.18,.13))},
  sprk:{r:.12,hh:.12,m:.2,v:20,n:'Sprinkler tampering',sprk:1,g:M(P(cyl(.03,.09,.2,8),'#4d5257',0,0,0),P(box(.2,.04,.04),'#e0702d',0,.1,0))},
  bag:{r:.24,hh:.2,m:.3,v:4,n:'Garbage art',g:M(P(sph(.24,10),'#22242a',0,-.02,0,0,0,0,1,.85,1),P(cone(.08,.16,7),'#22242a',0,.2,0))},
  can:{r:.05,hh:.07,m:.05,v:1,n:'Can',g:M(P(cyl(.05,.05,.13,10),'#c9d2d8'),P(cyl(.052,.052,.07,10),'#c5372c'))},
  toilet:{r:.28,hh:.38,m:.9,v:200,n:'Toilet in public',g:M(P(cyl(.2,.13,.4,14),'#f6f7f8',0,-.18,.06),P(cyl(.23,.2,.07,16),'#fff',0,.03,.08),P(cyl(.16,.16,.08,14),'#7fc4de',0,.032,.08),P(box(.42,.4,.18),'#f6f7f8',0,.18,-.2),P(box(.46,.05,.22),'#fff',0,.39,-.2))},
  sofa:{r:.85,hh:.42,m:2,v:150,n:'Sofa evicted',top:1,g:M(P(box(1.9,.34,.85),'#a86a3c',0,-.15,0),P(box(1.9,.55,.24),'#94592f',0,.12,-.35),P(box(.24,.5,.85),'#94592f',.86,-.02,0),P(box(.24,.5,.85),'#94592f',-.86,-.02,0),P(box(.72,.14,.6),'#c4854e',.38,.08,.06),P(box(.72,.14,.6),'#c4854e',-.38,.08,.06))},
  tv:{r:.5,hh:.4,m:.6,v:120,n:'TV upgraded to outdoors',br:9,g:M(P(box(1.3,.76,.07),'#17181b',0,.04,0),P(box(1.22,.68,.02),'#4fa3c9',0,.04,.04),P(box(.5,.05,.24),'#17181b',0,-.37,0))},
  fridge:{r:.42,hh:.9,m:2.6,v:220,n:'Fridge raid',top:1,g:M(P(box(.8,1.78,.74),'#d3d8dc'),P(box(.81,.02,.75),'#7b8288',0,.32,0),P(box(.04,.5,.05),'#7b8288',.32,.65,.4),P(box(.04,.7,.05),'#7b8288',.32,-.15,.4),P(box(.12,.14,.02),'#f0c23a',-.12,.6,.38))},
  /* ---------- groceries ---------- */
  shelf:{r:.5,hh:1,m:5,v:180,n:'Aisle domino',top:1,shelf:1,g:M(P(box(.08,1.95,3),'#e9e4d8'),...[-.72,-.1,.52].map(y=>P(box(.95,.06,3),'#d8d2c4',0,y,0)),P(box(.95,.18,3),'#8d2f2b',0,-.88,0),P(box(.5,.12,3.02),'#d8261c',0,.96,0))},
  scart:{r:.42,hh:.5,m:.9,v:40,n:'Shopping cart loose',roll:1,g:M(P(box(.52,.03,.78),'#c9ced2',0,-.02,0),...[-.26,.26].map(x=>P(box(.025,.42,.8),'#c9ced2',x,.2,0)),P(box(.52,.42,.025),'#c9ced2',0,.2,.39),P(box(.52,.34,.025),'#c9ced2',0,.16,-.39),P(cyl(.025,.025,.6,8),'#d8261c',0,.45,-.46,0,0,Math.PI/2),...[[-.22,.32],[.22,.32],[-.22,-.32],[.22,-.32]].flatMap(q=>[P(box(.03,.4,.03),'#aeb4b8',q[0],-.24,q[1]),P(cyl(.06,.06,.05,10),'#2b2a2a',q[0],-.44,q[1],0,0,Math.PI/2)]))},
  table:{r:.62,hh:.45,m:1.5,v:45,n:'Table flipped',top:1,g:M(P(cyl(.62,.62,.06,22),'#ffd23f',0,.42,0),P(cyl(.05,.05,.82,8),'#1f8a8c',0,0,0),P(cyl(.3,.34,.05,14),'#1f8a8c',0,-.42,0))},
  umb:{r:.5,hh:1.25,m:1.3,v:55,n:'Patio umbrella flight',g:M(P(cyl(.035,.035,2.4,8),'#f4f1e8'),P(new T.ConeGeometry(1.35,.6,8,1,true),'#e0457b',0,1.02,0),P(new T.ConeGeometry(1.3,.55,8,1,true),'#8e2549',0,.99,0,0,0,0,1,1,1),P(cyl(.58,.58,.05,20),'#ffe9b8',0,-.42,0),P(cyl(.28,.32,.1,14),'#8d8a84',0,-1.18,0))},
  sale:{r:.3,hh:.6,m:.5,v:25,n:'Sale sign canceled',g:M(P(box(.6,1.1,.04),'#ffd23f',0,.02,.08,-.14),P(box(.6,1.1,.04),'#ffd23f',0,.02,-.08,.14),P(box(.44,.3,.05),'#d8261c',0,.24,.1,-.14))},
  cereal:{r:.15,hh:.2,m:.12,v:6,n:'Cereal spilled',eat:1,g:M(P(box(.27,.4,.12),'#e8a01e'),P(box(.2,.14,.13),'#d8261c',0,.09,0),P(cyl(.07,.07,.13,12),'#fff2d6',0,-.08,0,Math.PI/2))},
  soup:{r:.075,hh:.1,m:.12,v:5,n:'Soup liberated',g:M(P(cyl(.075,.075,.2,12),'#d8d8d4'),P(cyl(.077,.077,.13,12),'#c5372c'))},
  chips:{r:.14,hh:.17,m:.08,v:6,n:'Chips crunched',eat:1,g:M(P(sph(.16,10),'#e0457b',0,0,0,0,0,0,.85,1.08,.5),P(sph(.09,8),'#ffd23f',0,0,.055,0,0,0,1,.7,.4))},
  milk:{r:.09,hh:.17,m:.2,v:7,n:'Spilled milk (crying optional)',g:M(P(cyl(.09,.09,.24,10),'#fbfbf8',0,-.04,0),P(cyl(.04,.08,.07,10),'#fbfbf8',0,.11,0),P(cyl(.04,.04,.04,8),'#3a86c4',0,.16,0))},
  treat:{r:.14,hh:.17,m:.12,v:8,n:'Treats acquired',eat:2,g:M(P(box(.24,.34,.14),'#2f7f86'),P(box(.14,.04,.15),'#f0dca8',0,.02,0),...[[-.07,.02],[-.07,-.02],[.07,.02],[.07,-.02]].map(q=>P(sph(.03,6),'#f0dca8',q[0],q[1]+.02,.07)))},
  bread:{r:.16,hh:.12,m:.1,v:6,n:'Bread stolen',eat:1,g:M(P(cyl(.11,.11,.32,10),'#c98a45',0,0,0,0,0,Math.PI/2,1,1,.9),...[-.08,0,.08].map(x=>P(box(.02,.02,.16),'#f0d6a2',x,.1,0)))},
  orange:{r:.12,hh:.12,m:.12,v:3,n:'Produce avalanche',round:1,e:.4,eat:1,g:M(P(sph(.12,10),'#f0861e'),P(sph(.02,5),'#4d7d2b',0,.12,0))},
  apple:{r:.11,hh:.11,m:.12,v:3,n:'Produce avalanche',round:1,e:.4,eat:1,g:M(P(sph(.11,10),'#c5281e'),P(cyl(.008,.008,.06,4),'#4a3220',0,.12,0))},
  melon:{r:.21,hh:.21,m:.5,v:9,n:'Melon smashed',round:1,e:.3,br:6,g:M(P(sph(.21,14),'#3f7d35'),...[0,1,2,3].map(i=>P(tor(.207,.014),'#8fc06a',0,0,0,0,i*.785,0)))},
  steak:{r:.17,hh:.05,m:.15,v:35,n:'Steak stolen',eat:3,g:M(P(cyl(.17,.17,.07,12),'#b5342f',0,0,0,0,0,0,1.15,1,.8),P(tor(.16,.022),'#f4e3d3',0,0,0,Math.PI/2,0,0,1.15,.8,1),P(cyl(.035,.035,.08,8),'#f6efe0',.06,.005,0))},
  sausage:{r:.2,hh:.05,m:.12,v:30,n:'Sausage stolen',eat:3,g:M(...[-.16,0,.16].map(z=>P(new T.CapsuleGeometry(.05,.28,4,8),'#a8472c',0,0,z*.75,0,0,Math.PI/2)))},
  tort:{r:.2,hh:.07,m:.12,v:40,n:'Tortillas stolen',eat:3,tort:1,g:M(...[0,1,2,3,4].map(i=>P(cyl(.19,.19,.02,16),i%2?'#f2dcab':'#e9cd92',Math.sin(i*2)*.012,-.05+i*.025,Math.cos(i*3)*.012)),P(cyl(.05,.05,.004,8),'#c99a55',.06,.062,.03),P(cyl(.03,.03,.004,8),'#c99a55',-.07,.062,-.05))},
  taco:{r:.16,hh:.09,m:.1,v:25,n:'Taco down the hatch',eat:3,g:M(P(new T.CylinderGeometry(.16,.16,.09,16,1,false,0,Math.PI),'#e8b84a',0,-.06,0,Math.PI/2,0,Math.PI/2),P(box(.24,.04,.07),'#6fa03a',0,.03,0),P(box(.2,.03,.075),'#c5372c',.01,.055,0))},
  salsa:{r:.09,hh:.08,m:.12,v:15,n:'Extra hot salsa',eat:4,g:M(P(cyl(.1,.06,.1,12),'#3b3b3d'),P(cyl(.09,.09,.02,12),'#d8261c',0,.05,0))},
  cake:{r:.26,hh:.16,m:.4,v:60,n:'Somebody\'s birthday, ruined',eat:3,br:4,g:M(P(cyl(.26,.26,.16,18),'#f7d6e0',0,-.06,0),P(cyl(.17,.17,.13,16),'#fff6ee',0,.07,0),P(cyl(.012,.012,.09,5),'#3a86c4',0,.17,0),P(sph(.02,6),'#ffb03b',0,.22,0))},
  pinata:{r:.4,hh:.42,m:.5,v:200,n:'Piñata justice',pin:1,g:M(...[0,1,2,3,4,5].map(i=>P(box(.36,.07,.7),['#e0457b','#ffc53d','#38a86b','#3a86c4','#e8642a','#8c5fa3'][i],0,-.16+i*.065,0)),P(box(.2,.34,.2),'#ffc53d',0,.26,.36,.3),P(box(.19,.17,.32),'#e0457b',0,.42,.48),...[-.07,.07].map(x=>P(box(.05,.18,.04),'#38a86b',x,.56,.38)),...[[-.12,.24],[.12,.24],[-.12,-.24],[.12,-.24]].map((q,i)=>P(box(.1,.3,.1),i%2?'#3a86c4':'#e8642a',q[0],-.3,q[1])))},
  pizza:{r:.24,hh:.05,m:.12,v:45,n:'Pizza heist',eat:3,pz:1,g:M(P(cyl(.24,.23,.03,24),'#d9a157'),P(tor(.225,.026,24),'#c98a42',0,.012,0,Math.PI/2),P(cyl(.205,.205,.012,22),'#e9c766',0,.018,0),...Array.from({length:9},(_,i)=>P(cyl(.036,.036,.012,12),'#a8281c',Math.cos(i*2.4)*(.05+i*.014),.027,Math.sin(i*2.4)*(.05+i*.014))),...Array.from({length:6},(_,i)=>P(sph(.018,6),'#3f7a2c',Math.cos(i*1.9+1)*.11,.03,Math.sin(i*1.9+1)*.11,0,0,0,1.5,.4,1)))},
  bagg:{r:.24,hh:.3,m:.4,v:35,n:'Luggage lost',g:M(P(box(.42,.54,.24),'#2f5f8a',0,-.02,0),P(box(.43,.06,.25),'#24496b',0,.08,0),P(box(.2,.12,.03),'#222',0,.31,0),P(cyl(.03,.03,.3,8),'#222',0,-.29,0,0,0,Math.PI/2))},
  pump:{r:.42,hh:.95,m:3,v:200,n:'Pump number nope',pump:1,g:M(P(box(.75,1.7,.5),'#f4f4ef',0,0,0),P(box(.77,.3,.52),'#b3221a',0,.72,0),P(box(.5,.3,.53),'#1b2226',0,.36,0),P(box(.1,.3,.14),'#222',.44,.1,0),P(cyl(.025,.025,.9,6),'#111',.46,-.3,.1,.2))},
  latte:{r:.14,hh:.17,m:.1,v:12,n:'Latte, unattended',eat:1,g:M(P(cyl(.11,.08,.28,16),'#f7f3ea',0,0,0),P(cyl(.115,.105,.13,16),'#a3372c',0,0,0),P(cyl(.12,.12,.035,16),'#2b2b2b',0,.155,0))},
  spag:{r:.24,hh:.08,m:.14,v:38,n:'Spaghetti for two, for one',eat:2,g:M(P(cyl(.26,.17,.06,22),'#fbfaf5',0,-.04,0),...Array.from({length:7},(_,i)=>P(tor(.06+i*.014,.018,14),i%2?'#f0cf7a':'#e8bf62',Math.sin(i*2)*.03,.0+i*.012,Math.cos(i*2)*.03,Math.PI/2+Math.sin(i)*.3)),P(sph(.1,10),'#b32a1e',0,.075,0,0,0,0,1.2,.5,1.2),P(sph(.065,10),'#6d2f1c',.03,.13,.02),P(sph(.06,10),'#6d2f1c',-.05,.11,-.03))},
  churro:{r:.2,hh:.06,m:.08,v:9,n:'Churro, no line',eat:1,g:M(P(new T.CylinderGeometry(.05,.05,.55,6),'#b8722e',0,0,0,0,0,Math.PI/2),P(box(.2,.09,.09),'#f7f3ea',-.2,0,0))},
  pbox:{r:.28,hh:.045,m:.1,v:20,n:'Pizza box opened',eat:2,pz:1,g:M(P(box(.52,.08,.52),'#efe6d2'),P(box(.36,.004,.1),'#a8281c',0,.043,0))},
  seat:{r:.6,hh:.24,m:4.5,v:65,n:'Seat wall unseated',top:1,g:M(...[-.96,-.48,0,.48,.96].flatMap((x,i)=>[P(box(.46,.18,.38),['#c9a06b','#b98a55','#d3b07e'][i%3],x,-.14,0),P(box(.46,.17,.37),['#b98a55','#d3b07e','#c9a06b'][i%3],x+(i%2?.02:-.02),.04,0)]),P(box(2.44,.08,.46),'#dcc49c',0,.18,0))},
  boll:{r:.1,hh:.45,m:.5,v:20,n:'Bollard bowled',g:M(P(cyl(.065,.075,.8,12),'#1b1e20',0,-.05,0),P(sph(.085,12),'#1b1e20',0,.37,0),P(cyl(.1,.1,.05,12),'#1b1e20',0,-.42,0))},
  cow:{r:.72,hh:.78,m:2.2,v:120,n:'Cow relocated',g:M(P(sph(1,20),'#f4f1ea',0,.12,0,0,0,0,.52,.5,.95),...[[.3,.4,.3],[-.34,.3,-.35],[.2,.45,-.5],[-.25,.42,.35]].map(q=>P(sph(.26,10),'#231d1a',q[0],q[1],q[2],0,0,0,1,.55,1.2)),P(sph(.3,14),'#f4f1ea',0,.38,1.08,.3,0,0,.85,.9,1.2),P(sph(.19,12),'#e8a9a0',0,.24,1.36,0,0,0,1.1,.75,.8),P(sph(.05,8),'#111',.17,.5,1.24),P(sph(.05,8),'#111',-.17,.5,1.24),P(cone(.05,.2,8),'#d8cba8',.15,.68,1.02,0,0,-.4),P(cone(.05,.2,8),'#d8cba8',-.15,.68,1.02,0,0,.4),...[[.28,.55],[-.28,.55],[.28,-.6],[-.28,-.6]].map(q=>P(cyl(.09,.08,.75,8),'#f4f1ea',q[0],-.42,q[1])),P(sph(.2,10),'#eeb0a8',0,-.3,-.35),P(cyl(.02,.02,.6,5),'#f4f1ea',0,.05,-.98,.2))},
  bigsaus:{r:.55,hh:.42,m:2.4,v:260,n:'Car, but sausage',top:1,g:M(P(new T.CapsuleGeometry(.42,2.6,8,18),'#a5462a',0,0,0,Math.PI/2),...[-.9,-.3,.3,.9].map(z=>P(box(.62,.05,.09),'#6d2814',0,.4,z,0,.5,0)),P(new T.TorusGeometry(.44,.05,8,24),'#7d3018',0,0,1.3),P(new T.TorusGeometry(.44,.05,8,24),'#7d3018',0,0,-1.3))},
  wcake:{r:.55,hh:.95,m:1.4,v:1800,n:'Wedding cake destroyed',br:3,g:M(P(cyl(.55,.55,.5,26),'#fdf8f2',0,-.68,0),P(cyl(.42,.42,.46,24),'#fdf8f2',0,-.2,0),P(cyl(.3,.3,.42,22),'#fdf8f2',0,.24,0),P(cyl(.18,.18,.34,20),'#fdf8f2',0,.62,0),...Array.from({length:26},(_,i)=>P(sph(.05,7),i%2?'#e87a9c':'#f2b8c8',Math.cos(i*.7)*(.52-Math.floor(i/9)*.13),-.44+Math.floor(i/9)*.46,Math.sin(i*.7)*(.52-Math.floor(i/9)*.13))),P(cyl(.04,.04,.18,8),'#1c1f26',.05,.87,0),P(cone(.06,.18,10),'#fff',-.06,.87,0))},
  lamp:{r:.15,hh:1.75,m:1.1,v:90,n:'Lights out',g:M(P(cyl(.045,.07,3,10),'#202628',0,-.15,0),P(cyl(.14,.18,.3,12),'#202628',0,-1.6,0),P(sph(.2,16),'#fff0cc',0,1.5,0),P(cyl(.05,.1,.12,10),'#202628',0,1.72,0))},
  bench:{r:.8,hh:.45,m:1.3,v:55,n:'Bench relocated',top:1,g:M(...[-.18,0,.18].map(z=>P(box(1.6,.05,.14),'#8a6242',0,0,z)),...[.2,.4].map(y=>P(box(1.6,.14,.05),'#8a6242',0,y,-.27,-.15)),...[-.7,.7].flatMap(x=>[P(box(.06,.45,.5),'#202628',x,-.22,0),P(box(.06,.5,.06),'#202628',x,.2,-.27,-.15)]))},
  planter:{r:.55,hh:.4,m:2.6,v:70,n:'Landscaping, reversed',top:1,g:M(P(cyl(.55,.42,.8,20),'#b9a68c'),P(tor(.53,.05,20),'#cbb99e',0,.38,0,Math.PI/2),P(sph(.5,12),'#4f7a35',0,.5,0,0,0,0,1,.6,1),...Array.from({length:12},(_,i)=>P(sph(.075,7),i%2?'#e0457b':'#ffd23f',Math.cos(i*2.4)*.33,.66+(i%3)*.05,Math.sin(i*2.4)*.33)))},
  swan:{r:.85,hh:.42,m:1.6,v:85,n:'Swan boat adrift',top:1,g:M(P(sph(.85,18),'#f7f7f4',0,0,0,0,0,0,1,.48,1.4),P(box(1.05,.14,1),'#c9a06a',0,.3,-.2),P(cyl(.12,.17,.95,12),'#f7f7f4',0,.72,.95,.28),P(sph(.2,12),'#f7f7f4',0,1.22,1.12,0,0,0,.9,.9,1.2),P(cone(.08,.26,10),'#e8892a',0,1.2,1.42,Math.PI/2),P(cone(.35,.7,10),'#f7f7f4',0,.32,-1.1,-1.1))},
  fw:{r:.34,hh:.27,m:.7,v:300,n:'Fireworks crate',fw:1,top:1,g:M(P(box(.66,.4,.5),'#c4281f',0,-.07,0),P(box(.67,.1,.51),'#f4c22e',0,-.04,0),...[-.2,0,.2].flatMap(x=>[-.12,.12].map(z=>P(cyl(.06,.06,.3,10),['#2d62b8','#f4f4f0','#c4281f'][Math.abs(Math.round(x*5+z*9))%3],x,.2,z))),...[-.2,0,.2].map(x=>P(cone(.075,.13,10),'#f4c22e',x,.4,.12)))},
  pin:{r:.2,hh:.06,m:.4,v:3,n:'Rolling pin',g:M(P(cyl(.06,.06,.36,10),'#d9a868',0,0,0,0,0,Math.PI/2),P(cyl(.025,.025,.56,8),'#a86a3c',0,0,0,0,0,Math.PI/2))},
  car1:{r:1.3,hh:.78,m:14,v:300,n:'Fender bent',car:1,top:1,g:car('#6d1512',2)},car2:{r:1.3,hh:.78,m:14,v:300,n:'SUV rearranged',car:1,top:1,g:car('#d9dcdd',0)},car3:{r:1.3,hh:.78,m:15,v:350,n:'Truck trouble',car:1,top:1,g:car('#16283f',1)},car4:{r:1.3,hh:.78,m:14,v:300,n:'Insurance claim',car:1,top:1,g:car('#2d3033',0)}};
const DIM={car1:[.95,2.28],car2:[.95,2.28],car3:[.95,2.28],car4:[.95,2.28],shelf:[.48,1.5],seat:[1.22,.23],bench:[.82,.32],sofa:[.95,.43],cart:[.6,1.1]};

/* ---------- bodies ---------- */
export const bodies=[],fences=[],geysers=[],hook={hit(){},break(){},sound(){},npcs:[],trees:null,shake(){},treeHit(){}};
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.58}),paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.25,envMapIntensity:1.15}),steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.55}),grid=new Map(),GC=4,_m=new T.Matrix4(),_v=new T.Vector3(),_s=new T.Vector3(),_q=new T.Quaternion(),UP=new T.Vector3(0,1,0),_u=new T.Vector3(),_a=new T.Vector3();
const key=(x,z)=>Math.floor(x/GC)*4096+Math.floor(z/GC);
function regrid(b){const k=key(b.x,b.z);if(k===b.gk)return;if(b.gk!=null){const s=grid.get(b.gk);s&&s.delete(b)}let s=grid.get(k);if(!s)grid.set(k,s=new Set());s.add(b);b.gk=k}
export function near(x,z,r,f){const a=Math.floor((x-r)/GC),b=Math.floor((x+r)/GC),c=Math.floor((z-r)/GC),d=Math.floor((z+r)/GC);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const s=grid.get(i*4096+j);if(s)for(const q of s)f(q)}}
export function initProps(scene,extra){for(const k in K){const o=K[k];o.k=k;o.dim=DIM[k];o.max=0}
  for(const b of bodies)b.K.max++;for(const k in K){const o=K[k],n=o.max+(extra[k]||0);if(!n)continue;o.cap=n;o.mesh=new T.InstancedMesh(o.g,o.car||k=='cart'?paint:/^(ac|scart|fridge|can|grill|hoop|sign|soup|hyd|mail)$/.test(k)?steel:mat,n);o.mesh.castShadow=o.r>.14;o.mesh.receiveShadow=true;o.mesh.frustumCulled=false;o.mesh.count=0;o.free=[];scene.add(o.mesh)}
  for(const b of bodies)attach(b)}
function attach(b){const o=b.K;o.live=(o.live||0)+1;if(o.live>o.cap){o.live--;b.dead=1;return}b.i=o.mesh.count<o.cap?o.mesh.count++:-1;write(b);regrid(b)}
/* Only draw objects that are close or roughly in view; called a few times a second. */
export function cullProps(V,far){for(const k in K)if(K[k].mesh)K[k].mesh.count=0;for(const b of bodies){const r=b.K.r,lim=r<.14?38:r<.3?far*.55:far;let on=false;for(const v of V){const dx=b.x-v.x,dz=b.z-v.z,d=Math.hypot(dx,dz);if(d<22||d<lim&&dx*v.fx+dz*v.fz>d*.2){on=true;break}}b.i=!b.dead&&on?b.K.mesh.count++:-1;if(b.i>=0)write(b)}for(const k in K){const m=K[k].mesh;if(m)m.visible=m.count>0}}
export function write(b){if(b.dead||b.i<0)return;b.K.mesh.visible=true;const s=b.sc||1;_m.compose(_v.set(b.x,b.y,b.z),b.q,_s.set(s*(b.fx||1),s*(b.fy||1),s*(b.fx||1)));b.K.mesh.setMatrixAt(b.i,_m);b.K.mesh.instanceMatrix.needsUpdate=true}
export function spawn(k,x,z,yaw=0,y){const o=K[k],b={K:o,x,z,y:(y==null?terrain(x,z)+o.hh:y),vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,q:new T.Quaternion().setFromAxisAngle(UP,yaw),awake:false,st:0,sc:1};if(o.mesh){attach(b);if(b.dead)return b}bodies.push(b);return b}
export function remove(b){if(b.dead)return;if(b.id!=null)emit('r',b.id);b.dead=1;const s=grid.get(b.gk);s&&s.delete(b);b.K.live--;if(b.i>=0){_m.makeScale(0,0,0);b.K.mesh.setMatrixAt(b.i,_m);b.K.mesh.instanceMatrix.needsUpdate=true}const i=bodies.indexOf(b);if(i>=0)bodies.splice(i,1)}
export const upY=b=>1-2*(b.q.x*b.q.x+b.q.z*b.q.z);
export const support=b=>{const u=Math.abs(upY(b));return b.K.round?b.K.r:u*b.K.hh+Math.sqrt(1-u*u)*Math.min(b.K.r,b.K.dim?b.K.dim[0]:9)};
export const claim=b=>{if(N.on&&!N.mute){b.mine=1;b.net=0;b.kt=N.t}};
export function kick(b,vx,vy,vz,spin=1){claim(b);b.awake=true;b.st=0;b.vx+=vx;b.vy+=vy;b.vz+=vz;b.wx+=vz*spin+rr(-1,1)*spin;b.wz+=-vx*spin+rr(-1,1)*spin;b.wy+=rr(-2,2)*spin}
/* fines are charged once per object, however it got hit, so chain reactions count */
export function charge(b,by){claim(b);if(!b.paid){if(b.id!=null)emit('c',b.id);b.paid=1;hook.hit(b,by)}
  const o=b.K;if(o.hyd&&!b.hy){b.hy=1;geysers.push({x:b.x,z:b.z,y:terrain(b.x,b.z),t:45});hook.sound('burst',b);kick(b,rr(-3,3),13,rr(-3,3),2)}
  if(o.rocket&&!b.rk){b.rk=1;b.fuse=3.2;hook.sound('fuse',b);b.awake=true}
  if(o.inf&&!b.fz){b.fz=4.2;b.awake=true;hook.sound('raspberry',b)}
  if(o.run&&!b.go){b.go=14;b.dir=Math.atan2(b.vx,b.vz);b.awake=true;hook.sound('honk',b)}
  if(o.car&&!b.al){b.al=9;b.awake=true}
  if(o.shelf&&!b.tip){const s=Math.sign(b.vx||(b.x<-12?1:-1))||1;b.tip=s;b.ta=0;b.tv=1.2;b.awake=true;hook.sound('thud',b,.6);hook.shelf&&hook.shelf(b);near(b.x,b.z,2,q=>{if(q.shelved&&Math.abs(q.x-b.x)<.7&&Math.abs(q.z-b.z)<1.6){q.shelved=0;kick(q,s*rr(1,4.5),rr(1,3.4),rr(-1,1),1.5);q.paid=1}})}
  if(b.shelved)b.shelved=0;
  if(b.pile){b.pile=0;hook.sound('clack',b,.5);near(b.x,b.z,1.7,q=>{if(q.pile&&Math.hypot(q.x-b.x,q.z-b.z)<1.7){q.pile=0;q.paid=1;kick(q,(q.x-b.x)*2+rr(-1.4,1.4),rr(.5,3),(q.z-b.z)*2+rr(-1.4,1.4))}})}
  if(o.pin&&!b.pop){b.pop=1;b.hung=0;hook.sound('pop',b);hook.pinata&&hook.pinata(b);for(let i=0;i<60;i++)debris(b.x,b.y,b.z,rr(-6,6),rr(2,9),rr(-6,6),rr(.05,.12),pick(['#e0457b','#ffc53d','#38a86b','#3a86c4','#e8642a','#fff']),6);puff(b.x,b.y,b.z,.7,8,'#ffd6e6',5)}
  if(o.pump&&!b.lit){b.lit=1;hook.pump&&hook.pump(b)}
  if(o.fw&&!b.lit){b.lit=1;b.awake=true;hook.fw&&hook.fw(b)}
  if(o.porta&&!b.pt){b.pt=1;hook.porta&&hook.porta(b)}
  if((o.k=='bin'||o.k=='recyc')&&!b.sp){b.sp=1;for(let i=0;i<3;i++){const q=spawn(o.k=='bin'&&i<2?'bag':'can',b.x+rr(-.5,.5),b.z+rr(-.5,.5),0,b.y+.6);if(!q.dead){q.paid=1;kick(q,b.vx*.6+rr(-2,2),rr(2,5),b.vz*.6+rr(-2,2))}}}}
function fracture(b,cols,n){hook.break(b);for(let i=0;i<n;i++)debris(b.x,b.y+rr(-.2,.2),b.z,b.vx*.5+rr(-3,3),rr(2,6),b.vz*.5+rr(-3,3),rr(.05,.14),pick(cols),3);puff(b.x,b.y,b.z,.5,4,'#f3ead8');remove(b)}

const booms=[];
export function explode(x,y,z,rad,pow){if(N.on){while(booms.length&&booms[0][2]<N.t-1.3)booms.shift();if(N.mute&&booms.some(q=>Math.hypot(q[0]-x,q[1]-z)<6))return;booms.push([x,z,N.t]);if(!N.nox)emit('x',+x.toFixed(1),+y.toFixed(1),+z.toFixed(1),rad,pow)}hook.sound('boom',{x,y,z});hook.shake(.9,x,z);puff(x,y+.4,z,1.6,16,'#fff3d8',6);puff(x,y+.6,z,1.1,9,'#ff9d3c',5);for(let i=0;i<24;i++)debris(x,y+.3,z,rr(-9,9),rr(4,13),rr(-9,9),rr(.06,.2),pick(['#2a2a2c','#8c2f25','#ffb03b','#d9d2c2']),3);
  near(x,z,rad,b=>{const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz)||.1;if(d<rad){const f=pow*(1-d/rad)/Math.max(.5,b.K.m*.35+.4);kick(b,dx/d*f,f*.75+2,dz/d*f,1);charge(b,'boom')}});
  fencesNear(x,z,rad*.7,f=>breakFence(f,(f.x-x)*1.4,(f.z-z)*1.4));
  for(const n of hook.npcs){const dx=n.x-x,dz=n.z-z,d=Math.hypot(dx,dz)||.1;if(d<rad+1)n.knock(dx/d*pow*.6,7,dz/d*pow*.6)}
  hook.boom&&hook.boom(x,z,rad)}

export const SH={wcake:['#fff6ee','#f7d6e0','#e87a9c','#f2b8c8'],gnome:['#c5372c','#3a6ea5','#eab894','#f2eee4'],melon:['#e8485a','#f06a72','#3f7d35','#22181a'],cake:['#f7d6e0','#fff6ee','#e8a0b8']};
let _dt=0;
export function stepBodies(dt,time,tornado){
  _dt=dt;
  for(let bi=bodies.length-1;bi>=0;bi--){const b=bodies[bi];N.mute=N.on&&b.net?1:0;if(b.dead)continue;const o=b.K;
    if(o.auto&&!b.held&&!b.off&&upY(b)>.8){if(b.dir==null)b.dir=rr(0,6);b.dir+=Math.sin(time*.4+bi)*dt*.4;b.awake=true;b.st=0;b.q.setFromAxisAngle(UP,b.dir);const v=b.paid?5:1.1;b.vx=Math.sin(b.dir)*v;b.vz=Math.cos(b.dir)*v;b.wx=b.wy=b.wz=0;const q=roadDist2(b);if(terrain(b.x,b.z)<-.25||q)b.dir+=dt*3}
    if(b.al>0){b.al-=dt;b.awake=true}
    if(b.tip&&!b.fell){b.tv+=Math.sin(Math.min(1.4,b.ta+.15))*9*dt;b.ta=Math.min(1.5,b.ta+b.tv*dt);b.q.setFromAxisAngle(_a.set(0,0,-b.tip),b.ta);b.y=terrain(b.x,b.z)+Math.cos(b.ta)*o.hh+Math.sin(b.ta)*.48;b.x+=b.tip*Math.cos(b.ta)*b.tv*dt*.9;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0;
      if(b.ta>.5&&!b.chain){b.chain=1;near(b.x+b.tip*1.9,b.z,2.4,q=>{if(q.K.shelf&&!q.tip&&(q.x-b.x)*b.tip>.4&&Math.abs(q.z-b.z)<2){q.vx=b.tip;charge(q,'chain')}});for(const n of hook.npcs)if(!n.down&&Math.abs(n.z-b.z)<1.8&&(n.x-b.x)*b.tip>0&&Math.abs(n.x-b.x)<2.4)n.knock(b.tip*6,5,0)}
      if(b.ta>=1.5){b.fell=1;hook.sound('thud',b);hook.shake(.45,b.x,b.z);puff(b.x+b.tip*.6,.2,b.z,.6,6,'#efe6d2',4)}write(b);regrid(b);continue}
    if(b.hung){b.awake=false;continue}
    if(!b.awake||b.held||b.drv)continue;
    if(tornado){const dx=tornado.x-b.x,dz=tornado.z-b.z,d=Math.hypot(dx,dz);if(d<13){const f=(1-d/13)*46/Math.max(.7,Math.sqrt(o.m)*.6);b.vx+=(dx/d*.7-dz/d)*f*dt;b.vz+=(dz/d*.7+dx/d)*f*dt;b.vy+=f*1.05*dt;b.st=0}}
    if(b.rk&&b.fuse>0){b.fuse-=dt;_a.copy(UP).applyQuaternion(b.q);b.vx+=(_a.x*22+Math.sin(time*9+bi)*16)*dt;b.vy+=(18+_a.y*22)*dt;b.vz+=(_a.z*22+Math.cos(time*7+bi)*16)*dt;b.wx+=rr(-30,30)*dt;b.wz+=rr(-30,30)*dt;b.st=0;if(R()<dt*50)puff(b.x-_a.x*.5,b.y-_a.y*.5,b.z-_a.z*.5,.3,1,'#fff1dc',1);if(b.fuse<=0){const{x,y,z}=b;remove(b);explode(x,y,z,9,17);hook.rocket&&hook.rocket();continue}}
    if(b.fz>0){b.fz-=dt;const k=clamp(b.fz/4.2,.12,1);b.fx=k;b.fy=k*(1+Math.sin(time*40)*.12);b.vx+=Math.sin(time*6+bi*3)*52*dt;b.vz+=Math.cos(time*5+bi*2)*52*dt;b.vy+=(26+Math.sin(time*11+bi)*20)*dt;b.wx+=Math.sin(time*8)*30*dt;b.wz+=Math.cos(time*9)*30*dt;b.st=0;if(b.fz<=0){puff(b.x,b.y,b.z,.5,5,'#fff');remove(b);continue}}
    if(b.go>0){b.go-=dt;if(upY(b)>.7){b.dir+=Math.sin(time*1.3+bi)*1.5*dt;b.vx=lerp(b.vx,Math.sin(b.dir)*10,dt*3);b.vz=lerp(b.vz,Math.cos(b.dir)*10,dt*3);b.q.slerp(_q.setFromAxisAngle(UP,b.dir),dt*8);b.wx*=.8;b.wz*=.8;b.wy*=.8;b.st=0}}
    b.vy-=(o.k=='beach'?9:21)*dt*(hook.gv||1);
    const sp=Math.hypot(b.vx,b.vz),px=b.x,pz=b.z;if(sp>34){b.vx*=34/sp;b.vz*=34/sp}if(b.vy>30)b.vy=30;
    b.x=clamp(b.x+b.vx*dt,X0+1,X1-1);b.y+=b.vy*dt;b.z=clamp(b.z+b.vz*dt,Z0+1,Z1-1);
    const w=Math.hypot(b.wx,b.wy,b.wz);if(w>.01){const c=Math.min(w,16);b.q.premultiply(_q.setFromAxisAngle(_a.set(b.wx/w,b.wy/w,b.wz/w),c*dt)).normalize()}
    let s=support(b);const wl=waterAt(b.x,b.z),foot=b.y-s;
    if(wl>-90&&foot<wl-.05&&terrain(b.x,b.z)<wl){if(b.vy<-4&&!b.wt){splash(b.x,wl,b.z,8);hook.sound('splash',b)}b.wt=1;b.vy+=(o.car||o.m>5?15:34)*clamp((wl-foot)/(s*1.2),0,1)*dt;const f=Math.exp(-dt*2.2);b.vx*=f;b.vz*=f;b.vy*=Math.exp(-dt*3);b.wx*=f;b.wz*=f}else b.wt=0;
    const tg=terrain(b.x,b.z),g=Math.max(tg,roofAt(b.x,b.z,foot+.55+Math.max(0,-b.vy*dt)));let on=false;
    if(foot<=g+.01){on=true;const hit=-b.vy;b.y=g+s;
      if(hit>2.2){b.vy=hit*(o.e||.28);if(hit>5){hook.sound(o.m>5?'thud':o.round?'boing':'clack',b,clamp(hit/14,.2,1));if(!o.round){b.wx+=rr(-1,1)*hit*.3;b.wz+=rr(-1,1)*hit*.3}}if(o.m>4&&hit>7){puff(b.x,g,b.z,.5,5,'#dcd2ba');hook.shake(.25,b.x,b.z)}
        if(o.br&&hit>o.br){fracture(b,SH[o.k]||['#17181b','#4fa3c9'],9);continue}}else b.vy=0;
      if(o.round){const f=Math.exp(-dt*.55);b.vx*=f;b.vz*=f;b.wx=b.vz/o.r;b.wz=-b.vx/o.r;b.wy*=.95}
      else{const f=Math.exp(-dt*(b.go>0?0:o.roll&&Math.abs(upY(b))>.8?.7:o.car?2.6:3.4));b.vx*=f;b.vz*=f;const a=Math.exp(-dt*5);b.wx*=a;b.wy*=a;b.wz*=a;
        // settle onto the nearest flat face
        if(w<7){_u.copy(UP).applyQuaternion(b.q);const uy=_u.y;_a.copy(_u);if(Math.abs(uy)>.62||o.car&&Math.abs(uy)>.35)_a.set(0,Math.sign(uy),0);else _a.set(_u.x,0,_u.z).normalize();_q.setFromUnitVectors(_u,_a);b.q.premultiply(_q.slerp(new T.Quaternion(),1-Math.min(1,dt*9))).normalize()}
        if(g>tg+.2){b.vx+=rr(-1,1)*dt*2;b.vz+=rr(-1,1)*dt*2}}}
    // walls
    const rad=o.dim?o.dim[0]:o.r,wp=wallPush(b,rad,b.y-s*.4);
    if(wp){const vn=b.vx*wp.x+b.vz*wp.z;if(vn<0){const e=1+(o.e||.35);b.vx-=vn*wp.x*e;b.vz-=vn*wp.z*e;if(vn<-3){hook.sound(o.m>5?'thud':'clack',b,clamp(-vn/14,.15,1));if(o.br&&-vn>o.br){fracture(b,SH[o.k]||['#17181b','#4fa3c9'],8);continue}}if(b.dir!=null)b.dir+=2+rr(-.6,.6)}}
    // fences
    const v2=Math.hypot(b.vx,b.vz);
    if(b.y-s<1.8)fencesNear(b.x,b.z,rad+.1,f=>{if(v2*o.m>7&&v2>4.5){breakFence(f,b.vx*.5,b.vz*.5);b.vx*=.78;b.vz*=.78}else{const n=((b.x-f.x)*f.nx+(b.z-f.z)*f.nz),side=n>=0?1:-1,d=rad+.06-Math.abs(n);if(d>0){b.x+=f.nx*side*d;b.z+=f.nz*side*d;const vn=(b.vx*f.nx+b.vz*f.nz)*side;if(vn<0){b.vx-=vn*side*f.nx*1.4;b.vz-=vn*side*f.nz*1.4}if(b.dir!=null)b.dir+=1.8}}});
    // other objects
    if(v2>.6||b.vy<-2)near(b.x,b.z,rad+1.4,q=>{if(q===b||q.held||q.dead)return;const dx=q.x-b.x,dz=q.z-b.z,d=Math.hypot(dx,dz)||.01,rr2=rad+(q.K.dim?q.K.dim[0]:q.K.r);if(d<rr2&&Math.abs(q.y-b.y)<s+support(q)-.02){
        const nx=dx/d,nz=dz/d,rv=(b.vx-q.vx)*nx+(b.vz-q.vz)*nz;if(rv>.4){const j=rv*1.35*o.m*q.K.m/(o.m+q.K.m);b.vx-=j/o.m*nx;b.vz-=j/o.m*nz;kick(q,j/q.K.m*nx,Math.min(4,rv*.25),j/q.K.m*nz,.6);if(q.drv)q.drv=null;if(rv>2.4&&b.paid){charge(q,'chain')}if(rv>3)hook.sound('clack',b,clamp(rv/12,.15,.9));if(b.dir!=null)b.dir+=rr(1,2.5)}
        const ov=(rr2-d)*.5;if(q.K.m<9){q.x+=nx*ov;q.z+=nz*ov;regrid(q);if(!q.awake){q.awake=true;q.st=0}}b.x-=nx*ov;b.z-=nz*ov}});
    if(v2>3.5&&o.m>.15)for(const n of hook.npcs)if(!n.down&&Math.hypot(n.x-b.x,n.z-b.z)<rad+.35&&b.y-s<n.y+1.7&&b.y+s>n.y){n.knock(b.vx*.55*Math.min(1.4,o.m),3+Math.min(4,o.m),b.vz*.55*Math.min(1.4,o.m));b.vx*=.6;b.vz*=.6}
    regrid(b);
    if(on&&Math.hypot(b.vx,b.vz)<.22&&w<.5&&!b.wt&&!(b.al>0)){b.st+=dt;if(b.st>.6){b.awake=false;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0}}else b.st=0;
    write(b)}
  N.mute=0;
  for(const g of geysers){g.t-=dt;if(g.t<0)continue;for(let i=0;i<3;i++)if(R()<dt*46)debris(g.x+rr(-.12,.12),g.y+.2,g.z+rr(-.12,.12),rr(-1.3,1.3),rr(12,16),rr(-1.3,1.3),rr(.08,.2),pick(['#bfe6f2','#e9fbff','#86c6dd']),1.5,1);
    near(g.x,g.z,1,b=>{if(Math.hypot(b.x-g.x,b.z-g.z)<1&&b.y<g.y+6){b.awake=true;b.vy+=70*dt;b.st=0}})}
}
const roadDist2=b=>Math.abs(b.x-X0)<6||Math.abs(b.x-X1)<6||Math.abs(b.z-Z0)<6||Math.abs(b.z-Z1)<6;

/* ---------- fences ---------- */
const FG=new Map(),FC=5;let fm;
export function fencesNear(x,z,r,f){const a=Math.floor((x-r-1.3)/FC),b=Math.floor((x+r+1.3)/FC),c=Math.floor((z-r-1.3)/FC),d=Math.floor((z+r+1.3)/FC);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const l=FG.get(i*4096+j);if(l)for(const p of l){if(p.off)continue;const dx=x-p.x,dz=z-p.z,n=dx*p.nx+dz*p.nz,t=dx*p.nz-dz*p.nx;if(Math.abs(n)<r+.06&&Math.abs(t)<p.w/2+r*.6)f(p,n,t)}}}
export const fenceMesh=()=>fm;
export function breakFence(p,vx,vz,few){if(p.off)return;p.off=1;emit('f',p.i,Math.round(vx),Math.round(vz));_m.makeScale(0,0,0);fm.setMatrixAt(p.i,_m);fm.instanceMatrix.needsUpdate=true;if(few==9)return;const n=few?2:7;for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*p.w;debris(p.x+p.nz*t,p.y+rr(.4,1.4),p.z-p.nx*t,vx*rr(.6,1.4)+rr(-1.5,1.5),rr(2,7),vz*rr(.6,1.4)+rr(-1.5,1.5),[.14,rr(.8,1.8),.03],pick(['#8f8574','#a1957f','#7c7364']),4)}puff(p.x,p.y+.7,p.z,.5,3,'#e9dfc8');hook.sound('crack',p,.8);hook.fence&&hook.fence(p)}
export function buildFences(scene){
  const near2=(h,x,z,m)=>{for(const o of houses){if(o===h||Math.hypot(o.x-x,o.z-z)>o.rad+m)continue;const[a,b]=toLocal(o,x,z);for(const r of o.r)if(a>r[0]-m&&a<r[2]+m&&b>r[1]-m&&b<r[3]+m)return true}return false};
  const add=(h,ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/2.4)),w=L/n;for(let i=0;i<n;i++){const t=(i+.5)/n,[x,z]=toWorld(h,ax+(bx-ax)*t,az+(bz-az)*t);
    if(roadDist(x,z)[0]<7||terrain(x,z)<-.15||insideHouse(x,z,.25)||near2(h,x,z,.9)||pools.some(p=>Math.hypot(p[0]-x,p[1]-z)<5.6)||segDist(x,z,RAIL)[0]<4.4||W.water.some(P=>segDist(x,z,P)[0]<5)||segDist(x,z,W.bayou)[0]<21)continue;
    if(drives.some(([o,gx,gz,l])=>{const[a,b]=toLocal(o,x,z);return Math.abs(a-gx)<3.2&&b>gz-.5&&b<gz+l}))continue;
    if(fences.some(f=>f.h!==h&&Math.hypot(f.x-x,f.z-z)<1.7))continue;
    const lx=(bx-ax)/L,lz=(bz-az)/L,dx=lx*h.ca-lz*h.sa,dz=lx*h.sa+lz*h.ca;fences.push({x,z,y:terrain(x,z),nx:-dz,nz:dx,w,h,a:Math.atan2(-dz,dx)})}};
  for(const h of houses){if(h.s)continue;const r=h.r,x0=Math.min(...r.map(q=>q[0])),x1=Math.max(...r.map(q=>q[2])),z0=Math.min(...r.map(q=>q[1])),z1=Math.max(...r.map(q=>q[3])),a=x0-1.9,b=x1+1.9,back=z0-(h.pool||h.home?12:9.5),st=z0+(z1-z0)*.4;add(h,a,st,a,back);add(h,b,st,b,back);add(h,a,back,b,back);add(h,a,st,x0+.1,st);add(h,b,st,x1-.1,st)}
  // tree trunks never poke through a fence
  for(let i=fences.length-1;i>=0;i--){const f=fences[i];if(trees.some(t=>t.k<3&&Math.hypot(t.x-f.x,t.z-f.z)<.6))fences.splice(i,1)}
  const g=new T.BoxGeometry(1,1.9,.05),m=new T.MeshStandardMaterial({map:TX.fence,normalMap:TX.fenceN,alphaTest:.5,roughness:.9});fm=new T.InstancedMesh(g,m,fences.length);fm.castShadow=fm.receiveShadow=true;fm.frustumCulled=false;const c=new T.Color();
  fences.forEach((f,i)=>{f.i=i;_m.compose(_v.set(f.x,f.y+.93,f.z),_q.setFromAxisAngle(UP,f.a),_s.set(f.w,1,1));fm.setMatrixAt(i,_m);{const v=rr(.8,1.12);fm.setColorAt(i,c.setRGB(v,v*rr(.95,1),v*rr(.88,.98)))};const k=Math.floor(f.x/FC)*4096+Math.floor(f.z/FC);FG.has(k)||FG.set(k,[]);FG.get(k).push(f)});scene.add(fm)}

/* ---------- particles ---------- */
const DN=LOW?420:900,deb=[];let dm,di=0;
export function initParticles(scene){dm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial(),DN);dm.castShadow=true;initSmoke(scene);const c=C('#fff');_m.makeScale(0,0,0);for(const[m,n,l]of[[dm,DN,deb]]){m.frustumCulled=false;for(let i=0;i<n;i++){m.setMatrixAt(i,_m);m.setColorAt(i,c);l.push({l:0,q:new T.Quaternion()})}scene.add(m)}}
const _c=new T.Color();
export function debris(x,y,z,vx,vy,vz,s,col,life=3,wet=0){const i=di=(di+1)%DN,d=deb[i],a=Array.isArray(s)?s:[s,s*rr(.6,1.3),s*rr(.6,1.3)];Object.assign(d,{x,y,z,vx,vy,vz,s:a,l:life*rr(.7,1.2),wet,wx:rr(-9,9),wz:rr(-9,9),r:0});d.q.set(rr(-1,1),rr(-1,1),rr(-1,1),1).normalize();dm.setColorAt(i,_c.set(col));dm.instanceColor.needsUpdate=true}
/* soft smoke, ash and embers, all in one point cloud. Sprites fade out as they near the lens, so they can never cover the view. */
const SN=LOW?620:1700,sm=[];let sp,si=0;
export function initSmoke(scene){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(SN*3).fill(-999),3));g.setAttribute('col',new T.BufferAttribute(new Float32Array(SN*4),4));g.setAttribute('sz',new T.BufferAttribute(new Float32Array(SN*2),2));for(let i=0;i<SN;i++)sm.push({l:0});
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<46;i++){const a=R()*6.283,d=Math.sqrt(R())*34,r=rr(12,29),q=x.createRadialGradient(64+Math.cos(a)*d,64+Math.sin(a)*d,0,64+Math.cos(a)*d,64+Math.sin(a)*d,r);q.addColorStop(0,'rgba(255,255,255,.17)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128)}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:500},uL:{value:1},uM:{value:new T.CanvasTexture(c)}},vertexShader:`attribute vec4 col;attribute vec2 sz;uniform float uH;varying vec4 vC;varying float vK;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(.1,-v.z);vC=col;vK=sz.y;float w=abs(sz.x);
    if(sz.y<.5)vC.a*=smoothstep(w*.9+1.,w*2.6+4.,d);float p=w*2.*projectionMatrix[1][1]*uH/d;gl_PointSize=min(p,uH*.62);gl_Position=vC.a<.004?vec4(9.,9.,9.,1.):projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D uM;uniform float uL;varying vec4 vC;varying float vK;void main(){vec2 u=gl_PointCoord;float a;vec3 c=vC.rgb;if(vK<.5){a=texture2D(uM,u).a;c*=uL*(1.12-.4*u.y);}else if(vK<1.5){float r=(vK-1.)*15.;vec2 q=mat2(cos(r),-sin(r),sin(r),cos(r))*(u-.5);q.y*=1.15+3.*abs(sin(r*1.7));float e=atan(q.y,q.x);a=1.-smoothstep(.3,.4,length(q)*(1.+.22*sin(e*3.+r)+.16*sin(e*7.)));c*=uL;}else{a=1.-smoothstep(.1,.5,length(u-.5));}a*=vC.a;if(a<.01)discard;gl_FragColor=vec4(c,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});const vp=new T.Vector4();sp=new T.Points(g,m);sp.frustumCulled=false;sp.renderOrder=6;sp.onBeforeRender=(r,s)=>{r.getCurrentViewport(vp);m.uniforms.uH.value=vp.w*.5;m.uniforms.uL.value=Math.max(.25,s.environmentIntensity==null?1:s.environmentIntensity)*1.05;m.uniformsNeedUpdate=true};scene.add(sp)}
const _k=new T.Color();
function smoke(o,col){const i=si=(si+1)%SN;_k.set(col);sm[i]=Object.assign(o,{r:_k.r,g:_k.g,b:_k.b,m:o.l})}
export function dust(x,y,z,vx,vy,vz,s,l,col='#cfc3ae',a=.35){smoke({x,y,z,vx,vy,vz,s,l,a,k:0},col)}
/* hot=0 grey flake that drifts down, hot=1 glowing ember */
export function ash(x,y,z,vx,vy,vz,hot){smoke({x,y,z,vx,vy,vz,s:hot?rr(.04,.09):rr(.05,.13),l:hot?rr(1.6,3.6):rr(4.5,9),a:hot?1:.85,k:hot?2:1,w:rr(0,6.3)},hot?pick(['#ff7a1e','#ffab3d','#ff4a14']):pick(['#4a4643','#8d8882','#bdb8b1','#d6d1ca','#2b2826']));if(hot){const q=sm[si];q.r*=3;q.g*=3;q.b*=3}}
export function puff(x,y,z,s,n,col='#fff',v=2.4){for(let k=0;k<n;k++){const a=rr(0,6.283),u=rr(.2,1);dust(x+rr(-.3,.3)*s,y+rr(-.1,.3)*s,z+rr(-.3,.3)*s,Math.cos(a)*v*u,rr(.4,1.6)*v*.5,Math.sin(a)*v*u,s*rr(.55,1.15),rr(.5,1.05),col,.62)}}
function stepSmoke(dt){const g=sp.geometry.attributes,A=g.position.array,K=g.col.array,Z=g.sz.array;let hi=0;for(let i=0;i<SN;i++){const p=sm[i];if(p.l<=0){if(p.z0!==1){p.z0=1;K[i*4+3]=0;A[i*3+1]=-999}continue}p.l-=dt;const t=1-Math.max(0,p.l)/p.m;let a=p.a,s=p.s;
    if(p.k){const f=Math.exp(-dt*(p.k==2?1.1:1.7));p.vx=p.vx*f+Math.sin(p.l*2.1+p.w)*dt*1.7;p.vz=p.vz*f+Math.cos(p.l*1.7+p.w)*dt*1.7;p.vy=p.vy*f-(p.k==2?-.25:.75)*dt*(1-f+1);const gy=terrain(p.x,p.z)+.05;if(p.y<gy){p.y=gy;p.vx=p.vy=p.vz=0}a*=Math.min(1,p.l*1.2)*(p.k==2?.55+.45*Math.sin(p.l*17+p.w):1)}
    else{const f=Math.exp(-dt*2.7);p.vx*=f;p.vz*=f;p.vy*=f;s*=.62+Math.sqrt(t)*1.35;a*=Math.min(1,t*9)*(1-t)*(1-t*.3)}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;A[i*3]=p.x;A[i*3+1]=p.y;A[i*3+2]=p.z;K[i*4]=p.r;K[i*4+1]=p.g;K[i*4+2]=p.b;K[i*4+3]=a;Z[i*2]=s;Z[i*2+1]=p.k==1?1.2+.2*Math.sin(p.l*1.3+p.w):p.k}g.position.needsUpdate=g.col.needsUpdate=g.sz.needsUpdate=true}
export function splash(x,y,z,n=10){for(let i=0;i<n*2;i++)debris(x+rr(-.4,.4),y,z+rr(-.4,.4),rr(-3,3),rr(3,8),rr(-3,3),rr(.06,.16),pick(['#cdeef7','#eefcff','#8fcbe0']),1.1,1)}
export function stepParticles(dt){
  for(let i=0;i<DN;i++){const d=deb[i];if(d.l<=0)continue;d.l-=dt;
    if(!d.r){d.vy-=20*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const w=Math.hypot(d.wx,d.wz)||1;d.q.premultiply(_q.setFromAxisAngle(_a.set(d.wx/w,0,d.wz/w),w*dt));const g=Math.max(terrain(d.x,d.z),d.wet?-99:roofAt(d.x,d.z,d.y+.4));if(d.y<g+.04){if(d.wet)d.l=0;d.y=g+.04;if(d.vy<-3){d.vy*=-.35;d.vx*=.6;d.vz*=.6;d.wx*=.6;d.wz*=.6}else{d.r=1;const e=new T.Euler().setFromQuaternion(d.q,'YXZ');d.q.setFromEuler(new T.Euler(d.s[1]>.4?Math.PI/2:0,e.y,0,'YXZ'))}}}
    const k=d.l<=0?0:Math.min(1,d.l*3);_m.compose(_v.set(d.x,d.y,d.z),d.q,_s.set(d.s[0]*k,d.s[1]*k,d.s[2]*k));dm.setMatrixAt(i,_m)}
  dm.instanceMatrix.needsUpdate=true;
  stepSmoke(dt)}
export {fracture,regrid as regridBody,P as prim,M as join,box,cyl,sph,cone,tor};
