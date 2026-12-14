/* 本地场景配乐。预置曲随游戏分发，用户选的媒体只保存在当前浏览器。 */
function setupSoundtrack(tracks, player) {
  'use strict';
  tracks.home = {src:'audio/title_blue.mp3', label:'雨后蓝调 · 原创临时曲'};
  const defaults={...tracks}, $=id=>document.getElementById(id);
  const slot=$('music-slot'),pick=$('music-file'),add=$('music-import'),reset=$('music-default');
  const title=$('music-name'),status=$('music-status');
  const css=document.createElement('style');
  css.textContent=`
  #music-box{padding:12px 14px;border-left:3px solid #4ceafa;background:linear-gradient(112deg,#06389b,#001637);color:white;min-width:0}
  #music-box .music-head,#music-box .music-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  #music-box .music-head{justify-content:space-between;font-size:14px;font-weight:800}
  #music-box select,#music-box button{border:0;cursor:pointer;font:700 13px var(--font-main);background:#68f2ff;color:#021433;padding:6px 10px}
  #music-box select{min-width:7em;background:#fff;padding:4px 8px}
  #music-box #music-default{background:none;color:white;text-decoration:underline;text-underline-offset:4px}
  #music-box button:disabled{opacity:.46;cursor:default}
  #music-box button:enabled:hover{background:#e4ff38;color:#041932}
  #music-box :focus-visible{outline:2px solid #e4ff38;outline-offset:2px}
  #music-name{display:block;margin:8px 0 10px;overflow-wrap:anywhere;font-size:14px;line-height:1.45}
  #music-name:before{content:'♫';color:#4ceafa;margin-right:.6em}
  #music-status{display:block;font-size:12px;color:#c0e8ff;line-height:1.5;margin-top:8px}
  #settings-drawer .settings-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  @media(min-width:851px) and (max-height:755px){
    #settings-drawer .settings-panel{padding:14px 22px}
    #settings-drawer .settings-header{margin-bottom:10px}
    #settings-drawer .settings-card{gap:8px;padding:10px 16px}
    #settings-drawer .settings-footer{margin-top:10px}
    #music-box{padding:8px 12px}
  }
  @media(max-width:850px){#settings-drawer .settings-grid{grid-template-columns:minmax(0,1fr)}}
  `;
  document.head.append(css);
  const wide=matchMedia('(min-width:851px)');
  function arrange(){
    const target=document.querySelector(wide.matches?'#settings-drawer .stat-meter-list':'#settings-drawer .slider-row');
    target.after($('music-box'));
  }
  arrange();wide.addEventListener('change',arrange);
  let busy=true,db;
  function render(message=''){
    const track=tracks[slot.value];
    title.textContent=track.label;
    slot.disabled=add.disabled=busy;
    reset.disabled=busy||track===defaults[slot.value];
    status.textContent=message|| (track.session?'仅本次有效，浏览器未能保存。':'本机保存 · 单曲循环 · 视频仅播放声音');
  }
  function transaction(mode,job){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('tracks',mode);
      const request=job(tx.objectStore('tracks'));
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  }
  function replace(key,row){
    const prev=tracks[key];
    tracks[key]=row?{label:row.label,src:URL.createObjectURL(row.blob),session:row.session}:defaults[key];
    if(player.currentKey===key && !$('op-pv')?.open)player.play(key,true);
    if(prev!==defaults[key])setTimeout(()=>URL.revokeObjectURL(prev.src),1500);
  }
  async function boot(){
    render('正在读取本地配乐…');
    try{
      db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('beyond-judgment:music:'+location.pathname,1);
        req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'key'});
        req.onerror=req.onblocked=()=>reject(req.error);
        req.onsuccess=()=>resolve(req.result);
      });
      const saved=await transaction('readonly',store=>store.getAll());
      for(const row of saved)if(Object.hasOwn(defaults,row.key)&&row.blob instanceof Blob)replace(row.key,row);
    }catch{db=null}
    busy=false;render(db?'':'本次可播放，浏览器未开放本地存储。');startMenu();
  }
  function probe(file){
    return new Promise((resolve,reject)=>{
      const audio=new Audio(),url=URL.createObjectURL(file);
      let timer=setTimeout(()=>done(false),15000);
      function done(ok){
        clearTimeout(timer);audio.oncanplay=audio.onerror=null;
        audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);
        if(ok)resolve();else reject(new Error('无法读取音轨，请选择含声音的 MP4、MP3、M4A 或 WAV。'));
      }
      audio.onerror=()=>done(false);
      audio.oncanplay=()=>{
        if(!(audio.duration>0))return done(false);
        if(audio.audioTracks)return done(audio.audioTracks.length>0);
        if('mozHasAudio' in audio)return done(audio.mozHasAudio);
        if('webkitAudioDecodedByteCount' in audio && audio.webkitAudioDecodedByteCount===0){
          audio.oncanplay=null;
          clearTimeout(timer);
          timer=setTimeout(()=>done(audio.webkitAudioDecodedByteCount>0),450);
          audio.muted=true;
          audio.play().catch(()=>{});
          return;
        }
        done(true);
      };
      audio.preload='auto';audio.src=url;
    });
  }
  async function change(file){
    if(busy)return;
    const key=slot.value;
    busy=true;render(file?'正在检查音轨…':'正在恢复…');
    let message;
    try{
      let row=null;
      if(file){
        await probe(file);
        row={key,label:file.name.replace(/\.[^.]+$/,'')||file.name,blob:file.slice(0,file.size,file.type)};
      }
      try{
        await transaction('readwrite',store=>row?store.put(row):store.delete(key));
      }catch{
        if(row)row.session=true;
        else if(!tracks[key].session)throw new Error('无法移除本地记录，请稍后再试。');
      }
      replace(key,row);
      if(row&&!row.session)message=player.currentKey===key&&player.enabled?'已保存 · 当前场景循环播放':'已保存 · 启用音乐后进入该场景即可播放';
    }catch(e){message=e.message||'导入失败，已保留原曲。'}
    finally{busy=false;render(message)}
  }
  add.onclick=()=>pick.click();
  pick.onchange=()=>{const file=pick.files[0];pick.value='';if(file)change(file)};
  slot.onchange=()=>render();
  reset.onclick=()=>change(null);
  function startMenu(){
    if($('title-screen').classList.contains('hidden')||$('op-pv')?.open||!player.enabled)return;
    if(player.currentKey!=='home'||player.audio?.paused)player.play('home');
  }
  // 首次进入、重播结束、浏览器要求用户交互后再播放。
  window.addEventListener('DOMContentLoaded',()=>{
    $('op-pv')?.addEventListener('close',startMenu);
    document.addEventListener('click',startMenu);
    document.addEventListener('keydown',startMenu);
    boot();
  },{once:true});
}
