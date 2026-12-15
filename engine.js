/* ============================================================================
 * 《审判之外》12 章 × 4 线跨界互动视觉小说 - 核心状态机引擎 (engine.js)
 * 零后端 / 支持直接双击 index.html 本地运行 / 全 81 张实装二次元资产驱动
 * ============================================================================ */

(function () {
  'use strict';

  const DATA = window.GAME_DATA;
  const $ = (id) => document.getElementById(id);

  /* ==================== 1. Web Audio API 零依赖音效合成 ==================== */
  const SFX = {
    enabled: true,
    ctx: null,
    ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, type = 'sine', vol = 0.08, slideTo = null) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    },
    click() { this.tone(680, 0.06, 'triangle', 0.06, 420); },
    tick() { this.tone(1100, 0.04, 'square', 0.04, 880); },
    slash() { this.tone(920, 0.18, 'sawtooth', 0.09, 140); },
    alert() {
      this.tone(520, 0.14, 'sawtooth', 0.08, 360);
      setTimeout(() => this.tone(360, 0.18, 'sawtooth', 0.08, 220), 120);
    },
    shatter() {
      this.tone(1400, 0.12, 'sawtooth', 0.1, 240);
      setTimeout(() => this.tone(860, 0.16, 'triangle', 0.08, 120), 60);
    },
    stoneSlide() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      // 模拟粗粝石砖摩擦抽离 + 落地震响
      const dur = 1.35;
      const n = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) {
        const u = i / n;
        const env = Math.sin(u * Math.PI) * (0.65 + 0.35 * Math.sin(u * 38));
        d[i] = (Math.random() * 2 - 1) * env * 0.22;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(240, ctx.currentTime + 0.65);
      filt.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.65 + dur);
      filt.Q.value = 1.8;
      src.connect(filt);
      filt.connect(ctx.destination);
      src.start(ctx.currentTime + 0.65);
      setTimeout(() => this.tone(92, 0.32, 'sine', 0.18, 36), 2180);
    }
  };

  /* ==================== 1.5 背景音乐 BGM 淡入淡出控制器 ==================== */
  const BGM = {
    enabled: true,
    volume: 0.38,
    currentKey: null,
    audio: null,
    fadeTimer: null,
    themeMap: {
      p5: 'suspense',
      yuzu: 'daily',
      tomie: 'horror',
      dangan: 'climax',
      fate: 'climax'
    },
    playForTheme(theme, explicitKey = null) {
      const targetKey = explicitKey || this.themeMap[theme] || 'suspense';
      this.play(targetKey);
    },
    play(key,force=false) {
      if (!key || !DATA.bgmTracks || !DATA.bgmTracks[key]) return;
      if (!force && this.currentKey === key) {
        if (this.enabled && this.audio && this.audio.paused) {
          this.audio.play().catch(() => {});
        }
        return;
      }
      this.currentKey = key;
      const track = DATA.bgmTracks[key];
      if (this.fadingOut) {
        this.fadingOut.pause();
        this.fadingOut.removeAttribute('src');
      }
      const nextAudio = new Audio(track.src);
      nextAudio.loop = true;
      nextAudio.volume = 0;

      const oldAudio = this.audio;
      this.fadingOut = oldAudio;
      this.audio = nextAudio;
      clearInterval(this.fadeTimer);

      if (this.enabled) {
        nextAudio.play().catch(() => {});
      }

      let step = 0;
      const steps = 16;
      const startOldVol = oldAudio ? oldAudio.volume : 0;
      this.fadeTimer = setInterval(() => {
        step += 1;
        const ratio = step / steps;
        if (oldAudio) oldAudio.volume = Math.max(0, startOldVol * (1 - ratio));
        if (this.enabled && this.audio === nextAudio) {
          nextAudio.volume = Math.min(this.volume, this.volume * ratio);
        }
        if (step >= steps) {
          clearInterval(this.fadeTimer);
          if (oldAudio) {
            oldAudio.pause();
            oldAudio.removeAttribute('src');
            this.fadingOut = null;
          }
        }
      }, 45);
    },
    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled && this.fadingOut) this.fadingOut.pause();
      if (this.audio) {
        if (this.enabled) {
          this.audio.volume = this.volume;
          this.audio.play().catch(() => {});
        } else {
          this.audio.pause();
        }
      }
      return this.enabled;
    }
  };

  setupSoundtrack(DATA.bgmTracks, BGM);

  // 暂停标题页音乐，开场结束或跳过时只恢复原来正在播放的曲目。
  let pausedForOpening = null;
  window.addEventListener('opening-media', ({ detail: video }) => {
    if (video) {
      if (BGM.fadingOut) BGM.fadingOut.pause();
      pausedForOpening = BGM.audio && !BGM.audio.paused ? BGM.audio : null;
      if (pausedForOpening) pausedForOpening.pause();
      video.volume = Math.min(1, BGM.volume * 1.7);
      video.muted = !BGM.enabled;
    } else {
      if (BGM.enabled && pausedForOpening && pausedForOpening === BGM.audio) {
        pausedForOpening.play().catch(() => {});
      }
      pausedForOpening = null;
    }
  });

  /* ==================== 1.8 P3R（女神异闻录3 Reload）动效引擎 ==================== */
  const P3R = {
    fullMode: false,
    canvas: null,
    ctx: null,
    shards: [],
    rafId: null,
    init() {
      this.canvas = $('p3r-shatter-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      const resize = () => {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);

      // 启动 21st.dev Click Spark 高精度点击火花引擎
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ClickSparkFX.init();
    },
    ripple(x, y) {
      ClickSparkFX.burst(x, y);
    },
    shatter(ox = window.innerWidth * 0.5, oy = window.innerHeight * 0.5) {
      if (!this.ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const shatterTex = $('fx-asset-p3r-shatter');
      if (shatterTex) {
        shatterTex.classList.remove('hidden', 'shatter-flash');
        void shatterTex.offsetWidth;
        shatterTex.classList.add('shatter-flash');
        setTimeout(() => shatterTex.classList.add('hidden'), 640);
      }
      const palette = [
        'rgba(0, 210, 255, 0.72)',
        'rgba(124, 243, 255, 0.65)',
        'rgba(255, 255, 255, 0.82)',
        'rgba(7, 19, 36, 0.82)'
      ];
      this.shards = [];
      for (let i = 0; i < 34; i++) {
        const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.35;
        const speed = 6 + Math.random() * 18;
        const size = 24 + Math.random() * 68;
        const pts = [];
        const sides = Math.random() > 0.45 ? 3 : 4;
        for (let s = 0; s < sides; s++) {
          const a = (Math.PI * 2 * s) / sides + (Math.random() - 0.5) * 0.6;
          const r = size * (0.55 + Math.random() * 0.55);
          pts.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        this.shards.push({
          x: ox + (Math.random() - 0.5) * 180,
          y: oy + (Math.random() - 0.5) * 140,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.22,
          flip: Math.random() * Math.PI,
          vflip: 0.08 + Math.random() * 0.14,
          alpha: 1,
          color: palette[i % palette.length],
          pts
        });
      }
      cancelAnimationFrame(this.rafId);
      const tick = () => {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        let alive = 0;
        for (const s of this.shards) {
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.975;
          s.vy = s.vy * 0.975 + 0.32;
          s.rot += s.vrot;
          s.flip += s.vflip;
          s.alpha -= 0.022;
          if (s.alpha <= 0.01) continue;
          alive += 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, s.alpha);
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.scale(1, Math.cos(s.flip) * 0.75 + 0.25);
          ctx.beginPath();
          s.pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.closePath();
          ctx.fillStyle = s.color;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }
        if (alive > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
      };
      this.rafId = requestAnimationFrame(tick);
    },
    toggleMode() {
      applyPalette(this.fullMode ? 'crimson' : 'p3r');
      SFX.shatter();
    }
  };

  /* ==================== 1.85 21st.dev Click Spark 60fps 点击光刺与微星迸发 ==================== */
  const ClickSparkFX = {
    canvas: null,
    ctx: null,
    dpr: 1,
    sparks: [],
    stars: [],
    rings: [],
    trails: [],
    rafId: null,
    lastTrailTs: 0,
    init() {
      this.canvas = $('click-spark-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      const resize = () => {
        this.dpr = Math.min(2, window.devicePixelRatio || 1);
        this.canvas.width = Math.floor(window.innerWidth * this.dpr);
        this.canvas.height = Math.floor(window.innerHeight * this.dpr);
      };
      resize();
      window.addEventListener('resize', resize);

      window.addEventListener('pointerdown', (e) => {
        this.burst(e.clientX, e.clientY);
      });

      window.addEventListener('pointermove', (e) => {
        const now = performance.now();
        if (now - this.lastTrailTs < 24) return;
        this.lastTrailTs = now;
        const colors = this.getPalette();
        this.trails.push({
          x: e.clientX,
          y: e.clientY,
          r: 2.2,
          born: now,
          dur: 240,
          color: colors[1]
        });
        this.ensureLoop();
      });
    },
    getPalette() {
      const root = $('game-root');
      if (root && root.classList.contains('p3r-mode')) return ['#ffffff', '#00d2ff', '#ff005c'];
      const pal = root ? root.getAttribute('data-palette') : 'crimson';
      if (pal === 'amber') return ['#fff4e6', '#d97757', '#fbbf24'];
      if (pal === 'sage') return ['#ecfdf5', '#10b981', '#6ee7b7'];
      if (pal === 'mono') return ['#ffffff', '#d4d4d8', '#71717a'];
      return ['#ffffff', '#e60012', '#ffd166'];
    },
    burst(x, y) {
      if (!this.ctx) return;
      const now = performance.now();
      const colors = this.getPalette();

      // 1. 10 道锐利放射光刺（React Bits Click Spark 核心算法）
      const count = 10;
      const baseRot = Math.random() * Math.PI * 2;
      for (let i = 0; i < count; i++) {
        const angle = baseRot + (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        this.sparks.push({
          x, y, angle,
          born: now,
          dur: 340 + Math.random() * 120,
          radius: 36 + Math.random() * 18,
          len: 13 + Math.random() * 7,
          color: colors[i % colors.length]
        });
      }

      // 2. 6 颗细碎菱形星芒微粒（带轻重力抛物线）
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.8 + Math.random() * 3.4;
        this.stars.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 1.1,
          size: 2.2 + Math.random() * 2.4,
          born: now,
          dur: 420 + Math.random() * 140,
          color: colors[(i + 1) % colors.length]
        });
      }

      // 3. 1 道极细玻璃高光冲击环
      this.rings.push({
        x, y,
        born: now,
        dur: 380,
        maxR: 34,
        color: colors[1]
      });

      this.ensureLoop();
    },
    ensureLoop() {
      if (this.rafId) return;
      const tick = (ts) => {
        const ctx = this.ctx;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        // 渲染轻盈鼠标流光尾迹
        for (let i = this.trails.length - 1; i >= 0; i--) {
          const tr = this.trails[i];
          const p = Math.max(0, ts - tr.born) / tr.dur;
          if (p >= 1) { this.trails.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = (1 - p) * 0.42;
          ctx.fillStyle = tr.color;
          ctx.beginPath();
          ctx.arc(tr.x, tr.y, tr.r * (1 - p * 0.6), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 渲染玻璃极细冲击环
        for (let i = this.rings.length - 1; i >= 0; i--) {
          const rg = this.rings[i];
          const p = Math.max(0, ts - rg.born) / rg.dur;
          if (p >= 1) { this.rings.splice(i, 1); continue; }
          const ease = 1 - Math.pow(1 - p, 3);
          ctx.save();
          ctx.globalAlpha = (1 - p) * 0.72;
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = 1.6 * (1 - p * 0.6);
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, 4 + rg.maxR * ease, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 渲染放射状 Click Spark 光刺
        ctx.lineCap = 'round';
        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const s = this.sparks[i];
          const p = Math.max(0, ts - s.born) / s.dur;
          if (p >= 1) { this.sparks.splice(i, 1); continue; }
          const ease = 1 - Math.pow(1 - p, 3);
          const dist = s.radius * ease;
          const lineLen = s.len * (1 - ease);
          const x1 = s.x + Math.cos(s.angle) * dist;
          const y1 = s.y + Math.sin(s.angle) * dist;
          const x2 = s.x + Math.cos(s.angle) * (dist + lineLen);
          const y2 = s.y + Math.sin(s.angle) * (dist + lineLen);

          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p * 0.9);
          ctx.strokeStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = 8;
          ctx.lineWidth = 2.1 * (1 - p * 0.5);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();
        }

        // 渲染菱形星芒微粒
        for (let i = this.stars.length - 1; i >= 0; i--) {
          const st = this.stars[i];
          const p = Math.max(0, ts - st.born) / st.dur;
          if (p >= 1) { this.stars.splice(i, 1); continue; }
          st.x += st.vx;
          st.y += st.vy;
          st.vy += 0.08;
          st.vx *= 0.96;
          const sz = st.size * (1 - p * 0.55);
          ctx.save();
          ctx.globalAlpha = 1 - p;
          ctx.translate(st.x, st.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = st.color;
          ctx.shadowColor = st.color;
          ctx.shadowBlur = 6;
          ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }

        if (this.sparks.length || this.stars.length || this.rings.length || this.trails.length) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }
  };

  /* ==================== 2. 全局游戏状态 ==================== */
  const STORAGE_KEY = 'shinpan_no_soto_save_v2';
  const loadPersistent = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (_) {
      return {};
    }
  };
  const savePersistent = (patch) => {
    try {
      const cur = loadPersistent();
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...cur, ...patch }));
    } catch (_) {}
  };

  const STATE = {
    chapterId: 'ch00_op',
    lineIndex: 0,
    stats: { san: 100, suspicion: 0, obsession: 0, ryuk: 50 },
    flags: { chosenTomie: 'grey' },
    activeBgSlot: 'a',
    currentBgUrl: '',
    typingTimer: null,
    isTyping: false,
    fullLineText: '',
    awaitingChoice: false,
    activeMiniGame: null,
    activeEgg: null,
    playedLineEggs: new Set(),
    currentEnding: null,
    // 第 5 章实验状态
    expClones: 2,
    expTried: new Set(),
    // 第 10 章笔记填写状态
    dnSelected: { target: null, fire: null, after: null },
    // 第 11 章言弹对质状态
    bullet: {
      waveIdx: 0,
      score: 0,
      hp: 3,
      loadedClue: null,
      spawnTimer: null,
      activeItems: []
    }
  };

  const THEME_LABELS = {
    p5: 'P5 // 红黑审判',
    yuzu: 'YUZU // 暖光日常',
    tomie: 'TOMIE // 黑白网点',
    dangan: 'DANGAN // 言弹处刑',
    fate: 'FATE // 绯红裁决'
  };

  /* ==================== 3. 基础渲染工具 ==================== */
  function setTheme(theme, explicitBgm = null) {
    const t = theme || 'p5';
    $('game-root').setAttribute('data-theme', t);
    $('hud-theme-label').textContent = THEME_LABELS[t] || THEME_LABELS.p5;
    BGM.playForTheme(t, explicitBgm);
  }

  function updateHudStats() {
    STATE.stats.san = Math.max(0, Math.min(100, STATE.stats.san));
    STATE.stats.suspicion = Math.max(0, Math.min(100, STATE.stats.suspicion));
    STATE.stats.obsession = Math.max(0, Math.min(100, STATE.stats.obsession));
    STATE.stats.ryuk = Math.max(0, Math.min(100, STATE.stats.ryuk));
    $('hud-san').textContent = STATE.stats.san;
    $('hud-suspicion').textContent = STATE.stats.suspicion;
    $('hud-obsession').textContent = STATE.stats.obsession;
    $('hud-ryuk').textContent = STATE.stats.ryuk;
    if ($('bar-san')) $('bar-san').style.width = `${STATE.stats.san}%`;
    if ($('bar-suspicion')) $('bar-suspicion').style.width = `${STATE.stats.suspicion}%`;
    if ($('bar-obsession')) $('bar-obsession').style.width = `${STATE.stats.obsession}%`;
    if ($('bar-ryuk')) $('bar-ryuk').style.width = `${STATE.stats.ryuk}%`;
  }

  function applyDelta(delta) {
    if (!delta) return;
    if (typeof delta.san === 'number') STATE.stats.san += delta.san;
    if (typeof delta.suspicion === 'number') STATE.stats.suspicion += delta.suspicion;
    if (typeof delta.obsession === 'number') STATE.stats.obsession += delta.obsession;
    if (typeof delta.ryuk === 'number') STATE.stats.ryuk += delta.ryuk;
    updateHudStats();
  }

  function setBackground(bgKey) {
    const url = DATA.backgrounds[bgKey];
    if (!url || url === STATE.currentBgUrl) return;
    STATE.currentBgUrl = url;
    const nextSlot = STATE.activeBgSlot === 'a' ? 'b' : 'a';
    const nextImg = $(nextSlot === 'a' ? 'bg-img-a' : 'bg-img-b');
    const prevImg = $(STATE.activeBgSlot === 'a' ? 'bg-img-a' : 'bg-img-b');
    nextImg.src = url;
    nextImg.classList.remove('film-push');
    void nextImg.offsetWidth;
    nextImg.classList.add('active', 'film-push');
    prevImg.classList.remove('active', 'film-push');
    STATE.activeBgSlot = nextSlot;
  }

  function setCG(cgKey) {
    const layer = $('cg-layer');
    if (!cgKey || !DATA.cgs[cgKey]) {
      layer.classList.add('hidden');
      return;
    }
    const cg = DATA.cgs[cgKey];
    $('cg-img').src = cg.src;
    $('cg-caption').textContent = cg.title;
    layer.classList.remove('hidden');
  }

  function clearAllFx() {
    clearCutIn();
    [
      'fx-asset-rain', 'fx-asset-fire', 'fx-asset-police', 'fx-asset-cctv',
      'fx-asset-aura', 'fx-asset-apple-burst', 'fx-asset-knife',
      'fx-asset-embers', 'fx-asset-rain-glass', 'fx-asset-feathers',
      'fx-asset-halftone-frame', 'fx-asset-rebirth-veins',
      'fx-prop-watch', 'fx-prop-note', 'fx-prop-deathnote',
      'fx-prop-door', 'fx-prop-brick', 'fx-prop-ryuk', 'fx-apple-particles'
    ].forEach((id) => $(id).classList.add('hidden'));
    $('fx-apple-particles').innerHTML = '';
  }

  function applyFxList(fxList) {
    clearAllFx();
    if (!fxList || !fxList.length) return;
    const map = {
      rain: 'fx-asset-rain',
      fire: 'fx-asset-fire',
      police_light: 'fx-asset-police',
      cctv_frame: 'fx-asset-cctv',
      aura_red_green: 'fx-asset-aura',
      apple_burst: 'fx-asset-apple-burst',
      knife_glint: 'fx-asset-knife',
      embers_overlay: 'fx-asset-embers',
      rain_glass: 'fx-asset-rain-glass',
      black_feathers: 'fx-asset-feathers',
      halftone_frame: 'fx-asset-halftone-frame',
      rebirth_veins: 'fx-asset-rebirth-veins',
      watch: 'fx-prop-watch',
      note_paper: 'fx-prop-note',
      deathnote_open: 'fx-prop-deathnote',
      door_slot: 'fx-prop-door',
      brick_wall: 'fx-prop-brick',
      ryuk_shadow: 'fx-prop-ryuk'
    };
    fxList.forEach((key) => {
      if (key === 'apple') {
        spawnAppleParticles();
      } else if (key === 'brick_wall') {
        const brickEl = $('fx-prop-brick');
        // 强制重置石墙抽砖关键帧，确保每次进入都从第 0 帧播放
        const stage = brickEl.querySelector('.brick-cinema-stage');
        if (stage) {
          const cloned = stage.cloneNode(true);
          stage.replaceWith(cloned);
        }
        brickEl.classList.remove('hidden');
        SFX.stoneSlide();
      } else if (map[key]) {
        $(map[key]).classList.remove('hidden');
      }
    });
  }

  function spawnAppleParticles() {
    const container = $('fx-apple-particles');
    container.innerHTML = '';
    container.classList.remove('hidden');
    for (let i = 0; i < 8; i++) {
      const img = document.createElement('img');
      img.src = DATA.fxAssets.apple;
      img.className = 'apple-drop';
      img.style.left = `${8 + i * 11 + Math.random() * 6}%`;
      img.style.animationDuration = `${3.2 + Math.random() * 2.4}s`;
      img.style.animationDelay = `${Math.random() * 1.8}s`;
      container.appendChild(img);
    }
  }

  function triggerFlashAndShake(doShake = false) {
    const flash = $('fx-flash');
    flash.classList.remove('flash-go');
    void flash.offsetWidth;
    flash.classList.add('flash-go');
    if (doShake) {
      const root = $('game-root');
      root.classList.remove('screen-shake');
      void root.offsetWidth;
      root.classList.add('screen-shake');
    }
  }

  let cutInTimer;
  function clearCutIn() {
    clearTimeout(cutInTimer);
    $('fx-cutin').classList.add('hidden');
  }

  function showCutIn(sub, title, duration = 1250, cutinKey = null) {
    const preset = cutinKey && DATA.cutins && DATA.cutins[cutinKey];
    $('cutin-sub').textContent = sub || (preset ? preset.sub : "NO, THAT'S WRONG!");
    $('cutin-title').textContent = title || (preset ? preset.title : '那是谎言！');
    const imgEl = $('cutin-img');
    if (imgEl) {
      if (preset && preset.src) {
        imgEl.src = preset.src;
        imgEl.classList.remove('hidden');
      } else {
        imgEl.classList.add('hidden');
      }
    }
    const el = $('fx-cutin');
    el.classList.remove('hidden');
    SFX.shatter();
    P3R.shatter();
    triggerFlashAndShake(true);
    cutInTimer = setTimeout(clearCutIn, duration);
  }

  function renderPortraits(portraits, speakerId, anim) {
    const slots = ['left', 'center', 'right'];
    slots.forEach((pos) => {
      const el = $(`slot-${pos}`);
      el.className = `portrait-slot slot-${pos}`;
      const spec = portraits && portraits[pos];
      if (!spec) {
        el.innerHTML = '';
        return;
      }
      const charDef = DATA.characters[spec.char];
      const spriteUrl = charDef && charDef.sprites[spec.expr];
      if (!spriteUrl) {
        el.innerHTML = '';
        return;
      }
      if (el.firstElementChild?.getAttribute('src') !== spriteUrl) {
        el.innerHTML = `<img class="portrait-img" src="${spriteUrl}" alt="${charDef.name}" />`;
      }
      if (speakerId && speakerId !== 'narrator') {
        if (spec.char === speakerId) {
          el.classList.add('speaking');
          if (anim === 'shake') el.classList.add('anim-shake');
        } else {
          el.classList.add('dimmed');
        }
      }
    });
  }

  function setChibi(chibiSpec) {
    const box = $('chibi-box');
    if (!chibiSpec) {
      box.classList.add('hidden');
      return;
    }
    const charDef = DATA.characters[chibiSpec.char];
    if (!charDef || !charDef.chibi) {
      box.classList.add('hidden');
      return;
    }
    $('chibi-avatar-img').src = charDef.chibi;
    $('chibi-name').textContent = charDef.name;
    $('chibi-mood').textContent = chibiSpec.mood || '';
    box.classList.remove('hidden');
  }

  function hideAllLayers() {
    Judgment.cancel();
    Rebuttal.cancel();
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    $('dialogue-ui').classList.add('hidden');
    $('choice-overlay').classList.add('hidden');
    ChoiceSphere.stop();
    $('experiment-ui').classList.add('hidden');
    $('deathnote-ui').classList.add('hidden');
    $('bullet-ui').classList.add('hidden');
    $('dangan-crosshair').classList.add('hidden');
    $('chibi-box').classList.add('hidden');
    $('cg-layer').classList.add('hidden');
    renderPortraits(null, null, null);
    CursorSpotlight.setActive(false);
    DeductionMarquee.hide();
    clearAllFx();
    stopBulletLoop();
  }

  /* ==================== 4. 章节切换（Villa Film 电影级推镜转场）与对话引擎 ==================== */
  let filmTransitionCleanup = null;

  function getChapterPreviewImage(chapterId) {
    const chap = DATA.chapters[chapterId];
    if (!chap) return 'assets/cg_00_op.jpg';
    const cgLine = chap.lines.find((l) => l.cg && DATA.cgs[l.cg]);
    if (cgLine) return DATA.cgs[cgLine.cg].src;
    const bgLine = chap.lines.find((l) => l.bg && DATA.backgrounds[l.bg]);
    return bgLine ? DATA.backgrounds[bgLine.bg] : 'assets/cg_00_op.jpg';
  }

  function showChapterCard(meta, onDone, chapterId) {
    if (filmTransitionCleanup) filmTransitionCleanup();

    const card = $('chapter-card');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const portal = $('film-portal');
    const portalImg = $('film-portal-img');
    const inner = $('chapter-card-inner');
    const fill = $('film-scrub-fill');
    const topBar = card.querySelector('.film-letterbox.top');
    const botBar = card.querySelector('.film-letterbox.bottom');

    $('cc-num').textContent = meta.num;
    $('cc-title').textContent = meta.title;
    $('cc-sub').textContent = meta.sub;
    portalImg.src = getChapterPreviewImage(chapterId);

    card.classList.remove('hidden');
    SFX.slash();
    P3R.shatter();

    let progress = 0;
    let finished = false;
    let rafId = null;
    let lastTs = performance.now();

    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      card.removeEventListener('click', onClick);
      filmTransitionCleanup = null;
      card.classList.add('hidden');
      if (onDone) onDone();
    };

    const onWheel = (e) => {
      progress = Math.min(1, progress + Math.abs(e.deltaY) * 0.0014);
    };
    const onClick = () => {
      progress = Math.max(progress, 0.88);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    card.addEventListener('click', onClick);
    filmTransitionCleanup = finish;

    const renderFrame = (ts) => {
      const dt = Math.min(50, ts - lastTs);
      lastTs = ts;
      progress = Math.min(1, progress + dt / 1920);

      // 三次缓动让画幅平滑展开
      const ease = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      const hInset = Math.max(0, 20 * (1 - ease));
      portal.style.clipPath = still ? 'none' : `polygon(${hInset*1.12}% 0,100% 0,100% 100%,${hInset*.38}% 100%)`;

      const imgScale = 1.16 - 0.16 * ease;
      portalImg.style.transform = still ? 'none' : `scale(${imgScale.toFixed(3)})`;

      // 后半段收起电影黑边与标题文字
      const outPhase = Math.max(0, (progress - 0.55) / 0.45);
      if (topBar) topBar.style.transform = `translateY(${(-outPhase * 100).toFixed(1)}%)`;
      if (botBar) botBar.style.transform = `translateY(${(outPhase * 100).toFixed(1)}%)`;

      inner.style.opacity = `${Math.max(0, 1 - outPhase * 1.35).toFixed(3)}`;
      inner.style.transform = `translateY(${(-outPhase * 28).toFixed(1)}px) scale(${(1 + outPhase * 0.06).toFixed(3)})`;
      inner.style.filter = `blur(${(outPhase * 8).toFixed(1)}px)`;

      fill.style.width = `${(progress * 100).toFixed(1)}%`;

      if (progress >= 1) {
        finish();
      } else {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
  }

  function startChapter(chapterId, skipCard = false) {
    const chap = DATA.chapters[chapterId];
    if (!chap) return;
    hideAllLayers();
    STATE.chapterId = chapterId;
    if (BGM.currentKey === 'home') BGM.playForTheme(chap.lines[0].theme, chap.lines[0].bgm);
    STATE.lineIndex = 0;
    STATE.awaitingChoice = false;
    STATE.activeMiniGame = null;
    STATE.activeEgg = null;
    STATE.playedLineEggs.clear();

    $('top-hud').classList.remove('hidden');
    $('hud-chapter').textContent = chap.meta.num;
    $('hud-scene-title').textContent = chap.meta.title;
    updateP3RCalendarHud(chapterId);
    Tide.chapter(chapterId);
    const isSpotChapter = ['ch01_meet', 'ch02_clue', 'ch06_visit', 'ch11_confront'].includes(chapterId);
    $('row-spotlight-switch').classList.toggle('hidden', !isSpotChapter);
    CursorSpotlight.prepareChapter(chapterId);
    updateHudStats();

    const begin = () => {
      $('dialogue-ui').classList.remove('hidden');
      renderCurrentLine();
    };

    if (skipCard) begin();
    else if (LeWittTransition.hasPreset(chapterId)) LeWittTransition.play(chapterId, begin);
    else if (RibbonTransition.hasPreset(chapterId)) RibbonTransition.play(chapterId, chap.meta, begin);
    else if (DrosteTransition.hasPreset(chapterId)) DrosteTransition.play(chapterId, chap.meta, begin);
    else showChapterCard(chap.meta, begin, chapterId);
  }

  function typeText(text) {
    clearTimeout(STATE.typingTimer);
    STATE.fullLineText = text;
    STATE.isTyping = true;
    const el = $('dialogue-text');
    el.textContent = '';
    $('dialogue-next-hint').classList.add('writing');
    let i = 0;
    const step = () => {
      if (i >= text.length) {
        STATE.isTyping = false;
        $('dialogue-next-hint').classList.remove('writing');
        return;
      }
      const ch = text[i++];
      el.textContent += ch;
      const delay = '，。！？…—\n'.includes(ch) ? 95 : 22;
      STATE.typingTimer = setTimeout(step, delay);
    };
    step();
  }

  function finishTypingImmediately() {
    clearTimeout(STATE.typingTimer);
    $('dialogue-next-hint').classList.remove('writing');
    $('dialogue-text').textContent = STATE.fullLineText;
    STATE.isTyping = false;
  }

  function renderCurrentLine(afterScene = false) {
    const chap = DATA.chapters[STATE.chapterId];
    if (!chap) return;
    const line = chap.lines[STATE.lineIndex];
    if (!line) return;

    // 戏剧性揭示先于台词，动画结束或跳过后再启动打字和原有分支。
    if (line.scene && !afterScene) {
      const id = STATE.chapterId, at = STATE.lineIndex;
      clearTimeout(STATE.typingTimer);
      STATE.isTyping = false;
      DeductionMarquee.hide();
      $('dialogue-ui').classList.add('hidden');
      Judgment.play(line.scene, SFX, () => {
        if (STATE.chapterId !== id || STATE.lineIndex !== at) return;
        $('dialogue-ui').classList.remove('hidden');
        renderCurrentLine(true);
      });
      return;
    }

    // 第 9 章 SAN 检定：若 SAN < 30 且硫克兴致 < 40，直接坠入沉沦线结局 C
    if (line.checkSanTrap && STATE.stats.san < 30 && STATE.stats.ryuk < 40) {
      showEnding('end_c');
      return;
    }

    if (line.theme || line.bgm) setTheme(line.theme || $('game-root').getAttribute('data-theme'), line.bgm || null);
    if (line.bg) setBackground(line.bg);
    setCG(line.cg ?? null);
    applyFxList(line.fx || []);
    setChibi(line.chibi || null);

    if (line.sfx && SFX[line.sfx]) SFX[line.sfx]();
    if (line.cutin && DATA.cutins && DATA.cutins[line.cutin]) {
      const c = DATA.cutins[line.cutin];
      showCutIn(c.sub, c.title, 1050, line.cutin);
    }
    if (line.anim === 'shake') triggerFlashAndShake(true);

    // CG 与立绘可以同时出现在剧本中。立绘始终在插画和环境特效前方。
    renderPortraits(line.portraits || {}, line.speaker, line.anim);

    const charDef = DATA.characters[line.speaker] || DATA.characters.narrator;
    $('speaker-code').textContent = charDef.code;
    $('speaker-name').textContent = charDef.name;
    $('speaker-tag').style.setProperty('--char-accent', line.speaker === 'narrator' ? '#9bb0d0' : charDef.color);

    // 触发新版高精对话框玻璃扫光动画
    const dlgBox = $('dialogue-box');
    dlgBox.classList.remove('line-sweep');
    void dlgBox.offsetWidth;
    dlgBox.classList.add('line-sweep');

    Tide.line(line.speaker, STATE.lineIndex, chap.lines.length);
    typeText(line.text);

    // 内心独白（以“（”开头）自动浮现顶部轻量化推演跑马灯
    const isInnerThought = typeof line.text === 'string' && line.text.trim().startsWith('（');
    DeductionMarquee.setSubtle(isInnerThought);

    // 暗夜剧情节点自动开启对话内聚光灯探照彩蛋
    if (line.autoSpotlight) {
      CursorSpotlight.setActive(true);
    }

    // 若当前句包含分支选项，延后一小会儿显示或在点击后显示
    STATE.awaitingChoice = false;
    $('choice-overlay').classList.add('hidden');
    ChoiceSphere.stop();
  }

  /* ==================== 4.5 Closing Tiles Sphere（特殊分支 3D 球面图块控制器） ==================== */
  const ChoiceSphere = {
    built: false,
    rafId: null,
    rotY: 0,
    rotX: -10,
    speed: 0.28,
    targetSpeed: 0.28,
    dragging: false,
    lastX: 0,
    lastY: 0,
    build() {
      if (this.built) return;
      const pivot = $('choice-sphere-pivot');
      const stage = $('choice-sphere-stage');
      if (!pivot || !stage) return;
      this.built = true;

      const imgs = [
        ...Object.values(DATA.cgs).map((c) => c.src),
        DATA.backgrounds.rain_alley,
        DATA.backgrounds.riverbank_sunset,
        DATA.backgrounds.factory_hall,
        DATA.backgrounds.l_monitor_room,
        DATA.backgrounds.room_fire,
        DATA.backgrounds.interrogation,
        DATA.backgrounds.prison_cell,
        DATA.backgrounds.park_bench_morning,
        DATA.backgrounds.night_city
      ].slice(0, 26);

      const total = imgs.length;
      const radius = Math.min(340, Math.max(240, window.innerWidth * 0.28));
      pivot.innerHTML = '';

      imgs.forEach((src, i) => {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / total);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const latDeg = (phi * 180) / Math.PI - 90;
        const lonDeg = (theta * 180) / Math.PI;

        const tile = document.createElement('div');
        tile.className = 'sphere-tile';
        tile.style.transform = `rotateY(${lonDeg.toFixed(1)}deg) rotateX(${latDeg.toFixed(1)}deg) translateZ(${radius.toFixed(0)}px)`;
        tile.innerHTML = `<img src="${src}" alt="" loading="lazy" />`;
        pivot.appendChild(tile);
      });

      // 支持拖拽手动旋转 3D 记忆球体
      stage.addEventListener('pointerdown', (e) => {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      });
      window.addEventListener('pointermove', (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.rotY += dx * 0.35;
        this.rotX = Math.max(-45, Math.min(45, this.rotX - dy * 0.25));
      });
      window.addEventListener('pointerup', () => { this.dragging = false; });
    },
    start() {
      this.build();
      const stage = $('choice-sphere-stage');
      const pivot = $('choice-sphere-pivot');
      if (!stage || !pivot) return;
      stage.classList.remove('imploding');
      this.targetSpeed = 0.28;
      cancelAnimationFrame(this.rafId);
      const loop = () => {
        this.speed += (this.targetSpeed - this.speed) * 0.08;
        if (!this.dragging) this.rotY += this.speed;
        pivot.style.transform = `rotateX(${this.rotX.toFixed(2)}deg) rotateY(${this.rotY.toFixed(2)}deg)`;
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    },
    boost(on) {
      this.targetSpeed = on ? 1.15 : 0.28;
    },
    implode() {
      const stage = $('choice-sphere-stage');
      this.targetSpeed = 3.2;
      if (stage) stage.classList.add('imploding');
    },
    stop() {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
      this.dragging = false;
    }
  };

  function showChoices(choices) {
    STATE.awaitingChoice = true;
    const list = $('choice-list');
    list.innerHTML = '';

    const isMajor = ['ch03_verify', 'ch06_visit', 'ch07_revisit', 'ch08_enter', 'ch09_pawn'].includes(STATE.chapterId);
    $('choice-header').textContent = isMajor ? 'FATE   /   关键抉择' : 'DECISION   /   命运分歧';

    choices.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<span class="choice-idx">0${idx + 1}</span><span>${c.label}</span>`;

      // 悬停加速球体 + 鼠标追踪光斑
      btn.addEventListener('mouseenter', () => ChoiceSphere.boost(true));
      btn.addEventListener('mouseleave', () => ChoiceSphere.boost(false));
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        btn.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        SFX.slash();
        P3R.shatter(e.clientX, e.clientY);
        ChoiceSphere.implode();
        for (const option of list.children) option.disabled=true;
        applyDelta(c.delta);
        if (c.setFlag) Object.assign(STATE.flags, c.setFlag);
        setTimeout(() => {
          STATE.awaitingChoice = false;
          $('choice-overlay').classList.add('hidden');
          ChoiceSphere.stop();
          if (typeof c.nextIndex === 'number') {
            STATE.lineIndex = c.nextIndex;
            renderCurrentLine();
          } else {
            advanceLine(true);
          }
        }, 280);
      });
      list.appendChild(btn);
    });
    $('choice-overlay').classList.remove('hidden');
    ChoiceSphere.start();
  }

  function launchStoryEgg(eggKey) {
    STATE.activeEgg = eggKey;
    const map = {
      bloom: BloomGarden,
      frost: FrostGlassEgg,
      droste: DrosteTunnelEgg,
      blueprint: BlueprintLogoEgg,
      fiber: FiberOpticEgg,
      moire: MoireWordEgg
    };
    const mod = map[eggKey];
    if (mod && typeof mod.open === 'function') {
      mod.open();
    } else {
      STATE.activeEgg = null;
      advanceLine(true);
    }
  }

  function onStoryEggClosed() {
    if (!STATE.activeEgg) return;
    STATE.activeEgg = null;
    advanceLine(true);
  }

  function advanceLine(fromChoice = false) {
    if (Judgment.busy || STATE.activeMiniGame || STATE.awaitingChoice || STATE.activeEgg) return;
    if (STATE.isTyping) {
      finishTypingImmediately();
      return;
    }

    const chap = DATA.chapters[STATE.chapterId];
    const line = chap && chap.lines[STATE.lineIndex];
    if (!line) return;

    // 剧情内置彩蛋触发（每句仅在首次推进时触发，关闭彩蛋后无缝衔接下一句/下一章）
    const lineKey = `${STATE.chapterId}:${STATE.lineIndex}`;
    if (line.triggerEgg && !STATE.playedLineEggs.has(lineKey)) {
      STATE.playedLineEggs.add(lineKey);
      launchStoryEgg(line.triggerEgg);
      return;
    }

    if (!fromChoice && line.choices && line.choices.length) {
      showChoices(line.choices);
      return;
    }

    if (line.triggerMiniGame) {
      launchMiniGame(line.triggerMiniGame);
      return;
    }

    if (line.forceEnding) {
      showEnding(line.forceEnding);
      return;
    }

    if (line.resolveEnding) {
      resolveFinalEnding();
      return;
    }

    if (line.nextChapter) {
      startChapter(line.nextChapter);
      return;
    }

    if (typeof line.jumpIndex === 'number') {
      STATE.lineIndex = line.jumpIndex;
      renderCurrentLine();
      return;
    }

    if (STATE.lineIndex + 1 < chap.lines.length) {
      STATE.lineIndex += 1;
      renderCurrentLine();
    }
  }

  function resolveFinalEnding() {
    const { san, suspicion, ryuk } = STATE.stats;
    if (san < 30) {
      showEnding('end_c');
    } else if (suspicion >= 70) {
      showEnding('end_b');
    } else if (ryuk >= 80 && suspicion < 40) {
      showEnding('end_a2');
    } else {
      showEnding('end_a1');
    }
  }

  /* ==================== 5. 三大互动小游戏（接入思考推演跑马灯转场） ==================== */
  function launchMiniGame(kind) {
    STATE.activeMiniGame = kind;
    $('dialogue-ui').classList.add('hidden');
    if (kind === 'bullet') {
      DeductionMarquee.hide();
      Rebuttal.play({type:'challenge', sound:SFX, done:startBulletGame});
      return;
    }
    const labels = {
      experiment: 'DEDUCTION // 废弃厂房死因推演启动',
      deathnote: 'DEDUCTION // 死亡笔记因果律编排'
    };
    DeductionMarquee.flashTransition(labels[kind] || 'DEDUCTION // 思维推演中…', () => {
      if (kind === 'experiment') startExperimentGame();
      else if (kind === 'deathnote') startDeathNotePuzzle();
    });
  }

  /* --- 小游戏 1：第 5 章 废弃厂房实验台 --- */
  function startExperimentGame() {
    const cfg = DATA.experimentGame;
    STATE.expClones = 2;
    STATE.expTried = new Set();
    $('exp-title').textContent = cfg.title;
    $('exp-desc').textContent = cfg.desc;
    $('exp-clone-count').textContent = `× ${STATE.expClones}`;
    $('exp-log').textContent = '请选择一种死因写入死亡笔记，观察川上富江的反应。';
    $('btn-exp-continue').classList.add('hidden');

    const grid = $('exp-grid');
    grid.innerHTML = '';
    cfg.methods.forEach((m) => {
      const btn = document.createElement('button');
      btn.className = 'exp-card';
      btn.innerHTML = `<div class="exp-card-tag">${m.tag}</div><div class="exp-card-name">${m.name}</div><div class="exp-card-desc">${m.desc}</div>`;
      btn.addEventListener('click', () => {
        if (Judgment.busy || STATE.expTried.has(m.id)) return;
        STATE.expTried.add(m.id);
        applyDelta(m.delta);
        $('exp-log').textContent = m.log;
        if (m.success) {
          btn.classList.add('tried-ok');
          $('fx-asset-fire').classList.remove('hidden');
          $('btn-exp-continue').classList.remove('hidden');
        } else {
          btn.classList.add('tried-fail');
          STATE.expClones += 1;
          $('exp-clone-count').textContent = `× ${STATE.expClones}`;
        }
        Judgment.play('lab_' + m.id, SFX, null, { count: STATE.expClones });
      });
      grid.appendChild(btn);
    });

    $('experiment-ui').classList.remove('hidden');
  }

  /* --- 小游戏 2：第 10 章 死亡笔记精密填写 --- */
  function startDeathNotePuzzle() {
    const cfg = DATA.deathNotePuzzle;
    STATE.dnSelected = { target: null, fire: null, after: null };
    $('dn-title').textContent = cfg.title;
    $('dn-desc').textContent = cfg.desc;
    $('dn-log').textContent = '请依次选择 3 项条款，再点击【落笔执行计划】。';
    $('dn-written-lines').textContent = '（死亡笔记空白页等待填写……）';

    const slotsEl = $('dn-slots');
    slotsEl.innerHTML = '';
    cfg.slots.forEach((slot) => {
      const group = document.createElement('div');
      group.className = 'dn-slot-group';
      group.innerHTML = `<label>${slot.label}</label>`;
      const row = document.createElement('div');
      row.className = 'dn-opt-row';
      slot.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.className = 'dn-opt-btn';
        btn.textContent = opt.text;
        btn.addEventListener('click', () => {
          SFX.tick();
          row.querySelectorAll('.dn-opt-btn').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          STATE.dnSelected[slot.id] = opt;
          updateDnPreview();
        });
        row.appendChild(btn);
      });
      group.appendChild(row);
      slotsEl.appendChild(group);
    });

    $('deathnote-ui').classList.remove('hidden');
  }

  function updateDnPreview() {
    const parts = [];
    ['target', 'fire', 'after'].forEach((k, idx) => {
      if (STATE.dnSelected[k]) parts.push(`${idx + 1}. ${STATE.dnSelected[k].text}`);
    });
    $('dn-written-lines').innerHTML = parts.length ? parts.join('<br>') : '（死亡笔记空白页等待填写……）';
  }

  function submitDeathNotePuzzle() {
    const { target, fire, after } = STATE.dnSelected;
    if (!target || !fire || !after) {
      $('dn-log').textContent = '请先把三个条款全部选齐再落笔！';
      SFX.alert();
      return;
    }
    const wrong = [target, fire, after].find((o) => !o.correct);
    if (wrong) {
      $('dn-log').textContent = `❌ 推演存在漏洞：${wrong.hint}`;
      applyDelta({ suspicion: 4 });
      SFX.alert();
      triggerFlashAndShake(true);
      return;
    }
    SFX.slash();
    applyDelta({ ryuk: 10 });
    $('deathnote-ui').classList.add('hidden');
    STATE.activeMiniGame = null;
    $('dialogue-ui').classList.remove('hidden');
    STATE.lineIndex += 1;
    renderCurrentLine();
  }

  /* --- 小游戏 3：第 11 章《弹丸论破》审讯室红黑言弹反击 --- */
  function startBulletGame() {
    setTheme('dangan');
    STATE.bullet.waveIdx = 0;
    STATE.bullet.score = 0;
    STATE.bullet.hp = 3;
    STATE.bullet.loadedClue = null;
    $('bullet-hint').textContent = '先选线索，再点击红色证言。';
    $('bullet-score').textContent = '0';
    $('bullet-hp').textContent = '3';
    $('loaded-clue-name').textContent = '未装填（请点击下方卡牌）';
    $('crosshair-label').textContent = 'LOAD CLUE';

    const fan = $('clue-card-fan');
    fan.innerHTML = '';
    DATA.bulletGame.clues.forEach((clue) => {
      const btn = document.createElement('button');
      btn.className = 'clue-card';
      btn.dataset.clueId = clue.id;
      btn.innerHTML = `<div class="clue-card-title">✒ ${clue.name}</div><div class="clue-card-desc">${clue.desc}</div>`;
      btn.addEventListener('click', () => {
        SFX.click();
        STATE.bullet.loadedClue = clue;
        Rebuttal.load(btn, $('loaded-clue-name'), SFX);
        fan.querySelectorAll('.clue-card').forEach((b) => b.classList.remove('loaded'));
        btn.classList.add('loaded');
        $('loaded-clue-name').textContent = clue.name;
        $('crosshair-label').textContent = clue.name;
      });
      fan.appendChild(btn);
    });

    $('bullet-ui').classList.remove('hidden');
    $('dangan-crosshair').classList.remove('hidden');
    launchBulletWave();
  }

  function stopBulletLoop() {
    clearTimeout(STATE.bullet.spawnTimer);
    STATE.bullet.spawnTimer = null;
    $('barrage-lane').innerHTML = '';
  }

  function launchBulletWave() {
    stopBulletLoop();
    const wave = DATA.bulletGame.waves[STATE.bullet.waveIdx];
    if (!wave) {
      finishBulletGame();
      return;
    }

    const spawnOne = (text, isWeak, row) => {
      const lane = $('barrage-lane');
      const el = document.createElement('button');
      el.className = `barrage-item${isWeak ? ' weak' : ''}`;
      el.textContent = text;
      el.style.setProperty('--row', row);
      lane.appendChild(el);
      if (!isWeak) {
        let i = row;
        el.addEventListener('animationiteration', () => {
          i = (i+1) % wave.decoys.length;
          el.textContent = wave.decoys[i];
        });
      }
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (Rebuttal.busy || !el.isConnected) return;
        // 触发新版机械准星射击后坐力动画
        const ch = $('dangan-crosshair');
        if (ch) {
          ch.classList.remove('firing');
          void ch.offsetWidth;
          ch.classList.add('firing');
        }
        if (!isWeak) {
          Rebuttal.play({type:'miss', sound:SFX, message:'这条证言没有矛盾。'});
          $('bullet-hint').textContent = '这条证言没有矛盾。请选择红色证言。';
          return;
        }
        if (!STATE.bullet.loadedClue || STATE.bullet.loadedClue.id !== wave.needClue) {
          Rebuttal.play({type:'miss', sound:SFX, message:STATE.bullet.loadedClue?'线索与证言不符。':'请先选择一张线索卡。'});
          STATE.bullet.hp = Math.max(1, STATE.bullet.hp - 1);
          $('bullet-hp').textContent = STATE.bullet.hp;
          applyDelta({ suspicion: 6 });
          $('bullet-hint').textContent = STATE.bullet.loadedClue?'线索与证言不符，换一张再试。':'请先选择一张线索卡。';
          return;
        }
        // 点击点就是冲击原点，键盘触发时使用证言的中心。
        const box = el.getBoundingClientRect();
        const from = $('clue-card-fan').querySelector('.loaded').getBoundingClientRect();
        const index = STATE.bullet.waveIdx;
        const point = e.detail ? [e.clientX,e.clientY] : [box.x+box.width/2,box.y+box.height/2];
        STATE.bullet.score += 1;
        $('bullet-score').textContent = STATE.bullet.score;
        applyDelta({ suspicion: -6, ryuk: 6 });
        Rebuttal.play({type:'break', index, sound:SFX, point,
          origin:[from.x+from.width/2,from.y+from.height/2],
          claim:el.textContent, clue:STATE.bullet.loadedClue.name, message:wave.counterLine, done:launchBulletWave});
        $('bullet-hint').textContent = `✔ ${wave.counterLine}`;
        STATE.bullet.waveIdx += 1;
        // 保留点击到的证言直到冲击到达，遮罩退出后才生成下一轮。
      });
    };

    // 分轨移动，防止证言重叠。停留和键盘聚焦时停止移动。
    spawnOne(wave.decoys[0], false, 0);
    spawnOne(wave.weakText, true, 1);
    spawnOne(wave.decoys[2], false, 2);
  }

  function finishBulletGame() {
    stopBulletLoop();
    $('bullet-ui').classList.add('hidden');
    $('dangan-crosshair').classList.add('hidden');
    STATE.activeMiniGame = null;
    setTheme('p5');
    $('dialogue-ui').classList.remove('hidden');
    STATE.lineIndex += 1;
    renderCurrentLine();
  }

  /* ==================== 6. 结局展示与解锁 ==================== */
  function showEnding(endingId, afterScene = false) {
    const end = DATA.endings[endingId];
    if (!end) return;
    if (!afterScene) {
      clearTimeout(STATE.typingTimer);
      Judgment.play(endingId, SFX, () => showEnding(endingId, true));
      return;
    }
    hideAllLayers();
    STATE.currentEnding = endingId;
    setTheme(end.theme || 'p5');
    if (end.bg) setBackground(end.bg);

    if (end.unlockRouteD) {
      savePersistent({ routeDUnlocked: true });
    }

    const cgObj = DATA.cgs[end.cg];
    $('ending-cg-img').src = cgObj ? cgObj.src : 'assets/cg_end_a1.jpg';
    $('ending-code').textContent = end.code;
    $('ending-title').textContent = end.title;
    $('ending-summary').textContent = end.summary;
    $('ending-quote').textContent = end.quote;
    $('ending-stats').textContent = `最终数值：SAN ${STATE.stats.san} ｜ L 怀疑度 ${STATE.stats.suspicion} ｜ 富江执着度 ${STATE.stats.obsession} ｜ 硫克兴致 ${STATE.stats.ryuk}`;

    const btnD = $('btn-play-route-d');
    if (endingId !== 'end_d' && (end.unlockRouteD || loadPersistent().routeDUnlocked)) {
      btnD.classList.remove('hidden');
    } else {
      btnD.classList.add('hidden');
    }

    $('top-hud').classList.remove('hidden');
    $('ending-screen').classList.remove('hidden');
    SFX.slash();
  }

  /* ==================== 7. 目录 / 路线 / CG 画廊弹窗 ==================== */
  function openModal(defaultTab = 'chapters') {
    $('game-root').classList.add('modal-open');
    P3R.shatter();
    buildModalContents();
    switchModalTab(defaultTab);
    $('chapter-modal').classList.remove('hidden');
    Tide.wipe();
  }

  function closeModal() {
    $('chapter-modal').classList.add('hidden');
    $('game-root').classList.remove('modal-open');
  }

  function switchModalTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    ['chapters', 'endings', 'cgs', 'themes'].forEach((t) => {
      $(`tab-${t}`).classList.toggle('hidden', t !== tabName);
    });
  }

  /* ==================== 7.2 21st.dev 社区配色主题管理器 ==================== */
  const PALETTES = [
    {
      id: 'crimson',
      name: '红黑审判 · Crimson Noir',
      desc: '经典高饱和猩红 × 墨黑斜切，原汁原味红黑审判庭质感。',
      swatches: ['#e60012', '#0d0d12', '#ffffff'],
      p3r: false
    },
    {
      id: 'p3r',
      name: '深海蓝白 · P3R Midnight',
      desc: '21st Midnight Ocean × 女神异闻录3 Reload，电子青蓝与水下丁达尔光束。',
      swatches: ['#00d2ff', '#071324', '#ffffff'],
      p3r: true
    },
    {
      id: 'amber',
      name: '琥珀手记 · Claude Amber',
      desc: '借鉴 21st Claude Amber，暖陶琥珀 × 深夜台灯书房羊皮纸质感。',
      swatches: ['#d97757', '#181310', '#f7efe6'],
      p3r: false
    },
    {
      id: 'sage',
      name: '幽翠暗涌 · Sage Obsidian',
      desc: '借鉴 21st Sage Garden Dark，幽冷翡翠绿 × 深林暗影（致敬富江绿光）。',
      swatches: ['#10b981', '#081311', '#d1fae5'],
      p3r: false
    },
    {
      id: 'mono',
      name: '极简墨白 · Modern Mono',
      desc: '借鉴 21st Dark Mono，高对比纯白 × 哑光墨黑（致敬伊藤润二漫画）。',
      swatches: ['#e4e4e7', '#09090b', '#71717a'],
      p3r: false
    }
  ];

  function applyPalette(paletteId, silent = false) {
    const p = PALETTES.find((item) => item.id === paletteId) || PALETTES[0];
    const root = $('game-root');
    root.setAttribute('data-palette', p.id);
    P3R.fullMode = !!p.p3r;
    root.classList.toggle('p3r-mode', P3R.fullMode);
    if ($('btn-p3r')) {
      $('btn-p3r').classList.toggle('on', P3R.fullMode);
      $('btn-p3r').setAttribute('aria-checked', String(P3R.fullMode));
    }
    if ($('btn-title-p3r-label')) {
      $('btn-title-p3r-label').textContent = '深海动效 ' + (P3R.fullMode ? 'ON' : 'OFF');
      $('btn-title-p3r').setAttribute('aria-pressed', String(P3R.fullMode));
    }
    buildSettingsPalettes();
    savePersistent({ palette: p.id });
    if (!silent) {
      P3R.shatter();
      SFX.click();
    }
  }

  function buildModalContents() {
    const saved = loadPersistent();
    // 1. 12 章节 + 隐藏增殖线
    const cGrid = $('modal-chapter-grid');
    cGrid.innerHTML = '';
    DATA.chapterOrder.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.dataset.index = String(idx);
      btn.style.setProperty('--row',idx);
      const isUnlocked = !ch.hiddenRoute || saved.routeDUnlocked;
      btn.className = `chap-jump-btn${isUnlocked ? '' : ' locked'}`;
      btn.innerHTML = `<div class="c-num">${ch.num}${ch.hiddenRoute ? (isUnlocked ? ' · 已解锁' : ' · 可抢先体验') : ''}</div><div class="c-title">${ch.title}</div><div class="c-sub">${ch.sub}</div>`;
      btn.addEventListener('click', () => {
        SFX.click();
        closeModal();
        startChapter(ch.id);
      });
      cGrid.appendChild(btn);
    });

    // 2. 5 大结局直达
    const eGrid = $('modal-ending-grid');
    eGrid.innerHTML = '';
    Object.values(DATA.endings).forEach((end) => {
      const btn = document.createElement('button');
      btn.className = 'chap-jump-btn';
      btn.innerHTML = `<div class="c-num">${end.code}</div><div class="c-title">${end.title}</div><div class="c-sub">${end.quote}</div>`;
      btn.addEventListener('click', () => {
        SFX.click();
        closeModal();
        showEnding(end.id);
      });
      eGrid.appendChild(btn);
    });

    // 3. 17 张 CG 画廊
    const gGrid = $('modal-cg-grid');
    gGrid.innerHTML = '';
    Object.values(DATA.cgs).forEach((cg) => {
      const card = document.createElement('button');
      card.className = 'cg-thumb';
      card.innerHTML = `<img src="${cg.src}" alt="${cg.title}" loading="lazy" /><div class="cg-thumb-title">${cg.title}</div>`;
      card.addEventListener('click', () => {
        SFX.click();
        $('lightbox-img').src = cg.src;
        $('lightbox-title').textContent = cg.title;
        $('cg-lightbox').classList.remove('hidden');
      });
      gGrid.appendChild(card);
    });

    // 4. 21st.dev 社区配色主题切换
    const tGrid = $('modal-theme-grid');
    if (tGrid) {
      const curPalette = $('game-root').getAttribute('data-palette') || 'crimson';
      tGrid.innerHTML = '';
      PALETTES.forEach((p) => {
        const card = document.createElement('button');
        card.className = `palette-card${curPalette === p.id ? ' active' : ''}`;
        const dots = p.swatches.map((hex) => `<span class="palette-dot" style="background:${hex}"></span>`).join('');
        card.innerHTML = `<div class="palette-swatches">${dots}</div><div class="palette-name">${p.name}</div><div class="palette-desc">${p.desc}</div>`;
        card.addEventListener('click', () => {
          applyPalette(p.id);
          buildModalContents();
        });
        tGrid.appendChild(card);
      });
    }
  }

  /* ==================== 7.8 隐藏彩蛋：Bloom Gesture Garden（毒蔷薇花庭） ==================== */
  const BloomGarden = {
    active: false,
    canvas: null,
    ctx: null,
    rafId: null,
    wordFlowers: [],
    bouquets: [],
    petals: [],
    butterflies: [],
    mouse: { x: -999, y: -999, vx: 0, vy: 0 },
    bloomCount: 0,
    rewardClaimed: false,
    palette: ['#e60012', '#ff4d8d', '#ff8fb1', '#ffd6e8', '#00d2ff', '#ffffff'],
    chimeNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
    sprites: null,
    loadSprites() {
      if (this.sprites) return;
      const mk = (src) => { const im = new Image(); im.src = src; return im; };
      this.sprites = {
        rose: mk(DATA.fxAssets.rose_crimson),
        camellia: mk(DATA.fxAssets.camellia_white),
        bfBlue: mk(DATA.fxAssets.butterfly_blue),
        bfRed: mk(DATA.fxAssets.butterfly_red)
      };
    },
    open() {
      this.canvas = $('bloom-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.loadSprites();
      this.active = true;
      this.openedAt = performance.now();
      $('game-root').classList.add('modal-open');
      $('bloom-garden-ui').classList.remove('hidden');
      this.resize();
      this.buildWordFlowers();
      if (!this.butterflies.length) this.summonButterflies(6);
      this.bindOnce();
      cancelAnimationFrame(this.rafId);
      const tick = () => {
        if (!this.active) return;
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    close() {
      this.active = false;
      cancelAnimationFrame(this.rafId);
      $('bloom-garden-ui').classList.add('hidden');
      if ($('chapter-modal').classList.contains('hidden')) {
        $('game-root').classList.remove('modal-open');
      }
      onStoryEggClosed();
    },
    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },
    buildWordFlowers() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      const fontSize = Math.min(210, Math.max(90, w * 0.17));
      octx.fillStyle = '#fff';
      octx.font = `900 ${fontSize}px Georgia, "Songti SC", serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText('TOMIE', w / 2, h / 2 - 12);

      const imgData = octx.getImageData(0, 0, w, h).data;
      const step = Math.max(10, Math.floor(w / 105));
      this.wordFlowers = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          if (imgData[(y * w + x) * 4 + 3] > 140) {
            this.wordFlowers.push({
              hx: x, hy: y,
              x: x + (Math.random() - 0.5) * 80,
              y: y + (Math.random() - 0.5) * 80,
              vx: 0, vy: 0,
              r: 4 + Math.random() * 5,
              petals: 5 + (Math.random() > 0.5 ? 1 : 0),
              rot: Math.random() * Math.PI * 2,
              vrot: (Math.random() - 0.5) * 0.03,
              color: this.palette[Math.floor(Math.random() * this.palette.length)]
            });
          }
        }
      }
    },
    plantBouquet(x, y) {
      for (let i = 0; i < 4; i++) {
        this.bouquets.push({
          x: x + (Math.random() - 0.5) * 44,
          y: y + (Math.random() - 0.5) * 44,
          scale: 0.05,
          targetScale: 0.85 + Math.random() * 0.75,
          r: 12 + Math.random() * 14,
          petals: 5 + Math.floor(Math.random() * 3),
          rot: Math.random() * Math.PI * 2,
          color: this.palette[Math.floor(Math.random() * this.palette.length)],
          life: 1
        });
      }
      if (this.bouquets.length > 90) this.bouquets.splice(0, 4);
      for (let p = 0; p < 10; p++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 3.5;
        this.petals.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 1.2,
          size: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.14,
          color: this.palette[Math.floor(Math.random() * this.palette.length)],
          alpha: 0.95
        });
      }
      const note = this.chimeNotes[this.bloomCount % this.chimeNotes.length];
      SFX.tone(note, 0.28, 'sine', 0.07, note * 1.02);
      this.bloomCount += 1;
    },
    breeze() {
      this.wordFlowers.forEach((f) => {
        f.vx += 8 + Math.random() * 14;
        f.vy += (Math.random() - 0.65) * 10;
      });
      for (let i = 0; i < 24; i++) {
        this.petals.push({
          x: -20,
          y: Math.random() * this.canvas.height,
          vx: 5 + Math.random() * 6,
          vy: (Math.random() - 0.5) * 2.5,
          size: 5 + Math.random() * 5,
          rot: Math.random() * Math.PI,
          vrot: 0.1,
          color: this.palette[Math.floor(Math.random() * this.palette.length)],
          alpha: 0.9
        });
      }
      SFX.tone(420, 0.25, 'triangle', 0.05, 680);
    },
    summonButterflies(count = 6) {
      const w = this.canvas ? this.canvas.width : window.innerWidth;
      const h = this.canvas ? this.canvas.height : window.innerHeight;
      for (let i = 0; i < count; i++) {
        this.butterflies.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          flap: Math.random() * Math.PI * 2,
          color: i % 2 === 0 ? '#ff5d8f' : '#00d2ff',
          size: 9 + Math.random() * 6
        });
      }
      if (this.butterflies.length > 18) this.butterflies.splice(0, count);
      SFX.tone(780, 0.18, 'sine', 0.05, 1180);
    },
    drawFlower(ctx, x, y, r, petals, rot, color, alpha = 1) {
      const img = this.sprites && (petals % 2 === 0 ? this.sprites.camellia : this.sprites.rose);
      if (img && img.complete && img.naturalWidth > 0) {
        const size = r * 3.1;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      for (let i = 0; i < petals; i++) {
        ctx.rotate((Math.PI * 2) / petals);
        ctx.beginPath();
        ctx.ellipse(r * 0.58, 0, r * 0.62, r * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe58f';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    render() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 1. 花朵文字粒子（鼠标靠近时拂起散开，随后弹性聚拢）
      for (const f of this.wordFlowers) {
        const dx = f.x - this.mouse.x;
        const dy = f.y - this.mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 1) {
          const force = (110 - dist) / 110;
          f.vx += (dx / dist) * force * 4.5;
          f.vy += (dy / dist) * force * 4.5;
        }
        f.vx += (f.hx - f.x) * 0.045;
        f.vy += (f.hy - f.y) * 0.045;
        f.vx *= 0.86;
        f.vy *= 0.86;
        f.x += f.vx;
        f.y += f.vy;
        f.rot += f.vrot;
        this.drawFlower(ctx, f.x, f.y, f.r, f.petals, f.rot, f.color, 0.92);
      }

      // 2. 点击绽放的花束
      for (const b of this.bouquets) {
        b.scale += (b.targetScale - b.scale) * 0.14;
        b.rot += 0.005;
        this.drawFlower(ctx, b.x, b.y, b.r * b.scale, b.petals, b.rot, b.color, 0.88);
      }

      // 3. 飘落花瓣
      for (let i = this.petals.length - 1; i >= 0; i--) {
        const p = this.petals[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rot += p.vrot;
        p.alpha -= 0.011;
        if (p.alpha <= 0.02) {
          this.petals.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. 发光蝴蝶
      for (const bf of this.butterflies) {
        bf.flap += 0.24;
        if (this.mouse.x > 0) {
          bf.vx += (this.mouse.x - bf.x) * 0.0009;
          bf.vy += (this.mouse.y - bf.y) * 0.0009;
        }
        bf.vx += (Math.random() - 0.5) * 0.25;
        bf.vy += (Math.random() - 0.5) * 0.25;
        bf.vx = Math.max(-3.6, Math.min(3.6, bf.vx));
        bf.vy = Math.max(-3.6, Math.min(3.6, bf.vy));
        bf.x = (bf.x + bf.vx + w) % w;
        bf.y = (bf.y + bf.vy + h) % h;

        const wing = Math.abs(Math.sin(bf.flap)) * 0.72 + 0.28;
        const bfImg = this.sprites && (bf.color === '#00d2ff' ? this.sprites.bfBlue : this.sprites.bfRed);
        ctx.save();
        ctx.translate(bf.x, bf.y);
        ctx.rotate(Math.atan2(bf.vy, bf.vx) + Math.PI / 2);
        if (bfImg && bfImg.complete && bfImg.naturalWidth > 0) {
          const sz = bf.size * 4.4;
          ctx.shadowColor = bf.color;
          ctx.shadowBlur = 14;
          ctx.scale(wing, 1);
          ctx.drawImage(bfImg, -sz / 2, -sz / 2, sz, sz);
        } else {
          ctx.fillStyle = bf.color;
          ctx.shadowColor = bf.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.ellipse(-bf.size * 0.5 * wing, -2, bf.size * 0.65 * wing, bf.size * 0.45, -0.3, 0, Math.PI * 2);
          ctx.ellipse(bf.size * 0.5 * wing, -2, bf.size * 0.65 * wing, bf.size * 0.45, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
    _bound: false,
    bindOnce() {
      if (this._bound) return;
      this._bound = true;
      window.addEventListener('resize', () => {
        if (this.active) {
          this.resize();
          this.buildWordFlowers();
        }
      });
      this.canvas.addEventListener('pointermove', (e) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        if (Math.random() > 0.65) {
          this.petals.push({
            x: e.clientX,
            y: e.clientY,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -0.6 + Math.random() * 1.4,
            size: 3.5 + Math.random() * 3.5,
            rot: Math.random() * Math.PI,
            vrot: 0.08,
            color: this.palette[Math.floor(Math.random() * this.palette.length)],
            alpha: 0.85
          });
        }
      });
      this.canvas.addEventListener('click', (e) => {
        e.stopPropagation();
        if (performance.now() - (this.openedAt || 0) < 320) return;
        SFX.click();
        this.close();
      });
    }
  };

  /* ==================== 7.9 隐藏彩蛋：Fancy Frost Glass（结霜单面镜） ==================== */
  const FrostGlassEgg = {
    active: false,
    canvas: null,
    ctx: null,
    rafId: null,
    pointer: { x: -999, y: -999, inside: false },
    thawScore: 0,
    rewardClaimed: false,
    _bound: false,
    open() {
      this.canvas = $('frost-canvas');
      const pane = $('frost-pane');
      if (!this.canvas || !pane) return;
      this.ctx = this.canvas.getContext('2d');
      this.active = true;
      this.openedAt = performance.now();
      $('game-root').classList.add('modal-open');
      $('frost-glass-ui').classList.remove('hidden');

      const rect = pane.getBoundingClientRect();
      this.canvas.width = Math.max(320, Math.round(rect.width));
      this.canvas.height = Math.max(200, Math.round(rect.height));
      this.refreeze();
      this.bindOnce();

      cancelAnimationFrame(this.rafId);
      const tick = () => {
        if (!this.active) return;
        this.step();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    close() {
      this.active = false;
      cancelAnimationFrame(this.rafId);
      $('frost-glass-ui').classList.add('hidden');
      if ($('chapter-modal').classList.contains('hidden')) {
        $('game-root').classList.remove('modal-open');
      }
      onStoryEggClosed();
    },
    drawCrystalNeedle(ctx, x, y, len, angle, depth) {
      if (depth <= 0 || len < 4) return;
      const ex = x + Math.cos(angle) * len;
      const ey = y + Math.sin(angle) * len;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      if (depth > 1) {
        this.drawCrystalNeedle(ctx, ex, ey, len * 0.62, angle - 0.52, depth - 1);
        this.drawCrystalNeedle(ctx, ex, ey, len * 0.62, angle + 0.52, depth - 1);
      }
    },
    refreeze() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      this.thawScore = 0;

      ctx.globalCompositeOperation = 'source-over';
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.1, w * 0.5, h * 0.5, w * 0.68);
      grad.addColorStop(0, 'rgba(205, 236, 250, 0.84)');
      grad.addColorStop(0.65, 'rgba(182, 224, 245, 0.94)');
      grad.addColorStop(1, 'rgba(225, 246, 255, 0.98)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 细微冰霜颗粒噪点
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + Math.random() * 0.35})`;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 边缘生长的冰霜枝晶（Edge Frost Crystals）
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 24; i++) {
        const edge = i % 4;
        let sx = 0, sy = 0, ang = 0;
        if (edge === 0) { sx = Math.random() * w; sy = 0; ang = Math.PI / 2 + (Math.random() - 0.5) * 0.6; }
        else if (edge === 1) { sx = Math.random() * w; sy = h; ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.6; }
        else if (edge === 2) { sx = 0; sy = Math.random() * h; ang = (Math.random() - 0.5) * 0.6; }
        else { sx = w; sy = Math.random() * h; ang = Math.PI + (Math.random() - 0.5) * 0.6; }
        this.drawCrystalNeedle(ctx, sx, sy, 26 + Math.random() * 26, ang, 3);
      }
    },
    meltAt(x, y) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const r = 68;
      const g = ctx.createRadialGradient(x, y, 8, x, y, r);
      g.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
      g.addColorStop(0.55, 'rgba(0, 0, 0, 0.42)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      this.thawScore = Math.min(100, this.thawScore + 1.15);
    },
    step() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      if (this.pointer.inside) {
        this.meltAt(this.pointer.x, this.pointer.y);
      } else {
        // 离开后霜晶缓慢重新凝结（Refreeze over time）
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(205, 236, 250, 0.012)';
        ctx.fillRect(0, 0, w, h);
        if (Math.random() > 0.78) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 0.9;
          const sx = Math.random() > 0.5 ? Math.random() * w : (Math.random() > 0.5 ? 0 : w);
          const sy = sx === 0 || sx === w ? Math.random() * h : (Math.random() > 0.5 ? 0 : h);
          const ang = Math.atan2(h / 2 - sy, w / 2 - sx) + (Math.random() - 0.5) * 0.7;
          this.drawCrystalNeedle(ctx, sx, sy, 18 + Math.random() * 18, ang, 2);
        }
        ctx.restore();
        if (this.thawScore > 0) {
          this.thawScore = Math.max(0, this.thawScore - 0.08);
        }
      }
    },
    bindOnce() {
      if (this._bound) return;
      this._bound = true;
      const pane = $('frost-pane');
      pane.addEventListener('pointermove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
        this.pointer.y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
        this.pointer.inside = true;
      });
      pane.addEventListener('pointerleave', () => {
        this.pointer.inside = false;
      });
      $('frost-glass-ui').addEventListener('click', (e) => {
        e.stopPropagation();
        if (performance.now() - (this.openedAt || 0) < 320) return;
        SFX.click();
        this.close();
      });
    }
  };

  /* ==================== 7.95 隐藏彩蛋：Droste Word Tunnel（无限递归文字隧道） ==================== */
  const DrosteTunnelEgg = {
    active: false,
    canvas: null,
    ctx: null,
    rafId: null,
    phase: 0,
    depthCount: 0,
    dir: 1,
    speed: 0.016,
    twistOn: true,
    vanishX: 0,
    vanishY: 0,
    targetVX: 0,
    targetVY: 0,
    rewardClaimed: false,
    centerImg: null,
    _bound: false,
    words: [
      'TOMIE  •  川上富江  •  18:25  •  ',
      '審判ノ外  •  WHO IS REAL  •  ',
      '无限增殖  •  DEATH NOTE  •  KIRA  •  ',
      '你分得清吗  •  SHINPAN NO SOTO  •  '
    ],
    open() {
      this.canvas = $('droste-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      if (!this.centerImg) {
        this.centerImg = new Image();
        this.centerImg.src = 'assets/tomie_horror.png';
      }
      this.active = true;
      this.openedAt = performance.now();
      this.depthCount = 0;
      $('game-root').classList.add('modal-open');
      $('droste-tunnel-ui').classList.remove('hidden');
      this.resize();
      this.bindOnce();
      SFX.alert();

      cancelAnimationFrame(this.rafId);
      const tick = () => {
        if (!this.active) return;
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    close() {
      this.active = false;
      cancelAnimationFrame(this.rafId);
      $('droste-tunnel-ui').classList.add('hidden');
      if ($('chapter-modal').classList.contains('hidden')) {
        $('game-root').classList.remove('modal-open');
      }
      onStoryEggClosed();
    },
    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },
    toggleDir() {
      this.dir *= -1;
      SFX.slash();
    },
    toggleTwist() {
      this.twistOn = !this.twistOn;
      SFX.tick();
    },
    render() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const isP3R = $('game-root').classList.contains('p3r-mode');
      const accent = isP3R ? '#00d2ff' : '#e60012';

      ctx.fillStyle = isP3R ? '#040a16' : '#050508';
      ctx.fillRect(0, 0, w, h);

      this.vanishX += (this.targetVX - this.vanishX) * 0.08;
      this.vanishY += (this.targetVY - this.vanishY) * 0.08;

      const prevFloor = Math.floor(this.phase);
      this.phase += this.speed * this.dir;
      if (Math.floor(this.phase) !== prevFloor) {
        this.depthCount += 1;
      }

      const frac = ((this.phase % 1) + 1) % 1;
      const cx = w / 2 + this.vanishX;
      const cy = h / 2 + this.vanishY;

      // 隧道核心的富江惊悚剪影
      if (this.centerImg?.naturalHeight) {
        const pulse = 1 + Math.sin(this.phase * 2.4) * 0.06;
        const imgH = Math.min(w, h) * 0.32 * pulse;
        const imgW = imgH * this.centerImg.naturalWidth / this.centerImg.naturalHeight;
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.drawImage(this.centerImg, cx - imgW / 2, cy - imgH / 2, imgW, imgH);
        ctx.restore();
      }

      // 16 层无限递归德罗斯特文字框（从最远端画到最近端）
      const layers = 16;
      const ratio = 1.36;
      const baseSize = 24;

      for (let i = 0; i < layers; i++) {
        const depth = i + frac;
        const scale = Math.pow(ratio, depth);
        const boxW = baseSize * scale * 1.45;
        const boxH = baseSize * scale * 0.92;
        if (boxW < 18 || boxW > w * 2.8) continue;

        const norm = depth / layers;
        const alpha = Math.min(1, Math.sin(norm * Math.PI) * 1.25);
        const rot = this.twistOn ? (depth - layers * 0.45) * 0.085 : 0;

        // 越靠近中心越贴近消失点
        const lx = w / 2 + this.vanishX * (1 - norm * 0.85);
        const ly = h / 2 + this.vanishY * (1 - norm * 0.85);

        const isAccent = (i + Math.floor(this.phase)) % 3 === 0;
        const color = isAccent ? accent : (i % 2 === 0 ? '#ffffff' : '#a1a1aa');

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.globalAlpha = Math.max(0.05, alpha);

        // 递归矩形边框
        ctx.strokeStyle = isAccent ? accent : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = Math.max(1, scale * 0.045);
        ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

        // 四边环绕的动态文字
        const fontSize = Math.max(7, Math.min(44, boxH * 0.12));
        ctx.font = `900 ${fontSize.toFixed(1)}px "PingFang SC", system-ui, sans-serif`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const word = this.words[((i + Math.floor(this.phase)) % this.words.length + this.words.length) % this.words.length];
        const lineText = (word + word).slice(0, 26);

        // 上边与下边文字
        ctx.fillText(lineText, 0, -boxH / 2 - fontSize * 0.62, boxW * 0.98);
        ctx.save();
        ctx.rotate(Math.PI);
        ctx.fillText(lineText, 0, -boxH / 2 - fontSize * 0.62, boxW * 0.98);
        ctx.restore();

        // 左边与右边文字
        ctx.save();
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(lineText.slice(0, 16), 0, -boxW / 2 - fontSize * 0.62, boxH * 0.94);
        ctx.restore();
        ctx.save();
        ctx.rotate(Math.PI / 2);
        ctx.fillText(lineText.slice(0, 16), 0, -boxW / 2 - fontSize * 0.62, boxH * 0.94);
        ctx.restore();

        ctx.restore();
      }
    },
    bindOnce() {
      if (this._bound) return;
      this._bound = true;
      window.addEventListener('resize', () => {
        if (this.active) this.resize();
      });
      this.canvas.addEventListener('pointermove', (e) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.targetVX = ((e.clientX / w) - 0.5) * 180;
        this.targetVY = ((e.clientY / h) - 0.5) * 130;
      });
      this.canvas.addEventListener('click', (e) => {
        e.stopPropagation();
        if (performance.now() - (this.openedAt || 0) < 320) return;
        SFX.click();
        this.close();
      });
      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.speed = Math.max(0.005, Math.min(0.055, this.speed + (e.deltaY > 0 ? 0.004 : -0.004)));
      }, { passive: false });
    }
  };

  /* ==================== 7.98 隐藏彩蛋：Cursor Spotlight（对话内暗夜聚光灯探照） ==================== */
  const CursorSpotlight = {
    active: false,
    rafId: null,
    tx: window.innerWidth * 0.5,
    ty: window.innerHeight * 0.42,
    sx: window.innerWidth * 0.5,
    sy: window.innerHeight * 0.42,
    clueNodes: [],
    foundCount: 0,
    rewardedChapters: new Set(),
    chapterClues: {
      ch01_meet: [
        { x: 16, y: 24, text: '🔍 暗巷证物：两个男人为了同一张脸互相厮杀' },
        { x: 74, y: 30, text: '🔍 异常细节：她左眼下的泪痣在雨夜反光' },
        { x: 46, y: 54, text: '🔍 笔记余温：心脏麻痹的裁决已落笔' }
      ],
      ch02_clue: [
        { x: 18, y: 26, text: '🔍 教务档案：学籍卡上的名字分毫不差' },
        { x: 72, y: 34, text: '🔍 警方记录：川上富江昨夜已确认死亡' },
        { x: 44, y: 52, text: '🔍 硫克低语：死亡笔记绝对不会出错' }
      ],
      ch06_visit: [
        { x: 18, y: 28, text: '🔍 隐藏纸条：两小时后意外死亡（预备保险）' },
        { x: 70, y: 26, text: '🔍 富江试探：她一直在确认玄关有没有外人' },
        { x: 46, y: 54, text: '🔍 书桌抽屉：防盗引火机关尚未启动' }
      ],
      ch11_confront: [
        { x: 18, y: 24, text: '🔍 审讯暗线：L 整晚一口甜点都没动' },
        { x: 72, y: 32, text: '🔍 牢房破绽：4 小时内看守亲手打开了铁门' },
        { x: 46, y: 52, text: '🔍 石砖暗格：本该藏着笔记的空洞已空无一物' }
      ]
    },
    _bound: false,
    bindOnce() {
      if (this._bound) return;
      this._bound = true;
      window.addEventListener('pointermove', (e) => {
        this.tx = e.clientX;
        this.ty = e.clientY;
      });
    },
    prepareChapter(chapterId) {
      const container = $('spotlight-clues');
      if (!container) return;
      container.innerHTML = '';
      this.clueNodes = [];
      this.foundCount = 0;
      const list = this.chapterClues[chapterId];
      if (!list) {
        this.setActive(false);
        return;
      }
      list.forEach((c) => {
        const el = document.createElement('div');
        el.className = 'spot-secret-note';
        el.style.left = `${c.x}%`;
        el.style.top = `${c.y}%`;
        el.textContent = c.text;
        container.appendChild(el);
        this.clueNodes.push({ el, found: false });
      });
    },
    setActive(on) {
      this.active = !!on;
      const layer = $('cursor-spotlight-layer');
      const btn = $('btn-spotlight-egg');
      if (layer) layer.classList.toggle('hidden', !this.active);
      if (btn) {
        btn.classList.toggle('on', this.active);
        btn.setAttribute('aria-checked', String(this.active));
      }
      cancelAnimationFrame(this.rafId);
      if (!this.active) return;

      this.bindOnce();
      const veil = $('spotlight-veil');
      const ring = $('spotlight-ring');
      const tick = () => {
        if (!this.active) return;
        this.sx += (this.tx - this.sx) * 0.16;
        this.sy += (this.ty - this.sy) * 0.16;
        if (veil) {
          veil.style.setProperty('--sx', `${this.sx.toFixed(1)}px`);
          veil.style.setProperty('--sy', `${this.sy.toFixed(1)}px`);
        }
        if (ring) {
          ring.style.transform = `translate3d(${this.sx.toFixed(1)}px, ${this.sy.toFixed(1)}px, 0)`;
        }
        // 检测聚光灯是否照亮隐藏线索
        for (const item of this.clueNodes) {
          const rect = item.el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dist = Math.hypot(cx - this.sx, cy - this.sy);
          const isLit = dist < 155;
          item.el.classList.toggle('lit', isLit || item.found);
          if (isLit && !item.found) {
            item.found = true;
            item.el.classList.add('found');
            this.foundCount += 1;
            SFX.tone(740 + this.foundCount * 110, 0.18, 'sine', 0.06, 980);
            if (this.foundCount >= this.clueNodes.length && !this.rewardedChapters.has(STATE.chapterId)) {
              this.rewardedChapters.add(STATE.chapterId);
              applyDelta({ san: 5, ryuk: 5 });
            }
          }
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    toggle() {
      this.setActive(!this.active);
      SFX.click();
    }
  };

  /* ==================== 7.99 21st.dev Magnetic Button 全局磁吸与点击脉冲 ==================== */
  function initMagneticButtons() {
    const selector = '.p5-primary-btn, .p5-secondary-btn, .hud-btn, .choice-btn, .exp-card, .clue-card, .palette-card';
    let currentBtn = null;

    document.addEventListener('pointermove', (e) => {
      const btn = e.target.closest(selector);
      if (currentBtn && currentBtn !== btn) {
        currentBtn.classList.remove('mag-active');
        currentBtn.style.setProperty('--mag-x', '0px');
        currentBtn.style.setProperty('--mag-y', '0px');
        currentBtn.style.setProperty('--mag-scale', '1');
        currentBtn = null;
      }
      if (!btn) return;
      currentBtn = btn;
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const pullX = Math.max(-1, Math.min(1, dx)) * 9;
      const pullY = Math.max(-1, Math.min(1, dy)) * 6;
      btn.classList.add('mag-active');
      btn.style.setProperty('--mag-x', `${pullX.toFixed(1)}px`);
      btn.style.setProperty('--mag-y', `${pullY.toFixed(1)}px`);
      btn.style.setProperty('--mag-scale', '1.03');
    });

    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest(selector);
      if (!btn) return;
      btn.style.setProperty('--mag-scale', '0.94');
      const rect = btn.getBoundingClientRect();
      const wave = document.createElement('span');
      wave.className = 'mag-click-wave';
      wave.style.left = `${e.clientX - rect.left}px`;
      wave.style.top = `${e.clientY - rect.top}px`;
      btn.appendChild(wave);
      setTimeout(() => wave.remove(), 540);
    });

    document.addEventListener('pointerup', () => {
      if (currentBtn) currentBtn.style.setProperty('--mag-scale', '1.03');
    });
  }

  /* ==================== 7.995 隐藏彩蛋：Construction Lines Logo（L 徽标几何制图线） ==================== */
  const BlueprintLogoEgg = {
    guidesVisible: true,
    openedAt: 0,
    _bound: false,
    open() {
      this.openedAt = performance.now();
      $('game-root').classList.add('modal-open');
      $('blueprint-logo-ui').classList.remove('hidden');
      this.replay();
      if (!this._bound) {
        this._bound = true;
        $('blueprint-logo-ui').addEventListener('click', (e) => {
          e.stopPropagation();
          if (performance.now() - this.openedAt < 320) return;
          SFX.click();
          this.close();
        });
      }
    },
    close() {
      $('blueprint-logo-ui').classList.add('hidden');
      if ($('chapter-modal').classList.contains('hidden')) {
        $('game-root').classList.remove('modal-open');
      }
      onStoryEggClosed();
    },
    replay() {
      const svg = $('bp-svg');
      if (!svg) return;
      svg.classList.remove('playing');
      void svg.getBoundingClientRect();
      svg.classList.add('playing');
      SFX.tick();
      setTimeout(() => SFX.tone(620, 0.14, 'triangle', 0.05, 880), 750);
      setTimeout(() => SFX.tone(880, 0.16, 'sine', 0.05, 1120), 1350);
    }
  };

  /* ==================== 7.998 隐藏彩蛋：Fiber Optic Logo（KIRA 光纤流光徽标） ==================== */
  const FiberOpticEgg = {
    active: false,
    canvas: null,
    ctx: null,
    rafId: null,
    strands: [],
    pulses: [],
    rings: [],
    boost: 1,
    surgeCount: 0,
    rewardClaimed: false,
    mouse: { x: -999, y: -999 },
    _bound: false,
    open() {
      this.canvas = $('fiber-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.active = true;
      this.openedAt = performance.now();
      $('game-root').classList.add('modal-open');
      $('fiber-logo-ui').classList.remove('hidden');
      this.resize();
      this.buildStrands();
      this.bindOnce();
      this.surge();

      cancelAnimationFrame(this.rafId);
      const tick = () => {
        if (!this.active) return;
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    close() {
      this.active = false;
      cancelAnimationFrame(this.rafId);
      $('fiber-logo-ui').classList.add('hidden');
      if ($('chapter-modal').classList.contains('hidden')) {
        $('game-root').classList.remove('modal-open');
      }
      onStoryEggClosed();
    },
    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },
    buildStrands() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      this.strands = [];
      this.pulses = [];
      const count = 46;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const outerR = Math.hypot(w, h) * 0.62;
        const sx = cx + Math.cos(angle) * outerR;
        const sy = cy + Math.sin(angle) * outerR;
        const bend = (i % 2 === 0 ? 1 : -1) * (0.28 + Math.random() * 0.36);
        const cp1x = cx + Math.cos(angle + bend) * outerR * 0.62;
        const cp1y = cy + Math.sin(angle + bend) * outerR * 0.62;
        const cp2x = cx + Math.cos(angle - bend * 0.7) * 165;
        const cp2y = cy + Math.sin(angle - bend * 0.7) * 165;
        const ex = cx + Math.cos(angle) * 68;
        const ey = cy + Math.sin(angle) * 68;
        this.strands.push({ sx, sy, cp1x, cp1y, cp2x, cp2y, ex, ey });
        this.pulses.push({
          strandIdx: i,
          t: Math.random(),
          speed: 0.0055 + Math.random() * 0.007,
          alt: i % 3 === 0
        });
      }
    },
    cubicPt(s, t) {
      const u = 1 - t;
      const tt = t * t;
      const uu = u * u;
      const uuu = uu * u;
      const ttt = tt * t;
      return {
        x: uuu * s.sx + 3 * uu * t * s.cp1x + 3 * u * tt * s.cp2x + ttt * s.ex,
        y: uuu * s.sy + 3 * uu * t * s.cp1y + 3 * u * tt * s.cp2y + ttt * s.ey
      };
    },
    surge() {
      this.boost = 3.2;
      this.rings.push({ r: 66, alpha: 0.95 });
      SFX.tone(540, 0.22, 'sawtooth', 0.06, 1180);
    },
    render() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const isP3R = $('game-root').classList.contains('p3r-mode');
      const primary = isP3R ? '#00d2ff' : '#e60012';
      const secondary = isP3R ? '#ffffff' : '#ffd166';

      // 1. 用 destination-out 做透明渐隐尾迹，透出底层雨夜东京背景与夜神月剪影
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      this.boost += (1 - this.boost) * 0.035;

      // 1. 静态光纤细丝底轨
      ctx.lineWidth = 1;
      for (const s of this.strands) {
        ctx.strokeStyle = isP3R ? 'rgba(0, 210, 255, 0.14)' : 'rgba(230, 0, 18, 0.16)';
        ctx.beginPath();
        ctx.moveTo(s.sx, s.sy);
        ctx.bezierCurveTo(s.cp1x, s.cp1y, s.cp2x, s.cp2y, s.ex, s.ey);
        ctx.stroke();
      }

      // 2. 沿光纤飞驰的发光光子脉冲
      for (const p of this.pulses) {
        p.t += p.speed * this.boost;
        if (p.t >= 1) {
          p.t = 0;
          if (Math.random() > 0.88) this.rings.push({ r: 64, alpha: 0.45 });
        }
        const s = this.strands[p.strandIdx];
        const pt = this.cubicPt(s, p.t);
        const nearMouse = Math.hypot(pt.x - this.mouse.x, pt.y - this.mouse.y) < 120;
        const color = nearMouse ? '#ffffff' : (p.alt ? secondary : primary);

        ctx.save();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = nearMouse ? 22 : 12;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, nearMouse ? 4.2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. 能量扩散波纹
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        ring.r += 4.2 * this.boost;
        ring.alpha -= 0.018;
        if (ring.alpha <= 0.02) {
          this.rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = ring.alpha;
        ctx.strokeStyle = primary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. 中央 KIRA 光纤核心徽标
      ctx.save();
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 88);
      grad.addColorStop(0, isP3R ? 'rgba(0, 210, 255, 0.36)' : 'rgba(230, 0, 18, 0.38)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = primary;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, 68, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px Georgia, "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KIRA', cx, cy - 4);
      ctx.font = '700 10px "Courier New", monospace';
      ctx.fillStyle = secondary;
      ctx.fillText('NEW WORLD // CORE', cx, cy + 22);
      ctx.restore();
    },
    bindOnce() {
      if (this._bound) return;
      this._bound = true;
      window.addEventListener('resize', () => {
        if (this.active) {
          this.resize();
          this.buildStrands();
        }
      });
      this.canvas.addEventListener('pointermove', (e) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
      });
      this.canvas.addEventListener('click', (e) => {
        e.stopPropagation();
        if (performance.now() - (this.openedAt || 0) < 320) return;
        SFX.click();
        this.close();
      });
    }
  };

  /* ==================== 7.999 21st.dev Logo Marquee 思考推演转场 ==================== */
  const DeductionMarquee = {
    built: false,
    timer: null,
    items: [
      { icon: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>', label: 'KIRA // 因果律推演' },
      { icon: '<path d="M12 3v18M5 7h14M7 7l-3 7h6l-3-7Zm10 0-3 7h6l-3-7Z"/>', label: 'LAW // 天秤逻辑' },
      { icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', label: '18:25 // 河堤死线' },
      { icon: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/>', label: 'TOMIE // 无限增殖' },
      { icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', label: 'DEATH NOTE // 规则改写' },
      { icon: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z"/>', label: 'SHINIGAMI // 死神视角' },
      { icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/>', label: 'CASE 04 // 监控重叠' },
      { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: 'SAN // 理智防线' }
    ],
    build() {
      if (this.built) return;
      const t1 = $('marquee-track-1');
      const t2 = $('marquee-track-2');
      if (!t1 || !t2) return;
      this.built = true;
      const makeHtml = (arr) => arr.map((it) => `<span class="marquee-pill"><svg viewBox="0 0 24 24">${it.icon}</svg>${it.label}</span>`).join('');
      const row1 = makeHtml(this.items);
      const row2 = makeHtml([...this.items].reverse());
      t1.innerHTML = row1 + row1;
      t2.innerHTML = row2 + row2;
    },
    flashTransition(title, onDone) {
      this.build();
      clearTimeout(this.timer);
      const el = $('deduction-marquee');
      if (!el) {
        if (onDone) onDone();
        return;
      }
      $('marquee-kicker').textContent = title || 'DEDUCTION // 思维推演中…';
      el.classList.remove('hidden', 'subtle');
      SFX.tick();
      this.timer = setTimeout(() => {
        el.classList.add('hidden');
        if (onDone) onDone();
      }, 950);
    },
    setSubtle(on) {
      const el = $('deduction-marquee');
      if (!el) return;
      if (on) {
        this.build();
        el.classList.add('subtle');
        el.classList.remove('hidden');
      } else if (el.classList.contains('subtle')) {
        el.classList.add('hidden');
      }
    },
    hide() {
      clearTimeout(this.timer);
      const el = $('deduction-marquee');
      if (el) el.classList.add('hidden');
    }
  };

  /* ==================== 7.9995 隐藏彩蛋：Op-Art Moiré Word（欧普艺术莫尔条纹视错觉文字） ==================== */
  const MoireWordEgg = {
    active: false,
    canvas: null,
    ctx: null,
    maskCanvas: null,
    rafId: null,
    t: 0,
    words: ['TOMIE', '審判ノ外', 'GUILTY', 'KIRA'],
    wordIdx: 0,
    seen: new Set(['TOMIE']),
    mode: 'radial', // 'radial' | 'lines'
    mx: 0.5,
    my: 0.5,
    rewardClaimed: false,
    _bound: false,
    open() {
      this.canvas = $('moire-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.active = true;
      this.openedAt = performance.now();
      $('game-root').classList.add('modal-open');
      $('moire-word-ui').classList.remove('hidden');
      this.resize();
      this.buildMask();
      this.bindOnce();
      SFX.tick();

      cancelAnimationFrame(this.rafId);
      const tick = () => {
        if (!this.active) return;
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    close() {
      this.active = false;
      cancelAnimationFrame(this.rafId);
      $('moire-word-ui').classList.add('hidden');
      if ($('chapter-modal').classList.contains('hidden')) {
        $('game-root').classList.remove('modal-open');
      }
      onStoryEggClosed();
    },
    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      this.buildMask();
    },
    buildMask() {
      if (!this.canvas) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      if (!this.maskCanvas) this.maskCanvas = document.createElement('canvas');
      this.maskCanvas.width = w;
      this.maskCanvas.height = h;
      const mctx = this.maskCanvas.getContext('2d');
      mctx.clearRect(0, 0, w, h);
      const word = this.words[this.wordIdx];
      const fs = Math.min(230, Math.max(88, w * (word.length > 4 ? 0.16 : 0.21)));
      mctx.fillStyle = '#ffffff';
      mctx.font = `900 ${fs}px "Songti SC", Georgia, system-ui, sans-serif`;
      mctx.textAlign = 'center';
      mctx.textBaseline = 'middle';
      mctx.fillText(word, w / 2, h / 2);
    },
    nextWord() {
      this.wordIdx = (this.wordIdx + 1) % this.words.length;
      this.buildMask();
      SFX.click();
    },
    toggleMode() {
      this.mode = this.mode === 'radial' ? 'lines' : 'radial';
      SFX.tick();
    },
    drawGrating(ctx, w, h, cx, cy, angle, spacing, strokeStyle, lineWidth) {
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      if (this.mode === 'radial') {
        const maxR = Math.hypot(w, h) * 0.85;
        for (let r = spacing; r < maxR; r += spacing) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        const span = Math.hypot(w, h);
        for (let y = -span; y <= span; y += spacing) {
          ctx.beginPath();
          ctx.moveTo(-span, y);
          ctx.lineTo(span, y);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    render() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const isP3R = $('game-root').classList.contains('p3r-mode');
      this.t += 0.018;

      // 1. 清除画布保持透明，透出背后富江惊悚剪影，再铺半透莫尔光栅
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(6, 6, 10, 0.12)';
      ctx.fillRect(0, 0, w, h);

      const spacing = 9.5;
      const bgCx = w * 0.5 + Math.cos(this.t * 0.7) * 28;
      const bgCy = h * 0.5 + Math.sin(this.t * 0.6) * 20;
      this.drawGrating(ctx, w, h, bgCx, bgCy, Math.sin(this.t * 0.35) * 0.08, spacing, 'rgba(255,255,255,0.38)', 2.2);

      // 2. 叠加鼠标驱动的干涉光栅（产生背景莫尔波纹）
      const fgCx = w * (0.28 + this.mx * 0.44);
      const fgCy = h * (0.28 + this.my * 0.44);
      const fgAngle = (this.mx - 0.5) * 0.38;
      this.drawGrating(ctx, w, h, fgCx, fgCy, fgAngle, spacing * 0.96, 'rgba(255,255,255,0.28)', 1.9);

      // 3. 在隐藏文字遮罩内绘制相位反转的高对比莫尔光栅（欧普视错觉浮现文字）
      if (!this.wordCanvas) this.wordCanvas = document.createElement('canvas');
      if (this.wordCanvas.width !== w || this.wordCanvas.height !== h) {
        this.wordCanvas.width = w;
        this.wordCanvas.height = h;
      }
      const wctx = this.wordCanvas.getContext('2d');
      wctx.globalCompositeOperation = 'source-over';
      wctx.clearRect(0, 0, w, h);
      const accent = isP3R ? '#00d2ff' : '#e60012';
      wctx.fillStyle = isP3R ? 'rgba(0, 210, 255, 0.14)' : 'rgba(230, 0, 18, 0.14)';
      wctx.fillRect(0, 0, w, h);
      this.drawGrating(wctx, w, h, w - fgCx, h - fgCy, -fgAngle + 0.14, spacing * 0.88, '#ffffff', 3.1);
      this.drawGrating(wctx, w, h, bgCx, bgCy, 0.06, spacing * 1.05, accent, 2.1);

      wctx.globalCompositeOperation = 'destination-in';
      wctx.drawImage(this.maskCanvas, 0, 0);

      ctx.drawImage(this.wordCanvas, 0, 0);
    },
    bindOnce() {
      if (this._bound) return;
      this._bound = true;
      window.addEventListener('resize', () => {
        if (this.active) this.resize();
      });
      this.canvas.addEventListener('pointermove', (e) => {
        this.mx = e.clientX / window.innerWidth;
        this.my = e.clientY / window.innerHeight;
      });
      this.canvas.addEventListener('click', (e) => {
        e.stopPropagation();
        if (performance.now() - (this.openedAt || 0) < 320) return;
        SFX.click();
        this.close();
      });
    }
  };

  /* ==================== 7.9998 21st.dev LeWitt Line Instructions 概念线条规则转场 ==================== */
  const LeWittTransition = {
    rafId: null,
    timer: null,
    presets: {
      ch01_meet: {
        header: 'WALL DRAWING 01 // DEATH NOTE PROTOCOL',
        rules: [
          { en: '01. WRITE THE NAME WHILE PICTURING THE FACE.', zh: '规则一：脑中浮现长相，写下目标姓名。' },
          { en: '02. AFTER 40 SECONDS, HEART ATTACK OCCURS.', zh: '规则二：四十秒后，目标将死于心脏麻痹。' },
          { en: '03. ANOMALY DETECTED: SUBJECT RETURNS AT DAWN.', zh: '异常记录：次日清晨，她完好无损地回来了。' }
        ]
      },
      ch05_experiment: {
        header: 'WALL DRAWING 05 // PROLIFERATION TEST',
        rules: [
          { en: '01. DRAW PARALLEL CAUSES OF DEATH ACROSS THE HALL.', zh: '实验一：在废弃厂房验证不同死因的边界。' },
          { en: '02. EVERY FRACTURE DOUBLES THE SUBJECT COUNT.', zh: '观测结果：普通死亡只会触发无限增殖。' },
          { en: '03. ONLY COMPLETE CARBONIZATION HALTS REGENERATION.', zh: '唯一变量：唯有高温烈火能够终止再生。' }
        ]
      },
      ch10_apple: {
        header: 'WALL DRAWING 10 // CAUSALITY SEQUENCE',
        rules: [
          { en: '01. LOCK THE SCAR ON HER LEFT CHEEK.', zh: '步骤一：借左脸颊划伤锁定唯一目标。' },
          { en: '02. IGNITE THE DRAWER TRAP. DIAL EMERGENCY.', zh: '步骤二：触发书桌引火机关，主动报警脱身。' },
          { en: '03. CONCEAL THE NOTEBOOK INSIDE THE BRICK WALL.', zh: '步骤三：将死亡笔记藏入石砖墙暗格。' }
        ]
      },
      route_d_tomie: {
        header: 'WALL DRAWING ∞ // BEYOND JUDGMENT',
        rules: [
          { en: '01. CLOSE THE BLACK NOTEBOOK ON THE MORNING BENCH.', zh: '终局指令：在清晨公园长椅合上黑色笔记。' },
          { en: '02. WHICH REFLECTION IS THE ORIGINAL TOMIE?', zh: '无限悖论：哪一个才是真正的川上富江？' },
          { en: '03. EVERY EYE IN THIS CITY BELONGS TO ME.', zh: '增殖完成：整座城市的目光，尽数归我所有。' }
        ]
      }
    },
    hasPreset(chapterId) {
      return !!this.presets[chapterId];
    },
    play(chapterId, onDone) {
      const preset = this.presets[chapterId];
      const overlay = $('lewitt-transition');
      const canvas = $('lewitt-canvas');
      if (!preset || !overlay || !canvas) {
        if (onDone) onDone();
        return;
      }

      $('lewitt-header').textContent = preset.header;
      const linesEl = $('lewitt-lines');
      linesEl.innerHTML = '';
      preset.rules.forEach((r, idx) => {
        const row = document.createElement('div');
        row.className = 'lewitt-rule-row';
        row.style.animationDelay = `${0.18 + idx * 0.36}s`;
        row.innerHTML = `<div class="lewitt-rule-en">${r.en}</div><div class="lewitt-rule-zh">${r.zh}</div>`;
        linesEl.appendChild(row);
      });

      overlay.classList.remove('hidden');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      const isP3R = $('game-root').classList.contains('p3r-mode');
      const accent = isP3R ? '#00d2ff' : '#e60012';

      SFX.tick();
      let progress = 0;
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        cancelAnimationFrame(this.rafId);
        clearTimeout(this.timer);
        overlay.removeEventListener('click', finish);
        overlay.classList.add('hidden');
        if (onDone) onDone();
      };

      overlay.addEventListener('click', finish);
      this.timer = setTimeout(finish, 2450);

      const draw = () => {
        if (done) return;
        progress = Math.min(1, progress + 0.016);
        const w = canvas.width;
        const h = canvas.height;
        const hw = w / 2;
        const hh = h / 2;
        ctx.clearRect(0, 0, w, h);

        const step = 18;
        ctx.lineWidth = 1;

        // 象限 1：垂直线（左上）
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        for (let x = step; x < hw; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, hh * progress);
          ctx.stroke();
        }
        // 象限 2：水平线（右上）
        for (let y = step; y < hh; y += step) {
          ctx.beginPath();
          ctx.moveTo(hw, y);
          ctx.lineTo(hw + hw * progress, y);
          ctx.stroke();
        }
        // 象限 3：左斜 45° 线（左下）
        ctx.strokeStyle = isP3R ? 'rgba(0, 210, 255, 0.18)' : 'rgba(230, 0, 18, 0.2)';
        for (let i = -hh; i < hw; i += step * 1.3) {
          ctx.beginPath();
          ctx.moveTo(i, hh);
          ctx.lineTo(i + hh * progress, hh + hh * progress);
          ctx.stroke();
        }
        // 象限 4：右斜 45° 线（右下）
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        for (let i = 0; i < hw + hh; i += step * 1.3) {
          ctx.beginPath();
          ctx.moveTo(hw + i, hh);
          ctx.lineTo(hw + i - hh * progress, hh + hh * progress);
          ctx.stroke();
        }

        // 中央十字基准轴（主色调高光）
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(hw, 0);
        ctx.lineTo(hw, h * progress);
        ctx.moveTo(0, hh);
        ctx.lineTo(w * progress, hh);
        ctx.stroke();

        if (progress < 1) this.rafId = requestAnimationFrame(draw);
      };
      this.rafId = requestAnimationFrame(draw);
    }
  };

  /* ==================== 7.9999 21st.dev Ribbon Path Text 曲线飘带文字转场 ==================== */
  const RibbonTransition = {
    rafId: null,
    timer: null,
    presets: {
      ch03_verify: [
        '18:25 DEADLINE • 河堤暮色 • WATCHING THE CLOCK • 亲自确认 • ',
        'SHE STOOD UP AGAIN • 起死回生 • IMPOSSIBLE • 不可思议的微笑 • ',
        'CHAPTER 03 // 亲证 • 18:25 • KAWAKAMI TOMIE • 死而复生 • '
      ],
      ch07_revisit: [
        'TWO IDENTICAL FACES • 镜面死敌 • WHO IS THE IMPOSTOR • 冒牌货 • ',
        'BLACK BLAZER VS GREY CARDIGAN • 命运分歧 • CHOOSE ONE • 偏爱与背叛 • ',
        'CHAPTER 07 // 再访 • DOUBLE TOMIE • 两个川上富江 • 镜像对峙 • '
      ],
      ch11_confront: [
        'INTERROGATION ROOM • 审讯室对质 • NO THAT IS WRONG • 言弹反击 • ',
        'FOUR HOURS TO BREACH • 看守沦陷 • EMPTY BRICK WALL • 笔记失踪 • ',
        'CHAPTER 11 // 对质 • BEYOND JUDGMENT • 審判ノ外 • 终局审判 • '
      ]
    },
    hasPreset(chapterId) {
      return !!this.presets[chapterId];
    },
    play(chapterId, meta, onDone) {
      const texts = this.presets[chapterId];
      const overlay = $('ribbon-transition');
      if (!texts || !overlay) {
        if (onDone) onDone();
        return;
      }

      $('ribbon-num').textContent = meta.num;
      $('ribbon-title').textContent = meta.title;
      $('ribbon-sub').textContent = meta.sub;

      const tp1 = $('ribbon-tp-1');
      const tp2 = $('ribbon-tp-2');
      const tp3 = $('ribbon-tp-3');
      tp1.textContent = texts[0].repeat(3);
      tp2.textContent = texts[1].repeat(3);
      tp3.textContent = texts[2].repeat(3);

      overlay.classList.remove('hidden');
      SFX.slash();
      P3R.shatter();

      let done = false;
      let o1 = 0, o2 = -32, o3 = -12;

      const finish = () => {
        if (done) return;
        done = true;
        cancelAnimationFrame(this.rafId);
        clearTimeout(this.timer);
        overlay.removeEventListener('click', finish);
        overlay.classList.add('hidden');
        if (onDone) onDone();
      };

      overlay.addEventListener('click', finish);
      this.timer = setTimeout(finish, 2150);

      const animate = () => {
        if (done) return;
        o1 -= 0.28;
        o2 += 0.24;
        o3 -= 0.36;
        tp1.setAttribute('startOffset', `${o1.toFixed(2)}%`);
        tp2.setAttribute('startOffset', `${o2.toFixed(2)}%`);
        tp3.setAttribute('startOffset', `${o3.toFixed(2)}%`);
        this.rafId = requestAnimationFrame(animate);
      };
      this.rafId = requestAnimationFrame(animate);
    }
  };

  /* ==================== 7.99992 21st.dev Droste Word Tunnel 自动章节转场 ==================== */
  const DrosteTransition = {
    rafId: null,
    timer: null,
    presets: {
      ch02_clue: [
        'CHAPTER 02 • 端倪 • DEAD YET ALIVE • 死而复生 • ',
        'KAWAKAMI TOMIE • 川上富江 • WHO ARE YOU • 档案无误 • ',
        'DEATH NOTE NEVER MISSES • 死亡笔记不会出错 • 02 • '
      ],
      ch06_visit: [
        'CHAPTER 06 • 夜访 • TWO HOURS LEFT • 深夜登门 • ',
        'TORN NOTE PAPER • 撕下的纸条 • LAST RESORT • 预备保险 • ',
        'WHY WATCH THE CLOCK • 你一直在看表 • TOMIE • '
      ],
      ch09_pawn: [
        'CHAPTER 09 • 棋子 • WAKE UP LIGHT • 醒醒夜神月 • ',
        'MENTAL INTERFERENCE • 精神干涉 • MISE EN ABYME • ',
        'KENZAKI • GASOLINE • 无限循环 • SHINIGAMI • '
      ]
    },
    hasPreset(chapterId) {
      return !!this.presets[chapterId];
    },
    play(chapterId, meta, onDone) {
      const words = this.presets[chapterId];
      const overlay = $('droste-transition');
      const canvas = $('droste-trans-canvas');
      if (!words || !overlay || !canvas) {
        if (onDone) onDone();
        return;
      }

      $('droste-trans-num').textContent = meta.num;
      $('droste-trans-title').textContent = meta.title;
      $('droste-trans-sub').textContent = meta.sub;

      overlay.classList.remove('hidden', 'fading');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      const ctx = canvas.getContext('2d');

      SFX.slash();
      let done = false;
      const startTs = performance.now();
      const totalMs = 2050;
      const isP3R = $('game-root').classList.contains('p3r-mode');
      const accent = isP3R ? '#00d2ff' : '#e60012';
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

      const finish = () => {
        if (done) return;
        done = true;
        cancelAnimationFrame(this.rafId);
        clearTimeout(this.timer);
        overlay.removeEventListener('click', finish);
        overlay.classList.add('hidden');
        overlay.classList.remove('fading');
        if (onDone) onDone();
      };

      overlay.addEventListener('click', finish);
      this.timer = setTimeout(finish, totalMs);

      const render = (now) => {
        if (done) return;
        const elapsed = now - startTs;
        const p = Math.min(1, elapsed / totalMs);
        if (p >= 0.8 && !overlay.classList.contains('fading')) {
          overlay.classList.add('fading');
        }

        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = isP3R ? '#040a16' : '#050509';
        ctx.fillRect(0, 0, w, h);

        // 先加速坠入再平稳穿梭的递归相位
        const phase = still ? 0.3 : p * 3.6 + p * p * 1.8;
        const frac = phase % 1;
        const layers = 18;
        const ratio = 1.38;
        const base = 18;

        for (let i = 0; i < layers; i++) {
          const depth = i + frac;
          const scale = Math.pow(ratio, depth);
          const boxW = base * scale * 1.48;
          const boxH = base * scale * 0.92;
          if (boxW < 14 || boxW > w * 2.9) continue;

          const norm = depth / layers;
          const alpha = Math.min(1, Math.sin(norm * Math.PI) * 1.32);
          const rot = still ? 0 : (depth - layers * 0.48) * 0.095;
          const idxAbs = i - Math.floor(phase);
          const isAccent = ((idxAbs % 3) + 3) % 3 === 0;
          const textColor = isAccent ? accent : (i % 2 === 0 ? '#ffffff' : '#9ca3af');
          const word = words[((idxAbs % words.length) + words.length) % words.length];
          const textStr = (word + word).slice(0, 28);

          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.rotate(rot);
          ctx.globalAlpha = Math.max(0.06, alpha);

          ctx.strokeStyle = isAccent ? accent : 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = Math.max(1, scale * 0.042);
          ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

          const fs = Math.max(7, Math.min(46, boxH * 0.125));
          ctx.font = `900 ${fs.toFixed(1)}px "PingFang SC", "Courier New", sans-serif`;
          ctx.fillStyle = textColor;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // 四边递归环绕文字
          ctx.fillText(textStr, 0, -boxH / 2 - fs * 0.62, boxW * 0.98);
          ctx.save();
          ctx.rotate(Math.PI);
          ctx.fillText(textStr, 0, -boxH / 2 - fs * 0.62, boxW * 0.98);
          ctx.restore();
          ctx.save();
          ctx.rotate(-Math.PI / 2);
          ctx.fillText(textStr.slice(0, 16), 0, -boxW / 2 - fs * 0.62, boxH * 0.94);
          ctx.restore();
          ctx.save();
          ctx.rotate(Math.PI / 2);
          ctx.fillText(textStr.slice(0, 16), 0, -boxW / 2 - fs * 0.62, boxH * 0.94);
          ctx.restore();

          ctx.restore();
        }

        if (p < 1) {
          this.rafId = requestAnimationFrame(render);
        } else {
          finish();
        }
      };

      this.rafId = requestAnimationFrame(render);
    }
  };

  /* ==================== 7.99995 设置控制中心与 P3R 月相日历微件辅助函数 ==================== */
  const CHAPTER_CLOCK_MAP = {
    ch00_op: { time: 'RAIN NIGHT', moonCx: 22 },
    ch01_meet: { time: 'DAY 01 · RAIN', moonCx: 23.5 },
    ch02_clue: { time: 'DAY 02 · NOON', moonCx: 25 },
    ch03_verify: { time: '18:25 · DUSK', moonCx: 26.5 },
    ch04_face: { time: 'DAY 04 · LAB', moonCx: 28 },
    ch05_experiment: { time: 'DARK HOUR', moonCx: 30 },
    ch06_visit: { time: '23:40 · NIGHT', moonCx: 32 },
    ch07_revisit: { time: '00:15 · YARD', moonCx: 34 },
    ch08_enter: { time: '01:05 · DEAL', moonCx: 36 },
    ch09_pawn: { time: '01:40 · SIEGE', moonCx: 38 },
    ch10_apple: { time: '02:10 · FIRE', moonCx: 40 },
    ch11_confront: { time: 'FULL MOON', moonCx: 44 },
    route_d_tomie: { time: 'DAWN · ∞', moonCx: 44 }
  };

  function updateP3RCalendarHud(chapterId) {
    const info = CHAPTER_CLOCK_MAP[chapterId] || { time: 'MIDNIGHT', moonCx: 26 };
    if ($('hud-time-badge')) $('hud-time-badge').textContent = info.time;
    const moon = $('p3r-moon-shadow');
    if (moon) moon.setAttribute('cx', String(info.moonCx));
  }

  function buildSettingsPalettes() {
    const row = $('settings-palette-row');
    if (!row) return;
    const cur = $('game-root').getAttribute('data-palette') || 'crimson';
    row.innerHTML = '';
    PALETTES.forEach((p) => {
      const chip = document.createElement('button');
      chip.className = `sp-chip${cur === p.id ? ' active' : ''}`;
      chip.innerHTML = `<span class="sp-dot" style="background:${p.swatches[0]}"></span>${p.name.split(' · ')[0]}`;
      chip.addEventListener('click', () => applyPalette(p.id));
      row.appendChild(chip);
    });
  }

  function openSettingsDrawer() {
    $('game-root').classList.add('modal-open');
    buildSettingsPalettes();
    updateHudStats();
    $('btn-settings-title').classList.toggle('hidden', !$('title-screen').classList.contains('hidden'));
    $('settings-drawer').classList.remove('hidden');
  }

  function closeSettingsDrawer() {
    $('settings-drawer').classList.add('hidden');
    if ($('chapter-modal').classList.contains('hidden')) {
      $('game-root').classList.remove('modal-open');
    }
  }

  /* ==================== 8. 事件绑定与初始化 ==================== */
  function resetRun() {
    STATE.stats = { san: 100, suspicion: 0, obsession: 0, ryuk: 50 };
    STATE.flags = { chosenTomie: 'grey' };
    STATE.currentEnding = null;
    updateHudStats();
  }

  function bindEvents() {
    $('btn-start-game').addEventListener('click', () => {
      SFX.click();
      resetRun();
      startChapter('ch00_op');
    });

    $('btn-open-gallery').addEventListener('click', () => {
      SFX.click();
      openModal('chapters');
    });

    $('btn-quick-bullet').addEventListener('click', () => {
      SFX.click();
      resetRun();
      startChapter('ch11_confront', true);
      setCG(null);
      STATE.lineIndex = 3;
      renderCurrentLine();
    });

    $('dialogue-box').addEventListener('click', () => {
      SFX.click();
      advanceLine();
    });

    $('btn-exp-continue').addEventListener('click', () => {
      SFX.click();
      $('experiment-ui').classList.add('hidden');
      STATE.activeMiniGame = null;
      $('dialogue-ui').classList.remove('hidden');
      STATE.lineIndex += 1;
      renderCurrentLine();
    });

    $('btn-dn-submit').addEventListener('click', submitDeathNotePuzzle);

    $('btn-settings-open').addEventListener('click', () => {
      SFX.click();
      openSettingsDrawer();
    });

    $('btn-settings-close').addEventListener('click', () => {
      SFX.click();
      closeSettingsDrawer();
    });

    $('settings-drawer').addEventListener('click', (e) => {
      if (e.target === $('settings-drawer')) closeSettingsDrawer();
    });

    $('btn-settings-gallery').addEventListener('click', () => {
      SFX.click();
      closeSettingsDrawer();
      openModal('chapters');
    });

    $('btn-settings-title').addEventListener('click', () => {
      SFX.click();
      closeSettingsDrawer();
      hideAllLayers();
      $('top-hud').classList.add('hidden');
      setTheme('p5','home');
      $('title-screen').classList.remove('hidden');
      Tide.wipe();
    });

    $('bgm-volume-slider').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      $('bgm-volume-val').textContent = `${v}%`;
      BGM.volume = v / 100;
      if (BGM.audio && BGM.enabled) BGM.audio.volume = BGM.volume;
    });

    $('btn-spotlight-egg').addEventListener('click', () => {
      CursorSpotlight.toggle();
    });

    $('btn-title-p3r').addEventListener('click', () => {
      P3R.toggleMode();
    });

    $('btn-p3r').addEventListener('click', () => {
      P3R.toggleMode();
    });

    $('btn-bgm').addEventListener('click', () => {
      const on = BGM.toggle();
      $('btn-bgm').classList.toggle('on', on);
      $('btn-bgm').setAttribute('aria-checked', String(on));
      SFX.click();
    });

    $('btn-sound').addEventListener('click', () => {
      SFX.enabled = !SFX.enabled;
      $('btn-sound').classList.toggle('on', SFX.enabled);
      $('btn-sound').setAttribute('aria-checked', String(SFX.enabled));
      if (SFX.enabled) SFX.click();
    });

    $('btn-chapters').addEventListener('click', () => {
      SFX.click();
      openModal('chapters');
    });

    $('btn-close-modal').addEventListener('click', () => {
      SFX.click();
      closeModal();
    });

    $('chapter-modal').addEventListener('click', (e) => {
      if (e.target === $('chapter-modal')) closeModal();
    });

    $('cg-lightbox').addEventListener('click', () => {
      $('cg-lightbox').classList.add('hidden');
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX.click();
        switchModalTab(btn.dataset.tab);
      });
    });

    $('btn-play-route-d').addEventListener('click', () => {
      SFX.click();
      startChapter('route_d_tomie');
    });

    $('btn-ending-gallery').addEventListener('click', () => {
      SFX.click();
      openModal('endings');
    });

    $('btn-restart-title').addEventListener('click', () => {
      SFX.click();
      hideAllLayers();
      $('top-hud').classList.add('hidden');
      setTheme('p5','home');
      $('title-screen').classList.remove('hidden');
      Tide.wipe();
    });

    // 弹丸准星鼠标跟随
    window.addEventListener('mousemove', (e) => {
      const ch = $('dangan-crosshair');
      if (!ch.classList.contains('hidden')) {
        ch.style.left = `${e.clientX}px`;
        ch.style.top = `${e.clientY}px`;
      }
    });

    // 键盘空格/回车推进对话（也支持在剧情演出特效中一键退出继续）
    window.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || $('tide-deck').open || $('op-pv')?.open) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (e.target.closest('button, input') || !$('cg-lightbox').classList.contains('hidden')) return;
        if (STATE.activeEgg) {
          e.preventDefault();
          const map = {
            bloom: BloomGarden,
            frost: FrostGlassEgg,
            droste: DrosteTunnelEgg,
            blueprint: BlueprintLogoEgg,
            fiber: FiberOpticEgg,
            moire: MoireWordEgg
          };
          if (map[STATE.activeEgg]) map[STATE.activeEgg].close();
          return;
        }
        if (
          !$('dialogue-ui').classList.contains('hidden') &&
          $('chapter-modal').classList.contains('hidden') &&
          $('settings-drawer').classList.contains('hidden')
        ) {
          e.preventDefault();
          advanceLine();
        }
      } else if (e.code === 'Escape') {
        if (!$('moire-word-ui').classList.contains('hidden')) MoireWordEgg.close();
        else if (!$('fiber-logo-ui').classList.contains('hidden')) FiberOpticEgg.close();
        else if (!$('blueprint-logo-ui').classList.contains('hidden')) BlueprintLogoEgg.close();
        else if (!$('droste-tunnel-ui').classList.contains('hidden')) DrosteTunnelEgg.close();
        else if (!$('frost-glass-ui').classList.contains('hidden')) FrostGlassEgg.close();
        else if (!$('bloom-garden-ui').classList.contains('hidden')) BloomGarden.close();
        else if (!$('settings-drawer').classList.contains('hidden')) closeSettingsDrawer();
        else if (!$('cg-lightbox').classList.contains('hidden')) $('cg-lightbox').classList.add('hidden');
        else if (!$('chapter-modal').classList.contains('hidden')) closeModal();
      }
    });
  }

  P3R.init();
  applyPalette(loadPersistent().palette || 'p3r', true);
  Tide.init({
    click: () => SFX.click(),
    settings: openSettingsDrawer,
    preview: getChapterPreviewImage,
    start: id => { SFX.click(); resetRun(); startChapter(id); }
  });
  initMagneticButtons();
  bindEvents();
})();
