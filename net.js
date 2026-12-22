// Online rooms. Up to 8 browsers talk to each other directly; a public matchmaking server only introduces them.
// If two players cannot reach each other, someone who can reach both passes their messages along.
export const N={on:0,mute:0,ghost:0,nox:0,t:0,slot:0,code:'',ready:0,name:'',look:'houdini',R:new Map(),links:{},onMsg(){},onLeave(){},onStatus(){}};
const PRE='houdini-menace-1-',MAX=8,ABC='ABCDEFGHJKMNPQRSTUVWXYZ';
let peer=null,conns={},fast={},out=[],seen={},timer=0,lastSend=0,tries=0,gen=0;
/* tell everybody about something that happened here. Nothing is sent while replaying what someone else did. */
export function emit(...a){if(N.on&&!N.mute)out.push(a)}
/* replay someone else's action: no fines, banners or echoes. ghost: it must not break buildings either, their owner reports that */
export function quiet(f,g){const a=N.mute,b=N.ghost;N.mute=1;if(g)N.ghost=1;try{return f()}finally{N.mute=a;N.ghost=b}}
export const newCode=()=>Array.from(crypto.getRandomValues(new Uint32Array(5)),v=>ABC[v%ABC.length]).join(''),cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,5);
export const _links=()=>conns;
export const linked=()=>Object.keys(conns).map(Number);
export const isHost=()=>{if(!N.on)return true;for(const r of N.R.values())if(r.slot<N.slot&&r.ready)return false;return true};
const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>window.Peer?ok():no(new Error('no Peer'));s.onerror=()=>no(new Error('blocked'));document.head.append(s)});
const id=k=>PRE+N.code+'-'+k,slotOf=s=>{const m=String(s).match(/-([1-8])$/);return m&&String(s).startsWith(PRE+N.code)?+m[1]:0};
const cfg=()=>({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],sdpSemantics:'unified-plan',...(N.relayOnly?{iceTransportPolicy:'relay'}:{})});
export async function connect(code){const g=++gen;N.code=code;await lib();for(let k=1;k<=MAX;k++){const r=await claim(k,g);if(g!==gen)throw new Error('canceled');if(r=='ok'){N.slot=k;N.on=1;begin(g);return k}if(r!='taken')throw new Error('offline')}throw new Error('full')}
function claim(k,g){return new Promise(res=>{const p=new window.Peer(id(k),{debug:0,config:cfg()});let done=0;const end=r=>{if(done)return;done=1;clearTimeout(to);if(r!='ok'){try{p.destroy()}catch(e){}}res(r)},to=setTimeout(()=>end('offline'),12000);
  p.on('open',()=>{if(g!==gen){end('offline');return}peer=p;end('ok')});p.on('error',e=>{if(!done)end(e.type=='unavailable-id'?'taken':'offline');else if(e.type=='peer-unavailable'){const m=String(e.message).match(/-([1-8])\b/);if(m)dialed(+m[1])}});
  p.on('connection',c=>{const s=slotOf(c.peer);if(s&&s!=N.slot&&!(N.block||[]).includes(s))setup(c,s);else c.close()});p.on('disconnected',()=>{if(p===peer&&!p.destroyed)setTimeout(()=>{try{if(p===peer&&!p.destroyed)p.reconnect()}catch(e){}},1500)})})}
let waiting=new Set(),onDialed=null;
function dialed(k){waiting.delete(k);if(!waiting.size&&onDialed){const f=onDialed;onDialed=null;f()}}
function begin(g){N.R.clear();conns={};fast={};out=[];seen={};N.links={};N.ready=0;waiting=new Set();for(let k=1;k<=MAX;k++)if(k!=N.slot){waiting.add(k);dial(k)}onDialed=()=>findWorld(g,linked());setTimeout(()=>{if(g===gen&&onDialed){const f=onDialed;onDialed=null;f()}},9000);clearInterval(timer);timer=setInterval(()=>beat(g),500);N.onStatus()}
function dial(k){try{if((N.block||[]).includes(k)){dialed(k);return}const c=peer.connect(id(k),{reliable:true,serialization:'raw'});c&&setup(c,k)}catch(e){dialed(k)}}
/* whoever got here first knows what is already wrecked */
function findWorld(g,l){if(g!==gen||N.ready)return;if(!l.length){N.ready=1;N.onStatus();return}const k=Math.min(...l);send(k,['snap?']);N.snapT=setTimeout(()=>findWorld(g,l.filter(q=>q!=k&&conns[q])),7000)}
export function worldReady(){clearTimeout(N.snapT);if(!N.ready){N.ready=1;N.onStatus()}}
function setup(c,k){const open=()=>{if(!peer||c._up)return;c._up=1;conns[k]=c;dialed(k);try{const f=c.peerConnection.createDataChannel('fast',{negotiated:true,id:900,ordered:false,maxRetransmits:0});f.onmessage=e=>recv(k,e.data);f.onopen=()=>{fast[k]=f};f.onclose=()=>{if(fast[k]===f)delete fast[k]}}catch(e){}N.onMsg(k,['open']);N.onStatus()};
  c.on('open',open);if(c.open)open();c.on('data',d=>recv(k,d));const end=()=>{dialed(k);if(conns[k]===c){delete conns[k];delete fast[k];N.onStatus()}};c.on('close',end);c.on('error',end)}
function recv(k,s){if(typeof s!='string'||s.length>60000)return;const from=+s[0],rel=s[1]=='r';if(!(from>=1&&from<=MAX)||from==N.slot||!rel&&from!=k)return;let m;try{m=JSON.parse(s.slice(2))}catch(e){return}if(!Array.isArray(m))return;
  if(!rel)for(const q of linked())if(q!=k&&N.links[k]!=null&&!(N.links[k]>>q&1)){let mine=1;for(const j of linked())if(j<N.slot&&j!=k&&j!=q&&(N.links[j]>>k&1)&&(N.links[j]>>q&1))mine=0;if(mine)raw(q,k+'r'+s.slice(2),typeof m[0]=='string')}
  if(typeof m[0]=='string'){const key=from+m[0];if(m[0]!='z'&&!(m[1]>(seen[key]||0)))return;seen[key]=m[1];if(m[0]=='s')N.links[from]=m[2]|0;N.onMsg(from,m,1)}else for(const e of m)if(Array.isArray(e)){if(e[0]=='to'){if(e[1]==N.slot)N.onMsg(from,e[2])}else N.onMsg(from,e)}}
function raw(k,s,quick){try{const f=fast[k];if(quick&&f&&f.readyState=='open'){if(f.bufferedAmount<60000)f.send(s);return}const c=conns[k];if(c&&c.open){if(quick&&c.dataChannel&&c.dataChannel.bufferedAmount>120000)return;c.send(s)}}catch(e){}}
const all=(s,q)=>{for(const k of linked())raw(k,s,q)};
export function send(k,ev){const s=JSON.stringify([['to',k,ev]]);if(conns[k])raw(k,N.slot+'d'+s);else all(N.slot+'d'+s)}
let seq=Date.now()%1e9;export function sendFast(type,...a){lastSend=performance.now();all(N.slot+'d'+JSON.stringify([type,++seq,...a]),true)}
export const linkBits=()=>linked().reduce((a,k)=>a|1<<k,0);
export function flush(){if(!out.length)return;let part=[],n=0;for(const e of out){const l=JSON.stringify(e).length;if(n+l>14000){all(N.slot+'d'+JSON.stringify(part));part=[];n=0}part.push(e);n+=l}all(N.slot+'d'+JSON.stringify(part));out=[]}
/* keeps us alive for the others while the tab is in the background */
function beat(g){if(g!==gen||!N.on)return;if(performance.now()-lastSend>900){N.onBeat&&N.onBeat();flush()}}
export function leave(){if(!N.on&&!peer){gen++;return}out=[['bye']];try{N.on&&all(N.slot+'d[["bye"]]')}catch(e){}gen++;N.on=0;N.ready=0;clearInterval(timer);const p=peer;peer=null;conns={};fast={};setTimeout(()=>{try{p&&p.destroy()}catch(e){}},150);N.onStatus()}
