// California, one short desert west of Texas: Tustin, Old Town, the Spectrum, the beaches and the park. Rides and trouble live in cafun.js.
import {T,C,R,rr,pick,clamp,lerp,sst,TX,LOW,houses,trees,bridges,extendWest,indexHouse,Batch,tex,toWorld,segDist,reseed,uTime,mergeGeometries} from './gfx.js';
import {prim as P,join as M,box,cyl,sph,cone,tor,spawn} from './props.js';
const spawn0=(...a)=>spawn(...a);
import {CONDO,OLD,POI} from './ca_data.js';
import {FRONT,atlas,cells,cellUV} from './ca_fronts.js';
const HP=Math.hypot,std=o=>new T.MeshStandardMaterial(o),vm=std({vertexColors:true,roughness:.55});
/* everything sits close to the condos: TZ slides Tustin toward the 5, the park and the beaches come right up beside it */
const TZ=42,PX=126,PZ=40;export const STX=-1092,STZ=-91;   // the coaster station
export const WX=-1300,EDGE=-430,SEA=-.62,START={x:-925,z:-163.5,yaw:-1.571},LM={wheel:[-790,82],balloon:[-985,-43],coaster:[STX,STZ],castle:[-1330+PX,-318+PZ],oldtown:[-777,-205+TZ]};

/* ---------- the coast: s is meters out to sea, u is meters along the shore ---------- */
const OX=-1130,OZ=80,NB=u=>236+(u-286)*.72;export const SL=.35,K1=Math.hypot(1,SL),shoreS=(x,z)=>(z-(OZ+(x-OX)*SL))/K1,shoreU=(x,z)=>((x-OX)+(z-OZ)*SL)/K1,atShore=(u,s)=>[OX+(u-s*SL)/K1,OZ+(u*SL+s)/K1];
export const SEAYAW=Math.atan2(-SL,1);const ALONG=Math.atan2(SL,1);
const over=(v,a,b)=>Math.max(0,a-v,v-b),penD=(u,s)=>Math.min(HP(over(u,NB(300),NB(640)),over(s,62,150)),HP(over(u,236,262),over(s,-20,106)));
export function caT(x,z){if(z<14)return 0;const s=shoreS(x,z);if(s<-38)return 0;const u=shoreU(x,z);let h=s<0?-.5*sst(-38,0,s):Math.max(-5.5,-.5-s*.075);const d=penD(u,s);if(d<26)h=Math.max(h,.12-Math.max(0,d-2)*.1);return h}
export const caW=(x,z)=>z>16&&caT(x,z)<SEA-.03?SEA:-99;

/* ---------- buildings: the same kind of walls as the Texas houses, so they shatter the same way ---------- */
const WHITE=C('#fff'),UW=[[.002,0],[.248,0],[.248,1],[.002,1]],U1=[[0,0],[1,0],[1,1],[0,1]];let B;
/* o: x,z,w,d,a,H, wall, wc, roof, rc, name, v, label, trim, fronts:{S,N,E,W:[cells]}, win(), parts */
const build0=build;export function build(o){
  const a=o.a||0,h={x:o.x,z:o.z,a,ca:Math.cos(a),sa:Math.sin(a),i:houses.length,hp:1,parts:[],west:1,name:o.name,v:o.v,label:o.label,tint:C(o.wc||'#e2d8c6'),roofC:C(o.rc||'#8d8a86'),r:[],soft:o.soft},mat=o.wall||'stucco',col=h.tint;let rad=0;
  const pt=(x,y,z)=>{const q=toWorld(h,x,z);return[q[0],y,q[1]]};
  const add=(r,H,roof)=>{const[x0,z0,x1,z1]=r,W=[],Q=[],flat=roof=='flat',top=flat?H+.7:H;rad=Math.max(rad,HP(x0,z0),HP(x1,z1),HP(x0,z1),HP(x1,z0));
    const side=(ax,az,bx,bz,key)=>{const l=HP(bx-ax,bz-az),dx=(bx-ax)/l,dz=(bz-az)/l,nx=-dz,nz=dx,t=mat=='stucco'?3:2.1,at=(q,y,o)=>pt(ax+dx*q+nx*o,y,az+dz*q+nz*o);W.push(B.quad(mat,[at(0,-.1,0),at(l,-.1,0),at(l,top,0),at(0,top,0)],[[0,0],[l/t,0],[l/t,top/t],[0,top/t]],col));
      const pan=(m,t0,t1,y0,y1,u,c,off=.06)=>W.push(B.quad(m,[at(t0,y0,off),at(t1,y0,off),at(t1,y1,off),at(t0,y1,off)],u,c)),
        shelf=(t0,t1,y,dep,th,c,dy=0)=>W.push(B.quad('plain',[at(t0,y,0),at(t0,y-dy,dep),at(t1,y-dy,dep),at(t1,y,0)],U1,c),B.quad('plain',[at(t0,y-dy-th,dep),at(t1,y-dy-th,dep),at(t1,y-dy,dep),at(t0,y-dy,dep)],U1,c));
      const f=o.fronts&&o.fronts[key];
      if(f&&f.length){const n=f.length,fh=Math.min(top-.05,Math.max(4.4,l/n*.5));f.forEach((c,i)=>{const id=cells[c];if(id==null)return;const[ua,va,ub,vb]=cellUV(id),t0=l*i/n+.06,t1=l*(i+1)/n-.06;pan('front',t0,t1,.02,fh,[[ua,va],[ub,va],[ub,vb],[ua,vb]],WHITE,.09);
          const aw=FRONT[c][6];if(aw){const cs=aw.split('|').map(C),k0=cs.length>1?Math.max(4,Math.round((t1-t0)/.8)):1,y=fh*.655,w=(t1-t0-.5)/k0;for(let k=0;k<k0;k++)shelf(t0+.25+w*k,t0+.25+w*(k+1),y,1.35,.22,cs[k%cs.length],.5)}});
        if(top>fh+2.6)for(let y=fh+.7;y<top-1.6;y+=3)for(let q=1.7;q<l-1;q+=3)pan('trim',q-.65,q+.65,y,y+1.6,UW,WHITE)}
      else if(o.win)o.win({l,key,pan,shelf,H,top});else for(let y=.9;y<H-1.6;y+=3)for(let q=2.2;q<l-1.4;q+=4.2)pan('trim',q-.7,q+.7,y,y+1.6,UW,WHITE)};
    side(x0,z1,x1,z1,'S');side(x1,z0,x0,z0,'N');side(x0,z0,x0,z1,'W');side(x1,z1,x1,z0,'E');
    const flatUV=p=>p.map(q=>[q[0]/2.4,q[2]/2.4]);
    if(flat){const p=[pt(x0,H,z0),pt(x0,H,z1),pt(x1,H,z1),pt(x1,H,z0)],cp=C(o.trim||'#d9d0bf');Q.push(B.quad('plain',p,flatUV(p),h.roofC));
      const e=.12,I=.32;for(const[a,b,ix,iz]of[[[x0,z0],[x1,z0],0,1],[[x1,z0],[x1,z1],-1,0],[[x1,z1],[x0,z1],0,-1],[[x0,z1],[x0,z0],1,0]]){const p=[pt(a[0]-ix*e,top+.02,a[1]-iz*e),pt(b[0]-ix*e,top+.02,b[1]-iz*e),pt(b[0]+ix*I,top+.02,b[1]+iz*I),pt(a[0]+ix*I,top+.02,a[1]+iz*I)],q=[pt(a[0]-ix*e,top-.3,a[1]-iz*e),pt(b[0]-ix*e,top-.3,b[1]-iz*e),pt(b[0]-ix*e,top+.02,b[1]-iz*e),pt(a[0]-ix*e,top+.02,a[1]-iz*e)];Q.push(B.quad('plain',p,U1,cp),B.quad('plain',q,U1,cp))}
      h.parts.push({walls:W,roof:Q,H,r,top:H,flat:1})}
    else{const OV=.55,PT=roof=='cone'?1.9:.62,A0=x0-OV,B0=x1+OV,C0=z0-OV,D0=z1+OV,sw=B0-A0,sd=D0-C0,m=Math.min(sw,sd)/2,tp=H+m*PT-OV*PT,e=H-OV*PT,gable=roof=='gable',lx=sw>sd,g0=gable?0:m;
      const f=(p,al)=>Q.push(B.quad('roof',p,p.map(q=>[(al?q[0]*h.ca+q[2]*h.sa:q[2]*h.ca-q[0]*h.sa)/2.4,(q[1]-e)*(HP(1,1/PT))/2.4]),h.roofC));
      const r1=lx?[A0+g0,(C0+D0)/2]:[(A0+B0)/2,C0+g0],r2=lx?[B0-g0,(C0+D0)/2]:[(A0+B0)/2,D0-g0],A=pt(A0,e,C0),E=pt(B0,e,C0),F=pt(B0,e,D0),D=pt(A0,e,D0),U=pt(r1[0],tp,r1[1]),V=pt(r2[0],tp,r2[1]),gab=p=>W.push(B.quad(mat,p,p.map(q=>[(q[0]*h.ca+q[2]*h.sa+q[2]*h.ca-q[0]*h.sa)/2.1,q[1]/2.1]),col));
      if(lx){f([F,D,U,V],1);f([A,E,V,U],1);if(gable){gab([pt(x0,H,z1),pt(x0,H,z0),pt(x0,tp-.1,(z0+z1)/2)]);gab([pt(x1,H,z0),pt(x1,H,z1),pt(x1,tp-.1,(z0+z1)/2)])}else{f([D,A,U]);f([E,F,V])}}
      else{f([D,A,U,V]);f([E,F,V,U]);if(gable){gab([pt(x1,H,z0),pt(x0,H,z0),pt((x0+x1)/2,tp-.1,z0)]);gab([pt(x0,H,z1),pt(x1,H,z1),pt((x0+x1)/2,tp-.1,z1)])}else{f([A,E,U],1);f([F,D,V],1)}}
      if(!gable)for(const[s,t]of[[A,E],[E,F],[F,D],[D,A]])Q.push(B.quad('plain',[[s[0],s[1]-.2,s[2]],[t[0],t[1]-.2,t[2]],t,s],U1,C(o.trim||'#d9d3c6')));
      h.parts.push({walls:W,roof:Q,H,r,top:tp})}
    h.r.push(r)};
  for(const[r,q,f]of o.parts||[[[-o.w/2,-o.d/2,o.w/2,o.d/2],o.H||4.6,o.roof||'flat']])add(r,q,f);h.rad=rad+1;houses.push(h);indexHouse(h);return h}

/* ---------- ground ---------- */
const GX0=WX-60,GX1=EDGE-6,GZ0=-450,GZ1=640,roads=[],road=(p,w=8,line=1)=>roads.push({p,w,line});
function ground(scene){
  const K=LOW?1024:2048,W=GX1-GX0,D=GZ1-GZ0,map=tex(K,K,g=>{g.scale(K/W,K/D);g.translate(-GX0,-GZ0);
    const F=(c,x,z,w,d)=>{g.fillStyle=c;g.fillRect(x,z,w,d)},poly=(c,p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();g.fill()},disc=(c,x,z,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,7);g.fill()};
    F('#a9a06e',GX0,GZ0,W,D);for(let i=0;i<1500;i++)disc(pick(['rgba(140,146,84,.25)','rgba(190,172,120,.25)','rgba(120,128,74,.2)']),rr(GX0,GX1),rr(GZ0,GZ1),rr(4,26));
    const ds=g.createLinearGradient(-690,0,-600,0);ds.addColorStop(0,'rgba(206,164,110,0)');ds.addColorStop(1,'rgba(206,164,110,1)');F(ds,-690,GZ0,300,D);for(let i=0;i<260;i++)disc('rgba(180,132,82,.25)',rr(-640,GX1),rr(GZ0,GZ1),rr(3,16));
    // Tustin: lawns and walks around the condos, brick sidewalks downtown
    g.save();g.translate(0,TZ);F('#7f9a4e',-1064,-276,192,124);F('#8d9c5c',-872,-366,200,306);F('#cfc6b6',-868,-299,176,18);F('#c9a48c',-789.5,-350,25,275);F('#c7bfb0',-840,-255,50,80);F('#c7bfb0',-765,-255,60,50);F('#c7bfb0',-765,-190,40,110);F('#bdb5a6',-832,-172,42,46);
    for(const[x,z,w,d]of[[-1058,-206.3,180,1.8],[-1058,-247,180,1.6],[-1058,-169,180,1.6],[-920.6,-262,1.8,100],[-903.5,-262,1.6,100],[-957,-262,1.6,100],[-993,-262,1.6,100]])F('#cbc5ba',x,z,w,d);for(let i=0;i<70;i++)disc('rgba(170,150,80,.35)',rr(-1060,-875),rr(-272,-156),rr(1,4));g.restore();F('#8fae58',-1062,-73,132,60);disc('#7fa24c',LM.balloon[0],LM.balloon[1],24);
    // the Spectrum: a patterned plaza
    F('#d2b795',-884,14,236,136);for(let i=0;i<11;i++)F('rgba(150,96,64,.35)',-884,20+i*12,236,1.2);for(let r=34;r>4;r-=6)disc(Math.round(r/6)%2?'#a8644a':'#e2c79f',LM.wheel[0],LM.wheel[1],r);
    // the park
    g.save();g.translate(PX,PZ);F('#c79482',-1392,-405,194,330);for(let i=0;i<200;i++)disc('rgba(170,110,95,.25)',rr(-1392,-1198),rr(-405,-75),rr(2,8));disc('#e0b9a6',-1330,-258,34);disc('#7fa24c',-1330,-258,20);F('#d9b3a0',-1342,-300,24,150);F('#8fae58',-1390,-400,34,90);F('#8fae58',-1250,-400,46,74);g.restore();
    // beaches
    g.save();g.beginPath();g.rect(GX0,12.5,W,D);g.clip();const shore=(s0,s1,u0,u1,c)=>poly(c,[atShore(u0,s0),atShore(u1,s0),atShore(u1,s1),atShore(u0,s1)]);shore(-46,60,-200,1300,'#e6d3a4');shore(-54,-46,-200,1300,'#b9b2a5');shore(-90,-54,40,232,'#c7bfb0');for(let i=0;i<900;i++){const q=atShore(rr(-100,700),rr(-44,8));disc(pick(['rgba(200,176,126,.3)','rgba(244,230,190,.3)']),q[0],q[1],rr(1,6))}const n0=NB(296),n1=NB(646);shore(56,160,n0,n1,'#e6d3a4');shore(66,132,n0+4,n1-4,'#bdb5a6');shore(56,66,n0+4,n1-4,'#c7bfb0');shore(-20,110,236,262,'#bdb5a6');shore(60,500,-300,226,'#7d7a5c');shore(166,500,220,1400,'#7d7a5c');g.restore();
    for(let k=0;k<(LOW?9000:26000);k++)F(R()<.5?'rgba(255,250,230,.05)':'rgba(40,30,16,.06)',rr(GX0,GX1),rr(GZ0,GZ1),rr(.6,3),rr(.6,3))},false);map.flipY=false;map.anisotropy=8;
  const st=LOW?8:6,nx=Math.ceil(W/st),nz=Math.ceil(D/st),p=[],u=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=GX0+W*i/nx,z=GZ0+D*j/nz;p.push(x,caT(x,z)-.004,z);u.push(i/nx,j/nz)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=std({map,roughness:.95});
  m.onBeforeCompile=s=>{s.uniforms.uDt={value:TX.road};s.uniforms.uGr={value:TX.grass};s.vertexShader='varying vec2 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position.xz;');s.fragmentShader='uniform sampler2D uDt;uniform sampler2D uGr;varying vec2 vWp;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float gk=smoothstep(-.01,.05,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));float d1=texture2D(uDt,vWp*.21).g*.6+texture2D(uDt,vWp.yx*.047).g*.5;float d2=texture2D(uGr,vWp*.4).g*1.5+texture2D(uGr,vWp.yx*.09).g*1.5;diffuseColor.rgb*=mix(.35+d1*1.15,.3+d2*1.05,gk);`)};
  const e=new T.Mesh(g,m);e.receiveShadow=true;scene.add(e);
  // the Pacific: swells, shallow green water and foam at the sand
  const og=new T.PlaneGeometry(2700,1500,LOW?50:110,LOW?30:60).rotateX(-Math.PI/2);og.translate(-1786,0,766);const om=std({color:'#1d5f78',transparent:true,opacity:.94,roughness:.08,metalness:.05,envMapIntensity:1.2});
  om.onBeforeCompile=s=>{s.uniforms.uT=uTime;s.vertexShader='uniform float uT;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vW=(modelMatrix*vec4(position,1.)).xyz;float ss=(vW.z-(${OZ}.+(vW.x+${-OX}.)*${SL}))/${K1.toFixed(4)};float dp=smoothstep(170.,330.,ss);transformed.y+=dp*(sin(ss*.09+uT*.8)*.45+sin(vW.x*.05-uT*.5)*.25);`);
    s.fragmentShader='uniform float uT;varying vec3 vW;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float ss=(vW.z-(${OZ}.+(vW.x+${-OX}.)*${SL}))/${K1.toFixed(4)};float nz0=sin(vW.x*.7+sin(vW.z*.5))*.5+sin(vW.x*.23-vW.z*.31)*.5;float sh=1.-smoothstep(0.,60.,ss);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.44,.47),sh*.7);
      float sets=fract(ss*.022+uT*.05);float foam=smoothstep(.9,.985,sets+nz0*.03)*(1.-smoothstep(70.,130.,ss))*step(1.,ss);foam=max(foam,smoothstep(5.5+sin(uT*.6)*2.5+nz0*1.5,.5,ss)*.85*step(-9.,ss));float uu=((vW.x+${-OX}.)+(vW.z-${OZ}.)*${SL})/${K1.toFixed(4)};foam*=1.-smoothstep(235.,248.,uu)*(1.-smoothstep(491.,504.,uu))*(1.-smoothstep(150.,160.,ss));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.94,.96),clamp(foam,0.,1.)*.85);`).replace('#include <normal_fragment_maps>','vec2 q=vW.xz;vec3 wn=vec3(sin(q.x*.9+uT*1.4)+sin(q.y*1.3-uT)+.5*sin(q.x*3.1+q.y*2.7+uT*2.),0.,cos(q.y*1.1+uT*1.1)+sin(q.x*.5+q.y)+.5*cos(q.y*3.7-q.x*1.9+uT*1.8));normal=normalize(normal+.045*(viewMatrix*vec4(wn,0.)).xyz);')};
  const o=new T.Mesh(og,om);o.position.y=SEA;scene.add(o);
  // the twin peaks behind Tustin
  {const p=[],c=[],ix=[],n=90;for(let i=0;i<=n;i++){const x=-2100+i*22,t=(x+900)/170,h=26+34*Math.exp(-((t+.55)**2)*3)+40*Math.exp(-((t-.55)**2)*3)+14*Math.sin(i*.7)+9*Math.sin(i*1.9)+rr(-3,3);p.push(x,-4,-640,x+rr(-6,6),h*.55+rr(-3,3),-690,x,h+10,-760);for(const q of['#a89a72','#8f8a74','#8a91a0']){const k=C(q);c.push(k.r,k.g,k.b)}if(i)for(let k=0;k<2;k++){const a=i*3+k;ix.push(a-3,a,a-2,a-2,a,a+1)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();scene.add(new T.Mesh(g,std({vertexColors:true,roughness:1,side:T.DoubleSide})))}}
function paveRoads(){const Y=C('#f0c04a'),Wh=C('#e9e6dd'),BY=C('#c9c6bf'),AS=C('#8f8f90');
  for(const r of roads){const Q=r.p;let s=0;const nor=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=HP(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
    for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],L=HP(b[0]-a[0],b[1]-a[1]),n=nor[i],m=nor[i+1];
      const strip=(o0,o1,y,c,f0=0,f1=1)=>{const e=(f,o)=>{const nx=lerp(n[0],m[0],f),nz=lerp(n[1],m[1],f);return[lerp(a[0],b[0],f)+nx*o,y,lerp(a[1],b[1],f)+nz*o]};B.quad('road',[e(f0,o0),e(f0,o1),e(f1,o1),e(f1,o0)],[[o0/8,(s+L*f0)/8],[o1/8,(s+L*f0)/8],[o1/8,(s+L*f1)/8],[o0/8,(s+L*f1)/8]],c)},k0=Math.max(1,Math.round(L/60));
      for(let k=0;k<k0;k++){const f0=k/k0,f1=(k+1)/k0;strip(-r.w/2,r.w/2,.05,AS,f0,f1);if(r.line==1){strip(-.2,-.08,.066,Y,f0,f1);strip(.08,.2,.066,Y,f0,f1)}if(r.line==2){for(const o of[-r.w/2+.9,r.w/2-.9])strip(o-.09,o+.09,.066,Wh,f0,f1);strip(-.35,.35,.066,BY,f0,f1)}}
      if(r.line==2)for(const o of[-4.4,4.4,-8,8])for(let t=0;t<L;t+=14)strip(o-.08,o+.08,.066,Wh,t/L,Math.min(1,(t+4)/L));s+=L}}}

/* ---------- plants ---------- */
function plants(scene){
  const oak=trees.find(t=>t.k==0),bush=trees.find(t=>t.k==4),list=[];
  const palmT=(()=>{const g=[];for(let i=0;i<7;i++){const q=new T.CylinderGeometry(.17-i*.008,.2-i*.008,1.45,8);q.translate(Math.sin(i*.4)*.12,i*1.4+.6,0);g.push(q)}const e=mergeGeometries(g),c=[];for(let i=0;i<e.attributes.position.count;i++){const v=rr(.75,1.1);c.push(.36*v,.27*v,.18*v)}e.setAttribute('color',new T.Float32BufferAttribute(c,3));return e})();
  const palmF=(()=>{const p=[],c=[],ix=[],n=LOW?20:34;for(let i=0;i<n;i++){const a=i*2.4,up=i<n*.3?1:i<n*.7?.35:-.5,L=rr(2.6,3.5),S=5;for(let j=0;j<=S;j++){const t=j/S,r=L*t*(up<0?.62:1),y=10.2+up*1.6*t-t*t*(up<0?1.6:2.1),w=.62*Math.sin(Math.min(1,t*1.15+.1)*3.1)+.04;for(const s of[-1,1]){p.push(Math.cos(a)*r-Math.sin(a)*w*s,y-.12,Math.sin(a)*r+Math.cos(a)*w*s);c.push(...(up<0?[.24,.17,.07]:[.07+.05*t,.16+.06*t,.04]))}if(j){const b=p.length/3-4;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g})();
  const like=(t,r,k)=>({t:t.tm.geometry,f:t.fm.geometry,tm:t.tm.material,fm:t.fm.material,dm:t.fm.customDepthMaterial,r,k}),KD={palm:{t:palmT,f:palmF,tm:vm,fm:std({vertexColors:true,side:T.DoubleSide,roughness:.7}),r:.24,k:1},oak:like(oak,.3,0),bush:like(bush,.3,4)},west=houses.filter(h=>h.west);
  const open=(x,z)=>x>STX-84&&x<STX+12&&z>STZ-108&&z<STZ+46||HP(x-LM.balloon[0],z-LM.balloon[1])<13||HP(x-LM.wheel[0],z-LM.wheel[1])<26,free=(x,z,m)=>!open(x,z)&&!west.some(h=>{const dx=x-h.x,dz=z-h.z;if(HP(dx,dz)>h.rad+m+2)return false;const a=dx*h.ca+dz*h.sa,b=-dx*h.sa+dz*h.ca;return h.r.some(r=>a>r[0]-m&&a<r[2]+m&&b>r[1]-m&&b<r[3]+m)})&&!roads.some(r=>segDist(x,z,r.p)[0]<r.w/2+m*.6),add=(v,x,z,s)=>{if(free(x,z,v=='bush'?.5:1.4)&&HP(x-START.x,z-START.z)>(v=='bush'?4:11))list.push({v,x,z,s})};
  reseed(7400);for(let z=-345;z<-85;z+=13){add('oak',-789.2,z+TZ,.62);add('oak',-764.6,z+6+TZ,.62)}for(let x=-860;x<-700;x+=15)add('oak',x,-299+TZ,.6);
  for(let x=-1056;x<-880;x+=8.5)for(const z of[-268+TZ,-159+TZ])add(R()<.35?'palm':'oak',x+rr(-1,1),z,rr(.6,.9));
  for(const[x,z0,w,d]of CONDO){const z=z0+TZ;for(let i=0;i<9;i++){const s=i%4,a=rr(-.5,.5);add('bush',s<2?x+w*a:x+(s==2?-1:1)*(w/2+.95),s<2?z+(s?1:-1)*(d/2+.95):z+d*a,rr(.65,1))}add(R()<.5?'palm':'oak',x+w/2+3.4,z+d/2+3.2,rr(.6,.8))}
  for(let i=0;i<26;i++){const a=i/26*6.283;add('palm',LM.wheel[0]+Math.cos(a)*30,LM.wheel[1]+Math.sin(a)*30,rr(.9,1.1))}for(let x=-880;x<-655;x+=17)add('palm',x,20,1);
  for(let u=30;u<520;u+=15){const q=atShore(u,-50);add('palm',q[0],q[1],rr(.95,1.2))}for(let u=252;u<484;u+=14){const q=atShore(u,64);add('palm',q[0],q[1],rr(.8,1.05))}
  for(let z=-395;z<-80;z+=13)add('oak',-1386+PX,z+PZ,.8);for(let i=0;i<14;i++){const a=i/14*6.283;add('bush',LM.castle[0]+Math.cos(a)*18,-258+PZ+Math.sin(a)*18,1.2)}for(let x=-1376;x<-1206;x+=14)add('oak',x+PX,-398+PZ,.9);for(let x=-1250;x<-660;x+=34){add('palm',x,-19,1.1);add('palm',x+17,19,1.1)}
  for(let i=0;i<130;i++)add(R()<.3?'oak':'bush',rr(-1280,-650),rr(-410,20),rr(.7,1.2));
  for(const v in KD){const K=KD[v],l=list.filter(t=>t.v==v);if(!l.length)continue;const tm=new T.InstancedMesh(K.t,K.tm,l.length),fm=new T.InstancedMesh(K.f,K.fm,l.length);if(K.dm)fm.customDepthMaterial=K.dm;for(const m of[tm,fm]){m.castShadow=true;m.receiveShadow=m==tm;m.frustumCulled=false;scene.add(m)}
    l.forEach((t,i)=>{const c=new T.Color(rr(.86,1.06),rr(.9,1.04),rr(.8,.98));fm.setColorAt(i,c);trees.push({k:K.k,v,x:t.x,z:t.z,s:t.s,y:caT(t.x,t.z),a:rr(0,6.28),sh:0,i,r:K.r*t.s,tm,fm,c})})}}

/* ---------- Tustin ---------- */
const GREEN=C('#2f6b45'),GR2=C('#24543a');
function condos(){
  const build=o=>build0({...o,z:o.z+TZ});for(const[x,z,w,d,a,home]of CONDO){const tall=!home&&R()<.55;build({x,z,w,d,a,H:tall?5.9:3.2,wall:'stucco',wc:pick(['#cfc3b4','#d3c8ba','#c9beb0']),roof:'hip',rc:'#8f857c',trim:'#2f6b45',name:'condo',label:home?'Your own condo. Bold.':pick(['Condo, un-associated','HOA dues: waived','Open-air condo','Security deposit: gone']),v:home?1:rr(30000,52000)|0,
    // green shutters, a deep green window shelf, dark security doors and wall air conditioners
    win({l,pan,shelf,H}){for(let y=0;y<H-2.4;y+=2.75)for(let t=3;t<l-1.8;t+=6.2){const w0=t-1.15,w1=t+1.15;pan('trim',w0,w1,y+1.05,y+2.35,UW,WHITE);for(const s of[w0-.42,w1])pan('plain',s,s+.42,y+.98,y+2.42,U1,GREEN);
      if(y<1){shelf(w0-.6,w1+.6,y+.98,.55,.2,GREEN);for(const s of[w0-.25,w1+.02])pan('plain',s,s+.22,y+.45,y+.8,U1,GR2,.3);if(t+3.5<l-.3){pan('plain',t+2.05,t+3.15,.05,2.2,U1,C('#e6ded0'),.055);pan('plain',t+2.15,t+3.05,.05,2.1,U1,C('#26211f'),.08);for(let i=0;i<5;i++)pan('plain',t+2.22+i*.18,t+2.26+i*.18,.1,2.05,U1,C('#4a423d'),.1)}if(R()<.45){pan('plain',t-.4,t+.4,y+.32,y+.84,U1,C('#e9e4d8'),.34);for(let i=0;i<4;i++)pan('plain',t-.34,t+.34,y+.38+i*.11,y+.42+i*.11,U1,C('#a8a294'),.36)}}}}})}
  for(const x of[-1000,-960,-920])build({x,z:-160.5,w:26,d:4.6,H:2.6,wc:'#c4b8a8',roof:'flat',rc:'#6d6a66',trim:'#2f6b45',name:'carport',v:4000,label:'Carport departed',soft:1,win(){}})}
const VAL={storico:90000,roma:85000,hola:70000},EX=-776.7;
const signMat=(w,h,t,bg,c,font,sub)=>{const m=tex(Math.round(w*90),Math.round(h*90),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=c;g.lineWidth=5;g.strokeRect(9,9,W-18,H-18);g.fillStyle=c;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(t,W/2,sub?H*.42:H/2,W*.88);if(sub){g.font='700 26px Georgia';g.fillText(sub,W/2,H*.78,W*.88)}},false);return std({map:m,emissive:'#fff',emissiveMap:m,emissiveIntensity:.18,roughness:.6})};
function oldTown(scene){
  const build=o=>build0({...o,z:o.z+TZ}),spawn=(k,x,z,y,h)=>spawn0(k,x,z+TZ,y,h);const used=new Set(),gens=['gen1','gen2','gen3','gen4','gen5'],pos=q=>POI.find(p=>p[0]==q);let gi=0;
  for(const[x,z,w,d,a]of OLD){if(w*d>1500||HP(x+797.7,z+226)<14||HP(x+811,z+235.4)<5||HP(x+818,z+236)<5)continue;
    const f={},sides=[],names=POI.filter(p=>Math.abs(p[1]-x)<w/2+2.5&&Math.abs(p[2]-z)<d/2+2.5&&!used.has(p[0]+p[1])).map(p=>{used.add(p[0]+p[1]);return p[0]});
    if(Math.abs(x-EX)<75&&Math.abs(x-EX)-w/2<17)sides.push([x<EX?'E':'W',d]);if(z<-240&&z>-335&&Math.abs(z+290)-d/2<13)sides.push([z<-290?'S':'N',w]);
    sides.forEach(([s,l],i)=>{const n=clamp(Math.round(l/9.5),1,5),ew=s=='E'||s=='W',own=(i==0?names.filter(q=>sides.length<2||!ew||Math.abs(pos(q)[1]-EX)<16):names.filter(q=>!f[sides[0][0]].includes(q)));own.sort((q,r)=>{const A=pos(q),Z=pos(r);return s=='S'?A[1]-Z[1]:s=='N'?Z[1]-A[1]:s=='W'?A[2]-Z[2]:Z[2]-A[2]});const o=own.slice(0,Math.max(n,Math.min(5,own.length)));while(o.length<n)o.push(gens[gi++%5]);f[s]=o});
    const lead=names[0]||(sides[0]&&f[sides[0][0]][0]),q=FRONT[lead],bk=q&&q[1]=='brick';
    if(!sides.length&&w*d<190){build({x,z,w,d,a,H:R()<.4?5.8:3.3,wall:'siding',wc:pick(['#e9e2cf','#cfdcd6','#e6cfc0','#d9d3e2','#f1ead8','#c9d3b8']),roof:'hip',rc:'#7a6f66',name:'bungalow',v:rr(40000,70000)|0,label:'Historic bungalow, history'});continue}
    build({x,z,w,d,a,H:sides.length?(R()<.3&&w<34?7.6:4.7):4,wall:bk?'brick':'stucco',wc:q?(bk?'#e8c9b8':q[2]):'#dccfb8',roof:lead=='church'?'hip':'flat',rc:'#9a948b',trim:q?q[3]:'#cbbfa9',fronts:f,name:lead||'shop',v:VAL[lead]||rr(38000,64000)|0,label:q?`${q[0]}: closed for remodeling`:'Old Town, new hole'})}
  // Howla Adiós lives in the red barn, with a deck wrapped around it
  build({x:-796,z:-234,w:13,d:10.5,H:4,wall:'siding',wc:'#b3352a',roof:'gable',rc:'#7d7f82',trim:'#f4efe4',name:'hola',v:70000,label:'Howla Adiós: more adiós than howla',win({l,key,pan,H}){const W0=C('#f4efe4');pan('plain',0,.2,0,H,U1,W0,.07);pan('plain',l-.2,l,0,H,U1,W0,.07);
    if(key=='E'){pan('plain',l/2-1.9,l/2+1.9,0,2.9,U1,W0,.08);pan('trim',l/2-1.6,l/2+1.6,.12,2.65,UW,WHITE,.12);for(const t of[1.6,l-1.6]){pan('plain',t-.95,t+.95,.85,2.6,U1,W0,.08);pan('trim',t-.8,t+.8,1,2.45,UW,WHITE,.12)}}
    else for(let t=2;t<l-1.2;t+=3){pan('plain',t-.8,t+.8,.9,2.5,U1,W0,.08);pan('trim',t-.68,t+.68,1.02,2.38,UW,WHITE,.1)}}});
  const mk=(e,m,x=0,y=0,z=0,ry=0)=>{const q=new T.Mesh(e,m);q.position.set(x,y,z+TZ);q.rotation.y=ry;q.castShadow=q.receiveShadow=true;scene.add(q);return q};
  mk(box(.14,1.5,5.4),signMat(5.4,1.5,'Howla Adiós','#f4efe4','#a3372c','italic 700 66px Georgia','coffeeshop · in the red barn'),-789.2,4.6,-234);
  mk(M(P(box(5.2,.18,17),'#a87b52',-786,.12,-234),P(box(20,.18,3.2),'#a87b52',-796,.12,-226.9),...Array.from({length:9},(_,i)=>P(box(.09,.95,.09),'#f4efe4',-783.6,.6,-242+i*2)),P(box(.09,.09,6),'#f4efe4',-783.6,1.05,-239),P(box(.09,.09,6),'#f4efe4',-783.6,1.05,-229)),vm);
  // gateway signs over El Camino, string lights the whole way down and a street clock
  const gs=signMat(13,1.7,'OLD TOWN TUSTIN','#23402f','#f6e3b0','900 92px Georgia','GOOD DOGS WELCOME · OTHERS TOLERATED');
  for(const z of[-346,-84]){mk(box(13,1.7,.25),gs,EX,7,z);mk(M(...[-1,1].flatMap(s=>[P(cyl(.16,.22,8,12),'#1d2622',EX+s*6.8,4,z),P(box(1.1,1.1,1.1),'#9a5642',EX+s*6.8,.55,z),P(sph(.3,14),'#ffe7a8',EX+s*6.8,8.2,z)])),vm)}
  const L=[];for(let z=-338,k=0;z<-92;z+=11,k++)for(let i=0;i<=20;i++){const t=i/20;L.push([EX-11.5+t*23,6.3-Math.sin(t*3.14)*1.1,z+TZ+(k%2?t*5:5-t*5)])}const lm=new T.InstancedMesh(sph(.085,7),new T.MeshBasicMaterial({color:new T.Color(2.6,1.9,.95)}),L.length),m4=new T.Matrix4();L.forEach((q,i)=>lm.setMatrixAt(i,m4.makeTranslation(...q)));lm.computeBoundingSphere();scene.add(lm);
  mk(M(P(cyl(.12,.2,4.2,12),'#1d3a2c',0,2.1,0),P(cyl(.75,.75,.3,28),'#1d3a2c',0,4.6,0,0,0,Math.PI/2),P(cyl(.64,.64,.34,28),'#fbf6e6',0,4.6,0,0,0,Math.PI/2),P(box(.38,.42,.06),'#111',0,4.78,0),P(box(.38,.06,.34),'#111',0,4.6,.14)),vm,-786,0,-283.5);
  for(const[x,z]of[[-786,-240],[-786,-236],[-786,-231],[-792,-227],[-798,-227],[-769,-262],[-769,-257],[-769,-252]]){spawn('table',x,z);spawn('chair',x-.2,z+1.1,Math.PI);spawn('chair',x+.2,z-1.1,0)}for(const[x,z]of[[-768.6,-259.5],[-768.6,-254.5],[-785.8,-138],[-768,-104]])spawn('umb',x,z);
  for(let z=-340;z<-90;z+=12.5){spawn('lamp',-787.6,z+3);spawn('lamp',-765.8,z-3)}for(let z=-330;z<-95;z+=22){spawn('bench',-788.4,z+8,Math.PI/2);spawn('planter',-765.4,z+14)}
  for(const[x,z,k,y]of[[-782.6,-320,'car2',0],[-770.8,-300,'car3',Math.PI],[-782.6,-250,'car4',0],[-770.8,-215,'car1',Math.PI],[-782.6,-182,'car1',0],[-770.8,-150,'car2',Math.PI],[-782.6,-112,'car3',0],[-820,-285,'car1',1.57],[-740,-295,'car4',1.57]])spawn(k,x,z,y);for(const[x,z]of[[-786.5,-271],[-767,-312],[-786,-120]])spawn('sale',x,z,rr(0,6))}

/* ---------- the Spectrum ---------- */
function spectrum(){
  const nm=['s5','s2','s3','s1','s4','s7','s10','s6','s8','s9'];
  [[-853,40,44,28],[-855,84,34,38],[-724,40,42,26],[-722,84,30,34],[-722,127,34,28],[-790,130.5,48,15],[-676,40,36,26],[-672,84,32,34],[-676,126,30,24],[-846,119,28,13]].forEach(([x,z,w,d],i)=>{const c=nm[i%10],un=(l,o)=>Array.from({length:clamp(Math.round(l/14),1,3)},(_,j)=>nm[(i+j*o)%10]);build({x,z,w,d,a:0,H:i%3==0?11:7.6,wc:pick(['#d9b98c','#c98f62','#e6d3b0','#b9674a','#d8c4a4']),roof:'flat',rc:'#b9b2a6',trim:'#8a4a34',fronts:{S:un(w,3),N:un(w,7),E:un(d,1),W:un(d,4)},name:c,v:rr(90000,160000)|0,label:`${FRONT[c][0]}: store closing event`})});
  for(let i=0;i<16;i++){const a=i/16*6.283+.2;spawn('bench',LM.wheel[0]+Math.cos(a)*25,LM.wheel[1]+Math.sin(a)*25,-a-Math.PI/2);if(i%2)spawn('planter',LM.wheel[0]+Math.cos(a+.2)*27,LM.wheel[1]+Math.sin(a+.2)*27)}for(const[x,z]of[[-815,98],[-770,108],[-825,68],[-760,63]]){spawn('table',x,z);spawn('umb',x+2.2,z);spawn('chair',x-1.2,z,1.57)}for(let i=0;i<10;i++)spawn(pick(['car1','car2','car4']),-868+i*22,17,1.57)}

/* ---------- Huntington and Newport ---------- */
function beaches(scene){
  const on=(u,s,o)=>{const q=atShore(u,s);build({x:q[0],z:q[1],a:ALONG,...o})};
  [['h1','h5'],['h2'],['h3'],['h4','h1'],['h2','h3']].forEach((f,i)=>on(66+i*31,-72,{w:26,d:14,H:i%2?7.6:4.8,wc:FRONT[f[0]][2],trim:FRONT[f[0]][3],fronts:{S:f},name:f[0],v:rr(50000,80000)|0,label:FRONT[f[0]][0]+': surf\'s down'}));
  const pier=(u,s0,s1,w,n,key)=>{const a=atShore(u,s0),b=atShore(u,s1),L=HP(b[0]-a[0],b[1]-a[1]),o={n,a,b,w,L,ux:(b[0]-a[0])/L,uz:(b[1]-a[1])/L,cx:(a[0]+b[0])/2,cz:(a[1]+b[1])/2,arch:3,pier:1,hp:4,max:4,road:0,bits:[],pyl:[]};o.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);bridges.push(o);const k=Math.round(L/7),h=u=>.2+3*Math.min(1,(u+L/2)/16);
    for(let i=0;i<k;i++){const u0=-L/2+L*i/k,u1=-L/2+L*(i+1)/k,um=(u0+u1)/2,y0=h(u0),y1=h(u1),g=new T.Group(),sl=HP(u1-u0,y1-y0)+.06;g.rotation.order='YXZ';g.position.set(o.cx+o.ux*um,(y0+y1)/2,o.cz+o.uz*um);g.rotation.y=o.yaw;
      const d=new T.Mesh(M(P(box(w,.24,sl),'#9a8468',0,-.12,0),...Array.from({length:6},(_,j)=>P(box(w,.03,.07),'#6d5b45',0,.012,-sl/2+sl*(j+.5)/6)),...[-1,1].flatMap(s=>[P(box(.09,.1,sl),'#f4f1ea',s*(w/2-.1),1.08,0),P(box(.06,.06,sl),'#f4f1ea',s*(w/2-.1),.62,0),...[0,1,2].map(j=>P(box(.1,1.1,.1),'#f4f1ea',s*(w/2-.1),.55,-sl/2+sl*(j+.5)/3))])),vm);d.rotation.x=-Math.atan2(y1-y0,u1-u0);d.castShadow=d.receiveShadow=true;g.add(d);
      if(u0>-L/2+8){const p=new T.Mesh(M(...[-1,1].map(s=>P(cyl(.28,.32,8.5,10),'#7d7468',s*(w/2-.8),-4.4,0)),P(box(w-1,.3,.35),'#6d6358',0,-.45,0)),vm);p.castShadow=true;g.add(p)}if(i%4==1)g.add(new T.Mesh(M(P(cyl(.05,.07,3,8),'#f4f1ea',w/2-.2,1.5,0),P(sph(.2,12),'#fff0cc',w/2-.2,3.1,0)),vm));scene.add(g);o.bits.push({g,u:um})}
    LM[key]=[b[0],b[1],o]};
  pier(140,-28,150,9,'Surf City Pier','hbpier');pier(NB(470),140,235,7,'Balbowwow Pier','pier');
  [20,85,205,225,290,340,404,462].forEach((u,i)=>{const q=atShore(u,u<232?-9:143),g=new T.Mesh(M(P(box(2.6,2,2.6),'#7fc4d8',0,3.2,0),P(box(3.4,.16,3.6),'#f4f1ea',0,2.15,.3),P(box(3.3,.16,3.3),'#f4f1ea',0,4.3,0),P(box(2.64,.8,2.2),'#1b2a33',0,3.5,.03),...[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]].map(p=>P(cyl(.09,.09,2.2,8),'#d8d2c4',p[0],1.05,p[1])),P(box(.9,.1,3),'#d8d2c4',0,1.1,3,.68)),vm);g.position.set(q[0],caT(q[0],q[1]),q[1]);g.rotation.y=SEAYAW;g.castShadow=true;scene.add(g);
    const l=new T.Mesh(new T.PlaneGeometry(1.4,.9),std({map:tex(128,80,c=>{c.fillStyle='#c4281f';c.fillRect(0,0,128,80);c.fillStyle='#fff';c.font='900 56px Arial';c.textAlign='center';c.fillText(i+1,64,60)},false)}));l.position.set(0,3.2,-1.32);l.rotation.y=Math.PI;g.add(l)});
  for(let i=0;i<46;i++){const pen=i%2,q=atShore(pen?rr(264,474):rr(-10,226),pen?rr(136,146):rr(-32,-8));spawn(i%4==0?'umb':i%4==1?'beach':'chair',q[0],q[1],rr(0,6))}
  const cols=['#e9f0f2','#f4e6c8','#c9dfe0','#f2d3c4','#dfe6cf','#f7f3ea','#b9cfe0'];
  for(let u=276;u<484;u+=12.4)for(const s of[84,99,116]){if(u>340&&u<398)continue;on(u,s,{w:8.6,d:11,H:R()<.55?6:3.2,wall:R()<.5?'siding':'stucco',wc:pick(cols),roof:R()<.4?'flat':'hip',rc:pick(['#8a8580','#6d7378','#a5806a']),trim:'#fff',name:'cottage',v:rr(90000,190000)|0,label:pick(['Beach cottage: $6.4M, as is','Ocean view, improved','Zillow estimate: wet'])})}
  on(356,92,{w:20,d:12,H:5,wc:'#f6d24a',fronts:{N:['n1','n2'],S:['n2','n1']},trim:'#c4281f',name:'n1',v:80000,label:'Fun Zone: fun over'});on(381,93,{wall:'siding',wc:'#f7f3ea',rc:'#7a4a3a',fronts:{N:['n3'],S:['n3']},parts:[[[-8.5,-6.5,8.5,6.5],5.4,'hip'],[[-2.6,-2.6,2.6,2.6],9.6,'cone']],name:'n3',v:120000,label:'Pavilion, un-pavilioned'});
  for(let i=0;i<20;i++){const l=8,q=atShore(282+i*10.4,14+(i%3)*4),s=new T.Shape();s.moveTo(-l*.16,-l*.5);s.lineTo(l*.16,-l*.5);s.lineTo(l*.17,l*.2);s.quadraticCurveTo(l*.12,l*.45,0,l*.55);s.quadraticCurveTo(-l*.12,l*.45,-l*.17,l*.2);const e=new T.ExtrudeGeometry(s,{depth:l*.12,bevelEnabled:false});e.rotateX(Math.PI/2);e.translate(0,l*.09,0);
    const g=new T.Mesh(M(P(e,'#f4f4f0'),P(box(1.9,.9,2.6),pick(['#24506e','#8a2a24','#f4f4f0','#2f6b45']),0,1.2,-.4),P(cyl(.05,.06,i%2?9:.1,6),'#d8d2c4',0,i%2?4.6:1.2,.6),P(box(.05,.05,3.4),'#d8d2c4',0,2,-1)),vm);g.position.set(q[0],SEA,q[1]);g.rotation.y=SEAYAW+Math.PI*(i%2)+rr(-.1,.1);g.castShadow=true;scene.add(g)}}

/* ---------- Dogsneyland ---------- */
function park(scene){
  const X0=-1330+PX,build=o=>build0({...o,z:o.z+PZ}),spawn=(k,x,z,y)=>spawn0(k,x,z+PZ,y),mk=(e,m,x,y,z,ry=0)=>{const q=new T.Mesh(e,m);q.position.set(x,y,z+PZ);q.rotation.y=ry;q.castShadow=q.receiveShadow=true;scene.add(q);return q},t=(x,z,r,H)=>[[x-r,z-r,x+r,z+r],H,'cone'];
  build({x:X0,z:-318,wall:'stucco',wc:'#f2c3d2',rc:'#5f8fd8',trim:'#f3e6c0',name:'castle',v:900000,label:'Sleeping Puppy Castle: wide awake',parts:[[[-13,-4,-3.4,5],8,'flat'],[[3.4,-4,13,5],8,'flat'],[[-3.4,-5,3.4,-1],11,'hip'],t(-13,4,2.4,12),t(13,4,2.4,12),t(-5.2,4,2,14),t(5.2,4,2,14),t(0,-6,3.2,21),t(-8,-5,2.2,16),t(8,-5,2.2,17)],win({l,pan,H}){for(let y=2.2;y<H-1.4;y+=3.2)for(let q=l/2-(l>6?2.4:0);q<l;q+=4.8)pan('trim',q-.45,q+.45,y,y+1.5,UW,WHITE)}});
  for(const[x,y,z]of[[-13,17.4,4],[13,17.4,4],[-5.2,18.7,4],[5.2,18.7,4],[0,28,-6],[-8,21,-5],[8,22,-5]])mk(M(P(cyl(.05,.05,2.6,6),'#e9c04a',0,0,0),P(box(.05,.8,1.5),pick(['#e0457b','#ffd23f','#4fc3e8']),0,.9,.75)),vm,X0+x,y,-318+z);
  [['d3','d2'],['d5'],['d4','d1'],['d1','d2'],['d3'],['d2','d4']].forEach((f,i)=>{const e=i%2?1:-1,q=FRONT[f[0]];build({x:X0+e*21,z:-212+Math.floor(i/2)*21,w:14,d:18,H:7.4,wall:q[1]=='brick'?'brick':'stucco',wc:q[2],trim:q[3],roof:'flat',fronts:{[e<0?'E':'W']:f},name:f[0],v:70000,label:q[0]+': park closed'})});
  {const m=tex(1024,190,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#c4568a');q.addColorStop(.5,'#5a3a8f');q.addColorStop(1,'#2f7fb0');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#ffe14a';g.font='900 128px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('Dogsneyland',w/2,h/2+8)},false);mk(box(18,3.4,.5),std({map:m,emissive:'#fff',emissiveMap:m,emissiveIntensity:.3}),X0,8.2,-79);for(const s of[-1,1])mk(M(P(box(1.8,10,1.8),'#efe0c4',0,5,0),P(cone(1.7,3,4),'#4f7ab8',0,11.4,0,0,.785),P(sph(.4,12),'#ffd23f',0,13.1,0)),vm,X0+s*10.5,0,-79)}
  const cups=new T.Group();cups.position.set(-1236+PX,.2,-300+PZ);cups.add(new T.Mesh(M(P(cyl(13,13,.3,48),'#e8c6da',0,0,0),P(cyl(1,1.4,2.6,20),'#c4568a',0,1.3,0)),vm));for(let i=0;i<8;i++){const a=i*.785,c=new T.Group(),cc=pick(['#ffd23f','#7fc4d8','#f28fb0','#9be07a','#c5b3e0']);c.position.set(Math.cos(a)*9,.3,Math.sin(a)*9);c.add(new T.Mesh(M(P(new T.CylinderGeometry(2.1,1.5,1.5,24,1,true),cc,0,.9,0),P(cyl(1.4,1.4,.2,20),'#fff',0,.25,0),P(tor(.5,.13,14),cc,2.4,.9,0),P(cyl(.6,.6,.15,16),'#fff',0,1.2,0)),std({vertexColors:true,roughness:.35,side:T.DoubleSide})));cups.add(c)}cups.traverse(o=>{o.castShadow=o.receiveShadow=true});scene.add(cups);LM.cups=cups;
  for(let i=0;i<14;i++)spawn('bench',X0+(i%2?9:-9),-225+i*8,i%2?-Math.PI/2:Math.PI/2);for(let i=0;i<10;i++){const a=i*.628;spawn('planter',X0+Math.cos(a)*25,-258+Math.sin(a)*25)}}

/* ---------- the 5, and the desert ---------- */
function freeway(scene){
  for(let i=0;i<34;i++){const l=i%4;spawn(pick(['car1','car2','car3','car4']),-1078+Math.floor(i/4)*9.6+l*2.2+rr(-1,1),[-6.2,-2.4,2.4,6.2][l],l<2?-Math.PI/2:Math.PI/2)}
  const sg=(x,z,w,h,lines,ry,bg='#1d6b3f')=>{const m=tex(w*70,h*70,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';lines.forEach((t,i)=>{g.font=`700 ${Math.min(74,H/(lines.length+.9))|0}px Arial`;g.fillText(t,W/2,H*(i+.75)/(lines.length+.5),W*.9)})},false),q=new T.Group(),e=new T.Mesh(box(w,h,.2),std({map:m,roughness:.5}));e.position.y=7;q.add(e,new T.Mesh(M(P(cyl(.16,.2,7,10),'#8d9296',-w/2+.5,3.4,-.25),P(cyl(.16,.2,7,10),'#8d9296',w/2-.5,3.4,-.25)),vm));q.position.set(x,0,z);q.rotation.y=ry;q.traverse(o=>{o.castShadow=true});scene.add(q)};
  sg(-470,-15,9,3.4,['Leaving Texas','(voluntarily)'],Math.PI/2,'#7a2a1f');sg(-585,-15,10,3.8,['Welcome to California','Gas: $11.99'],Math.PI/2,'#1f4a8f');sg(-560,15,10,3.8,['Welcome to Texas','Everything is bigger'],-Math.PI/2,'#7a2a1f');sg(-660,-15,9,3.4,['Spectrum: left','Old Town Tustin: right'],Math.PI/2);sg(-930,-15,9,3.4,['Dogsneyland: right','Beaches: left'],Math.PI/2);sg(-850,-15,8,3,['The 5','Expect delays: 9 years'],Math.PI/2);
  const K=[];for(let i=0;i<46;i++){const x=rr(-655,-448),z=rr(-330,440),k=rr(.8,1.7);if(Math.abs(z)<14)continue;const a=rr(0,6),c=Math.cos(a),s=Math.sin(a),g=M(P(new T.CapsuleGeometry(.32,2.4,4,10),'#5f7d45',0,1.4,0),P(new T.CapsuleGeometry(.2,.8,4,8),'#5f7d45',.62*c,1.7,.62*s),P(sph(.2,8),'#5f7d45',.36*c,1.35,.36*s,0,0,0,1.6,1,1.6),P(new T.CapsuleGeometry(.2,.6,4,8),'#5f7d45',-.6*c,2.1,-.6*s),P(sph(.2,8),'#5f7d45',-.36*c,1.85,-.36*s,0,0,0,1.6,1,1.6));g.scale(k,k,k);g.translate(x,0,z);K.push(g)}const e=new T.Mesh(mergeGeometries(K),vm);e.castShadow=true;scene.add(e)}
export function buildCalifornia(scene){
  reseed(7100);atlas();B=new Batch();extendWest(WX,EDGE,caT,caW);
  road([[-430,0],[-640,0],[-900,0],[-1100,0],[-1270,0]],22,2);road([[-776.7,-310],[-776.7,-248],[-776.7,-79],[-776.7,-10]],10);road([[-868,-248],[-690,-248]],8);road([[-1066,-79],[-864,-79],[-662,-79]],8);road([[-864,-310],[-864,-79]],7,0);road([[-1066,-79],[-1066,-10]],8);road([[-925,-79],[-925,-10]],8);road([[-776.7,10],[-776.7,44]],10);road([[-1330+PX,-30],[-1330+PX,-10]],12);
  const a=atShore(140,-54);road([[-968,10],a],9);road([[-898,10],[-895,80],atShore(249,-24),atShore(249,76)],9);road([atShore(249,76),atShore(370,75.5),atShore(484,75.5)],7);road([atShore(30,-52),a,atShore(236,-54)],9);
  reseed(7200);condos();oldTown(scene);spectrum();park(scene);beaches(scene);freeway(scene);paveRoads();B.build(scene);reseed(7300);plants(scene);ground(scene)}
