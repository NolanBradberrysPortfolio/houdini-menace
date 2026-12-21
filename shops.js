// The end of the street: the H-E-Bark grocery store and the El Perro Feliz taqueria, both with walk-in interiors.
import {T,C,R,rr,pick,houses,tex,lerp,TX} from './gfx.js';
import {spawn} from './props.js';
export const ZONES=[[-29,128,55,177],[224,76,268,112],[-262,182,312,530]],shops=[];
const lam=(c,o={})=>new T.MeshStandardMaterial({color:c,...o});
const sign=(w,h,draw)=>{const map=tex(w,h,draw,false);return new T.MeshStandardMaterial({map,emissive:'#fff',emissiveMap:map,emissiveIntensity:.55})};
const tiles=(a,b,n)=>{const t=tex(128,128,g=>{g.fillStyle=a;g.fillRect(0,0,128,128);g.fillStyle=b;g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);g.strokeStyle='rgba(120,100,80,.25)';for(const v of[0,64])g.strokeRect(v,-1,64,130)});t.repeat.set(...n);return t};
function wall(shop,x0,z0,x1,z1,H,open){const cx=(x0+x1)/2,cz=(z0+z1)/2,a=(x1-x0)/2,b=(z1-z0)/2,r=[-a,-b,a,b];houses.push({x:cx,z:cz,a:0,ca:1,sa:0,s:1,hp:1,r:[r],parts:[{r,H,top:H,flat:1,open,walls:[],roof:[]}],rad:Math.hypot(a,b)+.5,shop,d:9})}
const mesh=(scene,shop,g,m,x,y,z,big)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;scene.add(e);if(shop)shop.bits.push({e,big});return e};
export function buildShops(scene){
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
  // parking lot
  const lot=mesh(scene,null,box(81,.05,17),new T.MeshStandardMaterial({color:'#8c8a86',map:TX.road,normalMap:TX.roadN,roughness:.9}),12.5,.03,140.5);lot.castShadow=false;const ent=mesh(scene,null,box(13,.05,10),lam('#c9c4b8'),0,.035,128);ent.castShadow=false;
  for(let x=-24;x<50;x+=3.1)if(Math.abs(x+2)>5){const l=mesh(scene,null,box(.13,.02,5),lam('#f7f3e6'),x,.065,136);l.castShadow=false}
  const make=(o)=>{const{x0,z0,x1,z1,H,d0,d1,col,trim,floor}=o,S={...o,bits:[],hp:1};shops.push(S);const w=x1-x0,d=z1-z0,m=o.mat||lam(col),t=.35,W2=(a,b,c,e)=>{wall(S,a,b,c,e,H);mesh(scene,S,box(c-a,H,e-b),m,(a+c)/2,H/2,(b+e)/2)};
    const f=mesh(scene,null,new T.PlaneGeometry(w,d),(()=>{const c=TX.tile.clone(),n=TX.tileN.clone();c.repeat.set(...floor);n.repeat.set(...floor);return new T.MeshStandardMaterial({color:o.floorC||'#ffffff',map:c,normalMap:n,roughness:.28})})(),(x0+x1)/2,.07,(z0+z1)/2);f.rotation.x=-Math.PI/2;f.castShadow=false;
    for(let i=0,n=Math.round(w/8);i<n;i++)W2(x0+w/n*i,z1-t,x0+w/n*(i+1),z1);for(let i=0,n=Math.round(d/8);i<n;i++){W2(x0,z0+d/n*i,x0+t,z0+d/n*(i+1));W2(x1-t,z0+d/n*i,x1,z0+d/n*(i+1))}
    // glass front with an open doorway
    const glass=new T.MeshStandardMaterial({color:'#9fc4cc',transparent:true,opacity:.26,roughness:.03,envMapIntensity:1.6}),front=(a,b)=>{wall(S,a,z0,b,z0+t,H);mesh(scene,S,box(b-a,.7,t),m,(a+b)/2,.35,z0+t/2);const g=mesh(scene,S,box(b-a,2.3,.08),glass,(a+b)/2,1.85,z0+t/2);g.castShadow=false;for(let x=a;x<=b+.01;x+=(b-a)/Math.max(1,Math.round((b-a)/2.4)))mesh(scene,S,box(.12,2.3,.2),lam(trim),x,1.85,z0+t/2)};front(x0,d0);front(d1,x1);
    mesh(scene,S,box(w,H-3,t),m,(x0+x1)/2,3+(H-3)/2,z0+t/2);mesh(scene,S,box(w+.8,.4,d+.8),lam(o.roof),(x0+x1)/2,H+.1,(z0+z1)/2,1);wall(S,x0-.3,z0-.3,x1+.3,z1+.3,H+.3,1);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const p=mesh(scene,S,box(w*.13,.06,.5),new T.MeshBasicMaterial({color:'#fff6da'}),lerp(x0,x1,(i+.5)/4),H-.16,lerp(z0,z1,(j+.5)/3));p.castShadow=false}
    return S};
  const solid=(S,x0,z0,x1,z1,H,c,top)=>{wall(S,x0,z0,x1,z1,H);mesh(scene,S,box(x1-x0,H,z1-z0),lam(c),(x0+x1)/2,H/2,(z0+z1)/2);if(top)mesh(scene,S,box(x1-x0+.15,.08,z1-z0+.15),lam(top),(x0+x1)/2,H+.02,(z0+z1)/2)};
  const bits=(k,x,z,y,yaw=0)=>spawn(k,x,z,yaw,y);

  /* ---------- H-E-Bark ---------- */
  const A=make({n:'heb',x0:-26,z0:149,x1:22,z1:175,H:6,d0:-5,d1:1,col:'#d9c3a0',trim:'#8d2f2b',roof:'#8f8a80',floor:[13,7]});
  const board=mesh(scene,A,box(17,3.4,.3),sign(1024,205,(g,w,h)=>{g.fillStyle='#d8261c';g.beginPath();g.roundRect(0,0,w,h,30);g.fill();g.strokeStyle='#fff';g.lineWidth=9;g.stroke();g.fillStyle='#fff';g.font='900 148px Arial Black,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('H·E·BARK',w/2,h/2+8)}),-2,6.3,148.8,1);board.castShadow=true;
  const hang=(S,x,z,text,c)=>{const e=mesh(scene,S,new T.PlaneGeometry(3.6,1),new T.MeshBasicMaterial({map:tex(360,100,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='900 44px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2)},false),side:T.DoubleSide}),x,4.2,z);e.rotation.y=Math.PI;e.castShadow=false};
  // aisles run front to back, close enough to knock each other over
  const stock=[['cereal','soup'],['soup','cereal'],['chips','milk'],['treat','treat'],['chips','bread'],['bread','cereal']],names=['Cereal','Soup','Chips','Dog treats','Snacks','Bakery'];
  for(let i=0;i<6;i++){const x=-20+i*3.1;hang(A,x+.1,156,names[i],i==3?'#2f7f86':'#d8261c');for(let j=0;j<3;j++){const z=158+j*3.25;spawn('shelf',x,z,0);for(const s of[-1,1])for(let l=0;l<3;l++)for(let k=0;k<4;k++)if(R()<.92){const q=stock[i][(l+(s>0))%2],b=bits(q,x+s*.3,z-1.2+k*.78,.38+l*.62+HH[q],s>0?Math.PI/2:-Math.PI/2);b.shelved=1}}}
  // produce pyramids, meat counter, tortilla table, checkouts
  [['orange',3.5,154],['melon',8,154],['apple',12.5,154],['orange',17.5,154]].forEach(([k,x,z])=>{solid(A,x-1.1,z-1.1,x+1.1,z+1.1,.75,'#7a5230','#5f8d3a');const r=RR[k],n=k=='melon'?4:6;for(let l=0;l<n-1;l++)for(let i=0;i<n-l;i++)for(let j=0;j<n-l;j++){const b=bits(k,x+(i-(n-l-1)/2)*r*2.05,z+(j-(n-l-1)/2)*r*2.05,.82+r+l*r*1.45);b.pile=1}});hang(A,10,151.6,'Produce','#5f8d3a');
  solid(A,2,171.4,20,172.8,1.1,'#f1f1ee','#b9c4c9');for(let i=0;i<16;i++)bits(i%3?'steak':'sausage',2.9+i*1.08,172.1,1.28,rr(-.4,.4));hang(A,11,170,'Meat (unsupervised)','#d8261c');
  solid(A,4,162,9,164,.9,'#a86a3c','#fff2d6');for(let i=0;i<18;i++)bits('tort',4.5+(i%6)*.8,162.45+(i/6|0)*.55,1.02,rr(0,3));hang(A,6.5,161,'Warm tortillas','#e08a1e');
  solid(A,13,161.5,18,163.5,.9,'#a86a3c','#fff2d6');for(let i=0;i<4;i++)bits('cake',13.7+i*1.2,162.5,1.12);hang(A,15.5,160.5,'Cakes','#c23b7a');
  for(let i=0;i<3;i++){const x=-22+i*4.6;solid(A,x,150.8,x+.9,153.6,.95,'#8d2f2b','#2b2a2a');bits('cereal',x+.4,151.6,1.2);bits('milk',x+.4,152.4,1.22)}
  for(let i=0;i<8;i++)spawn('scart',2.6+i*.95,147,0);for(const[x,z]of[[-2,153],[1,158],[11,158],[19.5,167],[-23,158]])spawn('scart',x,z,rr(0,6));for(const x of[-3.2,-2,-.8])spawn('sale',x-2.2,151.4,0);
  A.staff=[[-19.5,152],[-14.9,152],[11,173.6],[6.5,160],[0,166]];

  /* ---------- El Perro Feliz ---------- */
  const B=make({n:'taco',x0:32,z0:152,x1:51,z1:170,H:4.8,d0:39,d1:43,col:'#e0803a',trim:'#1f8a8c',roof:'#b5492c',floor:[5,5],floorC:'#ffb487'});
  mesh(scene,B,box(12,2.2,.3),sign(1024,188,(g,w,h)=>{g.fillStyle='#1f8a8c';g.fillRect(0,0,w,h);g.fillStyle='#ffd23f';for(let i=0;i<32;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+32,0);g.lineTo(i*32+16,20);g.fill()}g.fillStyle='#fff6e2';g.font='900 92px Georgia,serif';g.textAlign='center';g.fillText('El Perro Feliz',w/2,102);g.fillStyle='#ffd23f';g.font='700 46px Georgia,serif';g.fillText('tacos  ·  tortillas  ·  no dogs (please)',w/2,160)}),41,5.3,151.8,1);
  // papel picado bunting
  const cols=['#e0457b','#ffc53d','#38a86b','#3a86c4','#e8642a'];for(const z of[154.5,159,163.5])for(let i=0;i<14;i++){const e=mesh(scene,B,new T.PlaneGeometry(1.05,.7),lam(cols[i%5],{side:T.DoubleSide}),33.4+i*1.28,4-Math.sin((i+.5)/14*Math.PI)*.35,z);e.castShadow=false}
  solid(B,33,164.6,50,165.8,1.05,'#1f8a8c','#ffe9b8');for(let i=0;i<22;i++)bits('tort',33.7+(i%11)*1.5,164.95+(i/11|0)*.5,1.18,rr(0,3));for(let i=0;i<7;i++)bits('taco',34.6+i*2.3,165.2,1.2,rr(0,3));
  for(const[x,z]of[[35,155.5],[35,160],[47.5,155.5],[47.5,160],[41,160.5]]){spawn('table',x,z);for(const s of[-1,1])spawn('chair',x+s*1.15,z,s>0?-Math.PI/2:Math.PI/2);bits('salsa',x+.2,z,1.02);bits('taco',x-.25,z+.2,1)}
  for(const[x,z]of[[34,148.5],[47.5,148.5]]){spawn('umb',x,z);spawn('chair',x-1.3,z,Math.PI/2);spawn('chair',x+1.3,z,-Math.PI/2)}
  const p=spawn('pinata',41,157,0,2.35);p.hung=1;B.staff=[[41,167.6],[37,168]];
  /* ---------- GrimalDOG's, on Waterway Square ---------- */
  const Gm=make({n:'pizza',x0:45,z0:350,x1:66,z1:372,H:5.4,d0:53,d1:57.5,col:'#fff',mat:new T.MeshStandardMaterial({map:TX.brick2,normalMap:TX.brick2N,roughness:.9}),trim:'#1d1f20',roof:'#6b655c',floor:[6,6]});Gm.value=160000;Gm.label='Pizzeria, extra crispy';
  mesh(scene,Gm,box(15,2,.3),sign(1024,136,(g,w,h)=>{g.fillStyle='#17191a';g.fillRect(0,0,w,h);g.strokeStyle='#c9a24a';g.lineWidth=6;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#f4ead2';g.font='italic 700 82px Georgia,serif';g.textAlign='center';g.fillText("GrimalDOG's",w/2,82);g.fillStyle='#c9a24a';g.font='700 26px Georgia,serif';g.fillText('COAL BRICK-OVEN PIZZERIA',w/2,118)}),55.5,4.55,349.8,1);
  for(let i=0;i<7;i++){const a=mesh(scene,Gm,box(2.7,.07,1.7),lam(i%2?'#f4ead2':'#a8281c'),46.6+i*2.97,3.15,349.2);a.rotation.x=-.42}
  {const oven=new T.MeshStandardMaterial({map:TX.brick2,normalMap:TX.brick2N,roughness:.9});solid(Gm,58.5,367,65,371.4,1.2,'#5d3a2c','#8d8a84');mesh(scene,Gm,new T.SphereGeometry(2.1,24,14,0,6.3,0,1.57),oven,61.8,1.25,369.4);const f=mesh(scene,Gm,box(1.5,.8,.2),new T.MeshBasicMaterial({color:new T.Color(3.2,1.1,.25)}),61.8,1.65,367.45);f.castShadow=false;mesh(scene,Gm,new T.CylinderGeometry(.45,.5,2.6,16),oven,61.8,4.2,369.4)}
  solid(Gm,46,366.2,57.5,367.4,1.05,'#5d3a2c','#e9e1d2');for(let i=0;i<12;i++)bits(i%4==3?'pbox':'pizza',46.7+i*.9,366.8,1.14,rr(0,3));for(let i=0;i<5;i++)bits('pbox',56.6,366.8,1.17+i*.09,.1*i);hang(Gm,51.5,365.6,'Order here','#a8281c');
  for(const[x,z]of[[49,354.5],[49,359],[62,354.5],[62,359],[55.5,361.5]]){spawn('table',x,z);for(const s of[-1,1])spawn('chair',x+s*1.15,z,s>0?-Math.PI/2:Math.PI/2);bits('pizza',x,z,.98)}
  Gm.staff=[[51,369],[55.5,369.6]];

  /* ---------- Town Hall ---------- */
  const H=make({n:'hall',x0:234,z0:90,x1:258,z1:106,H:6.2,d0:244,d1:248,col:'#efeae0',trim:'#d9d2c2',roof:'#cfc8b8',floor:[7,5]});H.value=750000;H.label='Town Hall repealed';
  const cyl=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n),marble=new T.MeshStandardMaterial({color:'#f3efe6',roughness:.45}),slate=new T.MeshStandardMaterial({color:'#4f6d63',roughness:.5,metalness:.3}),gold=new T.MeshStandardMaterial({color:'#d8a832',roughness:.25,metalness:.9});
  for(let i=0;i<8;i++){const x=235.6+i*2.97;mesh(scene,H,cyl(.36,.42,5.4),marble,x,2.75,87.6);mesh(scene,H,box(1,.3,1),marble,x,5.55,87.6)}
  mesh(scene,H,box(24.6,.7,3.6),marble,246,6.05,88.4,1);{const s=new T.Shape([new T.Vector2(-12.4,0),new T.Vector2(12.4,0),new T.Vector2(0,3.4)]),g=new T.ExtrudeGeometry(s,{depth:3.2,bevelEnabled:false});g.translate(0,0,-1.6);mesh(scene,H,g,marble,246,6.4,88.4,1)}
  for(let i=0;i<3;i++){const e=mesh(scene,null,box(11-i*.9,.1,1.1),marble,246,.05+i*.07,85.2+i*.9);e.castShadow=false}
  mesh(scene,H,cyl(3.4,3.6,2.6,28),marble,246,7.8,98,1);mesh(scene,H,new T.SphereGeometry(3.5,28,14,0,6.3,0,1.6),slate,246,9,98,1);mesh(scene,H,cyl(.5,.6,1.3,14),marble,246,12.9,98,1);mesh(scene,H,new T.SphereGeometry(.42,16,12),gold,246,13.8,98);
  const clk=mesh(scene,H,new T.CircleGeometry(1.05,30),new T.MeshStandardMaterial({map:tex(256,256,g=>{g.fillStyle='#f8f4ea';g.fillRect(0,0,256,256);g.strokeStyle='#222';g.lineWidth=9;g.beginPath();g.arc(128,128,118,0,7);g.stroke();for(let i=0;i<12;i++){g.save();g.translate(128,128);g.rotate(i*.5236);g.fillStyle='#222';g.fillRect(-4,-108,8,22);g.restore()}g.lineWidth=10;g.beginPath();g.moveTo(128,128);g.lineTo(128,48);g.moveTo(128,128);g.lineTo(186,160);g.stroke()},false)}),246,7.75,86.75);clk.rotation.y=Math.PI;
  mesh(scene,H,box(11,1.1,.2),sign(1024,102,(g,w,h)=>{g.fillStyle='#efeae0';g.fillRect(0,0,w,h);g.fillStyle='#4a4437';g.font='700 74px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TOWN  HALL',w/2,h/2+4)}),246,6.05,86.5,1);
  const pl=mesh(scene,null,box(38,.04,9),new T.MeshStandardMaterial({color:'#c9c4b8',map:TX.road,normalMap:TX.roadN}),246,.03,83);pl.castShadow=false;
  solid(H,242,101,250,102.4,1.1,'#6b4a2f','#8a6242');for(let i=0;i<10;i++)spawn('chair',238.5+(i%5)*3.6,94.5+(i/5|0)*2.4,Math.PI);for(let i=0;i<6;i++)spawn('box',236+i*.6,103.5,rr(0,3));
  for(const[x,z]of[[232,86],[260,86],[232,109],[260,109]])spawn('cone',x,z);H.staff=[[246,103.8],[240,99],[252,99]];
  for(const[x,z]of[[-19,136],[-9.7,136],[8.9,136.2],[18.2,136],[27.5,136]])spawn(pick(['car1','car2','car3','car4']),x+1.5,z,R()<.5?0:Math.PI);
}
const HH={cereal:.2,soup:.1,chips:.17,milk:.17,treat:.17,bread:.12},RR={orange:.12,apple:.11,melon:.21};
