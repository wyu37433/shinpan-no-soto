/* 审判之外 | 现场、处刑、重生与终局剧场演出（全高清 CG + 动态特写镜头合成版） */
const Judgment = (() => {
  'use strict';
  const $ = id => document.getElementById(id);

  // [编号, 主CG路径, 副CG/叠加路径, 场景标签, 大标题, 副标题, 时长(秒), 模式]
  const scenes = {
    alley:        ['01', 'assets/cg_alley_fight.jpg',       null,                        '雨夜暗巷',       '现场发现', '两人倒地，身份未明。',             3.4, 'crime'],
    record:       ['02', 'assets/cg_02_duel.jpg',           null,                        '教务处档案室',   '死亡记录', '昨夜死亡。今晨到校。',             3.5, 'record'],
    river:        ['03', 'assets/cg_exec_deathnote.jpg',    null,                        '河堤 · 18:25',  '因果处刑', '手表走到约定的那一分钟。',         3.8, 'exec_dn'],
    revive:       ['03', 'assets/cg_rebirth_riverbank.jpg', 'assets/fx_rebirth_veins.png','河堤 · 同一现场','绝境复生', '她睁开了眼睛，重新坐了起来。',     3.4, 'rebirth'],
    lab_heart:    ['05', 'assets/cg_rebirth_factory.jpg',   'assets/fx_rebirth_veins.png','废弃厂房 · 心跳','无限增殖', '心跳消失后，积水里又站起了一道影子。', 3.4, 'lab_rebirth'],
    lab_fall:     ['05', 'assets/cg_rebirth_factory.jpg',   'assets/fx_rebirth_veins.png','废弃厂房 · 坠落','细胞分裂', '倒影从中间裂成了两道。',           3.4, 'lab_rebirth'],
    lab_electric: ['05', 'assets/cg_rebirth_factory.jpg',   'assets/fx_rebirth_veins.png','废弃厂房 · 电流','电击复起', '强光熄灭了。她依然微笑着站在那里。', 3.4, 'lab_electric'],
    lab_fire:     ['05', 'assets/cg_exec_inferno.jpg',      null,                        '废弃厂房 · 烈焰','再生中止', '这一次，灰烬里没有再长出新的富江。', 3.7, 'exec_fire'],
    blaze:        ['10', 'assets/cg_exec_inferno.jpg',      null,                        '二楼卧室 · 火海','烈焰处刑', '火光吞没纸页，最后一行条款正式生效。', 4.1, 'exec_fire'],
    cell:         ['11', 'assets/cg_exec_deathnote.jpg',    null,                        '单人牢房 · 监控','暗室裁决', '心跳骤停。审讯室的录像没有中断。', 3.9, 'exec_cell'],
    reverse:      ['D',  'assets/cg_rebirth_mirror.jpg',    'assets/fx_rebirth_veins.png','碎镜 · 逆位视角','反噬处刑', '这一次，握住黑笔的人是她。',       4.0, 'rebirth_mirror'],
    end_a1:       ['A1', 'assets/cg_end_a1.jpg',            null,                        '终局裁决',       '审判之外', '笔记不翼而飞，案件远未终结。',     3.3, 'ending'],
    end_a2:       ['A2', 'assets/cg_exec_deathnote.jpg',    'assets/cg_end_a2.jpg',      '终局裁决',       '新世界之神','因果重归掌控，笔记回到原主手中。', 3.5, 'ending_morph'],
    end_b:        ['B',  'assets/cg_exec_scale_verdict.jpg',null,                        '终局裁决',       '天秤裁决', '锁链落下，天秤倒向了真相的一侧。', 3.7, 'exec_verdict'],
    end_c:        ['C',  'assets/cg_end_c.jpg',             'assets/fx_rebirth_veins.png','终局裁决',       '理智崩塌', '最后一根线也落进了她的手里。',     3.5, 'rebirth'],
    end_d:        ['D',  'assets/cg_rebirth_mirror.jpg',    'assets/fx_rebirth_veins.png','终局裁决',       '无限增殖', '碎镜之后，传来一模一样的笑声。',   3.7, 'rebirth_mirror']
  };

  const imgCache = {};
  function getImg(src) {
    if (!src) return null;
    if (!imgCache[src]) {
      const im = new Image();
      im.src = src;
      im.onload = () => { if (active) active.drawn = false; };
      imgCache[src] = im;
    }
    return imgCache[src];
  }
  // 预加载核心处决与重生 CG 及血管叠层，确保触发零延迟
  [
    'assets/cg_exec_deathnote.jpg', 'assets/cg_exec_inferno.jpg',
    'assets/cg_exec_scale_verdict.jpg', 'assets/cg_rebirth_riverbank.jpg',
    'assets/cg_rebirth_factory.jpg', 'assets/cg_rebirth_mirror.jpg',
    'assets/fx_rebirth_veins.png'
  ].forEach(getImg);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.id = 'judgment';
  layer.hidden = true;
  layer.innerHTML = '<canvas aria-hidden="true"></canvas><div role="status"></div><button type="button" aria-label="跳过本次演出">跳过　▸▸</button>';
  document.body.append(layer);

  const css = document.createElement('style');
  css.textContent = `
    #fx-layer #lewitt-transition,#fx-layer #ribbon-transition{pointer-events:auto}
    #judgment{position:fixed;inset:0;background:#040611;color:#fff;z-index:9998;overflow:hidden;cursor:pointer;touch-action:manipulation}
    #judgment[hidden]{display:none}
    #judgment canvas{position:absolute;width:100%;height:100%;inset:0}
    #judgment button{position:absolute;right:max(3%,env(safe-area-inset-right));top:max(3.2%,env(safe-area-inset-top));cursor:pointer;border:1px solid rgba(255,255,255,.55);background:linear-gradient(125deg,rgba(8,12,26,.92),rgba(28,8,20,.88));color:#fff;font:800 clamp(13px,1.75vmin,22px) var(--font-main);padding:.56em 1.15em;transform:skew(-10deg);box-shadow:3px 3px 0 rgba(230,0,18,.85),0 0 18px rgba(0,210,255,.32);transition:background .16s,color .16s,transform .16s}
    #judgment button:is(:hover,:focus-visible){background:#fff;color:#050816;transform:skew(-10deg) translateY(-2px)}
    #judgment [role=status]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  `;
  document.head.append(css);

  const canvas = layer.firstElementChild;
  const c = canvas.getContext('2d');
  const skip = layer.lastElementChild;

  const ink = '#040614', snow = '#fffefb', crimson = '#ff1744', pink = '#ff007f', aqua = '#00e5ff', gold = '#ffd166';
  const sans = '"PingFang SC","Microsoft YaHei",sans-serif';
  const serif = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
  const bold = '"Arial Black",Arial,sans-serif';
  const pi = Math.PI, tau = pi * 2;
  const clamp = x => Math.min(1, Math.max(0, x));
  const easeOut = x => 1 - (1 - clamp(x)) ** 4;
  const smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); };

  let seed = 41011;
  const rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const rnd = Array.from({ length: 180 }, () => [rng(), rng(), rng(), rng(), rng()]);

  let W, H, port, k, active = null, frameId = 0, elapsed = 0, last = 0, paused = false;

  function scope(x, y, angle, scale, fn) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale); fn(); c.restore();
  }
  function alpha(a, fn) {
    if (a <= 0.004) return;
    c.save(); c.globalAlpha *= clamp(a); fn(); c.restore();
  }
  function box(x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function path(p, fill, stroke, w = 1) {
    if (typeof p === 'string') p = new Path2D(p);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(p); }
    return p;
  }
  function line(x, y, x2, y2, col, width = 1) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = width; c.stroke();
  }
  function disc(x, y, r, fill, stroke, w) {
    const p = new Path2D(); p.arc(x, y, Math.max(0.01, r), 0, tau); return path(p, fill, stroke, w);
  }
  function label(text, x, y, size, color, f = sans, weight = '900', align = 'center', rim = 0) {
    c.font = `${weight} ${size}px ${f}`;
    c.textBaseline = 'middle'; c.textAlign = align;
    if (rim) { c.lineWidth = rim; c.strokeStyle = ink; c.strokeText(text, x, y); }
    c.fillStyle = color; c.fillText(text, x, y);
  }
  function grad(x, y, u, v, ...cols) {
    const g = c.createLinearGradient(x, y, u, v);
    cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
    return g;
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    const d = Math.min(devicePixelRatio || 1, 2, 2304 / Math.max(w, h));
    port = h > w * 1.08;
    k = port ? Math.min(w / 910, h / 1280) : Math.min(w / 1440, h / 820);
    W = w / k; H = h / k;
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    c.setTransform(k * d, 0, 0, k * d, canvas.width / 2, canvas.height / 2);
    c.lineJoin = 'round';
  }

  function drawCover(im, zoom = 1.05, panX = 0, panY = 0, rot = 0, op = 1, blend = 'source-over') {
    if (!im || !im.naturalWidth || op <= 0.004) return;
    c.save();
    c.globalAlpha *= clamp(op);
    c.globalCompositeOperation = blend;
    if (rot) c.rotate(rot);
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom;
    const iw = im.naturalWidth * s;
    const ih = im.naturalHeight * s;
    c.drawImage(im, -iw / 2 + panX, -ih / 2 + panY, iw, ih);
    c.restore();
  }

  function drawVeins(veinImg, t, intensity = 1) {
    if (!veinImg || !veinImg.naturalWidth) return;
    const beat = 0.56 + 0.44 * Math.pow(Math.max(0, Math.sin(t * 4.8)), 2);
    const scale = 1.02 + beat * 0.045;
    drawCover(veinImg, scale, 0, 0, 0, clamp(beat * intensity * 0.92), 'screen');
  }

  function drawParticles(t, col, style = 'embers') {
    c.save();
    for (const [a, b, z, f, r] of rnd.slice(0, style === 'rain' ? 120 : 85)) {
      if (style === 'rain') {
        const x = (((a + 2 - t * 0.14 * (0.5 + z)) % 1) - 0.5) * W * 1.15;
        const y = (((b + 9 + t * 1.25 * (0.5 + z)) % 1) - 0.5) * H * 1.15;
        c.globalAlpha = 0.22 + f * 0.42;
        line(x, y, x - 9 * z, y + 60 * z, col, 1 + z * 1.4);
      } else if (style === 'embers') {
        const x = (((a + Math.sin(t * 1.8 + r * 20) * 0.05) % 1) - 0.5) * W * 1.1;
        const y = (((b + 5 - t * (0.28 + z * 0.34)) % 1) - 0.5) * H * 1.1;
        c.globalAlpha = (0.35 + f * 0.65) * (0.6 + 0.4 * Math.sin(t * 8 + a * 30));
        scope(x, y, t * f * 5, 0.5 + z * 1.2, () => {
          box(-4, -2, 8, 4, r < 0.45 ? gold : col);
        });
      } else {
        // 玻璃/光尘碎片
        const x = (((a + Math.cos(t + r * 12) * 0.03) % 1) - 0.5) * W * 1.1;
        const y = (((b + 4 - t * (0.12 + z * 0.16)) % 1) - 0.5) * H * 1.1;
        c.globalAlpha = 0.28 + f * 0.48;
        scope(x, y, t * (f - 0.5) * 4, 0.4 + z, () => {
          path('M0 -9 L6 0 L0 9 L-6 0 Z', r < 0.5 ? col : snow);
        });
      }
    }
    c.restore();
  }

  function drawShardsBurst(t, col, count = 64) {
    if (t <= 0 || t >= 2.2) return;
    alpha(clamp(1.2 - t * 0.65), () => {
      for (const [a, b, z, f, r] of rnd.slice(0, count)) {
        const ang = a * tau;
        const dist = (140 + b * 920) * (1 - Math.exp(-3.4 * t)) + t * 90;
        const x = Math.cos(ang) * dist;
        const y = Math.sin(ang) * dist * 0.78 + 260 * t * t - 140 * t;
        scope(x, y, a * 6 + f * t * 11, 0.35 + z * 1.15, () => {
          c.scale(Math.cos(r * 7 + t * 6), 1);
          path('M-22 -6 L24 -12 L8 18 L-14 14 Z',
            r < 0.32 ? 'rgba(10,16,38,0.85)' : r < 0.68 ? col : snow,
            snow, 1.4);
        });
      }
    });
  }

  function drawShockRings(t, col, x = 0, y = 0) {
    if (t <= 0 || t >= 1.2) return;
    for (let i = 0; i < 3; i++) {
      const u = clamp((t - i * 0.09) / 0.75);
      if (u <= 0 || u >= 1) continue;
      alpha((1 - u) * 0.8, () => {
        disc(x, y, 40 + easeOut(u) * Math.max(W, H) * 0.62, null, i === 1 ? snow : col, (1 - u) * 10 + 1.5);
      });
    }
  }

  function drawECG(t, y, revive = false) {
    const right = W / 2;
    const prog = clamp(t / 1.55);
    const cut = revive ? (1 - prog) : prog;
    const wave = x => {
      const q = ((x % 190) + 190) % 190;
      if (q > 76 && q < 128) return Math.sin((q - 76) * 0.19) * Math.sin((q - 76) * 0.062) * 56;
      return q > 18 && q < 50 ? Math.sin((q - 18) * 0.095) * 12 : 0;
    };
    const p = new Path2D();
    for (let x = 0; x <= W; x += 3) {
      const amp = revive
        ? clamp((cut * W - x + 60) / 70)
        : clamp((x - cut * W + 40) / 70);
      const v = wave(x + Math.round(t * 290)) * (revive ? (1 - amp) : amp);
      if (x === 0) p.moveTo(-right, y); else p.lineTo(x - right, y + v);
    }
    const col = revive ? aqua : pink;
    path(p, null, revive ? 'rgba(0,229,255,0.28)' : 'rgba(255,0,127,0.34)', 11);
    path(p, null, col, 2.8);
    disc(((t * 0.65) % 1) * W - right, y, 5.5, snow);
  }

  function drawClockWidget(t, rev) {
    const z = port ? 0.72 : 0.86;
    scope(port ? 0 : W * 0.30, port ? -H * 0.29 : -H * 0.19, -0.09, z, () => {
      const f = rev ? -t * 0.28 : Math.min(t / 1.35, 1);
      disc(0, 0, 128, 'rgba(4,8,24,0.82)', snow, 3.5);
      disc(0, 0, 116, null, rev ? aqua : pink, 2);
      for (let i = 0; i < 60; i++) {
        scope(0, 0, i * tau / 60, 1, () => box(-1.2, -114, i % 5 ? 2 : 4.5, i % 5 ? 7 : 16, i % 5 ? snow : (rev ? aqua : pink)));
      }
      scope(0, 0, f * tau, 1, () => { line(0, 18, 0, -98, rev ? aqua : pink, 5); disc(0, -96, 5.5, snow); });
      box(-118, -36, 236, 72, 'rgba(4,6,20,0.92)');
      label(f < 0.96 && !rev ? '18:24' : '18:25', 0, 2, 64, snow, bold, 'italic 1000');
      label(rev ? 'REVIVAL' : 'DEADLINE', 0, 62, 16, rev ? aqua : gold, bold);
    });
  }

  function drawTape(y, angle, t, caption, col = gold) {
    if (t < 0) return;
    scope(0, y, angle, 1, () => {
      c.translate((1 - easeOut(t / 0.28)) * W * 1.4 - t * 44, 0);
      const w = W * 1.5;
      box(-w, -24, w * 2, 48, ink);
      box(-w, -22, w * 2, 44, col);
      for (let i = -7; i < 8; i++) {
        const x = i * 340;
        label(caption, x, 0, 22, ink, bold, 'italic 1000');
        for (let a = 0; a < 3; a++) line(x + 148 + a * 12, -22, x + 130 + a * 12, 22, ink, 7);
      }
    });
  }

  function drawLightning(t, intensity) {
    if (intensity <= 0.05) return;
    c.save();
    c.globalAlpha = intensity;
    for (let n = 0; n < 3; n++) {
      const p = new Path2D();
      let lx = (n - 1) * W * 0.26 + Math.sin(t * 42 + n) * 40;
      p.moveTo(lx, -H / 2);
      for (let j = 1; j <= 10; j++) {
        lx += Math.sin(j * 97 + t * 55 + n * 7) * 68;
        p.lineTo(lx, -H / 2 + (H * j) / 10);
      }
      path(p, null, 'rgba(0,190,255,0.55)', 12);
      path(p, null, snow, 3.2);
    }
    c.restore();
  }

  function drawShutter(t) {
    const f = 1 - easeOut(t / 0.34);
    if (f <= 0.004) return;
    const j = (W + H) * 0.55;
    scope(0, 0, -0.105, 1, () => {
      for (let n = -3; n <= 3; n++) {
        const y = (n * j) / 3.5;
        box(-j + (n % 2 ? -1 : 1) * (1 - f) * j * 2, y, j * 2, j / 3.5 + 3, ink);
      }
    });
  }

  function drawHeadline(t, at, accent) {
    const [num, , , place, word, desc, duration] = active.data;
    const v = easeOut((t - at) / 0.28);
    const titleSize = port ? 92 : 76;
    const y = port ? H * 0.28 : H * 0.29;
    const left = port ? 0 : -W * 0.24;

    // 左上角案件/章节编号牌
    scope(-W / 2 + (port ? 46 : 62), -H / 2 + (port ? 96 : 64), -0.035, port ? 1.05 : 1, () => {
      c.transform(1, 0, -0.12, 1, 0, 0);
      box(-8, -28, 134, 54, accent);
      label((active.id.startsWith('end') ? 'END ' : 'FILE ') + num, 59, -1, 24, ink, bold, 'italic 1000');
      box(125, -28, place.length * 24 + 42, 54, 'rgba(4,8,24,0.9)');
      label(place, 145, -1, 22, snow, sans, '900', 'left');
    });

    // 主视觉标题块
    if (v > 0.01) {
      alpha(v, () => scope(left - (1 - v) * 420, y, -0.052, 1, () => {
        c.transform(1, 0, -0.1, 1, 0, 0);
        const w = Math.max(300, titleSize * word.length + 68);
        box(-w / 2 + 10, -titleSize * 0.58 + 10, w, titleSize * 1.18, accent);
        box(-w / 2, -titleSize * 0.58, w, titleSize * 1.18, 'rgba(5,8,20,0.92)');
        box(-w / 2, -titleSize * 0.58, w, 4, snow);
        label(word, 0, -2, titleSize, snow, serif, '1000', 'center', 2);

        const subSize = port ? 30 : 24;
        const subW = Math.min(W * 0.86, desc.length * subSize + 52);
        const sx = port ? 0 : (subW - w) / 2 - 18;
        box(sx - subW / 2, titleSize * 0.62, subW, subSize * 1.75, accent);
        label(desc, sx, titleSize * 0.62 + subSize * 0.87, subSize, ink, sans, '900');
      }));
    }

    // 底部极细进度条
    box(-W / 2, H / 2 - 6, W * clamp(t / duration), 6, accent);
  }

  function draw(t) {
    const { id, data, extra } = active;
    const [, mainSrc, subSrc, , , , duration, mode] = data;
    const mainImg = getImg(mainSrc);
    const subImg = getImg(subSrc);
    const hit = mode.startsWith('exec') ? 1.15 : mode.startsWith('rebirth') || mode.startsWith('lab') ? 0.95 : 1.05;
    const reveal = hit + 0.34;
    const accent =
      mode === 'exec_fire' || mode === 'exec_verdict' ? gold :
      mode === 'rebirth' || mode === 'lab_electric' ? aqua :
      mode === 'ending_morph' ? aqua :
      crimson;

    box(-W / 2, -H / 2, W, H, ink);

    // 动态镜头摇移 + 爆点冲击震动
    const shakePow = t >= hit && t < hit + 0.38 ? (1 - (t - hit) / 0.38) * 18 : 0;
    const shX = Math.cos(t * 74) * shakePow;
    const shY = Math.sin(t * 91) * shakePow;
    const impactPunch = t >= hit ? 1 + 0.085 * (1 - easeOut((t - hit) / 0.36)) : 1;
    const kenBurns = (1.16 - 0.12 * easeOut(t / 1.4) + t * 0.018) * impactPunch;
    const panX = Math.sin(t * 0.65) * 16 + shX;
    const panY = Math.cos(t * 0.5) * 8 + shY;

    // 1. 全屏高清 CG 基底（ending_morph 在 hit 后平滑切至结局 CG）
    if (mode === 'ending_morph' && subImg && t > hit) {
      const blendP = smooth((t - hit) / 0.55);
      drawCover(mainImg, kenBurns, panX, panY, 0, 1 - blendP * 0.95);
      drawCover(subImg, 1.04 + (1 - blendP) * 0.14, panX * 0.5, panY * 0.5, 0, blendP);
    } else {
      drawCover(mainImg, kenBurns, panX, panY, 0, 1);
    }

    // 2. 重生分身重影特效（废弃厂房 / 碎镜）
    if ((mode === 'lab_rebirth' || mode === 'lab_electric' || mode === 'rebirth_mirror') && t > hit) {
      const ghost = (1 - easeOut((t - hit) / 0.85)) * 0.42;
      drawCover(mainImg, kenBurns * 1.04, panX - 36, panY, -0.02, ghost, 'screen');
      drawCover(mainImg, kenBurns * 1.04, panX + 36, panY, 0.02, ghost, 'screen');
    }

    // 3. 电影压暗渐晕，突出画面焦点与文字可读性
    const vig = c.createRadialGradient(0, 0, Math.min(W, H) * 0.22, 0, 0, Math.max(W, H) * 0.72);
    vig.addColorStop(0, 'rgba(4,6,20,0.06)');
    vig.addColorStop(0.7, 'rgba(4,6,20,0.34)');
    vig.addColorStop(1, 'rgba(4,6,20,0.82)');
    box(-W / 2, -H / 2, W, H, vig);

    // 4. 分模式专属剧场特效层
    if (mode === 'crime') {
      drawParticles(t, '#b5eaff', 'rain');
      drawTape(port ? 320 : 230, 0.09, t - hit, 'DO NOT CROSS // 案发现场', gold);
      drawTape(port ? -260 : -210, -0.09, t - hit - 0.12, 'FILE 01 // RAIN ALLEY', gold);
    } else if (mode === 'record') {
      drawParticles(t, snow, 'shards');
      if (t > hit) {
        const s = easeOut((t - hit) / 0.18);
        scope(W * 0.24, -H * 0.14, -0.18, 1 + 1.8 * (1 - s), () => {
          alpha(s, () => {
            path('M-156 -44 H156 V44 H-156 Z', 'rgba(10,4,12,0.72)', crimson, 6);
            label('死亡确认', 0, 0, 46, crimson, serif, '1000');
          });
        });
      }
      if (t > hit + 0.55) {
        const s2 = easeOut((t - hit - 0.55) / 0.22);
        scope(W * 0.27, H * 0.06, 0.09, 0.8 + 0.25 * s2, () => {
          alpha(s2, () => {
            box(-132, -34, 264, 68, '#0050d8');
            label('今晨出席', 0, 0, 38, snow, sans, '900');
          });
        });
      }
    } else if (mode === 'exec_dn') {
      drawClockWidget(t, false);
      drawECG(t, H * 0.06, false);
      drawShockRings(t - hit, crimson);
      drawParticles(t, crimson, 'shards');
    } else if (mode === 'exec_cell') {
      // 牢房监控扫描线 + 阴影栅栏 + 心脏骤停心电图
      for (let i = -5; i <= 5; i++) {
        const bx = i * 140 + (1 - easeOut(t / 0.8)) * 220;
        box(bx - 6, -H / 2, 16, H, 'rgba(2,6,18,0.45)');
      }
      for (let sy = -H / 2; sy < H / 2; sy += 6) box(-W / 2, sy, W, 1.5, 'rgba(0,0,0,0.28)');
      label('● REC   CAM / 04   ISOLATION CELL', 0, -H * 0.39, port ? 24 : 18, snow, bold);
      drawECG(t, H * 0.08, false);
      drawShockRings(t - hit, crimson);
    } else if (mode === 'exec_fire') {
      drawParticles(t, '#ff521b', 'embers');
      drawShockRings(t - hit, gold);
      drawShardsBurst(t - hit, '#ff5a1f', 54);
      if (id === 'lab_fire' && t > hit + 0.22) {
        const s = easeOut((t - hit - 0.22) / 0.22);
        scope(0, -H * 0.28, -0.04, 0.9 + 0.1 * s, () => {
          alpha(s, () => {
            box(-190, -30, 380, 60, 'rgba(8,6,14,0.88)');
            box(-190, 26, 380, 4, gold);
            label('✔ 弱点锁定 · 未观察到再生', 0, -2, 26, gold, sans, '900');
          });
        });
      }
    } else if (mode === 'exec_verdict') {
      // L 天秤裁决：金色铁栏坠落 + 金红冲击波
      for (let i = -5; i <= 5; i++) {
        const by = -H * (1 - easeOut((t - hit - Math.abs(i) * 0.05) / 0.42));
        box(i * 155 - 12, by - H / 2, 22, H, 'rgba(4,8,20,0.52)');
        box(i * 155 - 12, by - H / 2, 2.5, H, 'rgba(255,215,120,0.65)');
      }
      drawShockRings(t - hit, gold);
      drawParticles(t, gold, 'embers');
    } else if (mode === 'rebirth' || mode === 'lab_rebirth' || mode === 'lab_electric' || mode === 'rebirth_mirror') {
      drawVeins(subImg, t, mode === 'rebirth_mirror' ? 1.05 : 0.95);
      if (mode === 'rebirth') {
        drawClockWidget(t, true);
        drawECG(t, H * 0.07, true);
        drawTape(-H * 0.34, -0.09, t - 0.2, 'DEATH RECORD REVOKED', aqua);
      }
      if (mode === 'lab_electric') {
        drawLightning(t, Math.max(0, 1 - Math.abs(t - hit) * 2.1));
      }
      drawShockRings(t - hit, mode === 'rebirth_mirror' ? pink : aqua);
      drawShardsBurst(t - hit, mode === 'rebirth_mirror' ? pink : aqua, mode === 'rebirth_mirror' ? 76 : 48);
      if ((mode === 'lab_rebirth' || mode === 'lab_electric') && extra && extra.count && t > hit + 0.18) {
        const s = easeOut((t - hit - 0.18) / 0.24);
        scope(0, -H * 0.28, -0.04, 0.9 + 0.1 * s, () => {
          alpha(s, () => {
            box(-175, -30, 350, 60, 'rgba(6,8,22,0.88)');
            box(-175, 26, 350, 4, pink);
            label('现存富江个体  ×  ' + extra.count, 0, -2, 28, snow, sans, '900');
          });
        });
      }
    } else {
      // ending / ending_morph
      drawShockRings(t - hit, accent);
      drawShardsBurst(t - hit, accent, 52);
      drawParticles(t, accent, 'shards');
    }

    // 5. 爆点白闪
    const fl = t - hit;
    if (fl >= 0 && fl < 0.16) {
      alpha(0.72 * (1 - fl / 0.16), () => box(-W / 2, -H / 2, W, H, snow));
    }

    // 6. 标题排版与开合快门
    drawHeadline(t, reveal, accent);
    drawShutter(t);

    // 7. 退场淡黑
    if (!motion.matches) {
      alpha(smooth((t - duration + 0.26) / 0.26), () => box(-W / 2, -H / 2, W, H, ink));
    }

    // 8. 音效节拍同步
    if (!active.quiet) {
      const beats = [0, hit * 0.5, hit, reveal];
      for (let i = 0; i < beats.length; i++) {
        if (active.beats.has(i) || elapsed < beats[i]) continue;
        active.beats.add(i);
        if (elapsed - beats[i] > 0.24) continue;
        if (i === 0) cue('open');
        else if (i === 2) cue('hit');
        else if (i === 3) cue(mode.includes('rebirth') || id === 'end_a2' ? 'up' : 'fall');
        else cue('tick');
      }
    }
  }

  function cue(kind) {
    const ctx = active.sound?.ensureCtx?.();
    if (!ctx) return;
    if (!active.gain) {
      active.gain = ctx.createGain();
      active.gain.gain.value = 0.72;
      active.gain.connect(ctx.destination);
    }
    const bus = active.gain;
    function note(f, to, vol, d, delay, type = 'sine') {
      const osc = ctx.createOscillator(), g = ctx.createGain(), start = ctx.currentTime + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + d);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, start + d);
      osc.connect(g); g.connect(bus);
      osc.start(start); osc.stop(start + d + 0.01);
    }
    if (kind === 'tick') {
      note(1600, 449, 0.11, 0.088, 0, 'triangle');
      note(70, 45, 0.24, 0.19, 0.056);
    } else if (kind === 'open') {
      note(380, 54, 0.15, 0.73, 0, 'triangle');
      note(58, 46, 0.25, 1.4, 0);
      note(170, 173, 0.05, 1.12, 0.05);
      note(184, 179, 0.05, 0.92, 0.05);
    } else if (kind === 'hit') {
      note(249, 38, 0.39, 0.73, 0);
      note(101, 36, 0.33, 0.86, 0.03);
      note(861, 130, 0.19, 0.27, 0, 'triangle');
      const n = Math.floor(ctx.sampleRate * 0.37);
      const buf = ctx.createBuffer(1, n, ctx.sampleRate), data = buf.getChannelData(0);
      for (let j = 0; j < n; j++) data[j] = (Math.random() - 0.5) * (1 - j / n) ** 4;
      const src = ctx.createBufferSource(); src.buffer = buf; src.connect(bus); src.start();
    } else {
      const up = kind === 'up';
      [0, 1, 2].forEach(i =>
        note((up ? [370, 554, 740] : [740, 554, 370])[i],
          (up ? [374, 559, 749] : [735, 552, 364])[i],
          0.111, 0.67, i * 0.119, 'triangle'));
    }
  }

  function finish(commit) {
    if (!active) return;
    const { resume, gain, previous, wasInert } = active;
    active = null;
    cancelAnimationFrame(frameId);
    if (gain) {
      gain.gain.setTargetAtTime(0, gain.context.currentTime, 0.012);
      setTimeout(() => gain.disconnect(), 125);
    }
    layer.hidden = true;
    canvas.width = canvas.height = 1;
    $('game-root').inert = wasInert;
    if (commit) {
      resume?.();
      if (previous?.isConnected && previous !== document.body && previous.getClientRects().length) {
        previous.focus({ preventScroll: true });
      }
    }
  }

  function tick(now) {
    if (!active || paused) return;
    elapsed += Math.max(0, Math.min(now - last, 125)) * 0.001;
    last = now;
    if (elapsed >= active.duration) { finish(true); return; }
    if (!active.quiet || !active.drawn) {
      try { draw(active.quiet ? active.data[6] - 0.5 : elapsed); active.drawn = true; }
      catch (error) { console.error('现场演出中断', error); finish(true); return; }
    }
    frameId = requestAnimationFrame(tick);
  }

  function play(id, sound, resume, extra = {}) {
    const data = scenes[id];
    if (!data) { resume?.(); return; }
    finish(false);
    getImg(data[1]);
    if (data[2]) getImg(data[2]);
    const root = $('game-root');
    active = {
      id, data, sound, resume, extra,
      quiet: motion.matches,
      duration: motion.matches ? 1.5 : data[6],
      beats: new Set(),
      previous: document.activeElement,
      wasInert: root.inert
    };
    layer.dataset.scene = id;
    layer.hidden = false;
    root.inert = true;
    layer.querySelector('[role=status]').textContent = data.slice(3, 6).join('，');
    resize();
    skip.focus({ preventScroll: true });
    elapsed = 0; last = performance.now(); paused = document.hidden;
    if (active.quiet) cue('tick');
    tick(last);
  }

  window.addEventListener('resize', () => { if (active) { resize(); active.drawn = false; } });
  document.addEventListener('visibilitychange', () => {
    if (!active) return;
    paused = document.hidden;
    cancelAnimationFrame(frameId);
    if (!paused) { last = performance.now(); frameId = requestAnimationFrame(tick); }
  });
  layer.addEventListener('click', e => { if (active && (e.target === skip || elapsed > 0.3)) finish(true); });
  window.addEventListener('keydown', e => {
    if (!active) return;
    if (['Enter', ' ', 'Escape', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (['Enter', ' ', 'Escape'].includes(e.key) && !e.repeat && (e.key === 'Escape' || elapsed > 0.2)) finish(true);
    }
  }, true);

  return { play, cancel: () => finish(false), get busy() { return !!active; } };
})();
