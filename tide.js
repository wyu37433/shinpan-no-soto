/* 《审判之外》月面 UI。游戏状态和存档仍由 engine.js 管理。 */
const Tide = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('game-root'), home = $('title-screen'), deck = $('tide-deck');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = Array.from($('tide-menu').children);
  const order = window.GAME_DATA.chapterOrder;
  const two = n => String(n).padStart(2, '0');
  const restart = (el, key) => {
    if (motion.matches) return;
    el.classList.remove(key);
    void el.offsetWidth;
    el.classList.add(key);
  };
  function wipe(){restart($('tide-wipe'), 'sweep')}

  // 天际线下用逐行采样折射角色倒影。只在主菜单可见时更新。
  function water() {
    const canvas = $('tide-water'), ctx = canvas.getContext('2d');
    const hero = home.querySelector('.cast-main'), scene = home.querySelector('.tide-scene');
    const gate = $('op-pv'), bg = home.querySelector('.tide-sparks');
    const ripples = [];
    for(let i=0;i<27;i++){
      const fleck = document.createElement('i');
      fleck.style.cssText = 'left:'+((i*47+3)%85)+'%;top:'+((i*31+17)%91)+'%;--dt:-'+i*.47+'s;--sz:'+(5+(i*7)%19)+'px';
      bg.append(fleck);
    }
    let handle = 0, last = -100, crop = null;
    function bounds(){
      const band=canvas.getBoundingClientRect(),face=hero.getBoundingClientRect();
      if (!band.width || !face.height) return;
      canvas.width=Math.min(1600,Math.round(band.width));
      canvas.height=Math.max(30,Math.round(band.height*canvas.width/band.width));
      const k=canvas.width/band.width;
      crop=[(face.left-band.left)*k,(band.top-face.top)/face.height,face.width*k,face.height*k];
    }
    function draw(at){
      const w=canvas.width,h=canvas.height,t=at/1000;
      if(!crop)return;
      ctx.clearRect(0,0,w,h);
      const [left,v,width,height]=crop;
      ctx.globalAlpha=.38;
      if(hero.naturalHeight) {
        for(let y=0;y<h;y+=3){
          const phase = 15*t + y*.37 + 7*Math.sin(y*.15-3*t);
          const sx=(3+y*.22)*(Math.cos(phase)*.56+Math.sin(y*.83+t)*.44);
          ctx.drawImage(hero,0,(v-y*1.3/height)*hero.naturalHeight,hero.naturalWidth,3.9*hero.naturalHeight/height,left+sx,y,width,3);
        }
      }
      for(let i=0;i<105;i++){
        const y=h*((i*37)%107)/107;
        const x=((i*271.5+t*8.3*(1+i%5))%(w+160))-100;
        ctx.globalAlpha=(.52+.36*Math.sin(i+t*2))*(1-y/h*.78);
        ctx.fillStyle=i%3?'#82efff':'#fff';
        ctx.fillRect(x,y,(6+i%12*6)*(.77+.47*Math.sin(i+t)),i%6?1:2);
      }
      for (let i=ripples.length-1;i>=0;i--){
        const {x,y,start}=ripples[i], p=(at-start)/1500;
        if(p>1){ripples.splice(i,1);continue}
        ctx.globalAlpha=1-p;ctx.strokeStyle='#bffaff';ctx.lineWidth=1.6;
        ctx.beginPath();ctx.ellipse(x,y,8+260*p,2+24*p,0,0,Math.PI*2);ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    function frame(at){
      if (at-last>32){draw(at);last=at}
      handle=requestAnimationFrame(frame);
    }
    function sync(){
      cancelAnimationFrame(handle);
      const dormant = home.classList.contains('hidden') || document.hidden || deck.open || gate?.open || root.classList.contains('modal-open');
      home.classList.toggle('tide-idle',!!dormant);
      if(dormant)return;
      bounds();
      if(motion.matches)draw(0);else handle=requestAnimationFrame(frame);
    }
    const observer=new MutationObserver(sync);
    for(const el of [home,deck,gate,root].filter(Boolean)){
      observer.observe(el,{attributes:true,attributeFilter:el===home||el===root?['class']:['open']});
    }
    window.addEventListener('resize',sync);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    hero.addEventListener('load',sync);
    home.addEventListener('pointermove',e=>{
      if (motion.matches||deck.open)return;
      scene.style.setProperty('--dx',(e.clientX/innerWidth-.5)*18+'px');
      scene.style.setProperty('--dy',(e.clientY/innerHeight-.5)*12+'px');
    });
    home.addEventListener('pointerdown',e=>{
      if(motion.matches||deck.open)return;
      ripples.push({x:canvas.width*e.clientX/innerWidth,y:canvas.height*.34,start:performance.now()});
      if(ripples.length>5)ripples.shift();
    });
    sync();
  }

  function init({start, settings, preview, click}){
    // 与开场幕布同一轮 DOM 初始化完成后再启用背景循环。
    document.addEventListener('DOMContentLoaded',water,{once:true});
    // 弹窗可见时，Tab 只在最上层窗口中移动。
    const panels = [$('cg-lightbox'), $('settings-drawer'), $('chapter-modal')];
    const regions = [...panels, home, ...root.querySelectorAll('#top-hud,#dialogue-ui,#ending-screen,#bullet-ui,#deathnote-ui,#experiment-ui')];
    const names = ['画面预览','游戏设置','案件档案'];
    const focusObserver = new MutationObserver(() => {
      const top = panels.find(p=>!p.classList.contains('hidden'));
      for(const layer of regions)layer.inert=!!top && layer!==top;
      if(top && !top.contains(document.activeElement))top.focus({preventScroll:true});
    });
    panels.forEach((panel,i)=>{
      panel.tabIndex=-1;
      panel.setAttribute('role','dialog');
      panel.setAttribute('aria-label',names[i]);
      panel.setAttribute('aria-modal','true');
      focusObserver.observe(panel,{attributes:true,attributeFilter:['class']});
    });
    const select=el=>{
      menu.forEach(m=>m.classList.toggle('current',el===m));
      home.dataset.command=el.id;
    };
    for(const el of menu){
      el.addEventListener('pointerenter',()=>select(el));
      el.addEventListener('focus',()=>select(el));
    }
    $('tide-settings').onclick=()=>{click();settings()};
    // 牌面资源按剧情 ID 命名，速选顺序与章节列表的下标无关。
    const illustrations={
      ch00_op:'雨夜路灯下交错的两条命运之线',
      ch01_meet:'暗巷瓷砖墙边的红山茶与金色笔尖',
      ch03_verify:'夕阳河堤上停在 18:25 的电子表',
      ch04_face:'监视器荧幕上凝视的眼睛',
      ch05_experiment:'废弃厂房中正在分裂的细胞',
      ch08_enter:'日蚀下展开黑翼的笔记本',
      ch10_apple:'火光走廊中滚落的红苹果',
      ch11_confront:'审讯灯下相对的两把空椅'
    };
    const cards=Object.keys(illustrations).map(id=>order.find(ch=>ch.id===id));
    let current=2;
    const hand=$('tide-hand');
    function step(d){
      current=(current+d+cards.length)%cards.length;
      [...hand.children].forEach((btn,i)=>{
        const half=Math.floor(cards.length/2);
        const diff=(i-current+cards.length+half)%cards.length-half;
        const offset=Math.abs(diff);
        btn.style.cssText='--pos:'+diff+';--dist:'+offset+';--tilt:'+diff*8+'deg;--depth:'+diff*diff+';';
        btn.classList.toggle('central',!diff);
        btn.inert=offset>2;
        btn.tabIndex=-1;
        btn.setAttribute('aria-current',String(diff===0));
      });
      const ch=cards[current];
      const subtitle=document.createElement('span');
      subtitle.textContent=ch.sub;
      $('deck-description').replaceChildren(ch.num+' / '+ch.title,subtitle);
    }
    const choose=()=>{deck.close();start(cards[current].id)};
    cards.forEach((ch,i)=>{
      const card=document.createElement('button');
      card.setAttribute('aria-label',ch.title+'，'+illustrations[ch.id]);
      card.innerHTML='<span class="deck-flip"><span class="deck-back"></span><span class="deck-face"><img alt="" src="assets/arcana/'+ch.id+'.webp"><b>'+ch.title+'</b><em>'+ch.num+'</em></span></span>';
      card.onclick=()=>{if(i===current)choose();else {click();step(i-current)}};
      hand.append(card);
    });
    $('tide-tarot').onclick=()=>{click();step(0);deck.showModal();$('deck-play').focus()};
    $('deck-play').onclick=choose;
    $('deck-close').onclick=()=>deck.close();
    $('deck-prev').onclick=()=>{click();step(-1)};
    $('deck-next').onclick=()=>{click();step(1)};
    let touchX;
    hand.addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});
    hand.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-touchX;
      if(Math.abs(dx)>36)step(dx>0?-1:1);
    },{passive:true});
    window.addEventListener('keydown',e=>{
      if($('op-pv')?.open || e.altKey || e.ctrlKey || e.metaKey)return;
      if(deck.open){
        if(['ArrowLeft','ArrowRight'].includes(e.key)){
          e.preventDefault();step(e.key==='ArrowLeft'?-1:1);$('deck-play').focus();
        }
        return;
      }
      if(root.classList.contains('modal-open')||!$('cg-lightbox').classList.contains('hidden'))return;
      if(!home.classList.contains('hidden')){
        const selected=menu.findIndex(m=>m.classList.contains('current'));
        if(['ArrowDown','ArrowUp'].includes(e.key)){
          e.preventDefault();
          menu[(selected+(e.key==='ArrowDown'?1:-1)+menu.length)%menu.length].focus({preventScroll:true});
        }else if(e.key==='Enter'&&document.activeElement===document.body&&!e.repeat){
          e.preventDefault();menu[selected].click();
        }
      }else if(!$('chapter-card').classList.contains('hidden') && ['Enter',' '].includes(e.key)){
        e.preventDefault();$('chapter-card').click();
      }else if(!$('choice-overlay').classList.contains('hidden') && ['ArrowUp','ArrowDown'].includes(e.key)){
        const choices=[...$('choice-list').children],i=choices.indexOf(document.activeElement);
        e.preventDefault();choices[i<0?0:(i+(e.key==='ArrowUp'?-1:1)+choices.length)%choices.length]?.focus();
      }
    });
    const area=$('case-preview');
    function view(ch,btn){
      if(area.dataset.id===ch.id && btn.classList.contains('selected'))return;
      area.dataset.id=ch.id;
      $('modal-chapter-grid').querySelector('.selected')?.classList.remove('selected');
      btn.classList.add('selected');
      area.querySelector('img').src=preview(ch.id);
      area.querySelector('b').textContent=ch.num;
      area.querySelector('strong').textContent=ch.title;
      area.querySelector('p').textContent=ch.sub;
      restart(area,'reveal');
    }
    const grid=$('modal-chapter-grid');
    for(const type of ['pointerover','focusin']){
      grid.addEventListener(type,e=>{
        const btn=e.target.closest('button');if(!btn)return;
        view(order[Number(btn.dataset.index)],btn);
      });
    }
    new MutationObserver(()=>{
      const index=Math.max(0,order.findIndex(ch=>ch.id===root.dataset.case));
      if(grid.children[index])view(order[index],grid.children[index]);
    }).observe(grid,{childList:true});
  }
  function chapter(id){
    root.dataset.case=id;
    const index=order.findIndex(c=>c.id===id);
    $('tide-day').textContent=index===12?'D':two(index);
    $('chapter-card').dataset.number=$('tide-day').textContent;
    restart($('p3r-cal-hud'),'incoming');
    wipe();
  }
  function line(speaker,index,total){
    const area=$('dialogue-ui');
    if(area.dataset.voice!==speaker || index===0)restart($('speaker-tag'),'incoming');
    area.dataset.voice=speaker;
    const bar=area.querySelector('.tide-line');
    bar.style.scale=((index+1)/total)+' 1';
    restart($('dialogue-text'),'incoming');
  }
  return {init,chapter,line,wipe};
})();
