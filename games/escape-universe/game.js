(() => {
  'use strict';

  // === DOM 元素 ===
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const levelLabel = document.getElementById('levelLabel');
  const hpPill = document.getElementById('hpPill');
  const hpFill = document.getElementById('hpFill');
  const hpText = document.getElementById('hpText');
  const starCountEl = document.getElementById('starCount');
  const progressFill = document.getElementById('progressFill');
  const monsterMarker = document.getElementById('monsterMarker');
  const astroMarker = document.getElementById('astroMarker');
  const shieldPill = document.getElementById('shieldPill');
  const shieldIcons = document.getElementById('shieldIcons');
  const monsterStatus = document.getElementById('monsterStatus');
  const menuBtn = document.getElementById('menuBtn');
  const bgmBtn = document.getElementById('bgmBtn');
  const bgmPicker = document.getElementById('bgmPicker');
  const soundBtn = document.getElementById('soundBtn');
  const restartBtn = document.getElementById('restartBtn');
  const startOverlay = document.getElementById('startOverlay');
  const levelSelect = document.getElementById('levelSelect');
  const startBtn = document.getElementById('startBtn');
  const endOverlay = document.getElementById('endOverlay');
  const endEmoji = document.getElementById('endEmoji');
  const endTitle = document.getElementById('endTitle');
  const endDesc = document.getElementById('endDesc');
  const endStars = document.getElementById('endStars');
  const endTime = document.getElementById('endTime');
  const endFreezes = document.getElementById('endFreezes');
  const nextBtn = document.getElementById('nextBtn');
  const retryBtn = document.getElementById('retryBtn');

  const btnBackward = document.getElementById('btnBackward');
  const btnForward = document.getElementById('btnForward');
  const btnDuck = document.getElementById('btnDuck');
  const btnJump = document.getElementById('btnJump');
  const btnFreeze = document.getElementById('btnFreeze');
  const freezeText = document.getElementById('freezeText');
  const freezeSub = document.getElementById('freezeSub');
  const btnStealth = document.getElementById('btnStealth');
  const stealthText = document.getElementById('stealthText');
  const stealthSub = document.getElementById('stealthSub');
  const btnItem = document.getElementById('btnItem');
  const itemIcon = document.getElementById('itemIcon');
  const itemText = document.getElementById('itemText');
  const itemSub = document.getElementById('itemSub');
  const autoRunCheck = document.getElementById('autoRunCheck');
  const joystickZone = document.getElementById('joystickZone');
  const joystickBase = document.getElementById('joystickBase');
  const joystickKnob = document.getElementById('joystickKnob');

  // === 核心游戏参数（严格遵循小朋友设计） ===
  const ASTRO_SPEED = 325;         // 宇航员移动速度 (px/s)
  const MONSTER_WAIT_TIME = 2.5;   // 开局怪兽苏醒倒计时 (s)
  const MONSTER_MAX_BLOCKS = 2;    // 怪兽每局最多阻挡攻击 2 次！
  const FREEZE_COOLDOWN = 4.2;     // 冰冻光线冷却时间 (s)
  const FREEZE_DURATION = 3.8;     // 怪兽被冻住的持续时间 (s)
  const STEALTH_COOLDOWN = 7.5;    // 隐身技能冷却时间 (s)
  const STEALTH_DURATION = 3.6;    // 隐身持续时间 (s)
  const MAX_HP = 100;
  const GRAVITY = 1850;            // 轻微太空低重力手感
  const JUMP_VELOCITY = -720;
  const DOUBLE_JUMP_VELOCITY = -650;
  const SPRING_VELOCITY = -980;    // 弹射跳台冲天初速度
  const BOOST_DURATION = 3.6;      // 加速道具持续时间 (s)
  const BOOST_SPEED_MULT = 1.52;   // 加速道具速度倍率
  const COYOTE_TIME = 0.14;
  const JUMP_BUFFER_TIME = 0.15;

  // === 音符 MIDI 转频率工具 ===
  const midiToHz = (n) => 440 * Math.pow(2, (n - 69) / 12);

  // === 3 首超级玛丽风格强节奏 × 逃离宇宙科幻主题曲（每首完整 8 小节 128 步，切分跳跃 + 行走弹性低音 + 反拍和弦切音） ===
  const BGM_TRACKS = [
    {
      id: 'space-mario',
      label: '🍄 1·星际马里奥',
      title: '🍄 星际马里奥（经典跳跃切分 × 太空漫步）',
      baseBpm: 144,
      leadWave: 'square',
      harmWave: 'triangle',
      kickSteps: [0, 8],
      snareSteps: [4, 12],
      hatSteps: [2, 6, 10, 14],
      stabSteps: [2, 6, 10, 14],
      // 8 小节 C 大调欢快星际切分旋律（含丰富跳音与马里奥式切分停顿！）
      leadBars: [
        [76, 0, 76, 0, 0, 76, 0, 72, 79, 0, 0, 76, 84, 0, 79, 0], // C: E-E _ E _ C | G _ _ E C6 _ G
        [77, 0, 74, 0, 0, 79, 0, 77, 74, 0, 79, 0, 83, 0, 79, 0], // G7: F-D _ G _ F | D _ G _ B _ G
        [81, 0, 76, 0, 0, 79, 0, 76, 72, 0, 74, 76, 0, 72, 69, 0], // Am: A-E _ G _ E | C _ D E _ C A
        [77, 0, 77, 0, 76, 0, 74, 0, 79, 0, 81, 0, 79, 0, 0, 0],  // F->G: F-F E-D | G _ A _ G
        [84, 0, 79, 0, 0, 76, 0, 72, 74, 0, 76, 79, 0, 81, 79, 0], // C: C6-G _ E _ C | D _ E G _ A G
        [81, 0, 84, 0, 0, 81, 0, 77, 79, 0, 76, 0, 72, 0, 76, 0], // F->C: A-C6 _ A _ F | G _ E _ C _ E
        [74, 0, 77, 0, 81, 0, 77, 0, 79, 0, 83, 0, 86, 0, 83, 0], // Dm->G7: D-F A-F | G-B D6-B
        [84, 0, 0, 79, 84, 0, 79, 0, 76, 74, 72, 0, 74, 0, 79, 0], // C->G7 回旋收尾！
      ],
      // 8 小节和声伴奏（与主旋律三度/六度辉映）
      harmBars: [
        [72, 0, 72, 0, 0, 72, 0, 67, 76, 0, 0, 72, 79, 0, 76, 0],
        [74, 0, 71, 0, 0, 74, 0, 71, 71, 0, 74, 0, 79, 0, 74, 0],
        [76, 0, 72, 0, 0, 76, 0, 72, 69, 0, 71, 72, 0, 69, 64, 0],
        [72, 0, 72, 0, 72, 0, 71, 0, 74, 0, 77, 0, 74, 0, 0, 0],
        [79, 0, 76, 0, 0, 72, 0, 67, 71, 0, 72, 76, 0, 77, 76, 0],
        [77, 0, 81, 0, 0, 77, 0, 72, 76, 0, 72, 0, 67, 0, 72, 0],
        [69, 0, 74, 0, 77, 0, 74, 0, 74, 0, 79, 0, 83, 0, 79, 0],
        [79, 0, 0, 76, 79, 0, 76, 0, 72, 71, 67, 0, 71, 0, 74, 0],
      ],
      // 8 小节弹性行走三角波贝斯（每小节 8 个八分音符，自带马里奥跳跃感！）
      bassBars: [
        [48, 55, 60, 55, 52, 55, 60, 55],
        [55, 59, 62, 59, 53, 55, 59, 55],
        [57, 60, 64, 60, 52, 57, 60, 55],
        [53, 57, 60, 57, 55, 59, 62, 59],
        [48, 52, 55, 60, 52, 55, 60, 55],
        [53, 57, 60, 57, 48, 52, 55, 52],
        [50, 53, 57, 53, 55, 59, 62, 59],
        [48, 55, 60, 52, 55, 57, 59, 55],
      ],
      // 反拍清脆切音和弦
      stabs: [
        [60, 64, 67],
        [59, 62, 67],
        [57, 60, 64],
        [57, 60, 65],
        [60, 64, 67],
        [57, 60, 65],
        [57, 62, 65],
        [59, 62, 67],
      ],
    },
    {
      id: 'galaxy-dash',
      label: '🌟 2·银河疾走',
      title: '🌟 银河疾走（无敌星疾速冲刺 × 宇宙追逃）',
      baseBpm: 156,
      leadWave: 'square',
      harmWave: 'square',
      kickSteps: [0, 6, 8, 14],
      snareSteps: [4, 12],
      hatSteps: [0, 2, 4, 6, 8, 10, 12, 14],
      stabSteps: [2, 6, 10, 14],
      // 8 小节 G 大调高能疾驰旋律（马里奥无敌星/空中竞速关那种停不下来的冲刺感！）
      leadBars: [
        [79, 0, 79, 0, 83, 0, 79, 0, 86, 0, 83, 0, 79, 83, 86, 0], // G: G-G B-G | D6-B G B D6
        [78, 0, 78, 0, 81, 0, 78, 0, 86, 0, 81, 0, 78, 81, 86, 0], // D: F#-F# A-F# | D6-A F# A D6
        [76, 0, 79, 0, 83, 0, 79, 0, 88, 0, 86, 0, 83, 0, 79, 0], // Em: E-G B-G | E6-D6 B-G
        [81, 0, 79, 0, 78, 0, 74, 0, 78, 0, 81, 0, 86, 0, 0, 0],  // D7: A-G F#-D | F#-A D6
        [84, 0, 84, 0, 83, 0, 79, 0, 84, 0, 88, 0, 86, 0, 84, 0], // C: C6-C6 B-G | C6-E6 D6-C6
        [83, 0, 79, 0, 74, 0, 79, 0, 83, 0, 86, 0, 83, 0, 79, 0], // G: B-G D-G | B-D6 B-G
        [81, 0, 84, 0, 81, 0, 79, 0, 78, 0, 81, 0, 84, 0, 81, 0], // Am->D7
        [86, 0, 0, 83, 86, 0, 83, 0, 79, 81, 83, 86, 88, 0, 86, 0], // 冲刺跃迁回旋！
      ],
      harmBars: [
        [74, 0, 74, 0, 79, 0, 74, 0, 83, 0, 79, 0, 74, 79, 83, 0],
        [74, 0, 74, 0, 78, 0, 74, 0, 81, 0, 78, 0, 74, 78, 81, 0],
        [71, 0, 76, 0, 79, 0, 76, 0, 83, 0, 79, 0, 76, 0, 71, 0],
        [78, 0, 74, 0, 74, 0, 69, 0, 74, 0, 78, 0, 81, 0, 0, 0],
        [79, 0, 79, 0, 76, 0, 72, 0, 79, 0, 84, 0, 79, 0, 76, 0],
        [79, 0, 74, 0, 71, 0, 74, 0, 79, 0, 83, 0, 79, 0, 74, 0],
        [76, 0, 79, 0, 76, 0, 72, 0, 74, 0, 78, 0, 81, 0, 78, 0],
        [83, 0, 0, 79, 83, 0, 79, 0, 74, 76, 79, 83, 84, 0, 81, 0],
      ],
      bassBars: [
        [55, 62, 59, 62, 55, 62, 67, 62],
        [50, 57, 54, 57, 50, 57, 62, 57],
        [52, 59, 55, 59, 52, 59, 64, 59],
        [50, 54, 57, 62, 57, 54, 52, 50],
        [48, 55, 52, 55, 48, 55, 60, 55],
        [55, 62, 59, 62, 55, 59, 62, 59],
        [57, 60, 64, 60, 50, 54, 57, 62],
        [55, 59, 62, 55, 50, 54, 57, 62],
      ],
      stabs: [
        [62, 67, 71],
        [62, 66, 69],
        [64, 67, 71],
        [62, 66, 69],
        [60, 64, 67],
        [62, 67, 71],
        [60, 64, 69],
        [62, 66, 69],
      ],
    },
    {
      id: 'blackhole-groove',
      label: '👾 3·黑洞探险',
      title: '👾 黑洞探险（马里奥地下关放克 × 神秘宇宙）',
      baseBpm: 138,
      leadWave: 'square',
      harmWave: 'triangle',
      kickSteps: [0, 3, 8, 10],
      snareSteps: [4, 12],
      hatSteps: [2, 6, 10, 14, 15],
      stabSteps: [2, 6, 10, 14],
      // 8 小节 A 小调放克探险（前 4 小节神秘俏皮地下关律动 + 后 4 小节星际英雄爆发！）
      leadBars: [
        [69, 0, 72, 0, 76, 0, 75, 76, 0, 72, 0, 69, 0, 0, 0, 0],  // Am 神秘放克蓝调动动机！
        [69, 0, 72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0],  // 俏皮问答句
        [65, 0, 69, 0, 72, 0, 74, 0, 76, 0, 74, 0, 72, 0, 69, 0], // F 神秘爬升
        [76, 0, 75, 0, 76, 0, 80, 0, 83, 0, 80, 0, 76, 0, 0, 0],  // E7 紧张太空转折！
        [81, 0, 81, 0, 0, 84, 0, 81, 79, 0, 76, 0, 72, 0, 76, 0], // Am 英雄副歌起飞！
        [77, 0, 77, 0, 0, 81, 0, 77, 76, 0, 72, 0, 76, 0, 79, 0], // F->C 炫酷太空滑翔
        [74, 0, 77, 0, 81, 0, 77, 0, 76, 0, 80, 0, 83, 0, 80, 0], // Dm->E7 强力推升
        [81, 0, 0, 76, 81, 0, 0, 0, 76, 75, 74, 72, 71, 0, 76, 0], // 放克回旋落回地下关！
      ],
      harmBars: [
        [57, 0, 60, 0, 64, 0, 63, 64, 0, 60, 0, 57, 0, 0, 0, 0],  // 标志性八度双声部地下关叠奏！
        [57, 0, 60, 0, 64, 0, 67, 0, 64, 0, 62, 0, 60, 0, 0, 0],
        [53, 0, 57, 0, 60, 0, 62, 0, 64, 0, 62, 0, 60, 0, 57, 0],
        [64, 0, 63, 0, 64, 0, 68, 0, 71, 0, 68, 0, 64, 0, 0, 0],
        [76, 0, 76, 0, 0, 81, 0, 76, 76, 0, 72, 0, 69, 0, 72, 0],
        [72, 0, 72, 0, 0, 77, 0, 72, 72, 0, 67, 0, 72, 0, 76, 0],
        [69, 0, 74, 0, 77, 0, 74, 0, 71, 0, 76, 0, 80, 0, 76, 0],
        [76, 0, 0, 72, 76, 0, 0, 0, 72, 71, 69, 68, 64, 0, 71, 0],
      ],
      bassBars: [
        [45, 52, 57, 52, 48, 52, 55, 52],
        [45, 52, 57, 52, 50, 52, 55, 52],
        [53, 57, 60, 57, 55, 59, 62, 59],
        [52, 56, 59, 64, 59, 56, 52, 47],
        [45, 48, 52, 57, 52, 48, 55, 52],
        [53, 57, 60, 57, 48, 52, 55, 52],
        [50, 53, 57, 53, 52, 56, 59, 64],
        [45, 52, 57, 52, 52, 55, 56, 52],
      ],
      stabs: [
        [57, 60, 64],
        [57, 60, 64],
        [57, 60, 65],
        [56, 59, 64],
        [57, 60, 64],
        [57, 60, 65],
        [57, 62, 65],
        [56, 59, 64],
      ],
    },
  ];

  // === 音效与动态科幻背景音乐合成器 (Web Audio API · 零外部依赖) ===
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmEnabled = true;
      this.trackIdx = 0;
      this.bgmBus = null;
      this.bgmFilter = null;
      this.bgmComp = null;
      this.noiseBuffer = null;
      this.bgmTimer = null;
      this.stepIdx = 0;
      this.nextNoteTime = 0;
      this.bgmMood = 'menu'; // 'menu' | 'chase' | 'safe'
      this.appliedMood = null;
      this.bgmBpm = 120;
      this.tension = 0;        // 0..1 怪兽距离紧张度
      this.boostActive = false;
      this.lastCutoff = 3600;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.initBgmNodes();
        }
      }
      if (!this.ctx) return;
      const startNow = () => {
        if (!this.bgmTimer) {
          this.startBgmLoop();
        }
        this.syncBgmGain();
        this.scheduleBgm();
      };
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(startNow).catch(() => {});
      } else {
        startNow();
      }
    }

    initBgmNodes() {
      if (!this.ctx || this.bgmBus) return;
      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.setValueAtTime(3600, this.ctx.currentTime);
      this.bgmFilter.Q.setValueAtTime(1.1, this.ctx.currentTime);

      this.bgmBus = this.ctx.createGain();
      this.bgmBus.gain.setValueAtTime(this.muted || !this.bgmEnabled ? 0.0001 : 0.76, this.ctx.currentTime);

      this.bgmComp = this.ctx.createDynamicsCompressor();
      this.bgmComp.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.bgmComp.ratio.setValueAtTime(4.5, this.ctx.currentTime);

      this.bgmFilter.connect(this.bgmBus);
      this.bgmBus.connect(this.bgmComp);
      this.bgmComp.connect(this.ctx.destination);

      // 清晰电子打击乐噪声缓冲
      const len = Math.floor(this.ctx.sampleRate * 0.14);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.32));
      }
    }

    syncBgmGain() {
      if (!this.ctx || !this.bgmBus) return;
      const target = this.muted || !this.bgmEnabled ? 0.0001 : this.bgmMood === 'menu' ? 0.62 : 0.82;
      this.bgmBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }

    getTrack() {
      return BGM_TRACKS[this.trackIdx] || BGM_TRACKS[0];
    }

    syncTrackUI() {
      const track = this.getTrack();
      if (bgmBtn) {
        bgmBtn.textContent = track.label;
      }
      if (bgmPicker) {
        bgmPicker.querySelectorAll('.bgm-choice').forEach((btn) => {
          btn.classList.toggle('selected', Number(btn.dataset.track) === this.trackIdx);
        });
      }
    }

    setDynamicParams({ mood }) {
      const track = this.getTrack();
      const moodChanged = this.bgmMood !== mood || this.appliedMood !== mood;
      this.bgmMood = mood;
      // 背景音乐保持各自曲目恒定自然的 BPM，不再随加速或距离怪异变速！
      this.bgmBpm = track.baseBpm;

      if (!this.ctx || !this.bgmFilter || !this.bgmBus) return;
      this.appliedMood = mood;
      const targetCutoff = mood === 'safe' ? 1900 : mood === 'menu' ? 4200 : 6400;

      if (moodChanged || Math.abs(targetCutoff - this.lastCutoff) > 120) {
        this.lastCutoff = targetCutoff;
        this.bgmFilter.frequency.setTargetAtTime(targetCutoff, this.ctx.currentTime, 0.18);
      }
      if (moodChanged) {
        this.syncBgmGain();
      }
    }

    setBgmMood(mood) {
      this.setDynamicParams({ mood });
    }

    toggleMute() {
      this.muted = !this.muted;
      soundBtn.textContent = this.muted ? '🔇' : '🔊';
      soundBtn.classList.toggle('muted', this.muted);
      this.syncBgmGain();
    }

    setTrack(idx) {
      if (this.muted) {
        this.toggleMute();
      }
      this.bgmEnabled = true;
      this.trackIdx = ((idx % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
      this.stepIdx = 0;
      const track = this.getTrack();
      this.bgmBpm = track.baseBpm;
      this.syncTrackUI();
      this.syncBgmGain();
      return track;
    }

    nextTrack() {
      return this.setTrack(this.trackIdx + 1);
    }

    startBgmLoop() {
      if (!this.ctx || this.bgmTimer) return;
      this.nextNoteTime = this.ctx.currentTime + 0.04;
      this.bgmTimer = window.setInterval(() => this.scheduleBgm(), 40);
    }

    scheduleBgm() {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (this.nextNoteTime < this.ctx.currentTime - 0.25) {
        this.nextNoteTime = this.ctx.currentTime + 0.04;
      }
      const lookahead = 0.18;
      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        const track = this.getTrack();
        const totalSteps = track.leadBars.length * 16;
        if (!this.muted && this.bgmEnabled) {
          this.playBgmStep(this.stepIdx % totalSteps, this.nextNoteTime);
        }
        const sixteenth = 60 / this.bgmBpm / 4;
        this.nextNoteTime += sixteenth;
        this.stepIdx = (this.stepIdx + 1) % totalSteps;
      }
    }

    playKick(t, gainAmt = 0.34, punchFreq = 175) {
      const kick = this.ctx.createOscillator();
      const kg = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(punchFreq, t);
      kick.frequency.exponentialRampToValueAtTime(48, t + 0.11);
      kg.gain.setValueAtTime(0.0001, t);
      kg.gain.linearRampToValueAtTime(gainAmt, t + 0.004);
      kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      kick.connect(kg);
      kg.connect(this.bgmFilter);
      kick.start(t);
      kick.stop(t + 0.18);

      // 轻微鼓锤敲击瞬态，让节奏在笔记本/手机扬声器里也超有弹性！
      const click = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(920, t);
      click.frequency.exponentialRampToValueAtTime(180, t + 0.018);
      cg.gain.setValueAtTime(gainAmt * 0.42, t);
      cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
      click.connect(cg);
      cg.connect(this.bgmFilter);
      click.start(t);
      click.stop(t + 0.028);
    }

    playSnare(t, gainAmt = 0.2) {
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2100, t);
        bp.Q.setValueAtTime(0.9, t);
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(gainAmt, t);
        sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        src.connect(bp);
        bp.connect(sg);
        sg.connect(this.bgmFilter);
        src.start(t);
        src.stop(t + 0.12);
      }
      const body = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(235, t);
      body.frequency.exponentialRampToValueAtTime(125, t + 0.06);
      bg.gain.setValueAtTime(gainAmt * 0.65, t);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      body.connect(bg);
      bg.connect(this.bgmFilter);
      body.start(t);
      body.stop(t + 0.085);
    }

    playHat(t, gainAmt = 0.09, open = false) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(open ? 5200 : 6800, t);
      const hg = this.ctx.createGain();
      hg.gain.setValueAtTime(gainAmt, t);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.095 : 0.042));
      src.connect(hp);
      hp.connect(hg);
      hg.connect(this.bgmFilter);
      src.start(t);
      src.stop(t + (open ? 0.11 : 0.05));
    }

    playBgmStep(step, t) {
      if (!this.bgmFilter) return;
      const track = this.getTrack();
      const bar = Math.floor(step / 16) % track.leadBars.length; // 0..7
      const beatStep = step % 16;
      const isMenu = this.bgmMood === 'menu';
      const stepSec = 60 / this.bgmBpm / 4;

      // 1) 标志性马里奥式弹性行走三角波贝斯（每拍清脆跳动，绝不糊成一片！）
      if (beatStep % 2 === 0) {
        const bassBar = track.bassBars[bar];
        const bassMidi = bassBar[Math.floor(beatStep / 2) % bassBar.length];
        if (bassMidi) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(midiToHz(bassMidi), t);
          const dur = stepSec * 1.45;
          const vol = isMenu ? 0.24 : 0.34;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(vol, t + 0.006);
          g.gain.setValueAtTime(vol * 0.85, t + dur * 0.55);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          osc.connect(g);
          g.connect(this.bgmFilter);
          osc.start(t);
          osc.stop(t + dur + 0.02);
        }
      }

      // 2) 反拍清脆切音和弦（马里奥核心跳跃律动来源：每拍 & 位置短促弹跳！）
      if (!isMenu && track.stabSteps.includes(beatStep)) {
        const chord = track.stabs[bar];
        const dur = stepSec * 0.82;
        chord.forEach((mNote) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(midiToHz(mNote), t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.068, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          osc.connect(g);
          g.connect(this.bgmFilter);
          osc.start(t);
          osc.stop(t + dur + 0.015);
        });
      }

      // 3) 双声部和声副旋律（增加任天堂红白机/星河科幻层次感）
      const harmBar = track.harmBars[bar];
      const harmMidi = harmBar ? harmBar[beatStep] : 0;
      if (harmMidi) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = track.harmWave;
        osc.frequency.setValueAtTime(midiToHz(harmMidi), t);
        const dur = stepSec * 1.3;
        const vol = (track.harmWave === 'square' ? 0.055 : 0.095) * (isMenu ? 0.72 : 1);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g);
        g.connect(this.bgmFilter);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      }

      // 4) 跳跃切分主旋律（清脆芯片脉冲波 + 太空闪耀泛音！）
      const leadBar = track.leadBars[bar];
      const leadMidi = leadBar ? leadBar[beatStep] : 0;
      if (leadMidi) {
        const freq = midiToHz(leadMidi);
        const dur = stepSec * 1.42;
        const vol = isMenu ? 0.088 : 0.125;

        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = track.leadWave;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.004);
        g.gain.setValueAtTime(vol * 0.78, t + dur * 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g);
        g.connect(this.bgmFilter);
        osc.start(t);
        osc.stop(t + dur + 0.02);

        // 轻盈科幻星光八度点缀
        if (!isMenu && beatStep % 4 === 0) {
          const spk = this.ctx.createOscillator();
          const sg = this.ctx.createGain();
          spk.type = 'sine';
          spk.frequency.setValueAtTime(freq * 2, t);
          sg.gain.setValueAtTime(0.0001, t);
          sg.gain.linearRampToValueAtTime(0.036, t + 0.005);
          sg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.85);
          spk.connect(sg);
          sg.connect(this.bgmFilter);
          spk.start(t);
          spk.stop(t + dur);
        }
      }

      // 5) 脆爽马里奥街机鼓组 + 第 4 / 8 小节过门加花（节奏感拉满！）
      const isFillBar = bar === 3 || bar === 7;
      if (track.kickSteps.includes(beatStep)) {
        this.playKick(t, isMenu ? 0.2 : 0.34, 178);
      }
      if (track.snareSteps.includes(beatStep) || (!isMenu && isFillBar && (beatStep === 14 || beatStep === 15))) {
        this.playSnare(t, isMenu ? 0.1 : beatStep >= 14 ? 0.16 : 0.21);
      }
      if (track.hatSteps.includes(beatStep)) {
        const openHat = beatStep === 6 || beatStep === 14;
        this.playHat(t, isMenu ? 0.045 : openHat ? 0.095 : 0.068, openHat);
      }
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
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    jump(isDouble = false, altitudeTier = 0) {
      // 超级玛丽式清脆弹性跳跃音效！
      const lift = 1 + Math.min(3, altitudeTier) * 0.08;
      if (isDouble) {
        this.tone(360 * lift, 960 * lift, 0.14, 'square', 0.08);
        this.tone(540 * lift, 1280 * lift, 0.13, 'triangle', 0.11, 0.02);
      } else {
        this.tone(240 * lift, 660 * lift, 0.13, 'square', 0.085);
        this.tone(360 * lift, 820 * lift, 0.11, 'triangle', 0.1, 0.015);
      }
    }

    skyBounce() {
      // 弹簧跳台弹性冲天音效
      this.tone(280, 980, 0.16, 'square', 0.085);
      this.tone(420, 1480, 0.2, 'triangle', 0.11, 0.03);
      this.tone(880, 1760, 0.18, 'sine', 0.09, 0.07);
    }

    speedBoost() {
      // 无敌星冲刺式快速上行芯片音阶
      [72, 76, 79, 84, 88].forEach((m, i) => {
        const f = midiToHz(m);
        this.tone(f, f * 1.03, 0.11, 'square', 0.075, i * 0.04);
      });
    }

    chestOpen() {
      // 超级玛丽吃蘑菇/开宝箱式经典欢快上行爬音！
      [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => {
        const f = midiToHz(m);
        this.tone(f, f, 0.09, 'square', 0.075, i * 0.042);
        this.tone(f * 0.5, f * 0.5, 0.09, 'triangle', 0.08, i * 0.042);
      });
    }

    platCrack() {
      this.tone(midiToHz(79), midiToHz(74), 0.09, 'square', 0.065);
      this.tone(midiToHz(84), midiToHz(79), 0.08, 'triangle', 0.07, 0.035);
    }

    platVanish() {
      this.tone(midiToHz(76), midiToHz(60), 0.16, 'triangle', 0.1);
      this.tone(midiToHz(83), midiToHz(64), 0.14, 'sine', 0.07, 0.025);
    }

    itemPickup() {
      [72, 76, 79, 84].forEach((m, i) => {
        const f = midiToHz(m);
        this.tone(f, f, 0.1, 'square', 0.07, i * 0.045);
      });
    }

    itemUse() {
      [67, 72, 76, 79, 84].forEach((m, i) => {
        const f = midiToHz(m);
        this.tone(f, f * 1.04, 0.13, 'triangle', 0.11, i * 0.038);
      });
    }

    bombBlast() {
      this.tone(180, 48, 0.34, 'sawtooth', 0.15);
      this.tone(420, 110, 0.26, 'square', 0.1, 0.03);
      this.tone(880, 260, 0.22, 'sine', 0.09, 0.06);
    }

    duck() {
      this.tone(320, 170, 0.08, 'triangle', 0.09);
    }

    star() {
      // 经典马里奥吃金币式清脆双音叮当（B5 -> E6）！
      this.tone(midiToHz(83), midiToHz(83), 0.075, 'square', 0.085);
      this.tone(midiToHz(88), midiToHz(88), 0.22, 'square', 0.085, 0.068);
      this.tone(midiToHz(88), midiToHz(88), 0.22, 'triangle', 0.09, 0.068);
    }

    warpPipe(entering = true) {
      // 经典马里奥钻水管“嘟-嘟-嘟”三连滑音！
      const start = entering ? 620 : 280;
      const end = entering ? 240 : 660;
      for (let i = 0; i < 3; i++) {
        this.tone(start, end, 0.095, 'square', 0.095, i * 0.11);
        this.tone(start * 0.75, end * 0.75, 0.095, 'triangle', 0.09, i * 0.11);
      }
    }

    heal() {
      this.tone(523, 659, 0.12, 'sine', 0.12);
      this.tone(659, 880, 0.16, 'triangle', 0.11, 0.08);
      this.tone(880, 1046, 0.2, 'sine', 0.1, 0.16);
    }

    battery() {
      this.tone(600, 1200, 0.12, 'triangle', 0.11);
      this.tone(900, 1600, 0.15, 'sine', 0.1, 0.07);
    }

    planetSafe() {
      this.tone(523, 784, 0.14, 'sine', 0.1);
      this.tone(784, 1046, 0.2, 'triangle', 0.09, 0.07);
    }

    freezeShoot() {
      this.tone(1280, 520, 0.18, 'sine', 0.12);
      this.tone(1680, 860, 0.16, 'triangle', 0.09, 0.03);
    }

    freezeHit() {
      const notes = [1046, 1318, 1568, 2093];
      notes.forEach((n, i) => {
        this.tone(n, n * 0.98, 0.22, 'triangle', 0.1, i * 0.04);
      });
    }

    monsterBlock() {
      this.tone(240, 520, 0.14, 'sawtooth', 0.11);
      this.tone(640, 320, 0.22, 'square', 0.09, 0.05);
      this.tone(880, 440, 0.18, 'triangle', 0.08, 0.1);
    }

    stealthOn() {
      this.tone(720, 1180, 0.22, 'sine', 0.1);
      this.tone(540, 960, 0.26, 'triangle', 0.08, 0.06);
    }

    hit() {
      this.tone(220, 80, 0.2, 'sawtooth', 0.12);
      this.tone(150, 65, 0.22, 'square', 0.07, 0.03);
    }

    portalWin() {
      const notes = [523, 659, 784, 1046, 1318, 1568];
      notes.forEach((n, i) => {
        this.tone(n, n * 1.03, i === notes.length - 1 ? 0.55 : 0.16, 'triangle', 0.13, i * 0.09);
      });
    }

    lose() {
      const notes = [420, 360, 300, 210];
      notes.forEach((n, i) => {
        this.tone(n, n * 0.92, 0.24, 'sawtooth', 0.09, i * 0.12);
      });
    }
  }

  const sfx = new SoundFX();

  // === 4 种宇航员可拾取并主动使用的星际道具 ===
  const USABLE_ITEMS = {
    shield: {
      id: 'shield',
      emoji: '🛡️',
      shortName: '护盾',
      name: '能量护盾',
      color: '#38bdf8',
      duration: 6.5,
    },
    magnet: {
      id: 'magnet',
      emoji: '🧲',
      shortName: '磁铁',
      name: '星际磁铁',
      color: '#f472b6',
      duration: 7.5,
    },
    jetpack: {
      id: 'jetpack',
      emoji: '🚀',
      shortName: '火箭',
      name: '超级火箭',
      color: '#fde047',
      duration: 5.5,
    },
    bomb: {
      id: 'bomb',
      emoji: '💣',
      shortName: '星雷',
      name: '震荡星雷',
      color: '#fb923c',
      duration: 0,
    },
  };
  const USABLE_ITEM_KEYS = Object.keys(USABLE_ITEMS);

  // === 6 套炫酷太空换装（触碰随机宝箱可换装！） ===
  const ASTRO_OUTFITS = [
    {
      id: 'classic',
      name: '经典星际白',
      body: '#f8fafc',
      stroke: '#94a3b8',
      leg: '#e2e8f0',
      boot: '#38bdf8',
      helmet: '#ffffff',
      helmetStroke: '#bae6fd',
      visorA: '#0f172a',
      visorB: '#38bdf8',
      pack: '#cbd5e1',
      packTrim: '#0284c7',
      chest: '#0ea5e9',
      accent: '#fde047',
      accessory: 'antenna',
    },
    {
      id: 'princess',
      name: '粉晶公主装',
      body: '#fbcfe8',
      stroke: '#f472b6',
      leg: '#f9a8d4',
      boot: '#ec4899',
      helmet: '#fdf2f8',
      helmetStroke: '#f472b6',
      visorA: '#500724',
      visorB: '#f472b6',
      pack: '#f9a8d4',
      packTrim: '#db2777',
      chest: '#ec4899',
      accent: '#fde047',
      accessory: 'crown',
    },
    {
      id: 'golden',
      name: '黄金战甲装',
      body: '#fef08a',
      stroke: '#d97706',
      leg: '#facc15',
      boot: '#ea580c',
      helmet: '#fde047',
      helmetStroke: '#f59e0b',
      visorA: '#451a03',
      visorB: '#fbbf24',
      pack: '#f59e0b',
      packTrim: '#dc2626',
      chest: '#ef4444',
      accent: '#ffffff',
      accessory: 'cape',
    },
    {
      id: 'cyber',
      name: '赛博霓虹装',
      body: '#1e1b4b',
      stroke: '#22d3ee',
      leg: '#312e81',
      boot: '#22d3ee',
      helmet: '#0f172a',
      helmetStroke: '#22d3ee',
      visorA: '#020617',
      visorB: '#e879f9',
      pack: '#4c1d95',
      packTrim: '#22d3ee',
      chest: '#06b6d4',
      accent: '#e879f9',
      accessory: 'catEars',
    },
    {
      id: 'emerald',
      name: '翡翠机甲装',
      body: '#a7f3d0',
      stroke: '#059669',
      leg: '#6ee7b7',
      boot: '#047857',
      helmet: '#d1fae5',
      helmetStroke: '#34d399',
      visorA: '#022c22',
      visorB: '#34d399',
      pack: '#10b981',
      packTrim: '#065f46',
      chest: '#059669',
      accent: '#fde047',
      accessory: 'antenna',
    },
    {
      id: 'rainbow',
      name: '彩虹星云装',
      body: 'rainbow',
      stroke: '#a78bfa',
      leg: '#c084fc',
      boot: '#f472b6',
      helmet: '#faf5ff',
      helmetStroke: '#a78bfa',
      visorA: '#1e1b4b',
      visorB: '#38bdf8',
      pack: '#f472b6',
      packTrim: '#38bdf8',
      chest: '#a855f7',
      accent: '#fde047',
      accessory: 'starHalo',
    },
  ];

  // === 6 种全新宇宙追击怪兽家族（外观与特技各不相同！） ===
  const MONSTER_SPECIES = [
    {
      id: 'purple',
      name: '三眼紫星怪',
      emoji: '👾',
      speedMult: 1.0,
      trait: 'classic',
      accent: '#e879f9',
      desc: '经典三眼紫星怪',
    },
    {
      id: 'lava',
      name: '熔岩独眼龙',
      emoji: '🔥',
      speedMult: 1.02,
      trait: 'dash',
      accent: '#fb923c',
      desc: '定期喷火加速冲刺',
    },
    {
      id: 'octo',
      name: '深空章鱼王',
      emoji: '🐙',
      speedMult: 1.01,
      trait: 'float',
      accent: '#22d3ee',
      desc: '挥舞触手悬浮游动',
    },
    {
      id: 'mecha',
      name: '钢铁机甲怪',
      emoji: '🤖',
      speedMult: 1.03,
      trait: 'dash',
      accent: '#f43f5e',
      desc: '喷气推进强力冲锋',
    },
    {
      id: 'phantom',
      name: '幽灵幻影怪',
      emoji: '👻',
      speedMult: 0.99,
      trait: 'blink',
      accent: '#34d399',
      desc: '定期闪烁瞬移逼近',
    },
    {
      id: 'dragon',
      name: '暗黑星际巨龙',
      emoji: '🐉',
      speedMult: 1.05,
      trait: 'fly',
      accent: '#facc15',
      desc: '振翅低飞高速追击',
    },
  ];

  // === 10 个难度递进的随机宇宙星域关卡 ===
  const PLANET_PALETTES = [
    { colorA: '#60a5fa', colorB: '#1d4ed8', ringColor: '#fde047', label: '蓝星安全区' },
    { colorA: '#f472b6', colorB: '#9d174d', ringColor: '#fbcfe8', label: '糖果星安全区' },
    { colorA: '#34d399', colorB: '#047857', ringColor: '#a7f3d0', label: '翡翠星安全区' },
    { colorA: '#fbbf24', colorB: '#b45309', ringColor: '#fef08a', label: '土星安全区' },
    { colorA: '#c084fc', colorB: '#6d28d9', ringColor: '#f0abfc', label: '幻紫星安全区' },
    { colorA: '#67e8f9', colorB: '#0284c7', ringColor: '#e0f2fe', label: '冰晶星安全区' },
    { colorA: '#fb7185', colorB: '#be123c', ringColor: '#fecdd3', label: '炽红星安全区' },
  ];

  const LEVELS = [
    {
      name: '第 1 关 · 月球基地',
      shortName: '月球基地',
      stars: 1,
      length: 8200,
      monsterSpeed: 215,
      waitTime: 2.5,
      density: 0.96,
      comboChance: 0.18,
      movingChance: 0.15,
      damageBase: 18,
      skyTop: '#060a1f',
      skyMid: '#131d4a',
      skyBottom: '#1e2f6e',
      nebulaA: 'rgba(56, 189, 248, 0.20)',
      nebulaB: 'rgba(167, 139, 250, 0.18)',
      groundTop: '#566494',
      groundBottom: '#2d375c',
      railColor: '#38bdf8',
      portalColor: '#22d3ee',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 2 关 · 彩霞星云',
      shortName: '彩霞星云',
      stars: 2,
      length: 9400,
      monsterSpeed: 232,
      waitTime: 2.4,
      density: 1.08,
      comboChance: 0.26,
      movingChance: 0.25,
      damageBase: 18,
      skyTop: '#16082c',
      skyMid: '#311259',
      skyBottom: '#5a1e69',
      nebulaA: 'rgba(244, 114, 182, 0.25)',
      nebulaB: 'rgba(56, 189, 248, 0.18)',
      groundTop: '#6c5694',
      groundBottom: '#3c2a5e',
      railColor: '#f472b6',
      portalColor: '#c084fc',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 3 关 · 冰晶行星',
      shortName: '冰晶行星',
      stars: 3,
      length: 10600,
      monsterSpeed: 246,
      waitTime: 2.3,
      density: 1.18,
      comboChance: 0.34,
      movingChance: 0.34,
      damageBase: 20,
      skyTop: '#031526',
      skyMid: '#093454',
      skyBottom: '#105975',
      nebulaA: 'rgba(103, 232, 249, 0.24)',
      nebulaB: 'rgba(52, 211, 153, 0.20)',
      groundTop: '#4c86a8',
      groundBottom: '#234c69',
      railColor: '#67e8f9',
      portalColor: '#34d399',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 4 关 · 熔岩黑洞',
      shortName: '熔岩黑洞',
      stars: 4,
      length: 11800,
      monsterSpeed: 258,
      waitTime: 2.2,
      density: 1.28,
      comboChance: 0.42,
      movingChance: 0.42,
      damageBase: 20,
      skyTop: '#1c0714',
      skyMid: '#431126',
      skyBottom: '#6b1d2b',
      nebulaA: 'rgba(251, 146, 60, 0.24)',
      nebulaB: 'rgba(244, 63, 94, 0.22)',
      groundTop: '#7a4554',
      groundBottom: '#42202c',
      railColor: '#fb923c',
      portalColor: '#f472b6',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 5 关 · 时空裂隙',
      shortName: '时空裂隙',
      stars: 5,
      length: 13000,
      monsterSpeed: 268,
      waitTime: 2.1,
      density: 1.38,
      comboChance: 0.48,
      movingChance: 0.48,
      damageBase: 22,
      skyTop: '#05051a',
      skyMid: '#18104a',
      skyBottom: '#2d136b',
      nebulaA: 'rgba(139, 92, 246, 0.28)',
      nebulaB: 'rgba(34, 211, 238, 0.24)',
      groundTop: '#5b52a3',
      groundBottom: '#2b2459',
      railColor: '#a78bfa',
      portalColor: '#38bdf8',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 6 关 · 陨石风暴',
      shortName: '陨石风暴',
      stars: 6,
      length: 14000,
      monsterSpeed: 276,
      waitTime: 2.0,
      density: 1.46,
      comboChance: 0.54,
      movingChance: 0.54,
      damageBase: 22,
      skyTop: '#1a0f08',
      skyMid: '#3d2110',
      skyBottom: '#693418',
      nebulaA: 'rgba(251, 191, 36, 0.24)',
      nebulaB: 'rgba(249, 115, 22, 0.22)',
      groundTop: '#8c5a3c',
      groundBottom: '#4a2b19',
      railColor: '#fbbf24',
      portalColor: '#fb923c',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 7 关 · 暗物质峡谷',
      shortName: '暗物质谷',
      stars: 7,
      length: 15000,
      monsterSpeed: 284,
      waitTime: 1.9,
      density: 1.54,
      comboChance: 0.6,
      movingChance: 0.6,
      damageBase: 24,
      skyTop: '#090314',
      skyMid: '#1e0b3b',
      skyBottom: '#3b1266',
      nebulaA: 'rgba(192, 132, 252, 0.26)',
      nebulaB: 'rgba(99, 102, 241, 0.24)',
      groundTop: '#553c8b',
      groundBottom: '#251847',
      railColor: '#e879f9',
      portalColor: '#a855f7',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 8 关 · 超新星爆发',
      shortName: '超新星爆',
      stars: 8,
      length: 16000,
      monsterSpeed: 291,
      waitTime: 1.85,
      density: 1.62,
      comboChance: 0.66,
      movingChance: 0.66,
      damageBase: 24,
      skyTop: '#240710',
      skyMid: '#5c1220',
      skyBottom: '#9a2824',
      nebulaA: 'rgba(253, 224, 71, 0.26)',
      nebulaB: 'rgba(244, 63, 94, 0.28)',
      groundTop: '#9c4a4a',
      groundBottom: '#4f1e22',
      railColor: '#fde047',
      portalColor: '#fb7185',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 9 关 · 银河迷宫',
      shortName: '银河迷宫',
      stars: 9,
      length: 17000,
      monsterSpeed: 298,
      waitTime: 1.8,
      density: 1.7,
      comboChance: 0.72,
      movingChance: 0.72,
      damageBase: 25,
      skyTop: '#02121f',
      skyMid: '#072f4a',
      skyBottom: '#134e6f',
      nebulaA: 'rgba(45, 212, 191, 0.26)',
      nebulaB: 'rgba(56, 189, 248, 0.26)',
      groundTop: '#367588',
      groundBottom: '#183d4d',
      railColor: '#2dd4bf',
      portalColor: '#67e8f9',
      planets: [],
      platforms: [],
      obstacles: [],
    },
    {
      name: '第 10 关 · 终极黑洞',
      shortName: '终极黑洞',
      stars: 10,
      length: 18400,
      monsterSpeed: 305,
      waitTime: 1.7,
      density: 1.78,
      comboChance: 0.78,
      movingChance: 0.78,
      damageBase: 26,
      skyTop: '#03010a',
      skyMid: '#180733',
      skyBottom: '#3e0e4e',
      nebulaA: 'rgba(244, 114, 182, 0.30)',
      nebulaB: 'rgba(34, 211, 238, 0.30)',
      groundTop: '#4c3575',
      groundBottom: '#1c1033',
      railColor: '#f472b6',
      portalColor: '#22d3ee',
      planets: [],
      platforms: [],
      obstacles: [],
    },
  ];

  // === 强随机关卡生成器（每局都会生成全新的安全星球与高难障碍组合！） ===
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function makeSingleObstacle(x, idx, level, forceCategory = null) {
    const groundTypes =
      idx >= 2
        ? ['meteor', 'laserLow', 'laserTall', 'blackhole', 'comet', 'slimeMob', 'orbMob']
        : ['meteor', 'laserLow', 'blackhole', 'comet', 'slimeMob', 'orbMob'];
    const airTypes = ['ufo', 'beam'];
    let type;
    if (forceCategory === 'ground') {
      type = pickRandom(groundTypes);
    } else if (forceCategory === 'air') {
      type = pickRandom(airTypes);
    } else {
      const pool = [...groundTypes, ...airTypes, ...(idx >= 4 ? ['comet', 'laserTall', 'ufo', 'slimeMob', 'orbMob'] : [])];
      type = pickRandom(pool);
    }

    if (type === 'slimeMob' || type === 'orbMob') {
      const patrolAmp = Math.round(randRange(42, 84));
      const patrolSpd = randRange(2.4, 3.8);
      return {
        type,
        x,
        baseX: x,
        w: 48,
        h: type === 'slimeMob' ? 46 : 56,
        patrolAmp,
        patrolSpd,
        patrolPhase: Math.random() * Math.PI * 2,
      };
    }

    if (type === 'meteor') {
      const w = Math.round(randRange(50, 68));
      const h = Math.round(randRange(50, 68));
      return { type, x, w, h };
    }
    if (type === 'laserLow') {
      return { type, x, w: Math.round(randRange(42, 50)), h: Math.round(randRange(62, 78)) };
    }
    if (type === 'laserTall') {
      return { type, x, w: Math.round(randRange(44, 54)), h: Math.round(randRange(96, 114)) };
    }
    if (type === 'blackhole') {
      return { type, x, w: Math.round(randRange(92, 128)), h: 20 };
    }
    if (type === 'comet') {
      const speedX = Math.round(randRange(125 + idx * 14, 185 + idx * 18));
      return { type, x, startX: x, w: 54, h: 48, speedX, activated: false };
    }
    if (type === 'ufo') {
      const isMoving = Math.random() < level.movingChance;
      const patrolAmp = isMoving ? Math.round(randRange(48, 92)) : 0;
      const patrolSpd = isMoving ? randRange(2.1, 3.4) : 0;
      const swoopSpeed = isMoving && idx >= 3 && Math.random() < 0.45 ? Math.round(randRange(75, 130)) : 0;
      return {
        type,
        x,
        baseX: x,
        w: Math.round(randRange(94, 114)),
        bottomY: Math.round(randRange(60, 68)),
        patrolAmp,
        patrolSpd,
        patrolPhase: Math.random() * Math.PI * 2,
        swoopSpeed,
      };
    }
    // beam
    return {
      type: 'beam',
      x,
      w: Math.round(randRange(122, 162)),
      bottomY: Math.round(randRange(59, 66)),
    };
  }

  function generateLevelContent(level, idx) {
    // 1. 随机生成安全星球（数量、间距、高度、大小、颜色每局都不同！）
    const planets = [];
    let px = Math.round(randRange(960, 1280));
    while (px < level.length - 680) {
      const pal = pickRandom(PLANET_PALETTES);
      planets.push({
        x: px,
        yOffset: Math.round(randRange(128, 174)),
        r: Math.round(randRange(48, 60)),
        colorA: pal.colorA,
        colorB: pal.colorB,
        ring: Math.random() < 0.55,
        ringColor: pal.ringColor,
        label: pal.label,
      });
      px += Math.round(randRange(1120, 1520));
    }

    // 2. 随机生成密集而公平的障碍序列 + 随机连招！
    const obstacles = [];
    const baseGapMin = Math.max(245, 365 - idx * 14);
    const baseGapMax = Math.max(335, 510 - idx * 19);
    let cursor = Math.round(randRange(520, 650));

    while (cursor < level.length - 400) {
      // 稍微避开星球正下方的起跳区域，防止体验卡顿
      const tooCloseToPlanet = planets.find((p) => Math.abs(p.x - cursor) < 105);
      if (tooCloseToPlanet) {
        cursor = tooCloseToPlanet.x + 150 + Math.round(randRange(20, 70));
        continue;
      }

      const first = makeSingleObstacle(cursor, idx, level);
      obstacles.push(first);

      // 根据关卡难度随机触发连招（双连跳 / 跳接蹲 / 蹲接跳）！
      const isCombo = Math.random() < level.comboChance && cursor < level.length - 740;
      if (isCombo) {
        const firstIsAir = first.type === 'ufo' || first.type === 'beam';
        const comboType = Math.random();
        let nextCat = 'ground';
        let comboGap = Math.round(randRange(245, 305));
        if (firstIsAir) {
          // 蹲接跳
          nextCat = 'ground';
          comboGap = Math.round(randRange(225, 285));
        } else if (comboType < 0.52) {
          // 跳接蹲
          nextCat = 'air';
          comboGap = Math.round(randRange(270, 325));
        } else {
          // 双连跳
          nextCat = 'ground';
          comboGap = Math.round(randRange(255, 315));
        }
        const secondX = cursor + comboGap;
        const hitsPlanet = planets.some((p) => Math.abs(p.x - secondX) < 105);
        if (!hitsPlanet && secondX < level.length - 380) {
          const second = makeSingleObstacle(secondX, idx, level, nextCat);
          obstacles.push(second);
          cursor = secondX;
        }
      }

      cursor += Math.round(randRange(baseGapMin, baseGapMax));
    }

    // 3. 随机错开生成多层天空星光浮台、弹射跳台与空中巡逻小怪！
    const platforms = [];
    const skyMonsters = [];
    const tryAddPlatform = (x, yOffset, w, tier, kind = 'normal') => {
      if (x < 360 || x > level.length - 360) return null;
      if (planets.some((p) => Math.abs(p.x - x) < 130 && Math.abs(p.yOffset - yOffset) < 120)) {
        return null;
      }
      if (platforms.some((ep) => Math.abs(ep.x - x) < (ep.w + w) * 0.48 && Math.abs(ep.yOffset - yOffset) < 76)) {
        return null;
      }
      const plat = {
        x: Math.round(x),
        yOffset: Math.round(yOffset),
        w: Math.round(w),
        tier,
        kind,
        state: 'solid', // 'solid' | 'shaking' | 'gone'
        vanishTimer: 0,
        vanishMax: 0.88,
        respawnTimer: 0,
        fadeIn: 1,
      };
      platforms.push(plat);
      return plat;
    };

    let sx = Math.round(randRange(450, 620));
    while (sx < level.length - 540) {
      const collidesPlanet = planets.some((p) => Math.abs(p.x - sx) < 155);
      if (collidesPlanet) {
        sx += Math.round(randRange(200, 300));
        continue;
      }

      // 随机挑选 3 种“错开式”高空平台布局，告别整齐台阶！
      const layoutMode = pickRandom(['zigzag', 'wave', 'split']);
      let maxClusterX = sx;

      if (layoutMode === 'zigzag') {
        // 模式 A：左右回旋错开（跳上去再折返跳上更高错位平台！）
        const p1 = tryAddPlatform(sx, randRange(104, 128), randRange(128, 162), 1, Math.random() < 0.28 ? 'spring' : 'normal');
        const p2X = sx + randRange(145, 215);
        const p2Y = (p1 ? p1.yOffset : 114) + randRange(98, 124);
        const p2 = tryAddPlatform(p2X, p2Y, randRange(145, 195), 2, 'normal');
        // 第三层刻意往左回错（或大幅右错），形成真正交错层次！
        const zigLeft = Math.random() < 0.55;
        const p3X = zigLeft ? p2X - randRange(135, 195) : p2X + randRange(180, 255);
        const p3Y = p2Y + randRange(104, 128);
        const p3 = tryAddPlatform(p3X, p3Y, randRange(155, 210), 3, 'normal');
        const p4X = Math.max(p2X, p3X) + randRange(165, 240);
        const p4Y = p3Y + randRange(82, 118);
        const p4 = tryAddPlatform(p4X, p4Y, randRange(160, 220), 4, 'normal');
        maxClusterX = Math.max(sx, p2 ? p2.x : sx, p3 ? p3.x : sx, p4 ? p4.x : sx);
      } else if (layoutMode === 'wave') {
        // 模式 B：高低起伏错落浮岛（1层 -> 2层 -> 3层 -> 降回2层 -> 弹射上4层！）
        const p1 = tryAddPlatform(sx, randRange(106, 132), randRange(130, 165), 1, 'normal');
        const p2X = sx + randRange(165, 235);
        const p2Y = randRange(215, 252);
        const p2 = tryAddPlatform(p2X, p2Y, randRange(145, 195), 2, Math.random() < 0.35 ? 'spring' : 'normal');
        const p3X = p2X + randRange(185, 260);
        const p3Y = randRange(335, 378);
        const p3 = tryAddPlatform(p3X, p3Y, randRange(160, 215), 3, 'normal');
        const p4X = p3X + randRange(190, 265);
        const p4Y = randRange(195, 245); // 刻意落差错开！
        const p4 = tryAddPlatform(p4X, p4Y, randRange(150, 195), 2, Math.random() < 0.5 ? 'spring' : 'normal');
        const p5X = p4X + randRange(170, 240);
        const p5Y = randRange(415, 465);
        const p5 = tryAddPlatform(p5X, p5Y, randRange(165, 225), 4, 'normal');
        maxClusterX = Math.max(sx, p2 ? p2.x : sx, p3 ? p3.x : sx, p4 ? p4.x : sx, p5 ? p5.x : sx);
      } else {
        // 模式 C：上下双线错位分岔（低空走位 + 高空捷径交错排列）
        const p1 = tryAddPlatform(sx, randRange(108, 128), randRange(118, 145), 1, Math.random() < 0.55 ? 'spring' : 'normal');
        const upperX = sx + randRange(130, 195);
        const upperY = randRange(275, 325);
        const pUp = tryAddPlatform(upperX, upperY, randRange(165, 220), 3, 'normal');
        const lowerX = upperX + randRange(115, 175);
        const lowerY = randRange(140, 178);
        const pLow = tryAddPlatform(lowerX, lowerY, randRange(150, 195), 1, 'normal');
        const highX = lowerX + randRange(155, 235);
        const highY = randRange(395, 455);
        const pHigh = tryAddPlatform(highX, highY, randRange(165, 225), 4, 'normal');
        maxClusterX = Math.max(sx, p1 ? p1.x : sx, pUp ? pUp.x : sx, pLow ? pLow.x : sx, pHigh ? pHigh.x : sx);
      }

      sx = maxClusterX + Math.round(randRange(320, 520));
    }

    // 4. 在较宽的天空平台上随机布置空中巡逻怪兽（越往后关卡出现率越高！）
    const skyMobChance = Math.min(0.68, 0.34 + idx * 0.038);
    platforms.forEach((plat) => {
      if (plat.kind !== 'normal' || plat.w < 145) return;
      if (plat.tier === 1 && plat.x < 750) return; // 开局第一个低台保持友好无怪
      if (Math.random() < skyMobChance) {
        const mobType = pickRandom(['skySlime', 'skyOrb', 'skyBat']);
        const patrolRange = Math.max(24, plat.w * 0.34);
        skyMonsters.push({
          type: mobType,
          plat,
          baseX: plat.x,
          x: plat.x,
          yOffset: plat.yOffset,
          patrolAmp: patrolRange,
          patrolSpd: randRange(1.8, 2.9),
          patrolPhase: Math.random() * Math.PI * 2,
          w: 40,
          h: mobType === 'skyBat' ? 42 : 40,
        });
      }
    });

    // 5. 生成秘境子关卡传送门 + 对应的主关卡绿水管出口（串联主关卡与子关卡！）
    const subPortals = [];
    const portalSpots = [
      Math.round(randRange(1120, 1360)),
      Math.round(level.length * randRange(0.5, 0.58)),
    ];
    portalSpots.forEach((px, pIdx) => {
      if (px > level.length - 1200) return;
      const exitX = Math.min(level.length - 440, px + Math.round(randRange(620, 760)));
      subPortals.push({
        id: pIdx,
        x: px,
        exitX,
        used: false,
      });
    });

    // 清理传送门入口和绿水管出口附近的地面障碍，确保进出顺畅不卡怪
    const cleanObstacles = obstacles.filter(
      (o) =>
        !subPortals.some(
          (sp) => Math.abs(o.x - sp.x) < 115 || Math.abs(o.x - sp.exitX) < 125
        )
    );

    level.planets = planets;
    level.platforms = platforms;
    level.skyMonsters = skyMonsters;
    level.subPortals = subPortals;
    level.obstacles = cleanObstacles;
  }

  // === 生成星空宝库子关卡（马里奥隐藏金币关风格 + 绿水管回归主关卡！） ===
  function createSubLevel(portal, idx) {
    const subLen = 1920;
    const platforms = [
      { x: 420, yOffset: 112, w: 170, tier: 1, kind: 'normal', state: 'solid', vanishTimer: 0, vanishMax: 1.2, respawnTimer: 0, fadeIn: 1 },
      { x: 690, yOffset: 210, w: 185, tier: 2, kind: 'normal', state: 'solid', vanishTimer: 0, vanishMax: 1.2, respawnTimer: 0, fadeIn: 1 },
      { x: 960, yOffset: 130, w: 140, tier: 1, kind: 'spring', state: 'solid', vanishTimer: 0, vanishMax: 0.35, respawnTimer: 0, fadeIn: 1 },
      { x: 1190, yOffset: 280, w: 205, tier: 3, kind: 'normal', state: 'solid', vanishTimer: 0, vanishMax: 1.2, respawnTimer: 0, fadeIn: 1 },
      { x: 1440, yOffset: 165, w: 175, tier: 2, kind: 'normal', state: 'solid', vanishTimer: 0, vanishMax: 1.2, respawnTimer: 0, fadeIn: 1 },
    ];
    const skyMonsters = [
      {
        type: 'skySlime',
        plat: platforms[1],
        baseX: platforms[1].x,
        x: platforms[1].x,
        yOffset: platforms[1].yOffset,
        patrolAmp: 52,
        patrolSpd: 2.1,
        patrolPhase: 0.4,
        w: 40,
        h: 40,
      },
      {
        type: 'skyOrb',
        plat: platforms[3],
        baseX: platforms[3].x,
        x: platforms[3].x,
        yOffset: platforms[3].yOffset,
        patrolAmp: 62,
        patrolSpd: 2.3,
        patrolPhase: 1.8,
        w: 40,
        h: 40,
      },
    ];
    const subItems = [];
    // 满屏丰厚星星拱门（马里奥奖励关爽感！）
    for (let x = 260; x <= 1560; x += 82) {
      const arcY = -52 - Math.abs(Math.sin(x * 0.008)) * 58;
      subItems.push({ type: 'star', x, y: arcY, r: 13, collected: false, phase: x * 0.02 });
    }
    platforms.forEach((p, i) => {
      const py = -(p.yOffset + 32);
      if (i === 0) {
        subItems.push({ type: 'chest', x: p.x, y: -(p.yOffset + 24), r: 20, collected: false, phase: 0.2 });
      } else if (i === 1) {
        subItems.push({ type: 'gadget', gadgetId: 'jetpack', x: p.x, y: py - 6, r: 22, collected: false, phase: 0.6 });
      } else if (i === 3) {
        subItems.push({ type: 'chest', x: p.x - 36, y: -(p.yOffset + 24), r: 20, collected: false, phase: 1.1 });
        subItems.push({ type: 'heart', x: p.x + 42, y: py, r: 16, collected: false, phase: 1.4 });
      } else {
        subItems.push({ type: 'star', x: p.x - 36, y: py, r: 13, collected: false, phase: i });
        subItems.push({ type: 'star', x: p.x + 36, y: py, r: 13, collected: false, phase: i + 0.5 });
      }
    });

    return {
      isSubLevel: true,
      name: `🌌 秘境子关卡 · 星空宝库 #${portal.id + 1}`,
      length: subLen,
      exitPipeX: subLen - 150,
      entryPortalX: 84,
      monsterSpeed: 0,
      damageBase: 14,
      skyTop: '#021714',
      skyMid: '#07362f',
      skyBottom: '#0f5c4e',
      nebulaA: 'rgba(52, 211, 153, 0.30)',
      nebulaB: 'rgba(250, 204, 21, 0.24)',
      groundTop: '#2e7d6e',
      groundBottom: '#133d36',
      railColor: '#34d399',
      portalColor: '#34d399',
      planets: [],
      platforms,
      skyMonsters,
      subPortals: [],
      obstacles: [],
      collectibles: subItems,
    };
  }

  // === 背景静态星辰 ===
  const bgStars = Array.from({ length: 130 }, (_, i) => ({
    x: (i * 197.3) % 2400,
    y: (i * 113.7) % 1000,
    r: 0.9 + (i % 4) * 0.65,
    twinkleOffset: (i * 0.9) % (Math.PI * 2),
    parallax: 0.06 + (i % 3) * 0.06,
    color: i % 7 === 0 ? '#bae6fd' : i % 11 === 0 ? '#fbcfe8' : i % 13 === 0 ? '#fef08a' : '#ffffff',
  }));

  // === 输入状态 ===
  const input = {
    forward: false,
    backward: false,
    duck: false,
    autoRun: false,
    joyX: 0, // 虚拟摇杆水平模拟轴 (-1..+1)
    joyDuck: false, // 虚拟摇杆下拉下蹲
    jumpBuffer: 0,
  };

  // === 游戏全局状态 ===
  let currentLevelIdx = 0;
  let state = 'menu'; // 'menu' | 'playing' | 'enteringPortal' | 'win' | 'lose'
  let inSubLevel = false;
  let subLevel = null;
  let savedMain = null;
  let warpFlash = 0;
  let stageW = 960;
  let stageH = 540;
  let groundY = 430;
  let cameraX = 0;
  let cameraY = 0;
  let dangerTension = 0;
  let elapsed = 0;
  let worldTime = 0;
  let shakeTimer = 0;
  let shakeDuration = 0.16;
  let shakePower = 0;

  let collectibles = [];
  let particles = [];
  let floatingTexts = [];
  let freezeBeams = [];
  let shieldBursts = [];
  let shockwaves = [];
  let shootingStars = [];
  let shootingStarTimer = 1.5;

  const astro = {
    x: 240,
    y: 0, // 0 = 地面，负数 = 空中
    vx: 0,
    vy: 0,
    facing: 1,
    ducking: false,
    jumpsUsed: 0,
    coyoteTimer: 0,
    hp: MAX_HP,
    stars: 0,
    hurtInvuln: 0,
    slowTimer: 0,
    boostTimer: 0,
    sizeMode: 'normal', // 'normal' | 'big' | 'mini'
    sizeTimer: 0,
    scale: 1,
    outfitIdx: 0,
    heldItem: 'shield', // 当前持有道具 id: 'shield' | 'magnet' | 'jetpack' | 'bomb' | null
    shieldTimer: 0,     // 🛡️ 能量护盾持续时间
    magnetTimer: 0,     // 🧲 星际磁铁持续时间
    jetpackTimer: 0,    // 🪽 喷气飞翼无限空中连跳持续时间
    freezeCd: 0,
    stealthCd: 0,
    stealthTimer: 0,
    onPlanet: null, // 当前站立的安全星球对象，或者 null
    onPlatform: null, // 当前站立的天空浮台对象，或者 null
    planetSafeAnnounced: false,
    runPhase: 0,
    blasterGlow: 0,
    freezesSucceeded: 0,
    portalProgress: 0,
  };

  const monster = {
    x: -90,
    y: 0,
    vx: 0,
    vy: 0,
    onPlatform: null,
    jumpCd: 0,
    species: MONSTER_SPECIES[0],
    waitTimer: MONSTER_WAIT_TIME,
    blocksLeft: MONSTER_MAX_BLOCKS, // 每局仅限 2 次阻挡！
    frozenTimer: 0,
    blockAnimTimer: 0, // 举盾格挡动画与短暂硬直
    abilityCd: 5.0,
    abilityTimer: 0,
    blinkCharge: 0,
    pacingDir: 1,
    pacingPhase: 0,
    runPhase: 0,
    confused: false,
    blockedByPlanet: false,
    stepTimer: 0,
  };

  function pickMonsterSpecies(levelIdx) {
    // 每局随机挑一只怪兽！关卡越高越容易遇到稀有机甲、幻影、巨龙，也保留全随机惊喜
    const maxPool = Math.min(MONSTER_SPECIES.length, 3 + Math.floor((levelIdx + 1) * 0.7));
    const pool = MONSTER_SPECIES.slice(0, maxPool);
    return pickRandom(pool);
  }

  // === 关卡选择按钮渲染 ===
  function renderLevelButtons() {
    levelSelect.innerHTML = '';
    LEVELS.forEach((lv, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-chip' + (idx === currentLevelIdx ? ' selected' : '');
      const starStr = lv.stars <= 5 ? '★'.repeat(lv.stars) : `★×${lv.stars}`;
      btn.innerHTML = `
        <strong>第 ${idx + 1} 关</strong>
        <small>${lv.shortName}</small>
        <span class="stars">${starStr}</span>
      `;
      btn.addEventListener('click', () => {
        sfx.unlock();
        currentLevelIdx = idx;
        renderLevelButtons();
        loadLevel(idx, false);
      });
      levelSelect.appendChild(btn);
    });
  }

  // === 生成可收集物（星星、爱心、充能电池、🚀 加速推进器） ===
  function buildCollectibles(level) {
    const items = [];
    // 在星球正上方放一串闪亮星星，鼓励小朋友跳上安全星球！
    level.planets.forEach((p, idx) => {
      items.push({
        type: idx % 2 === 0 ? 'battery' : 'heart',
        x: p.x,
        y: -(p.yOffset + p.r + 36),
        r: 16,
        collected: false,
        phase: idx * 1.1,
      });
      items.push({
        type: 'star',
        x: p.x - 42,
        y: -(p.yOffset + p.r + 22),
        r: 13,
        collected: false,
        phase: idx * 0.7,
      });
      items.push({
        type: 'star',
        x: p.x + 42,
        y: -(p.yOffset + p.r + 22),
        r: 13,
        collected: false,
        phase: idx * 0.9,
      });
    });

    // 在多层天空浮台上方生成丰厚星星链 + 🚀 加速推进器 + 🎁 随机宝箱！
    (level.platforms || []).forEach((plat, idx) => {
      const topY = -(plat.yOffset + 34);
      if (plat.kind === 'normal' && idx % 3 === 0) {
        items.push({
          type: 'chest',
          x: plat.x,
          y: -(plat.yOffset + 24),
          r: 20,
          collected: false,
          phase: idx * 0.9,
        });
        items.push({
          type: 'star',
          x: plat.x - 42,
          y: topY,
          r: 13,
          collected: false,
          phase: idx * 0.5,
        });
        items.push({
          type: 'star',
          x: plat.x + 42,
          y: topY,
          r: 13,
          collected: false,
          phase: idx * 0.7,
        });
      } else if (plat.tier >= 3 && idx % 5 === 2) {
        items.push({
          type: 'boost',
          x: plat.x,
          y: topY - 4,
          r: 18,
          collected: false,
          phase: idx * 0.8,
        });
        items.push({
          type: 'star',
          x: plat.x - 44,
          y: topY,
          r: 13,
          collected: false,
          phase: idx * 0.5,
        });
        items.push({
          type: 'star',
          x: plat.x + 44,
          y: topY,
          r: 13,
          collected: false,
          phase: idx * 0.7,
        });
      } else {
        const count = plat.w > 150 ? 3 : 2;
        for (let k = 0; k < count; k++) {
          const offset = (k - (count - 1) / 2) * 38;
          const isGadget = plat.kind === 'normal' && k === 1 && idx % 3 === 2;
          items.push({
            type: isGadget ? 'gadget' : plat.tier === 4 && k === 1 ? 'battery' : 'star',
            gadgetId: isGadget ? pickRandom(USABLE_ITEM_KEYS) : null,
            x: plat.x + offset,
            y: isGadget ? topY - 4 : topY,
            r: isGadget ? 19 : 13,
            collected: false,
            phase: idx * 0.6 + k * 0.4,
          });
        }
      }
    });

    // 开局附近固定放置 1 个醒目的 🚀 超级火箭道具胶囊，一出发就能看见并拾取！
    items.push({
      type: 'gadget',
      gadgetId: 'jetpack',
      x: 560,
      y: -58,
      r: 22,
      collected: false,
      phase: 0.4,
    });

    // 赛道沿途星星、爱心、地面 🚀 加速火箭、🎒 可用道具胶囊与 🎁 随机宝箱
    let boostStep = 0;
    let gadgetCycle = 0;
    for (let x = 420; x < level.length - 360; x += 280) {
      if (Math.abs(x - 560) < 90) continue;
      const nearPlanet = level.planets.some((p) => Math.abs(p.x - x) < 120);
      if (nearPlanet) continue;
      const nearObs = level.obstacles.find((o) => Math.abs(o.x - x) < 80);
      let y = -48;
      if (nearObs) {
        if (nearObs.type === 'ufo' || nearObs.type === 'beam') {
          y = -28; // 下蹲顺便吃到
        } else {
          y = -118; // 跳过障碍顺便吃到
        }
      }
      boostStep += 1;
      let type = 'star';
      let r = 13;
      let gadgetId = null;
      if (boostStep === 1 || boostStep % 5 === 0) {
        type = 'chest';
        r = 20;
        if (!nearObs) y = -30;
      } else if (boostStep % 4 === 3) {
        type = 'gadget';
        r = 22;
        // 轮流出现超级火箭/护盾/磁铁/星雷，且提高超级火箭出现频率！
        const cycleOrder = ['jetpack', 'shield', 'magnet', 'bomb', 'jetpack'];
        gadgetId = cycleOrder[gadgetCycle % cycleOrder.length];
        gadgetCycle += 1;
        if (!nearObs) y = -60;
      } else if (boostStep % 9 === 4) {
        // 降低加速道具密度，让每次极速冲刺更有惊喜感！
        type = 'boost';
        r = 18;
      } else if (x % 1400 < 280) {
        type = 'heart';
        r = 15;
      }
      items.push({
        type,
        gadgetId,
        x,
        y,
        r,
        collected: false,
        phase: x * 0.01,
      });
    }
    return items;
  }

  // === 载入关卡（每次重玩都随机生成全新障碍与安全星球！） ===
  function loadLevel(idx, startPlaying = true) {
    currentLevelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    const level = LEVELS[currentLevelIdx];
    generateLevelContent(level, currentLevelIdx);

    elapsed = 0;
    inSubLevel = false;
    subLevel = null;
    savedMain = null;
    warpFlash = 0;
    shakeTimer = 0;
    shakePower = 0;
    particles = [];
    floatingTexts = [];
    freezeBeams = [];
    shieldBursts = [];
    shockwaves = [];

    astro.x = 260;
    astro.y = 0;
    astro.vx = 0;
    astro.vy = 0;
    astro.facing = 1;
    astro.ducking = false;
    astro.jumpsUsed = 0;
    astro.coyoteTimer = 0;
    astro.hp = MAX_HP;
    astro.stars = 0;
    astro.hurtInvuln = 0;
    astro.slowTimer = 0;
    astro.boostTimer = 0;
    astro.sizeMode = 'normal';
    astro.sizeTimer = 0;
    astro.scale = 1;
    astro.outfitIdx = 0;
    astro.heldItem = idx === 0 ? 'shield' : pickRandom(USABLE_ITEM_KEYS);
    astro.shieldTimer = 0;
    astro.magnetTimer = 0;
    astro.jetpackTimer = 0;
    astro.freezeCd = 0;
    astro.stealthCd = 0;
    astro.stealthTimer = 0;
    astro.onPlanet = null;
    astro.onPlatform = null;
    astro.planetSafeAnnounced = false;
    astro.runPhase = 0;
    astro.blasterGlow = 0;
    astro.freezesSucceeded = 0;
    astro.portalProgress = 0;

    monster.species = pickMonsterSpecies(currentLevelIdx);
    monster.x = -80;
    monster.y = 0;
    monster.vx = 0;
    monster.vy = 0;
    monster.onPlatform = null;
    monster.jumpCd = 0;
    monster.waitTimer = level.waitTime || MONSTER_WAIT_TIME;
    monster.blocksLeft = MONSTER_MAX_BLOCKS;
    monster.frozenTimer = 0;
    monster.blockAnimTimer = 0;
    monster.abilityCd = randRange(4.2, 6.2);
    monster.abilityTimer = 0;
    monster.blinkCharge = 0;
    monster.pacingDir = 1;
    monster.pacingPhase = 0;
    monster.runPhase = 0;
    monster.confused = false;
    monster.blockedByPlanet = false;
    monsterMarker.textContent = monster.species.emoji;
    monsterMarker.title = monster.species.name;

    collectibles = buildCollectibles(level);
    cameraX = 0;
    cameraY = 0;
    dangerTension = 0;

    levelLabel.textContent = level.name;
    updateHud();
    updateSkillButtons();

    if (startPlaying) {
      state = 'playing';
      startOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
      sfx.setBgmMood('chase', currentLevelIdx * 2);
      addFloatingText(
        astro.x,
        -104,
        `🎲 随机星域 · ${monster.species.emoji} ${monster.species.name}来袭！`,
        monster.species.accent,
        2.0
      );
    } else {
      state = 'menu';
      sfx.setBgmMood('menu', -8);
      startOverlay.classList.remove('hidden');
      endOverlay.classList.add('hidden');
    }
  }

  // === 粒子与飘字辅助 ===
  function spawnParticles(x, y, count, color, speed = 160, size = 4, life = 0.55) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: size * (0.6 + Math.random() * 0.8),
        color,
        life,
        maxLife: life,
      });
    }
  }

  function addFloatingText(x, y, text, color = '#ffffff', life = 1.25) {
    floatingTexts.push({
      x,
      y,
      text,
      color,
      life,
      maxLife: life,
    });
  }

  function triggerShake(power = 3.5, duration = 0.15) {
    shakePower = Math.min(4.5, Math.max(shakePower, power * 0.55));
    shakeDuration = Math.max(0.08, duration);
    shakeTimer = Math.max(shakeTimer, duration);
  }

  // === 技能 1：❄️ 冰冻光线 ===
  function triggerFreeze() {
    if (state !== 'playing') return;
    if (astro.freezeCd > 0) return;

    sfx.unlock();
    astro.freezeCd = FREEZE_COOLDOWN;
    astro.blasterGlow = 0.45;
    sfx.freezeShoot();

    const startX = astro.x + (monster.x < astro.x ? -24 : 24);
    const startY = astro.y - (astro.ducking ? 26 : 44);
    const targetX = monster.x;
    const targetY = monster.y - 46;

    // 如果怪兽还没出场，也给一次炫酷的冰冻光束反馈但不浪费怪兽护盾
    if (monster.waitTimer > 0) {
      freezeBeams.push({
        x1: startX,
        y1: startY,
        x2: Math.max(astro.x - 240, monster.x),
        y2: startY,
        life: 0.32,
        maxLife: 0.32,
        blocked: false,
      });
      addFloatingText(astro.x, astro.y - 92, '❄️ 怪兽还没出来哦！', '#bae6fd', 1.1);
      updateSkillButtons();
      return;
    }

    // 检查怪兽是否还有每局最多 2 次的阻挡护盾！
    if (monster.blocksLeft > 0 && monster.frozenTimer <= 0) {
      monster.blocksLeft -= 1;
      monster.blockAnimTimer = 0.72; // 举盾挡招时停顿一下，给玩家正反馈
      sfx.monsterBlock();
      triggerShake(6, 0.18);

      freezeBeams.push({
        x1: startX,
        y1: startY,
        x2: targetX + 34,
        y2: targetY,
        life: 0.36,
        maxLife: 0.36,
        blocked: true,
      });

      shieldBursts.push({
        x: targetX + 26,
        y: targetY,
        life: 0.55,
        maxLife: 0.55,
        shattered: monster.blocksLeft === 0,
      });

      spawnParticles(targetX + 28, targetY, 20, '#c084fc', 210, 5, 0.55);
      spawnParticles(targetX + 28, targetY, 12, '#67e8f9', 180, 4, 0.45);

      if (monster.blocksLeft > 0) {
        addFloatingText(
          monster.x,
          monster.y - 118,
          `🛡️ 怪兽阻挡成功！（剩 ${monster.blocksLeft} 次）`,
          '#e879f9',
          1.6
        );
      } else {
        addFloatingText(
          monster.x,
          monster.y - 118,
          '🛡️ 第 2 次阻挡！怪兽护盾用完啦！',
          '#fde047',
          1.85
        );
      }
    } else {
      // 怪兽 2 次阻挡已用完（或正在被冻住续冻）→ 直接冻成大冰块！
      monster.frozenTimer = FREEZE_DURATION;
      astro.freezesSucceeded += 1;
      sfx.freezeHit();
      triggerShake(5, 0.16);

      freezeBeams.push({
        x1: startX,
        y1: startY,
        x2: targetX,
        y2: targetY,
        life: 0.4,
        maxLife: 0.4,
        blocked: false,
      });

      spawnParticles(targetX, targetY, 28, '#67e8f9', 200, 5.5, 0.65);
      spawnParticles(targetX, targetY, 14, '#ffffff', 140, 4, 0.5);
      addFloatingText(monster.x, monster.y - 118, '🧊 怪兽被冻住啦！快跑！', '#67e8f9', 1.65);
    }

    updateHud();
    updateSkillButtons();
    // 动态科幻配乐：实时根据怪兽距离、安全区与加速状态更新
    const targetMood = astro.onPlanet || astro.stealthTimer > 0 ? 'safe' : 'chase';
    sfx.setDynamicParams({
      mood: targetMood,
      tension: dangerTension,
      boostActive: astro.boostTimer > 0,
      levelIdx: currentLevelIdx,
    });
  }

  // === 技能 2：👻 隐身斗篷 ===
  function triggerStealth() {
    if (state !== 'playing') return;
    if (astro.stealthCd > 0 || astro.stealthTimer > 0) return;

    sfx.unlock();
    astro.stealthTimer = STEALTH_DURATION;
    astro.stealthCd = STEALTH_COOLDOWN;
    sfx.stealthOn();
    spawnParticles(astro.x, astro.y - 42, 22, '#d8b4fe', 170, 4.5, 0.55);
    addFloatingText(astro.x, astro.y - 96, '👻 隐身启动！怪兽看不到你啦！', '#e9d5ff', 1.5);
    updateSkillButtons();
  }

  // === 技能 3：🎒 使用星际道具（护盾 / 磁铁 / 飞翼 / 震荡星雷） ===
  function triggerItem() {
    if (state !== 'playing') return;
    if (!astro.heldItem) {
      addFloatingText(astro.x, astro.y - 96, '🎒 暂无道具，去拾取太空胶囊吧！', '#94a3b8', 1.1);
      return;
    }

    sfx.unlock();
    const id = astro.heldItem;
    const itemDef = USABLE_ITEMS[id];
    astro.heldItem = null;

    if (id === 'shield') {
      astro.shieldTimer = itemDef.duration;
      sfx.itemUse();
      spawnParticles(astro.x, astro.y - 40, 22, '#38bdf8', 190, 4.5, 0.55);
      addFloatingText(astro.x, astro.y - 98, '🛡️ 能量护盾开启！无敌防护！', '#67e8f9', 1.55);
    } else if (id === 'magnet') {
      astro.magnetTimer = itemDef.duration;
      sfx.itemUse();
      spawnParticles(astro.x, astro.y - 40, 22, '#f472b6', 190, 4.5, 0.55);
      addFloatingText(astro.x, astro.y - 98, '🧲 星际磁铁启动！自动吸宝！', '#f9a8d4', 1.55);
    } else if (id === 'jetpack') {
      astro.jetpackTimer = itemDef.duration;
      astro.jumpsUsed = 0;
      astro.vy = Math.min(astro.vy, -560);
      sfx.skyBounce();
      spawnParticles(astro.x, astro.y - 36, 28, '#fde047', 230, 5.5, 0.58);
      spawnParticles(astro.x, astro.y - 36, 18, '#fb923c', 190, 4.5, 0.5);
      addFloatingText(astro.x, astro.y - 102, '🚀 超级火箭点火！连按跳跃冲上云霄！', '#fde047', 1.65);
    } else if (id === 'bomb') {
      sfx.bombBlast();
      triggerShake(6, 0.22);
      shockwaves.push({
        x: astro.x,
        y: astro.y - 40,
        r: 24,
        maxR: 320,
        life: 0.52,
        maxLife: 0.52,
        color: '#fb923c',
      });
      spawnParticles(astro.x, astro.y - 40, 32, '#fb923c', 260, 5.5, 0.6);
      spawnParticles(astro.x, astro.y - 40, 20, '#fde047', 220, 4.5, 0.5);

      // 震退并短暂眩晕追击大怪兽，同时震飞附近空中巡逻小怪！
      const level = LEVELS[currentLevelIdx];
      if (monster.waitTimer <= 0) {
        const pushDir = monster.x <= astro.x ? -1 : 1;
        monster.x = Math.max(-100, monster.x + pushDir * 220);
        monster.blockAnimTimer = Math.max(monster.blockAnimTimer, 2.2);
        monster.onPlatform = null;
        monster.vy = -260;
        spawnParticles(monster.x, monster.y - 44, 24, '#fb923c', 200, 5, 0.55);
      }
      if (level.skyMonsters) {
        level.skyMonsters = level.skyMonsters.filter((sm) => {
          const dist = Math.hypot(sm.x - astro.x, -sm.yOffset - astro.y);
          if (dist < 320) {
            spawnParticles(sm.x, -sm.yOffset - 20, 14, '#fde047', 170, 4.5, 0.45);
            return false;
          }
          return true;
        });
      }
      addFloatingText(astro.x, astro.y - 104, '💣 震荡星雷爆发！炸飞怪兽！', '#fdba74', 1.6);
    }

    updateSkillButtons();
  }

  // === 跳跃（支持喷气二段跳 + 🪽 喷气飞翼无限空中连跳！） ===
  function executeJump() {
    if (state !== 'playing') return false;
    const grounded =
      astro.y >= -0.5 || astro.onPlanet !== null || astro.onPlatform !== null || astro.coyoteTimer > 0;
    const altitudeTier = Math.min(3, Math.floor(Math.max(0, -astro.y) / 110));
    const boostJumpMult = (astro.boostTimer > 0 ? 1.07 : 1) * (astro.sizeMode === 'big' ? 1.06 : 1);

    if (grounded) {
      astro.vy = JUMP_VELOCITY * boostJumpMult;
      astro.jumpsUsed = 1;
      astro.coyoteTimer = 0;
      astro.onPlanet = null;
      astro.onPlatform = null;
      astro.planetSafeAnnounced = false;
      astro.ducking = false;
      sfx.jump(false, altitudeTier);
      spawnParticles(astro.x - 10, astro.y - 4, 8, astro.boostTimer > 0 ? '#fde047' : '#38bdf8', 110, 4, 0.35);
      return true;
    }
    if (astro.jumpsUsed < 2 || astro.jetpackTimer > 0) {
      astro.vy = (astro.jetpackTimer > 0 ? -620 : DOUBLE_JUMP_VELOCITY) * boostJumpMult;
      astro.jumpsUsed = astro.jetpackTimer > 0 ? 1 : 2;
      astro.ducking = false;
      sfx.jump(true, altitudeTier + 1);
      spawnParticles(astro.x - 8, astro.y - 8, 14, '#fbbf24', 150, 4.5, 0.42);
      spawnParticles(astro.x - 8, astro.y - 8, 8, astro.jetpackTimer > 0 ? '#fde047' : '#38bdf8', 130, 3.5, 0.35);
      return true;
    }
    return false;
  }

  function requestJump() {
    sfx.unlock();
    input.jumpBuffer = JUMP_BUFFER_TIME;
    if (executeJump()) {
      input.jumpBuffer = 0;
    }
  }

  // === 受伤处理 ===
  function damageAstro(amount, reasonText) {
    if (astro.hurtInvuln > 0) return;
    if (astro.shieldTimer > 0) {
      // 🛡️ 能量护盾完美挡下障碍物伤害！
      astro.hurtInvuln = 0.55;
      sfx.monsterBlock();
      spawnParticles(astro.x, astro.y - 40, 18, '#38bdf8', 180, 4.5, 0.45);
      addFloatingText(astro.x, astro.y - 96, '🛡️ 护盾无伤格挡！', '#67e8f9', 1.15);
      return;
    }
    const finalAmt = astro.sizeMode === 'big' ? Math.max(6, Math.round(amount * 0.5)) : amount;
    astro.hp = Math.max(0, astro.hp - finalAmt);
    astro.hurtInvuln = 1.05;
    sfx.hit();
    triggerShake(8, 0.25);
    spawnParticles(astro.x, astro.y - 40, 18, '#fb7185', 180, 4.5, 0.5);
    const label =
      astro.sizeMode === 'big'
        ? `🛡️ 巨人护甲减伤 -${finalAmt}`
        : reasonText || `💥 -${finalAmt}`;
    addFloatingText(astro.x, astro.y - 92, label, '#fda4af', 1.25);

    hpPill.classList.remove('hurt');
    void hpPill.offsetWidth;
    hpPill.classList.add('hurt');

    if (astro.hp <= 0) {
      finishGame(false, '宇航服能量耗尽啦！小心躲开陨石和激光哦，再试一次吧！');
    }
    updateHud();
  }

  // === 结束关卡 ===
  function finishGame(won, message) {
    state = won ? 'win' : 'lose';
    sfx.setBgmMood('menu', -10);
    endOverlay.classList.remove('hidden');

    if (won) {
      sfx.portalWin();
      const isLast = currentLevelIdx === LEVELS.length - 1;
      endEmoji.textContent = isLast ? '🌍🎉' : '🌀✨';
      endTitle.textContent = isLast ? '成功逃离宇宙，回到地球啦！' : '穿越星际传送门成功！';
      endDesc.textContent =
        message ||
        (isLast
          ? `太厉害了！你带着冰冻光线、隐身技能和星球安全区智慧，通关了全部 ${LEVELS.length} 个随机宇宙星域！`
          : '小宇航员顺利甩开宇宙怪兽，进入下一个更难的随机星域！');
      nextBtn.style.display = isLast ? 'none' : 'inline-block';
      nextBtn.textContent = '下一星域 ▶';
    } else {
      sfx.lose();
      endEmoji.textContent = '👾💦';
      endTitle.textContent = '差一点就逃出去啦！';
      endDesc.textContent =
        message || '被宇宙怪兽抓到啦！试试跳上 🪐 安全星球、开 👻 隐身，或破掉怪兽 2 次护盾再冻住它！';
      nextBtn.style.display = 'none';
    }

    endStars.textContent = `⭐ ${astro.stars}`;
    endTime.textContent = `${elapsed.toFixed(1)}s`;
    endFreezes.textContent = `${astro.freezesSucceeded} 次`;
  }

  function getActiveLevel() {
    return inSubLevel && subLevel ? subLevel : LEVELS[currentLevelIdx];
  }

  // === 传送进入秘境子关卡（主关卡 -> 子关卡） ===
  function enterSubLevel(portal) {
    if (inSubLevel || !portal || portal.used) return;
    portal.used = true;
    savedMain = {
      collectibles,
      returnX: portal.exitX,
      monsterX: monster.x,
      monsterY: monster.y,
      monsterOnPlatform: monster.onPlatform,
    };
    subLevel = createSubLevel(portal, currentLevelIdx);
    inSubLevel = true;
    collectibles = subLevel.collectibles;

    astro.x = 148;
    astro.y = -32;
    astro.vx = 0;
    astro.vy = -260;
    astro.onPlanet = null;
    astro.onPlatform = null;
    astro.jumpsUsed = 0;
    cameraX = 0;
    cameraY = 0;
    dangerTension = 0;
    warpFlash = 0.55;

    sfx.warpPipe(true);
    levelLabel.textContent = subLevel.name;
    spawnParticles(astro.x, astro.y - 30, 26, '#34d399', 210, 5, 0.55);
    spawnParticles(astro.x, astro.y - 30, 16, '#fde047', 180, 4.5, 0.5);
    addFloatingText(astro.x + 80, -120, '🌌 进入秘境子关卡！收集宝藏找绿水管回主关卡！', '#6ee7b7', 2.0);
    updateHud();
  }

  // === 钻进马里奥绿水管回到主关卡（子关卡 -> 主关卡抄近路！） ===
  function exitSubLevel() {
    if (!inSubLevel || !savedMain) return;
    const mainLevel = LEVELS[currentLevelIdx];
    const returnX = savedMain.returnX;

    inSubLevel = false;
    collectibles = savedMain.collectibles;
    subLevel = null;

    astro.x = returnX;
    astro.y = -72;
    astro.vx = 140;
    astro.vy = -560;
    astro.jumpsUsed = 1;
    astro.onPlanet = null;
    astro.onPlatform = null;
    astro.hurtInvuln = 1.65;

    // 回到主关卡后大怪兽仍在后方安全距离，实现真正的马里奥抄近路体验！
    monster.x = Math.max(-60, Math.min(savedMain.monsterX + 110, astro.x - 380));
    monster.y = 0;
    monster.vy = 0;
    monster.onPlatform = null;
    savedMain = null;

    cameraX = Math.max(0, Math.min(mainLevel.length - stageW * 0.52, astro.x - stageW * 0.36));
    cameraY = 0;
    warpFlash = 0.55;

    sfx.warpPipe(false);
    levelLabel.textContent = mainLevel.name;
    spawnParticles(astro.x, -68, 28, '#34d399', 230, 5, 0.6);
    spawnParticles(astro.x, -68, 16, '#fde047', 190, 4.5, 0.5);
    addFloatingText(astro.x, -148, '🟢 从绿水管回到主关卡！抄近路成功！', '#6ee7b7', 1.85);
    updateHud();
  }

  // === HUD & 技能按钮更新 ===
  function updateHud() {
    const level = getActiveLevel();
    const hpRatio = Math.max(0, astro.hp) / MAX_HP;
    hpFill.style.width = `${hpRatio * 100}%`;
    hpFill.classList.toggle('mid', hpRatio <= 0.55 && hpRatio > 0.25);
    hpFill.classList.toggle('low', hpRatio <= 0.25);
    hpPill.classList.toggle('low', hpRatio <= 0.25);
    hpText.textContent = Math.ceil(astro.hp);
    starCountEl.textContent = astro.stars;

    // 进度条
    const astroPct = Math.max(0, Math.min(100, (astro.x / level.length) * 100));
    const monsterPct = inSubLevel ? 0 : Math.max(0, Math.min(100, (monster.x / level.length) * 100));
    progressFill.style.width = `${astroPct}%`;
    astroMarker.style.left = `${astroPct}%`;
    monsterMarker.style.left = `${monsterPct}%`;
    monsterMarker.style.opacity = inSubLevel ? '0.25' : '1';

    // 怪兽护盾（每局 2 次）
    const activeShields = '🛡️'.repeat(monster.blocksLeft);
    const brokenShields = '✖️'.repeat(MONSTER_MAX_BLOCKS - monster.blocksLeft);
    shieldIcons.textContent = activeShields + brokenShields;
    shieldPill.classList.toggle('depleted', monster.blocksLeft === 0);

    // 怪兽状态标签
    monsterStatus.classList.remove('chasing', 'frozen', 'confused');
    const sp = monster.species || MONSTER_SPECIES[0];
    if (inSubLevel) {
      monsterStatus.textContent = '🌌 秘境宝库安全中';
      monsterStatus.classList.add('frozen');
    } else if (monster.waitTimer > 0) {
      monsterStatus.textContent = `${sp.emoji} ${sp.name} ${monster.waitTimer.toFixed(1)}s`;
    } else if (monster.frozenTimer > 0) {
      monsterStatus.textContent = `🧊 已冰冻 ${monster.frozenTimer.toFixed(1)}s`;
      monsterStatus.classList.add('frozen');
    } else if (astro.onPlanet) {
      monsterStatus.textContent = '🪐 星球安全区！';
      monsterStatus.classList.add('confused');
    } else if (astro.stealthTimer > 0) {
      monsterStatus.textContent = '❓ 怪兽丢失目标';
      monsterStatus.classList.add('confused');
    } else {
      const distMeters = Math.max(0, Math.round((astro.x - monster.x) / 42));
      monsterStatus.textContent = `${sp.emoji} ${sp.name} · ${distMeters}m`;
      monsterStatus.classList.add('chasing');
    }
  }

  function updateSkillButtons() {
    // 冰冻按钮
    if (astro.freezeCd > 0) {
      btnFreeze.classList.remove('ready');
      btnFreeze.classList.add('cooldown');
      freezeText.textContent = `${astro.freezeCd.toFixed(1)}s`;
      freezeSub.textContent = '充能中';
    } else {
      btnFreeze.classList.remove('cooldown');
      btnFreeze.classList.add('ready');
      freezeText.textContent = '冰冻';
      freezeSub.textContent = monster.blocksLeft > 0 ? `E / 破盾(${monster.blocksLeft})` : 'E / 冻怪兽';
    }

    // 隐身按钮
    btnStealth.classList.remove('ready', 'cooldown', 'active-skill');
    if (astro.stealthTimer > 0) {
      btnStealth.classList.add('active-skill');
      stealthText.textContent = `隐身 ${astro.stealthTimer.toFixed(1)}s`;
      stealthSub.textContent = '怪兽看不到';
    } else if (astro.stealthCd > 0) {
      btnStealth.classList.add('cooldown');
      stealthText.textContent = `${astro.stealthCd.toFixed(1)}s`;
      stealthSub.textContent = '充能中';
    } else {
      btnStealth.classList.add('ready');
      stealthText.textContent = '隐身';
      stealthSub.textContent = 'F / 躲追击';
    }

    // 🎒 星际道具槽按钮
    if (btnItem) {
      btnItem.classList.remove('ready', 'empty', 'active-skill');
      if (astro.shieldTimer > 0) {
        btnItem.classList.add('active-skill');
        itemIcon.textContent = '🛡️';
        itemText.textContent = `${astro.shieldTimer.toFixed(1)}s`;
        itemSub.textContent = '护盾生效中';
      } else if (astro.magnetTimer > 0) {
        btnItem.classList.add('active-skill');
        itemIcon.textContent = '🧲';
        itemText.textContent = `${astro.magnetTimer.toFixed(1)}s`;
        itemSub.textContent = '磁铁吸宝中';
      } else if (astro.jetpackTimer > 0) {
        btnItem.classList.add('active-skill');
        itemIcon.textContent = '🚀';
        itemText.textContent = `${astro.jetpackTimer.toFixed(1)}s`;
        itemSub.textContent = '火箭飞行中';
      } else if (astro.heldItem && USABLE_ITEMS[astro.heldItem]) {
        const g = USABLE_ITEMS[astro.heldItem];
        btnItem.classList.add('ready');
        itemIcon.textContent = g.emoji;
        itemText.textContent = g.shortName;
        itemSub.textContent = `G / ${g.name}`;
      } else {
        btnItem.classList.add('empty');
        itemIcon.textContent = '🎒';
        itemText.textContent = '空槽';
        itemSub.textContent = '拾取道具';
      }
    }
  }

  // === 主物理与逻辑更新 ===
  function update(dt) {
    worldTime += dt;
    if (warpFlash > 0) warpFlash = Math.max(0, warpFlash - dt);
    const level = getActiveLevel();

    // 流星背景
    shootingStarTimer -= dt;
    if (shootingStarTimer <= 0) {
      shootingStarTimer = 1.8 + Math.random() * 2.8;
      shootingStars.push({
        x: Math.random() * stageW * 0.9 + stageW * 0.15,
        y: Math.random() * stageH * 0.35 + 15,
        vx: -460 - Math.random() * 220,
        vy: 140 + Math.random() * 110,
        life: 0.65,
        maxLife: 0.65,
      });
    }
    shootingStars.forEach((s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
    });
    shootingStars = shootingStars.filter((s) => s.life > 0);

    // 粒子、飘字、射线更新
    particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
    });
    particles = particles.filter((p) => p.life > 0);

    floatingTexts.forEach((t) => {
      t.y -= 40 * dt;
      t.life -= dt;
    });
    floatingTexts = floatingTexts.filter((t) => t.life > 0);

    freezeBeams.forEach((b) => {
      b.life -= dt;
    });
    freezeBeams = freezeBeams.filter((b) => b.life > 0);

    shieldBursts.forEach((s) => {
      s.life -= dt;
    });
    shieldBursts = shieldBursts.filter((s) => s.life > 0);

    shockwaves.forEach((w) => {
      w.life -= dt;
      const p = 1 - Math.max(0, w.life) / w.maxLife;
      w.r = 24 + (w.maxR - 24) * p;
    });
    shockwaves = shockwaves.filter((w) => w.life > 0);

    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
      if (shakeTimer === 0) {
        shakePower = 0;
      }
    }

    // 进入传送门吸入动画
    if (state === 'enteringPortal') {
      astro.portalProgress += dt * 1.6;
      const targetX = level.length + 28;
      const targetY = -78;
      astro.x += (targetX - astro.x) * Math.min(1, dt * 7);
      astro.y += (targetY - astro.y) * Math.min(1, dt * 7);
      if (Math.random() < 0.7) {
        spawnParticles(astro.x, astro.y, 3, level.portalColor, 140, 4, 0.45);
      }
      if (astro.portalProgress >= 1) {
        finishGame(true);
      }
      return;
    }

    if (state !== 'playing') return;

    elapsed += dt;
    if (astro.hurtInvuln > 0) astro.hurtInvuln = Math.max(0, astro.hurtInvuln - dt);
    if (astro.slowTimer > 0) astro.slowTimer = Math.max(0, astro.slowTimer - dt);
    if (astro.boostTimer > 0) astro.boostTimer = Math.max(0, astro.boostTimer - dt);
    if (astro.sizeTimer > 0) {
      astro.sizeTimer = Math.max(0, astro.sizeTimer - dt);
      if (astro.sizeTimer === 0 && astro.sizeMode !== 'normal') {
        astro.sizeMode = 'normal';
        addFloatingText(astro.x, astro.y - 90, '✨ 体型恢复正常啦！', '#bae6fd', 1.15);
      }
    }
    const targetScale = astro.sizeMode === 'big' ? 1.46 : astro.sizeMode === 'mini' ? 0.62 : 1;
    astro.scale += (targetScale - astro.scale) * (1 - Math.exp(-10 * dt));

    if (astro.freezeCd > 0) astro.freezeCd = Math.max(0, astro.freezeCd - dt);
    if (astro.stealthCd > 0) astro.stealthCd = Math.max(0, astro.stealthCd - dt);
    if (astro.stealthTimer > 0) astro.stealthTimer = Math.max(0, astro.stealthTimer - dt);
    if (astro.shieldTimer > 0) astro.shieldTimer = Math.max(0, astro.shieldTimer - dt);
    if (astro.magnetTimer > 0) astro.magnetTimer = Math.max(0, astro.magnetTimer - dt);
    if (astro.jetpackTimer > 0) astro.jetpackTimer = Math.max(0, astro.jetpackTimer - dt);
    if (astro.blasterGlow > 0) astro.blasterGlow = Math.max(0, astro.blasterGlow - dt);

    // === 幻影天梯生命周期更新（宇航员踩到后闪烁倒计时 → 碎裂消失 → 稍后重聚！） ===
    for (const plat of level.platforms || []) {
      if (plat.state === 'shaking') {
        plat.vanishTimer -= dt;
        if (Math.random() < 0.38) {
          spawnParticles(
            plat.x + (Math.random() - 0.5) * plat.w * 0.85,
            -plat.yOffset + 6,
            1,
            '#fde047',
            70,
            2.8,
            0.28
          );
        }
        if (plat.vanishTimer <= 0) {
          plat.state = 'gone';
          plat.vanishTimer = 0;
          plat.respawnTimer = 4.2;
          sfx.platVanish();
          for (let k = -2; k <= 2; k++) {
            spawnParticles(plat.x + k * (plat.w * 0.18), -plat.yOffset + 4, 4, '#7dd3fc', 135, 3.8, 0.45);
          }
          if (astro.onPlatform === plat) {
            astro.onPlatform = null;
          }
          if (monster.onPlatform === plat) {
            monster.onPlatform = null;
            addFloatingText(monster.x, monster.y - 116, '😱 天梯消失！怪兽踩空啦！', '#fde047', 1.35);
          }
        }
      } else if (plat.state === 'gone') {
        plat.respawnTimer -= dt;
        if (plat.respawnTimer <= 0) {
          plat.state = 'solid';
          plat.respawnTimer = 0;
          plat.fadeIn = 0;
        }
      } else if (plat.fadeIn < 1) {
        plat.fadeIn = Math.min(1, plat.fadeIn + dt * 2.5);
      }
    }

    // 水平移动（加速道具与超级火箭触发极速冲刺，迷你形态更灵巧！）
    const speedFactor =
      (astro.slowTimer > 0 ? 0.58 : 1) *
      (astro.boostTimer > 0 ? BOOST_SPEED_MULT : astro.jetpackTimer > 0 ? 1.4 : 1) *
      (astro.sizeMode === 'mini' ? 1.12 : 1);
    let moveAxis = 0;
    if (Math.abs(input.joyX) > 0.01) {
      moveAxis = input.joyX;
    } else if (input.backward) {
      moveAxis = -1;
    } else if (input.forward || input.autoRun) {
      moveAxis = 1;
    }

    const targetVx = moveAxis * ASTRO_SPEED * speedFactor;
    astro.vx += (targetVx - astro.vx) * Math.min(1, dt * 14);
    if (Math.abs(moveAxis) > 0.08) {
      astro.facing = moveAxis > 0 ? 1 : -1;
      astro.runPhase += dt * 11 * speedFactor * Math.min(1, Math.abs(moveAxis) + 0.25);
    }

    // 极速冲刺 / 超级火箭粒子尾焰
    if ((astro.boostTimer > 0 || astro.jetpackTimer > 0) && Math.random() < 0.78) {
      spawnParticles(
        astro.x - astro.facing * 24,
        astro.y - 30 + (Math.random() - 0.5) * 20,
        1,
        Math.random() < 0.5 ? '#fde047' : astro.jetpackTimer > 0 ? '#f97316' : '#22d3ee',
        125,
        4.6,
        0.34
      );
    }

    // 下蹲（仅在地面、星球或天空浮台上有效；支持虚拟摇杆下拉下蹲）
    const onSurface = astro.y >= -0.5 || astro.onPlanet !== null || astro.onPlatform !== null;
    astro.ducking = (input.duck || input.joyDuck) && onSurface;

    const prevY = astro.y;
    astro.x = Math.max(60, Math.min(level.length + 40, astro.x + astro.vx * dt));

    // 安全星球 / 多层天空浮台站立与落脚判定
    if (astro.onPlanet) {
      const p = astro.onPlanet;
      const bob = Math.sin(worldTime * 2.2 + p.x * 0.01) * 5;
      const surfaceY = -(p.yOffset + p.r * 0.86) + bob;
      const standHalfWidth = p.r * 0.96;
      if (Math.abs(astro.x - p.x) <= standHalfWidth) {
        astro.y = surfaceY;
        astro.vy = 0;
        astro.jumpsUsed = 0;
        astro.coyoteTimer = COYOTE_TIME;
      } else {
        // 走出星球边缘，开始下落
        astro.onPlanet = null;
        astro.planetSafeAnnounced = false;
      }
    } else if (astro.onPlatform) {
      const plat = astro.onPlatform;
      if (plat.state === 'gone') {
        astro.onPlatform = null;
      } else {
        const surfaceY = -plat.yOffset;
        const halfW = plat.w * 0.5 + 12;
        if (Math.abs(astro.x - plat.x) <= halfW) {
          astro.y = surfaceY;
          astro.vy = 0;
          astro.jumpsUsed = 0;
          astro.coyoteTimer = COYOTE_TIME;
        } else {
          astro.onPlatform = null;
        }
      }
    } else {
      // 重力下落
      astro.vy += GRAVITY * dt;
      astro.y += astro.vy * dt;

      // 检测是否从上方落到安全星球顶部
      if (astro.vy >= 0) {
        for (const p of level.planets) {
          const bob = Math.sin(worldTime * 2.2 + p.x * 0.01) * 5;
          const surfaceY = -(p.yOffset + p.r * 0.86) + bob;
          const standHalfWidth = p.r * 0.96;
          if (
            Math.abs(astro.x - p.x) <= standHalfWidth &&
            prevY <= surfaceY + 18 &&
            astro.y >= surfaceY - 4
          ) {
            astro.y = surfaceY;
            astro.vy = 0;
            astro.jumpsUsed = 0;
            astro.coyoteTimer = COYOTE_TIME;
            astro.onPlanet = p;
            if (!astro.planetSafeAnnounced) {
              astro.planetSafeAnnounced = true;
              sfx.planetSafe();
              spawnParticles(astro.x, astro.y, 16, '#fde047', 130, 4, 0.45);
              addFloatingText(p.x, surfaceY - 82, '🪐 星球安全区！怪兽不会抓你！', '#fde047', 1.55);
            }
            break;
          }
        }
      }

      // 检测是否从上方落到多层幻影天梯（踩到就会倒计时消失！）
      if (!astro.onPlanet && astro.vy >= 0) {
        for (const plat of level.platforms || []) {
          if (plat.state === 'gone') continue;
          const surfaceY = -plat.yOffset;
          const halfW = plat.w * 0.5 + 12;
          if (
            Math.abs(astro.x - plat.x) <= halfW &&
            prevY <= surfaceY + 22 &&
            astro.y >= surfaceY - 4
          ) {
            if (plat.kind === 'spring') {
              // 🚀 弹射跳台：弹射冲天后迅速消散！
              astro.y = surfaceY - 2;
              astro.vy = SPRING_VELOCITY;
              astro.jumpsUsed = 1;
              astro.coyoteTimer = 0;
              astro.onPlatform = null;
              if (plat.state === 'solid') {
                plat.state = 'shaking';
                plat.vanishMax = 0.28;
                plat.vanishTimer = 0.28;
              }
              sfx.skyBounce();
              spawnParticles(astro.x, surfaceY, 20, '#38bdf8', 210, 4.5, 0.5);
              spawnParticles(astro.x, surfaceY, 12, '#fde047', 170, 4, 0.45);
              addFloatingText(plat.x, surfaceY - 56, '⬆️ 弹射冲天！', '#67e8f9', 1.15);
            } else {
              astro.y = surfaceY;
              astro.vy = 0;
              astro.jumpsUsed = 0;
              astro.coyoteTimer = COYOTE_TIME;
              astro.onPlatform = plat;
              if (plat.state === 'solid') {
                plat.state = 'shaking';
                plat.vanishMax = 0.92;
                plat.vanishTimer = 0.92;
                sfx.platCrack();
              }
              spawnParticles(astro.x, surfaceY, 8, '#fde047', 95, 3.2, 0.3);
            }
            break;
          }
        }
      }

      // 落地
      if (!astro.onPlanet && !astro.onPlatform) {
        if (astro.y >= 0) {
          astro.y = 0;
          astro.vy = 0;
          astro.jumpsUsed = 0;
          astro.coyoteTimer = COYOTE_TIME;
        } else {
          astro.coyoteTimer = Math.max(0, astro.coyoteTimer - dt);
        }
      }
    }

    // 跳跃缓冲
    if (input.jumpBuffer > 0) {
      input.jumpBuffer = Math.max(0, input.jumpBuffer - dt);
      if (executeJump()) {
        input.jumpBuffer = 0;
      }
    }

    // === 宇宙怪兽 AI（子关卡内安全暂停，大怪兽留在主关卡外等候！） ===
    monster.confused = false;
    monster.blockedByPlanet = false;

    if (!inSubLevel) {
    if (monster.waitTimer > 0) {
      monster.waitTimer = Math.max(0, monster.waitTimer - dt);
      monster.x = -70 + (1 - monster.waitTimer / MONSTER_WAIT_TIME) * 75;
      if (monster.waitTimer === 0) {
        addFloatingText(astro.x, astro.y - 105, '👾 宇宙怪兽开始追击啦！', '#fda4af', 1.4);
      }
    } else if (monster.frozenTimer > 0) {
      // 🧊 被冻住完全不能动！
      monster.frozenTimer = Math.max(0, monster.frozenTimer - dt);
      monster.vx = 0;
      monster.vy = 0;
      if (monster.frozenTimer === 0) {
        spawnParticles(monster.x, monster.y - 46, 18, '#bae6fd', 170, 5, 0.5);
        addFloatingText(monster.x, monster.y - 110, '💥 怪兽破冰解冻了！', '#fca5a5', 1.25);
      }
    } else if (monster.blockAnimTimer > 0) {
      // 🛡️ 举盾阻挡冰冻攻击时的短暂硬直
      monster.blockAnimTimer = Math.max(0, monster.blockAnimTimer - dt);
      monster.vx *= 0.85;
    } else if (astro.onPlanet) {
      // 🪐 核心规则：宇航员跳到星球上，怪兽就不会来抓他！
      monster.blockedByPlanet = true;
      const safeDist = astro.onPlanet.r + 120;
      const distToPlanet = monster.x - astro.onPlanet.x;
      if (Math.abs(distToPlanet) < safeDist) {
        // 如果太靠近安全星球，怪兽会被星球保护场逼退到安全距离之外！
        const pushDir = distToPlanet <= 0 ? -1 : 1;
        monster.vx = pushDir * 190;
        monster.x += monster.vx * dt;
      } else {
        // 在安全区外左右徘徊，绝不靠近抓宇航员
        monster.pacingPhase += dt * 2.2;
        monster.vx = Math.sin(monster.pacingPhase) * 45;
        monster.x += monster.vx * dt;
      }
      monster.runPhase += dt * 4;
    } else if (astro.stealthTimer > 0) {
      // 👻 宇航员隐身中：怪兽看不到目标，疑惑缓慢徘徊
      monster.confused = true;
      monster.pacingPhase += dt * 2.8;
      monster.vx = Math.sin(monster.pacingPhase) * 65;
      monster.x = Math.max(-40, monster.x + monster.vx * dt);
      monster.runPhase += dt * 4.5;
    } else {
      // 正常追击宇航员 + 怪兽专属特技（火焰/机甲冲刺、幻影闪烁瞬移、章鱼/巨龙悬浮）
      const sp = monster.species || MONSTER_SPECIES[0];
      const dx = astro.x - monster.x;
      const dir = dx >= 0 ? 1 : -1;
      let speedMult = sp.speedMult || 1.0;

      if (monster.abilityTimer > 0) {
        monster.abilityTimer = Math.max(0, monster.abilityTimer - dt);
        if (sp.trait === 'dash') {
          speedMult *= 1.24;
          if (Math.random() < 0.55) {
            spawnParticles(monster.x - dir * 24, monster.y - 36, 1, sp.accent, 90, 4.5, 0.35);
          }
        }
      } else if (monster.blinkCharge > 0) {
        monster.blinkCharge -= dt;
        speedMult *= 0.45;
        if (monster.blinkCharge <= 0) {
          monster.blinkCharge = 0;
          const jumpDist = Math.min(180, Math.max(0, Math.abs(dx) - 165));
          if (jumpDist > 40) {
            spawnParticles(monster.x, monster.y - 45, 16, '#34d399', 160, 4.5, 0.45);
            monster.x += dir * jumpDist;
            spawnParticles(monster.x, monster.y - 45, 16, '#a7f3d0', 160, 4.5, 0.45);
            addFloatingText(monster.x, monster.y - 118, '👻 幻影瞬移！', '#34d399', 1.1);
          }
          monster.abilityCd = randRange(5.5, 7.8);
        }
      } else if (sp.trait === 'dash' || sp.trait === 'blink') {
        monster.abilityCd -= dt;
        if (monster.abilityCd <= 0 && Math.abs(dx) > 220) {
          if (sp.trait === 'dash') {
            monster.abilityTimer = 1.45;
            monster.abilityCd = randRange(5.2, 7.6);
            addFloatingText(monster.x, monster.y - 118, `${sp.emoji} 加速冲刺！`, sp.accent, 1.15);
          } else if (sp.trait === 'blink') {
            monster.blinkCharge = 0.85;
            addFloatingText(monster.x, monster.y - 118, '👻 准备瞬移...', '#6ee7b7', 0.9);
          }
        }
      }

      const boost = Math.abs(dx) > 680 ? 1.16 : 1.0;
      monster.vx = dir * level.monsterSpeed * speedMult * boost;
      monster.x += monster.vx * dt;
      monster.runPhase += dt * (monster.abilityTimer > 0 ? 12.5 : 8.5);
    }

    // === 怪兽立体追击系统：可跳上天空台阶 / 振翅升空追到平台上来！ ===
    if (monster.waitTimer <= 0 && monster.frozenTimer <= 0) {
      const sp = monster.species || MONSTER_SPECIES[0];
      const isFlyer = sp.trait === 'fly' || sp.trait === 'float' || sp.trait === 'blink';
      const activelyChasing =
        monster.blockAnimTimer <= 0 && !astro.onPlanet && astro.stealthTimer <= 0;

      if (monster.jumpCd > 0) {
        monster.jumpCd = Math.max(0, monster.jumpCd - dt);
      }

      if (isFlyer) {
        // 飞龙 / 章鱼王 / 幻影怪：直接悬浮升空追上高空台阶（安全星球时降回地面外徘徊）
        const desiredY = activelyChasing ? Math.min(0, astro.y) : 0;
        const diffY = desiredY - monster.y;
        const maxStep = (diffY < 0 ? 185 : 225) * dt;
        if (Math.abs(diffY) <= maxStep) {
          monster.y = desiredY;
        } else {
          monster.y += Math.sign(diffY) * maxStep;
        }
        monster.vy = 0;
        monster.onPlatform = null;
      } else {
        // 跳跃型怪兽（紫星怪 / 熔岩独眼龙 / 钢铁机甲怪）：真实逐层跳上天空台阶！
        const prevMY = monster.y;
        if (monster.onPlatform) {
          const mp = monster.onPlatform;
          if (mp.state === 'gone') {
            monster.onPlatform = null;
          } else if (Math.abs(monster.x - mp.x) <= mp.w * 0.5 + 22) {
            monster.y = -mp.yOffset;
            monster.vy = 0;
          } else {
            // 走到平台边缘时，若宇航员还在高处，顺势起跳跨向下一个台阶！
            monster.onPlatform = null;
            if (activelyChasing && astro.y <= monster.y + 30 && monster.jumpCd <= 0) {
              monster.vy = -740;
              monster.jumpCd = 0.55;
              spawnParticles(monster.x, monster.y - 6, 8, sp.accent, 120, 4, 0.35);
            }
          }
        }

        // 判断是否起跳爬上更高的天空平台
        const monsterGrounded = monster.y >= -0.5 || monster.onPlatform !== null;
        if (activelyChasing && monsterGrounded && monster.jumpCd <= 0 && astro.y < monster.y - 46) {
          const nearHigherPlat = (level.platforms || []).some(
            (p) =>
              p.state !== 'gone' &&
              p.yOffset > -monster.y + 28 &&
              p.yOffset <= -monster.y + 205 &&
              Math.abs(p.x - monster.x) < 280
          );
          if (nearHigherPlat || Math.abs(astro.x - monster.x) < 220) {
            monster.vy = -830;
            monster.onPlatform = null;
            monster.jumpCd = 0.65;
            spawnParticles(monster.x, monster.y - 6, 12, sp.accent, 150, 4.5, 0.4);
          }
        }

        if (!monster.onPlatform) {
          monster.vy += GRAVITY * 0.92 * dt;
          monster.y += monster.vy * dt;

          // 检测怪兽从上方落到天空台阶上
          if (monster.vy >= 0 && activelyChasing) {
            for (const plat of level.platforms || []) {
              if (plat.state === 'gone') continue;
              const surfaceY = -plat.yOffset;
              const halfW = plat.w * 0.5 + 18;
              if (
                Math.abs(monster.x - plat.x) <= halfW &&
                prevMY <= surfaceY + 26 &&
                monster.y >= surfaceY - 4
              ) {
                if (plat.kind === 'spring' && astro.y < surfaceY - 30) {
                  // 怪兽踩到弹射跳台也会一起弹上更高层！
                  monster.y = surfaceY - 2;
                  monster.vy = -960;
                  monster.onPlatform = null;
                  spawnParticles(monster.x, surfaceY, 14, sp.accent, 180, 4.5, 0.4);
                } else {
                  monster.y = surfaceY;
                  monster.vy = 0;
                  monster.onPlatform = plat;
                  spawnParticles(monster.x, surfaceY, 6, sp.accent, 90, 3.5, 0.3);
                }
                break;
              }
            }
          }

          if (!monster.onPlatform && monster.y >= 0) {
            monster.y = 0;
            monster.vy = 0;
          }
        }
      }
    }
    } // end !inSubLevel monster AI

    // === 碰撞检测：收集物（含 🎁 随机宝箱 + 🎒 可用星际道具 + 🧲 磁铁吸引！） ===
    const astroCenterY = astro.y - (astro.ducking ? 24 : 40) * astro.scale;
    const pickupPad = 28 * Math.max(0.85, astro.scale);
    for (const item of collectibles) {
      if (item.collected) continue;
      let dx = astro.x - item.x;
      let dy = astroCenterY - item.y;
      if (astro.magnetTimer > 0) {
        const dist = Math.hypot(dx, dy);
        if (dist > 4 && dist < 360) {
          const pull = Math.min(dist, 560 * dt);
          item.x += (dx / dist) * pull;
          item.y += (dy / dist) * pull;
          dx = astro.x - item.x;
          dy = astroCenterY - item.y;
        }
      }
      if (dx * dx + dy * dy < (item.r + pickupPad) * (item.r + pickupPad)) {
        item.collected = true;
        if (item.type === 'star') {
          astro.stars += 1;
          sfx.star();
          spawnParticles(item.x, item.y, 10, '#fde047', 120, 3.8, 0.4);
        } else if (item.type === 'heart') {
          astro.hp = Math.min(MAX_HP, astro.hp + 25);
          sfx.heal();
          spawnParticles(item.x, item.y, 14, '#f472b6', 140, 4.5, 0.5);
          addFloatingText(item.x, item.y - 24, '💖 +25 能量', '#f9a8d4', 1.1);
        } else if (item.type === 'battery') {
          astro.freezeCd = Math.max(0, astro.freezeCd - 2.6);
          astro.stealthCd = Math.max(0, astro.stealthCd - 2.6);
          sfx.battery();
          spawnParticles(item.x, item.y, 14, '#38bdf8', 150, 4.5, 0.5);
          addFloatingText(item.x, item.y - 24, '⚡ 技能快速充能！', '#67e8f9', 1.2);
        } else if (item.type === 'boost') {
          astro.boostTimer = Math.max(astro.boostTimer, BOOST_DURATION);
          astro.slowTimer = 0;
          sfx.speedBoost();
          spawnParticles(item.x, item.y, 22, '#fde047', 210, 5, 0.55);
          spawnParticles(item.x, item.y, 14, '#22d3ee', 180, 4, 0.45);
          addFloatingText(item.x, item.y - 28, '🚀 极速冲刺！速度飙升！', '#fde047', 1.35);
        } else if (item.type === 'gadget') {
          const gid = item.gadgetId || pickRandom(USABLE_ITEM_KEYS);
          const g = USABLE_ITEMS[gid] || USABLE_ITEMS.shield;
          astro.heldItem = g.id;
          sfx.itemPickup();
          spawnParticles(item.x, item.y, 18, g.color, 180, 4.5, 0.5);
          addFloatingText(item.x, item.y - 30, `🎒 获得道具【${g.emoji} ${g.name}】！`, g.color, 1.45);
          updateSkillButtons();
        } else if (item.type === 'chest') {
          sfx.chestOpen();
          spawnParticles(item.x, item.y, 20, '#fde047', 190, 5, 0.55);
          spawnParticles(item.x, item.y, 16, '#f472b6', 170, 4.5, 0.5);
          const choices = ['big', 'mini', 'outfit'].filter((c) => c !== astro.sizeMode);
          const reward = pickRandom(choices);
          if (reward === 'big') {
            astro.sizeMode = 'big';
            astro.sizeTimer = 8.5;
            addFloatingText(item.x, item.y - 34, '🎁 变大啦！超级巨人宇航员！', '#fde047', 1.55);
          } else if (reward === 'mini') {
            astro.sizeMode = 'mini';
            astro.sizeTimer = 8.5;
            addFloatingText(item.x, item.y - 34, '🎁 变小啦！迷你灵巧形态！', '#67e8f9', 1.55);
          } else {
            const candidates = ASTRO_OUTFITS.map((_, i) => i).filter((i) => i !== astro.outfitIdx);
            astro.outfitIdx = pickRandom(candidates);
            const suit = ASTRO_OUTFITS[astro.outfitIdx];
            addFloatingText(item.x, item.y - 34, `🎁 换装！穿上【${suit.name}】！`, '#f9a8d4', 1.6);
          }
        }
      }
    }

    // === 动态障碍物移动 + 碰撞检测 ===
    const aLeft = astro.x - 16 * astro.scale;
    const aRight = astro.x + 16 * astro.scale;
    const aTop = astro.y - (astro.ducking ? 42 : 74) * astro.scale;
    const aBottom = astro.y - 4;
    const dmg = level.damageBase || 20;

    for (const obs of level.obstacles) {
      // 动态障碍更新：火球流星迎面飞来、巡逻飞碟左右摇摆或冲刺
      if (obs.type === 'comet') {
        if (!obs.activated && obs.x - astro.x < 780) {
          obs.activated = true;
        }
        if (obs.activated) {
          obs.x -= obs.speedX * dt;
        }
      } else if (obs.type === 'ufo') {
        if (obs.swoopSpeed && obs.x - astro.x < 760) {
          obs.x -= obs.swoopSpeed * dt;
        } else if (obs.patrolAmp) {
          obs.x = obs.baseX + Math.sin(worldTime * obs.patrolSpd + obs.patrolPhase) * obs.patrolAmp;
        }
      } else if (obs.type === 'slimeMob' || obs.type === 'orbMob') {
        obs.x = obs.baseX + Math.sin(worldTime * obs.patrolSpd + obs.patrolPhase) * obs.patrolAmp;
      }

      let oLeft = obs.x - obs.w * 0.42;
      let oRight = obs.x + obs.w * 0.42;
      let oTop = 0;
      let oBottom = 0;

      if (
        obs.type === 'meteor' ||
        obs.type === 'laserLow' ||
        obs.type === 'laserTall' ||
        obs.type === 'comet' ||
        obs.type === 'slimeMob' ||
        obs.type === 'orbMob'
      ) {
        oTop = -obs.h + 6;
        oBottom = 0;
      } else if (obs.type === 'blackhole') {
        oTop = -18;
        oBottom = 0;
      } else if (obs.type === 'ufo' || obs.type === 'beam') {
        const hover = obs.type === 'ufo' ? Math.sin(worldTime * 3 + obs.x) * 5 : 0;
        oBottom = -obs.bottomY + hover;
        oTop = oBottom - 44;
      }

      const overlap = aRight > oLeft && aLeft < oRight && aBottom > oTop && aTop < oBottom;
      if (overlap) {
        if (obs.type === 'blackhole') {
          astro.slowTimer = 1.35;
          damageAstro(Math.max(14, dmg - 4), `🌀 踩到引力黑洞！减速 -${Math.max(14, dmg - 4)}`);
        } else if (obs.type === 'slimeMob') {
          damageAstro(dmg, `👽 被外星史莱姆撞到！-${dmg}`);
        } else if (obs.type === 'orbMob') {
          damageAstro(dmg, `👁️ 被电球小怪电到！-${dmg}`);
        } else if (obs.type === 'comet') {
          damageAstro(dmg + 5, `🔥 被火球流星撞到！-${dmg + 5}`);
        } else if (obs.type === 'laserTall') {
          damageAstro(dmg + 4, `⚡ 高能激光柱！用二段跳 -${dmg + 4}`);
        } else if (obs.type === 'ufo') {
          damageAstro(dmg, `🛸 撞到巡逻飞碟！-${dmg}`);
        } else if (obs.type === 'beam') {
          damageAstro(dmg, `⚡ 碰到高空激光！记得下蹲 -${dmg}`);
        } else {
          damageAstro(dmg, `☄️ 撞到太空障碍！-${dmg}`);
        }
      }
    }

    // === 天空平台巡逻小怪更新与碰撞检测（隐身可无伤穿过，天梯消失时史莱姆同步退场！） ===
    for (const sm of level.skyMonsters || []) {
      if (sm.type === 'skySlime' && sm.plat && sm.plat.state === 'gone') continue;
      sm.x = sm.baseX + Math.sin(worldTime * sm.patrolSpd + sm.patrolPhase) * sm.patrolAmp;
      if (astro.stealthTimer > 0) continue;
      const mLeft = sm.x - sm.w * 0.4;
      const mRight = sm.x + sm.w * 0.4;
      const mBottom = -sm.yOffset;
      const mTop = mBottom - sm.h + 6;
      const hitSkyMob = aRight > mLeft && aLeft < mRight && aBottom > mTop && aTop < mBottom;
      if (hitSkyMob) {
        const mobDmg = Math.max(14, dmg - 4);
        const label =
          sm.type === 'skyBat'
            ? `🦇 被高空飞怪撞到！-${mobDmg}`
            : sm.type === 'skyOrb'
            ? `👁️ 被浮台电球怪电到！-${mobDmg}`
            : `👽 撞到浮台小怪兽！-${mobDmg}`;
        damageAstro(mobDmg, label);
      }
    }

    // === 碰撞检测：怪兽抓捕 ===
    const canMonsterCatch =
      !inSubLevel &&
      monster.waitTimer <= 0 &&
      monster.frozenTimer <= 0 &&
      monster.blockAnimTimer <= 0 &&
      astro.stealthTimer <= 0 &&
      astro.onPlanet === null;

    if (canMonsterCatch) {
      const distX = Math.abs(astro.x - monster.x);
      const distY = Math.abs(astro.y - monster.y);
      if (distX < 40 && distY < 66) {
        if (astro.shieldTimer > 0) {
          // 🛡️ 能量护盾弹飞追击大怪兽！
          const pushDir = monster.x <= astro.x ? -1 : 1;
          monster.x = Math.max(-100, monster.x + pushDir * 175);
          monster.blockAnimTimer = Math.max(monster.blockAnimTimer, 1.3);
          monster.onPlatform = null;
          astro.shieldTimer = Math.max(0, astro.shieldTimer - 1.5);
          sfx.monsterBlock();
          spawnParticles(astro.x, astro.y - 40, 24, '#38bdf8', 220, 5, 0.55);
          addFloatingText(astro.x, astro.y - 102, '🛡️ 护盾弹飞大怪兽！', '#67e8f9', 1.4);
        } else {
          finishGame(
            false,
            '哎呀，被宇宙怪兽追上啦！记得用 🪐 安全星球躲避、👻 隐身、🛡️ 护盾或 💣 震荡星雷击退它！'
          );
          return;
        }
      }
    }

    // === 秘境子关卡传送门 & 马里奥绿水管回归检测 ===
    if (inSubLevel && subLevel) {
      // 走到或跳到子关卡终点的 🟢 绿水管即刻传送回主关卡！
      if (Math.abs(astro.x - subLevel.exitPipeX) < 48 && astro.y > -112) {
        exitSubLevel();
        return;
      }
    } else {
      // 主关卡中触碰尚未探索的 🌌 秘境传送门 → 传送到子关卡！
      for (const sp of level.subPortals || []) {
        if (sp.used) continue;
        if (Math.abs(astro.x - sp.x) < 44 && astro.y > -115) {
          enterSubLevel(sp);
          return;
        }
      }

      // === 终点检测：冲进星际传送门 🌀 ===
      if (astro.x >= level.length - 18) {
        state = 'enteringPortal';
        astro.portalProgress = 0;
        astro.onPlanet = null;
        astro.onPlatform = null;
        spawnParticles(level.length + 20, -76, 36, level.portalColor, 240, 5.5, 0.75);
        addFloatingText(level.length, -145, '🌀 冲进传送门啦！', '#67e8f9', 1.4);
      }
    }

    // 摄像机帧率无关平滑跟随（水平顺滑 + 高空大死区，普通跳跃绝不抖屏！）
    const targetCamX = Math.max(0, Math.min(level.length - stageW * 0.52, astro.x - stageW * 0.36));
    const smoothX = 1 - Math.exp(-8.5 * dt);
    cameraX += (targetCamX - cameraX) * smoothX;

    // 忽略平台/星球微小上下波动，仅在真正跃上高空（超过 205px）后连续平滑抬升镜头
    const camRefY = astro.onPlatform
      ? -astro.onPlatform.yOffset
      : astro.onPlanet
      ? -(astro.onPlanet.yOffset + astro.onPlanet.r * 0.86)
      : astro.y;
    const skyDeadzone = 205;
    const targetCamY = camRefY < -skyDeadzone ? Math.max(-520, camRefY + skyDeadzone) : 0;
    const smoothY = 1 - Math.exp(-(targetCamY < cameraY ? 4.8 : 3.8) * dt);
    cameraY += (targetCamY - cameraY) * smoothY;
    if (Math.abs(cameraY) < 0.35 && targetCamY === 0) cameraY = 0;

    // 实时计算怪兽逼近紧张度（仅用于柔和的屏幕边缘氛围提示，不再干扰背景音乐速度）
    const monsterThreat =
      monster.waitTimer <= 0 &&
      monster.frozenTimer <= 0 &&
      astro.onPlanet === null &&
      astro.stealthTimer <= 0;
    let targetTension = 0;
    if (monsterThreat) {
      const distX = Math.abs(astro.x - monster.x);
      const altitudeEase = Math.max(0.45, 1 - Math.max(0, -astro.y) / 680);
      targetTension = Math.max(0, Math.min(1, (540 - distX) / 435)) * altitudeEase;
    }
    dangerTension += (targetTension - dangerTension) * (1 - Math.exp(-4.5 * dt));

    updateHud();
    updateSkillButtons();
    // 背景音乐保持稳定原速，仅在安全星球/隐身时略微柔和音色
    const targetMood = astro.onPlanet || astro.stealthTimer > 0 ? 'safe' : 'chase';
    sfx.setDynamicParams({ mood: targetMood });
  }

  // === 绘制辅助 ===
  function drawStarShape(x, y, spikes, outerR, innerR) {
    ctx.beginPath();
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.moveTo(x, y - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(x + Math.cos(rot) * outerR, y + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(x + Math.cos(rot) * innerR, y + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  function drawBackground(level) {
    const viewGroundY = groundY - cameraY;
    // 宇宙渐变夜空（随登高展现更深邃的高空极光星空）
    const sky = ctx.createLinearGradient(0, 0, 0, Math.max(stageH, viewGroundY));
    sky.addColorStop(0, level.skyTop);
    sky.addColorStop(0.55, level.skyMid);
    sky.addColorStop(1, level.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, stageW, stageH);

    // 高空极光带（跳上天空时更绚丽！）
    const skyReveal = Math.min(1, Math.max(0.18, -cameraY / 260 + 0.18));
    const auroraY = stageH * 0.24 - cameraY * 0.18;
    const auroraGrad = ctx.createLinearGradient(0, auroraY - 65, stageW, auroraY + 65);
    auroraGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    auroraGrad.addColorStop(0.35, `rgba(56, 189, 248, ${(0.18 * skyReveal).toFixed(3)})`);
    auroraGrad.addColorStop(0.68, `rgba(192, 132, 252, ${(0.2 * skyReveal).toFixed(3)})`);
    auroraGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = auroraGrad;
    ctx.beginPath();
    ctx.moveTo(0, auroraY - 30);
    for (let x = 0; x <= stageW + 80; x += 80) {
      const wave = Math.sin(x * 0.008 + worldTime * 1.1 - cameraX * 0.0008) * 26;
      ctx.lineTo(x, auroraY + wave - 28);
    }
    for (let x = stageW + 80; x >= 0; x -= 80) {
      const wave = Math.sin(x * 0.008 + worldTime * 1.1 - cameraX * 0.0008 + 1.2) * 24;
      ctx.lineTo(x, auroraY + wave + 38);
    }
    ctx.closePath();
    ctx.fill();

    // 柔和星云团
    const nebX1 = ((stageW * 0.25 - cameraX * 0.05) % (stageW + 420) + (stageW + 420)) % (stageW + 420) - 210;
    const nebY1 = stageH * 0.28 - cameraY * 0.22;
    const nebG1 = ctx.createRadialGradient(nebX1, nebY1, 20, nebX1, nebY1, 240);
    nebG1.addColorStop(0, level.nebulaA);
    nebG1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nebG1;
    ctx.fillRect(0, 0, stageW, stageH);

    const nebX2 = ((stageW * 0.78 - cameraX * 0.08) % (stageW + 460) + (stageW + 460)) % (stageW + 460) - 230;
    const nebY2 = stageH * 0.22 - cameraY * 0.3;
    const nebG2 = ctx.createRadialGradient(nebX2, nebY2, 16, nebX2, nebY2, 260);
    nebG2.addColorStop(0, level.nebulaB);
    nebG2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nebG2;
    ctx.fillRect(0, 0, stageW, stageH);

    // 闪烁星星（垂直随镜头视差滚动）
    for (const s of bgStars) {
      const sx = ((s.x - cameraX * s.parallax) % (stageW + 80) + (stageW + 80)) % (stageW + 80) - 40;
      const sy = ((s.y - cameraY * (0.28 + s.parallax * 1.6)) % (stageH + 60) + (stageH + 60)) % (stageH + 60) - 30;
      if (sy > viewGroundY - 6) continue;
      const alpha = 0.45 + 0.55 * Math.sin(worldTime * 2.6 + s.twinkleOffset);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 远景流星
    for (const st of shootingStars) {
      const alpha = st.life / st.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 0.14, st.y - st.vy * 0.14);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 0.14, st.y - st.vy * 0.14);
      ctx.stroke();
      ctx.restore();
    }

    // 远景太空山脉剪影
    if (viewGroundY < stageH + 120) {
      ctx.fillStyle = 'rgba(15, 23, 58, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, viewGroundY);
      for (let x = 0; x <= stageW + 60; x += 60) {
        const wx = x + cameraX * 0.16;
        const h = 36 + Math.sin(wx * 0.008) * 24 + Math.cos(wx * 0.019) * 14;
        ctx.lineTo(x, viewGroundY - h);
      }
      ctx.lineTo(stageW, viewGroundY);
      ctx.closePath();
      ctx.fill();
    }

    // 太空星轨地面
    if (viewGroundY < stageH) {
      const groundGrad = ctx.createLinearGradient(0, viewGroundY, 0, Math.max(stageH, viewGroundY + 120));
      groundGrad.addColorStop(0, level.groundTop);
      groundGrad.addColorStop(1, level.groundBottom);
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, viewGroundY, stageW, stageH - viewGroundY + 4);

      // 地面霓虹能量轨
      ctx.fillStyle = level.railColor;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(0, viewGroundY, stageW, 4);
      ctx.globalAlpha = 0.25;
      ctx.fillRect(0, viewGroundY + 4, stageW, 8);
      ctx.globalAlpha = 1;

      // 地面陨石坑与刻度灯
      const startTile = Math.floor(cameraX / 120) * 120;
      for (let wx = startTile; wx < cameraX + stageW + 140; wx += 120) {
        const sx = wx - cameraX;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(sx, viewGroundY + 14, 44, 4);
        ctx.fillStyle = 'rgba(10, 14, 38, 0.35)';
        ctx.beginPath();
        ctx.ellipse(sx + 68, viewGroundY + 42, 22, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // === 绘制多层幻影天梯与弹射跳台（踩上闪烁倒计时 → 消散 → 稍后重聚！） ===
  function drawSkyPlatforms(level) {
    const tierColors = ['#38bdf8', '#a78bfa', '#f472b6', '#fde047'];
    for (const plat of level.platforms || []) {
      const baseSx = plat.x - cameraX;
      if (baseSx < -plat.w - 40 || baseSx > stageW + plat.w + 40) continue;
      const sy = groundY - plat.yOffset;
      const halfW = plat.w * 0.5;
      const accent = plat.kind === 'spring' ? '#22d3ee' : tierColors[(plat.tier - 1) % tierColors.length];

      // 消散中的幻影轮廓提示
      if (plat.state === 'gone') {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.roundRect(baseSx - halfW, sy, plat.w, 14, 7);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }

      const isShaking = plat.state === 'shaking';
      const ratio = isShaking ? Math.max(0, plat.vanishTimer / Math.max(0.1, plat.vanishMax)) : 1;
      const jitterX = isShaking ? Math.sin(worldTime * 54 + plat.x) * (1 - ratio) * 4.5 : 0;
      const sx = baseSx + jitterX;
      const isStanding = astro.onPlatform === plat;

      ctx.save();
      ctx.globalAlpha = isShaking ? 0.45 + ratio * 0.55 : plat.fadeIn ?? 1;

      // 浮台底部悬浮能量喷焰
      const thrustGrad = ctx.createRadialGradient(sx, sy + 18, 4, sx, sy + 18, halfW * 0.8);
      thrustGrad.addColorStop(
        0,
        isShaking
          ? 'rgba(251, 113, 133, 0.5)'
          : plat.kind === 'spring'
          ? 'rgba(253, 224, 71, 0.45)'
          : 'rgba(56, 189, 248, 0.28)'
      );
      thrustGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = thrustGrad;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 18, halfW * 0.85, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // 浮台本体
      const bodyGrad = ctx.createLinearGradient(sx - halfW, sy, sx - halfW, sy + 18);
      bodyGrad.addColorStop(0, isShaking ? '#581c87' : isStanding ? '#334155' : '#1e2952');
      bodyGrad.addColorStop(1, '#0b112b');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = isShaking ? '#fda4af' : isStanding ? '#fef08a' : accent;
      ctx.lineWidth = isShaking || isStanding ? 2.6 : 2;
      ctx.beginPath();
      ctx.roundRect(sx - halfW, sy, plat.w, 16, 8);
      ctx.fill();
      ctx.stroke();

      // 顶部霓虹踏板光条（踩上后变成缩短消失倒计时条！）
      const barW = Math.max(4, (plat.w - 16) * ratio);
      ctx.fillStyle = isShaking ? (ratio < 0.38 ? '#fb7185' : '#fde047') : isStanding ? '#fef08a' : accent;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.roundRect(sx - barW * 0.5, sy + 2, barW, 4, 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (isShaking) {
        ctx.font = 'bold 10px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = ratio < 0.4 ? '#fda4af' : '#fef08a';
        ctx.fillText('✨ 即将消失!', sx, sy + 28);
      } else if (plat.kind === 'spring') {
        // 向上脉冲弹射箭头
        const lift = (worldTime * 22) % 14;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let k = 0; k < 2; k++) {
          const ay = sy - 8 - ((lift + k * 7) % 14);
          ctx.globalAlpha = 1 - ((lift + k * 7) % 14) / 14;
          ctx.beginPath();
          ctx.moveTo(sx - 12, ay + 6);
          ctx.lineTo(sx, ay);
          ctx.lineTo(sx + 12, ay + 6);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.font = 'bold 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('⬆️ 弹射跳台', sx, sy + 30);
      } else if (plat.tier >= 3) {
        ctx.font = 'bold 10px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = accent;
        ctx.fillText(plat.tier === 4 ? '✨ 深空幻影梯' : '☁️ 高空幻影梯', sx, sy + 28);
      }
      ctx.restore();
    }
  }

  // === 绘制天空平台巡逻小怪兽（史莱姆 / 独眼电球 / 太空小翼怪） ===
  function drawSkyMonsters(level) {
    for (const sm of level.skyMonsters || []) {
      if (sm.type === 'skySlime' && sm.plat && sm.plat.state === 'gone') continue;
      const sx = sm.x - cameraX;
      if (sx < -80 || sx > stageW + 80) continue;
      const baseY = groundY - sm.yOffset;

      ctx.save();
      if (sm.type === 'skySlime') {
        const hop = Math.abs(Math.sin(worldTime * 6 + sm.patrolPhase)) * 5;
        const cy = baseY - 16 - hop;
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#bbf7d0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sx, cy, 19, 16, 0, Math.PI, 0);
        ctx.lineTo(sx + 19, baseY - hop);
        ctx.lineTo(sx - 19, baseY - hop);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 两只小恶魔角与大眼
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(sx - 11, cy - 12);
        ctx.lineTo(sx - 15, cy - 22);
        ctx.lineTo(sx - 5, cy - 14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(sx + 11, cy - 12);
        ctx.lineTo(sx + 15, cy - 22);
        ctx.lineTo(sx + 5, cy - 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(sx - 6, cy - 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx + 6, cy - 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(sx - 6, cy - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx + 6, cy - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (sm.type === 'skyOrb') {
        const hover = Math.sin(worldTime * 6 + sm.patrolPhase) * 4;
        const cy = baseY - 22 + hover;
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, cy, 20, worldTime * 4, worldTime * 4 + Math.PI * 1.4);
        ctx.stroke();
        ctx.fillStyle = '#db2777';
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, cy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(sx, cy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(sx, cy, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(sx, cy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // skyBat：紫色太空小翼怪
        const flap = Math.sin(worldTime * 13 + sm.patrolPhase) * 9;
        const cy = baseY - 24 + Math.sin(worldTime * 5 + sm.patrolPhase) * 4;
        ctx.fillStyle = '#a855f7';
        ctx.strokeStyle = '#e9d5ff';
        ctx.lineWidth = 1.6;
        // 左翼
        ctx.beginPath();
        ctx.moveTo(sx - 10, cy);
        ctx.quadraticCurveTo(sx - 26, cy - 16 - flap, sx - 28, cy + 4 - flap * 0.4);
        ctx.lineTo(sx - 10, cy + 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 右翼
        ctx.beginPath();
        ctx.moveTo(sx + 10, cy);
        ctx.quadraticCurveTo(sx + 26, cy - 16 - flap, sx + 28, cy + 4 - flap * 0.4);
        ctx.lineTo(sx + 10, cy + 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 身体
        ctx.fillStyle = '#7e22ce';
        ctx.beginPath();
        ctx.arc(sx, cy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 发光双眼
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(sx - 4.5, cy - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx + 4.5, cy - 2, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // === 绘制安全星球 🪐（宇航员跳上去怪兽就不来抓！） ===
  function drawSafePlanets(level) {
    for (const p of level.planets) {
      const sx = p.x - cameraX;
      if (sx < -160 || sx > stageW + 160) continue;

      const bob = Math.sin(worldTime * 2.2 + p.x * 0.01) * 5;
      const sy = groundY - p.yOffset + bob;
      const isActive = astro.onPlanet === p;

      ctx.save();

      // 安全区保护光圈（站上去后更明亮！）
      const auraR = p.r + (isActive ? 26 + Math.sin(worldTime * 8) * 4 : 15 + Math.sin(worldTime * 3) * 2);
      const aura = ctx.createRadialGradient(sx, sy, p.r * 0.65, sx, sy, auraR);
      if (isActive) {
        aura.addColorStop(0, 'rgba(253, 224, 71, 0.48)');
        aura.addColorStop(0.65, 'rgba(56, 189, 248, 0.26)');
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else {
        aura.addColorStop(0, 'rgba(103, 232, 249, 0.26)');
        aura.addColorStop(1, 'rgba(103, 232, 249, 0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(sx, sy, auraR, 0, Math.PI * 2);
      ctx.fill();

      // 虚线保护罩环
      ctx.strokeStyle = isActive ? 'rgba(253, 224, 71, 0.85)' : 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = isActive ? 2.8 : 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(sx, sy, p.r + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 行星后半光环
      if (p.ring) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-0.18);
        ctx.strokeStyle = p.ringColor || '#fde047';
        ctx.lineWidth = 7;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.ellipse(0, 2, p.r * 1.55, p.r * 0.34, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 星球本体
      const sphereGrad = ctx.createRadialGradient(
        sx - p.r * 0.3,
        sy - p.r * 0.35,
        p.r * 0.12,
        sx,
        sy,
        p.r
      );
      sphereGrad.addColorStop(0, p.colorA);
      sphereGrad.addColorStop(1, p.colorB);
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
      ctx.fill();

      // 星球花纹与陨石坑
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.ellipse(sx - p.r * 0.26, sy - p.r * 0.14, p.r * 0.22, p.r * 0.12, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx + p.r * 0.28, sy + p.r * 0.22, p.r * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // 顶部落脚高光弧（直观提示可跳上去站稳）
      ctx.strokeStyle = isActive ? '#fef08a' : 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(sx, sy, p.r - 2, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();

      // 行星前半光环
      if (p.ring) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-0.18);
        ctx.strokeStyle = p.ringColor || '#fde047';
        ctx.lineWidth = 7;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 2, p.r * 1.55, p.r * 0.34, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // 星球安全区标签
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isActive ? '#fef08a' : '#e0f2fe';
      ctx.fillText(isActive ? '🛡️ 安全区保护中' : '🪐 安全星球', sx, sy + p.r + 26);

      ctx.restore();
    }
  }

  // === 绘制障碍物 ===
  function drawObstacles(level) {
    for (const obs of level.obstacles) {
      const sx = obs.x - cameraX;
      if (sx < -160 || sx > stageW + 160) continue;

      ctx.save();
      if (obs.type === 'meteor') {
        // 炽热太空陨石堆
        const r = obs.w * 0.52;
        const cy = groundY - obs.h * 0.52;
        const grad = ctx.createRadialGradient(sx - 8, cy - 10, 4, sx, cy, r);
        grad.addColorStop(0, '#fdba74');
        grad.addColorStop(0.55, '#c2410c');
        grad.addColorStop(1, '#431407');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sx - r, groundY);
        ctx.lineTo(sx - r * 0.85, cy - r * 0.45);
        ctx.lineTo(sx - r * 0.2, cy - r * 0.92);
        ctx.lineTo(sx + r * 0.55, cy - r * 0.65);
        ctx.lineTo(sx + r, cy + r * 0.15);
        ctx.lineTo(sx + r * 0.82, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (obs.type === 'laserLow' || obs.type === 'laserTall') {
        // 地面激光能量桩（laserTall 为双倍高能脉冲柱，需二段跳！）
        const isTall = obs.type === 'laserTall';
        const topY = groundY - obs.h;
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx - 20, groundY - 14, 40, 14);
        const pulse = 0.72 + 0.28 * Math.sin(worldTime * (isTall ? 16 : 12));
        ctx.fillStyle = isTall ? `rgba(217, 70, 239, ${pulse})` : `rgba(244, 63, 94, ${pulse})`;
        ctx.shadowColor = isTall ? '#e879f9' : '#fb7185';
        ctx.shadowBlur = isTall ? 18 : 14;
        ctx.fillRect(sx - (isTall ? 9 : 7), topY, isTall ? 18 : 14, obs.h - 12);
        ctx.fillStyle = '#fff1f2';
        ctx.fillRect(sx - 3, topY + 2, 6, obs.h - 16);
        ctx.shadowBlur = 0;
        ctx.fillStyle = isTall ? '#f0abfc' : '#fb7185';
        ctx.beginPath();
        ctx.arc(sx, topY, isTall ? 11 : 9, 0, Math.PI * 2);
        ctx.fill();
        if (isTall) {
          ctx.font = 'bold 11px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#f5d0fe';
          ctx.fillText('🚀 二段跳', sx, topY - 16);
        }
      } else if (obs.type === 'comet') {
        // 贴地呼啸火球流星（动态向宇航员冲来！）
        const cy = groundY - 26;
        // 灼热烈焰尾迹（朝右侧拖尾）
        const tailGrad = ctx.createLinearGradient(sx - 18, cy, sx + 88, cy);
        tailGrad.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
        tailGrad.addColorStop(0.45, 'rgba(249, 115, 22, 0.75)');
        tailGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = tailGrad;
        ctx.beginPath();
        ctx.moveTo(sx - 12, cy - 18);
        ctx.lineTo(sx + 88 + Math.sin(worldTime * 24) * 8, cy);
        ctx.lineTo(sx - 12, cy + 18);
        ctx.closePath();
        ctx.fill();
        // 火球内核
        const core = ctx.createRadialGradient(sx - 5, cy - 5, 3, sx, cy, 24);
        core.addColorStop(0, '#ffffff');
        core.addColorStop(0.4, '#fde047');
        core.addColorStop(0.8, '#f97316');
        core.addColorStop(1, '#dc2626');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(sx, cy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('🔥 飞来火球', sx, cy - 28);
      } else if (obs.type === 'slimeMob') {
        // 巡逻外星绿史莱姆小怪 👽
        const squish = Math.sin(worldTime * 8 + obs.patrolPhase) * 3;
        const cy = groundY - 20;
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#bbf7d0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sx, cy + squish * 0.4, 24 - squish * 0.4, 21 + squish * 0.4, 0, Math.PI, 0);
        ctx.lineTo(sx + 24 - squish * 0.4, groundY);
        ctx.lineTo(sx - 24 + squish * 0.4, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 两只可爱大眼
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(sx - 8, cy - 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx + 8, cy - 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(sx - 8, cy - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx + 8, cy - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === 'orbMob') {
        // 巡逻独眼电球小怪 👁️
        const hover = Math.sin(worldTime * 7 + obs.patrolPhase) * 6;
        const cy = groundY - 30 + hover;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, cy, 24, worldTime * 5, worldTime * 5 + Math.PI * 1.4);
        ctx.stroke();
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, cy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 大独眼
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(sx, cy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(sx - 1.5, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(sx - 2, cy, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === 'blackhole') {
        // 地面微型引力黑洞
        const cy = groundY - 6;
        const grad = ctx.createRadialGradient(sx, cy, 4, sx, cy, obs.w * 0.55);
        grad.addColorStop(0, '#020617');
        grad.addColorStop(0.55, '#581c87');
        grad.addColorStop(0.85, '#c084fc');
        grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(sx, cy, obs.w * 0.55, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sx, cy, obs.w * 0.36, 9, worldTime * 3, 0, Math.PI * 1.5);
        ctx.stroke();
      } else if (obs.type === 'ufo') {
        // 悬浮巡逻小飞碟（需下蹲躲避）
        const hover = Math.sin(worldTime * 3 + obs.x) * 5;
        const cy = groundY - obs.bottomY - 22 + hover;
        // 底部扫描光束提示
        ctx.fillStyle = 'rgba(251, 113, 133, 0.16)';
        ctx.beginPath();
        ctx.moveTo(sx - 22, cy + 12);
        ctx.lineTo(sx + 22, cy + 12);
        ctx.lineTo(sx + 38, groundY);
        ctx.lineTo(sx - 38, groundY);
        ctx.closePath();
        ctx.fill();

        // 玻璃罩
        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.arc(sx, cy - 6, 20, Math.PI, 0);
        ctx.fill();
        // 飞碟机身
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(sx, cy, obs.w * 0.48, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // 警示灯
        for (let i = -2; i <= 2; i++) {
          ctx.fillStyle = (Math.floor(worldTime * 6) + i) % 2 === 0 ? '#fde047' : '#fb7185';
          ctx.beginPath();
          ctx.arc(sx + i * 14, cy + 2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (obs.type === 'beam') {
        // 高空红色激光横梁（需下蹲通过）
        const bottom = groundY - obs.bottomY;
        const top = bottom - 34;
        // 两侧能量柱
        ctx.fillStyle = '#475569';
        ctx.fillRect(sx - obs.w * 0.5, top - 16, 12, 56);
        ctx.fillRect(sx + obs.w * 0.5 - 12, top - 16, 12, 56);
        // 激光束
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(sx - obs.w * 0.5 + 10, top + 6, obs.w - 20, 18);
        ctx.fillStyle = '#fff1f2';
        ctx.fillRect(sx - obs.w * 0.5 + 10, top + 12, obs.w - 20, 6);
        ctx.shadowBlur = 0;
        ctx.font = 'bold 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fecdd3';
        ctx.fillText('⬇ 下蹲通过', sx, top - 20);
      }
      ctx.restore();
    }
  }

  // === 绘制可收集物 ===
  function drawCollectibles() {
    for (const item of collectibles) {
      if (item.collected) continue;
      const sx = item.x - cameraX;
      if (sx < -60 || sx > stageW + 60) continue;
      const sy = groundY + item.y + Math.sin(worldTime * 3.8 + item.phase) * 5;

      ctx.save();
      if (item.type === 'star') {
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#fde047';
        drawStarShape(sx, sy, 5, 13, 6);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (item.type === 'heart') {
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💖', sx, sy);
      } else if (item.type === 'battery') {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.roundRect(sx - 11, sy - 14, 22, 28, 6);
        ctx.fill();
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', sx, sy + 1);
      } else if (item.type === 'boost') {
        // ⚡ 极速加速道具（与 🚀 超级火箭道具区分开！）
        const pulse = 1 + Math.sin(worldTime * 8 + item.phase) * 0.08;
        ctx.translate(sx, sy);
        ctx.scale(pulse, pulse);
        const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 24);
        halo.addColorStop(0, 'rgba(34, 211, 238, 0.82)');
        halo.addColorStop(0.6, 'rgba(253, 224, 71, 0.35)');
        halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#083344';
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', 0, 1);

        ctx.font = 'bold 10px "PingFang SC", sans-serif';
        ctx.fillStyle = '#67e8f9';
        ctx.fillText('加速', 0, 23);
      } else if (item.type === 'chest') {
        // 🎁 神秘星际随机宝箱（变大 / 变小 / 换服装）
        const pulse = 1 + Math.sin(worldTime * 6 + item.phase) * 0.06;
        ctx.translate(sx, sy);
        ctx.scale(pulse, pulse);

        const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
        glow.addColorStop(0.55, 'rgba(244, 114, 182, 0.36)');
        glow.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();

        // 宝箱底座
        ctx.fillStyle = '#7e22ce';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-18, -11, 36, 24, 6);
        ctx.fill();
        ctx.stroke();

        // 宝箱顶盖
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.roundRect(-19, -17, 38, 10, 5);
        ctx.fill();
        ctx.stroke();

        // 金色锁扣与问号
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.roundRect(-5, -9, 10, 10, 3);
        ctx.fill();
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#581c87';
        ctx.fillText('?', 0, -3.5);

        ctx.font = 'bold 10px "PingFang SC", sans-serif';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('🎁 宝箱', 0, 23);
      } else if (item.type === 'gadget') {
        // 🎒 星际可用道具胶囊（🚀 超级火箭 / 🛡️ 护盾 / 🧲 磁铁 / 💣 震荡星雷）
        const g = USABLE_ITEMS[item.gadgetId] || USABLE_ITEMS.shield;
        const pulse = 1 + Math.sin(worldTime * 7 + item.phase) * 0.08;
        ctx.translate(sx, sy);
        ctx.scale(pulse, pulse);

        const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 32);
        glow.addColorStop(0, g.color + 'cc');
        glow.addColorStop(1, g.color + '00');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();

        if (g.id === 'jetpack') {
          // 大号醒目红白卡通火箭图标！
          ctx.save();
          ctx.rotate(-0.45);
          // 火箭尾焰
          const flame = 8 + Math.sin(worldTime * 28) * 3;
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(-6, 12);
          ctx.lineTo(6, 12);
          ctx.lineTo(0, 16 + flame);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(-3.5, 12);
          ctx.lineTo(3.5, 12);
          ctx.lineTo(0, 13 + flame * 0.65);
          ctx.closePath();
          ctx.fill();
          // 两侧红尾翼
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(-9, 3);
          ctx.lineTo(-16, 13);
          ctx.lineTo(-7, 12);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(9, 3);
          ctx.lineTo(16, 13);
          ctx.lineTo(7, 12);
          ctx.closePath();
          ctx.fill();
          // 白色流线箭体
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.quadraticCurveTo(11, -6, 9, 12);
          ctx.lineTo(-9, 12);
          ctx.quadraticCurveTo(-11, -6, 0, -18);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // 红色火箭头锥
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.quadraticCurveTo(6, -11, 7, -6);
          ctx.lineTo(-7, -6);
          ctx.quadraticCurveTo(-6, -11, 0, -18);
          ctx.closePath();
          ctx.fill();
          // 蓝色舷窗
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(0, 2, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.font = 'bold 11px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fef08a';
          ctx.fillText('🚀 超级火箭', 0, 27);
        } else {
          ctx.fillStyle = 'rgba(13, 21, 52, 0.92)';
          ctx.strokeStyle = g.color;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '19px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(g.emoji, 0, 1);

          ctx.font = 'bold 10px "PingFang SC", sans-serif';
          ctx.fillStyle = g.color;
          ctx.fillText(g.shortName, 0, 26);
        }
      }
      ctx.restore();
    }
  }

    // === 绘制秘境传送门与马里奥风格太空绿水管 ===
  function drawWarpPipe(sx, label, isSubExit = false) {
    const pipeW = 66;
    const pipeH = 74;
    const lipW = 78;
    const lipH = 22;
    const topY = groundY - pipeH;

    ctx.save();
    // 管道周围柔和翠绿能量光晕
    const glow = ctx.createRadialGradient(sx, topY + 12, 8, sx, topY + 12, 62);
    glow.addColorStop(0, 'rgba(52, 211, 153, 0.48)');
    glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, topY + 12, 62, 0, Math.PI * 2);
    ctx.fill();

    // 管道主体（经典马里奥金属质感渐变绿！）
    const bodyGrad = ctx.createLinearGradient(sx - pipeW * 0.5, 0, sx + pipeW * 0.5, 0);
    bodyGrad.addColorStop(0, '#065f46');
    bodyGrad.addColorStop(0.24, '#34d399');
    bodyGrad.addColorStop(0.45, '#a7f3d0');
    bodyGrad.addColorStop(0.72, '#10b981');
    bodyGrad.addColorStop(1, '#064e3b');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#022c22';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(sx - pipeW * 0.5, topY + lipH - 2, pipeW, pipeH - lipH + 4, 4);
    ctx.fill();
    ctx.stroke();

    // 顶部宽边管口（马里奥水管标志性粗檐口）
    const lipGrad = ctx.createLinearGradient(sx - lipW * 0.5, 0, sx + lipW * 0.5, 0);
    lipGrad.addColorStop(0, '#065f46');
    lipGrad.addColorStop(0.22, '#6ee7b7');
    lipGrad.addColorStop(0.42, '#d1fae5');
    lipGrad.addColorStop(0.7, '#10b981');
    lipGrad.addColorStop(1, '#064e3b');
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    ctx.roundRect(sx - lipW * 0.5, topY, lipW, lipH, 6);
    ctx.fill();
    ctx.stroke();

    // 科幻霓虹能量环装饰
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - pipeW * 0.5 + 4, topY + lipH + 14, pipeW - 8, 3.5);

    // 动态箭头与文字提示
    const bob = Math.sin(worldTime * 6) * 4;
    ctx.font = 'bold 12px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = isSubExit ? '#fef08a' : '#a7f3d0';
    ctx.fillText(label, sx, topY - 14 + bob);
    ctx.restore();
  }

  function drawSubPortalsAndPipes(level) {
    if (level.isSubLevel) {
      // 子关卡起点回望传送光环 + 终点马里奥回归绿水管
      const entrySx = level.entryPortalX - cameraX;
      if (entrySx > -120 && entrySx < stageW + 120) {
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.ellipse(entrySx, groundY - 54, 28, 46, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#6ee7b7';
        ctx.fillText('✨ 入口', entrySx, groundY - 108);
        ctx.restore();
      }
      const exitSx = level.exitPipeX - cameraX;
      if (exitSx > -140 && exitSx < stageW + 140) {
        drawWarpPipe(exitSx, '🟢 钻水管回主关卡 ▶', true);
      }
      return;
    }

    // 主关卡：绘制秘境传送门（入口）+ 对应的绿水管（抄近路出口）
    for (const sp of level.subPortals || []) {
      const sx = sp.x - cameraX;
      if (sx > -140 && sx < stageW + 140) {
        const cy = groundY - 56;
        ctx.save();
        // 秘境传送门光晕
        const glow = ctx.createRadialGradient(sx, cy, 8, sx, cy, 64);
        glow.addColorStop(0, sp.used ? 'rgba(148, 163, 184, 0.35)' : 'rgba(52, 211, 153, 0.85)');
        glow.addColorStop(0.55, sp.used ? 'rgba(100, 116, 139, 0.15)' : 'rgba(250, 204, 21, 0.35)');
        glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, cy, 64, 0, Math.PI * 2);
        ctx.fill();

        // 底座
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(sx - 34, groundY - 12, 68, 12, 5);
        ctx.fill();

        // 旋转秘境双环
        ctx.translate(sx, cy);
        ctx.rotate(worldTime * (sp.used ? 0.6 : 2.4));
        ctx.strokeStyle = sp.used ? '#94a3b8' : '#34d399';
        ctx.lineWidth = 4.5;
        ctx.setLineDash([14, 7]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 46, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-worldTime * (sp.used ? 1.0 : 4.2));
        ctx.strokeStyle = sp.used ? '#64748b' : '#fde047';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // 漩涡中心
        const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
        core.addColorStop(0, '#ffffff');
        core.addColorStop(0.45, sp.used ? '#64748b' : '#34d399');
        core.addColorStop(1, '#064e3b');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 12px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = sp.used ? '#94a3b8' : '#fef08a';
        ctx.fillText(sp.used ? '✅ 秘境已探索' : '🌌 秘境子关卡入口', sx, cy - 58);
        ctx.restore();
      }

      // 对应的主关卡绿水管出口
      const ex = sp.exitX - cameraX;
      if (ex > -140 && ex < stageW + 140) {
        drawWarpPipe(ex, '🟢 秘境回归管道', false);
      }
    }
  }

  // === 绘制终点：星际传送门 🌀 ===
  function drawPortal(level) {
    const sx = level.length + 28 - cameraX;
    if (sx < -200 || sx > stageW + 240) return;
    const cy = groundY - 82;

    ctx.save();
    // 冲天传送光柱（在高空云端也能远远看见终点！）
    const beamGrad = ctx.createLinearGradient(sx, groundY - 580, sx, groundY);
    beamGrad.addColorStop(0, 'rgba(103, 232, 249, 0)');
    beamGrad.addColorStop(0.65, 'rgba(103, 232, 249, 0.16)');
    beamGrad.addColorStop(1, 'rgba(167, 139, 250, 0.34)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(sx - 34, groundY - 580, 68, 570);

    // 传送门底座
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(sx - 56, groundY - 16, 112, 16, 6);
    ctx.fill();
    ctx.fillStyle = level.portalColor;
    ctx.fillRect(sx - 44, groundY - 12, 88, 5);

    // 外层光晕
    const glow = ctx.createRadialGradient(sx, cy, 18, sx, cy, 108);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    glow.addColorStop(0.4, level.portalColor + 'aa');
    glow.addColorStop(0.75, 'rgba(139, 92, 246, 0.35)');
    glow.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, cy, 108, 0, Math.PI * 2);
    ctx.fill();

    // 旋转双星环
    ctx.translate(sx, cy);
    ctx.rotate(worldTime * 1.8);
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 6;
    ctx.setLineDash([22, 10]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 74, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-worldTime * 3.6);
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 60, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 漩涡中心与蓝色地球倒影
    const vortex = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    vortex.addColorStop(0, '#ffffff');
    vortex.addColorStop(0.35, '#38bdf8');
    vortex.addColorStop(0.75, '#6d28d9');
    vortex.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = vortex;
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌍', 0, 0);

    ctx.restore();

    // 传送门顶部指示牌
    ctx.save();
    ctx.font = 'bold 15px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#67e8f9';
    ctx.fillText('🌀 星际传送门 · 逃离终点', sx, cy - 88);
    ctx.restore();
  }

  // === 绘制主角：小宇航员 👩‍🚀 ===
  function drawAstronaut() {
    const sx = astro.x - cameraX;
    const sy = groundY + astro.y;

    ctx.save();
    ctx.translate(sx, sy);

    // 穿越传送门时旋转缩放吸入
    if (state === 'enteringPortal') {
      const s = Math.max(0.1, 1 - astro.portalProgress * 0.85);
      ctx.translate(0, -36);
      ctx.rotate(astro.portalProgress * 8);
      ctx.scale(s, s);
      ctx.translate(0, 36);
    }

    // 隐身特效（半透明星光剪影，最后 0.8s 闪烁提示）
    if (astro.stealthTimer > 0) {
      const blink = astro.stealthTimer < 0.8 ? (Math.sin(worldTime * 28) > 0 ? 0.65 : 0.25) : 0.34;
      ctx.globalAlpha = blink;
    } else if (astro.hurtInvuln > 0 && Math.floor(worldTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // 地面阴影
    if (astro.y >= -6 && !astro.onPlanet && !astro.onPlatform) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 🚀 极速冲刺霓虹护罩与气流光环
    if (astro.boostTimer > 0) {
      ctx.save();
      const boostAura = ctx.createRadialGradient(0, -38, 12, 0, -38, 48);
      boostAura.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
      boostAura.addColorStop(0.6, 'rgba(34, 211, 238, 0.22)');
      boostAura.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = boostAura;
      ctx.beginPath();
      ctx.arc(0, -38, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-46 * astro.facing, -54);
      ctx.lineTo(-22 * astro.facing, -54);
      ctx.moveTo(-54 * astro.facing, -36);
      ctx.lineTo(-26 * astro.facing, -36);
      ctx.moveTo(-42 * astro.facing, -18);
      ctx.lineTo(-20 * astro.facing, -18);
      ctx.stroke();
      ctx.restore();
    }

    // 安全星球金色保护光环围绕宇航员
    if (astro.onPlanet) {
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -38, 42 + Math.sin(worldTime * 8) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const outfit = ASTRO_OUTFITS[astro.outfitIdx] || ASTRO_OUTFITS[0];
    const scale = astro.scale || 1;
    ctx.scale(astro.facing * scale, scale);

    const crouch = astro.ducking ? 0.72 : 1;
    const legSwing =
      Math.abs(astro.vx) > 25 && (astro.y >= -2 || astro.onPlanet || astro.onPlatform)
        ? Math.sin(astro.runPhase) * 9
        : 0;

    // 黄金战甲装飘逸红披风（画在背包后方）
    if (outfit.accessory === 'cape') {
      const wave = Math.sin(worldTime * 11) * 5;
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, -50 * crouch);
      ctx.quadraticCurveTo(-32, -36 * crouch + wave, -38, -14 * crouch + wave);
      ctx.lineTo(-14, -20 * crouch);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 🚀 超级火箭推进器（开启超级火箭道具时背上超大红白喷火火箭！）
    if (astro.jetpackTimer > 0) {
      const roar = 18 + Math.sin(worldTime * 42) * 7;
      ctx.save();
      // 巨型火箭尾焰
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-29, -18 * crouch);
      ctx.lineTo(-15, -18 * crouch);
      ctx.lineTo(-22, -16 * crouch + roar);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-26, -18 * crouch);
      ctx.lineTo(-18, -18 * crouch);
      ctx.lineTo(-22, -16 * crouch + roar * 0.65);
      ctx.closePath();
      ctx.fill();
      // 红白大火箭桶身
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-30, -58 * crouch, 16, 40 * crouch, 7);
      ctx.fill();
      ctx.stroke();
      // 红色锥顶
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(-22, -70 * crouch);
      ctx.lineTo(-14, -54 * crouch);
      ctx.lineTo(-30, -54 * crouch);
      ctx.closePath();
      ctx.fill();
      // 蓝色小窗
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-22, -40 * crouch, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 喷气背包
    ctx.fillStyle = outfit.pack;
    ctx.beginPath();
    ctx.roundRect(-24, -52 * crouch, 14, 28 * crouch, 5);
    ctx.fill();
    ctx.fillStyle = outfit.packTrim;
    ctx.fillRect(-22, -46 * crouch, 10, 8 * crouch);

    // 空中或加速喷气火焰
    if ((astro.y < -4 && !astro.onPlanet && !astro.onPlatform) || astro.boostTimer > 0) {
      const flameH = 12 + Math.sin(worldTime * 35) * 5;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-22, -24 * crouch);
      ctx.lineTo(-12, -24 * crouch);
      ctx.lineTo(-17, -24 * crouch + flameH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-20, -24 * crouch);
      ctx.lineTo(-14, -24 * crouch);
      ctx.lineTo(-17, -24 * crouch + flameH * 0.6);
      ctx.closePath();
      ctx.fill();
    }

    // 双腿
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = outfit.leg;
    ctx.beginPath();
    ctx.moveTo(-5, -22 * crouch);
    ctx.lineTo(-7 - legSwing, -4);
    ctx.moveTo(6, -22 * crouch);
    ctx.lineTo(8 + legSwing, -4);
    ctx.stroke();

    // 太空靴
    ctx.fillStyle = outfit.boot;
    ctx.beginPath();
    ctx.roundRect(-13 - legSwing, -8, 12, 8, 4);
    ctx.roundRect(2 + legSwing, -8, 12, 8, 4);
    ctx.fill();

    // 宇航服身体（支持 6 套主题配色含彩虹星云渐变）
    if (outfit.body === 'rainbow') {
      const rb = ctx.createLinearGradient(-14, -52 * crouch, 14, -19 * crouch);
      rb.addColorStop(0, '#f472b6');
      rb.addColorStop(0.35, '#fde047');
      rb.addColorStop(0.7, '#38bdf8');
      rb.addColorStop(1, '#c084fc');
      ctx.fillStyle = rb;
    } else {
      ctx.fillStyle = outfit.body;
    }
    ctx.beginPath();
    ctx.roundRect(-14, -52 * crouch, 28, 33 * crouch, 10);
    ctx.fill();
    ctx.strokeStyle = outfit.stroke;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // 胸口控制面板
    ctx.fillStyle = outfit.chest;
    ctx.beginPath();
    ctx.roundRect(-7, -43 * crouch, 14, 10 * crouch, 3);
    ctx.fill();
    ctx.fillStyle = outfit.accent;
    ctx.beginPath();
    ctx.arc(-2, -38 * crouch, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(3.5, -38 * crouch, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 手臂 + ❄️ 冰冻射线枪
    ctx.strokeStyle = outfit.body === 'rainbow' ? '#e9d5ff' : outfit.body;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, -42 * crouch);
    ctx.lineTo(18, -36 * crouch);
    ctx.stroke();

    // 冰冻枪
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.roundRect(14, -42 * crouch, 16, 9, 4);
    ctx.fill();
    ctx.fillStyle = astro.blasterGlow > 0 ? '#ffffff' : '#67e8f9';
    ctx.beginPath();
    ctx.arc(30, -37.5 * crouch, astro.blasterGlow > 0 ? 5.5 : 3.5, 0, Math.PI * 2);
    ctx.fill();

    // 头盔
    const headY = -63 * crouch;
    ctx.fillStyle = outfit.helmet;
    ctx.beginPath();
    ctx.arc(0, headY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = outfit.helmetStroke;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // 主题渐变面罩
    const visorGrad = ctx.createLinearGradient(-10, headY - 10, 12, headY + 10);
    visorGrad.addColorStop(0, outfit.visorA);
    visorGrad.addColorStop(1, outfit.visorB);
    ctx.fillStyle = visorGrad;
    ctx.beginPath();
    ctx.roundRect(-8, headY - 10, 21, 17, 8);
    ctx.fill();

    // 可爱眼睛
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, headY - 2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8, headY - 2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // 面罩高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-3, headY - 6, 4, 2, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // 服装专属头饰（小皇冠 / 赛博猫耳 / 星星光环 / 天线）
    if (outfit.accessory === 'crown') {
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-9, headY - 16);
      ctx.lineTo(-11, headY - 27);
      ctx.lineTo(-4, headY - 21);
      ctx.lineTo(0, headY - 29);
      ctx.lineTo(4, headY - 21);
      ctx.lineTo(11, headY - 27);
      ctx.lineTo(9, headY - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (outfit.accessory === 'catEars') {
      ctx.fillStyle = '#22d3ee';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, headY - 14);
      ctx.lineTo(-14, headY - 27);
      ctx.lineTo(-3, headY - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, headY - 18);
      ctx.lineTo(13, headY - 27);
      ctx.lineTo(12, headY - 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (outfit.accessory === 'starHalo') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, headY - 23, 14, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // 经典头顶小天线
      ctx.strokeStyle = outfit.boot;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-2, headY - 18);
      ctx.lineTo(-4, headY - 26);
      ctx.stroke();
      ctx.fillStyle = outfit.accent;
      ctx.beginPath();
      ctx.arc(-4, headY - 27, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 🛡️ 能量护盾与 🧲 磁铁光环特效
    if (astro.shieldTimer > 0) {
      ctx.save();
      const sGrad = ctx.createRadialGradient(sx, sy - 38 * scale, 18 * scale, sx, sy - 38 * scale, 46 * scale);
      sGrad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      sGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.28)');
      sGrad.addColorStop(1, 'rgba(103, 232, 249, 0.72)');
      ctx.fillStyle = sGrad;
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(sx, sy - 38 * scale, 44 * scale + Math.sin(worldTime * 8) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (astro.magnetTimer > 0) {
      ctx.save();
      const mR = 52 * scale + ((worldTime * 48) % 24);
      ctx.globalAlpha = Math.max(0.12, 1 - ((worldTime * 48) % 24) / 24);
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(sx, sy - 38 * scale, mR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 状态头标（道具生效 / 隐身 / 加速 / 变大 / 变小）
    const tagY = sy - 86 * scale;
    if (astro.shieldTimer > 0) {
      ctx.save();
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(`🛡️ 护盾 ${astro.shieldTimer.toFixed(1)}s`, sx, tagY);
      ctx.restore();
    } else if (astro.jetpackTimer > 0) {
      ctx.save();
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`🚀 超级火箭 ${astro.jetpackTimer.toFixed(1)}s`, sx, tagY);
      ctx.restore();
    } else if (astro.magnetTimer > 0) {
      ctx.save();
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f9a8d4';
      ctx.fillText(`🧲 磁铁吸宝 ${astro.magnetTimer.toFixed(1)}s`, sx, tagY);
      ctx.restore();
    } else if (astro.stealthTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(sx, sy - 38 * scale, 36 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e9d5ff';
      ctx.fillText(`👻 隐身 ${astro.stealthTimer.toFixed(1)}s`, sx, tagY);
      ctx.restore();
    } else if (astro.boostTimer > 0) {
      ctx.save();
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`🚀 极速冲刺 ${astro.boostTimer.toFixed(1)}s`, sx, tagY);
      ctx.restore();
    } else if (astro.sizeMode !== 'normal' && astro.sizeTimer > 0) {
      ctx.save();
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = astro.sizeMode === 'big' ? '#fde047' : '#67e8f9';
      ctx.fillText(
        astro.sizeMode === 'big'
          ? `🍄 巨人形态 ${astro.sizeTimer.toFixed(1)}s`
          : `✨ 迷你形态 ${astro.sizeTimer.toFixed(1)}s`,
        sx,
        tagY
      );
      ctx.restore();
    }
  }

  // === 绘制 6 种宇宙追击怪兽（三眼紫星怪 / 熔岩独眼龙 / 深空章鱼王 / 钢铁机甲怪 / 幽灵幻影怪 / 暗黑星际巨龙） ===
  function drawMonster() {
    const sx = monster.x - cameraX;
    if (sx < -160 || sx > stageW + 160) return;
    const sy = groundY + monster.y;
    const sp = monster.species || MONSTER_SPECIES[0];

    ctx.save();
    ctx.translate(sx, sy);

    // 地面或平台阴影
    if (monster.y >= -6 || monster.onPlatform) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const isFloat = sp.trait === 'float' || sp.trait === 'blink' || sp.trait === 'fly';
    const stomp =
      monster.frozenTimer > 0
        ? 0
        : isFloat
        ? 14 + Math.sin(worldTime * 4.5) * 9
        : Math.abs(Math.sin(monster.runPhase)) * 7;
    const facing = monster.vx < -5 ? -1 : 1;

    ctx.save();
    if (sp.id === 'phantom' || monster.blinkCharge > 0) {
      ctx.globalAlpha = monster.blinkCharge > 0 ? 0.55 + Math.sin(worldTime * 28) * 0.3 : 0.86;
    }
    ctx.translate(0, -stomp);
    ctx.scale(facing, 1);

    if (sp.id === 'lava') {
      // 🔥 熔岩独眼龙
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.roundRect(-24, -18, 16, 18, 6);
      ctx.roundRect(8, -18, 16, 18, 6);
      ctx.fill();
      // 火焰头角
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-18, -80);
      ctx.lineTo(-28, -110);
      ctx.lineTo(-6, -86);
      ctx.moveTo(14, -82);
      ctx.lineTo(28, -112);
      ctx.lineTo(24, -76);
      ctx.fill();
      const grad = ctx.createRadialGradient(-8, -60, 8, 0, -48, 44);
      grad.addColorStop(0, '#fde047');
      grad.addColorStop(0.45, '#f97316');
      grad.addColorStop(1, '#991b1b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -50, 38, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // 巨大金瞳独眼
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.arc(10, -60, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = monster.frozenTimer > 0 ? '#06b6d4' : '#dc2626';
      ctx.beginPath();
      ctx.arc(13, -60, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(15, -63, 3, 0, Math.PI * 2);
      ctx.fill();
      // 火焰獠牙嘴
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.roundRect(-4, -38, 28, 13, 6);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(4, -30);
      ctx.lineTo(8, -38);
      ctx.moveTo(14, -38);
      ctx.lineTo(18, -30);
      ctx.lineTo(22, -38);
      ctx.fill();
    } else if (sp.id === 'octo') {
      // 🐙 深空章鱼王
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let t = -2; t <= 2; t++) {
        const wave = Math.sin(worldTime * 7 + t * 1.1) * 8;
        ctx.beginPath();
        ctx.moveTo(t * 11, -34);
        ctx.quadraticCurveTo(t * 14 + wave, -16, t * 12 - wave * 0.6, -2);
        ctx.stroke();
      }
      const grad = ctx.createRadialGradient(-8, -70, 6, 0, -58, 42);
      grad.addColorStop(0, '#67e8f9');
      grad.addColorStop(0.6, '#0284c7');
      grad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -58, 35, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // 四只亮眼
      for (const ep of [
        { x: -4, y: -62, r: 7 },
        { x: 12, y: -66, r: 8.5 },
        { x: 24, y: -58, r: 6 },
        { x: 8, y: -50, r: 5 },
      ]) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ep.x + 2, ep.y, ep.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sp.id === 'mecha') {
      // 🤖 钢铁机甲怪
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-24, -20, 17, 20, 4);
      ctx.roundRect(7, -20, 17, 20, 4);
      ctx.fill();
      // 喷气背翼
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(-30, -64);
      ctx.lineTo(-48, -76);
      ctx.lineTo(-34, -44);
      ctx.closePath();
      ctx.fill();
      // 机甲机身
      const grad = ctx.createLinearGradient(-32, -92, 32, -18);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(0.5, '#64748b');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-34, -90, 68, 72, 14);
      ctx.fill();
      ctx.stroke();
      // 霓虹红扫描眼罩
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-10, -74, 38, 18, 8);
      ctx.fill();
      const scanX = 8 + Math.sin(worldTime * 8) * 10;
      ctx.fillStyle = monster.frozenTimer > 0 ? '#38bdf8' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(scanX, -65, 6.5, 0, Math.PI * 2);
      ctx.fill();
      // 机械爪
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.roundRect(26, -50, 18, 12, 4);
      ctx.fill();
      // 能源核心
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(4, -38, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (sp.id === 'phantom') {
      // 👻 幽灵幻影怪
      const grad = ctx.createRadialGradient(-4, -66, 8, 0, -50, 48);
      grad.addColorStop(0, '#a7f3d0');
      grad.addColorStop(0.55, '#10b981');
      grad.addColorStop(1, '#064e3b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -60, 34, Math.PI, 0);
      ctx.lineTo(34, -18);
      ctx.quadraticCurveTo(22, -4, 12, -20);
      ctx.quadraticCurveTo(0, -4, -12, -20);
      ctx.quadraticCurveTo(-24, -4, -34, -18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // 发光邪魅笑眼
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(-4, -64, 6, 8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(16, -64, 6, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#022c22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(6, -46, 12, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else if (sp.id === 'dragon') {
      // 🐉 暗黑星际巨龙
      const flap = Math.sin(worldTime * 11) * 16;
      // 龙翼
      ctx.fillStyle = '#7e22ce';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -60);
      ctx.quadraticCurveTo(-36, -110 - flap, -54, -74 - flap * 0.5);
      ctx.lineTo(-22, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 龙尾
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, -34);
      ctx.quadraticCurveTo(-52, -26 + flap * 0.3, -62, -44);
      ctx.stroke();
      // 龙身与龙头
      const grad = ctx.createRadialGradient(-6, -60, 8, 0, -50, 44);
      grad.addColorStop(0, '#a855f7');
      grad.addColorStop(0.55, '#4c1d95');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -52, 36, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // 金色龙角
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-10, -84);
      ctx.lineTo(-22, -110);
      ctx.lineTo(2, -88);
      ctx.moveTo(8, -86);
      ctx.lineTo(22, -112);
      ctx.lineTo(22, -82);
      ctx.fill();
      // 锐利金眼
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(14, -62, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(16, -62, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // 龙吻
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(0, -42, 32, 12, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(6, -42);
      ctx.lineTo(10, -34);
      ctx.lineTo(14, -42);
      ctx.moveTo(20, -42);
      ctx.lineTo(24, -34);
      ctx.lineTo(28, -42);
      ctx.fill();
    } else {
      // 👾 经典三眼紫星怪
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.roundRect(-24, -18, 16, 18, 6);
      ctx.roundRect(8, -18, 16, 18, 6);
      ctx.fill();

      const bodyGrad = ctx.createRadialGradient(-10, -58, 8, 0, -48, 42);
      bodyGrad.addColorStop(0, '#c084fc');
      bodyGrad.addColorStop(0.55, '#7e22ce');
      bodyGrad.addColorStop(1, '#3b0764');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, -48, 36, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.beginPath();
      ctx.ellipse(6, -38, 18, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-12, -84);
      ctx.quadraticCurveTo(-24, -104, -16, -110);
      ctx.moveTo(12, -84);
      ctx.quadraticCurveTo(24, -104, 18, -110);
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(-16, -110, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(18, -110, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.ellipse(30, -44, 12, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(38, -46, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(39, -40, 3, 0, Math.PI * 2);
      ctx.fill();

      const eyePositions = [
        { x: -6, y: -62, r: 7.5 },
        { x: 10, y: -67, r: 9.5 },
        { x: 24, y: -59, r: 6.5 },
      ];
      for (const ep of eyePositions) {
        ctx.fillStyle = '#fefce8';
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = monster.frozenTimer > 0 ? '#06b6d4' : '#ef4444';
        ctx.beginPath();
        ctx.arc(ep.x + 2, ep.y, ep.r * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ep.x + 3.5, ep.y - 2, ep.r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.roundRect(-6, -42, 28, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-2, -42);
      ctx.lineTo(2, -35);
      ctx.lineTo(6, -42);
      ctx.moveTo(10, -42);
      ctx.lineTo(14, -35);
      ctx.lineTo(18, -42);
      ctx.fill();
    }

    ctx.restore();

    // 🧊 冰冻大冰块覆盖层！
    if (monster.frozenTimer > 0) {
      const iceGrad = ctx.createLinearGradient(-46, -104, 46, 6);
      iceGrad.addColorStop(0, 'rgba(186, 230, 253, 0.72)');
      iceGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
      iceGrad.addColorStop(1, 'rgba(14, 116, 144, 0.65)');
      ctx.fillStyle = iceGrad;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-46, -106, 92, 110, 14);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-34, -92);
      ctx.lineTo(-10, -68);
      ctx.moveTo(14, -94);
      ctx.lineTo(34, -74);
      ctx.stroke();

      ctx.font = 'bold 13px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(`🧊 冻住 ${monster.frozenTimer.toFixed(1)}s`, 0, -118);
    } else {
      // 头顶显示怪兽名字 + 剩余阻挡护盾
      const shieldDisplay =
        monster.blocksLeft > 0
          ? `${sp.name} · 🛡️×${monster.blocksLeft}`
          : `${sp.name} · 可冰冻!`;
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = monster.blocksLeft > 0 ? sp.accent : '#67e8f9';
      ctx.fillText(shieldDisplay, 0, -120);

      if (monster.confused) {
        ctx.font = 'bold 20px sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.fillText('❓ ❓', 0, -138);
      } else if (monster.blockedByPlanet) {
        ctx.font = 'bold 13px "PingFang SC", sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.fillText('😤 星球上抓不到！', 0, -138);
      }
    }

    // 🛡️ 怪兽格挡瞬间撑起的紫色能量盾！
    if (monster.blockAnimTimer > 0) {
      const alpha = Math.min(1, monster.blockAnimTimer / 0.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#e879f9';
      ctx.fillStyle = 'rgba(192, 132, 252, 0.34)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(28, -50, 44, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // === 绘制冰冻光线与护盾特效 ===
  function drawEffects() {
    // 冰冻光线
    for (const b of freezeBeams) {
      const alpha = b.life / b.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 12 * alpha;
      ctx.beginPath();
      ctx.moveTo(b.x1 - cameraX, groundY + b.y1);
      ctx.lineTo(b.x2 - cameraX, groundY + b.y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5 * alpha;
      ctx.beginPath();
      ctx.moveTo(b.x1 - cameraX, groundY + b.y1);
      ctx.lineTo(b.x2 - cameraX, groundY + b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 怪兽护盾爆发波纹
    for (const sb of shieldBursts) {
      const t = 1 - sb.life / sb.maxLife;
      const sx = sb.x - cameraX;
      const sy = groundY + sb.y;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = sb.shattered ? '#fde047' : '#e879f9';
      ctx.lineWidth = 5 * (1 - t);
      ctx.beginPath();
      ctx.arc(sx, sy, 26 + t * 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 💣 震荡星雷冲击波
    for (const w of shockwaves) {
      const alpha = Math.max(0, w.life / w.maxLife);
      const sx = w.x - cameraX;
      const sy = groundY + w.y;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 8 * alpha + 2;
      ctx.beginPath();
      ctx.arc(sx, sy, w.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3 * alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, w.r * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 粒子
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - cameraX, groundY + p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 飘字提示
    for (const t of floatingTexts) {
      const alpha = Math.min(1, t.life / (t.maxLife * 0.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 16px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(7, 11, 30, 0.85)';
      ctx.strokeText(t.text, t.x - cameraX, groundY + t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x - cameraX, groundY + t.y);
      ctx.restore();
    }
  }

  // === 主渲染 ===
  function render() {
    const level = getActiveLevel();
    // 渲染时对摄像机做整数像素对齐，彻底消除画面细微抖动和像素闪烁
    const rawCamX = cameraX;
    const rawCamY = cameraY;
    cameraX = Math.round(rawCamX);
    cameraY = Math.round(rawCamY);

    ctx.save();
    if (shakeTimer > 0 && shakePower > 0) {
      const decay = Math.min(1, shakeTimer / Math.max(0.05, shakeDuration));
      const amp = shakePower * decay;
      const dx = Math.sin(worldTime * 68) * amp;
      const dy = Math.cos(worldTime * 54) * amp * 0.6;
      ctx.translate(dx, dy);
    }

    drawBackground(level);

    // 世界坐标系随高空镜头 cameraY 平滑移动
    ctx.save();
    ctx.translate(0, -cameraY);
    drawSkyPlatforms(level);
    drawSkyMonsters(level);
    drawSafePlanets(level);
    drawSubPortalsAndPipes(level);
    if (!inSubLevel) {
      drawPortal(level);
    }
    drawObstacles(level);
    drawCollectibles();
    if (!inSubLevel) {
      drawMonster();
    }
    drawAstronaut();
    drawEffects();
    ctx.restore();

    // 子关卡顶部醒目横幅提示
    if (state === 'playing' && inSubLevel) {
      ctx.save();
      const bw = Math.min(stageW - 24, 340);
      const bx = (stageW - bw) * 0.5;
      ctx.fillStyle = 'rgba(4, 47, 46, 0.84)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx, 12, bw, 30, 15);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 12.5px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a7f3d0';
      ctx.fillText('🌌 秘境子关卡 · 收集宝藏并钻进 🟢 绿水管回主关卡', stageW * 0.5, 31);
      ctx.restore();
    }

    // 进出秘境传送闪光过渡
    if (warpFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.72, (warpFlash / 0.55) * 0.72);
      const fg = ctx.createRadialGradient(stageW * 0.5, stageH * 0.5, 20, stageW * 0.5, stageH * 0.5, Math.max(stageW, stageH) * 0.7);
      fg.addColorStop(0, '#fef08a');
      fg.addColorStop(0.5, '#34d399');
      fg.addColorStop(1, '#022c22');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, stageW, stageH);
      ctx.restore();
    }

    // 屏幕空间氛围反馈：怪兽贴近时的红色心跳紧张光晕
    if (state === 'playing' && dangerTension > 0.45) {
      const pulse = 0.55 + 0.45 * Math.sin(worldTime * (8 + dangerTension * 10));
      const alpha = ((dangerTension - 0.45) / 0.55) * 0.34 * pulse;
      const vig = ctx.createRadialGradient(
        stageW * 0.5,
        stageH * 0.5,
        Math.min(stageW, stageH) * 0.32,
        stageW * 0.5,
        stageH * 0.5,
        Math.max(stageW, stageH) * 0.68
      );
      vig.addColorStop(0, 'rgba(244, 63, 94, 0)');
      vig.addColorStop(1, `rgba(244, 63, 94, ${alpha.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, stageW, stageH);
    }

    // 屏幕空间高空提示：跳到高空时显示当前高度层 & 地面怪兽方位
    if (state === 'playing' && cameraY < -60) {
      const altMeters = Math.round(-astro.y / 10);
      ctx.save();
      ctx.fillStyle = 'rgba(10, 18, 48, 0.72)';
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(14, 14, 118, 30, 15);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(`☁️ 高空 +${altMeters}m`, 73, 33);

      // 若怪兽在镜头下方视野外，在底部显示追击方位箭头
      const monsterScreenY = groundY + monster.y - cameraY;
      if (monsterScreenY > stageH + 10 && monster.waitTimer <= 0) {
        const mx = Math.max(76, Math.min(stageW - 76, monster.x - cameraX));
        const sp = monster.species || MONSTER_SPECIES[0];
        ctx.fillStyle = 'rgba(76, 15, 36, 0.85)';
        ctx.strokeStyle = '#fb7185';
        ctx.beginPath();
        ctx.roundRect(mx - 64, stageH - 36, 128, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fda4af';
        ctx.fillText(`⬇ ${sp.emoji} 怪兽在下方`, mx, stageH - 19);
      }
      ctx.restore();
    }

    ctx.restore();
    cameraX = rawCamX;
    cameraY = rawCamY;
  }

  // === 画布自适应（移动端智能缩放到合适视野，桌面端保持 1:1 高清） ===
  function resizeCanvas() {
    const wrap = document.getElementById('stageWrap');
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(320, Math.floor(rect.width));
    const cssH = Math.max(220, Math.floor(rect.height));
    const zoom = Math.max(0.56, Math.min(1, cssW / 660, cssH / 380));
    stageW = Math.round(cssW / zoom);
    stageH = Math.round(cssH / zoom);
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
    groundY = Math.floor(stageH * (cssW <= 680 ? 0.84 : 0.8));
  }

  // === 绑定按键与多点触控手柄按钮 ===
  function bindHoldButton(btn, onDown, onUp) {
    const activePointers = new Set();
    const start = (e) => {
      e.preventDefault();
      sfx.unlock();
      if (btn.setPointerCapture) {
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      activePointers.add(e.pointerId);
      btn.classList.add('active');
      onDown();
    };
    const end = (e) => {
      e.preventDefault();
      if (e.pointerId !== undefined) {
        activePointers.delete(e.pointerId);
      } else {
        activePointers.clear();
      }
      if (activePointers.size === 0) {
        btn.classList.remove('active');
        onUp();
      }
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('blur', () => {
      if (activePointers.size > 0) {
        activePointers.clear();
        btn.classList.remove('active');
        onUp();
      }
    });
  }

  function bindTapButton(btn, onTap) {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.unlock();
      if (navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch (_) {}
      }
      btn.classList.add('active');
      onTap();
    });
    const clear = () => btn.classList.remove('active');
    btn.addEventListener('pointerup', clear);
    btn.addEventListener('pointerleave', clear);
    btn.addEventListener('pointercancel', clear);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // === 移动端虚拟摇杆控制器（支持模拟速度、下拉下蹲与多点触控隔离） ===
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

      // 水平模拟速度：推过 58% 即可满速奔跑，轻推可精细微调落点！
      if (Math.abs(normX) > deadzone) {
        const mag = Math.min(1, (Math.abs(normX) - deadzone) / (0.58 - deadzone));
        input.joyX = Math.sign(normX) * (0.35 + mag * 0.65);
      } else {
        input.joyX = 0;
      }

      // 下拉摇杆流畅触发下蹲
      const wantsDuck = normY > 0.5 && normY > Math.abs(normX) * 0.72;
      if (wantsDuck && !input.joyDuck) {
        sfx.duck();
      }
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

  // 移动端轻触/滑动画布也能直观跳跃或下蹲
  let canvasTouchStartY = null;
  let canvasDuckSwipeTimer = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'playing') return;
    sfx.unlock();
    canvasTouchStartY = e.clientY;
    requestJump();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (state !== 'playing' || canvasTouchStartY === null) return;
    if (e.clientY - canvasTouchStartY > 36) {
      canvasTouchStartY = null;
      if (!input.duck) sfx.duck();
      input.duck = true;
      btnDuck.classList.add('active');
      clearTimeout(canvasDuckSwipeTimer);
      canvasDuckSwipeTimer = setTimeout(() => {
        input.duck = false;
        btnDuck.classList.remove('active');
      }, 650);
    }
  });
  canvas.addEventListener('pointerup', () => {
    canvasTouchStartY = null;
  });
  canvas.addEventListener('pointercancel', () => {
    canvasTouchStartY = null;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  bindHoldButton(
    btnForward,
    () => {
      input.forward = true;
    },
    () => {
      input.forward = false;
    }
  );
  bindHoldButton(
    btnBackward,
    () => {
      input.backward = true;
    },
    () => {
      input.backward = false;
    }
  );
  bindHoldButton(
    btnDuck,
    () => {
      if (!input.duck) sfx.duck();
      input.duck = true;
    },
    () => {
      input.duck = false;
    }
  );
  bindTapButton(btnJump, requestJump);
  bindTapButton(btnFreeze, triggerFreeze);
  bindTapButton(btnStealth, triggerStealth);
  if (btnItem) {
    bindTapButton(btnItem, triggerItem);
  }

  autoRunCheck.addEventListener('change', () => {
    input.autoRun = autoRunCheck.checked;
  });

  // 键盘事件
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    sfx.unlock();

    if (code === 'ArrowRight' || code === 'KeyD') {
      input.forward = true;
      btnForward.classList.add('active');
    } else if (code === 'ArrowLeft' || code === 'KeyA') {
      input.backward = true;
      btnBackward.classList.add('active');
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      if (!input.duck) sfx.duck();
      input.duck = true;
      btnDuck.classList.add('active');
    } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      if (!e.repeat) {
        btnJump.classList.add('active');
        requestJump();
      }
    } else if (code === 'KeyE' || code === 'KeyJ' || code === 'KeyQ') {
      if (!e.repeat) triggerFreeze();
    } else if (code === 'KeyF' || code === 'KeyK' || code === 'ShiftLeft' || code === 'ShiftRight') {
      if (!e.repeat) triggerStealth();
    } else if (code === 'KeyG' || code === 'KeyX' || code === 'Digit1') {
      if (!e.repeat) triggerItem();
    } else if (code === 'KeyM') {
      if (!e.repeat) {
        const track = sfx.nextTrack();
        addFloatingText(astro.x, astro.y - 110, `切换配乐：${track.title}`, '#67e8f9', 1.4);
      }
    } else if (code === 'KeyR' && state === 'playing') {
      loadLevel(currentLevelIdx, true);
    } else if (code === 'Enter') {
      if (state === 'menu') {
        loadLevel(currentLevelIdx, true);
      } else if (state === 'win' && currentLevelIdx < LEVELS.length - 1) {
        loadLevel(currentLevelIdx + 1, true);
      } else if (state === 'lose') {
        loadLevel(currentLevelIdx, true);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowRight' || code === 'KeyD') {
      input.forward = false;
      btnForward.classList.remove('active');
    } else if (code === 'ArrowLeft' || code === 'KeyA') {
      input.backward = false;
      btnBackward.classList.remove('active');
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      input.duck = false;
      btnDuck.classList.remove('active');
    } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      btnJump.classList.remove('active');
    }
  });

  // 顶部与弹窗按钮
  startBtn.addEventListener('click', () => {
    sfx.unlock();
    loadLevel(currentLevelIdx, true);
  });

  nextBtn.addEventListener('click', () => {
    sfx.unlock();
    loadLevel(currentLevelIdx + 1, true);
  });

  retryBtn.addEventListener('click', () => {
    sfx.unlock();
    loadLevel(currentLevelIdx, true);
  });

  menuBtn.addEventListener('click', () => {
    sfx.unlock();
    renderLevelButtons();
    state = 'menu';
    sfx.setBgmMood('menu', -6);
    startOverlay.classList.remove('hidden');
    endOverlay.classList.add('hidden');
  });

  if (bgmPicker) {
    bgmPicker.querySelectorAll('.bgm-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.unlock();
        sfx.setTrack(Number(btn.dataset.track) || 0);
      });
    });
  }

  if (bgmBtn) {
    bgmBtn.addEventListener('click', () => {
      sfx.unlock();
      const track = sfx.nextTrack();
      if (state === 'playing') {
        addFloatingText(astro.x, astro.y - 110, `切换配乐：${track.title}`, '#67e8f9', 1.4);
      }
    });
  }

  soundBtn.addEventListener('click', () => {
    sfx.unlock();
    sfx.toggleMute();
  });

  restartBtn.addEventListener('click', () => {
    sfx.unlock();
    loadLevel(currentLevelIdx, true);
  });

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', resizeCanvas);
  }

  // === 主循环 ===
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // 任意首次交互立即解锁浏览器音频策略并启动科幻配乐
  const unlockAudioOnce = () => {
    sfx.unlock();
  };
  window.addEventListener('pointerdown', unlockAudioOnce, { passive: true });
  window.addEventListener('touchstart', unlockAudioOnce, { passive: true });

  // 初始化
  resizeCanvas();
  renderLevelButtons();
  sfx.syncTrackUI();
  loadLevel(0, false);
  requestAnimationFrame(loop);
})();
