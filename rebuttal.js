/* 审判之外 · 审讯演出。所有图形由本地路径、字体和粒子实时绘制。 */
const Rebuttal = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const overlay=document.createElement('div');
  overlay.id='rebuttal';
  overlay.hidden=true;
  overlay.innerHTML='<canvas aria-hidden="true"></canvas><p role="status"></p><button aria-label="跳过对质演出">跳过　››</button>';
  document.body.append(overlay);
  const style=document.createElement('style');
  style.textContent=`
   #rebuttal{position:fixed;inset:0;isolation:isolate;z-index:9999;cursor:pointer;color:#fff;overflow:hidden;touch-action:manipulation}
   #rebuttal[hidden]{display:none}
   #rebuttal canvas{position:absolute;inset:0;width:100%;height:100%}
   #rebuttal button{position:absolute;right:2.7vw;top:3.6vh;font:800 clamp(13px,1.9vmin,26px) var(--font-main);padding:.6em 1em;background:#031231de;color:white;transform:skew(-9deg);border:1px solid #ffffff99;cursor:pointer}
   #rebuttal button:is(:hover,:focus-visible){color:#041331;background:#eaff19}
   #rebuttal p{position:absolute;bottom:5.6%;left:50%;translate:-50% 0;padding:.6em 1.3em;width:max-content;max-width:86vw;transform:skew(-6deg);font:800 clamp(15px,2.5vmin,34px)/1.52 var(--font-main);text-wrap:balance;letter-spacing:.012em;text-align:center;background:#01091bf5;box-shadow:-.22em .18em var(--fx);pointer-events:none}
   #rebuttal p:empty{display:none}
   #game-root:has(~#rebuttal:not([hidden])) .barrage-item{animation-play-state:paused!important}
   #game-root:has(~#rebuttal:not([hidden])) #dangan-crosshair{visibility:hidden}
   @media(orientation:portrait){#rebuttal p{bottom:12%;max-width:90vw;padding:.62em .9em;font-size:clamp(15px,4.25vw,26px)}}
   @media(max-height:520px) and (orientation:landscape){#rebuttal p{bottom:2.8%;max-width:95%;font-size:min(3.6vh,15px);padding:.28em .8em}}
  `;
  document.head.append(style);
  const canvas=overlay.querySelector('canvas'), c=canvas.getContext('2d'), copy=overlay.querySelector('p');
  const navy='#050919', ice='#60f5ff', chalk='#fffdfa';
  const font='"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
  const cap='"Arial Black",Arial,sans-serif';
  const clamp=p=>Math.min(1,Math.max(0,p)),out=p=>1-(1-clamp(p))**4;
  const tau=Math.PI*2;
  let current=null, animation=0, start=0, W,H, k, portrait;
  let seed=291;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const field=Array.from({length:172},(_,i)=>[random(),random(),random(),random(),random()]);
  function path(shape,fill,stroke,width=1){
    const p=typeof shape==='string'?new Path2D(shape):shape;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
    return p;
  }
  function poly(coords,fill,stroke,width){
    const p=new Path2D();p.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)p.lineTo(coords[i],coords[i+1]);
    p.closePath();return path(p,fill,stroke,width);
  }
  function circle(x,y,r,fill,edge,w){
    const p=new Path2D();p.arc(x,y,r,0,tau);return path(p,fill,edge,w);
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function text(s,x,y,size,color,family=cap,border=0,edge=navy,slant=true){
    c.font=(slant?'italic ':'')+'1000 '+size+'px '+family;
    c.textBaseline='middle';c.textAlign='center';
    if(border){c.lineWidth=border;c.strokeStyle=edge;c.strokeText(s,x,y)}
    c.fillStyle=color;c.fillText(s,x,y);
  }
  function grad(x1,y1,x2,y2,...colors){
    const a=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((col,i)=>a.addColorStop(i/(colors.length-1),col));return a;
  }
  function resize(){
    const ratio=Math.min(2,devicePixelRatio,2400/Math.max(innerWidth,innerHeight));
    canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio);
    portrait=innerHeight>innerWidth;
    k=Math.min(innerWidth/1600,innerHeight/865);
    W=innerWidth/k;H=innerHeight/k;
    c.setTransform(k*ratio,0,0,k*ratio,canvas.width/2,canvas.height/2);
    c.lineJoin='round';
  }
  function grains(size,col){
    const tile=document.createElement('canvas');
    tile.width=tile.height=size;
    const g=tile.getContext('2d');g.fillStyle=col;
    for(const [x,y] of [[.25,.25],[.75,.75]]){g.beginPath();g.arc(x*size,y*size,size*.155,0,tau);g.fill()}
    return c.createPattern(tile,'repeat');
  }
  const hatch=grains(17,'#0c00264d'),dot=grains(26,'#ffffff46');
  function rays(ms,color,span=1){
    c.save();c.scale(1,portrait?1.5:.68);
    for(let i=0;i<124;i++){
      const [a,b,d,f]=field[i];
      const r=span*(310+((b*920-ms*(.25+d*.42))%920+920)%920);
      c.save();c.rotate(tau*a);
      poly([r,0,r+430+f*700,-3-d*14,r+590+f*700,7+14*f],i%4?color:'#ffffffaf');
      c.restore();
    }
    c.restore();
  }
  // 自绘异议字形。每个笔画以独立的宽尖笔触收尾。
  const yi1=new Path2D([
    'M16 15 L75 4 L88 11 L74 43 L61 39 L66 20 L21 28 Z',
    'M13 30 L34 33 L32 41 L73 31 L72 39 L32 49 Q28 56 70 46 L87 31 L87 50 Q72 65 22 61 Q14 60 13 53Z',
    'M3 71 L97 55 L91 70 L9 84Z',
    'M30 57 L47 58 Q45 93 3 103 Q29 85 30 57Z',
    'M58 53 L76 54 L74 93 L66 104 L59 95Z'
  ].join(' '));
  const yi2=new Path2D([
    'M5 8 Q31 6 29 23 L18 29Z',
    'M0 41 L27 30 L30 37 L24 69 L45 54 L21 89 L10 94 L7 82 L12 78 L14 49 L4 56 Z',
    'M45 5 Q78 4 67 24 L58 30Z',
    'M31 22 L44 24 Q60 59 102 84 L83 96 Q45 72 31 22Z',
    'M76 15 L96 16 Q81 80 24 104 Q69 61 76 15Z'
  ].join(' '));
  const exclaim=new Path2D('M7 3 L40 -3 L15 67 L4 70 Z M2 80 L18 76 L20 92 L5 103 L-6 94 Z');
  function inkLetter(p,x,y,z,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.transform(1,0,-.12,1,0,0);
    for(let i=6;i>=1;i--){
      c.save();c.translate(i*.91,i*1.24);path(p,'#6f001d',navy,4);c.restore();
    }
    path(p,null,navy,3.5);
    path(p,grad(0,2,19,98,'#ff5a28','#ff0720','#cf0024'));
    c.restore();
  }
  const burst=new Path2D();
  for(let i=0;i<52;i++){
    const a=i/52*tau, r=i%2 ? .68+field[i][1]*.095:.85+.33*field[i][0];
    const x=641*r*Math.cos(a),y=371*r*Math.sin(a);
    if(i===0)burst.moveTo(x,y);else burst.lineTo(x,y);
  }
  burst.closePath();
  function objection(ms,miss,still){
    c.save();
    const pop=still?1:out(ms/117)+.15*Math.sin(clamp(ms/183)*Math.PI);
    const shake=still?0:(1-clamp(ms/310))*19;
    c.translate(Math.cos(ms*.094)*shake,Math.sin(ms*.13)*shake);
    c.rotate(-.126);
    const s=pop*(miss ? .73:1)*(portrait?1.04:.94);
    c.scale(s,s);c.translate(0,portrait?-86:-23);
    rays(ms,miss?'#65d9ff8a':'#ff2a4b94',1.18);
    c.save();c.translate(-18,23);path(burst,miss?'#06c6ff':'#ff1f51',navy,21);c.restore();
    path(burst,chalk,navy,14);
    c.save();c.clip(burst);rect(-800,-420,1600,840,hatch);
    c.scale(1,.55);
    const radial=c.createRadialGradient(0,0,330,0,0,640);
    radial.addColorStop(0,chalk);radial.addColorStop(1,'#fffefa00');
    rect(-700,-800,1400,1600,radial);c.restore();
    c.save();c.transform(1,0,-.07,1,0,0);
    if(miss){
      text('等等',-68,21,334,navy,font,36,chalk,false);
      text('等等',-69,-3,334,'#006aea',font,15,navy,false);
    }else{
      inkLetter(yi1,-387,-166,3.35,-.053);
      inkLetter(yi2,-35,-160,3.29,.026);
    }
    inkLetter(exclaim,344,-183,3.38,.087);
    c.restore();
    c.save();c.translate(-28,209);c.transform(1,0,-.2,1,0,0);
    rect(-199,-26,398,52,navy);
    text(miss?'HOLD  IT':'O B J E C T I O N',0,2,33,miss?ice:chalk);
    c.restore();c.restore();
  }
  function sound(kind,sound){
    const ac=sound.ensureCtx();if(!ac)return;
    const impact=kind==='hit'||kind==='challenge',length=impact ? .34:.16;
    const buf=ac.createBuffer(1,Math.round(ac.sampleRate*length),ac.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2);
    const noise=ac.createBufferSource(), filter=ac.createBiquadFilter(), gain=ac.createGain();
    noise.buffer=buf;filter.type='bandpass';filter.Q.value=impact ? .66:1.3;
    filter.frequency.setValueAtTime(kind==='sweep'?350:6300,ac.currentTime);
    filter.frequency.exponentialRampToValueAtTime(kind==='sweep'?4700:240,ac.currentTime+length);
    gain.gain.value=impact ? .42:.22;
    noise.connect(filter);filter.connect(gain);gain.connect(ac.destination);noise.start();
    if(impact){
      sound.tone(182,.34,'sine',.28,41);
      sound.tone(kind==='hit'?1030:790,.19,'triangle',.106,165);
      sound.tone(2820,.35,'sine',.04,2480);
    }else if(kind==='load')sound.tone(410,.12,'triangle',.07,1820);
    else if(kind==='miss')sound.alert();
  }
  // 独立绘制的眼睛特写，开合的眼睑限制虹膜、指示刻度和高光的可见范围。
  function eye(ms,accent,pale,idx,still){
    const open=still?1:out((ms-34)/184);
    const white=new Path2D('M-285 -46 Q-116 -112 22 -149 Q147 -182 302 -90 Q184 94 36 106 Q-106 116 -285 -46Z');
    path('M-374 -345 L521 -345 L500 354 L-269 363 L-333 79 L-211 -12Z',grad(-180,-150,130,210,pale,'#fff4de','#f9ae91'));
    path('M-310 -124 Q-48 -227 341 -274 L340 -139 Q86 -205 -214 -12Z','#bb5057');
    path('M-235 40 Q86 229 309 -92 L272 45 L60 198 L-136 145Z','#c64c50');
    path('M-209 50 Q52 217 263 7 Q70 261 -209 50Z',navy);
    c.save();c.scale(1,.05+.95*open);c.rotate((idx-1)*.047);
    path(white,'#fffefa',navy,12);
    c.save();c.clip(white);
    path('M-348 -199 L363 -247 L332 -44 Q200 -117 -250 12Z','#a6accc');
    c.save();c.translate(-17+85*(1-open),-37+idx*5);
    const iris=c.createRadialGradient(0,42,3,0,0,128);
    iris.addColorStop(0,'#fff951');iris.addColorStop(.57,accent);iris.addColorStop(.99,'#1d1532');
    circle(0,0,130,iris,navy,15);
    c.save();c.rotate(ms*.00053);
    for(let i=0;i<60;i++){c.rotate(tau/60);rect(83+field[i][1]*17,-2,14+field[i][2]*15,i%5?2:7,i%5?'#ffe9a49c':pale)}
    c.restore();
    circle(0,0,74,null,pale,3);circle(0,0,44+24*(1-open),navy);
    circle(0,0,15,'#360d35');circle(-49,-50,26,chalk);circle(-10,-74,9,chalk);
    path('M-78 54 Q-8 118 79 45 Q28 138 -78 54Z',pale);
    poly([73,10,79,39,110,45,80,51,71,81,66,52,37,45,66,39],chalk);
    c.restore();c.restore();c.restore();
    path('M-316 -68 Q-171 -71 46 -183 Q230 -201 365 -137 L312 -103 L354 -105 L252 -22 L280 -88 Q168 -164 49 -133 Q-230 -2 -316 -68Z',navy);
    path('M-331 -199 L-289 -185 Q-102 -145 110 -305 Q-62 -124 -247 -139 L-187 -129 L-310 -119Z',navy);
    path('M-326 39 L-233 -5 L-301 61 M-308 90 L-260 38 L-277 92 M-114 143 L-46 164 L-87 162',navy);
    for(let i=0;i<26;i++){
      const [a,b,d]=field[i];const x=90+a*171,y=100-110*a*a+b*47;
      poly([x,y,x-18*d-5,y+36*d,x+3,y-8],navy);
    }
    const sweep=still?0:(1-out(ms/270))*92;
    c.save();c.translate(0,-sweep);
    path('M-510 -365 L-18 -350 L-313 -127 L-196 -296 L-424 -111 L-327 -166 L-473 87Z',navy);
    path('M-281 -354 L-68 -367 L-302 -190 L-233 -298 L-415 -207Z',accent);
    path('M515 -409 L532 298 L260 393 L389 104 L163 267 L349 -94 L245 -55 L350 -228 L100 -106 L200 -296 L-104 -223 L35 -401Z',navy);
    path('M436 -324 L426 132 L330 234 L410 -95 L240 156 L397 -169 L273 -117 L454 -398 L179 -178 L261 -339 L76 -254 L170 -356Z',accent);
    path('M458 -203 L396 80 L428 -193 L332 -134Z M127 -304 L206 -335 L49 -245Z',pale);
    c.restore();
  }
  const imgPool = {};
  const loadPic = src => {
    if (!imgPool[src]) { const im = new Image(); im.src = src; imgPool[src] = im; }
    return imgPool[src];
  };
  ['assets/cg_exec_rebuttal.jpg', 'assets/cutin_light_p3r.jpg', 'assets/cutin_l_logic.jpg'].forEach(loadPic);

  const cards=[
    ['那是谎言','#ff2464','#ffd4e5','VOICE', 'assets/cutin_light_p3r.jpg'],
    ['自相矛盾','#06caff','#c4ffff','LOGIC', 'assets/cutin_l_logic.jpg'],
    ['证据不足','#ff007f','#ffe066','PROOF', 'assets/cg_exec_rebuttal.jpg']
  ];
  function drawArtCover(im, x, y, w, h, zoom = 1.06, op = 1) {
    if (!im || !im.naturalWidth) return false;
    c.save();
    c.globalAlpha *= clamp(op);
    const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * zoom;
    const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
    c.drawImage(im, x - iw / 2, y - ih / 2, iw, ih);
    c.restore();
    return true;
  }
  function slash(ms,info,still){
    const {index}=info, [words,accent,pale,code,artSrc]=cards[index] || cards[0];
    const arrive=still?1:out(ms/225);
    const long=portrait?1.43:.968;
    // 最终破防波次（或全波次背景氛围）：全屏闪现高清处决 CG cg_exec_rebuttal.jpg
    const execCg = loadPic('assets/cg_exec_rebuttal.jpg');
    const bgOp = index === 2 ? 0.88 * arrive : 0.36 * arrive;
    if (execCg && execCg.naturalWidth) {
      drawArtCover(execCg, 0, 0, W, H, 1.14 - 0.08 * arrive + ms * 0.00003, bgOp);
      rect(-W/2, -H/2, W, H, index === 2 ? 'rgba(6,4,18,0.28)' : 'rgba(4,8,24,0.52)');
    }
    c.save();
    const sh=still?0:Math.max(0,1-ms/200)*18;
    c.translate(sh*Math.sin(ms*.17),sh*Math.cos(ms*.1)-(portrait?110:8));
    c.rotate(portrait?-.112:[.087,-.076,.07][index]);
    const edge=portrait?611:247;
    const R=Math.max(W,H);
    const a=edge*(.01+.99*arrive),f=ms*.74;
    c.save();c.beginPath();c.rect(-R,-a-57,2*R,2*a+114);c.clip();
    rect(-R,-a-52,R*2,a*2+104,navy);
    rect(-R,-a-37,R*2,2*a+74,chalk);rect(-R,-a-28,R*2,2*a+56,navy);
    rect(-R,-a-16,R*2,2*a+32,accent);rect(-R,-a-11,R*2,2*a+22,navy);
    rect(-R,-a,R*2,2*a,grad(0,-a,0,a,accent,pale,accent));
    c.save();c.beginPath();c.rect(-R,-a,R*2,a*2);c.clip();
    const bandImg = loadPic(artSrc);
    if (!drawArtCover(bandImg, (portrait?0:280)+(1-arrive)*420, 0, R*1.35, edge*2.2, 1.08 + ms*0.00004, 0.94)) {
      rect(-R,-a,2*R,a*2,hatch);
      c.save();
      c.translate((portrait?38:462)+(1-arrive)*610,portrait?-215:-8);
      const z=(portrait?1.66:1.13)*(1+ms*.000035);
      c.scale(z,z);c.rotate(-.065);eye(ms,accent,pale,index,still);
      c.restore();
    } else {
      // 右侧立绘高光保留，左侧压暗承托书法破防大字
      rect(-R,-a,R*2,a*2,grad(-W*0.42,0,W*0.35,0,'rgba(5,7,20,0.88)','rgba(5,7,20,0.42)','rgba(5,7,20,0.06)'));
      rect(-R,-a,2*R,a*2,hatch);
    }
    for(const [r,b,d,e,h] of field){
      const x=(r*3800+f*(.65+3*b))%3800-2000,y=(2*d-1)*edge;
      poly([x,y,x-120-650*h,y+2+e*8,x-496*h,y+2],d<.15||d>.85?navy:b>.5?'#fff8c188':'#330c2855');
    }
    for(let i=0;i<34;i++){
      const [r,b,d,e,h]=field[i],x=W/2-((r*W+f*2)%W),y=(i%2?1:-1)*edge*(.7+d*.3);
      poly([x-360*h,y,x+185,y-6*e,x+500*b,y],i%3?navy:chalk);
    }
    c.restore();c.restore();
    c.save();c.translate((portrait?-12:-345)-1100*(1-arrive),portrait?238:-1);
    c.scale(long,long);c.transform(1,0,-.124,1,0,0);
    const banner=portrait?0:-68;
    c.save();c.translate(banner,-150);
    rect(-264,-28,535,54,navy);rect(-264,-28,11,54,chalk);
    text('0'+(index+1)+'  /  '+code,-146,0,25,pale);
    text(info.clue,91,-1,30,chalk,'"PingFang SC","Microsoft YaHei",sans-serif',0,navy,false);
    c.restore();
    c.rotate(-.064);
    for(let i=0;i<4;i++){
      const delay=still?1:out((ms-i*33)/160);
      c.save();c.translate(-289+i*183,4+(1-delay)*268+[12,-4,12,1][i]);c.rotate([-.082,.024,-.039,.052][i]);
      const size=[209,186,202,199][i];
      text(words[i],6,13,size,'#c21b3f',font,26,navy,false);
      text(words[i],-3,-2,size,navy,font,18,chalk,false);
      text(words[i],-3,-2,size,navy,font,6,navy,false);
      c.restore();
    }
    inkLetter(exclaim,378,-111,2.26,.02);
    poly([-450,158,302,110,430,115,-355,170,-205,151],navy);
    poly([-448,176,216,139,-52,155,370,132,-207,184],chalk);
    c.restore();
    c.restore();
  }
  function trail(ms,info){
    const map=([x,y])=>[(x-innerWidth/2)/k,(y-innerHeight/2)/k];
    const [x,y]=map(info.point),[l,t]=map(info.origin);
    const dx=x-l,dy=y-t,dist=Math.hypot(dx,dy),v=clamp(ms/145);
    c.save();c.translate(l,t);c.rotate(Math.atan2(dy,dx));
    const p=dist*v*v,accent=cards[info.index][1];
    c.globalAlpha=1-clamp((ms-148)/95);
    c.shadowBlur=16;c.shadowColor=accent;
    poly([0,0,p,-21,p+34,0,p,21],accent);
    poly([0,0,p,-8,p+35,0,p,8],chalk);
    c.shadowBlur=0;
    text(info.clue,p-110,-31,23,chalk,'"PingFang SC",sans-serif',6,navy,false);
    c.restore();
    if(ms<145)return;
    const age=ms-145,hit=out(age/290);
    c.save();c.translate(x,y);c.globalAlpha=1-clamp(age/360);
    circle(0,0,hit*460,null,chalk,19-16*hit);
    for(let i=0;i<17;i++){
      c.rotate(tau/17);const len=field[i][0]*900+190;
      poly([hit*len,0,hit*len+len*.6,-21*hit,hit*len+len,0],i%2?accent:chalk);
    }
    c.restore();
  }
  function debris(ms,info){
    const t=ms/1000;
    if(t<0)return;
    const color=cards[info.index][1];
    for(let i=0;i<84;i++){
      const [a,b,d,f,h]=field[i];
      const angle=tau*a,r=(210+b*960)*(1-Math.exp(-3.4*t))+t*116;
      const x=r*Math.cos(angle),y=r*Math.sin(angle)+460*t*t-180*t;
      c.save();c.translate(x,y);c.rotate(d*5+f*10*t);
      const z=(.22+h*1.3)*Math.max(.01,1-t*.63);c.scale(z*Math.cos(t*9+d*8),z);
      c.globalAlpha=clamp(1.9-t*1.07);
      poly([-17,0,38*f,-6,13,24*b],i%3===0?navy:i%3===1?color:chalk,chalk,1.5);c.restore();
    }
  }
  function end(complete){
    if(!current)return;
    cancelAnimationFrame(animation);
    const {done,prior}=current;
    current=null;
    overlay.hidden=true;
    $('game-root').inert=false;
    copy.textContent='';
    if(complete){
      done?.();
      if(prior&&prior!==document.body&&prior.isConnected&&prior.getClientRects().length)prior.focus({preventScroll:true});
      else if(!$('bullet-ui').classList.contains('hidden'))$('clue-card-fan').querySelector('button')?.focus({preventScroll:true});
    }
    canvas.width=canvas.height=1;
  }
  function render(now){
    if(!current)return;
    const info=current,still=reduce.matches,ms=Math.max(0,now-start);
    const win=info.type==='break',miss=info.type==='miss',total=win?2350:miss?745:1110;
    if(ms>=total){end(true);return}
    const fade=still?1:clamp((total-ms)/155);
    c.clearRect(-W/2,-H/2,W,H);
    c.save();
    overlay.style.opacity=String(fade);
    rect(-W/2,-H/2,W,H,win&&ms<150&&!still?'#010c2c4f':'#020824ba');
    if(win){
      if(!still&&ms<525)trail(ms,info);
      if(still||ms>=145){
        if(!info.hit){
          info.hit=true;
          $('barrage-lane').replaceChildren();
          sound('hit',info.sound);
        }
        if(!still&&ms<486)rays(ms,'#ffffff55',.73);
        if(!still && ms<725){
          const age=(ms-145)/580, [cx,cy]=info.point, letters=Array.from(info.claim);
          c.save();c.translate((cx-innerWidth/2)/k,(cy-innerHeight/2)/k);
          for(let i=0;i<letters.length;i++){
            const [a,b,r,q]=field[i];
            const x=(i-letters.length*.5)*(portrait?24:21)*(1+age*2.3),y=(b-.54)*1380*age+310*age*age;
            c.save();c.globalAlpha=(1-age)**2;c.translate(x,y);c.rotate((a-.5)*age*12);
            const z=1+r*age*2.3;
            c.scale(z,z);
            text(letters[i],0,0,25,chalk,'"PingFang SC",sans-serif',5,'#b80040',false);
            c.restore();
          }
          c.restore();
        }
        if(ms>259||still)slash(still?620:ms-259,info,still);
        if(!still)debris(ms-145,info);
      }
      copy.style.opacity=still?'1':String(clamp((ms-430)/144));
    }else{
      if(!still){c.save();c.globalAlpha=.17;rect(-W/2,-H/2,W,H,dot);c.restore()}
      c.save();
      const exit=still?0:clamp((ms-total+145)/145);
      c.translate(exit*exit*W*.87,0);
      objection(still?324:ms,miss,still);c.restore();
    }
    c.restore();
    animation=requestAnimationFrame(still?waitStill:render);
    function waitStill(t){
      if(!current)return;
      if(t-start>=total||!reduce.matches||canvas.width<2)render(t);
      else animation=requestAnimationFrame(waitStill);
    }
  }
  function play(info){
    end(false);
    info.prior=document.activeElement;
    current=info;
    overlay.dataset.mode=info.type;
    overlay.style.opacity='1';
    overlay.style.setProperty('--fx',info.type==='break'?cards[info.index][1]:info.type==='miss'?ice:'#ff2257');
    copy.textContent=info.message||'';
    copy.style.opacity='1';
    overlay.hidden=false;
    $('game-root').inert=true;
    overlay.querySelector('button').focus({preventScroll:true});
    resize();
    start=performance.now();
    sound(info.type==='break'?'sweep':info.type,info.sound);
    render(start);
  }
  function load(btn,label,sfx){
    if(current)return;
    sound('load',sfx);
    if(reduce.matches)return;
    btn.animate([{filter:'brightness(1)'},{filter:'brightness(1.55)'},{filter:'brightness(1)'}],{duration:240});
    const tag=label.parentElement;
    tag.animate([{translate:'0 12px',opacity:.55},{translate:'0 -5px',opacity:1},{translate:'0 0'}],{duration:262,easing:'ease-out'});
  }
  window.addEventListener('resize',()=>{
    if(!current)return;
    resize();cancelAnimationFrame(animation);render(performance.now());
  });
  overlay.onclick=()=>{if(performance.now()-start>200)end(true)};
  window.addEventListener('keydown',event=>{
    if(!current)return;
    if(['Escape','Enter',' ','Tab'].includes(event.key)){
      event.preventDefault();event.stopImmediatePropagation();
      if(!event.repeat&&event.key!=='Tab'&&performance.now()-start>200)end(true);
    }
  },true);
  return {play, load, cancel:()=>end(false), get busy(){return !!current}};
})();
