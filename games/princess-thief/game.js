(() => {
  'use strict';

  // === DOM 元素 ===
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const levelLabel = document.getElementById('levelLabel');
  const hpPill = document.getElementById('hpPill');
  const hpFill = document.getElementById('hpFill');
  const hpText = document.getElementById('hpText');
  const gemCountEl = document.getElementById('gemCount');
  const progressFill = document.getElementById('progressFill');
  const thiefMarker = document.getElementById('thiefMarker');
  const princessMarker = document.getElementById('princessMarker');
  const thiefStatus = document.getElementById('thiefStatus');
  const menuBtn = document.getElementById('menuBtn');
  const soundBtn = document.getElementById('soundBtn');
  const restartBtn = document.getElementById('restartBtn');
  const startOverlay = document.getElementById('startOverlay');
  const levelSelect = document.getElementById('levelSelect');
  const startBtn = document.getElementById('startBtn');
  const endOverlay = document.getElementById('endOverlay');
  const endEmoji = document.getElementById('endEmoji');
  const endTitle = document.getElementById('endTitle');
  const endDesc = document.getElementById('endDesc');
  const endGems = document.getElementById('endGems');
  const endTime = document.getElementById('endTime');
  const endDist = document.getElementById('endDist');
  const nextBtn = document.getElementById('nextBtn');
  const retryBtn = document.getElementById('retryBtn');
  const btnDuck = document.getElementById('btnDuck');
  const btnJump = document.getElementById('btnJump');
  const btnMagic = document.getElementById('btnMagic');
  const magicText = document.getElementById('magicText');
  const magicSub = document.getElementById('magicSub');
  const btnBackward = document.getElementById('btnBackward');
  const btnForward = document.getElementById('btnForward');
  const autoRunCheck = document.getElementById('autoRunCheck');

  // === 物理与核心设定（严格按小朋友要求）===
  const PRINCESS_SPEED = 320; // 公主全速奔跑速度 (px/s)
  const THIEF_SPEED = PRINCESS_SPEED * 0.5; // 小偷速度严格为公主的一半 (160 px/s)
  const THIEF_WAIT_TIME = 3.0; // 公主先出发，小偷等待 3 秒后再追
  const WAND_COOLDOWN = 5.5; // 魔法棒冷却时间 (s)
  const WAND_KNOCKBACK = 260; // 击中小偷后退两步的距离 (px)
  const THIEF_TELEPORT_CHARGE = 1.1; // 小偷传送前摇提示 (s)
  const MAX_HP = 100; // 公主最大血量
  const GRAVITY = 2100;
  const JUMP_VELOCITY = -790;
  const COYOTE_TIME = 0.12;
  const JUMP_BUFFER_TIME = 0.14;
  const PX_PER_METER = 48;

  // === 音效合成 (Web Audio API) ===
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.stepTimer = 0;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      soundBtn.textContent = this.muted ? '🔇' : '🔊';
    }

    tone(freq, endFreq, duration, type = 'sine', volume = 0.12, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    jump() {
      this.tone(360, 760, 0.16, 'triangle', 0.14);
      this.tone(540, 960, 0.12, 'sine', 0.08, 0.02);
    }

    duck() {
      this.tone(320, 170, 0.1, 'sine', 0.09);
    }

    gem() {
      this.tone(880, 1320, 0.11, 'sine', 0.11);
      this.tone(1320, 1760, 0.16, 'triangle', 0.09, 0.06);
    }

    heelStep() {
      this.tone(680, 220, 0.035, 'triangle', 0.04);
    }

    hit() {
      this.tone(240, 90, 0.18, 'sawtooth', 0.11);
      this.tone(160, 70, 0.2, 'square', 0.06, 0.03);
    }

    countdownTick(finalGo = false) {
      if (finalGo) {
        this.tone(523, 784, 0.18, 'triangle', 0.14);
        this.tone(784, 1046, 0.26, 'sine', 0.14, 0.09);
      } else {
        this.tone(440, 440, 0.09, 'sine', 0.09);
      }
    }

    win() {
      const notes = [523, 659, 784, 1046, 988, 1046];
      notes.forEach((n, i) => {
        this.tone(n, n, i === notes.length - 1 ? 0.55 : 0.16, 'triangle', 0.14, i * 0.1);
      });
    }

    lose() {
      const notes = [440, 392, 349, 261];
      notes.forEach((n, i) => {
        this.tone(n, n * 0.94, 0.22, 'sawtooth', 0.08, i * 0.12);
      });
    }

    wand() {
      const notes = [784, 988, 1175, 1397, 1568];
      notes.forEach((n, i) => {
        this.tone(n, n * 1.06, 0.18, 'triangle', 0.11, i * 0.045);
      });
    }

    knockback() {
      this.tone(520, 150, 0.2, 'triangle', 0.14);
      this.tone(300, 110, 0.22, 'sine', 0.1, 0.04);
    }

    teleportCharge() {
      this.tone(240, 620, 0.55, 'sine', 0.08);
    }

    teleport() {
      this.tone(680, 180, 0.16, 'sawtooth', 0.09);
      this.tone(260, 920, 0.18, 'triangle', 0.1, 0.08);
    }
  }

  const sfx = new SoundFX();

  // === 6 个难度递进的童话关卡 ===
  const LEVELS = [
    {
      name: '第 1 关 · 花园小径',
      shortName: '花园小径',
      stars: 1,
      length: 5000,
      stunDuration: 0.54,
      skyTop: '#8fd9ff',
      skyMid: '#d8f3ff',
      skyBottom: '#ffe6f2',
      hillFar: '#b6e2c6',
      hillNear: '#85cc9b',
      grassTop: '#76c97a',
      grassDeep: '#56ab5d',
      roadTop: '#f8e6d0',
      roadBottom: '#e5caa9',
      palaceTint: '#ff96c5',
      obstacles: [
        { type: 'fence', x: 640, w: 46, h: 60 },
        { type: 'branch', x: 1080, w: 124, bottomY: 62 },
        { type: 'puddle', x: 1500, w: 96, h: 20 },
        { type: 'fence', x: 1900, w: 48, h: 64 },
        { type: 'banner', x: 2320, w: 132, bottomY: 61 },
        { type: 'fence', x: 2740, w: 48, h: 66 },
        { type: 'fence', x: 3060, w: 48, h: 62 },
        { type: 'branch', x: 3480, w: 132, bottomY: 60 },
        { type: 'puddle', x: 3920, w: 106, h: 20 },
        { type: 'fence', x: 4320, w: 50, h: 68 },
      ],
    },
    {
      name: '第 2 关 · 魔法森林',
      shortName: '魔法森林',
      stars: 2,
      length: 6000,
      stunDuration: 0.6,
      skyTop: '#b7a9ff',
      skyMid: '#e8d7ff',
      skyBottom: '#ffe1ec',
      hillFar: '#a8a2d6',
      hillNear: '#7989bf',
      grassTop: '#5fb48f',
      grassDeep: '#428e6d',
      roadTop: '#f0dfec',
      roadBottom: '#d9c0d3',
      palaceTint: '#c084fc',
      obstacles: [
        { type: 'fence', x: 560, w: 48, h: 64 },
        { type: 'branch', x: 940, w: 134, bottomY: 60 },
        { type: 'tallFence', x: 1340, w: 50, h: 82 },
        { type: 'bird', x: 1740, w: 94, bottomY: 62 },
        { type: 'puddle', x: 2120, w: 112, h: 20 },
        { type: 'banner', x: 2520, w: 142, bottomY: 60 },
        { type: 'fence', x: 2900, w: 48, h: 68 },
        { type: 'fence', x: 3200, w: 50, h: 66 },
        { type: 'branch', x: 3600, w: 140, bottomY: 59 },
        { type: 'tallFence', x: 4000, w: 50, h: 84 },
        { type: 'bird', x: 4400, w: 96, bottomY: 61 },
        { type: 'puddle', x: 4790, w: 116, h: 20 },
        { type: 'fence', x: 5180, w: 50, h: 70 },
        { type: 'banner', x: 5520, w: 136, bottomY: 60 },
      ],
    },
    {
      name: '第 3 关 · 皇家大道',
      shortName: '皇家大道',
      stars: 3,
      length: 7000,
      stunDuration: 0.65,
      skyTop: '#ff9ec4',
      skyMid: '#ffcfdf',
      skyBottom: '#fff0c2',
      hillFar: '#e8a8c9',
      hillNear: '#c988b8',
      grassTop: '#6ec09a',
      grassDeep: '#499875',
      roadTop: '#ffe7ec',
      roadBottom: '#f2cad3',
      palaceTint: '#ff70ad',
      obstacles: [
        { type: 'fence', x: 520, w: 50, h: 66 },
        { type: 'banner', x: 860, w: 142, bottomY: 60 },
        { type: 'tallFence', x: 1220, w: 52, h: 86 },
        { type: 'fence', x: 1520, w: 48, h: 64 },
        { type: 'bird', x: 1880, w: 98, bottomY: 60 },
        { type: 'puddle', x: 2240, w: 122, h: 20 },
        { type: 'branch', x: 2620, w: 146, bottomY: 59 },
        { type: 'tallFence', x: 3000, w: 52, h: 88 },
        { type: 'bird', x: 3370, w: 100, bottomY: 60 },
        { type: 'fence', x: 3720, w: 48, h: 66 },
        { type: 'fence', x: 4000, w: 50, h: 72 },
        { type: 'banner', x: 4360, w: 148, bottomY: 59 },
        { type: 'puddle', x: 4760, w: 126, h: 20 },
        { type: 'tallFence', x: 5140, w: 52, h: 88 },
        { type: 'branch', x: 5520, w: 150, bottomY: 59 },
        { type: 'fence', x: 5900, w: 48, h: 68 },
        { type: 'bird', x: 6260, w: 98, bottomY: 60 },
      ],
    },
    {
      name: '第 4 关 · 糖果峡谷',
      shortName: '糖果峡谷',
      stars: 4,
      length: 7800,
      stunDuration: 0.7,
      skyTop: '#ff8bd1',
      skyMid: '#ffd6f0',
      skyBottom: '#fff3c4',
      hillFar: '#ffafd3',
      hillNear: '#f486b5',
      grassTop: '#6cd4b8',
      grassDeep: '#45ab91',
      roadTop: '#fff0e6',
      roadBottom: '#f7d2bf',
      palaceTint: '#ff4fa3',
      obstacles: [
        { type: 'tallFence', x: 520, w: 52, h: 86 },
        { type: 'banner', x: 860, w: 146, bottomY: 58 },
        { type: 'puddle', x: 1220, w: 126, h: 20 },
        { type: 'bird', x: 1700, w: 96, bottomY: 60, speedX: 65 },
        { type: 'fence', x: 1960, w: 48, h: 68 },
        { type: 'fence', x: 2240, w: 50, h: 72 },
        { type: 'branch', x: 2600, w: 150, bottomY: 58 },
        { type: 'tallFence', x: 2960, w: 52, h: 90 },
        { type: 'puddle', x: 3320, w: 130, h: 20 },
        { type: 'bird', x: 3820, w: 98, bottomY: 59, speedX: 72 },
        { type: 'banner', x: 4100, w: 154, bottomY: 58 },
        { type: 'fence', x: 4460, w: 48, h: 68 },
        { type: 'tallFence', x: 4750, w: 52, h: 90 },
        { type: 'puddle', x: 5120, w: 128, h: 20 },
        { type: 'branch', x: 5500, w: 154, bottomY: 58 },
        { type: 'bird', x: 5980, w: 98, bottomY: 59, speedX: 78 },
        { type: 'fence', x: 6260, w: 48, h: 68 },
        { type: 'fence', x: 6540, w: 50, h: 72 },
        { type: 'banner', x: 6900, w: 156, bottomY: 58 },
        { type: 'tallFence', x: 7260, w: 52, h: 90 },
      ],
    },
    {
      name: '第 5 关 · 星空走廊',
      shortName: '星空走廊',
      stars: 5,
      night: true,
      length: 8600,
      stunDuration: 0.74,
      skyTop: '#2e2a6b',
      skyMid: '#5c4d9a',
      skyBottom: '#e59bc6',
      hillFar: '#463f7a',
      hillNear: '#333061',
      grassTop: '#3e8d84',
      grassDeep: '#26615a',
      roadTop: '#e3d8f2',
      roadBottom: '#c0b1d9',
      palaceTint: '#a78bfa',
      obstacles: [
        { type: 'tallFence', x: 500, w: 52, h: 88 },
        { type: 'bird', x: 960, w: 96, bottomY: 58, speedX: 80 },
        { type: 'puddle', x: 1240, w: 132, h: 20 },
        { type: 'banner', x: 1580, w: 156, bottomY: 57 },
        { type: 'tallFence', x: 1940, w: 52, h: 90 },
        { type: 'fence', x: 2220, w: 48, h: 70 },
        { type: 'branch', x: 2560, w: 156, bottomY: 57 },
        { type: 'bird', x: 3060, w: 98, bottomY: 58, speedX: 84 },
        { type: 'puddle', x: 3340, w: 134, h: 20 },
        { type: 'tallFence', x: 3700, w: 52, h: 92 },
        { type: 'banner', x: 4040, w: 156, bottomY: 57 },
        { type: 'fence', x: 4390, w: 48, h: 68 },
        { type: 'puddle', x: 4680, w: 128, h: 20 },
        { type: 'bird', x: 5180, w: 98, bottomY: 58, speedX: 86 },
        { type: 'branch', x: 5480, w: 154, bottomY: 57 },
        { type: 'tallFence', x: 5840, w: 52, h: 92 },
        { type: 'fence', x: 6120, w: 48, h: 72 },
        { type: 'banner', x: 6480, w: 158, bottomY: 57 },
        { type: 'puddle', x: 6860, w: 136, h: 20 },
        { type: 'bird', x: 7360, w: 98, bottomY: 58, speedX: 88 },
        { type: 'tallFence', x: 7660, w: 52, h: 92 },
        { type: 'banner', x: 8000, w: 152, bottomY: 57 },
      ],
    },
    {
      name: '第 6 关 · 终极王宫',
      shortName: '终极王宫',
      stars: 6,
      night: true,
      length: 9600,
      stunDuration: 0.78,
      skyTop: '#231942',
      skyMid: '#703d85',
      skyBottom: '#ff9ebb',
      hillFar: '#4c2c69',
      hillNear: '#34204f',
      grassTop: '#3e9278',
      grassDeep: '#266150',
      roadTop: '#ffe3ef',
      roadBottom: '#e6b8cf',
      palaceTint: '#ff4fa3',
      obstacles: [
        { type: 'tallFence', x: 490, w: 52, h: 90 },
        { type: 'banner', x: 810, w: 156, bottomY: 57 },
        { type: 'puddle', x: 1160, w: 136, h: 20 },
        { type: 'bird', x: 1660, w: 98, bottomY: 57, speedX: 90 },
        { type: 'fence', x: 1920, w: 48, h: 72 },
        { type: 'tallFence', x: 2200, w: 52, h: 92 },
        { type: 'branch', x: 2540, w: 160, bottomY: 57 },
        { type: 'puddle', x: 2900, w: 134, h: 20 },
        { type: 'bird', x: 3400, w: 98, bottomY: 57, speedX: 92 },
        { type: 'tallFence', x: 3680, w: 52, h: 92 },
        { type: 'fence', x: 3960, w: 48, h: 72 },
        { type: 'banner', x: 4300, w: 160, bottomY: 57 },
        { type: 'puddle', x: 4680, w: 136, h: 20 },
        { type: 'bird', x: 5180, w: 98, bottomY: 57, speedX: 95 },
        { type: 'branch', x: 5460, w: 160, bottomY: 57 },
        { type: 'tallFence', x: 5820, w: 52, h: 94 },
        { type: 'puddle', x: 6160, w: 134, h: 20 },
        { type: 'banner', x: 6520, w: 162, bottomY: 56 },
        { type: 'fence', x: 6880, w: 48, h: 72 },
        { type: 'tallFence', x: 7160, w: 52, h: 94 },
        { type: 'bird', x: 7660, w: 100, bottomY: 57, speedX: 96 },
        { type: 'branch', x: 7940, w: 160, bottomY: 57 },
        { type: 'puddle', x: 8300, w: 134, h: 20 },
        { type: 'tallFence', x: 8640, w: 52, h: 94 },
        { type: 'banner', x: 8960, w: 152, bottomY: 57 },
      ],
    },
  ];

  // === 输入状态 ===
  const input = {
    forward: false,
    backward: false,
    duck: false,
    joyX: 0,
    joyDuck: false,
    jumpHeld: false,
    jumpBuffer: 0,
    autoRun: false,
  };

  // === 游戏状态 ===
  let width = 960;
  let height = 540;
  let dpr = 1;
  let groundY = 430;

  let mode = 'title'; // title | playing | won | lost
  let currentLevelIdx = 0;
  let level = LEVELS[0];
  let elapsed = 0;
  let worldTime = 0;
  let cameraX = 0;
  let screenShake = 0;
  let lastThiefWholeSec = THIEF_WAIT_TIME;

  let princess = null;
  let thief = null;
  let obstacles = [];
  let gems = [];
  let hearts = [];
  let particles = [];
  let floatingTexts = [];
  let magicBeams = [];
  let teleportFx = [];
  let clouds = [];
  let flowers = [];
  let skyStars = [];

  function initAmbient() {
    clouds = [];
    for (let i = 0; i < 10; i++) {
      clouds.push({
        x: i * 260 + Math.random() * 120,
        y: 44 + Math.random() * 120,
        scale: 0.65 + Math.random() * 0.75,
        speed: 8 + Math.random() * 12,
      });
    }
    flowers = [];
    for (let i = 0; i < 140; i++) {
      flowers.push({
        x: i * 85 + Math.random() * 55,
        color: ['#ff8ec4', '#ffd147', '#ffffff', '#a78bfa', '#7dd3fc'][i % 5],
        size: 3 + Math.random() * 3,
      });
    }
    skyStars = [];
    for (let i = 0; i < 55; i++) {
      skyStars.push({
        x: Math.random(),
        y: Math.random() * 0.65,
        r: 1.2 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function renderLevelSelect() {
    if (!levelSelect) return;
    levelSelect.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-chip${idx === currentLevelIdx ? ' selected' : ''}`;
      const starText = '★'.repeat(Math.min(lvl.stars, 5)) + (lvl.stars > 5 ? '+' : '');
      btn.innerHTML = `<strong>第 ${idx + 1} 关</strong><small>${lvl.shortName}</small><span class="stars" aria-label="难度 ${lvl.stars}">${starText}</span>`;
      btn.addEventListener('click', () => {
        sfx.unlock();
        currentLevelIdx = idx;
        renderLevelSelect();
        loadLevel(idx, false);
      });
      levelSelect.appendChild(btn);
    });
  }

  function buildGems(lvl) {
    const list = [];
    for (const obs of lvl.obstacles) {
      if (obs.type === 'fence' || obs.type === 'tallFence') {
        list.push({ x: obs.x + obs.w / 2, y: obs.h + 74, collected: false });
      } else if (obs.type === 'puddle') {
        list.push({ x: obs.x + obs.w / 2, y: 120, collected: false });
      } else {
        list.push({ x: obs.x + obs.w * 0.3, y: 28, collected: false });
        list.push({ x: obs.x + obs.w * 0.7, y: 28, collected: false });
      }
    }
    // 沿途增加一些闪亮宝石鼓励前进
    for (let x = 320; x < lvl.length - 300; x += 520) {
      const tooClose = lvl.obstacles.some((o) => x > o.x - 95 && x < o.x + o.w + 95);
      if (!tooClose) {
        list.push({ x, y: 42, collected: false });
      }
    }
    return list;
  }

  function buildHearts(lvl) {
    const list = [];
    const count = lvl.length >= 7500 ? 2 : 1;
    for (let i = 1; i <= count; i++) {
      const targetX = Math.round((lvl.length * i) / (count + 1));
      // 避开障碍物上方重叠
      const nearObs = lvl.obstacles.find((o) => Math.abs(o.x - targetX) < 120);
      const x = nearObs ? nearObs.x - 135 : targetX;
      list.push({ x: Math.max(850, x), y: 82, collected: false });
    }
    return list;
  }

  function loadLevel(idx, keepModePlaying = true) {
    currentLevelIdx = idx;
    level = LEVELS[idx];
    elapsed = 0;
    screenShake = 0;
    lastThiefWholeSec = 3;
    particles = [];
    floatingTexts = [];
    magicBeams = [];
    teleportFx = [];

    princess = {
      x: 240,
      y: 0, // 距离地面的高度 (<= 0 向上跳)
      vy: 0,
      onGround: true,
      coyote: 0,
      ducking: false,
      running: false,
      runPhase: 0,
      stunTimer: 0,
      invulnTimer: 0,
      hp: MAX_HP,
      hpBarTimer: 0,
      wandCooldown: 0,
      wandSwing: 0,
      gems: 0,
      expression: 'happy', // happy | ouch | win
      facing: 1,
    };

    const tpBaseInterval = Math.max(7.2, 11.2 - idx * 0.75);
    thief = {
      x: 70, // 在公主身后出发，公主先出发
      y: 0,
      vy: 0,
      waitTimer: THIEF_WAIT_TIME, // 等 3 秒后再追！
      active: false,
      runPhase: 0,
      goFlash: 0,
      knockbackTimer: 0,
      teleportCooldown: tpBaseInterval * 0.75, // 首次传送稍早一点更有趣
      teleportInterval: tpBaseInterval,
      teleportDist: 195 + idx * 14,
      teleportCharge: 0,
      teleportFlash: 0,
    };

    obstacles = level.obstacles.map((o) => ({ ...o, hit: false }));
    gems = buildGems(level);
    hearts = buildHearts(level);

    cameraX = Math.max(0, princess.x - width * 0.32);
    levelLabel.textContent = level.name;
    gemCountEl.textContent = '0';
    updateHpUI(false);
    updateThiefPill();
    updateMagicButton();
    updateProgress();

    if (keepModePlaying) {
      mode = 'playing';
      startOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
    }
  }

  // === 画布自适应（移动端智能缩视野，保证前方障碍看清！） ===
  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(300, rect.width);
    const cssH = Math.max(220, rect.height);
    const viewScale = cssW < 640 ? Math.max(0.66, cssW / 640) : 1;
    width = Math.round(cssW / viewScale);
    height = Math.round(cssH / viewScale);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr * viewScale, 0, 0, dpr * viewScale, 0, 0);
    groundY = Math.round(height * 0.78);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 120));

  // === 粒子与飘字 ===
  function spawnBurst(x, y, color, count = 10, speed = 170, shape = 'circle') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.45 + Math.random() * 0.75);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        life: 0.5 + Math.random() * 0.45,
        maxLife: 0.95,
        size: 3 + Math.random() * 4.5,
        color,
        shape,
        gravity: 380,
      });
    }
  }

  function spawnConfetti() {
    const palette = ['#ff5ca8', '#ffd147', '#60c5ff', '#a78bfa', '#ffffff', '#6ee7b7'];
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: level.length + (Math.random() - 0.5) * 320,
        y: groundY - 220 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 280,
        vy: -140 - Math.random() * 240,
        life: 2.2 + Math.random() * 1.4,
        maxLife: 3.6,
        size: 5 + Math.random() * 5,
        color: palette[i % palette.length],
        shape: i % 2 === 0 ? 'rect' : 'star',
        gravity: 240,
      });
    }
  }

  function addFloatingText(x, y, text, color = '#d93b83') {
    floatingTexts.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
  }

  // === 物理更新 ===
  function triggerJump() {
    sfx.unlock();
    if (mode !== 'playing') return;
    input.jumpBuffer = JUMP_BUFFER_TIME;
  }

  function triggerMagic() {
    sfx.unlock();
    if (mode !== 'playing') return;
    if (princess.wandCooldown > 0) return;

    princess.wandCooldown = WAND_COOLDOWN;
    princess.wandSwing = 0.52;
    sfx.wand();

    // 发射向小偷飞去的粉金星光魔法波
    const startX = princess.x - 10;
    const startY = groundY + princess.y - (princess.ducking ? 42 : 76);
    magicBeams.push({
      x: startX,
      y: startY,
      speed: 780,
      life: 2.2,
    });
    spawnBurst(startX + 16, startY - 8, '#ff74b4', 10, 150, 'star');
    spawnBurst(startX + 16, startY - 8, '#ffd147', 8, 120, 'star');
    addFloatingText(princess.x, startY - 46, '✨ 魔法棒！', '#d93b83');
    updateMagicButton();
  }

  function updateMagicButton() {
    if (!btnMagic || !princess) return;
    if (princess.wandCooldown <= 0) {
      btnMagic.classList.add('ready');
      btnMagic.classList.remove('cooldown');
      magicText.textContent = '魔法';
      magicSub.textContent = 'E / 退两步';
    } else {
      btnMagic.classList.remove('ready');
      btnMagic.classList.add('cooldown');
      magicText.textContent = `${Math.ceil(princess.wandCooldown)}s`;
      magicSub.textContent = '充能中...';
    }
  }

  function getPrincessHitbox() {
    if (princess.ducking) {
      return {
        x: princess.x - 16,
        y: groundY + princess.y - 48,
        w: 32,
        h: 46,
      };
    }
    return {
      x: princess.x - 15,
      y: groundY + princess.y - 98,
      w: 30,
      h: 96,
    };
  }

  function updatePlaying(dt) {
    elapsed += dt;

    // 1. 公主操作与移动（支持键盘按钮 + 移动端虚拟摇杆模拟速度 & 下拉下蹲！）
    const joyAxis = Math.abs(input.joyX) > 0.01 ? input.joyX : 0;
    const wantsBackward = joyAxis < -0.01 || (joyAxis === 0 && input.backward);
    const wantsForward = joyAxis > 0.01 || (joyAxis === 0 && !wantsBackward && (input.forward || input.autoRun));
    const isStunned = princess.stunTimer > 0;
    if (isStunned) {
      princess.stunTimer = Math.max(0, princess.stunTimer - dt);
    }
    if (princess.invulnTimer > 0) {
      princess.invulnTimer = Math.max(0, princess.invulnTimer - dt);
    }
    if (princess.hpBarTimer > 0) {
      princess.hpBarTimer = Math.max(0, princess.hpBarTimer - dt);
    }

    const wasDucking = princess.ducking;
    princess.ducking = (input.duck || input.joyDuck) && princess.onGround && !isStunned;
    if (princess.ducking && !wasDucking) {
      sfx.duck();
    }

    let moveSpeed = 0;
    const speedMag = joyAxis !== 0 ? Math.abs(joyAxis) : 1;
    if (isStunned) {
      moveSpeed = -55 * princess.facing; // 被绊一下小退半步，趣味感强
      princess.running = false;
      princess.expression = 'ouch';
    } else if (wantsBackward) {
      moveSpeed = -(princess.ducking ? PRINCESS_SPEED * 0.86 : PRINCESS_SPEED) * speedMag;
      princess.facing = -1;
      princess.running = true;
      princess.expression = 'happy';
    } else if (wantsForward) {
      // 下蹲滑行稍慢一点点，但依旧可以前进躲过横梁
      moveSpeed = (princess.ducking ? PRINCESS_SPEED * 0.86 : PRINCESS_SPEED) * speedMag;
      princess.facing = 1;
      princess.running = true;
      princess.expression = 'happy';
    } else {
      princess.running = false;
      princess.expression = 'happy';
    }

    princess.x = Math.max(90, Math.min(level.length + 140, princess.x + moveSpeed * dt));

    // 高跟鞋哒哒节奏与跑步摆臂
    if (princess.running && princess.onGround) {
      princess.runPhase += dt * (princess.ducking ? 9 : 13.5);
      sfx.stepTimer += dt;
      if (sfx.stepTimer >= 0.24 && !princess.ducking) {
        sfx.stepTimer = 0;
        sfx.heelStep();
        // 脚下小星尘（朝奔跑反方向飘散）
        particles.push({
          x: princess.x - 10 * princess.facing,
          y: groundY - 4,
          vx: (-40 - Math.random() * 40) * princess.facing,
          vy: -20 - Math.random() * 25,
          life: 0.28,
          maxLife: 0.28,
          size: 3 + Math.random() * 2,
          color: 'rgba(255,214,235,0.9)',
          shape: 'circle',
          gravity: 50,
        });
      }
    } else {
      sfx.stepTimer = 0.16;
    }

    // 跳跃缓冲 + 土狼时间
    if (princess.onGround) {
      princess.coyote = COYOTE_TIME;
    } else {
      princess.coyote = Math.max(0, princess.coyote - dt);
    }

    if (input.jumpBuffer > 0) {
      input.jumpBuffer = Math.max(0, input.jumpBuffer - dt);
      if (princess.coyote > 0 && !isStunned) {
        princess.vy = JUMP_VELOCITY;
        princess.onGround = false;
        princess.coyote = 0;
        princess.ducking = false;
        input.jumpBuffer = 0;
        sfx.jump();
        spawnBurst(princess.x, groundY - 6, '#ffe066', 6, 95);
      }
    }

    // 垂直物理
    princess.vy += GRAVITY * dt;
    princess.y += princess.vy * dt;
    if (princess.y >= 0) {
      princess.y = 0;
      princess.vy = 0;
      princess.onGround = true;
    } else {
      princess.onGround = false;
    }

    // 2. 小偷等待 3 秒后以公主一半速度追击 + 魔法棒冷却 & 传送技能
    if (princess.wandCooldown > 0) {
      princess.wandCooldown = Math.max(0, princess.wandCooldown - dt);
    }
    if (princess.wandSwing > 0) {
      princess.wandSwing = Math.max(0, princess.wandSwing - dt);
    }
    updateMagicButton();

    if (thief.knockbackTimer > 0) {
      thief.knockbackTimer = Math.max(0, thief.knockbackTimer - dt);
      thief.vy += 1500 * dt;
      thief.y += thief.vy * dt;
      if (thief.y >= 0) {
        thief.y = 0;
        thief.vy = 0;
      }
    }
    if (thief.teleportFlash > 0) {
      thief.teleportFlash = Math.max(0, thief.teleportFlash - dt);
    }

    if (!thief.active) {
      thief.waitTimer -= dt;
      const whole = Math.ceil(thief.waitTimer);
      if (whole < lastThiefWholeSec && whole >= 1) {
        lastThiefWholeSec = whole;
        sfx.countdownTick(false);
      }
      if (thief.waitTimer <= 0) {
        thief.waitTimer = 0;
        thief.active = true;
        thief.goFlash = 1.2;
        sfx.countdownTick(true);
        addFloatingText(thief.x + 20, groundY - 125, '小偷出发啦！', '#d92d20');
      }
    } else {
      // 小偷追击移动（被魔法棒击退时短暂停住喘气）
      if (thief.knockbackTimer <= 0) {
        thief.x += THIEF_SPEED * dt;
        thief.runPhase += dt * 9.5;
      }
      if (thief.goFlash > 0) thief.goFlash = Math.max(0, thief.goFlash - dt);

      // 小偷传送技能：有明显紫烟前摇提醒，不会直接瞬移秒杀公主
      if (thief.teleportCharge > 0) {
        thief.teleportCharge -= dt;
        if (thief.teleportCharge <= 0) {
          thief.teleportCharge = 0;
          const oldX = thief.x;
          const maxSafeX = Math.max(oldX, princess.x - 145);
          const targetX = Math.min(maxSafeX, oldX + thief.teleportDist);
          if (targetX - oldX > 36) {
            teleportFx.push({ x: oldX, y: groundY - 56, life: 0.65, maxLife: 0.65, color: '#9333ea' });
            spawnBurst(oldX, groundY - 52, '#a855f7', 16, 180, 'star');
            thief.x = targetX;
            thief.teleportFlash = 0.6;
            teleportFx.push({ x: thief.x, y: groundY - 56, life: 0.65, maxLife: 0.65, color: '#c084fc' });
            spawnBurst(thief.x, groundY - 52, '#e879f9', 16, 190, 'star');
            sfx.teleport();
            addFloatingText(thief.x, groundY - 128, '⚡ 小偷传送啦！', '#7e22ce');
          }
          thief.teleportCooldown = thief.teleportInterval;
        }
      } else if (princess.x - thief.x > 260 && thief.knockbackTimer <= 0) {
        thief.teleportCooldown -= dt;
        if (thief.teleportCooldown <= 0) {
          thief.teleportCharge = THIEF_TELEPORT_CHARGE;
          sfx.teleportCharge();
          addFloatingText(thief.x + 12, groundY - 126, '小偷要传送了！', '#9333ea');
        }
      }
    }

    // 更新魔法棒飞出的星光波
    for (let i = magicBeams.length - 1; i >= 0; i--) {
      const b = magicBeams[i];
      b.life -= dt;
      b.x -= b.speed * dt;
      if (Math.random() < 0.7) {
        particles.push({
          x: b.x + 8,
          y: b.y + (Math.random() - 0.5) * 18,
          vx: 40 + Math.random() * 40,
          vy: (Math.random() - 0.5) * 40,
          life: 0.3,
          maxLife: 0.3,
          size: 3 + Math.random() * 3,
          color: Math.random() < 0.5 ? '#ff74b4' : '#ffd147',
          shape: 'star',
          gravity: 0,
        });
      }
      if (b.x <= thief.x + 26) {
        // 命中！让小偷往后退两步！
        magicBeams.splice(i, 1);
        const beforeX = thief.x;
        thief.x = Math.max(40, thief.x - WAND_KNOCKBACK);
        thief.knockbackTimer = 0.65;
        thief.vy = -340;
        thief.teleportCharge = 0; // 打断正在蓄力的传送！
        thief.teleportCooldown = Math.max(thief.teleportCooldown, 3.8);
        screenShake = 7;
        sfx.knockback();
        spawnBurst(beforeX, groundY - 58, '#ffd147', 16, 220, 'star');
        spawnBurst(thief.x, groundY - 58, '#ff74b4', 14, 190, 'star');
        addFloatingText(thief.x + 12, groundY - 134, '退两步！✨', '#d93b83');
        continue;
      }
      if (b.life <= 0) {
        magicBeams.splice(i, 1);
      }
    }

    // 3. 障碍物更新（移动小鸟）与碰撞检测
    const pBox = getPrincessHitbox();
    for (const obs of obstacles) {
      if (obs.type === 'bird' && obs.speedX && !obs.hit && obs.x - princess.x < 720 && obs.x > princess.x - 160) {
        obs.x -= obs.speedX * dt;
      }
      if (obs.hit) continue;
      let oBox;
      if (obs.type === 'fence' || obs.type === 'tallFence') {
        oBox = {
          x: obs.x + 5,
          y: groundY - obs.h + 6,
          w: obs.w - 10,
          h: obs.h - 6,
        };
      } else if (obs.type === 'puddle') {
        oBox = {
          x: obs.x + 8,
          y: groundY - 14,
          w: obs.w - 16,
          h: 16,
        };
      } else {
        // branch / banner / bird: 悬空障碍，底部距地面 bottomY，需下蹲躲避
        oBox = {
          x: obs.x + 6,
          y: groundY - obs.bottomY - 62,
          w: obs.w - 12,
          h: 60,
        };
      }
      if (rectsOverlap(pBox, oBox)) {
        if (princess.invulnTimer <= 0) {
          obs.hit = true;
          const damage = obs.type === 'tallFence' || (obs.type === 'bird' && obs.speedX) ? 25 : 20;
          princess.hp = Math.max(0, princess.hp - damage);
          princess.hpBarTimer = 2.4;
          princess.stunTimer = level.stunDuration || 0.56;
          princess.invulnTimer = 1.05;
          screenShake = 10;
          sfx.hit();
          updateHpUI(true);
          spawnBurst(pBox.x + pBox.w / 2, pBox.y + pBox.h / 2, '#f43f5e', 12, 190, 'star');
          const msg =
            obs.type === 'puddle'
              ? `踩到水坑！-${damage} ❤️`
              : obs.type === 'tallFence'
              ? `撞到高栏杆！-${damage} ❤️`
              : obs.type === 'fence'
              ? `被栏杆绊倒！-${damage} ❤️`
              : obs.type === 'bird'
              ? `被小鸟撞到！-${damage} ❤️`
              : `撞到障碍！-${damage} ❤️`;
          addFloatingText(princess.x, groundY + princess.y - 122, msg, '#e11d48');

          if (princess.hp <= 0) {
            mode = 'lost';
            princess.expression = 'ouch';
            princess.running = false;
            sfx.lose();
            showEndScreen(false, 'hp');
            return;
          }
        }
      }
    }

    // 4. 收集宝石 & 回血爱心
    for (const gem of gems) {
      if (gem.collected) continue;
      const gx = gem.x;
      const gy = groundY - gem.y;
      const dx = pBox.x + pBox.w / 2 - gx;
      const dy = pBox.y + pBox.h / 2 - gy;
      if (dx * dx + dy * dy < 38 * 38) {
        gem.collected = true;
        princess.gems += 1;
        if (princess.wandCooldown > 0) {
          princess.wandCooldown = Math.max(0, princess.wandCooldown - 0.45);
        }
        gemCountEl.textContent = String(princess.gems);
        sfx.gem();
        spawnBurst(gx, gy, '#60c5ff', 8, 120, 'star');
      }
    }

    for (const h of hearts) {
      if (h.collected) continue;
      const hx = h.x;
      const hy = groundY - h.y;
      const dx = pBox.x + pBox.w / 2 - hx;
      const dy = pBox.y + pBox.h / 2 - hy;
      if (dx * dx + dy * dy < 40 * 40) {
        h.collected = true;
        sfx.gem();
        spawnBurst(hx, hy, '#ff5c8a', 10, 140, 'star');
        if (princess.hp < MAX_HP) {
          princess.hp = Math.min(MAX_HP, princess.hp + 20);
          princess.hpBarTimer = 2.0;
          updateHpUI(false);
          addFloatingText(hx, hy - 18, '回血 +20 💖', '#e11d48');
        } else {
          princess.gems += 2;
          gemCountEl.textContent = String(princess.gems);
          addFloatingText(hx, hy - 18, '满血奖励 💎+2', '#0284c7');
        }
      }
    }

    // 5. 胜负判定
    if (princess.x >= level.length) {
      mode = 'won';
      princess.expression = 'win';
      princess.running = false;
      sfx.win();
      spawnConfetti();
      showEndScreen(true, 'win');
    } else if (thief.active && thief.x + 22 >= princess.x - 18) {
      mode = 'lost';
      princess.expression = 'ouch';
      sfx.lose();
      showEndScreen(false, 'caught');
    }

    // 6. 摄像机平滑跟随
    const targetCamX = Math.max(0, Math.min(level.length - width * 0.62, princess.x - width * 0.34));
    cameraX += (targetCamX - cameraX) * Math.min(1, dt * 6.5);

    updateThiefPill();
    updateProgress();
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function updateHpUI(shake = false) {
    if (!hpFill || !hpText || !hpPill || !princess) return;
    const pct = Math.max(0, Math.min(100, (princess.hp / MAX_HP) * 100));
    hpFill.style.width = `${pct}%`;
    hpText.textContent = String(princess.hp);
    hpFill.classList.toggle('mid', pct <= 50 && pct > 25);
    hpFill.classList.toggle('low', pct <= 25);
    hpPill.classList.toggle('low', pct <= 25);
    if (shake) {
      hpPill.classList.remove('hurt');
      void hpPill.offsetWidth;
      hpPill.classList.add('hurt');
    }
  }

  function updateThiefPill() {
    if (!thief.active) {
      const s = Math.max(1, Math.ceil(thief.waitTimer));
      thiefStatus.textContent = `小偷等待 ${s}s`;
      thiefStatus.classList.remove('chasing');
    } else {
      const meters = Math.max(0, Math.round((princess.x - thief.x) / PX_PER_METER));
      thiefStatus.textContent = `小偷距你 ${meters}m`;
      thiefStatus.classList.toggle('chasing', meters <= 5);
    }
  }

  function updateProgress() {
    const startX = 240;
    const span = level.length - startX;
    const pPct = Math.max(0, Math.min(100, ((princess.x - startX) / span) * 100));
    const tPct = Math.max(0, Math.min(100, ((thief.x - startX) / span) * 100));
    progressFill.style.width = `${pPct}%`;
    princessMarker.style.left = `${pPct}%`;
    thiefMarker.style.left = `${tPct}%`;
  }

  function showEndScreen(won, reason = 'win') {
    const distMeters = Math.max(0, Math.round((princess.x - thief.x) / PX_PER_METER));
    endGems.textContent = `💎 ${princess.gems}`;
    endTime.textContent = `${elapsed.toFixed(1)}s`;
    endDist.textContent = won ? `❤️ ${princess.hp}` : reason === 'hp' ? '❤️ 0' : '被追上';

    if (won) {
      const isLast = currentLevelIdx === LEVELS.length - 1;
      endEmoji.textContent = isLast ? '👑🏰🎉' : '🎉🏰';
      endTitle.textContent = isLast ? '全部通关！公主回到皇家大王宫啦！' : '太棒啦，到达王宫啦！';
      endDesc.textContent = isLast
        ? '金发公主跑赢了小偷，戴上闪亮王冠回到王宫！'
        : `公主跑得真快，甩开小偷 ${distMeters}m！准备好挑战下一关了吗？`;
      nextBtn.style.display = isLast ? 'none' : 'inline-block';
      nextBtn.textContent = '下一关 ▶';
      retryBtn.textContent = isLast ? '从第 1 关再玩' : '重玩本关';
    } else if (reason === 'hp') {
      endEmoji.textContent = '💔👸';
      endTitle.textContent = '哎呀，公主的血量用光啦！';
      endDesc.textContent = '小心跳过栏杆和水坑、蹲下躲开树枝和小鸟，吃到 💖 爱心可以回血哦！';
      nextBtn.style.display = 'none';
      retryBtn.textContent = '再试一次 ▶';
    } else {
      endEmoji.textContent = '😅🦹';
      endTitle.textContent = '哎呀，被小偷追上啦！';
      endDesc.textContent = '没关系，按住前进、跳过栏杆、蹲下躲开障碍就能甩开他！';
      nextBtn.style.display = 'none';
      retryBtn.textContent = '再试一次 ▶';
    }

    endOverlay.classList.remove('hidden');
  }

  // === 全局粒子/背景更新 ===
  function updateEffects(dt) {
    worldTime += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 28);

    for (const c of clouds) {
      c.x -= c.speed * dt;
      if (c.x < -180) c.x += 2600;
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
      ft.y -= 42 * dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    for (let i = teleportFx.length - 1; i >= 0; i--) {
      const fx = teleportFx[i];
      fx.life -= dt;
      if (fx.life <= 0) teleportFx.splice(i, 1);
    }

    // 胜利时持续放小彩带
    if (mode === 'won' && Math.random() < dt * 3.2) {
      spawnBurst(
        level.length + (Math.random() - 0.5) * 280,
        groundY - 210 - Math.random() * 120,
        ['#ff5ca8', '#ffd147', '#60c5ff', '#c084fc'][Math.floor(Math.random() * 4)],
        10,
        200,
        'star'
      );
    }
  }

  // === 绘制辅助函数 ===
  function drawSkyAndScenery() {
    const grad = ctx.createLinearGradient(0, 0, 0, groundY);
    grad.addColorStop(0, level.skyTop);
    grad.addColorStop(0.55, level.skyMid);
    grad.addColorStop(1, level.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, groundY);

    // 星空（第 5、6 关夜景）
    if (level.night) {
      for (const s of skyStars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(worldTime * 3.2 + s.phase));
        ctx.fillStyle = `rgba(255, 250, 210, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * groundY, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 温暖太阳 / 柔亮月亮与光晕
    const sunX = width * 0.82;
    const sunY = Math.min(110, height * 0.19);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 115);
    sunGlow.addColorStop(0, level.night ? 'rgba(255, 245, 200, 0.8)' : 'rgba(255, 248, 196, 0.95)');
    sunGlow.addColorStop(0.45, level.night ? 'rgba(220, 200, 255, 0.25)' : 'rgba(255, 232, 150, 0.35)');
    sunGlow.addColorStop(1, 'rgba(255, 232, 150, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 115, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = level.night ? '#fff7d6' : '#fff3b0';
    if (level.night) {
      // 纯矢量弯月亮，不遮挡光晕和星星
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.rotate(-0.45);
      ctx.beginPath();
      ctx.arc(0, 0, 32, Math.PI * 0.25, Math.PI * 1.75, false);
      ctx.bezierCurveTo(6, -16, 6, 16, 22.6, 22.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // 蓬松白云
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    for (const c of clouds) {
      const cx = ((c.x - cameraX * 0.12) % (width + 420) + (width + 420)) % (width + 420) - 180;
      ctx.save();
      ctx.translate(cx, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.arc(24, -10, 28, 0, Math.PI * 2);
      ctx.arc(54, -2, 22, 0, Math.PI * 2);
      ctx.arc(26, 8, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 远山
    ctx.fillStyle = level.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = -40; x <= width + 60; x += 40) {
      const wx = x + cameraX * 0.2;
      const y = groundY - 90 - Math.sin(wx * 0.004) * 38 - Math.cos(wx * 0.009) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // 近山丘
    ctx.fillStyle = level.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = -40; x <= width + 60; x += 36) {
      const wx = x + cameraX * 0.36;
      const y = groundY - 46 - Math.sin(wx * 0.0065 + 1.2) * 26 - Math.cos(wx * 0.013) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // 背景小树
    const treeStep = 280;
    const firstTree = Math.floor((cameraX * 0.55 - 100) / treeStep) * treeStep;
    for (let tx = firstTree; tx < cameraX * 0.55 + width + 220; tx += treeStep) {
      const sx = tx - cameraX * 0.55;
      // 树干
      ctx.fillStyle = '#9c6644';
      ctx.fillRect(sx - 6, groundY - 56, 12, 56);
      // 树冠
      ctx.fillStyle = level.grassTop;
      ctx.beginPath();
      ctx.arc(sx, groundY - 68, 28, 0, Math.PI * 2);
      ctx.arc(sx - 18, groundY - 56, 18, 0, Math.PI * 2);
      ctx.arc(sx + 18, groundY - 56, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 192, 224, 0.75)';
      ctx.beginPath();
      ctx.arc(sx - 8, groundY - 72, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx + 12, groundY - 62, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 地面草坪与石砖路
    ctx.fillStyle = level.grassTop;
    ctx.fillRect(0, groundY - 10, width, 24);

    const roadGrad = ctx.createLinearGradient(0, groundY, 0, height);
    roadGrad.addColorStop(0, level.roadTop);
    roadGrad.addColorStop(0.55, level.roadBottom);
    roadGrad.addColorStop(1, level.grassDeep);
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY, width, height - groundY);

    // 路面石砖纹路
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    const brickW = 72;
    const firstBrick = Math.floor(cameraX / brickW) * brickW;
    for (let bx = firstBrick; bx < cameraX + width + brickW; bx += brickW) {
      const sx = bx - cameraX;
      ctx.fillRect(sx + 4, groundY + 12, brickW - 14, 10);
      ctx.fillRect(sx + 28, groundY + 32, brickW - 18, 8);
    }

    // 路边小花
    for (const f of flowers) {
      const sx = f.x - cameraX;
      if (sx < -20 || sx > width + 20) continue;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(sx, groundY - 4, f.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      ctx.arc(sx, groundY - 4, f.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    // 起点小彩旗门
    const startSX = 240 - cameraX;
    if (startSX > -160 && startSX < width + 160) {
      ctx.fillStyle = '#f8a5c2';
      ctx.fillRect(startSX - 56, groundY - 140, 8, 140);
      ctx.fillStyle = '#ffd147';
      ctx.beginPath();
      ctx.arc(startSX - 52, groundY - 144, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#f2549b';
      ctx.lineWidth = 2;
      roundRect(startSX - 96, groundY - 134, 88, 28, 10, true, true);
      ctx.fillStyle = '#d93b83';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('起点 🚩', startSX - 52, groundY - 115);
    }
  }

  // === 绘制宏伟终点：王宫 ===
  function drawPalace() {
    const px = level.length - cameraX;
    if (px < -380 || px > width + 420) return;

    ctx.save();
    ctx.translate(px, groundY);

    // 红地毯
    ctx.fillStyle = '#e63989';
    ctx.fillRect(-130, 0, 290, 22);
    ctx.fillStyle = '#ffd147';
    ctx.fillRect(-130, 0, 290, 3);
    ctx.fillRect(-130, 19, 290, 3);

    // 城堡主体光晕
    const aura = ctx.createRadialGradient(90, -160, 20, 90, -160, 220);
    aura.addColorStop(0, 'rgba(255, 240, 170, 0.55)');
    aura.addColorStop(1, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(90, -160, 220, 0, Math.PI * 2);
    ctx.fill();

    // 左右塔楼
    const towers = [
      { x: -16, w: 60, h: 210, roofH: 85 },
      { x: 136, w: 60, h: 210, roofH: 85 },
      { x: 46, w: 88, h: 270, roofH: 105 }, // 中央主塔
    ];

    // 城墙底座
    ctx.fillStyle = '#fff5fa';
    ctx.strokeStyle = '#e8a8c7';
    ctx.lineWidth = 3;
    roundRect(-10, -160, 200, 160, 8, true, true);

    for (const t of towers) {
      // 塔身
      ctx.fillStyle = '#fff9fc';
      ctx.strokeStyle = '#e5a3c4';
      ctx.lineWidth = 2.5;
      ctx.fillRect(t.x, -t.h, t.w, t.h);
      ctx.strokeRect(t.x, -t.h, t.w, t.h);

      // 金色装饰线
      ctx.fillStyle = '#ffd147';
      ctx.fillRect(t.x - 4, -t.h - 4, t.w + 8, 8);

      // 尖顶屋顶
      ctx.fillStyle = level.palaceTint;
      ctx.beginPath();
      ctx.moveTo(t.x - 8, -t.h - 4);
      ctx.lineTo(t.x + t.w / 2, -t.h - t.roofH);
      ctx.lineTo(t.x + t.w + 8, -t.h - 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d93b83';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 塔顶旗杆与小旗
      const flagX = t.x + t.w / 2;
      const flagY = -t.h - t.roofH;
      ctx.strokeStyle = '#f5b301';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(flagX, flagY);
      ctx.lineTo(flagX, flagY - 28);
      ctx.stroke();

      const wave = Math.sin(worldTime * 5 + t.x) * 4;
      ctx.fillStyle = '#ffd147';
      ctx.beginPath();
      ctx.moveTo(flagX, flagY - 28);
      ctx.lineTo(flagX + 26, flagY - 20 + wave);
      ctx.lineTo(flagX, flagY - 12);
      ctx.closePath();
      ctx.fill();

      // 窗户
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.arc(t.x + t.w / 2, -t.h + 44, 10, Math.PI, 0);
      ctx.lineTo(t.x + t.w / 2 + 10, -t.h + 62);
      ctx.lineTo(t.x + t.w / 2 - 10, -t.h + 62);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f5b301';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 宏伟王宫拱门
    ctx.fillStyle = '#6c345a';
    ctx.beginPath();
    ctx.arc(90, -56, 40, Math.PI, 0);
    ctx.lineTo(130, 0);
    ctx.lineTo(50, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 5;
    ctx.stroke();

    // 门牌匾
    ctx.fillStyle = '#fff5cc';
    ctx.strokeStyle = '#f5b301';
    ctx.lineWidth = 3;
    roundRect(42, -138, 96, 32, 12, true, true);
    ctx.fillStyle = '#b82167';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👑 王宫', 90, -116);

    ctx.restore();
  }

  // === 绘制障碍物 ===
  function drawObstacles() {
    for (const obs of obstacles) {
      const sx = obs.x - cameraX;
      if (sx < -200 || sx > width + 200) continue;

      ctx.save();
      if (obs.hit) ctx.globalAlpha = 0.45;

      if (obs.type === 'fence' || obs.type === 'tallFence') {
        const isTall = obs.type === 'tallFence';
        // 漂亮的白金木质栏杆（高栏杆为紫金双横档）
        ctx.fillStyle = isTall ? '#fff0f6' : '#fffdf8';
        ctx.strokeStyle = isTall ? '#b82167' : '#c88ea7';
        ctx.lineWidth = 2.5;

        // 左侧柱子
        roundRect(sx + 2, groundY - obs.h, 12, obs.h, 5, true, true);
        // 右侧柱子
        roundRect(sx + obs.w - 14, groundY - obs.h, 12, obs.h, 5, true, true);
        // 顶部金球
        ctx.fillStyle = isTall ? '#ff5ca8' : '#ffd147';
        ctx.beginPath();
        ctx.arc(sx + 8, groundY - obs.h - 4, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx + obs.w - 8, groundY - obs.h - 4, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 横档
        ctx.fillStyle = isTall ? '#ffd1e8' : '#fff5fa';
        roundRect(sx - 2, groundY - obs.h + 14, obs.w + 4, 11, 4, true, true);
        roundRect(sx - 2, groundY - obs.h + 36, obs.w + 4, 11, 4, true, true);
        if (isTall) {
          roundRect(sx - 2, groundY - obs.h + 58, obs.w + 4, 11, 4, true, true);
        }

        // 提示小标牌
        if (!obs.hit) {
          const bob = Math.sin(worldTime * 4 + obs.x) * 3;
          ctx.fillStyle = isTall ? '#e11d48' : '#0ea5e9';
          const bw = isTall ? 56 : 44;
          roundRect(sx + obs.w / 2 - bw / 2, groundY - obs.h - 36 + bob, bw, 22, 11, true, false);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isTall ? '高跳 ↑' : '跳 ↑', sx + obs.w / 2, groundY - obs.h - 21 + bob);
        }
      } else if (obs.type === 'puddle') {
        // 闪亮小水坑（需跳过去）
        const cx = sx + obs.w / 2;
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx, groundY + 4, obs.w / 2, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 水面高光波纹
        const ripple = Math.sin(worldTime * 5 + obs.x) * 4;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
        ctx.beginPath();
        ctx.ellipse(cx - 10 + ripple, groundY + 1, obs.w * 0.22, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        if (!obs.hit) {
          const bob = Math.sin(worldTime * 4 + obs.x) * 3;
          ctx.fillStyle = '#0284c7';
          roundRect(cx - 22, groundY - 34 + bob, 44, 22, 11, true, false);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('跳 ↑', cx, groundY - 19 + bob);
        }
      } else if (obs.type === 'branch') {
        // 低矮花园树枝（需下蹲通过）
        const bottom = groundY - obs.bottomY;
        // 后侧支撑木桩（带圆润顶部与小树冠）
        ctx.fillStyle = '#8d5b3c';
        ctx.strokeStyle = '#633c24';
        ctx.lineWidth = 2;
        roundRect(sx + obs.w - 14, bottom - 122, 16, 122 + obs.bottomY, 6, true, true);
        // 顶部小绿叶簇
        ctx.fillStyle = '#56ab5d';
        ctx.strokeStyle = '#2d7a47';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx + obs.w - 6, bottom - 122, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 绿荫枝干
        ctx.fillStyle = '#48a868';
        ctx.strokeStyle = '#2d7a47';
        ctx.lineWidth = 2.5;
        roundRect(sx, bottom - 56, obs.w, 56, 24, true, true);
        // 小花点缀（每朵独立路径，避免连成三角形）
        const blossoms = [
          { x: sx + 26, y: bottom - 22, r: 6.5 },
          { x: sx + obs.w * 0.5, y: bottom - 34, r: 7.5 },
          { x: sx + obs.w - 30, y: bottom - 20, r: 6 },
        ];
        for (const b of blossoms) {
          ctx.fillStyle = '#ff9bc7';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff59d';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        drawDuckBadge(sx + obs.w / 2, bottom - 76, obs.x, obs.hit);
      } else if (obs.type === 'banner') {
        // 悬空皇家彩旗横梁（需下蹲通过）
        const bottom = groundY - obs.bottomY;
        ctx.fillStyle = '#d4a373';
        ctx.strokeStyle = '#9c6644';
        ctx.lineWidth = 2;
        roundRect(sx + obs.w - 10, bottom - 120, 12, 120 + obs.bottomY, 4, true, true);
        // 柱顶小金球
        ctx.fillStyle = '#ffd147';
        ctx.beginPath();
        ctx.arc(sx + obs.w - 4, bottom - 124, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f2549b';
        ctx.strokeStyle = '#ffd147';
        ctx.lineWidth = 3;
        roundRect(sx, bottom - 54, obs.w, 46, 12, true, true);
        // 底部小金穗
        ctx.fillStyle = '#ffd147';
        for (let tx = sx + 10; tx < sx + obs.w - 6; tx += 18) {
          ctx.beginPath();
          ctx.moveTo(tx - 6, bottom - 8);
          ctx.lineTo(tx, bottom + 6);
          ctx.lineTo(tx + 6, bottom - 8);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('低头通过', sx + obs.w / 2, bottom - 26);
        drawDuckBadge(sx + obs.w / 2, bottom - 76, obs.x, obs.hit);
      } else if (obs.type === 'bird') {
        // 低飞的调皮彩鸟（第 4-6 关会迎面飞来！）
        const bottom = groundY - obs.bottomY;
        const isMoving = Boolean(obs.speedX);
        const flap = Math.sin(worldTime * (isMoving ? 15 : 11) + obs.x) * 10;
        const cx = sx + obs.w / 2;
        const cy = bottom - 28;
        if (isMoving && !obs.hit) {
          // 小小的速度尾线
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + obs.w * 0.48, cy - 8);
          ctx.lineTo(cx + obs.w * 0.72, cy - 8);
          ctx.moveTo(cx + obs.w * 0.45, cy + 4);
          ctx.lineTo(cx + obs.w * 0.66, cy + 4);
          ctx.stroke();
        }
        ctx.fillStyle = isMoving ? '#e11d48' : '#6366f1';
        ctx.beginPath();
        ctx.ellipse(cx, cy, obs.w * 0.42, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        // 翅膀
        ctx.fillStyle = isMoving ? '#fb7185' : '#a78bfa';
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy - 4);
        ctx.quadraticCurveTo(cx + 8, cy - 38 - flap, cx + 28, cy - 8);
        ctx.closePath();
        ctx.fill();
        // 嘴和眼睛
        ctx.fillStyle = '#ffd147';
        ctx.beginPath();
        ctx.moveTo(cx - obs.w * 0.4, cy - 2);
        ctx.lineTo(cx - obs.w * 0.56, cy + 4);
        ctx.lineTo(cx - obs.w * 0.4, cy + 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx - 22, cy - 6, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(cx - 24, cy - 6, 3, 0, Math.PI * 2);
        ctx.fill();
        drawDuckBadge(cx, bottom - 72, obs.x, obs.hit);
      }

      ctx.restore();
    }
  }

  function drawDuckBadge(cx, cy, seed, hit) {
    if (hit) return;
    const bob = Math.sin(worldTime * 4 + seed) * 3;
    ctx.fillStyle = '#7c3aed';
    roundRect(cx - 22, cy + bob, 44, 22, 11, true, false);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('蹲 ↓', cx, cy + 15 + bob);
  }

  // === 绘制闪亮宝石 ===
  function drawGems() {
    for (const gem of gems) {
      if (gem.collected) continue;
      const sx = gem.x - cameraX;
      if (sx < -40 || sx > width + 40) continue;
      const sy = groundY - gem.y + Math.sin(worldTime * 4.5 + gem.x * 0.02) * 5;

      ctx.save();
      ctx.translate(sx, sy);
    ctx.scale(princess.facing, 1);
      // 柔和光晕
      ctx.fillStyle = 'rgba(96, 197, 255, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      // 钻石切面
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(10, -2);
      ctx.lineTo(0, 12);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(4, -2);
      ctx.lineTo(-2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // === 精致绘制主角：金发长直、耳环、项链、粉色裙子、高跟鞋公主！===
  function drawPrincess() {
    const sx = princess.x - cameraX;
    const sy = groundY + princess.y;

    // 地面影子
    const shadowScale = Math.max(0.45, 1 + princess.y / 260);
    ctx.fillStyle = 'rgba(85, 35, 65, 0.22)';
    ctx.beginPath();
    ctx.ellipse(sx, groundY + 4, 24 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    // 撞到后短暂闪烁提示
    if (princess.invulnTimer > 0 && Math.floor(worldTime * 16) % 2 === 0) {
      ctx.globalAlpha = 0.6;
    }

    ctx.translate(sx, sy);
    ctx.scale(princess.facing, 1);

    const run = princess.running && princess.onGround;
    const swing = run ? Math.sin(princess.runPhase) : 0;
    const bounce = run ? Math.abs(Math.cos(princess.runPhase)) * 4.5 : Math.sin(worldTime * 3) * 1.5;
    const crouchDrop = princess.ducking ? 34 : 0;

    // —— 1. 飘逸的长直金黄色头发（后层） ——
    const hairSway = run ? -18 - Math.sin(princess.runPhase * 2) * 4 : -4 + Math.sin(worldTime * 2.5) * 3;
    ctx.save();
    ctx.translate(0, -bounce + crouchDrop * 0.72);
    const hairGrad = ctx.createLinearGradient(-22, -98, -14, -20);
    hairGrad.addColorStop(0, '#ffd84d');
    hairGrad.addColorStop(0.55, '#f6be24');
    hairGrad.addColorStop(1, '#e69f0d');
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = '#c48300';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -100 + crouchDrop * 0.25);
    ctx.lineTo(12, -98 + crouchDrop * 0.25);
    ctx.lineTo(6 + hairSway * 0.35, -22 + crouchDrop * 0.08);
    ctx.lineTo(-22 + hairSway, -16 + crouchDrop * 0.08);
    ctx.lineTo(-19 + hairSway * 0.65, -72 + crouchDrop * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 直发光泽竖条
    ctx.strokeStyle = 'rgba(255, 250, 196, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-9, -86 + crouchDrop * 0.22);
    ctx.lineTo(-14 + hairSway * 0.82, -26 + crouchDrop * 0.08);
    ctx.stroke();
    ctx.restore();

    // —— 2. 双腿与粉色高跟鞋 ——
    if (princess.ducking) {
      drawHighHeelLeg(-10, -18, 0.55, -0.5);
      drawHighHeelLeg(8, -16, -0.45, 0.45);
    } else if (!princess.onGround) {
      drawHighHeelLeg(-6, -28, 0.55, 0.15);
      drawHighHeelLeg(6, -26, -0.5, 0.3);
    } else {
      drawHighHeelLeg(0, -30, swing * 0.62, 0);
      drawHighHeelLeg(0, -30, -swing * 0.62, 0);
    }

    // —— 3. 粉色公主裙 & 上身 ——
    ctx.save();
    ctx.translate(0, -bounce + crouchDrop * 0.8);
    if (princess.ducking) {
      ctx.rotate(0.26);
    }

    // 蓬蓬粉色裙摆（双层）
    const skirtGrad = ctx.createLinearGradient(0, -68, 0, -24);
    skirtGrad.addColorStop(0, '#ff85c0');
    skirtGrad.addColorStop(1, '#f2549b');
    ctx.fillStyle = skirtGrad;
    ctx.strokeStyle = '#d93b83';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -66);
    ctx.lineTo(10, -66);
    ctx.quadraticCurveTo(24, -44, 28 + swing * 3, -24);
    ctx.quadraticCurveTo(0, -17, -28 - swing * 3, -24);
    ctx.quadraticCurveTo(-24, -44, -10, -66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 浅粉色荷叶边裙摆
    ctx.fillStyle = '#ffd1e8';
    ctx.beginPath();
    ctx.moveTo(-25 - swing * 3, -27);
    ctx.quadraticCurveTo(-13, -21, -2, -26);
    ctx.quadraticCurveTo(11, -21, 25 + swing * 3, -27);
    ctx.lineTo(27 + swing * 3, -22);
    ctx.quadraticCurveTo(0, -15, -27 - swing * 3, -22);
    ctx.closePath();
    ctx.fill();

    // 上身衣袖与腰带蝴蝶结
    ctx.fillStyle = '#ff69b4';
    roundRect(-10, -78, 20, 18, 7, true, true);
    ctx.fillStyle = '#fff0f7';
    ctx.fillRect(-10, -65, 20, 4);
    // 小蝴蝶结
    ctx.fillStyle = '#ffd147';
    ctx.beginPath();
    ctx.arc(0, -63, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // —— 闪亮项链（醒目金色细链 + 粉红心形宝石吊坠） ——
    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -78, 9, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.fillStyle = '#ff2f87';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -68, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 前臂摆动 + 闪亮金色星星魔法棒！
    ctx.save();
    ctx.translate(4, -74);
    const wandBoost = princess.wandSwing > 0 ? -1.05 * Math.sin((princess.wandSwing / 0.52) * Math.PI) : 0;
    ctx.rotate((run ? -swing * 0.65 - 0.25 : -0.3) + wandBoost);
    ctx.strokeStyle = '#ffe0c8';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(13, 10);
    ctx.stroke();
    // 泡泡袖
    ctx.fillStyle = '#ff9bc7';
    ctx.beginPath();
    ctx.arc(2, 2, 6, 0, Math.PI * 2);
    ctx.fill();

    // —— 魔法棒 ——
    ctx.save();
    ctx.translate(13, 10);
    ctx.rotate(-0.65);
    ctx.strokeStyle = '#f5b301';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -24);
    ctx.stroke();
    // 魔法星光光晕
    const wandReady = princess.wandCooldown <= 0;
    const glowR = princess.wandSwing > 0 ? 18 : wandReady ? 12 + Math.sin(worldTime * 6) * 2 : 7;
    ctx.fillStyle = princess.wandSwing > 0 ? 'rgba(255, 116, 180, 0.55)' : 'rgba(255, 224, 102, 0.42)';
    ctx.beginPath();
    ctx.arc(0, -27, glowR, 0, Math.PI * 2);
    ctx.fill();
    // 顶端粉金五角星
    ctx.fillStyle = '#ff74b4';
    ctx.strokeStyle = '#fff59d';
    ctx.lineWidth = 1.4;
    drawStar(0, -27, 5, 9, 4.3);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // —— 4. 头部、脸蛋、大眼睛、长直刘海 ——
    ctx.translate(2, -93 + crouchDrop * 0.12);

    // 皮肤
    ctx.fillStyle = '#ffe4cf';
    ctx.strokeStyle = '#e0a988';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 金黄色顺直前发/刘海
    ctx.fillStyle = '#ffcf38';
    ctx.strokeStyle = '#c48300';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -3, 18, Math.PI * 0.92, Math.PI * 2.02);
    ctx.lineTo(14, -4);
    ctx.lineTo(4, -9);
    ctx.lineTo(-4, -3);
    ctx.lineTo(-14, -9);
    ctx.lineTo(-16, 12);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 金黄高光
    ctx.fillStyle = 'rgba(255, 252, 210, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-2, -13, 9, 3, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // —— 小金冠 ——
    ctx.fillStyle = '#ffd147';
    ctx.strokeStyle = '#c48300';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-10, -17);
    ctx.lineTo(-8, -28);
    ctx.lineTo(-2, -21);
    ctx.lineTo(2, -31);
    ctx.lineTo(7, -21);
    ctx.lineTo(12, -27);
    ctx.lineTo(11, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2549b';
    ctx.beginPath();
    ctx.arc(2, -22, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // —— 闪亮耳环（清晰金圈 + 粉色水滴宝石！） ——
    const earSwing = Math.sin(worldTime * 8) * 1.5;
    ctx.save();
    ctx.translate(-12, 5);
    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 2, 4.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ff3d92';
    ctx.beginPath();
    ctx.arc(earSwing * 0.4, 8, 3.2, 0, Math.PI * 2);
    ctx.fill();
    // 耳环闪星
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-1, 7, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 脸颊腮红
    ctx.fillStyle = 'rgba(255, 130, 170, 0.55)';
    ctx.beginPath();
    ctx.ellipse(2, 5, 4.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(13, 5, 3.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // 表情眼睛 & 微笑
    if (princess.expression === 'ouch') {
      ctx.strokeStyle = '#3b2436';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -2);
      ctx.lineTo(7, 1);
      ctx.lineTo(2, 3);
      ctx.moveTo(13, -2);
      ctx.lineTo(9, 1);
      ctx.lineTo(13, 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, 10, 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (princess.expression === 'win') {
      ctx.strokeStyle = '#3b2436';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(5, 0, 3.5, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(13, 0, 3, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#d93b83';
      ctx.beginPath();
      ctx.arc(9, 7, 4.2, 0.1, Math.PI - 0.1);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#3b2436';
      ctx.beginPath();
      ctx.ellipse(5, 0, 2.8, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(13, 0, 2.4, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(6, -1.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(14, -1.5, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d93b83';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(9, 7, 4, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();

    // 受伤后或低血量时在公主头顶同步显示迷你血条
    if (mode === 'playing' && (princess.hpBarTimer > 0 || princess.hp <= 40)) {
      const barW = 54;
      const barH = 7;
      const bx = sx - barW / 2;
      const by = sy - (princess.ducking ? 88 : 138);
      const pct = Math.max(0, Math.min(1, princess.hp / MAX_HP));
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 1.6;
      roundRect(bx - 2, by - 2, barW + 4, barH + 4, 6, true, true);
      ctx.fillStyle = '#ffe4e6';
      roundRect(bx, by, barW, barH, 4, true, false);
      ctx.fillStyle = pct <= 0.25 ? '#ef4444' : pct <= 0.5 ? '#f97316' : '#f43f5e';
      if (pct > 0) roundRect(bx, by, Math.max(4, barW * pct), barH, 4, true, false);
      ctx.restore();
    }
  }

  // === 绘制回血小爱心 💖 ===
  function drawHearts() {
    for (const h of hearts) {
      if (h.collected) continue;
      const sx = h.x - cameraX;
      if (sx < -40 || sx > width + 40) continue;
      const sy = groundY - h.y + Math.sin(worldTime * 4.2 + h.x * 0.02) * 5;

      ctx.save();
      ctx.translate(sx, sy);
    ctx.scale(princess.facing, 1);
      // 柔和粉红光晕
      ctx.fillStyle = 'rgba(255, 92, 138, 0.26)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      // 爱心主体
      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.bezierCurveTo(-13, 0, -13, -11, -5.5, -11);
      ctx.bezierCurveTo(-2, -11, 0, -7, 0, -5);
      ctx.bezierCurveTo(0, -7, 2, -11, 5.5, -11);
      ctx.bezierCurveTo(13, -11, 13, 0, 0, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHighHeelLeg(hipX, hipY, angle, extraBend) {
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(angle);
    // 小腿
    ctx.strokeStyle = '#ffe0c8';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(extraBend * 12, 22);
    ctx.stroke();

    // 粉色高跟鞋！
    ctx.translate(extraBend * 12, 22);
    ctx.fillStyle = '#e63989';
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(13, 4); // 尖鞋头
    ctx.lineTo(11, 8);
    ctx.lineTo(-2, 5);
    ctx.lineTo(-3, 12); // 高跟！
    ctx.lineTo(-6, 12);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // === 绘制可爱俏皮的小偷（在后面追，等 3 秒再出发） ===
  function drawThief() {
    const sx = thief.x - cameraX;
    const sy = groundY;

    // 如果小偷落到屏幕左边缘外，显示一个贴边提示气泡
    if (sx < -40) {
      if (thief.active || mode === 'playing') {
        const meters = Math.max(0, Math.round((princess.x - thief.x) / PX_PER_METER));
        const charging = thief.teleportCharge > 0;
        ctx.save();
        ctx.fillStyle = charging ? '#f3e8ff' : thief.active ? '#fff1f0' : '#f5f0ff';
        ctx.strokeStyle = charging ? '#9333ea' : thief.active ? '#e5484d' : '#8b5cf6';
        ctx.lineWidth = 2.8;
        roundRect(14, groundY - 92, charging ? 136 : 112, 44, 18, true, true);
        ctx.fillStyle = charging ? '#7e22ce' : thief.active ? '#b42318' : '#6d28d9';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        const txt = charging
          ? '⚡ 小偷要传送!'
          : thief.active
          ? `🦹 距你 ${meters}m`
          : `🦹 等待 ${Math.ceil(thief.waitTimer)}s`;
        ctx.fillText(txt, charging ? 82 : 70, groundY - 65);
        ctx.restore();
      }
      return;
    }

    // 地面影子
    ctx.fillStyle = 'rgba(50, 35, 65, 0.24)';
    ctx.beginPath();
    ctx.ellipse(sx, groundY + 4, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (thief.teleportCharge > 0) {
      // 紫色传送蓄力漩涡
      ctx.save();
      ctx.translate(sx, sy - 50);
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 38 + Math.sin(worldTime * 20) * 5, worldTime * 8, worldTime * 8 + Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }
    if (thief.teleportFlash > 0 && Math.floor(worldTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.65;
    }
    ctx.translate(sx, sy + (thief.y || 0));
    if (thief.knockbackTimer > 0) {
      ctx.rotate(-0.22);
    }

    const running = thief.active && mode !== 'won';
    const swing = running ? Math.sin(thief.runPhase) : 0;
    const bob = running ? Math.abs(Math.cos(thief.runPhase)) * 4 : Math.sin(worldTime * 4) * 2;

    // 后背小布袋
    ctx.fillStyle = '#b08968';
    ctx.strokeStyle = '#6f4e37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-18, -56 - bob, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 腿
    for (const ang of [swing * 0.55, -swing * 0.55]) {
      ctx.save();
      ctx.translate(0, -32);
      ctx.rotate(ang);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 26);
      ctx.stroke();
      ctx.fillStyle = '#111827';
      roundRect(-4, 22, 16, 9, 4, true, false);
      ctx.restore();
    }

    // 条纹衫身体
    ctx.translate(0, -bob);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    roundRect(-14, -74, 28, 44, 10, true, true);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-13, -64, 26, 7);
    ctx.fillRect(-13, -49, 26, 7);

    // 摆臂
    ctx.save();
    ctx.translate(6, -66);
    ctx.rotate(running ? -swing * 0.7 - 0.3 : 0.4 * Math.sin(worldTime * 5));
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 10);
    ctx.stroke();
    ctx.restore();

    // 头部
    ctx.translate(0, -88);
    ctx.fillStyle = '#fed7b8';
    ctx.strokeStyle = '#c28d6b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 黑色眼罩
    ctx.fillStyle = '#1e293b';
    roundRect(-10, -7, 25, 11, 5, true, false);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-1, -1.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(9, -1.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10, -1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // 小黑帽
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(0, -7, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -23, 5, 0, Math.PI * 2);
    ctx.fill();

    // 淘气笑容
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, 7, 4.5, 0.2, Math.PI - 0.1);
    ctx.stroke();

    // 头顶 3-2-1 倒计时气泡！
    if (!thief.active && mode === 'playing') {
      const sec = Math.max(1, Math.ceil(thief.waitTimer));
      ctx.save();
      ctx.translate(0, -48);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7c3aed';
      ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(sec), 0, 1);
      ctx.restore();
    } else if (thief.teleportCharge > 0) {
      ctx.save();
      ctx.translate(0, -48);
      ctx.fillStyle = '#9333ea';
      roundRect(-40, -14, 80, 28, 12, true, false);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡ 要传送!', 0, 0);
      ctx.restore();
    } else if (thief.knockbackTimer > 0) {
      // 被魔法棒击退晕眩小星星
      ctx.save();
      ctx.translate(0, -34);
      ctx.fillStyle = '#ffd147';
      drawStar(Math.cos(worldTime * 10) * 18, -4, 5, 6.5, 3);
      drawStar(Math.cos(worldTime * 10 + Math.PI) * 18, -4, 5, 6.5, 3);
      ctx.restore();
    } else if (thief.goFlash > 0) {
      ctx.save();
      ctx.translate(0, -46);
      ctx.fillStyle = '#e5484d';
      roundRect(-28, -14, 56, 28, 12, true, false);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('冲呀!', 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  // === 绘制粒子、魔法波、传送漩涡与飘字 ===
  function drawEffects() {
    // 小偷传送紫烟圈
    for (const fx of teleportFx) {
      const t = 1 - fx.life / fx.maxLife;
      const sx = fx.x - cameraX;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 6 * (1 - t) + 2;
      ctx.beginPath();
      ctx.ellipse(sx, fx.y, 18 + t * 44, 34 + t * 50, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 公主魔法棒射出的彩虹星光波
    for (const b of magicBeams) {
      const sx = b.x - cameraX;
      ctx.save();
      ctx.translate(sx, b.y);
      ctx.fillStyle = 'rgba(255, 116, 180, 0.35)';
      ctx.beginPath();
      ctx.ellipse(18, 0, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd147';
      ctx.strokeStyle = '#ff3d92';
      ctx.lineWidth = 2;
      drawStar(0, 0, 5, 16, 7.5);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      const sx = p.x - cameraX;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.translate(sx, p.y);
      if (p.shape === 'rect') {
        ctx.rotate(worldTime * 8 + p.x);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      } else if (p.shape === 'star') {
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
      ctx.strokeText(ft.text, ft.x - cameraX, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x - cameraX, ft.y);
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
  let lastFrame = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    if (mode === 'playing') {
      updatePlaying(dt);
    }
    updateEffects(dt);

    ctx.save();
    if (screenShake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * screenShake,
        (Math.random() - 0.5) * screenShake * 0.7
      );
    }

    drawSkyAndScenery();
    drawPalace();
    drawGems();
    drawHearts();
    drawObstacles();
    drawThief();
    drawPrincess();
    drawEffects();

    // 若刚开局 1.2 秒，屏幕上方温和提醒“公主先跑！”
    if (mode === 'playing' && elapsed < 1.35) {
      const a = Math.min(1, (1.35 - elapsed) * 1.4);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#f2549b';
      ctx.lineWidth = 3;
      roundRect(width / 2 - 140, 26, 280, 44, 22, true, true);
      ctx.fillStyle = '#d93b83';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('公主先出发！快按住「前进」', width / 2, 48);
      ctx.restore();
    }

    ctx.restore();
    requestAnimationFrame(frame);
  }

  // === 键盘与多点触控按钮绑定（支持边按住前进边跳跃/下蹲/魔法） ===
  function bindHoldButton(btn, keyName) {
    const heldPointers = new Set();
    const press = (e) => {
      e.preventDefault();
      sfx.unlock();
      if (btn.setPointerCapture) {
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {}
      }
      heldPointers.add(e.pointerId);
      if (keyName === 'jump') {
        triggerJump();
      } else {
        input[keyName] = true;
      }
      btn.classList.add('active');
    };
    const release = (e) => {
      e.preventDefault();
      heldPointers.delete(e.pointerId);
      if (heldPointers.size === 0) {
        if (keyName !== 'jump') {
          input[keyName] = false;
        }
        btn.classList.remove('active');
      }
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
  }

  bindHoldButton(btnBackward, 'backward');
  bindHoldButton(btnForward, 'forward');
  bindHoldButton(btnDuck, 'duck');
  bindHoldButton(btnJump, 'jump');
  btnMagic.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerMagic();
    btnMagic.classList.add('active');
  });
  btnMagic.addEventListener('pointerup', () => btnMagic.classList.remove('active'));
  btnMagic.addEventListener('pointercancel', () => btnMagic.classList.remove('active'));
  btnMagic.addEventListener('pointerleave', () => btnMagic.classList.remove('active'));

  // === 移动端虚拟摇杆控制器（左右平滑移动 + 下拉下蹲） ===
  const joystickZone = document.getElementById('joystickZone');
  const joystickBase = document.getElementById('joystickBase');
  const joystickKnob = document.getElementById('joystickKnob');
  if (joystickZone && joystickBase && joystickKnob) {
    let joyPointerId = null;
    let joyCenterX = 0;
    let joyCenterY = 0;
    let joyMaxR = 38;

    const resetJoystick = () => {
      joyPointerId = null;
      input.joyX = 0;
      input.joyDuck = false;
      joystickKnob.style.transform = 'translate3d(0px, 0px, 0)';
      joystickBase.classList.remove('active', 'dir-left', 'dir-right', 'dir-down');
    };

    const updateJoystick = (clientX, clientY) => {
      const dx = clientX - joyCenterX;
      const dy = clientY - joyCenterY;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, joyMaxR);
      const ang = Math.atan2(dy, dx);
      const kx = Math.cos(ang) * clamped;
      const ky = Math.sin(ang) * clamped;
      joystickKnob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;

      const normX = kx / joyMaxR;
      const normY = ky / joyMaxR;
      const deadzone = 0.16;

      if (Math.abs(normX) > deadzone) {
        const mag = Math.min(1, (Math.abs(normX) - deadzone) / (0.58 - deadzone));
        input.joyX = Math.sign(normX) * (0.35 + mag * 0.65);
      } else {
        input.joyX = 0;
      }

      const wantsDuck = normY > 0.5 && normY > Math.abs(normX) * 0.72;
      input.joyDuck = wantsDuck;

      joystickBase.classList.toggle('dir-left', input.joyX < -0.05 && !wantsDuck);
      joystickBase.classList.toggle('dir-right', input.joyX > 0.05 && !wantsDuck);
      joystickBase.classList.toggle('dir-down', wantsDuck);
    };

    joystickZone.addEventListener('pointerdown', (e) => {
      if (joyPointerId !== null) return;
      e.preventDefault();
      sfx.unlock();
      joyPointerId = e.pointerId;
      if (joystickZone.setPointerCapture) {
        try {
          joystickZone.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      const rect = joystickBase.getBoundingClientRect();
      joyCenterX = rect.left + rect.width / 2;
      joyCenterY = rect.top + rect.height / 2;
      joyMaxR = Math.max(30, rect.width * 0.34);
      joystickBase.classList.add('active');
      updateJoystick(e.clientX, e.clientY);
    });

    joystickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      updateJoystick(e.clientX, e.clientY);
    });

    const releaseJoy = (e) => {
      if (e.pointerId !== undefined && e.pointerId !== joyPointerId) return;
      resetJoystick();
    };
    joystickZone.addEventListener('pointerup', releaseJoy);
    joystickZone.addEventListener('pointercancel', releaseJoy);
    joystickZone.addEventListener('lostpointercapture', releaseJoy);
    joystickZone.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('blur', resetJoystick);
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      input.forward = true;
      btnForward.classList.add('active');
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      input.backward = true;
      btnBackward.classList.add('active');
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      input.duck = true;
      btnDuck.classList.add('active');
      e.preventDefault();
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      if (!e.repeat) {
        if (mode === 'title') {
          sfx.unlock();
          loadLevel(currentLevelIdx, true);
        } else {
          triggerJump();
        }
      }
      btnJump.classList.add('active');
      e.preventDefault();
    } else if (e.code === 'KeyE' || e.code === 'KeyJ' || e.code === 'KeyF') {
      if (!e.repeat && mode === 'playing') {
        triggerMagic();
      }
      btnMagic.classList.add('active');
      e.preventDefault();
    } else if (e.code === 'KeyR' && mode !== 'title') {
      loadLevel(currentLevelIdx, true);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      input.forward = false;
      btnForward.classList.remove('active');
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      input.backward = false;
      btnBackward.classList.remove('active');
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      input.duck = false;
      btnDuck.classList.remove('active');
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      btnJump.classList.remove('active');
    } else if (e.code === 'KeyE' || e.code === 'KeyJ' || e.code === 'KeyF') {
      btnMagic.classList.remove('active');
    }
  });

  autoRunCheck.addEventListener('change', () => {
    input.autoRun = autoRunCheck.checked;
  });

  soundBtn.addEventListener('click', () => {
    sfx.unlock();
    sfx.toggleMute();
  });

  menuBtn.addEventListener('click', () => {
    sfx.unlock();
    mode = 'title';
    endOverlay.classList.add('hidden');
    renderLevelSelect();
    startOverlay.classList.remove('hidden');
  });

  restartBtn.addEventListener('click', () => {
    sfx.unlock();
    loadLevel(currentLevelIdx, true);
  });

  startBtn.addEventListener('click', () => {
    sfx.unlock();
    loadLevel(currentLevelIdx, true);
  });

  nextBtn.addEventListener('click', () => {
    sfx.unlock();
    if (currentLevelIdx < LEVELS.length - 1) {
      loadLevel(currentLevelIdx + 1, true);
    }
  });

  retryBtn.addEventListener('click', () => {
    sfx.unlock();
    if (mode === 'won' && currentLevelIdx === LEVELS.length - 1) {
      loadLevel(0, true);
    } else {
      loadLevel(currentLevelIdx, true);
    }
  });

  // === 初始化并启动 ===
  initAmbient();
  resize();
  renderLevelSelect();
  loadLevel(0, false);
  requestAnimationFrame(frame);
})();
