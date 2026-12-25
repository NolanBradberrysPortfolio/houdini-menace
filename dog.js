// Houdini: a standard poodle built from fur-shell body parts with a procedural walk, gallop, jump, swim and flop.
import {T,C,mergeGeometries,clamp,lerp,rng} from './gfx.js';
const R=rng(5),rr=(a,b)=>a+(b-a)*R();
/* Curly fur: each part is drawn many times, each layer pushed out a little and cut into curls. */
let TINT=null,ALL=[];const V3=c=>{c=C(c);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
function fur(geo,{len=.05,tip,root,dens=42,curl=.45,droop=.25,shells=14,silver=null,end=null,lean=null,eye=null}){
  dens*=2.05;if(TINT&&!TINT.small){tip=silver||/c9c4c0|d6d2ce|cdc8c4/.test(tip)?TINT.light:TINT.tip;root=TINT.root;silver=null;if(TINT.doodle&&len>.035&&len<.06){len*=1.3;curl*=.75;droop+=.3}}
  const g=new T.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);if(geo.index)g.setIndex(geo.index);
  const s=new Float32Array(shells);{let k=0;const seen=new Set();for(let d=1;k<shells;d*=2)for(let j=0;j<=d&&k<shells;j++){const v=j/d;if(!seen.has(v)){seen.add(v);s[k++]=v}}}g.setAttribute('sh',new T.InstancedBufferAttribute(s,1));g.instanceCount=shells;ALL.push([g,shells]);
  const m=new T.MeshStandardMaterial({color:'#fff',roughness:.82,envMapIntensity:.85});
  m.onBeforeCompile=S=>{Object.assign(S.uniforms,{uTip:{value:C(tip)},uRoot:{value:C(root)}});   // silver: [axis,start,end] fades the curls to silver along the part
    S.vertexShader='attribute float sh;varying float vS;varying float vG;varying float vE;varying float vC1;varying vec2 vF;\n'+S.vertexShader.replace('#include <begin_vertex>',`vS=sh;{vec3 an=abs(normal);vF=an.x>an.y&&an.x>an.z?position.zy+.31:an.y>an.z?position.xz+.73:position.xy;}vG=${silver?`clamp((position.${silver[0]}-(${silver[1].toFixed(3)}))/(${(silver[2]-silver[1]).toFixed(3)}),0.,1.)`:'0.'};
      float ln=${end?`mix(.12,1.,smoothstep(0.,.075,${end.toFixed(3)}-position.z))`:'1.'};vC1=${eye?`smoothstep(${(eye[3]*.9).toFixed(4)},${(eye[3]*2.9).toFixed(4)},distance(vec3(abs(position.x),position.y*.8+.0112,position.z),vec3(${eye.slice(0,3).map(v=>v.toFixed(4)).join(',')})))`:'1.'};vE=${eye?`smoothstep(${(eye[3]*.8).toFixed(4)},${(eye[3]*1.9).toFixed(4)},distance(vec3(abs(position.x),position.y,position.z),vec3(${eye.slice(0,3).map(v=>v.toFixed(4)).join(',')})))`:'1.'};ln*=mix(.12,1.,vE);vec3 transformed=position+normal*${len.toFixed(4)}*sh*ln;transformed.y-=${(len*droop).toFixed(4)}*sh*sh;${lean?`transformed+=vec3(${lean.map(v=>v.toFixed(4)).join(',')})*sh*sh;`:''}`);
    S.fragmentShader='uniform vec3 uTip;uniform vec3 uRoot;varying float vS;varying float vG;varying float vE;varying float vC1;varying vec2 vF;\nfloat hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}\n'+S.fragmentShader.replace('#include <color_fragment>',`
      vec2 w0=vF*26.;vec2 g=(vF+.0045*vec2(sin(w0.y*1.3+w0.x*.7),cos(w0.x*1.2-w0.y*.8))+.0022*vec2(sin(w0.y*3.1),cos(w0.x*2.7)))*${dens.toFixed(1)};g.x+=.5*floor(mod(floor(g.y),2.));vec2 c0=floor(g);float r0=hh(c0);float an=vS*3.6+r0*6.28;g+=${curl.toFixed(2)}*vec2(cos(an),sin(an))*vS;
      vec2 id=floor(g);float r=hh(id),d=length(fract(g)-.5);
      if(vS>.02&&d>.70*sqrt(max(0.,1.-vS*(.80+.32*r))))discard;
      float sg=smoothstep(.0,1.,vG+(r-.5)*.12);diffuseColor.rgb=mix(mix(uRoot,${silver&&silver[4]?V3(silver[4]):'vec3(.13,.125,.125)'},sg),mix(uTip,${silver&&silver[3]?V3(silver[3]):'vec3(.60,.585,.575)'},sg),vS*vS*.75+.25*vS)*(.62+.30*vS+.26*r);${eye?`diffuseColor.rgb=mix(${V3('#80604a')}*(.42+.5*vS),diffuseColor.rgb,.12+.88*vC1);`:''}`)};
  m.customProgramCacheKey=()=>'fur'+[len,dens,curl,droop,silver,end,lean,eye];
  const e=new T.Mesh(g,m);e.castShadow=true;e.receiveShadow=true;e.frustumCulled=false;return e}
function tube(rings,axis='z',seg=18){
  const f0=rings[0],f1=rings[rings.length-1];rings=[[f0[0],f0[1],f0[2],.0005,.0005],...rings,[f1[0],f1[1],f1[2],.0005,.0005]];
  const p=[],u=[],ix=[],n=rings.length,up=f1[1]>f0[1];let v=0;
  rings.forEach(([x,y,z,a,b],i)=>{if(i)v+=Math.hypot(x-rings[i-1][0],y-rings[i-1][1],z-rings[i-1][2])+Math.abs(a-rings[i-1][3])*.6;
    for(let k=0;k<=seg;k++){const t=k/seg*6.2832,c=Math.cos(t)*a,s=Math.sin(t)*b;p.push(...(axis=='z'?[x+c,y+s,z]:[x+c,y,z+s]));u.push(k/seg*Math.max(.12,Math.max(...rings.map(r=>r[3]))*5.6),v)}});
  for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*(seg+1)+k,b=a+seg+1;axis=='z'?ix.push(a,a+1,b,a+1,b+1,b):up?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  // hide the seam and point the end caps outward
  const N=g.attributes.normal;for(let i=0;i<n;i++){const a=i*(seg+1),b=a+seg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
  return g}
const ball=(rx,ry,rz,x=0,y=0,z=0,s=20)=>{const g=new T.SphereGeometry(1,s,s*.7|0);g.scale(rx,ry,rz);g.translate(x,y,z);const u=g.attributes.uv,k=Math.max(rx,rz)*6;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*k,u.getY(i)*ry*3.4);return g};
/* loose curly locks that break up the outline */
function locks(n,place,len,w,cols){
  const gs=[];for(let i=0;i<n;i++){const g=new T.ConeGeometry(w,1,5,5),L=len*rr(.65,1.3),P=g.attributes.position,ph=rr(0,6),am=rr(.5,1.3)*w*1.1;g.translate(0,.5,0);
    for(let k=0;k<P.count;k++){const y=P.getY(k);P.setXYZ(k,P.getX(k)*(1.15-y*.3)+Math.sin(y*7+ph)*am*y,y*L-y*y*L*.22,P.getZ(k)*(1.15-y*.3)+Math.cos(y*7+ph)*am*y)}
    const d=place(i),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d[1]).normalize());g.applyQuaternion(q);g.translate(...d[0]);g.computeVertexNormals();
    const c=C(cols[R()*cols.length|0]),a=[];for(let k=0;k<P.count;k++){const s=.65+.55*((k/6|0)?1-(k/6|0)/6:1);a.push(c.r*s,c.g*s,c.b*s)}g.setAttribute('color',new T.Float32BufferAttribute(a,3));gs.push(g)}
  const m=new T.Mesh(mergeGeometries(gs),LOCK);m.castShadow=true;m.frustumCulled=false;return m}
/* iris painted so its centre sits at the front of the globe */
const EYE=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),X=128,Y=128;g.fillStyle='#241510';g.fillRect(0,0,512,256);
  const w=g.createRadialGradient(X,Y,50,X,Y,92);w.addColorStop(0,'#1a0d07');w.addColorStop(.6,'#2a1a14');w.addColorStop(1,'#4a3a33');g.fillStyle=w;g.beginPath();g.ellipse(X,Y,92,92,0,0,7);g.fill();
  const q=g.createRadialGradient(X,Y+20,10,X,Y,74);q.addColorStop(0,'#8a4f22');q.addColorStop(.45,'#5c2f13');q.addColorStop(.8,'#2c1408');q.addColorStop(1,'#120804');g.fillStyle=q;g.beginPath();g.arc(X,Y,74,0,7);g.fill();
  for(let i=0;i<150;i++){const a=R()*6.283,r0=rr(34,42),r1=rr(50,69);g.strokeStyle=R()<.5?`rgba(190,118,56,${rr(.06,.24)})`:`rgba(30,12,4,${rr(.15,.4)})`;g.lineWidth=rr(.7,1.8);g.beginPath();g.moveTo(X+Math.cos(a)*r0,Y+Math.sin(a)*r0);g.lineTo(X+Math.cos(a+.05)*r1,Y+Math.sin(a+.05)*r1);g.stroke()}
  g.fillStyle='#040201';g.beginPath();g.arc(X,Y,36,0,7);g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshPhysicalMaterial({map:t,roughness:.22,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.75})})();
const LID=new T.MeshStandardMaterial({color:'#6b6462',roughness:.95,envMapIntensity:.5}),RIM=new T.MeshStandardMaterial({color:'#0b0807',roughness:.5}),GLINT=new T.MeshBasicMaterial({color:'#fffaf0'});
const LOCK=new T.MeshStandardMaterial({vertexColors:true}),solid=c=>new T.MeshStandardMaterial({color:c});
const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};

export class Dog{
  constructor(scene,low,look){
    ALL=[];TINT=look&&!look.plain?look:null;const sh=low?11:26,BODY={tip:'#6f6968',root:'#201d1e',shells:sh},LIGHT={tip:'#c9c4c0',root:'#5e5a58',shells:sh},HEAD={tip:'#78716f',root:'#252223',shells:sh};
    this.root=new T.Group();scene.add(this.root);this.root.rotation.order='YXZ';this.H=.7;this.look=0;this.small=!!(look&&look.small);
    if(this.small){this.shaggy(sh,low,look);TINT=null;this.furs=ALL}else{
    const b=this.body=G(this.root,0,.7,0);b.rotation.order='YXZ';
    b.add(fur(tube([[0,.02,-.42,.02,.02],[0,.02,-.4,.1,.1],[0,.02,-.31,.148,.15],[0,.0,-.18,.135,.145],[0,.0,-.02,.13,.14],[0,-.02,.12,.15,.175],[0,-.01,.25,.15,.18],[0,.03,.35,.11,.13],[0,.05,.4,.02,.02]]),{...BODY,len:.045,dens:44}));
    // neck and head
    const n=this.neck=G(b,0,.08,.3);n.rotation.x=.55;
    n.add(fur(tube([[0,-.1,0,.02,.02],[0,-.08,0,.115,.12],[0,.08,0,.095,.1],[0,.24,0,.088,.09],[0,.3,0,.02,.02]],'y'),{...BODY,len:.05,dens:42}));
    const collar=new T.Mesh(new T.TorusGeometry(.132,.017,8,28),solid(look?look.collar:'#2f7f86'));collar.rotation.x=Math.PI/2;collar.position.y=.15;n.add(collar);
    const tag=this.tag=G(n,0,.13,.15),bz=solid('#c07a4a'),bone=[ball(.011,.013,.006,-.028,.011,0,8),ball(.011,.013,.006,-.028,-.011,0,8),ball(.011,.013,.006,.028,.011,0,8),ball(.011,.013,.006,.028,-.011,0,8),new T.BoxGeometry(.056,.02,.01)];for(const g of bone){g.translate(0,-.035,0);tag.add(new T.Mesh(g,bz))}
    const h=this.head=G(n,0,.3,.02);h.rotation.x=-.55;
    h.add(fur(ball(.110,.108,.120,0,.05,.012,26),{...HEAD,len:.024,dens:52,curl:.35,silver:['z',.075,.13]}));
    h.add(fur(ball(.150,.110,.132,0,.128,-.035,28),{...HEAD,tip:'#6b6564',len:.062,dens:40,curl:.5,droop:.15}));     // the mop
    h.add(fur(tube([[0,.005,.06,.075,.07],[0,-.005,.13,.056,.053],[0,-.012,.2,.047,.045],[0,-.012,.25,.041,.038],[0,-.012,.268,.012,.012]]),{...LIGHT,tip:'#d6d2ce',root:'#7d7876',len:.022,dens:60,curl:.3,end:.272}));
    const jaw=this.jaw=G(h,0,-.035,.08);jaw.add(fur(tube([[0,-.012,.0,.04,.024],[0,-.012,.1,.033,.02],[0,-.012,.155,.022,.016],[0,-.012,.165,.004,.004]]),{...LIGHT,tip:'#cdc8c4',root:'#706b69',len:.018,dens:58,end:.166}));
    this.tongue=new T.Mesh(ball(.019,.006,.05,0,.004,.12,10),solid('#e8798a'));jaw.add(this.tongue);
    const nose=new T.Mesh(ball(.026,.021,.02,0,.008,.272,14),new T.MeshStandardMaterial({color:'#0d0a09',roughness:.32}));h.add(nose);
    // eyes: glossy brown iris, black rims, and lids that blink, squint, droop and scowl
    this.eyes=[];for(const s of[-1,1]){const e=G(h,s*.061,.057,.125);e.rotation.order='YXZ';e.rotation.y=s*.36;e.rotation.x=-.06;
      const globe=new T.Mesh(new T.SphereGeometry(.0265,28,20),EYE);globe.rotation.y=0;e.add(globe);
      const lid=(up)=>{const g=new T.SphereGeometry(.0290,26,12,0,6.2832,0,1.5708),m=new T.Mesh(g,LID),q=G(e),t=new T.Mesh(new T.TorusGeometry(.0284,.0021,8,30),RIM);t.rotation.x=Math.PI/2;if(!up)m.rotation.x=Math.PI;q.add(m,t);return q};
      const top=lid(1),low=lid(0),shine=new T.Mesh(ball(.0036,.0042,.0015,-.0068,.0078,.0252,10),GLINT),dot=new T.Mesh(ball(.0016,.0016,.001,.0065,-.0065,.0256,8),GLINT);e.add(shine,dot);
      const brow=G(h,s*.061,.088,.120);brow.rotation.set(.3,s*.4,s*-.22);brow.add(fur(ball(.033,.010,.016),{...HEAD,len:.020,dens:50,curl:.3,droop:.7}));
      this.eyes.push({e,globe,top,low,shine,dot,brow,s})}
    this.ears=[];for(const s of[-1,1]){const e=G(h,s*.115,.1,-.01);e.rotation.z=s*.16;e.add(fur(tube([[0,.02,0,.012,.02],[s*.008,-.0,0,.03,.052],[s*.014,-.1,0,.04,.07],[s*.012,-.19,.005,.036,.06],[s*.01,-.23,.005,.008,.012]],'y',14),{...HEAD,tip:'#676160',len:.045,dens:42,curl:.5,droop:.4,silver:['y',-.09,-.2]}));
      e.add(locks(16,i=>[[s*.02+rr(-.03,.03),rr(-.21,-.05),rr(-.05,.05)],[s*rr(.1,.7),-1,rr(-.4,.4)]],.045,.006,['#b9b5b2','#cfcbc8','#918c8a']));this.ears.push(e)}
    h.add(locks(low?55:95,()=>{const a=rr(0,6.283),r=Math.sqrt(R()),x=Math.cos(a)*r*.15,z=Math.sin(a)*r*.14-.01;return[[x,.2-r*r*.07,z],[x*5,1.1-r*.5,z*4]]},.05,.006,['#565050','#6d6664','#3f3a3a','#7c7573']));
    // tail: a stalk with a curled pompom of ropey cords
    const t=this.tail=G(b,0,.12,-.36);t.add(fur(tube([[0,-.03,0,.03,.03],[0,.05,-.02,.034,.034],[0,.15,-.03,.03,.03],[0,.17,-.03,.01,.01]],'y',10),{...BODY,len:.03,dens:50}));
    const pom=this.pom=G(t,0,.2,-.0);pom.add(fur(ball(.075,.07,.09),{...HEAD,tip:'#7d6e68',root:'#2c2423',len:.05,dens:40,curl:.5}));
    pom.add(locks(low?45:80,()=>{const a=rr(0,6.283),u=rr(-.5,1),s=Math.sqrt(1-u*u);return[[Math.cos(a)*s*.08,u*.07,Math.sin(a)*s*.09],[Math.cos(a)*s,u*.8-.1,Math.sin(a)*s]]},.05,.0065,['#544c4b','#695f5c','#3f3837','#786d69']));
    if(look&&look.doodle){ // a doodle has a feathery plume where the poodle has a pompom
      while(pom.children.length)pom.remove(pom.children[0]);pom.position.y=.14;pom.add(fur(tube([[0,-.02,0,.02,.02],[0,.02,-.01,.045,.045],[0,.1,-.04,.055,.055],[0,.19,-.05,.05,.05],[0,.27,-.02,.03,.03],[0,.3,0,.01,.01]],'y',12),{...BODY,len:.06,dens:36,curl:.3}));
      pom.add(locks(low?90:200,()=>{const u=R(),a=rr(0,6.283);return[[Math.cos(a)*.05,u*.27,-.03+Math.sin(a)*.05],[Math.cos(a),.2-u*.5,Math.sin(a)-.5]]},.13,.0065,['#6d6664','#8a827f']))}
    // legs: [hip pivot, knee pivot]
    this.legs=[];for(const[x,z,f]of[[-.095,.24,1],[.095,.24,1],[-.095,-.27,0],[.095,-.27,0]]){
      const c={...BODY,silver:f?['y',.06,-.14]:['y',-.03,-.24]},hip=G(b,x,-.03,z),up=f?[[0,.07,0,.02,.03],[0,.04,0,.07,.1],[0,-.1,0,.06,.075],[0,-.27,0,.046,.05],[0,-.31,0,.03,.03]]:[[0,.1,0,.02,.03],[0,.06,.0,.08,.13],[0,-.08,.01,.074,.105],[0,-.24,.0,.05,.056],[0,-.29,0,.03,.03]];
      hip.add(fur(tube(up,'y',14),{...BODY,len:.04,dens:44,...(f?{silver:['y',-.12,-.42]}:{})}));
      const kn=G(hip,0,-.28,0);kn.add(fur(tube([[0,.03,0,.03,.03],[0,0,0,.045,.048],[0,-.16,0,.042,.044],[0,-.3,.0,.05,.055],[0,-.325,0,.02,.02]],'y',14),{...c,len:.042,dens:42}));
      const ft=new T.Mesh(ball(.042,.026,.062,0,-.335,.028,12),solid('#8d8886'));ft.castShadow=true;kn.add(ft);this.legs.push({hip,kn,f,x})}
    this.mouth=new T.Object3D();this.mouth.position.set(0,-.03,.29);h.add(this.mouth);
    if(look&&!look.plain)this.root.traverse(o=>{if(o.isMesh&&o.material===LOCK){const c=o.geometry.attributes.color,t=C(look.tip);for(let i=0;i<c.count;i++){const v=.5+c.getY(i)*1.6;c.setXYZ(i,t.r*v,t.g*v,t.b*v)}}});TINT=null;this.furs=ALL}
    this.t=0;this.ph=0;this.pitch=0;this.roll=0;this.squash=0;this.flopK=0;this.sitK=0;this.earV=0;this.earA=0;this.lastVy=0;this.bark=0;this.blink=2;this.idle=0;this.shake=0;this.lean=0}
  /* the little shaggy one: short legs, a big pale face with parted bangs, folded ears, a brown chest and a golden plume of a tail */
  shaggy(sh,low,look){
    const BR={tip:'#a78c78',root:'#54402f',shells:sh},CR={tip:'#c0a78d',root:'#6b5340',shells:sh},DK={tip:'#8a6b57',root:'#3d2a20',shells:sh},GO={tip:'#d9b98f',root:'#8a6a4a',shells:sh},cream=['#d9c8b0','#c9b397','#b59a7e','#e0d2bd','#a68a70'],brown=['#9b806c','#866b58','#b39a86','#75594a'],k=low?.55:1;
    const b=this.body=G(this.root,0,.47,0);b.rotation.order='YXZ';this.H=.47;this.HR=.24;
    b.add(fur(tube([[0,.02,-.38,.02,.02],[0,.02,-.35,.11,.11],[0,.02,-.25,.155,.155],[0,.0,-.1,.15,.15],[0,.0,.05,.155,.16],[0,.01,.19,.16,.175],[0,.03,.29,.12,.14],[0,.05,.34,.02,.02]]),{...BR,len:.085,dens:36,curl:.22,droop:.6,lean:[0,0,-.04]}));
    const wisps=(p,n,place,len,w,cols)=>p.add(locks(n*k|0,place,len,w,cols));
    wisps(b,150,()=>{const a=rr(-1.9,1.9),z=rr(-.34,.28);return[[Math.sin(a)*.17,.02+Math.cos(a)*.155,z],[Math.sin(a)*.9,-.8+Math.cos(a)*.75,-.9]]},.14,.0075,brown.concat('#c2ab96'));
    const n=this.neck=G(b,0,.07,.25);n.rotation.x=.55;
    n.add(fur(tube([[0,-.1,0,.02,.02],[0,-.07,0,.135,.145],[0,.06,0,.12,.125],[0,.15,0,.1,.1],[0,.2,0,.02,.02]],'y'),{...BR,len:.085,dens:36,curl:.22,droop:.7}));
    wisps(n,95,()=>{const a=rr(-1.3,1.3);return[[Math.sin(a)*.17,rr(-.1,.12),Math.cos(a)*.17],[Math.sin(a)*.6,-1.2,Math.cos(a)*.5]]},.15,.008,['#8d725f','#7a604e','#9c826e','#6d5344']);
    const collar=new T.Mesh(new T.TorusGeometry(.17,.012,8,28),solid(look.collar||'#c4286a'));collar.rotation.x=Math.PI/2;collar.position.y=.06;n.add(collar);this.tag=G(n,0,.03,.2);const tg=new T.Mesh(ball(.02,.02,.005,0,-.03,0,12),new T.MeshStandardMaterial({color:'#e9c04a',metalness:.8,roughness:.3}));this.tag.add(tg);
    const h=this.head=G(n,0,.2,.03);h.rotation.x=-.55;
    h.add(fur(ball(.138,.128,.128,0,.06,.0,40),{...CR,eye:[.058,.056,.112,.041],len:.045,dens:44,curl:.2,droop:.45,silver:['z',.02,-.09,'#a78c78','#54402f']}));
    for(const s of[-1,1])h.add(fur(ball(.058,.066,.056,s*.084,-.012,.056,26),{...CR,eye:[.058,.054,.112,.034],len:.05,dens:40,curl:.2,droop:.9}));
    h.add(fur(tube([[0,.012,.08,.066,.056],[0,.004,.13,.05,.044],[0,-.002,.17,.041,.036],[0,-.002,.186,.012,.012]]),{...CR,eye:[.058,.054,.112,.034],tip:'#b0917a',len:.022,dens:58,curl:.2,droop:.5,end:.192,silver:['y',-.005,.03,'#8d6a53','#4f382a']}));
    const jaw=this.jaw=G(h,0,-.028,.07);jaw.add(fur(tube([[0,-.014,.0,.045,.026],[0,-.014,.07,.034,.021],[0,-.014,.1,.02,.014],[0,-.014,.108,.004,.004]]),{...CR,tip:'#c4aa88',len:.04,dens:46,curl:.2,droop:1.1}));
    this.tongue=new T.Mesh(ball(.016,.006,.036,0,.003,.082,10),solid('#e8798a'));jaw.add(this.tongue);wisps(jaw,46,()=>{const a=rr(-1.4,1.4);return[[Math.sin(a)*.04,-.02,.05+Math.cos(a)*.04],[Math.sin(a)*.7,-1.2,Math.cos(a)*.35]]},.075,.005,['#cdb48f','#bfa27c','#d9c6a6','#a98d70']);
    const nose=new T.Mesh(ball(.022,.017,.015,0,.017,.188,14),new T.MeshStandardMaterial({color:'#3a211b',roughness:.3}));h.add(nose);
    this.eyes=[];const lidM=new T.MeshStandardMaterial({color:'#7d5f4d',roughness:.95});for(const s of[-1,1]){const e=G(h,s*.058,.054,.117);e.rotation.order='YXZ';e.rotation.y=s*.3;e.rotation.x=-.04;e.scale.setScalar(1.24);
      const globe=new T.Mesh(new T.SphereGeometry(.0265,28,20),EYE);e.add(globe);const lid=(up)=>{const g=new T.SphereGeometry(.0290,26,12,0,6.2832,0,1.5708),m=new T.Mesh(g,lidM),q=G(e),t=new T.Mesh(new T.TorusGeometry(.0284,.0021,8,30),RIM);t.rotation.x=Math.PI/2;if(!up)m.rotation.x=Math.PI;q.add(m,t);return q};
      const top=lid(1),low1=lid(0),shine=new T.Mesh(ball(.0044,.005,.0015,-.0068,.0078,.0252,10),GLINT),dot=new T.Mesh(ball(.0018,.0018,.001,.0065,-.0065,.0256,8),GLINT);e.add(shine,dot);
      const brow=G(h,s*.062,.116,.098);brow.rotation.set(.3,s*.4,s*-.22);brow.add(fur(ball(.042,.012,.016),{...CR,len:.022,dens:50,curl:.2,droop:.1}));wisps(brow,26,()=>[[s*rr(-.01,.045),.01,.004],[s*rr(.7,1.5),rr(-.1,.5),rr(-.1,.2)]],.075,.0045,cream);
      this.eyes.push({e,globe,top,low:low1,shine,dot,brow,s})}
    // bangs parted down the middle, cheeks, and a wisp that never lies down
    wisps(h,230,()=>{const s=R()<.5?-1:1,z=rr(-.1,.1);return[[s*rr(.0,.07),.185-Math.abs(z)*.25,z],[s*rr(.8,1.5),rr(-.35,.25),rr(-.35,.15)]]},.125,.0068,cream);
    wisps(h,130,()=>{const s=R()<.5?-1:1;return[[s*rr(.1,.14),rr(-.05,.06),rr(-.03,.09)],[s*rr(.5,1),-1,rr(-.4,.2)]]},.1,.0068,cream.concat('#bfa98f'));
    wisps(h,9,()=>[[rr(-.012,.012),.19,.03],[rr(-.4,.6),1.5,rr(-.3,.2)]],.13,.0045,cream);
    this.ears=[];for(const s of[-1,1]){const e=G(h,s*.088,.15,-.03),g1=ball(.036,.062,.014,0,0,0,18),g2=ball(.03,.066,.012,0,0,0,18);g1.rotateZ(-s*.5);g1.translate(s*.03,.035,0);g2.rotateZ(-s*2.05);g2.translate(s*.092,.05,.012);
      e.add(fur(g1,{...DK,len:.024,dens:48,curl:.2,droop:.3}));e.add(fur(g2,{...DK,tip:'#93725b',len:.026,dens:48,curl:.2,droop:.7}));wisps(e,120,()=>{const u=R();return[[s*(.03+u*.12),.085-u*.075+rr(-.01,.01),rr(-.012,.02)],[s*rr(.35,1.1),rr(-1.4,-.4),rr(-.2,.4)]]},.12,.0055,['#8a6a56','#6f5342','#a3826a','#c29a70','#7d5e4b']);wisps(e,30,()=>[[s*rr(-.01,.05),rr(.0,.05),.018],[s*rr(.1,.9),rr(.3,1),.4]],.075,.0045,cream);this.ears.push(e)}
    // the plume, curled up over her back
    const t=this.tail=G(b,0,.1,-.31);t.add(fur(tube([[0,-.03,0,.03,.03],[0,.05,-.02,.034,.034],[0,.12,.0,.03,.03],[0,.15,.02,.01,.01]],'y',10),{...GO,len:.05,dens:42,curl:.2}));
    const pom=this.pom=G(t,0,.13,.02);pom.add(fur(tube([[0,-.02,0,.02,.02],[0,.0,.0,.045,.05],[0,.05,.05,.05,.055],[0,.06,.13,.045,.05],[0,.03,.2,.03,.03],[0,.01,.22,.01,.01]]),{...GO,len:.07,dens:36,curl:.22,droop:.7}));wisps(pom,330,()=>{const u=R(),a=rr(0,6.283),c=[Math.cos(a)*.05,.0+Math.sin(u*2.6)*.07+Math.sin(a)*.045,u*.22];return[c,[Math.cos(a)*1.3,Math.sin(a)*.5-.35,.55+u*.9]]},.17,.006,['#cfa877','#dfc194','#b98f60','#e8d3ae','#a47c54']);
    this.legs=[];for(const[x,z,f]of[[-.1,.2,1],[.1,.2,1],[-.1,-.22,0],[.1,-.22,0]]){const hip=G(b,x,-.05,z);
      hip.add(fur(tube(f?[[0,.07,0,.02,.03],[0,.04,0,.07,.09],[0,-.07,0,.062,.07],[0,-.16,0,.05,.055],[0,-.19,0,.03,.03]]:[[0,.1,0,.02,.03],[0,.06,.0,.08,.12],[0,-.04,.01,.075,.1],[0,-.15,.0,.052,.058],[0,-.18,0,.03,.03]],'y',14),{...BR,len:.07,dens:38,curl:.3,droop:.8}));
      const kn=G(hip,0,-.17,0);kn.add(fur(tube([[0,.03,0,.03,.03],[0,0,0,.045,.048],[0,-.1,0,.042,.044],[0,-.19,.0,.05,.056],[0,-.215,0,.02,.02]],'y',14),{...BR,len:.055,dens:40,curl:.4,droop:.7,silver:['y',.0,-.15,'#cfbda6','#7f6a57']}));
      wisps(kn,26,()=>{const a=rr(0,6.283);return[[Math.cos(a)*.055,rr(-.15,.02),Math.sin(a)*.055],[Math.cos(a),-1.3,Math.sin(a)]]},.075,.006,cream.concat('#b9a48e'));
      const ft=fur(ball(.044,.028,.06,0,-.222,.022,14),{...CR,len:.026,dens:48,curl:.2,droop:.4});kn.add(ft);this.legs.push({hip,kn,f,x})}
    this.mouth=new T.Object3D();this.mouth.position.set(0,-.02,.2);h.add(this.mouth)}
  /* s: {speed, vy, ground, flop, swim, yawRate, hold, rage} */
  detail(n){for(const[g,m]of this.furs)g.instanceCount=Math.min(m,n)}
  update(dt,s){
    this.t+=dt;const t=this.t,L=lerp,k=(r)=>1-Math.exp(-dt*r),sp=s.speed;
    const run=clamp((sp-3.5)/6,0,1),mv=clamp(sp/1.5,0,1);this.ph+=dt*(sp>.2?L(7,13,run)*clamp(sp/3,.6,1.25):0);
    this.idle=mv>.05||!s.ground||s.flop||s.swim?0:this.idle+dt;
    this.sitK+=((this.idle>5?1:0)-this.sitK)*k(4);this.flopK+=((s.flop?1:0)-this.flopK)*k(7);
    const F=this.flopK,S=this.sitK*(1-F),p=this.ph,air=!s.ground&&!s.swim;
    this.airK=(this.airK||0)+((air?1:0)-(this.airK||0))*k(12);const A=this.airK;
    this.squash+=((s.ground&&this.wasAir?-.5:0)-this.squash)*(s.ground&&this.wasAir?1:k(9));this.wasAir=air;
    this.lean+=(clamp(-s.yawRate*.09*run,-.35,.35)-this.lean)*k(8);
    const gal=Math.sin(p*1)*run*mv,bob=Math.abs(Math.sin(p))*.03*mv*(1-run)+(Math.sin(p+.8)*.06+.02)*run*mv;
    const b=this.body;b.position.y=L(this.H+bob*(this.small?.7:1)+this.squash*.16-S*.1,.17,F)-(s.swim?.18:0);b.position.x=0;
    this.pitch+=((air?clamp(-s.vy*.045,-.5,.6):gal*.16)-this.pitch)*k(14);
    b.rotation.set((this.pitch+(s.swim?-.18:0))*(1-F)-S*.55,0,L(this.lean,1.45,F));
    const br=1+Math.sin(t*(this.idle?2.2:4))*.012;b.scale.set(br*(1-this.squash*.12),br*(1+this.squash*.2),1+A*.05);
    if(this.shake>0){this.shake-=dt;b.rotation.z+=Math.sin(t*46)*.32}
    // legs: diagonal walk blends into a bunny-hop gallop
    this.legs.forEach((l,i)=>{const walk=p+(i==0||i==3?0:Math.PI),gl=p+(l.f?0:Math.PI*.95)+(i%2?.35:0),w=Math.sin(walk),wk=Math.max(0,Math.cos(walk)),g=Math.sin(gl),gk=Math.max(0,Math.cos(gl));
      let hp=L(-w*.55,-g*.95,run)*mv,kn=L(wk*.8,gk*1.25,run)*mv*(l.f?1:1);
      if(!l.f){hp-=.28;kn+=.5}
      hp=L(hp,l.f?-.95:.75,A);kn=L(kn,l.f?.5:.35,A);
      if(s.swim){hp=Math.sin(t*9+i*1.7)*.7-(l.f?.3:0);kn=.7+Math.cos(t*9+i*1.7)*.5}
      if(l.f){hp=L(hp,.52,S)}else{hp=L(hp,-1.05,S);kn=L(kn,2.0,S)}
      hp=L(hp,l.f?-.7+Math.sin(t*1.6+i)*.05:.45,F);kn=L(kn,l.f?.25:.3,F);
      l.hip.rotation.x=hp;l.kn.rotation.x=l.f?kn:kn;l.hip.rotation.z=L(0,-.18*Math.sign(l.x),A*.4)});
    // head, jaw, ears, tail
    this.bark=Math.max(0,this.bark-dt*4.5);const look=this.look||0,pant=(sp>6||this.idle>2)&&!s.hold?.16+Math.sin(t*16)*.06:0;
    this.neck.rotation.x=L(.55+run*.35-gal*.12-this.pitch*.4,.75,F)+S*.25-(s.swim?.25:0);
    this.head.rotation.set(-.55-run*.3+gal*.1+S*.3-this.bark*.35+(s.rage?.12:0),look+Math.sin(t*.7)*.12*(this.idle>1),L(Math.sin(t*.9)*.05,-.25,F));
    this.jaw.rotation.x=s.hold?.22:Math.max(pant,this.bark*.75,s.rage?.45:0);this.tongue.visible=pant>0||s.rage||F>.5;this.tongue.scale.z=1+pant*2+(F>.5?.5:0);
    this.earV+=((-this.earA)*90-(this.earV)*9+clamp(s.vy-this.lastVy,-14,14)*5.5)*dt;this.lastVy=s.vy;this.earA=clamp(this.earA+this.earV*dt,-1.6,.5);
    this.ears.forEach((e,i)=>{const q=i?1:-1;e.rotation.z=q*(.16+Math.max(0,-this.earA)*1+Math.abs(gal)*.22+run*.2+(s.rage?.6:0));e.rotation.x=-run*.55-gal*.25});
    const wag=Math.sin(t*(sp>5?18:13))*(s.flop?.9:.5);this.tail.rotation.set(-.35-A*.3+run*-.25,0,wag);this.pom.rotation.z=wag*.5;
    this.tag.rotation.set(Math.sin(t*9)*.12*mv-this.pitch,0,Math.sin(t*11)*.3*mv);
    // lids: 0 is wide open, 1 is shut
    this.blink-=dt;if(this.blink<-.15)this.blink=rr(1.6,4.8);const shut=this.blink<0?Math.sin(-this.blink/.15*3.1416):0,sleepy=F*(.42+.3*Math.max(0,Math.sin(t*.8)))+(this.idle>6?.22:0),wide=clamp(A*.6+this.bark*.5,0,1);
    this.mad=(this.mad||0)+((s.rage?1:0)-(this.mad||0))*k(8);this.gx=(this.gx||0)+(clamp(s.yawRate*.06,-.3,.3)+Math.sin(t*.53)*Math.sin(t*1.7)*.16*(1-run)-(this.gx||0))*k(7);
    for(const q of this.eyes){const c=clamp((this.small?-.02:.2)+run*.1+sleepy*(this.small?.35:1)+this.mad*.2-wide*.2,0,1),v=Math.max(c,shut);q.top.rotation.x=lerp(-.86,.62,v);q.top.rotation.z=-q.s*(.16-this.mad*.62);q.low.rotation.x=lerp(.80,.36,Math.max(shut,c*.55));q.low.rotation.z=q.s*.1;
      q.globe.rotation.y=this.gx;q.globe.rotation.x=.04-.1*F;q.shine.visible=v<.62;q.dot.visible=v<.8;q.brow.rotation.z=q.s*(-.22+this.mad*.62);q.brow.position.y=(this.small?.116:.088)+wide*.012-this.mad*.012-F*.004}}
}
