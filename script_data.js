/* ============================================================================
 * 《审判之外》12 章 × 4 线跨界互动视觉小说 - 完整剧本与资产配置 (script_data.js)
 * 依据：12 集原片拉片与转写 + GPT_12CHAPTER_IMAGE_PROMPTS.md（81 张全量实装）
 * ============================================================================ */

window.GAME_DATA = {
  meta: {
    title: '审判之外',
    subtitle: '審判ノ外 // 死神、富江与红黑审判庭',
    version: '2.0.0 (12-Chapter × 4-Route Full Asset Edition)'
  },

  /* 1. 角色档案与全部 22 张立绘映射 */
  characters: {
    light: {
      name: '夜神月',
      code: 'KIRA',
      color: '#e60012',
      chibi: 'assets/light_chibi.png',
      sprites: {
        school: 'assets/light_school.png',
        home: 'assets/light_home.png',
        suit: 'assets/light_suit.png',
        shock: 'assets/light_shock.png',
        smirk: 'assets/light_smirk.png',
        chibi: 'assets/light_chibi.png',
        writing: 'assets/light_writing.png',
        manic: 'assets/light_manic.png',
        phone: 'assets/light_phone.png',
        shadow: 'assets/light_shadow.png'
      }
    },
    tomie: {
      name: '川上富江',
      code: 'TOMIE',
      color: '#d90429',
      chibi: 'assets/tomie_chibi.png',
      sprites: {
        black: 'assets/tomie_black.png',
        school: 'assets/tomie_school.png',
        grey: 'assets/tomie_grey.png',
        clone: 'assets/tomie_clone.png',
        horror: 'assets/tomie_horror.png',
        chibi: 'assets/tomie_chibi.png',
        whisper: 'assets/tomie_whisper.png',
        angry: 'assets/tomie_angry.png',
        blood_lip: 'assets/tomie_blood_lip.png',
        smirk_school: 'assets/tomie_smirk_school.png'
      }
    },
    l: {
      name: 'L',
      code: 'LAW',
      color: '#4ea8de',
      sprites: {
        monitor: 'assets/l_monitor.png',
        rooftop: 'assets/l_rooftop.png',
        serious: 'assets/l_serious.png',
        cake: 'assets/l_cake.png',
        tea: 'assets/l_tea.png'
      }
    },
    ryuk: {
      name: '死神·硫克',
      code: 'SHINIGAMI',
      color: '#ffbe0b',
      sprites: {
        apple: 'assets/ryuk_apple.png',
        upside: 'assets/ryuk_upside.png',
        laugh: 'assets/ryuk_laugh.png',
        bite_apple: 'assets/ryuk_bite_apple.png'
      }
    },
    watari: {
      name: '渡',
      code: 'WATARI',
      color: '#adb5bd',
      sprites: {
        normal: 'assets/watari.png'
      }
    },
    kenzaki: {
      name: '剑崎',
      code: 'PAWN',
      color: '#fb8500',
      sprites: {
        normal: 'assets/kenzaki.png'
      }
    },
    mob: {
      name: '狂热的同班男生们',
      code: 'MOB',
      color: '#e76f51',
      sprites: {
        normal: 'assets/mob_boys.png'
      }
    },
    guard: {
      name: '看守警察',
      code: 'GUARD',
      color: '#6c757d',
      sprites: {
        normal: 'assets/guard.png'
      }
    },
    alley: {
      name: '雨巷中的男人们',
      code: 'VICTIMS',
      color: '#6c757d',
      sprites: {
        normal: 'assets/alley_men.png'
      }
    },
    narrator: {
      name: '旁白',
      code: 'SYSTEM',
      color: '#ffffff',
      sprites: {}
    }
  },

  /* 2. 22 张场景背景映射 */
  backgrounds: {
    rain_avenue: 'assets/bg_rain_avenue.jpg',
    night_city: 'assets/bg_night_city.jpg',
    rooftop_night: 'assets/bg_rooftop_night.jpg',
    rain_alley: 'assets/bg_rain_alley.jpg',
    neon_street: 'assets/bg_neon_street.jpg',
    light_room_night: 'assets/bg_light_room_night.jpg',
    school_corridor: 'assets/bg_school_corridor.jpg',
    classroom: 'assets/bg_classroom.jpg',
    records_office: 'assets/bg_records_office.jpg',
    riverbank_sunset: 'assets/bg_riverbank_sunset.jpg',
    river_pillar: 'assets/bg_river_pillar.jpg',
    l_monitor_room: 'assets/bg_l_monitor_room.jpg',
    factory_rain: 'assets/bg_factory_rain.jpg',
    factory_hall: 'assets/bg_factory_hall.jpg',
    yagami_entrance: 'assets/bg_yagami_entrance.jpg',
    yagami_frontyard: 'assets/bg_yagami_frontyard.jpg',
    residential_street: 'assets/bg_residential_street.jpg',
    room_fire: 'assets/bg_room_fire.jpg',
    police_parking: 'assets/bg_police_parking.jpg',
    interrogation: 'assets/bg_interrogation.jpg',
    prison_cell: 'assets/bg_prison_cell.jpg',
    park_bench_morning: 'assets/bg_park_bench_morning.jpg'
  },

  /* 3. 30 张剧情、处决、重生与结局 CG 列表（含画廊展示信息） */
  cgs: {
    cg_00_op: { src: 'assets/cg_00_op.jpg', title: '序章 · 雨夜林荫道的宿命回眸' },
    cg_01_meet: { src: 'assets/cg_01_meet.jpg', title: '第1章 · 瓷砖墙下的微笑' },
    cg_02_duel: { src: 'assets/cg_02_duel.jpg', title: '第2章 · 红与绿的隔空对峙' },
    cg_03_revive: { src: 'assets/cg_03_revive.jpg', title: '第3章 · 18:25 后的起死回生' },
    cg_04_l_appears: { src: 'assets/cg_04_l_appears.jpg', title: '第4章 · 显示器前的名侦探 L' },
    cg_05_experiment: { src: 'assets/cg_05_experiment.jpg', title: '第5章 · 废弃厂房的无限增殖' },
    cg_06_night_visit: { src: 'assets/cg_06_night_visit.jpg', title: '第6章 · 深夜不速之客' },
    cg_07_two_tomie: { src: 'assets/cg_07_two_tomie.jpg', title: '第7章 · 镜面死敌的对峙' },
    cg_08_ryuk_reveal: { src: 'assets/cg_08_ryuk_reveal.jpg', title: '第8章 · 死神降临卧室' },
    cg_09_finger: { src: 'assets/cg_09_finger.jpg', title: '第9章 · 指尖拨开的刀锋' },
    cg_10_apples: { src: 'assets/cg_10_apples.jpg', title: '第10章 · 火光走廊与红苹果' },
    cg_11_bench: { src: 'assets/cg_11_bench.jpg', title: '第11章 · 晨光长椅合上的笔记' },
    cg_end_a1: { src: 'assets/cg_end_a1.jpg', title: '结局 A1 · 审判之外' },
    cg_end_a2: { src: 'assets/cg_end_a2.jpg', title: '真结局 A2 · 新世界之神' },
    cg_end_b: { src: 'assets/cg_end_b.jpg', title: '结局 B · 天秤倾斜' },
    cg_end_c: { src: 'assets/cg_end_c.jpg', title: '结局 C · 富江的信徒' },
    cg_end_d: { src: 'assets/cg_end_d.jpg', title: '隐藏结局 D · 无限增殖' },
    cg_alley_fight: { src: 'assets/cg_alley_fight.jpg', title: '第1章 · 雨夜暗巷厮杀' },
    cg_corridor_crowd: { src: 'assets/cg_corridor_crowd.jpg', title: '第1章 · 走廊万人迷簇拥' },
    cg_drawer_trap: { src: 'assets/cg_drawer_trap.jpg', title: '第10章 · 书桌抽屉引火机关' },
    cg_guard_unlock: { src: 'assets/cg_guard_unlock.jpg', title: '第11章 · 看守失神打开铁门' },
    cg_interrogation_clash: { src: 'assets/cg_interrogation_clash.jpg', title: '第11章 · 审讯室正面交锋' },
    cg_title_hero_bg: { src: 'assets/cg_title_hero_bg.jpg', title: '主视觉 · 雨夜红蓝涩谷全景' },
    cg_exec_rebuttal: { src: 'assets/cg_exec_rebuttal.jpg', title: '处决 CG · 言弹破防：那是谎言！' },
    cg_exec_deathnote: { src: 'assets/cg_exec_deathnote.jpg', title: '处决 CG · 死亡笔记因果律裁决' },
    cg_exec_inferno: { src: 'assets/cg_exec_inferno.jpg', title: '处决 CG · 烈焰焚尽的终末处刑' },
    cg_exec_scale_verdict: { src: 'assets/cg_exec_scale_verdict.jpg', title: '处决 CG · 天秤裁决与锁链审判' },
    cg_rebirth_riverbank: { src: 'assets/cg_rebirth_riverbank.jpg', title: '重生 CG · 18:25 河堤睁眼复生' },
    cg_rebirth_factory: { src: 'assets/cg_rebirth_factory.jpg', title: '重生 CG · 废弃厂房积水增殖' },
    cg_rebirth_mirror: { src: 'assets/cg_rebirth_mirror.jpg', title: '重生 CG · 破碎镜面无限分裂' }
  },

  /* 3.5 P3R / 弹丸斜切角色眼部特写横幅 Cut-In（4 张） */
  cutins: {
    light: { src: 'assets/cutin_light_p3r.jpg', sub: 'JUSTICE OR GOD?', title: '因果律裁决！' },
    tomie: { src: 'assets/cutin_tomie_crimson.jpg', sub: 'INFINITE PROLIFERATION', title: '无限增殖·魅惑！' },
    l: { src: 'assets/cutin_l_logic.jpg', sub: 'LOGIC LOCKED', title: '名侦探介入！' },
    ryuk: { src: 'assets/cutin_ryuk_eyes.jpg', sub: 'SHINIGAMI EYES', title: '死神凝视！' }
  },

  /* 4. 28 张动画道具/特效与手绘贴图 + 6 张 UI 资产 */
  fxAssets: {
    watch: 'assets/fx_watch.png',
    note_paper: 'assets/fx_note_paper.png',
    deathnote_open: 'assets/fx_deathnote_open.png',
    apple: 'assets/fx_apple.png',
    apple_burst: 'assets/fx_apple_burst.png',
    fire: 'assets/fx_fire.png',
    rain: 'assets/fx_rain.png',
    police_light: 'assets/fx_police_light.png',
    cctv_frame: 'assets/fx_cctv_frame.png',
    aura_red_green: 'assets/fx_aura_red_green.png',
    ryuk_shadow: 'assets/fx_ryuk_shadow.png',
    knife_glint: 'assets/fx_knife_glint.png',
    door_slot: 'assets/fx_door_slot.png',
    brick_wall: 'assets/fx_brick_wall.png',
    brick_wall_v2: 'assets/fx_brick_wall_v2.jpg',
    brick_stone_cover: 'assets/fx_brick_stone_cover.png',
    rebirth_veins: 'assets/fx_rebirth_veins.png',
    rose_crimson: 'assets/fx_rose_crimson.png',
    camellia_white: 'assets/fx_camellia_white.png',
    butterfly_blue: 'assets/fx_butterfly_blue.png',
    butterfly_red: 'assets/fx_butterfly_red.png',
    glass_shatter_p3r: 'assets/fx_glass_shatter_p3r.png',
    frost_crystals: 'assets/fx_frost_crystals.png',
    black_feathers: 'assets/fx_black_feathers.png',
    tarot_death: 'assets/fx_tarot_death.png',
    tarot_justice: 'assets/fx_tarot_justice.png',
    tarot_lovers: 'assets/fx_tarot_lovers.png',
    p3r_caustics: 'assets/fx_p3r_caustics.png',
    embers_overlay: 'assets/fx_embers_overlay.png',
    rain_glass: 'assets/fx_rain_glass.png',
    halftone_frame: 'assets/fx_halftone_frame.png'
  },

  uiAssets: {
    chapter_card: 'assets/ui_chapter_card.png',
    route_icons: 'assets/ui_route_icons.png',
    choice_button: 'assets/ui_choice_button.png',
    dialog_frame: 'assets/ui_dialog_frame.png',
    san_meter: 'assets/ui_san_meter.png',
    headband: 'assets/ui_headband.png',
    v2_dialogue_frame: 'assets/ui_v2_dialogue_frame.png',
    v2_nameplate: 'assets/ui_v2_nameplate.png',
    v2_choice_bar: 'assets/ui_v2_choice_bar.png',
    v2_choice_hover: 'assets/ui_v2_choice_hover.png',
    v2_hud_calendar: 'assets/ui_v2_hud_calendar.png',
    v2_minigame_panel: 'assets/ui_v2_minigame_panel.png',
    v2_bullet_card: 'assets/ui_v2_bullet_card.png',
    v2_crosshair: 'assets/ui_v2_crosshair.png',
    v2_ending_frame: 'assets/ui_v2_ending_frame.png',
    v2_modal_corners: 'assets/ui_v2_modal_corners.png'
  },

  /* 4.5 背景音乐映射（来自 Freesound CC0 免版权音频） */
  bgmTracks: {
    suspense: { src: 'audio/bgm_suspense.mp3', label: '暗夜钢琴 · 悬疑推演' },
    daily: { src: 'audio/bgm_daily.mp3', label: '校园午后 · 宁静钢琴' },
    horror: { src: 'audio/bgm_horror.mp3', label: '无限增殖 · 惊悚暗涌' },
    climax: { src: 'audio/bgm_climax.mp3', label: '红黑审判 · 终局对质' }
  },

  /* 5. 章节目录元数据（用于章节跳转与标题卡） */
  chapterOrder: [
    { id: 'ch00_op', num: 'PROLOGUE', title: '審判ノ外', sub: '序章 · 雨夜的宿命开端' },
    { id: 'ch01_meet', num: 'CHAPTER 01', title: '初见', sub: '瓷砖墙暗巷与第一笔裁决' },
    { id: 'ch02_clue', num: 'CHAPTER 02', title: '端倪', sub: '死而复生的转学生' },
    { id: 'ch03_verify', num: 'CHAPTER 03', title: '亲证', sub: '河堤暮色与 18:25 的死线' },
    { id: 'ch04_face', num: 'CHAPTER 04', title: '正视', sub: '精神干涉与显示器前的 L' },
    { id: 'ch05_experiment', num: 'CHAPTER 05', title: '实验', sub: '废弃厂房与无限增殖的弱点' },
    { id: 'ch06_visit', num: 'CHAPTER 06', title: '夜访', sub: '撕下的纸条与深夜登门' },
    { id: 'ch07_revisit', num: 'CHAPTER 07', title: '再访', sub: '两个川上富江的镜面对峙' },
    { id: 'ch08_enter', num: 'CHAPTER 08', title: '入局', sub: '死神现身、苹果谎言与烈火' },
    { id: 'ch09_pawn', num: 'CHAPTER 09', title: '棋子', sub: '刀锋、指尖与硫克的怒吼' },
    { id: 'ch10_apple', num: 'CHAPTER 10', title: '苹果', sub: '精密笔记、火海与警笛' },
    { id: 'ch11_confront', num: 'CHAPTER 11', title: '对质', sub: '审讯室言弹反击与空荡的砖墙' },
    { id: 'route_d_tomie', num: 'ROUTE D', title: '增殖线 · 富江视角', sub: '隐藏篇 · 哪一个才是真正的我？', hiddenRoute: true }
  ],

  /* 6. 第 5 章小游戏：废弃厂房实验台 */
  experimentGame: {
    title: 'CHAPTER 05 // 废弃厂房死因验证实验',
    desc: '选择死亡笔记的实验死因。普通死法只会让川上富江不断增殖——找出唯一能阻止她再生的条件！',
    methods: [
      {
        id: 'heart',
        name: '心脏麻痹',
        tag: '基础死因',
        desc: '写下姓名，40 秒后心脏骤停。',
        success: false,
        log: '她确实停止了呼吸……但不到十分钟，冷灰色的水泥地上又爬起了一个一模一样的川上富江！',
        delta: { san: -4, obsession: 5 }
      },
      {
        id: 'fall',
        name: '高处坠落',
        tag: '物理冲击',
        desc: '从厂房二层铁架失足坠落。',
        success: false,
        log: '转落也不行！尸体旁边的积水里竟然分裂出了两个白色的身影，数量变得更多了！',
        delta: { san: -6, obsession: 6 }
      },
      {
        id: 'electric',
        name: '高压触电',
        tag: '电流击穿',
        desc: '引导她触碰废弃厂房的裸露高压线。',
        success: false,
        log: '电火花熄灭之后，她毫发无损地站了起来。死法本身没有意义——杀得越多，增殖得越快！',
        delta: { san: -6, ryuk: 5 }
      },
      {
        id: 'fire',
        name: '高温焚烧',
        tag: '异常样本',
        desc: '让她在燃烧的油桶火堆中化为灰烬。',
        success: true,
        log: '等等……只有这片焦黑的地面什么都没有长出来！火……不对，是【高温彻底碳化】！终于找到不同的结果了！',
        delta: { ryuk: 10, san: 5 }
      }
    ]
  },

  /* 7. 第 10 章小游戏：死亡笔记精密填写 */
  deathNotePuzzle: {
    title: 'CHAPTER 10 // 死亡笔记精密条件编排',
    desc: '暴徒们已经拎着汽油围住了夜神家。笔记无法阻止已经发生的袭击，只能改写细节——请依次填入正确的【目标特征】【引火机关】【善后脱身】！',
    slots: [
      {
        id: 'target',
        label: '① 锁定唯一目标（防止误杀或失效）',
        options: [
          { id: 't_name_only', text: '只写“川上富江”四个字', correct: false, hint: '同名同脸的个体不止一个，必须靠特征在脑中精准锁定！' },
          { id: 't_scar', text: '锁定“左颊有细红划伤的灰衣川上富江”', correct: true, hint: '正确！靠那道伤口就能精准锁定屋内的这一位。' },
          { id: 't_mob', text: '把屋外所有同班男生的名字全写上去', correct: false, hint: '同班同学集体横死会立刻引来 L 的致命怀疑！' }
        ]
      },
      {
        id: 'fire',
        label: '② 彻底消除再生（利用屋内机关）',
        options: [
          { id: 'f_knife', text: '让暴徒用小刀解决她', correct: false, hint: '物理切割只会触发细胞分裂与增殖！' },
          { id: 'f_drawer', text: '引导她打开藏笔记的书桌抽屉触发防盗引火装置', correct: true, hint: '正确！借书桌抽屉的汽油机关制造烈火，将她连同痕迹烧成灰烬！' },
          { id: 'f_escape', text: '自己跳窗逃跑不管屋里', correct: false, hint: '一旦失控，富江绝不会乖乖等死。' }
        ]
      },
      {
        id: 'after',
        label: '③ 完美不在场与善后',
        options: [
          { id: 'a_police', text: '提前把笔记转移到砖墙暗格，用红色翻盖手机主动报警', correct: true, hint: '正确！让警方和警车第一时间到场，把自己塑造成受害者！' },
          { id: 'a_stay', text: '留在火场里假装昏迷', correct: false, hint: '太危险，且会暴露笔记藏匿点。' },
          { id: 'a_ryuk', text: '让硫克把火吹灭', correct: false, hint: '死神不会替你收拾残局，他只关心苹果。' }
        ]
      }
    ]
  },

  /* 8. 第 11 章终局小游戏：《弹丸论破》审讯室红黑言弹对质 */
  bulletGame: {
    title: 'CHAPTER 11 // 审讯室红黑言弹反击',
    clues: [
      { id: 'clue_arson', name: '纵火教唆录音', desc: '富江亲口承认“是我打电话让他们带汽油去夜神家的”' },
      { id: 'clue_mental', name: '精神污染反证', desc: 'L 听了一整晚她的声音，连最爱的甜点都没动一口' },
      { id: 'clue_empty', name: '空暗格无罪论', desc: '手表暗格是空的，仅凭空隙无法给夜神月定罪' }
    ],
    waves: [
      {
        weakText: '「明明是夜神月在房间里放火，想烧死那个穿牛仔裤的冒牌货！」',
        needClue: 'clue_arson',
        decoys: [
          '「川上富江的死亡记录是真实存在的。」',
          '「那天河堤的监控拍到了你们两个人。」',
          '「同学们只是太喜欢我了而已～」'
        ],
        counterLine: '那是谎言！教唆暴徒带汽油上门的，正是你在镜头前亲口承认的！'
      },
      {
        weakText: '「我只隔着屏幕观察川上富江，绝对不可能受到她的精神影响。」',
        needClue: 'clue_mental',
        decoys: [
          '「渡，请把审讯室的录像保存下来。」',
          '「她的死亡时间与证词完全一致。」',
          '「你需要长时间近距离接触才会中招。」'
        ],
        counterLine: '看破矛盾！L，你刚才问的问题全都是她的原话——而且你一整晚一口甜点都没吃！'
      },
      {
        weakText: '「你的手表里有隐藏暗格，这就是你杀死川上富江的决定性凶器！」',
        needClue: 'clue_empty',
        decoys: [
          '「河堤那天你为什么一直盯着表看？」',
          '「你被关押的这两天，没人死于心脏麻痹。」',
          '「看守警员在四小时内就被她策反了。」'
        ],
        counterLine: '那是无稽之谈！暗格里空无一物，凭一个空隙你能定我什么罪？！'
      }
    ]
  },

  /* 9. 12 章完整剧本节点 */
  chapters: {
    /* ==================== 序章 ==================== */
    ch00_op: {
      id: 'ch00_op',
      meta: { num: 'PROLOGUE', title: '審判ノ外', sub: '序章 · 雨夜的宿命开端' },
      lines: [
        {
          theme: 'p5',
          bg: 'rain_avenue',
          fx: ['rain'],
          speaker: 'narrator',
          text: '「无尽宿命的博弈——下一位神明啊，请赐予黑夜以裁决。」'
        },
        {
          theme: 'p5',
          bg: 'rain_avenue',
          cg: 'cg_00_op',
          fx: ['rain'],
          speaker: 'narrator',
          text: '深夜的大雨倾盆而下。公园林荫道的白炽路灯下，穿米色校服的少年与穿黑西装校服的黑长发少女擦肩回眸。'
        },
        {
          theme: 'p5',
          bg: 'night_city',
          cg: null,
          fx: ['apple_burst'],
          sfx: 'slash',
          speaker: 'narrator',
          text: '鲜红的苹果在东京的深蓝夜空中骤然碎裂，化作锋利的碎片四散飞溅——'
        },
        {
          theme: 'p5',
          bg: 'rooftop_night',
          fx: ['rain'],
          portraits: { right: { char: 'l', expr: 'rooftop' } },
          speaker: 'l',
          text: '「爱、罪孽、争端，抑或恋慕……连自诩为神的人，也无法预见这最后的结局。」'
        },
        {
          theme: 'tomie',
          bg: 'rain_alley',
          fx: ['rain', 'halftone_frame'],
          portraits: { left: { char: 'light', expr: 'shadow' }, right: { char: 'tomie', expr: 'blood_lip' } },
          cutin: 'tomie',
          speaker: 'tomie',
          anim: 'shake',
          text: '「呵呵……真有趣呢。那就让我看看，你能不能杀得死我吧。」',
          nextChapter: 'ch01_meet'
        }
      ]
    },

    /* ==================== 第 1 章：初见 ==================== */
    ch01_meet: {
      id: 'ch01_meet',
      meta: { num: 'CHAPTER 01', title: '初见', sub: '瓷砖墙暗巷与第一笔裁决' },
      lines: [
        {
          theme: 'p5',
          bg: 'rain_alley',
          cg: 'cg_alley_fight',
          fx: ['rain'],
          speaker: 'narrator',
          scene: 'alley',
          text: '大雨冲刷着狭窄的瓷砖墙暗巷。两个成年男人在积水中发狂般互相厮杀，最终双双倒地不起。'
        },
        {
          theme: 'tomie',
          bg: 'rain_alley',
          cg: 'cg_01_meet',
          fx: ['rain'],
          speaker: 'tomie',
          text: '「你有点特别呢……我叫川上富江。我喜欢你。」'
        },
        {
          theme: 'p5',
          bg: 'rain_alley',
          cg: null,
          fx: ['rain'],
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'black' } },
          speaker: 'light',
          text: '「……我讨厌杀人犯。」'
        },
        {
          theme: 'p5',
          bg: 'neon_street',
          fx: ['rain'],
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'black' } },
          speaker: 'narrator',
          text: '雨夜商业街的霓虹倒映在湿润的路面。面对浑身散发着诡异魅力的川上富江，你决定如何回应？',
          choices: [
            {
              label: '冷冷转身拒绝：「别靠近我，间接杀人同样有罪。」',
              delta: { obsession: 15, san: 5 },
              nextIndex: 4
            },
            {
              label: '压下异样，敷衍收下她的好意，先套出她的来历',
              delta: { san: -8, obsession: 8 },
              nextIndex: 5
            }
          ]
        },
        {
          theme: 'p5',
          bg: 'neon_street',
          fx: ['rain'],
          portraits: { left: { char: 'light', expr: 'smirk' }, right: { char: 'tomie', expr: 'angry' } },
          speaker: 'tomie',
          text: '「哇，居然这么冷淡？……真让人更想把你弄坏了呢，夜神同学。」',
          jumpIndex: 6
        },
        {
          theme: 'tomie',
          bg: 'neon_street',
          fx: ['rain'],
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'black' } },
          speaker: 'light',
          text: '（不对劲……刚刚那一瞬间，我的呼吸竟然跟着她的笑声乱了节奏。）',
          jumpIndex: 6
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          cg: 'cg_exec_deathnote',
          fx: ['deathnote_open', 'rain_glass'],
          portraits: { left: { char: 'light', expr: 'writing' } },
          cutin: 'light',
          sfx: 'slash',
          speaker: 'light',
          text: '「间接杀人，同样有罪。——川上富江。」\n钢笔在泛黄的横线纸上落下。四十秒后，她就会像所有罪人一样心脏麻痹。',
          triggerEgg: 'fiber'
        },
        {
          theme: 'yuzu',
          bg: 'school_corridor',
          cg: 'cg_corridor_crowd',
          fx: [],
          chibi: { char: 'tomie', mood: '♥ 早上好呀，夜神同学～' },
          anim: 'shake',
          speaker: 'tomie',
          text: '「早上好啊，夜神同学～」\n第二天清晨的阳光洒满教学楼走廊，穿着同款米色校服的川上富江被男生簇拥着，完好无损地朝你微笑。',
          nextChapter: 'ch02_clue'
        }
      ]
    },

    /* ==================== 第 2 章：端倪 ==================== */
    ch02_clue: {
      id: 'ch02_clue',
      meta: { num: 'CHAPTER 02', title: '端倪', sub: '死而复生的转学生' },
      lines: [
        {
          theme: 'p5',
          bg: 'school_corridor',
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'school' } },
          speaker: 'light',
          text: '（昨天的名字是假的吗？不对——教务老师刚刚当众叫了她的名字：“川上富江，转学手续还没办完，跟我来一下。”）'
        },
        {
          theme: 'tomie',
          bg: 'classroom',
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'smirk_school' } },
          speaker: 'tomie',
          text: '「夜神君……昨天晚上，你对我做了什么？」\n她突然俯下身，苍白的指尖轻敲着你的课桌边缘。',
          choices: [
            { label: '面不改色地装傻：「你在说什么？我们昨晚只是碰巧路过。」', delta: { san: 0 }, nextIndex: 2 },
            { label: '冷静反问：「你为什么会这么问？」', delta: { suspicion: 5, ryuk: 5 }, nextIndex: 3 },
            { label: '沉默地直视她左眼下的泪痣', delta: { obsession: 12, san: -5 }, nextIndex: 4 }
          ]
        },
        {
          theme: 'p5',
          bg: 'classroom',
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'school' } },
          speaker: 'tomie',
          text: '「是吗？可自从遇见你以后，我身上发生了非常奇妙的事呢。」',
          jumpIndex: 5
        },
        {
          theme: 'p5',
          bg: 'classroom',
          portraits: { left: { char: 'light', expr: 'smirk' }, right: { char: 'tomie', expr: 'school' } },
          speaker: 'tomie',
          text: '「呵呵，你连反问的语气都这么像在审讯犯人。我也还没弄明白呢——所以才来找你呀。」',
          jumpIndex: 5
        },
        {
          theme: 'tomie',
          bg: 'classroom',
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'school' } },
          speaker: 'tomie',
          text: '「盯得这么紧……你终于开始在意我了吗？」',
          jumpIndex: 5
        },
        {
          theme: 'p5',
          bg: 'records_office',
          portraits: { left: { char: 'light', expr: 'school' } },
          speaker: 'light',
          scene: 'record',
          text: '黄昏的教务处档案室里，我翻出了她的学籍卡。姓名无误，身份无误——甚至连警方内部记录里，都明确写着“川上富江昨夜死于心脏麻痹”。'
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          fx: ['black_feathers'],
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'ryuk', expr: 'laugh' } },
          speaker: 'ryuk',
          text: '「嘻嘻嘻……死亡笔记绝对不会出错。月，这个女人越来越有意思了啊！」'
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          cg: 'cg_02_duel',
          fx: ['aura_red_green'],
          sfx: 'slash',
          speaker: 'light',
          text: '「名字是真的，身份是真的，昨天的川上富江也确实死了。——那现在的你，究竟是什么东西？」',
          triggerEgg: 'moire',
          nextChapter: 'ch03_verify'
        }
      ]
    },

    /* ==================== 第 3 章：亲证 ==================== */
    ch03_verify: {
      id: 'ch03_verify',
      meta: { num: 'CHAPTER 03', title: '亲证', sub: '河堤暮色与 18:25 的死线' },
      lines: [
        {
          theme: 'yuzu',
          bg: 'riverbank_sunset',
          chibi: { char: 'light', mood: '⌚ 距离 18:25 倒计时中' },
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'school' } },
          speaker: 'tomie',
          text: '「突然主动约我来河堤散步，还真不像你的作风呢。……话说回来，你刚才起为什么一直在看手表？」',
          triggerEgg: 'bloom'
        },
        {
          theme: 'p5',
          bg: 'riverbank_sunset',
          fx: ['watch'],
          portraits: { left: { char: 'light', expr: 'smirk' }, right: { char: 'tomie', expr: 'school' } },
          sfx: 'tick',
          speaker: 'light',
          text: '「只是确认一下时间。我有事，就送到这里吧。」\n数字手表的液晶屏跳动着冰冷的字样——【18:25】。'
        },
        {
          theme: 'p5',
          bg: 'river_pillar',
          portraits: { left: { char: 'light', expr: 'school' } },
          speaker: 'narrator',
          scene: 'river',
          text: '我绕到混凝土立柱后面。草地长椅旁，川上富江捂住胸口，准时在 18:25 倒在了夕阳里。'
        },
        {
          theme: 'tomie',
          bg: 'river_pillar',
          cg: 'cg_rebirth_riverbank',
          fx: ['rebirth_veins'],
          sfx: 'alert',
          speaker: 'light',
          anim: 'shake',
          scene: 'revive',
          text: '「——不可能！！」\n短短片刻后，本该断气的少女竟从草地上缓缓坐起，转过头精准地望向我藏身的柱子，露出令人毛骨悚然的微笑！'
        },
        {
          theme: 'tomie',
          bg: 'river_pillar',
          cg: null,
          portraits: { left: { char: 'light', expr: 'shock' }, right: { char: 'tomie', expr: 'horror' } },
          speaker: 'narrator',
          text: '「那个时间……难道是他吗？能杀死我的人——」她低声呢喃着。你此刻的决定是？',
          choices: [
            { label: '强忍寒意留在原地观察她复活的全过程', delta: { san: -15, obsession: 10, ryuk: 8 }, nextIndex: 5 },
            { label: '立刻压低帽檐混入下班人群撤离', delta: { ryuk: -10, suspicion: -5 }, nextIndex: 6 }
          ]
        },
        {
          theme: 'tomie',
          bg: 'river_pillar',
          portraits: { left: { char: 'light', expr: 'shock' } },
          speaker: 'light',
          text: '（她看穿我藏在这里了……而且，我的大脑竟然闪过一丝“想再多看她一眼”的荒谬念头！）',
          nextChapter: 'ch04_face'
        },
        {
          theme: 'p5',
          bg: 'river_pillar',
          portraits: { left: { char: 'light', expr: 'shock' } },
          speaker: 'ryuk',
          text: '「喂喂，逃得这么快可真没劲啊，月。不过这女人的眼神确实渗人呢。」',
          nextChapter: 'ch04_face'
        }
      ]
    },

    /* ==================== 第 4 章：正视 ==================== */
    ch04_face: {
      id: 'ch04_face',
      meta: { num: 'CHAPTER 04', title: '正视', sub: '精神干涉与显示器前的 L' },
      lines: [
        {
          theme: 'p5',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'ryuk', expr: 'apple' } },
          speaker: 'light',
          text: '「硫克，她确实死了吧？死亡笔记也正常生效了——那她为什么还能爬起来？还有……刚才那个念头，真的是我自己的想法吗？」'
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'ryuk', expr: 'apple' } },
          speaker: 'ryuk',
          text: '「这我哪知道，连死神界都没见过这种怪物。真够诡异的啊，月。」'
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'school' } },
          speaker: 'light',
          text: '（明天还要去学校吗？如果现在避开，等于亲口承认我在害怕她。）',
          choices: [
            { label: '照常去学校，正面试探她掌握了多少情报', delta: { ryuk: 8, san: -4 }, nextIndex: 3 },
            { label: '请假一天整理线索，避开近距离接触', delta: { suspicion: 12, san: 6 }, nextIndex: 4 }
          ]
        },
        {
          theme: 'yuzu',
          bg: 'classroom',
          portraits: { left: { char: 'light', expr: 'school' }, right: { char: 'tomie', expr: 'school' } },
          speaker: 'tomie',
          text: '「你真的来了呢。今天不看手表了吗？昨天那个时间，你在等什么呀？」\n我注意到，教室里所有男生的目光都在无意识地向她汇聚。',
          jumpIndex: 5
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'home' } },
          speaker: 'light',
          text: '（虽然躲过了一天，但全校的异常动向，以及同一人反复死亡的官方档案……那个人绝对不可能没注意到。）',
          jumpIndex: 5
        },
        {
          theme: 'p5',
          bg: 'l_monitor_room',
          cg: 'cg_04_l_appears',
          fx: ['cctv_frame'],
          sfx: 'alert',
          speaker: 'l',
          text: '【L 监控幕间】昏暗的混凝土房间内，CRT 显示器泛起冷蓝微光。蹲在椅子上的青年用小勺舀起一口草莓蛋糕，淡淡念出两个名字——',
          triggerEgg: 'blueprint'
        },
        {
          theme: 'p5',
          bg: 'l_monitor_room',
          cg: null,
          fx: ['cctv_frame'],
          portraits: { right: { char: 'l', expr: 'cake' } },
          cutin: 'l',
          speaker: 'l',
          text: '「川上富江……以及，夜神月君。这种超常的死亡记录与监控重叠，非常有调查的价值。」',
          nextChapter: 'ch05_experiment'
        }
      ]
    },

    /* ==================== 第 5 章：实验 ==================== */
    ch05_experiment: {
      id: 'ch05_experiment',
      meta: { num: 'CHAPTER 05', title: '实验', sub: '废弃厂房与无限增殖的弱点' },
      lines: [
        {
          theme: 'p5',
          bg: 'factory_rain',
          fx: ['rain'],
          portraits: { left: { char: 'light', expr: 'suit' } },
          speaker: 'light',
          text: '深夜，大雨滂沱的废弃化工厂。我换上一身黑西装——既然无法用常识解释，那就用彻底的实验把她的底牌扒个精光。'
        },
        {
          theme: 'tomie',
          bg: 'factory_hall',
          cg: 'cg_rebirth_factory',
          fx: ['rebirth_veins'],
          portraits: { left: { char: 'light', expr: 'suit' }, right: { char: 'tomie', expr: 'clone' } },
          speaker: 'narrator',
          text: '灰白冷雾笼罩着巨大的厂房。铁栏杆下方，穿白色吊带的川上富江正一个个从积水里站起身来。',
          triggerMiniGame: 'experiment'
        },
        {
          theme: 'p5',
          bg: 'factory_hall',
          cg: null,
          fx: ['fire', 'embers_overlay'],
          portraits: { left: { char: 'light', expr: 'manic' } },
          cutin: 'light',
          speaker: 'light',
          text: '「火……不对，是【高温彻底烧毁】！只有那片焦黑的地方没有长出新的富江。一次还不足以定论，但终于出现了不同的结果。」'
        },
        {
          theme: 'p5',
          bg: 'l_monitor_room',
          fx: ['cctv_frame'],
          portraits: { right: { char: 'l', expr: 'monitor' } },
          speaker: 'l',
          text: '【L 监控幕间】「同一时间，城市各处的街拍监控里竟然出现了多名长相完全一致的川上富江……事情开始超出常规推理了。」',
          nextChapter: 'ch06_visit'
        }
      ]
    },

    /* ==================== 第 6 章：夜访 ==================== */
    ch06_visit: {
      id: 'ch06_visit',
      meta: { num: 'CHAPTER 06', title: '夜访', sub: '撕下的纸条与深夜登门' },
      lines: [
        {
          theme: 'p5',
          bg: 'light_room_night',
          fx: ['note_paper'],
          portraits: { left: { char: 'light', expr: 'home' } },
          speaker: 'light',
          text: '我在撕下的笔记纸条上预先写好“两小时后意外死亡”作为保险，藏进衣袋。同一个名字、同一张脸，能否精准指定目标尚且未知，只能当作最后手段。',
          autoSpotlight: true
        },
        {
          theme: 'p5',
          bg: 'yagami_entrance',
          fx: [],
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'tomie', expr: 'whisper' } },
          speaker: 'tomie',
          text: '「夜神君，打扰了。放心，今天只有我一个人来。……杀了我那么多次，还把我当外人吗？还是说，你想在门口聊河堤那天的事？」',
          choices: [
            { label: '放她进二楼卧室，看她到底打什么算盘', delta: { obsession: 12, san: -6 }, nextIndex: 2 },
            { label: '坚持在玄关保持距离，绝不让她深入私人空间', delta: { san: 6, ryuk: 5 }, nextIndex: 3 },
            { label: '【危险】暗中摸出撕下的笔记纸条准备当场动用', delta: { suspicion: 15, san: -10, ryuk: 5 }, nextIndex: 4 }
          ]
        },
        {
          theme: 'tomie',
          bg: 'light_room_night',
          cg: 'cg_06_night_visit',
          speaker: 'tomie',
          text: '「稍微有点热呢……你的房间比我想的普通嘛。夜神君，我最近死的次数有点太多了。胸口痛、溺水、触电——全都是认识你之后发生的。」',
          jumpIndex: 5
        },
        {
          theme: 'p5',
          bg: 'yagami_entrance',
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'tomie', expr: 'black' } },
          speaker: 'tomie',
          text: '「真是戒备心十足呢。至少现在你终于肯正眼看我了——河堤那天你一直盯着表，分开后我就死了，叫我怎么忘得掉呀？」',
          jumpIndex: 5
        },
        {
          theme: 'tomie',
          bg: 'yagami_entrance',
          fx: ['note_paper'],
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'tomie', expr: 'horror' } },
          speaker: 'light',
          text: '（冷静！在她家门口写下名字，万一尸体留在玄关或当场增殖，一切就彻底暴露了！我强行按住了口袋里的纸条。）',
          jumpIndex: 5
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          cg: null,
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'tomie', expr: 'black' } },
          speaker: 'light',
          text: '（她明知自己被我杀过多次，却依然亲昵地贴近我……她的真正目的到底是什么？）',
          nextChapter: 'ch07_revisit'
        }
      ]
    },

    /* ==================== 第 7 章：再访 ==================== */
    ch07_revisit: {
      id: 'ch07_revisit',
      meta: { num: 'CHAPTER 07', title: '再访', sub: '两个川上富江的镜面对峙' },
      lines: [
        {
          theme: 'tomie',
          bg: 'yagami_frontyard',
          cg: 'cg_07_two_tomie',
          sfx: 'slash',
          speaker: 'narrator',
          text: '夜神家门前的庭院灯下，黑西装富江刚走出去，迎面就撞上了另一个一模一样的少女——穿浅灰色针织衫和牛仔裤，左脸颊带着一道细红划痕。'
        },
        {
          theme: 'tomie',
          bg: 'yagami_frontyard',
          cg: null,
          portraits: { left: { char: 'tomie', expr: 'black' }, right: { char: 'tomie', expr: 'grey' } },
          speaker: 'tomie',
          anim: 'shake',
          text: '黑西装富江：「冒牌货，顶着偷来的脸到处晃不嫌丢人吗？」\n灰衣富江：「被夜神君赶出来的赝品有什么资格叫嚣！滚开，别挡着真正富江的路！」'
        },
        {
          theme: 'p5',
          bg: 'yagami_entrance',
          portraits: { left: { char: 'light', expr: 'smirk' } },
          speaker: 'light',
          text: '（富江彼此之间的敌意竟然强烈到这种地步……两个人都坚信自己才是唯一的真品。既然如此，这次换一种策略——）',
          choices: [
            {
              label: '【原作线】留下灰衣富江，对她说：「富江，我好像有点喜欢上你了。」',
              delta: { ryuk: 10, obsession: 10 },
              setFlag: { chosenTomie: 'grey' },
              nextIndex: 3
            },
            {
              label: '【变奏线】叫住黑西装富江，对她说：「我真正在意的是最初遇见的你。」',
              delta: { obsession: 20, san: -8 },
              setFlag: { chosenTomie: 'black' },
              nextIndex: 4
            }
          ]
        },
        {
          theme: 'p5',
          bg: 'residential_street',
          portraits: { right: { char: 'tomie', expr: 'black' } },
          speaker: 'tomie',
          text: '深夜的住宅区街头，被拒之门外的黑西装富江冷笑着拨通了电话：「剑崎君，多叫几个人，带上汽油来夜神家——把里面那个冒牌货连屋子一起烧成灰吧。」',
          nextChapter: 'ch08_enter'
        },
        {
          theme: 'tomie',
          bg: 'residential_street',
          portraits: { right: { char: 'tomie', expr: 'grey' } },
          speaker: 'tomie',
          text: '深夜街头，被拒之门外的灰衣富江擦过脸颊的红痕，眼中闪过怨毒的笑意，拨通了同班男生的电话：「带上汽油……把那个冒牌货烧干净。」',
          nextChapter: 'ch08_enter'
        }
      ]
    },

    /* ==================== 第 8 章：入局 ==================== */
    ch08_enter: {
      id: 'ch08_enter',
      meta: { num: 'CHAPTER 08', title: '入局', sub: '死神现身、苹果谎言与烈火' },
      lines: [
        {
          theme: 'tomie',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'tomie', expr: 'grey' } },
          speaker: 'tomie',
          text: '「夜神君，你刚才说喜欢我的吧？想证明的话，就帮我杀掉那个冒牌货！只要告诉我你是怎么杀人的，我就告诉你怎么让她再也活不过来。」',
          choices: [
            { label: '「先闭上眼睛。」——让她触碰笔记纸片，看见死神硫克', delta: { ryuk: 15, obsession: 5 }, nextIndex: 1 },
            { label: '隐瞒死神的存在，只说自己有“特殊渠道”', delta: { obsession: 15, ryuk: -10 }, nextIndex: 2 }
          ]
        },
        {
          theme: 'fate',
          bg: 'light_room_night',
          cg: 'cg_08_ryuk_reveal',
          fx: ['black_feathers'],
          cutin: 'ryuk',
          sfx: 'slash',
          speaker: 'light',
          text: '「他叫硫克，是死神。只要知道姓名和长相，他就能杀掉任何人——不过动手前必须先给他六个红苹果。对吧，硫克？」\n硫克咧嘴大笑：「没错，我最爱吃苹果了！」',
          jumpIndex: 3
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'smirk' }, right: { char: 'tomie', expr: 'grey' } },
          speaker: 'tomie',
          text: '「哼，遮遮掩掩的真没诚意……算了，只要你能帮我除掉那个赝品，我就告诉你诀窍。」',
          jumpIndex: 3
        },
        {
          theme: 'tomie',
          bg: 'light_room_night',
          cg: null,
          fx: ['fire', 'apple'],
          portraits: { left: { char: 'light', expr: 'home' }, right: { char: 'tomie', expr: 'grey' } },
          speaker: 'tomie',
          text: '「先杀死她，然后——用大火烧掉！只要火势够大，把她烧得连一点渣都不剩，她就再也长不出来了。呵呵，想想她在火里挣扎的样子就让人兴奋呢。」'
        },
        {
          theme: 'p5',
          bg: 'residential_street',
          fx: [],
          portraits: { center: { char: 'mob', expr: 'normal' } },
          sfx: 'alert',
          speaker: 'narrator',
          text: '同一时刻，夜神家门外的暗影里，七八个眼神狂热的高中男生拎着白色塑料汽油桶和球棒，正悄无声息地合围上来。',
          nextChapter: 'ch09_pawn'
        }
      ]
    },

    /* ==================== 第 9 章：棋子 ==================== */
    ch09_pawn: {
      id: 'ch09_pawn',
      meta: { num: 'CHAPTER 09', title: '棋子', sub: '刀锋、指尖与硫克的怒吼' },
      lines: [
        {
          theme: 'tomie',
          bg: 'light_room_night',
          fx: ['ryuk_shadow'],
          sfx: 'alert',
          portraits: { left: { char: 'light', expr: 'shock' } },
          speaker: 'ryuk',
          anim: 'shake',
          text: '「月！！醒醒，夜神月！！你要是也变成楼下那群行尸走肉，我就把你的名字写进我的笔记里——那副窝囊样可太无聊了！」',
          checkSanTrap: true,
          triggerEgg: 'droste'
        },
        {
          theme: 'p5',
          bg: 'yagami_entrance',
          fx: ['knife_glint'],
          sfx: 'slash',
          portraits: { left: { char: 'kenzaki', expr: 'normal' }, right: { char: 'tomie', expr: 'grey' } },
          speaker: 'kenzaki',
          text: '楼下玄关被撞开，同班男生剑崎举着反光的小刀冲了进来——却在看清富江的脸时瞬间僵住。'
        },
        {
          theme: 'tomie',
          bg: 'yagami_entrance',
          cg: 'cg_09_finger',
          speaker: 'tomie',
          text: '「剑崎君，拿刀对着我干什么？打电话的才是冒牌货呀——连我都认不出来了吗？去，买一箱红苹果回来赎罪。」\n她仅用一根手指轻抵刀身，剑崎便痛哭流涕地跪地逃去买苹果。'
        },
        {
          theme: 'p5',
          bg: 'yagami_frontyard',
          cg: null,
          portraits: { left: { char: 'mob', expr: 'normal' }, right: { char: 'tomie', expr: 'black' } },
          speaker: 'tomie',
          text: '屋外，黑西装富江站在街口冷冷指向二楼：「屋里那个是假货，冲进去把她烧死！」暴徒们瞬间红了眼，疯狂砸门！',
          choices: [
            { label: '直接把屋外所有同班暴徒的名字全写进死亡笔记', delta: { suspicion: 28, san: -6 }, nextIndex: 4 },
            { label: '冷静克制：绝不能让同班同学集体横死，必须借力打力！', delta: { ryuk: 10, san: 8 }, nextIndex: 5 }
          ]
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'smirk' } },
          speaker: 'light',
          text: '（哪怕会引起 L 的高度怀疑，眼下也没有退路了……但我必须改写死因细节，把火势引向富江！）',
          nextChapter: 'ch10_apple'
        },
        {
          theme: 'p5',
          bg: 'light_room_night',
          portraits: { left: { char: 'light', expr: 'smirk' } },
          speaker: 'light',
          text: '「他们全是我的同班同学，一起死 L 必察觉无疑。——既然富江想要大火，那我就借他们的手，亲手把这场火变成我的局！」',
          nextChapter: 'ch10_apple'
        }
      ]
    },

    /* ==================== 第 10 章：苹果 ==================== */
    ch10_apple: {
      id: 'ch10_apple',
      meta: { num: 'CHAPTER 10', title: '苹果', sub: '精密笔记、火海与警笛' },
      lines: [
        {
          theme: 'p5',
          bg: 'light_room_night',
          fx: ['deathnote_open'],
          portraits: { left: { char: 'light', expr: 'home' } },
          speaker: 'light',
          text: '「死前行为不合逻辑就不会生效……笔记阻止不了已经发生的袭击，只能精确操控袭击的每一个细节！」',
          triggerMiniGame: 'deathnote'
        },
        {
          theme: 'fate',
          bg: 'room_fire',
          cg: 'cg_exec_inferno',
          fx: ['fire', 'embers_overlay'],
          sfx: 'slash',
          speaker: 'light',
          scene: 'blaze',
          text: '「再见了，富江。」\n原本藏匿笔记的书桌防盗机关轰然起火！熊熊烈焰吞没了二楼卧室，楼下的黑西装富江在冲天火光中露出了诡异的微笑。'
        },
        {
          theme: 'p5',
          bg: 'police_parking',
          cg: null,
          fx: ['police_light', 'rain', 'rain_glass'],
          sfx: 'alert',
          portraits: { left: { char: 'light', expr: 'phone' } },
          speaker: 'narrator',
          text: '我按下红色翻盖手机报警。尖锐的警笛声划破雨夜，数辆黑白警车迅速包围了夜神家。'
        },
        {
          theme: 'yuzu',
          bg: 'police_parking',
          cg: 'cg_10_apples',
          fx: ['apple'],
          portraits: { right: { char: 'ryuk', expr: 'bite_apple' } },
          speaker: 'light',
          text: '昏暗的走廊尽头滚落着一地剑崎买来的红苹果。硫克满足地大快朵颐。\n「硫克，趁现在多吃点吧——接下来几天，你可吃不到苹果了。」',
          nextChapter: 'ch11_confront'
        }
      ]
    },

    /* ==================== 第 11 章：对质 ==================== */
    ch11_confront: {
      id: 'ch11_confront',
      meta: { num: 'CHAPTER 11', title: '对质', sub: '审讯室言弹反击与空荡的砖墙' },
      lines: [
        {
          theme: 'p5',
          bg: 'interrogation',
          cg: 'cg_interrogation_clash',
          speaker: 'tomie',
          text: '「我要报案！夜神月杀了我很多次！你选了那个穿牛仔裤的丫头——看看她现在，已经变成焦炭了吧？河堤那天你一直看手表，杀我的就是那块表吧！」'
        },
        {
          theme: 'p5',
          bg: 'l_monitor_room',
          cg: null,
          fx: ['cctv_frame'],
          portraits: { left: { char: 'watari', expr: 'normal' }, right: { char: 'l', expr: 'tea' } },
          speaker: 'l',
          text: '「渡，她的死亡记录与多处监控重叠都是真的。绝不要让任何人单独与她共处——连我也只隔着屏幕观察。」',
          triggerEgg: 'frost'
        },
        {
          theme: 'p5',
          bg: 'prison_cell',
          cg: 'cg_guard_unlock',
          fx: ['door_slot'],
          speaker: 'tomie',
          text: '单人牢房外加装了铁门，看守每小时轮换。可仅仅过了四个小时——铁门送餐口里露出一抹红唇：「外面的看守先生，你叫什么名字？」看守竟亲手拉开了铁门、删光了录像！'
        },
        {
          theme: 'dangan',
          bg: 'interrogation',
          fx: ['cctv_frame'],
          portraits: { left: { char: 'light', expr: 'smirk' }, right: { char: 'l', expr: 'serious' } },
          speaker: 'l',
          text: '「夜神月君，你的手表暗格、河堤的死亡时刻、以及你在审讯室里的破绽……现在，请正面回答我的质疑。」',
          triggerMiniGame: 'bullet'
        },
        {
          theme: 'p5',
          bg: 'l_monitor_room',
          fx: ['cctv_frame'],
          portraits: { left: { char: 'watari', expr: 'normal' }, right: { char: 'l', expr: 'serious' } },
          sfx: 'alert',
          speaker: 'watari',
          scene: 'cell',
          text: '「L，紧急报告！单人牢房里的川上富江刚刚突然倒地——心脏停止跳动，确认死于心脏麻痹！」\nL 瞳孔微缩：「……夜神月这两天一直都在监控摄像头下。」'
        },
        {
          theme: 'tomie',
          bg: 'night_city',
          fx: ['brick_wall'],
          portraits: { left: { char: 'light', expr: 'shock' } },
          sfx: 'alert',
          anim: 'shake',
          speaker: 'light',
          text: '「不是我！！我根本没写今天的时间！笔记明明藏在那堵石砖墙的暗格里，知道那个地方的只有我一个人——是谁拿走了我的笔记？！」'
        },
        {
          theme: 'yuzu',
          bg: 'park_bench_morning',
          cg: 'cg_11_bench',
          speaker: 'narrator',
          text: '清晨的薄雾漫过公园树林。木质长椅上，穿着米色校服百褶裙与黑色长筒袜的少女，用苍白纤细的手指，轻轻合上了一本黑色硬皮笔记本。',
          resolveEnding: true
        }
      ]
    },

    /* ==================== 隐藏篇：D 增殖线（富江视角） ==================== */
    route_d_tomie: {
      id: 'route_d_tomie',
      meta: { num: 'ROUTE D', title: '增殖线 · 富江视角', sub: '隐藏篇 · 哪一个才是真正的我？' },
      lines: [
        {
          theme: 'tomie',
          bg: 'rain_alley',
          fx: ['rain'],
          portraits: { center: { char: 'tomie', expr: 'black' } },
          speaker: 'tomie',
          text: '【川上富江 POV】从雨夜暗巷第一眼看见夜神月起，我就知道他不一样。别的男人只会像虫子一样为我撕咬，只有他——居然真的能让我感觉到死亡的冰冷。'
        },
        {
          theme: 'tomie',
          bg: 'factory_hall',
          portraits: { left: { char: 'tomie', expr: 'clone' }, right: { char: 'tomie', expr: 'grey' } },
          speaker: 'tomie',
          text: '「废弃厂房里被他杀掉的那些蠢货，还有穿着灰毛衣登堂入室的冒牌货……她们居然以为自己才是唯一的川上富江？真是可笑。」'
        },
        {
          theme: 'p5',
          bg: 'night_city',
          fx: ['brick_wall'],
          portraits: { center: { char: 'tomie', expr: 'school' } },
          speaker: 'tomie',
          text: '「你以为只有你知道那堵石砖墙吗，夜神君？从你在河堤盯着手表的那一刻起，我的眼睛——早就遍布整座城市的每一个角落了。」'
        },
        {
          theme: 'tomie',
          bg: 'park_bench_morning',
          cg: 'cg_rebirth_mirror',
          fx: ['rebirth_veins'],
          speaker: 'tomie',
          scene: 'reverse',
          text: '「这本黑色笔记本真好用呢。把牢房里那个丢人现眼的冒牌货写死之后……接下来，就轮到全世界的男人都只看着我一个人了。」',
          forceEnding: 'end_d'
        }
      ]
    }
  },

  /* 10. 五大结局配置 */
  endings: {
    end_a1: {
      id: 'end_a1',
      code: 'ENDING A1 // CANON',
      title: '审判之外',
      cg: 'cg_end_a1',
      bg: 'park_bench_morning',
      theme: 'tomie',
      unlockRouteD: true,
      summary: '牢房里的川上富江离奇心脏麻痹，石砖墙暗格里的死亡笔记不翼而飞。清晨的公园长椅上，穿着校服的“另一个富江”合上了黑色笔记……（已解锁隐藏线【D. 增殖线 · 富江视角】！）',
      quote: '「To Be Continued —— 审判之外，谁才是真正的猎手？」'
    },
    end_a2: {
      id: 'end_a2',
      code: 'ENDING A2 // TRUE END',
      title: '新世界之神',
      cg: 'cg_end_a2',
      bg: 'night_city',
      theme: 'fate',
      unlockRouteD: true,
      summary: '凭借极高的硫克兴致与极低的 L 怀疑度，夜神月在审讯室逆转局势并提前设下假暗格陷阱，当场截获长椅上的校服富江、夺回死亡笔记！东京夜景尽收眼底。',
      quote: '「计划通。无论是死神、名侦探，还是无限增殖的怪物——都在我的剧本之中。」'
    },
    end_b: {
      id: 'end_b',
      code: 'ENDING B // LAW',
      title: '天秤倾斜',
      cg: 'cg_end_b',
      bg: 'interrogation',
      theme: 'p5',
      summary: '由于一路留下的破绽过多（L 怀疑度 ≥ 70），L 在单面玻璃前用冷峻的逻辑将夜神月彻底锁死在审讯室中。天秤向法律与真相倾斜。',
      quote: '「夜神月君，你的表演很精彩——但数字与时间不会说谎。」'
    },
    end_c: {
      id: 'end_c',
      code: 'ENDING C // FALLEN',
      title: '富江的信徒',
      cg: 'cg_end_c',
      bg: 'yagami_entrance',
      theme: 'tomie',
      summary: '理智彻底崩塌（SAN < 30），连硫克也失去了唤醒你的兴致。你眼神空洞地拎起白色汽油桶走下楼梯，投入了阴影中微笑等待的川上富江怀抱。',
      quote: '「欢迎回家，夜神君……从今天起，你也是我的好孩子了。」'
    },
    end_d: {
      id: 'end_d',
      code: 'ENDING D // HIDDEN',
      title: '无限增殖',
      cg: 'cg_end_d',
      bg: 'school_corridor',
      theme: 'tomie',
      summary: '掌握死亡笔记的川上富江完成了终极增殖。明亮的教学楼走廊里，十几个戴着白色发箍、左眼下点着泪痣的少女齐齐转头，对你露出了一模一样的微笑。',
      quote: '「你分得清，我们之中哪一个才是真正的川上富江吗？」'
    }
  }
};
