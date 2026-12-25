(() => {
  'use strict';

  // === DOM 元素 ===
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const stageLabel = document.getElementById('stageLabel');
  const coinCountEl = document.getElementById('coinCount');
  const goalLabel = document.getElementById('goalLabel');
  const timerLabel = document.getElementById('timerLabel');
  const rodLabel = document.getElementById('rodLabel');
  const shopBtn = document.getElementById('shopBtn');
  const soundBtn = document.getElementById('soundBtn');
  const biteBanner = document.getElementById('biteBanner');
  const startOverlay = document.getElementById('startOverlay');
  const startBtn = document.getElementById('startBtn');
  const stageEndOverlay = document.getElementById('stageEndOverlay');
  const stageEndEmoji = document.getElementById('stageEndEmoji');
  const stageEndTitle = document.getElementById('stageEndTitle');
  const stageEndDesc = document.getElementById('stageEndDesc');
  const nextStageBtn = document.getElementById('nextStageBtn');
  const retryStageBtn = document.getElementById('retryStageBtn');
  const shopOverlay = document.getElementById('shopOverlay');
  const shopCoinsEl = document.getElementById('shopCoins');
  const closeShopBtn = document.getElementById('closeShopBtn');
  const rodShopGrid = document.getElementById('rodShopGrid');
  const fishShopGrid = document.getElementById('fishShopGrid');
  const btnCast = document.getElementById('btnCast');
  const castText = document.getElementById('castText');
  const btnRaise = document.getElementById('btnRaise');
  const btnHook = document.getElementById('btnHook');
  const statusTip = document.getElementById('statusTip');

  // === 3 大递进水域关卡（越来越难！鱼游得飞快！） ===
  const AUTO_REEL_TIME = 4.5; // 鱼钩放水里 4.5 秒没钓到鱼会自动收回！
  const STAGES = [
    {
      name: '第 1 关 · 阳光小溪',
      goalCoins: 40,
      timeLimit: 60,
      speedMult: 1.45,
      biteWindow: 1.45,
      hazardCount: 2,
      skyTop: '#7dd3fc',
      skyMid: '#d8f4ff',
      skyBot: '#fef9c3',
      waterTop: '#38bdf8',
      waterMid: '#0284c7',
      waterBot: '#0c4a6e',
    },
    {
      name: '第 2 关 · 湍急大河',
      goalCoins: 100,
      timeLimit: 60,
      speedMult: 1.9,
      biteWindow: 1.15,
      hazardCount: 4,
      skyTop: '#818cf8',
      skyMid: '#ddd6fe',
      skyBot: '#fde68a',
      waterTop: '#0ea5e9',
      waterMid: '#1d4ed8',
      waterBot: '#1e1b4b',
    },
    {
      name: '第 3 关 · 深海风暴',
      goalCoins: 220,
      timeLimit: 75,
      speedMult: 2.35,
      biteWindow: 0.95,
      hazardCount: 6,
      skyTop: '#1e1b4b',
      skyMid: '#4c1d95',
      skyBot: '#f472b6',
      waterTop: '#0284c7',
      waterMid: '#1e3a8a',
      waterBot: '#090d24',
    },
  ];

  // === 商店配置：钓鱼竿 & 更厉害的鱼 ===
  const RODS = [
    {
      id: 'bamboo',
      name: '竹木鱼竿',
      emoji: '🎋',
      price: 0,
      color: '#a16207',
      tipColor: '#eab308',
      catchRadius: 44,
      dropSpeed: 290,
      pullPower: 1.0,
      bonusCoins: 0,
      desc: '经典竹竿，拉大鱼稍吃力。',
    },
    {
      id: 'sturdy',
      name: '坚固新鱼竿',
      emoji: '🪵',
      price: 10,
      color: '#7c2d12',
      tipColor: '#38bdf8',
      catchRadius: 56,
      dropSpeed: 370,
      pullPower: 1.45,
      bonusCoins: 2,
      desc: '10 金币！拉鱼力气提升，每次 +2 金币。',
    },
    {
      id: 'golden',
      name: '黄金钓鱼竿',
      emoji: '✨',
      price: 40,
      color: '#d97706',
      tipColor: '#fef08a',
      catchRadius: 70,
      dropSpeed: 450,
      pullPower: 2.0,
      bonusCoins: 8,
      desc: '拉大鱼快 2 倍！每次多 +8 金币。',
    },
    {
      id: 'rainbow',
      name: '彩虹魔法竿',
      emoji: '🌈',
      price: 100,
      color: '#ec4899',
      tipColor: '#a855f7',
      catchRadius: 86,
      dropSpeed: 540,
      pullPower: 2.8,
      bonusCoins: 20,
      desc: '超强拔河神力！每次多 +20 金币。',
    },
  ];

  const FISH_TYPES = [
    {
      id: 'goldfish',
      name: '快乐小金鱼',
      emoji: '🐠',
      price: 0,
      reward: 10,
      pulls: 1,
      speedMin: 78,
      speedMax: 115,
      size: 23,
      depthMin: 0.14,
      depthMax: 0.45,
      bodyColor: '#fb923c',
      accentColor: '#fed7aa',
      weight: 5,
      desc: '经典小金鱼，每条 +10 金币！',
    },
    {
      id: 'clownfish',
      name: '条纹小丑鱼',
      emoji: '🐠',
      price: 0,
      reward: 12,
      pulls: 1,
      speedMin: 86,
      speedMax: 124,
      size: 22,
      depthMin: 0.22,
      depthMax: 0.56,
      bodyColor: '#f97316',
      accentColor: '#ffffff',
      weight: 4.5,
      desc: '橙白条纹超可爱！每条 +12 金币。',
    },
    {
      id: 'carp',
      name: '翠绿小鲤鱼',
      emoji: '🐟',
      price: 0,
      reward: 15,
      pulls: 1,
      speedMin: 74,
      speedMax: 112,
      size: 26,
      depthMin: 0.36,
      depthMax: 0.72,
      bodyColor: '#22c55e',
      accentColor: '#fde047',
      weight: 4.2,
      desc: '游在中水的绿鲤鱼，每条 +15 金币。',
    },
    {
      id: 'flyingfish',
      name: '蓝尾小飞鱼',
      emoji: '🐟',
      price: 0,
      reward: 18,
      pulls: 1,
      speedMin: 110,
      speedMax: 150,
      size: 23,
      depthMin: 0.12,
      depthMax: 0.38,
      bodyColor: '#0ea5e9',
      accentColor: '#bae6fd',
      weight: 3.8,
      desc: '游得飞快的浅水蓝鱼！每条 +18 金币。',
    },
    {
      id: 'puffer',
      name: '泡泡河豚',
      emoji: '🐡',
      price: 10,
      reward: 22,
      pulls: 2,
      speedMin: 68,
      speedMax: 106,
      size: 28,
      depthMin: 0.26,
      depthMax: 0.7,
      bodyColor: '#facc15',
      accentColor: '#fef08a',
      weight: 3.8,
      desc: '圆滚滚带小刺！每条 +22 金币。',
    },
    {
      id: 'octopus',
      name: '害羞小章鱼',
      emoji: '🐙',
      price: 20,
      reward: 28,
      pulls: 2,
      speedMin: 72,
      speedMax: 112,
      size: 28,
      depthMin: 0.48,
      depthMax: 0.86,
      bodyColor: '#f43f5e',
      accentColor: '#fda4af',
      weight: 3.4,
      desc: '扭动触手的红章鱼！每条 +28 金币。',
    },
    {
      id: 'rainbow',
      name: '彩虹神仙鱼',
      emoji: '🐟',
      price: 30,
      reward: 35,
      pulls: 3,
      speedMin: 98,
      speedMax: 146,
      size: 30,
      depthMin: 0.28,
      depthMax: 0.76,
      bodyColor: '#ec4899',
      accentColor: '#38bdf8',
      weight: 3.2,
      desc: '七彩发光游得快！每条 +35 金币。',
    },
    {
      id: 'turtle',
      name: '绿壳小海龟',
      emoji: '🐢',
      price: 40,
      reward: 45,
      pulls: 3,
      speedMin: 60,
      speedMax: 92,
      size: 32,
      depthMin: 0.42,
      depthMax: 0.84,
      bodyColor: '#16a34a',
      accentColor: '#86efac',
      weight: 2.9,
      desc: '壳硬力气大！每条 +45 金币。',
    },
    {
      id: 'dolphin',
      name: '微笑小海豚',
      emoji: '🐬',
      price: 50,
      reward: 55,
      pulls: 3,
      speedMin: 112,
      speedMax: 158,
      size: 35,
      depthMin: 0.16,
      depthMax: 0.56,
      bodyColor: '#38bdf8',
      accentColor: '#e0f2fe',
      weight: 2.6,
      desc: '聪明敏捷的海豚！每条 +55 金币。',
    },
    {
      id: 'shark',
      name: '微笑小蓝鲨',
      emoji: '🦈',
      price: 60,
      reward: 65,
      pulls: 4,
      speedMin: 108,
      speedMax: 162,
      size: 38,
      depthMin: 0.45,
      depthMax: 0.86,
      bodyColor: '#3b82f6',
      accentColor: '#dbeafe',
      weight: 2.3,
      desc: '力气超大的蓝鲨！每条 +65 金币。',
    },
    {
      id: 'squid',
      name: '荧光深海鱿鱼',
      emoji: '🦑',
      price: 85,
      reward: 90,
      pulls: 4,
      speedMin: 115,
      speedMax: 168,
      size: 36,
      depthMin: 0.55,
      depthMax: 0.88,
      bodyColor: '#9333ea',
      accentColor: '#e879f9',
      weight: 2.0,
      desc: '深海发光闪电鱿鱼！每条 +90 金币。',
    },
    {
      id: 'whale',
      name: '闪亮黄金鲸',
      emoji: '🐋',
      price: 120,
      reward: 120,
      pulls: 5,
      speedMin: 86,
      speedMax: 128,
      size: 46,
      depthMin: 0.55,
      depthMax: 0.88,
      bodyColor: '#f59e0b',
      accentColor: '#fef3c7',
      weight: 1.7,
      desc: '传说级黄金巨鲸！每条 +120 金币！',
    },
  ];

  // === Web Audio API 音效 ===
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      soundBtn.textContent = this.muted ? '🔇' : '🔊';
    }

    tone(freq, endFreq, dur, type = 'sine', vol = 0.12, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    cast() {
      this.tone(420, 180, 0.2, 'triangle', 0.12);
      this.tone(240, 120, 0.12, 'sine', 0.1, 0.14);
    }

    bite() {
      this.tone(720, 960, 0.1, 'sine', 0.13);
      this.tone(960, 1240, 0.12, 'triangle', 0.12, 0.08);
    }

    pull() {
      this.tone(540, 740, 0.08, 'triangle', 0.12);
    }

    catchFish() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => this.tone(n, n, 0.16, 'triangle', 0.13, i * 0.07));
    }

    zap() {
      this.tone(220, 80, 0.24, 'sawtooth', 0.12);
      this.tone(160, 60, 0.22, 'square', 0.07, 0.05);
    }

    buy() {
      this.tone(660, 880, 0.12, 'triangle', 0.13);
      this.tone(880, 1320, 0.22, 'sine', 0.13, 0.08);
    }

    stageWin() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((n, i) => this.tone(n, n, 0.22, 'triangle', 0.13, i * 0.09));
    }

    miss() {
      this.tone(300, 210, 0.12, 'sine', 0.08);
    }
  }

  const sfx = new SoundFX();

  // === 游戏状态 ===
  let width = 960;
  let height = 540;
  let dpr = 1;
  let waterY = 230;
  let hookX = 360;
  let rodTipX = 285;
  let rodTipY = 140;

  let started = false;
  let shopOpen = false;
  let stageEnded = false;
  let worldTime = 0;

  let stageIdx = 0;
  let stage = STAGES[0];
  let stageEarned = 0;
  let timeLeft = stage.timeLimit;
  let combo = 0;

  let coins = 0;
  let ownedRods = new Set(['bamboo']);
  let equippedRodId = 'bamboo';
  let unlockedFish = new Set(['goldfish', 'clownfish', 'carp', 'flyingfish']);

  // 鱼钩状态：idle | dropping | raising | waiting | biting | struggling | reeling
  const hook = {
    state: 'idle',
    x: 360,
    y: 140,
    depthStage: 0,
    targetY: 320,
    bitingFish: null,
    biteTimer: 0,
    caughtFish: null,
    waitTimer: AUTO_REEL_TIME, // 放下去一段时间没钓到鱼会自动收回
    struggleProgress: 0, // 0 ~ 100 拔河进度
    struggleNeeded: 100,
  };

  let farmerCheerTimer = 0;
  let farmerZapTimer = 0;
  let screenShake = 0;

  let fishes = [];
  let hazards = []; // 放电水母 & 破旧水靴（同样从右往左漂/游！）
  let bubbles = [];
  let clouds = [];
  let particles = [];
  let floatingTexts = [];

  function getRod() {
    return RODS.find((r) => r.id === equippedRodId) || RODS[0];
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(300, rect.width);
    const cssH = Math.max(240, rect.height);
    const viewScale = cssW < 640 ? Math.max(0.64, cssW / 640) : 1;
    width = Math.round(cssW / viewScale);
    height = Math.round(cssH / viewScale);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr * viewScale, 0, 0, dpr * viewScale, 0, 0);

    waterY = Math.round(height * 0.4);
    rodTipX = Math.min(310, Math.round(width * 0.34));
    rodTipY = waterY - 82;
    hookX = Math.min(Math.round(width * 0.44), rodTipX + 86);
    if (hook.state === 'idle') {
      hook.x = rodTipX;
      hook.y = rodTipY + 18;
    } else {
      hook.x = hookX;
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 120));

  function initAmbient() {
    clouds = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: i * 210 + Math.random() * 80,
        y: 34 + Math.random() * 68,
        scale: 0.65 + Math.random() * 0.55,
        speed: 10 + Math.random() * 10,
      });
    }
    bubbles = [];
    for (let i = 0; i < 24; i++) {
      bubbles.push({
        x: Math.random() * 1100,
        y: 250 + Math.random() * 340,
        r: 2.5 + Math.random() * 4.5,
        speed: 18 + Math.random() * 26,
      });
    }
  }

  function loadStage(idx) {
    stageIdx = idx;
    stage = STAGES[idx];
    stageEarned = 0;
    timeLeft = stage.timeLimit;
    combo = 0;
    stageEnded = false;
    stageEndOverlay.classList.add('hidden');

    hook.state = 'idle';
    hook.x = rodTipX;
    hook.y = rodTipY + 18;
    hook.bitingFish = null;
    hook.caughtFish = null;
    hook.struggleProgress = 0;

    fishes = [];
    hazards = [];
    for (let i = 0; i < 6; i++) spawnFish(true);
    for (let i = 0; i < stage.hazardCount; i++) spawnHazard(true);

    updateHUD();
    updateControlsUI();
  }

  // === 生成从右往左游的小鱼 ===
  function pickFishType() {
    const pool = FISH_TYPES.filter((f) => unlockedFish.has(f.id));
    const totalW = pool.reduce((sum, f) => sum + f.weight, 0);
    let r = Math.random() * totalW;
    for (const f of pool) {
      r -= f.weight;
      if (r <= 0) return f;
    }
    return pool[0];
  }

  function spawnFish(initialSpread = false) {
    const type = pickFishType();
    const waterH = Math.max(120, height - waterY - 34);
    const depthRatio = type.depthMin + Math.random() * (type.depthMax - type.depthMin);
    const y = waterY + 26 + depthRatio * (waterH - 26);
    const x = initialSpread
      ? Math.max(hookX + 60, Math.random() * (width + 120))
      : width + 45 + Math.random() * 160;
    const baseSpeed = type.speedMin + Math.random() * (type.speedMax - type.speedMin);
    fishes.push({
      type,
      x,
      y,
      baseY: y,
      speed: baseSpeed * stage.speedMult, // 严格从右往左游！
      phase: Math.random() * Math.PI * 2,
      biting: false,
      caught: false,
    });
  }

  function spawnHazard(initialSpread = false) {
    const kind = Math.random() < 0.58 ? 'jellyfish' : 'boot';
    const waterH = Math.max(120, height - waterY - 40);
    const y = waterY + 34 + Math.random() * (waterH - 36);
    const x = initialSpread
      ? Math.max(hookX + 140, Math.random() * (width + 240))
      : width + 60 + Math.random() * 260;
    hazards.push({
      kind,
      x,
      y,
      baseY: y,
      speed: (kind === 'jellyfish' ? 76 : 62) * stage.speedMult,
      phase: Math.random() * Math.PI * 2,
      radius: kind === 'jellyfish' ? 22 : 20,
      cooldown: 0,
    });
  }

  function ensureEntities() {
    const desiredFish = Math.min(13, 7 + Math.floor(unlockedFish.size * 0.7));
    while (fishes.length < desiredFish) spawnFish(false);
    while (hazards.length < stage.hazardCount) spawnHazard(false);
  }

  function spawnSplash(x, y, color = '#e0f2fe', count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI + Math.random() * Math.PI;
      const spd = 65 + Math.random() * 130;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 3 + Math.random() * 4,
        color,
        shape: 'circle',
        gravity: 340,
      });
    }
  }

  function spawnStars(x, y, count = 12) {
    const palette = ['#ffd147', '#fb923c', '#38bdf8', '#f472b6', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 80 + Math.random() * 150;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 50,
        life: 0.55 + Math.random() * 0.4,
        maxLife: 0.95,
        size: 4 + Math.random() * 4,
        color: palette[i % palette.length],
        shape: 'star',
        gravity: 220,
      });
    }
  }

  function addFloatingText(x, y, text, color = '#b45309') {
    floatingTexts.push({ x, y, text, color, life: 1.15, maxLife: 1.15 });
  }

  // === 核心操作：钓鱼键（下钩/下沉）、提线键（往上移再去钩）、上钩键 ===
  function getDepthY(stageNum) {
    const waterH = Math.max(120, height - waterY - 36);
    const ratios = [0.22, 0.44, 0.65, 0.84];
    const clamped = Math.max(0, Math.min(ratios.length - 1, stageNum));
    return waterY + 22 + waterH * ratios[clamped];
  }

  function onCastAction() {
    sfx.unlock();
    if (!started || shopOpen || stageEnded) return;

    if (hook.state === 'idle') {
      hook.state = 'dropping';
      hook.depthStage = 0;
      hook.x = hookX;
      hook.y = rodTipY + 18;
      hook.targetY = getDepthY(0);
      hook.bitingFish = null;
      sfx.cast();
      updateControlsUI();
    } else if (hook.state === 'waiting' || hook.state === 'raising') {
      if (hook.depthStage < 3) {
        hook.depthStage += 1;
        hook.targetY = getDepthY(hook.depthStage);
        hook.state = 'dropping';
        sfx.cast();
        addFloatingText(hook.x, hook.y - 18, '往下放深 ↓', '#0284c7');
      } else {
        addFloatingText(hook.x, hook.y - 18, '到底啦！点「提线」可往上移 ↑', '#7c3aed');
      }
      updateControlsUI();
    } else if (hook.state === 'biting' || hook.state === 'struggling') {
      addFloatingText(hook.x, hook.y - 26, '快按右边「上钩」键！', '#d97706');
    }
  }

  function onRaiseAction() {
    sfx.unlock();
    if (!started || shopOpen || stageEnded) return;

    if (hook.state === 'idle') {
      addFloatingText(rodTipX + 20, rodTipY - 12, '先点「钓鱼」把钩放下去哦！', '#7c3aed');
      sfx.miss();
      return;
    }

    if (hook.state === 'waiting' || hook.state === 'dropping') {
      if (hook.depthStage > 0) {
        hook.depthStage -= 1;
        hook.targetY = getDepthY(hook.depthStage);
        hook.state = 'raising';
        hook.waitTimer = Math.min(AUTO_REEL_TIME, hook.waitTimer + 1.5);
        sfx.pull();
        addFloatingText(hook.x, hook.y - 18, '往上提线 ↑', '#7c3aed');
      } else {
        // 已在最浅层，再点提线直接收回水面
        hook.state = 'reeling';
        hook.caughtFish = null;
        sfx.cast();
      }
      updateControlsUI();
    } else if (hook.state === 'biting' || hook.state === 'struggling') {
      // 咬钩时误按提线也贴心当作拉鱼上钩！
      onHookAction();
    }
  }

  function onHookAction() {
    sfx.unlock();
    if (!started || shopOpen || stageEnded) return;

    if (hook.state === 'idle') {
      addFloatingText(rodTipX + 20, rodTipY - 12, '先点「钓鱼」把钩放下水哦！', '#0369a1');
      sfx.miss();
      return;
    }

    if (hook.state === 'reeling') return;

    const rod = getRod();

    // 如果正在与大鱼拔河：每按一次「上钩」就猛拉一截！
    if (hook.state === 'struggling' && hook.bitingFish) {
      const gain = (100 / hook.bitingFish.type.pulls) * rod.pullPower;
      hook.struggleProgress = Math.min(100, hook.struggleProgress + gain);
      sfx.pull();
      spawnSplash(hook.x, waterY, '#fef08a', 5);
      if (hook.struggleProgress >= 100) {
        finishHookCatch(hook.bitingFish);
      }
      return;
    }

    // 检查是否误钩到破旧水靴！
    for (let i = hazards.length - 1; i >= 0; i--) {
      const hz = hazards[i];
      if (hz.kind === 'boot' && Math.hypot(hz.x - hook.x, hz.y - hook.y) <= rod.catchRadius * 0.85) {
        hazards.splice(i, 1);
        triggerHazardPenalty('👢 钓到破旧水靴！-5 金币');
        return;
      }
    }

    let target = hook.bitingFish;
    if (!target) {
      let bestDist = Infinity;
      for (const f of fishes) {
        if (f.caught) continue;
        const d = Math.hypot(f.x - hook.x, f.y - hook.y);
        if (d <= rod.catchRadius + f.type.size * 0.45 && d < bestDist) {
          bestDist = d;
          target = f;
        }
      }
    }

    if (target) {
      // 小金鱼（pulls === 1）或超强鱼竿一击必杀，直接拉上来；大鱼进入拔河！
      const oneShotGain = (100 / target.type.pulls) * rod.pullPower;
      if (target.type.pulls <= 1 || oneShotGain >= 100) {
        finishHookCatch(target);
      } else {
        target.biting = true;
        hook.bitingFish = target;
        hook.state = 'struggling';
        hook.struggleProgress = Math.min(92, oneShotGain);
        sfx.pull();
        spawnSplash(hook.x, waterY, '#fef08a', 8);
        updateControlsUI();
      }
    } else {
      combo = 0;
      sfx.miss();
      addFloatingText(hook.x, hook.y - 22, '没钩到，等鱼游近再按！', '#0369a1');
    }
  }

  function finishHookCatch(fish) {
    fish.caught = true;
    fish.biting = false;
    hook.caughtFish = fish;
    hook.bitingFish = null;
    hook.state = 'reeling';
    hook.struggleProgress = 0;
    sfx.catchFish();
    spawnSplash(hook.x, waterY, '#e0f2fe', 12);
    spawnStars(hook.x, hook.y, 12);
    updateControlsUI();
  }

  function triggerHazardPenalty(msg) {
    combo = 0;
    coins = Math.max(0, coins - 5);
    farmerZapTimer = 0.7;
    screenShake = 9;
    sfx.zap();
    if (hook.bitingFish) {
      hook.bitingFish.biting = false;
      hook.bitingFish = null;
    }
    hook.caughtFish = null;
    hook.state = 'reeling';
    spawnSplash(hook.x, hook.y, '#c084fc', 12);
    addFloatingText(hook.x, hook.y - 28, msg, '#dc2626');
    updateHUD();
    updateControlsUI();
  }

  function completeCatch(fish) {
    const rod = getRod();
    combo += 1;
    const comboBonus = combo >= 3 ? 5 : 0;
    const earned = fish.type.reward + rod.bonusCoins + comboBonus;
    coins += earned;
    stageEarned += earned;
    farmerCheerTimer = 0.9;

    const idx = fishes.indexOf(fish);
    if (idx !== -1) fishes.splice(idx, 1);
    ensureEntities();

    updateHUD();
    spawnStars(rodTipX - 30, waterY - 50, 14);
    const comboTxt = combo >= 3 ? ` 🔥${combo}连击!` : '';
    addFloatingText(
      rodTipX + 20,
      waterY - 96,
      `${fish.type.emoji} +${earned} 金币${comboTxt}`,
      '#b45309'
    );

    if (stageEarned >= stage.goalCoins && !stageEnded) {
      finishStage(true);
    }
  }

  function finishStage(won) {
    stageEnded = true;
    hook.state = 'idle';
    hook.x = rodTipX;
    hook.y = rodTipY + 18;
    hook.bitingFish = null;
    hook.caughtFish = null;
    biteBanner.classList.add('hidden');

    if (won) {
      sfx.stageWin();
      spawnStars(width / 2, waterY - 40, 24);
      const isLast = stageIdx === STAGES.length - 1;
      stageEndEmoji.textContent = isLast ? '🏆🐋🎉' : '🎉🐟';
      stageEndTitle.textContent = isLast ? '全部水域大通关！你是钓鱼大师！' : `${stage.name} 通关啦！`;
      stageEndDesc.textContent = isLast
        ? `太厉害了！你征服了深海风暴，目前拥有 🪙 ${coins} 金币！`
        : `本关赚了 🪙 ${stageEarned} 金币！准备好去更难的下一片水域了吗？（鱼竿和大鱼都会保留哦）`;
      nextStageBtn.style.display = isLast ? 'none' : 'inline-block';
      retryStageBtn.textContent = isLast ? '再玩深海风暴' : '留在本关再钓';
    } else {
      sfx.zap();
      stageEndEmoji.textContent = '⏱😅';
      stageEndTitle.textContent = '时间到啦！差一点点就过关！';
      stageEndDesc.textContent = `本关赚了 🪙 ${stageEarned} / ${stage.goalCoins} 金币。去商店买根更强的鱼竿再来挑战吧！`;
      nextStageBtn.style.display = 'none';
      retryStageBtn.textContent = '重新挑战本关 ▶';
    }
    stageEndOverlay.classList.remove('hidden');
  }

  function updateHUD() {
    stageLabel.textContent = stage.name;
    coinCountEl.textContent = String(coins);
    goalLabel.textContent = `目标 ${stageEarned}/${stage.goalCoins}`;
    const sec = Math.max(0, Math.ceil(timeLeft));
    timerLabel.textContent = `⏱ ${sec}s`;
    timerLabel.classList.toggle('urgent', sec <= 10 && started && !stageEnded);
    shopCoinsEl.textContent = String(coins);
    const rod = getRod();
    rodLabel.textContent = `${rod.emoji} ${rod.name}`;
  }

  function updateControlsUI() {
    const urgentHook = hook.state === 'biting' || hook.state === 'struggling';
    btnHook.classList.toggle('bite-ready', urgentHook);
    biteBanner.classList.toggle('hidden', !urgentHook);
    if (hook.state === 'struggling') {
      biteBanner.textContent = '💪 大鱼在挣扎！快连点「上钩」拔河！';
    } else if (hook.state === 'biting') {
      biteBanner.textContent = '✨ 咬钩啦！快按「上钩」键！';
    }

    if (hook.state === 'idle') {
      castText.textContent = '钓鱼';
      statusTip.textContent = '点「钓鱼」下钩，「提线」可随时往上移去钩上面的鱼！';
    } else if (hook.state === 'dropping') {
      castText.textContent = '下沉中';
      statusTip.textContent = '鱼钩正在下沉…';
    } else if (hook.state === 'raising') {
      castText.textContent = '再深点';
      statusTip.textContent = '正在往上提线，准备钩住上面的小鱼！';
    } else if (hook.state === 'waiting') {
      castText.textContent = hook.depthStage < 3 ? '再深点' : '已到底';
      statusTip.textContent = '「钓鱼」往下放、「提线」往上移，小鱼靠近快按「上钩」！';
    } else if (hook.state === 'biting') {
      castText.textContent = '钓鱼';
      statusTip.textContent = '✨ 咬钩啦！反应要快，立刻按「上钩」！';
    } else if (hook.state === 'struggling') {
      castText.textContent = '钓鱼';
      statusTip.textContent = '💪 连点「上钩」把大鱼拉出水面！';
    } else if (hook.state === 'reeling') {
      castText.textContent = '收杆中';
      statusTip.textContent = hook.caughtFish ? '哇！正在把鱼拉进鱼篓！' : '正在收回鱼钩…';
    }
  }

  // === 商店渲染与购买 ===
  function renderShop() {
    shopCoinsEl.textContent = String(coins);

    rodShopGrid.innerHTML = '';
    for (const rod of RODS) {
      const owned = ownedRods.has(rod.id);
      const equipped = equippedRodId === rod.id;
      const card = document.createElement('div');
      card.className = `shop-item${equipped ? ' equipped' : owned ? ' owned' : ''}`;
      card.innerHTML = `
        <div class="shop-item-top"><span>${rod.emoji}</span><span>${rod.name}</span></div>
        <div class="shop-item-desc">${rod.desc}</div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'buy-btn';
        btn.textContent = '已装备 ✓';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'buy-btn equip';
        btn.textContent = '立即装备';
        btn.addEventListener('click', () => {
          sfx.unlock();
          sfx.buy();
          equippedRodId = rod.id;
          updateHUD();
          renderShop();
        });
      } else {
        btn.className = 'buy-btn';
        btn.textContent = `🪙 ${rod.price} 购买`;
        btn.disabled = coins < rod.price;
        btn.addEventListener('click', () => {
          if (coins < rod.price) return;
          sfx.unlock();
          coins -= rod.price;
          ownedRods.add(rod.id);
          equippedRodId = rod.id;
          sfx.buy();
          updateHUD();
          renderShop();
        });
      }
      card.appendChild(btn);
      rodShopGrid.appendChild(card);
    }

    fishShopGrid.innerHTML = '';
    for (const f of FISH_TYPES) {
      const owned = unlockedFish.has(f.id);
      const card = document.createElement('div');
      card.className = `shop-item${owned ? ' owned' : ''}`;
      card.innerHTML = `
        <div class="shop-item-top"><span>${f.emoji}</span><span>${f.name}</span></div>
        <div class="shop-item-desc">${f.desc}</div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      if (owned) {
        btn.className = 'buy-btn';
        btn.textContent = '已放入河中 ✓';
        btn.disabled = true;
      } else {
        btn.className = 'buy-btn';
        btn.textContent = `🪙 ${f.price} 解锁`;
        btn.disabled = coins < f.price;
        btn.addEventListener('click', () => {
          if (coins < f.price) return;
          sfx.unlock();
          coins -= f.price;
          unlockedFish.add(f.id);
          const waterH = Math.max(120, height - waterY - 34);
          const depthRatio = (f.depthMin + f.depthMax) / 2;
          fishes.push({
            type: f,
            x: width + 40,
            y: waterY + 26 + depthRatio * (waterH - 26),
            baseY: waterY + 26 + depthRatio * (waterH - 26),
            speed: ((f.speedMin + f.speedMax) / 2) * stage.speedMult,
            phase: 0,
            biting: false,
            caught: false,
          });
          sfx.buy();
          updateHUD();
          renderShop();
        });
      }
      card.appendChild(btn);
      fishShopGrid.appendChild(card);
    }
  }

  function openShop() {
    sfx.unlock();
    shopOpen = true;
    renderShop();
    shopOverlay.classList.remove('hidden');
  }

  function closeShop() {
    shopOpen = false;
    shopOverlay.classList.add('hidden');
  }

  // === 主更新循环 ===
  function update(dt) {
    worldTime += dt;
    if (farmerCheerTimer > 0) farmerCheerTimer = Math.max(0, farmerCheerTimer - dt);
    if (farmerZapTimer > 0) farmerZapTimer = Math.max(0, farmerZapTimer - dt);
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 26);

    for (const c of clouds) {
      c.x -= c.speed * stage.speedMult * dt;
      if (c.x < -140) c.x = width + 140;
    }
    for (const b of bubbles) {
      b.y -= b.speed * dt;
      if (b.y < waterY + 8) {
        b.y = height - 10;
        b.x = Math.random() * width;
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      ft.y -= 36 * dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    if (shopOpen || stageEnded) return;

    // 倒计时推进
    if (started) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        updateHUD();
        finishStage(stageEarned >= stage.goalCoins);
        return;
      }
      updateHUD();
    }

    const rod = getRod();

    // 更新鱼钩状态
    if (hook.state === 'dropping') {
      const prevY = hook.y;
      hook.y += rod.dropSpeed * dt;
      if (prevY < waterY && hook.y >= waterY) {
        spawnSplash(hook.x, waterY, '#e0f2fe', 10);
      }
      if (hook.y >= hook.targetY) {
        hook.y = hook.targetY;
        hook.state = 'waiting';
        hook.waitTimer = AUTO_REEL_TIME;
        updateControlsUI();
      }
    } else if (hook.state === 'raising') {
      hook.y -= rod.dropSpeed * 1.15 * dt;
      if (hook.y <= hook.targetY) {
        hook.y = hook.targetY;
        hook.state = 'waiting';
        updateControlsUI();
      }
    } else if (hook.state === 'waiting') {
      hook.y = hook.targetY + Math.sin(worldTime * 3.4) * 4;
      hook.waitTimer -= dt;
      if (hook.waitTimer <= 0) {
        hook.state = 'reeling';
        hook.caughtFish = null;
        sfx.cast();
        addFloatingText(hook.x, waterY - 26, '⏳ 没钓到鱼，自动收回啦！', '#0369a1');
        updateControlsUI();
      }
    } else if (hook.state === 'biting') {
      hook.biteTimer -= dt;
      hook.y = hook.targetY + Math.sin(worldTime * 28) * 6;
      if (hook.biteTimer <= 0) {
        if (hook.bitingFish) {
          hook.bitingFish.biting = false;
          hook.bitingFish.x -= 36;
        }
        hook.bitingFish = null;
        hook.state = 'waiting';
        hook.waitTimer = AUTO_REEL_TIME;
        combo = 0;
        addFloatingText(hook.x, hook.y - 22, '太慢啦，小鱼挣脱游走了！', '#dc2626');
        updateControlsUI();
      }
    } else if (hook.state === 'struggling') {
      hook.y = hook.targetY + Math.sin(worldTime * 34) * 7;
      // 大鱼会往回挣扎！越难的水域挣扎越猛
      const decay = (18 + stageIdx * 7) * dt;
      hook.struggleProgress -= decay;
      if (hook.struggleProgress <= 0) {
        if (hook.bitingFish) {
          hook.bitingFish.biting = false;
          hook.bitingFish.x -= 45;
        }
        hook.bitingFish = null;
        hook.state = 'waiting';
        hook.waitTimer = AUTO_REEL_TIME;
        combo = 0;
        sfx.miss();
        addFloatingText(hook.x, hook.y - 26, '大鱼挣脱逃跑啦！', '#dc2626');
        updateControlsUI();
      }
    } else if (hook.state === 'reeling') {
      const dx = rodTipX - hook.x;
      const dy = rodTipY + 18 - hook.y;
      const dist = Math.hypot(dx, dy);
      const reelSpd = 660;
      if (dist <= reelSpd * dt + 8) {
        if (hook.caughtFish) completeCatch(hook.caughtFish);
        hook.caughtFish = null;
        hook.state = 'idle';
        hook.x = rodTipX;
        hook.y = rodTipY + 18;
        updateControlsUI();
      } else {
        hook.x += (dx / dist) * reelSpd * dt;
        hook.y += (dy / dist) * reelSpd * dt;
        if (hook.caughtFish) {
          hook.caughtFish.x = hook.x;
          hook.caughtFish.y = hook.y + 12;
        }
      }
    }

    // 更新捣蛋障碍物（放电水母 & 旧靴子，从右往左漂/游！）
    for (let i = hazards.length - 1; i >= 0; i--) {
      const hz = hazards[i];
      hz.x -= hz.speed * dt;
      hz.y = hz.baseY + Math.sin(worldTime * (hz.kind === 'jellyfish' ? 4.2 : 2.2) + hz.phase) * 10;
      if (hz.cooldown > 0) hz.cooldown -= dt;

      // 放电水母直接碰鱼钩会电击！
      if (
        started &&
        hz.kind === 'jellyfish' &&
        hz.cooldown <= 0 &&
        (hook.state === 'waiting' || hook.state === 'dropping' || hook.state === 'biting')
      ) {
        if (Math.hypot(hz.x - hook.x, hz.y - hook.y) <= hz.radius + 14) {
          hz.cooldown = 2.0;
          triggerHazardPenalty('⚡ 被放电水母电到啦！-5 金币');
        }
      }

      if (hz.x < -80) hazards.splice(i, 1);
    }

    // 更新鱼儿（严格从右往左游！）
    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      if (f.caught) continue;

      if (f.biting) {
        f.x = hook.x + f.type.size * 0.65;
        f.y = hook.y + 4;
        continue;
      }

      f.x -= f.speed * dt;
      f.y = f.baseY + Math.sin(worldTime * 3.8 + f.phase) * 8;

      if ((hook.state === 'waiting' || hook.state === 'raising') && started) {
        const dx = f.x - f.type.size * 0.45 - hook.x;
        const dy = f.y - hook.y;
        if (Math.hypot(dx, dy) <= rod.catchRadius * 0.72) {
          f.biting = true;
          hook.bitingFish = f;
          hook.state = 'biting';
          hook.biteTimer = stage.biteWindow;
          sfx.bite();
          spawnSplash(hook.x, waterY, '#fef08a', 8);
          updateControlsUI();
        }
      }

      if (f.x < -90) fishes.splice(i, 1);
    }

    ensureEntities();
  }

  // === 绘制场景 ===
  function drawScene() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0, stage.skyTop);
    skyGrad.addColorStop(0.65, stage.skyMid);
    skyGrad.addColorStop(1, stage.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, waterY);

    // 太阳 / 月亮
    const sunX = width - 86;
    const sunY = 64;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 85);
    glow.addColorStop(0, 'rgba(255, 245, 160, 0.95)');
    glow.addColorStop(1, 'rgba(255, 245, 160, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
    ctx.fill();

    // 白云
    ctx.fillStyle = stageIdx === 2 ? 'rgba(226, 232, 240, 0.42)' : 'rgba(255, 255, 255, 0.88)';
    for (const c of clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(22, -8, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(46, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 远山
    ctx.fillStyle = stageIdx === 2 ? '#312e81' : '#86efac';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.quadraticCurveTo(width * 0.25, waterY - 90, width * 0.55, waterY - 26);
    ctx.quadraticCurveTo(width * 0.82, waterY - 78, width, waterY - 18);
    ctx.lineTo(width, waterY);
    ctx.closePath();
    ctx.fill();

    // 农场小红谷仓
    const barnX = Math.min(width - 130, Math.max(width * 0.68, 460));
    const barnY = waterY - 28;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(barnX, barnY - 36, 54, 36);
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(barnX - 6, barnY - 36);
    ctx.lineTo(barnX + 27, barnY - 60);
    ctx.lineTo(barnX + 60, barnY - 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(barnX + 20, barnY - 20, 14, 20);

    // 左侧绿草河岸与木栈桥
    ctx.fillStyle = stageIdx === 2 ? '#15803d' : '#4ade80';
    ctx.beginPath();
    ctx.moveTo(0, waterY + 6);
    ctx.lineTo(0, waterY - 58);
    ctx.quadraticCurveTo(130, waterY - 66, 225, waterY + 6);
    ctx.closePath();
    ctx.fill();

    const pierW = Math.min(260, Math.round(width * 0.29));
    ctx.fillStyle = '#92400e';
    ctx.fillRect(46, waterY - 24, 14, 48);
    ctx.fillRect(pierW - 36, waterY - 24, 14, 48);
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    roundRect(0, waterY - 30, pierW, 18, 6, true, true);

    // 河水渐变
    const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
    waterGrad.addColorStop(0, stage.waterTop);
    waterGrad.addColorStop(0.45, stage.waterMid);
    waterGrad.addColorStop(1, stage.waterBot);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterY, width, height - waterY);

    // 水面波浪
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const wy = waterY + Math.sin(x * 0.04 + worldTime * (3.2 * stage.speedMult)) * (2.5 + stageIdx * 1.2);
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // 水底沙地与水草
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, height - 18, width, 18);
    for (let sx = 40; sx < width; sx += 95) {
      const sway = Math.sin(worldTime * (2.2 * stage.speedMult) + sx * 0.03) * 12;
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, height - 10);
      ctx.quadraticCurveTo(sx + sway, height - 48, sx - sway * 0.5, height - 76);
      ctx.stroke();
    }

    // 上升水泡
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = 1.6;
    for (const b of bubbles) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // === 绘制捣蛋障碍物（放电水母 & 旧靴子） ===
  function drawHazards() {
    for (const hz of hazards) {
      ctx.save();
      ctx.translate(hz.x, hz.y);
      if (hz.kind === 'jellyfish') {
        // 紫色发光放电水母
        const pulse = 1 + Math.sin(worldTime * 8 + hz.phase) * 0.08;
        ctx.scale(pulse, pulse);
        // 触手
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.5;
        for (let t = -10; t <= 10; t += 10) {
          ctx.beginPath();
          ctx.moveTo(t, 4);
          ctx.quadraticCurveTo(t + Math.sin(worldTime * 10 + t) * 5, 16, t, 26);
          ctx.stroke();
        }
        // 伞盖
        ctx.fillStyle = '#a855f7';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 4, 18, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 闪电标
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡', 0, -18);
      } else {
        // 漂浮破旧水靴
        ctx.rotate(Math.sin(worldTime * 3 + hz.phase) * 0.16);
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        roundRect(-6, -16, 16, 22, 4, true, true);
        roundRect(-16, 0, 26, 12, 5, true, true);
        ctx.fillStyle = '#fed7aa';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('别钩', 0, -21);
      }
      ctx.restore();
    }
  }

  // === 绘制主角：农夫 + 钓鱼竿 + 拔河进度条 ===
  function drawFarmer() {
    const rod = getRod();
    const fx = Math.min(185, Math.round(width * 0.2));
    const fy = waterY - 30;
    const cheer = farmerCheerTimer > 0 ? Math.sin(worldTime * 18) * 4 : 0;

    ctx.save();
    ctx.translate(fx, fy - cheer);

    // 竹鱼篓
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    roundRect(-62, -28, 34, 28, 8, true, true);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-60, -18, 30, 4);
    ctx.fillRect(-60, -10, 30, 4);

    // 腿和靴子
    ctx.fillStyle = '#1d4ed8';
    roundRect(-14, -22, 12, 18, 4, true, false);
    roundRect(4, -22, 12, 18, 4, true, false);
    ctx.fillStyle = '#78350f';
    roundRect(-16, -8, 16, 8, 4, true, false);
    roundRect(3, -8, 16, 8, 4, true, false);

    // 红衬衫 + 蓝背带裤
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    roundRect(-18, -58, 36, 38, 10, true, true);
    ctx.fillStyle = '#2563eb';
    roundRect(-15, -42, 30, 24, 6, true, false);
    ctx.fillRect(-12, -56, 7, 18);
    ctx.fillRect(5, -56, 7, 18);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-8.5, -42, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8.5, -42, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 头部
    ctx.fillStyle = farmerZapTimer > 0 && Math.floor(worldTime * 20) % 2 === 0 ? '#fef08a' : '#fed7aa';
    ctx.strokeStyle = '#c28d6b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -72, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 表情
    if (farmerZapTimer > 0) {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -75);
      ctx.lineTo(-2, -71);
      ctx.moveTo(-2, -75);
      ctx.lineTo(-7, -71);
      ctx.moveTo(4, -75);
      ctx.lineTo(9, -71);
      ctx.moveTo(9, -75);
      ctx.lineTo(4, -71);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(2, -64, 3.5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-4, -73, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(7, -73, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(2, -66, 5, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    // 草帽
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -84, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -85, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-15, -90, 30, 5);

    // 手臂
    const handX = 20;
    const handY = -44;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, -50);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(handX, handY, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // 鱼竿与鱼线
    const handWorldX = fx + 20;
    const handWorldY = fy - cheer - 44;
    const bend =
      hook.state === 'struggling'
        ? 16 + Math.sin(worldTime * 36) * 8
        : hook.state === 'biting'
        ? Math.sin(worldTime * 30) * 8
        : hook.state === 'reeling'
        ? 10
        : 0;
    const tipX = rodTipX;
    const tipY = rodTipY + bend;

    ctx.save();
    ctx.strokeStyle = rod.color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(handWorldX, handWorldY);
    ctx.quadraticCurveTo((handWorldX + tipX) / 2, tipY - 22, tipX, tipY);
    ctx.stroke();

    ctx.fillStyle = rod.tipColor;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();

    if (hook.y > waterY) {
      const bobY =
        waterY +
        (hook.state === 'biting' || hook.state === 'struggling'
          ? Math.sin(worldTime * 32) * 5 + 4
          : Math.sin(worldTime * 3.5) * 2);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(hook.x, bobY - 4, 7, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(hook.x, bobY - 4, 7, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hook.x, bobY - 4, 7, 0, Math.PI * 2);
      ctx.stroke();

      // 等待中显示自动收回倒计时小进度条
      if (hook.state === 'waiting') {
        const pct = Math.max(0, Math.min(1, hook.waitTimer / AUTO_REEL_TIME));
        const tw = 46;
        const tx = hook.x - tw / 2;
        const ty = bobY - 22;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        roundRect(tx, ty, tw, 6, 3, true, false);
        ctx.fillStyle = pct < 0.35 ? '#fb7185' : '#fde047';
        roundRect(tx, ty, Math.max(3, tw * pct), 6, 3, true, false);
      }
    }

    if (hook.state === 'waiting' || hook.state === 'biting') {
      ctx.strokeStyle =
        hook.state === 'biting' ? 'rgba(253, 224, 71, 0.85)' : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = hook.state === 'biting' ? 3 : 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(hook.x, hook.y, rod.catchRadius * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 拔河能量条（大鱼挣扎时显示在鱼钩上方）
    if (hook.state === 'struggling') {
      const barW = 104;
      const barH = 14;
      const bx = hook.x - barW / 2;
      const by = hook.y - 44;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      roundRect(bx - 2, by - 2, barW + 4, barH + 4, 9, true, false);
      const fillW = Math.max(4, (barW * hook.struggleProgress) / 100);
      ctx.fillStyle = hook.struggleProgress > 65 ? '#4ade80' : '#facc15';
      roundRect(bx, by, fillW, barH, 7, true, false);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('连点上钩！', hook.x, by - 6);
    }

    ctx.strokeStyle = hook.state === 'biting' || hook.state === 'struggling' ? '#fde047' : '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hook.x, hook.y - 8);
    ctx.lineTo(hook.x, hook.y + 4);
    ctx.arc(hook.x - 6, hook.y + 4, 6, 0, Math.PI, false);
    ctx.stroke();

    ctx.restore();
  }

  // === 绘制小鱼（全部从右往左游） ===
  function drawFishes() {
    for (const f of fishes) {
      const s = f.type.size;
      const wag = Math.sin(worldTime * (f.biting ? 26 : 10) + f.phase) * 5;

      ctx.save();
      ctx.translate(f.x, f.y);

      ctx.fillStyle = f.type.accentColor;
      ctx.beginPath();
      ctx.moveTo(s * 0.75, 0);
      ctx.lineTo(s * 1.35, -s * 0.55 + wag);
      ctx.lineTo(s * 1.35, s * 0.55 + wag);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = f.type.bodyColor;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (f.type.id === 'clownfish') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-5, -s * 0.52, 5, s * 1.04);
        ctx.fillRect(6, -s * 0.44, 4.5, s * 0.88);
      } else if (f.type.id === 'carp') {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-4, -s * 0.56);
        ctx.quadraticCurveTo(6, -s * 0.92, 14, -s * 0.44);
        ctx.closePath();
        ctx.fill();
      } else if (f.type.id === 'flyingfish') {
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(-2, -2);
        ctx.lineTo(14, -s * 1.05);
        ctx.lineTo(18, -2);
        ctx.closePath();
        ctx.fill();
      } else if (f.type.id === 'octopus') {
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        for (let t = -2; t <= 2; t++) {
          ctx.beginPath();
          ctx.moveTo(s * 0.45, t * 5);
          ctx.quadraticCurveTo(s * 0.95, t * 8 + wag * 0.6, s * 1.35, t * 6 - wag * 0.4);
          ctx.stroke();
        }
      } else if (f.type.id === 'turtle') {
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.ellipse(2, -3, s * 0.72, s * 0.5, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.ellipse(-6, s * 0.48, 8, 4, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(10, s * 0.46, 7, 3.8, -0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.type.id === 'dolphin') {
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(-2, -s * 0.52);
        ctx.quadraticCurveTo(8, -s * 1.02, 16, -s * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.ellipse(-4, s * 0.22, s * 0.65, s * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.type.id === 'squid') {
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.moveTo(-s * 0.75, 0);
        ctx.lineTo(-s * 1.15, -s * 0.35);
        ctx.lineTo(-s * 1.15, s * 0.35);
        ctx.closePath();
        ctx.fill();
      } else if (f.type.id === 'rainbow') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-6, -s * 0.45, 7, s * 0.9);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(6, -s * 0.4, 7, s * 0.8);
      } else if (f.type.id === 'shark') {
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.moveTo(-4, -s * 0.55);
        ctx.lineTo(10, -s * 1.05);
        ctx.lineTo(14, -s * 0.5);
        ctx.closePath();
        ctx.fill();
      } else if (f.type.id === 'whale') {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-12, -s * 0.58);
        ctx.lineTo(-8, -s * 0.88);
        ctx.lineTo(-2, -s * 0.66);
        ctx.lineTo(4, -s * 0.9);
        ctx.lineTo(10, -s * 0.58);
        ctx.closePath();
        ctx.fill();
      } else if (f.type.id === 'puffer') {
        ctx.fillStyle = '#eab308';
        for (let a = 0; a < 6; a++) {
          const ang = (Math.PI * 2 * a) / 6;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * s * 0.95, Math.sin(ang) * s * 0.65, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-s * 0.46, -s * 0.14, Math.max(4.5, s * 0.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-s * 0.52, -s * 0.14, Math.max(2.3, s * 0.1), 0, Math.PI * 2);
      ctx.fill();

      if (f.biting) {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        roundRect(-14, -s - 28, 28, 22, 8, true, true);
        ctx.fillStyle = '#b45309';
        ctx.font = '900 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', 0, -s - 12);
      }

      ctx.restore();
    }
  }

  function drawEffects() {
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      if (p.shape === 'star') {
        drawStar(0, 0, 5, p.size, p.size * 0.45);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const ft of floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawStar(cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
  }

  function roundRect(x, y, w, h, r, fill, stroke) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  // === 主循环 ===
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);

    ctx.save();
    if (screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
    }
    drawScene();
    drawHazards();
    drawFishes();
    drawFarmer();
    drawEffects();
    ctx.restore();

    requestAnimationFrame(frame);
  }

  // === 事件绑定 ===
  startBtn.addEventListener('click', () => {
    sfx.unlock();
    started = true;
    startOverlay.classList.add('hidden');
    loadStage(0);
  });

  nextStageBtn.addEventListener('click', () => {
    sfx.unlock();
    if (stageIdx < STAGES.length - 1) loadStage(stageIdx + 1);
  });

  retryStageBtn.addEventListener('click', () => {
    sfx.unlock();
    loadStage(stageIdx);
  });

  shopBtn.addEventListener('click', openShop);
  closeShopBtn.addEventListener('click', closeShop);
  shopOverlay.addEventListener('click', (e) => {
    if (e.target === shopOverlay) closeShop();
  });

  soundBtn.addEventListener('click', () => {
    sfx.unlock();
    sfx.toggleMute();
  });

  btnCast.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onCastAction();
    btnCast.classList.add('active');
  });
  btnCast.addEventListener('pointerup', () => btnCast.classList.remove('active'));
  btnCast.addEventListener('pointercancel', () => btnCast.classList.remove('active'));
  btnCast.addEventListener('pointerleave', () => btnCast.classList.remove('active'));

  btnRaise.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onRaiseAction();
    btnRaise.classList.add('active');
  });
  btnRaise.addEventListener('pointerup', () => btnRaise.classList.remove('active'));
  btnRaise.addEventListener('pointercancel', () => btnRaise.classList.remove('active'));
  btnRaise.addEventListener('pointerleave', () => btnRaise.classList.remove('active'));

  btnHook.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onHookAction();
    btnHook.classList.add('active');
  });
  btnHook.addEventListener('pointerup', () => btnHook.classList.remove('active'));
  btnHook.addEventListener('pointercancel', () => btnHook.classList.remove('active'));
  btnHook.addEventListener('pointerleave', () => btnHook.classList.remove('active'));

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Escape' && shopOpen) {
      closeShop();
      return;
    }
    if (!started && (e.code === 'Space' || e.code === 'Enter')) {
      sfx.unlock();
      started = true;
      startOverlay.classList.add('hidden');
      loadStage(0);
      e.preventDefault();
      return;
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      onCastAction();
      btnCast.classList.add('active');
      e.preventDefault();
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      onRaiseAction();
      btnRaise.classList.add('active');
      e.preventDefault();
    } else if (e.code === 'Space' || e.code === 'Enter') {
      onHookAction();
      btnHook.classList.add('active');
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      btnCast.classList.remove('active');
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      btnRaise.classList.remove('active');
    } else if (e.code === 'Space' || e.code === 'Enter') {
      btnHook.classList.remove('active');
    }
  });

  // === 初始化 ===
  initAmbient();
  resize();
  loadStage(0);
  requestAnimationFrame(frame);
})();
