// Shop fronts for California, painted in code: brick or stucco, lit windows, doors, awnings and signs.
import {tex,addMat,rr,pick,R,LOW} from './gfx.js';
export const CW=680,CH=340,COLS=6,cells={},cellUV=id=>{const e=1.5,x=id%COLS*CW,y=Math.floor(id/COLS)*CH;return[(x+e)/4096,1-(y+CH-e)/4096,(x+CW-e)/4096,1-(y+e)/4096]};
const RD='#c4281f';
/* name: [sign, wall, wall color, trim, sign background, sign color, awning, font, extras] */
export const FRONT={
 storico:['Storibone','brick','#a8674f','#efe6d2','#2a1d17','#f3dca6','#7a1f1c','italic 700 54px Georgia','arch lamps sub:Spaghetteria · Centro'],
 roma:['Roma D\'Itailia','stucco','#d9b98a','#7a2a1f','#f6efe0','#a02a1e','#2f6b3c|#fff|#b32a22','700 50px Georgia','arch sub:Since the good old bones'],
 cream:['Cream Paw','stucco','#efe3cf','#6b4a33','#6b4a33','#fff4dc','#d98d93','italic 700 62px Georgia','bread sub:Bakery'],
 honda:['Hound-Ya','wood','#4b3022','#1e1410','#1b1411','#f6e7c8','#24324a','900 58px Georgia','noren sub:Japanese tapas'],
 marlin:['The Bark Marlin','brick','#8a4b3a','#1d2226','#14202b','#7fd0e8','#14202b','700 46px Georgia','sub:Grill & bar'],
 swing:['Swinging Dog Door','brick','#7c4031','#20160f','#20160f','#ffcf4a','','900 40px Georgia','saloon neon sub:Saloon'],
 grub:['American Grrrub','brick','#b36b4e','#1f2f45','#1f2f45','#fff','#b32a22|#fff','900 42px Arial Black','sub:Burgers, wings, naps'],
 hist:['Tustin Hysterical Society','brick','#a5614a','#e8dcc2','#e8dcc2','#4a2a1c','','700 32px Georgia','arch sub:Museum'],
 initial:['I. Sniff','stucco','#e9e3da','#3d3a38','#3d3a38','#f5efe6','#b8a48c','300 56px Georgia','mann'],
 spice:['Spice & Two Lips','brick','#c08a63','#3f6b52','#3f6b52','#ffe9b8','#d9763a','italic 700 44px Georgia','flowers sub:Gifts'],
 jewel:['Canine Jewelry','stucco','#d9d2c6','#2b2b33','#2b2b33','#e8c873','','700 44px Georgia',''],
 centro:['Centro','brick','#8f5443','#eadfc8','#2a1d17','#f3dca6','#7a1f1c','700 60px Georgia','arch lamps'],
 lavender:['Morning Labrador','wood','#efe9f4','#8f79b5','#8f79b5','#fff','#c5b3e0|#fff','italic 700 44px Georgia','flowers sub:Boutique & tea'],
 book:['Arfida Book Co.','brick','#9b5b45','#23402f','#23402f','#f2e3bd','#23402f','700 46px Georgia','books'],
 sparrow:['White Spaniel Coffee','brick','#f1ece2','#2b2b2b','#2b2b2b','#fff','#2b2b2b|#fff','700 38px Georgia','menu'],
 thrift:['Assistance Leash','stucco','#e2d6bd','#35627a','#35627a','#fff','#35627a','700 44px Arial','mann sub:Thrift shop'],
 cream2:['Old Town Screamery','stucco','#f6dfe3','#c4567a','#fff','#c4567a','#f28fb0|#fff','italic 700 40px Georgia','cone'],
 maison:['Maison Woof','stucco','#ece7dd','#27414f','#27414f','#f4e9cf','#27414f','italic 700 48px Georgia','lamps sub:Crêpes & coffee'],
 society:['Good Boy Society','brick','#5e3a30','#111','#111','#e9e2d2','','700 40px Georgia','mann'],
 improv:['ImprovKitty','stucco','#3c3f58','#ffcc3d','#ffcc3d','#25263a','','900 50px Arial Black','marq sub:Comedy tonight'],
 music:['Grrrace Music & Violin','brick','#ad7455','#3b2417','#3b2417','#f3deb0','#6b2a1d','700 32px Georgia','violin'],
 flower:['Sit & Stay Flowers','wood','#e8efe2','#4c7a4a','#4c7a4a','#fff','#7fae72|#fff','italic 700 42px Georgia','flowers'],
 record:['Rasta Cowdog Records','stucco','#caa24a','#1f1f1f','#1f1f1f','#ffd23f','#2f7a3c|#e8b93a|#b32a22','900 34px Arial Black','records'],
 tattoo:['Captured Tattwoof','brick','#4a4644','#b32a22','#151515','#fff','','900 38px Georgia','neon'],
 clean:['Lint & Drool Cleaners','stucco','#dfe6e8','#3a6f9c','#3a6f9c','#fff','#3a6f9c|#fff','700 36px Arial',''],
 church:['Little Tree Church','wood','#f4f1ea','#7a6a52','#f4f1ea','#5a4a35','','700 40px Georgia','arch'],
 gen1:['Antiques','brick','#a5644c','#2f4d3c','#2f4d3c','#f3e3bd','#2f4d3c','italic 700 56px Georgia','mann'],
 gen2:['Barber','stucco','#e6dcc6','#8a2a24','#8a2a24','#fff','#b32a22|#fff|#2b4b8a','900 58px Georgia','pole'],
 gen3:['Hardware','brick','#8c4f3c','#d8b14a','#26302c','#f0c85a','','900 54px Georgia',''],
 gen4:['For Lease (No Dogs)','stucco','#d8cbb0','#5a4a3a','#fff','#8a2a24','','700 36px Arial',''],
 gen5:['Law Paws','brick','#b0785b','#1f2d3d','#1f2d3d','#e9dcc0','#1f2d3d','700 52px Georgia',''],
 s1:['Dave & Barkster\'s','stucco','#2f3a55','#ff8a2b','#ff8a2b','#1c2338','','900 42px Arial Black','marq big'],
 s2:['Target Practice','stucco','#efe9df',RD,RD,'#fff','','900 44px Arial','big'],
 s3:['Nordstrum','stucco','#d9cbb2','#3a322b','#3a322b','#f7f1e4','','300 58px Georgia','big arch'],
 s4:['Cheesecake Barktory','stucco','#c79a63','#5a2f1c','#5a2f1c','#ffe7b0','#8a3b22','italic 700 36px Georgia','arch lamps'],
 s5:['Regal Beagle Cinemas','stucco','#b04a3a','#ffd23f','#2b1a3c','#ffd23f','','900 38px Arial Black','marq big'],
 s6:['Yard Hound','brick','#8d4b38','#111','#111','#ffd23f','#111','900 48px Georgia',''],
 s7:['H&Mmm','stucco','#f4f4f2',RD,'#fff',RD,'','900 68px Arial','mann big'],
 s8:['Shake Shed','stucco','#3d4642','#7fd06a','#3d4642','#d8f5c8','','700 50px Arial','menu'],
 s9:['Squish Mellow Out','stucco','#cfe6f5','#e078a8','#e078a8','#fff','#fff|#e078a8','900 38px Arial Black',''],
 s10:['Yappleton Store','stucco','#eceff0','#c9ced2','#eceff0','#444','','300 44px Arial','glass big'],
 h1:['Surf City Pup Shop','wood','#7cc4c9','#fff','#fff','#e8642a','#fff|#2f8fb0','900 40px Arial Black','boards'],
 h2:['Wahoof\'s Fish Taco','stucco','#f0c94a',RD,RD,'#fff','#2f8fb0|#fff','900 36px Arial Black','menu'],
 h3:['Duke\'s Bone Room','wood','#8a5a34','#f3dca6','#4a2c18','#f3dca6','','italic 700 44px Georgia','lamps'],
 h4:['BeachBum Tans','stucco','#f7b27a','#fff','#fff','#e8642a','','900 42px Arial','neon'],
 h5:['Sandy Paws Motel','stucco','#f4e4d0','#2f8fb0','#2f8fb0','#fff','','700 44px Georgia','neon'],
 n1:['Balbowwow Fun Zone','stucco','#f6d24a',RD,RD,'#fff','#c4281f|#fff','900 36px Arial Black','marq'],
 n2:['Frozen Banana Paw','wood','#fdf3c8','#e0a21e','#7a4a1c','#ffe14a','#ffe14a|#fff','900 36px Arial Black','cone'],
 n3:['Duffy Boat Rentals','wood','#dfe9ee','#24506e','#24506e','#fff','#24506e|#fff','700 38px Georgia',''],
 d1:['Churros','wood','#d98f4e','#7a3b1c','#7a3b1c','#ffe7b0','#c4281f|#fff','900 60px Georgia','menu'],
 d2:['Ears & Tails Hats','stucco','#b9a2d8','#5a3a8f','#5a3a8f','#ffe14a','#ffe14a|#5a3a8f','900 40px Georgia','mann'],
 d3:['Candy Pawlace','stucco','#f8c8d8','#c4568a','#fff','#c4568a','#fff|#f28fb0','italic 700 46px Georgia','cone'],
 d4:['Lost Puppies','stucco','#cfe0c0','#3f7a4a','#3f7a4a','#fff','#3f7a4a|#fff','700 48px Georgia',''],
 d5:['Fire Dept.','brick','#a5433a','#f0e4c8','#f0e4c8','#8a1f18','','900 50px Georgia','arch']};
function paint(g,q){
  const[sign,wall,wc,tr,sb,sc,aw,font,ex='']=q,W=CW,H=CH,F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},disc=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},has=s=>ex.split(' sub:')[0].split(' ').includes(s);
  F(wc,0,0,W,H);
  if(wall=='brick'){for(let y=0,r=0;y<H;y+=9,r++){for(let x=-(r%2)*13;x<W;x+=26){const v=rr(-.13,.1);F(v<0?`rgba(30,8,4,${-v})`:`rgba(255,225,200,${v})`,x,y,25,8)}F('rgba(235,220,200,.33)',0,y+8,W,1.4)}for(let i=0;i<50;i++)F(`rgba(20,10,6,${rr(.02,.08)})`,rr(0,W),rr(0,H),rr(20,110),rr(10,60))}
  else if(wall=='wood')for(let y=0;y<H;y+=12){F('rgba(40,25,15,.2)',0,y+10,W,2);F('rgba(255,255,255,.08)',0,y,W,3)}
  else for(let i=0;i<900;i++)F(`rgba(${R()<.5?'60,40,20':'255,250,240'},${rr(.02,.08)})`,rr(0,W),rr(0,H),rr(2,14),rr(2,8));
  // cornice and sign board
  F(tr,0,0,W,13);F('rgba(0,0,0,.3)',0,13,W,4);const big=has('big'),sy=big?46:30,sh=big?78:58;F('rgba(0,0,0,.28)',W*.07+4,sy+5,W*.86,sh);F(sb,W*.07,sy,W*.86,sh);g.strokeStyle=sc;g.lineWidth=2.5;g.strokeRect(W*.07+6,sy+6,W*.86-12,sh-12);
  g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=sc;if(has('neon')){g.shadowColor=sc;g.shadowBlur=16}const sub=(ex.match(/sub:(.*)$/)||[])[1];g.fillText(sign,W/2,sy+sh/2+2,W*.8);g.shadowBlur=0;
  if(has('marq'))for(let x=W*.07;x<=W*.93;x+=17)for(const y of[sy-2,sy+sh+2])disc('#fff3b8',x,y,4.2);
  // windows with a lit room behind them
  const wy=aw?128:112,wb=H-44,dW=92,dx=W/2-dW/2;
  const win=(x,w)=>{g.save();g.beginPath();if(has('arch')){g.moveTo(x,wb);g.lineTo(x,wy+34);g.quadraticCurveTo(x,wy-4,x+w/2,wy-4);g.quadraticCurveTo(x+w,wy-4,x+w,wy+34);g.lineTo(x+w,wb)}else g.rect(x,wy,w,wb-wy);g.closePath();g.lineWidth=13;g.strokeStyle=tr;g.stroke();g.clip();
    const b=g.createLinearGradient(0,wy,0,wb);b.addColorStop(0,'#2c2219');b.addColorStop(.55,'#6d4c2a');b.addColorStop(1,'#33261b');g.fillStyle=b;g.fillRect(x-4,wy-8,w+8,wb-wy+12);
    for(let i=0;i<4;i++){const lx=x+w*(i+.5)/4,q=g.createRadialGradient(lx,wy+30,1,lx,wy+30,38);q.addColorStop(0,'rgba(255,226,150,.95)');q.addColorStop(.12,'rgba(255,200,110,.5)');q.addColorStop(1,'rgba(255,180,80,0)');g.fillStyle=q;g.fillRect(x,wy-8,w,90)}
    for(let i=0;i<9;i++){const px=x+rr(4,w-18),ph=rr(26,70);if(has('mann')&&i<4){const mx=x+w*(i+.6)/4.3;g.fillStyle=pick(['#e6d6c4','#b8455a','#3d5f86','#6f8a4a']);g.beginPath();g.ellipse(mx,wb-44,12,26,0,0,7);g.fill();disc('#e9d8c6',mx,wb-80,8)}
      else if(has('books'))F(pick(['#8a2a24','#2f5a41','#c9a24a','#2b4b7a','#5a3a5f','#d9c9a4']),px,wb-(1+(i%3))*30,rr(5,11),28);
      else if(has('records')&&i<5){disc('#0c0c0c',x+w*(i+.5)/5,wy+70,17);disc(pick(['#ffd23f',RD,'#3a8a4a']),x+w*(i+.5)/5,wy+70,6)}
      else F(pick(['rgba(20,14,10,.75)','rgba(60,38,20,.8)','rgba(120,78,40,.6)','rgba(30,24,30,.7)']),px,wb-ph,rr(12,34),ph)}
    if(has('books'))for(let r=0;r<4;r++)for(let i=0;i<w/8;i++)F(pick(['#8a2a24','#2f5a41','#c9a24a','#2b4b7a','#5a3a5f','#d9c9a4','#3a2418']),x+i*8,wb-32-r*32,7,rr(20,28));
    if(has('bread'))for(let i=0;i<16;i++){g.fillStyle=pick(['#d9993f','#c67d2e','#ecc07a']);g.beginPath();g.ellipse(x+rr(8,w-8),wb-rr(12,54),rr(10,17),rr(6,9),rr(-.3,.3),0,7);g.fill()}
    if(has('flowers'))for(let i=0;i<70;i++)disc(pick(['#e0457b','#ffd23f','#fff','#b56be0','#e8642a','#4c7a4a','#3f6b35']),x+rr(0,w),wb-rr(0,46),rr(4,9));
    const r=g.createLinearGradient(x,wy,x+w,wb);r.addColorStop(0,'rgba(190,220,240,.4)');r.addColorStop(.35,'rgba(190,220,240,.06)');r.addColorStop(.5,'rgba(230,240,250,.24)');r.addColorStop(.62,'rgba(190,220,240,.04)');r.addColorStop(1,'rgba(190,220,240,.14)');g.fillStyle=r;g.fillRect(x-4,wy-8,w+8,wb-wy+12);g.restore();
    if(!big&&!has('arch')){F(tr,x+w/2-3,wy,6,wb-wy);F(tr,x,wy+34,w,5)}};
  win(34,W/2-dW/2-72);win(W/2+dW/2+38,W/2-dW/2-72);
  // door
  F(tr,dx-9,wy-6,dW+18,H-wy+6);const dg=g.createLinearGradient(0,wy,0,H);dg.addColorStop(0,'#46341f');dg.addColorStop(1,'#1d1712');g.fillStyle=dg;g.fillRect(dx,wy+4,dW,H-wy-4);F('rgba(200,225,240,.22)',dx+12,wy+16,dW-24,H-wy-74);F(tr,dx+dW/2-3,wy+4,6,H-wy);F('#d8b45a',dx+dW/2+8,H-92,5,26);
  if(has('saloon')){F('#6b3f22',dx+3,H-140,dW/2-6,96);F('#6b3f22',dx+dW/2+3,H-140,dW/2-6,96);for(let y=H-132;y<H-52;y+=9)F('rgba(20,10,5,.5)',dx+6,y,dW-12,3)}
  if(has('noren'))for(let i=0;i<4;i++){F('#22345a',dx+i*dW/4+1,wy+4,dW/4-2,58);g.fillStyle='#fff';g.font='700 20px serif';g.fillText('犬',dx+(i+.5)*dW/4,wy+34)}
  // base course
  const bc=wall=='brick'?'rgba(40,18,10,.35)':'rgba(70,50,30,.3)';F(bc,0,H-34,W/2-dW/2-9,34);F(bc,W/2+dW/2+9,H-34,W,34);F('rgba(0,0,0,.35)',0,H-6,W,6);
  if(has('menu')){F('#1d2320',W/2+dW/2+12,190,26,70);for(let i=0;i<7;i++)F('rgba(255,255,255,.7)',W/2+dW/2+15,196+i*9,rr(8,19),2)}
  if(has('pole'))for(let i=0;i<9;i++)F([RD,'#fff','#2b4b8a'][i%3],12,120+i*10,13,10);
  if(has('lamps'))for(const x of[16,W-16]){const q=g.createRadialGradient(x,118,1,x,118,30);q.addColorStop(0,'#fff6d0');q.addColorStop(.2,'rgba(255,210,120,.7)');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(x-30,88,60,60);F('#222',x-5,96,10,14)}
  if(has('violin')){disc('#8a4a1c',17,190,12);disc('#8a4a1c',17,218,14);F('#2a1408',15,140,4,44)}
  if(has('cone')){g.fillStyle='#d9a257';g.beginPath();g.moveTo(4,170);g.lineTo(28,170);g.lineTo(16,214);g.fill();disc('#f28fb0',16,162,14)}
  if(has('boards'))for(let i=0;i<3;i++){g.fillStyle=['#ffd23f','#e8642a','#2f8fb0'][i];g.beginPath();g.ellipse(W-26+i*9,225,6,72,0,0,7);g.fill()}
  if(sub){g.font='700 19px Georgia';g.fillStyle=tr;g.fillText(sub,W/2,sy+sh+(big?18:14))}}
export function atlas(){const k=LOW?.5:1,map=tex(4096*k,4096*k,g=>{g.scale(k,k);Object.keys(FRONT).forEach((n,i)=>{cells[n]=i;g.save();g.translate(i%COLS*CW,Math.floor(i/COLS)*CH);g.beginPath();g.rect(0,0,CW,CH);g.clip();paint(g,FRONT[n]);g.restore()})},false);map.anisotropy=8;
  addMat('front',{map,roughness:.62,envMapIntensity:1.1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const st=tex(256,256,(g,w,h)=>{g.fillStyle='#e2e2e2';g.fillRect(0,0,w,h);for(let i=0;i<4200;i++){const v=R()<.5?170:255;g.fillStyle=`rgba(${v},${v},${v},${rr(.1,.4)})`;g.beginPath();g.arc(R()*w,R()*h,rr(.6,2.6),0,7);g.fill()}});addMat('stucco',{map:st,bumpMap:st,bumpScale:1.6,roughness:.9})}
