/* 《审判之外》· 本地开场影片。与存档分离，仅记录本标签是否看过。 */
(() => {
  'use strict';
  const key = 'shinpan_opening_1825_v2';
  const button = document.getElementById('btn-play-op-pv');
  const start = document.getElementById('btn-start-game');
  const style = document.createElement('style');
  style.textContent = `
    #op-pv { position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;
      padding:0;border:0;color:white;background:#030610;overflow:hidden;isolation:isolate;
      font-family:"PingFang SC","Microsoft YaHei",sans-serif }
    #op-pv::backdrop { background:#030610 }
    #op-pv [hidden]{display:none!important}
    #op-pv button{border:0;color:inherit;cursor:pointer;background:none;font:inherit;letter-spacing:.09em}
    #op-pv button:focus-visible{outline:3px solid #3ee7ff;outline-offset:5px}
    #op-pv-curtain{position:absolute;inset:0;background:#060a15;overflow:hidden;display:flex;align-items:center}
    #op-pv-curtain::before{content:'';position:absolute;inset:0;
      background:linear-gradient(94deg,#040814 4%,#030713f7 20%,#040815b5 36%,transparent 72%),
      linear-gradient(0deg,#030712e0,transparent 35%),url(assets/pv_key_visual_cast.jpg) 58% 45% /cover no-repeat;
      animation:op-pan 17s ease-in-out infinite alternate}
    @keyframes op-pan { to{transform:scale(1.048)} }
    .op-page{position:relative;margin-left:7.4vw;transform:rotate(-4deg);max-width:86vw;
      font-size:clamp(14px,1.22vw,24px);text-shadow:1px 4px 22px #010414}
    .op-code{font:bold clamp(11px,1vw,20px) Menlo,monospace;letter-spacing:.24em;color:#53dfff}
    .op-code:before{content:'';display:inline-block;width:3em;height:.74em;background:#04ceff;margin-right:.9em}
    .op-name{font:900 min(10.1vw,19vh)/1.38 "Songti SC",SimSun,serif;position:relative;
      letter-spacing:-.07em;transform:skew(-10deg);text-shadow:4px 3px #0d3181,0 7px 35px #02020a}
    .op-name:after {content:'';position:absolute;left:-7%;top:32%;height:39%;width:113%;background:#ff1745;
      clip-path:polygon(0 90%, 100% 0,81% 31%,21% 90%)}
    .op-en{letter-spacing:.35em;font:bold clamp(10px,1.07vw,21px) Arial,sans-serif;color:#e2ebff;margin:.2em 0 3.6em .28em}
    .op-actions{display:flex;gap:1.6em;align-items:center;flex-wrap:wrap}
    #op-pv #btn-curtain-play{background:#ef103d;padding:1em 1.65em;font-weight:800;transform:skew(-12deg);
      box-shadow:4px 4px 0 #fff;transition:background .18s,color .18s}
    #op-pv #btn-curtain-play:hover{background:#20dbff;color:#050813}
    #op-pv #btn-curtain-skip{font-size:.88em;font-weight:600;text-shadow:0 1px 6px #02030a;padding:.8em .2em}
    #op-pv #btn-curtain-skip:hover{color:#5fe6ff}
    #op-pv video{width:100%;height:100%;object-fit:contain;display:block}
    #op-pv .op-rail{position:absolute;right:2.3%;bottom:4%;display:flex;gap:3px;opacity:.18;transition:opacity .18s}
    #op-pv .op-rail:hover,#op-pv .op-rail:focus-within,#op-pv.live .op-rail{opacity:1}
    #op-pv .op-rail button{font-size:clamp(12px,1vw,17px);background:#030712d9;padding:.8em 1em}
    #op-pv .op-rail button:hover{background:#e3063d}
    #op-pv .op-track{position:absolute;bottom:0;width:100%;height:3px;background:#09cfff;transform-origin:left}
    #op-pv .op-msg{position:absolute;inset:44% 0 auto;text-align:center;font-size:18px;pointer-events:none}
    @media (max-aspect-ratio: 1/1){
      #op-pv-curtain{align-items:flex-end;padding-bottom:15vh}
      #op-pv-curtain::before{background:linear-gradient(0deg,#040715 4%,#0307169c 48%,transparent 83%),
        url(assets/pv_key_visual_cast.jpg) 55% 10% /auto 100% no-repeat}
      .op-name{font-size:20.5vw}.op-en{margin-bottom:2.2em}.op-actions{gap:1em}
    }
    @media(prefers-reduced-motion:reduce){#op-pv-curtain::before{animation:none}}
  `;
  document.head.append(style);
  const screen = document.createElement('dialog');
  screen.id = 'op-pv';
  screen.setAttribute('aria-label','审判之外 · 开场动画');
  screen.innerHTML = `
    <section id="op-pv-curtain">
      <div class="op-page">
        <div class="op-code">18:25 &nbsp; / &nbsp; OPENING FILM</div>
        <h1 class="op-name">审判之外</h1>
        <div class="op-en">BEYOND JUDGMENT</div>
        <div class="op-actions">
          <button id="btn-curtain-play">▶　播放开场　01:09</button>
          <button id="btn-curtain-skip">进入游戏　›</button>
        </div>
      </div>
    </section>
    <video hidden playsinline preload="none" aria-label="开场动画"></video>
    <p class="op-msg" role="status"></p>
    <div class="op-rail" hidden>
      <button id="op-pause">暂停</button>
      <button id="op-mute">静音</button>
      <button id="op-skip">跳过　ESC</button>
    </div>
    <div class="op-track" hidden></div>`;
  document.body.append(screen);
  const $ = selector => screen.querySelector(selector);
  const intro = $('#op-pv-curtain'), video = $('video'), rail = $('.op-rail');
  const track = $('.op-track'), status = $('.op-msg'), pause = $('#op-pause'), mute = $('#op-mute');
  let playing = false, done, timeout, returnFocus, epoch = 0;
  function seen(){try {sessionStorage.setItem(key,'1')} catch {}}
  function notify(media){window.dispatchEvent(new CustomEvent('opening-media',{detail:media}))}
  function awake(){
    screen.classList.add('live');
    clearTimeout(timeout);
    if(!video.paused) timeout=setTimeout(()=>screen.classList.remove('live'),2100);
  }
  function finish(){
    if(!screen.open)return;
    seen();
    ++epoch;
    clearTimeout(timeout);
    if(playing){
      playing=false;
      video.pause();
      video.removeAttribute('src');
      video.load();
      notify(null);
    }
    screen.close();
    (returnFocus || start)?.focus({preventScroll:true});
    const cb=done;
    done=null;
    if(typeof cb==='function')cb();
  }
  function resume(){
    const id=epoch;
    video.play().catch(e=>{
      if(playing && id===epoch && e.name!=='AbortError') {
        status.textContent=video.error?'无法读取开场影片，点「跳过」进入游戏。':'请点「继续」播放。';
        awake();
      }
    });
  }
  function play(cb){
    if(playing)return;
    returnFocus=screen.open?start:button;
    done=cb;
    playing=true;
    seen();
    intro.hidden=true;
    video.hidden=rail.hidden=track.hidden=false;
    status.textContent='';
    track.style.transform='scaleX(0)';
    if(!screen.open)screen.showModal();
    screen.focus({preventScroll:true});
    video.src='video/opening_1825.mp4';
    notify(video);
    mute.textContent=video.muted?'开声':'静音';
    pause.textContent='暂停';
    awake();
    resume();
  }
  function toggle(){if(video.paused)resume();else video.pause()}
  $('#btn-curtain-play').onclick=()=>play();
  $('#btn-curtain-skip').onclick=$('#op-skip').onclick=finish;
  pause.onclick=video.onclick=toggle;
  mute.onclick=()=>{video.muted=!video.muted;mute.textContent=video.muted?'开声':'静音'};
  button.addEventListener('click',()=>play());
  screen.oncancel=e=>{e.preventDefault();finish()};
  screen.onpointermove=awake;
  screen.onpointerdown=e=>{e.stopPropagation();awake()};
  screen.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();finish()}
    else if(playing && (e.code==='Space'||(e.key==='Enter' && e.target.tagName!=='BUTTON'))){
      e.preventDefault();if(!e.repeat)toggle();
    }
  };
  video.onplaying=()=>{status.textContent='';pause.textContent='暂停';awake()};
  video.onpause=()=>{if(playing){pause.textContent='继续';awake()}};
  video.onended=finish;
  video.ontimeupdate=()=>{if(playing&&video.duration)track.style.transform='scaleX('+video.currentTime/video.duration+')'};
  video.onerror=()=>{if(playing){status.textContent='无法读取开场影片，点「跳过」进入游戏。';awake()}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)video.pause()});
  window.OpeningPV={play,stop:finish,isPlaying:()=>playing};
  let skip=false;
  try{skip=sessionStorage.getItem(key)==='1'}catch{}
  if(!skip)screen.showModal();
})();
