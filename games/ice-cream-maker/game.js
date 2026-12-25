(() => {
  'use strict';

  // === DOM 元素 ===
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const modeFreeBtn = document.getElementById('modeFreeBtn');
  const modeOrderBtn = document.getElementById('modeOrderBtn');
  const starCountEl = document.getElementById('starCount');
  const soundBtn = document.getElementById('soundBtn');
  const clearBtn = document.getElementById('clearBtn');
  const orderBar = document.getElementById('orderBar');
  const customerAvatar = document.getElementById('customerAvatar');
  const orderTitle = document.getElementById('orderTitle');
  const orderTags = document.getElementById('orderTags');
  const serveBtn = document.getElementById('serveBtn');
  const undoBtn = document.getElementById('undoBtn');
  const eatBtn = document.getElementById('eatBtn');
  const photoBtn = document.getElementById('photoBtn');
  const resetBtn = document.getElementById('resetBtn');
  const toastEl = document.getElementById('toast');
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const panelHint = document.getElementById('panelHint');
  const itemsGrid = document.getElementById('itemsGrid');

  // === 原料数据配置 ===
  const CONES = [
    {
      id: 'waffle',
      name: '香脆华夫甜筒',
      sub: '经典原味',
      emoji: '🧇',
      colorTop: '#f5be71',
      colorBot: '#d58c38',
      lineColor: '#b96f22',
      wrapper: '#ff85c0',
    },
    {
      id: 'pink',
      name: '草莓粉甜筒',
      sub: '香甜酥脆',
      emoji: '🌸',
      colorTop: '#ffb3d6',
      colorBot: '#eb6aa5',
      lineColor: '#d14b88',
      wrapper: '#fde047',
    },
    {
      id: 'choco',
      name: '巧克力脆筒',
      sub: '浓香可可',
      emoji: '🍫',
      colorTop: '#8d5524',
      colorBot: '#5c3317',
      lineColor: '#3e210e',
      wrapper: '#7dd3fc',
    },
    {
      id: 'rainbow',
      name: '梦幻彩虹甜筒',
      sub: '彩色魔法',
      emoji: '🌈',
      colorTop: '#a78bfa',
      colorBot: '#38bdf8',
      lineColor: '#6d28d9',
      wrapper: '#ff9bc7',
    },
  ];

  const SCOOPS = [
    { id: 'strawberry', name: '草莓球', sub: '酸甜粉嫩', emoji: '🍓', color: '#ff8fb8', shade: '#e95d94', dot: '#ffd1e3' },
    { id: 'vanilla', name: '香草奶球', sub: '绵密香甜', emoji: '🍦', color: '#fff7dd', shade: '#eed9a5', dot: '#d9b97e' },
    { id: 'chocolate', name: '巧克力球', sub: '丝滑浓醇', emoji: '🍫', color: '#8c5332', shade: '#5c321b', dot: '#422210' },
    { id: 'mango', name: '芒果球', sub: '阳光果香', emoji: '🥭', color: '#ffd147', shade: '#f0a500', dot: '#fff0a6' },
    { id: 'matcha', name: '抹茶球', sub: '清新茶香', emoji: '🍵', color: '#8fd694', shade: '#5eb066', dot: '#c9f2cb' },
    { id: 'blueberry', name: '蓝莓球', sub: '冰爽梦幻', emoji: '🫐', color: '#7dd3fc', shade: '#38bdf8', dot: '#e0f2fe' },
    { id: 'taro', name: '香芋葡萄', sub: '梦幻紫调', emoji: '🍇', color: '#c4b5fd', shade: '#8b5cf6', dot: '#ede9fe' },
    { id: 'rainbow', name: '彩虹独角兽', sub: '七彩惊喜', emoji: '🌈', color: '#ff9bc7', shade: '#60c5ff', rainbow: true },
  ];

  const SAUCES = [
    { id: 'chocolate', name: '浓郁巧克力酱', sub: '丝滑香浓', emoji: '🍫', color: '#4e2712', shine: '#8b5231' },
    { id: 'strawberry', name: '草莓果酱', sub: '酸甜亮红', emoji: '🍓', color: '#f43f5e', shine: '#fda4af' },
    { id: 'caramel', name: '焦糖流心酱', sub: '金黄甜蜜', emoji: '🍯', color: '#d97706', shine: '#fde68a' },
    { id: 'blueberry', name: '蓝莓星空酱', sub: '紫蓝梦幻', emoji: '🫐', color: '#6366f1', shine: '#c7d2fe' },
    { id: 'none', name: '清掉淋酱', sub: '重新淋酱', emoji: '🫧', color: '#e2e8f0', shine: '#ffffff' },
  ];

  const TOPPINGS = [
    { id: 'star', name: '彩星星', sub: '五彩闪亮星星', emoji: '⭐', bg: '#fef08a', batch: 6 },
    { id: 'boba', name: '黑糖珍珠', sub: 'Q 弹晶亮珍珠', emoji: '🧋', bg: '#fde68a', batch: 6 },
    { id: 'pinkBoba', name: '粉红珍珠', sub: '草莓水晶珍珠', emoji: '🩷', bg: '#ffd1e8', batch: 6 },
    { id: 'cherry', name: '甜心樱桃', sub: '放在最顶端', emoji: '🍒', bg: '#fecdd3', batch: 1 },
    { id: 'cookie', name: '奥利奥饼干', sub: '香脆夹心', emoji: '🍪', bg: '#e2e8f0', batch: 1 },
    { id: 'sprinkles', name: '彩虹糖针', sub: '彩色小糖豆', emoji: '🍬', bg: '#e0f2fe', batch: 9 },
    { id: 'berry', name: '新鲜小草莓', sub: '甜蜜水果', emoji: '🍓', bg: '#ffe4e6', batch: 2 },
  ];

  const STAR_COLORS = ['#ff5ca8', '#ffd147', '#38bdf8', '#a78bfa', '#4ade80', '#fb923c'];

  const CUSTOMERS = [
    { avatar: '👸', name: '金发公主' },
    { avatar: '👨‍🌾', name: '草帽农夫' },
    { avatar: '🦹', name: '爱吃甜食的小偷' },
    { avatar: '🐱', name: '甜心小花猫' },
    { avatar: '🐻', name: '蜂蜜小棕熊' },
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
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    plop() {
      this.tone(240, 520, 0.14, 'sine', 0.14);
      this.tone(520, 380, 0.1, 'triangle', 0.09, 0.06);
    }

    sauce() {
      this.tone(360, 200, 0.18, 'sine', 0.11);
      this.tone(420, 260, 0.16, 'triangle', 0.08, 0.07);
    }

    sparkle() {
      const notes = [880, 1175, 1397, 1760];
      notes.forEach((n, i) => this.tone(n, n, 0.11, 'sine', 0.09, i * 0.04));
    }

    boba() {
      this.tone(300, 480, 0.07, 'sine', 0.11);
      this.tone(380, 560, 0.07, 'sine', 0.1, 0.05);
      this.tone(460, 660, 0.07, 'sine', 0.09, 0.1);
    }

    crunch() {
      this.tone(280, 110, 0.09, 'sawtooth', 0.09);
      this.tone(460, 200, 0.09, 'triangle', 0.1, 0.05);
    }

    celebrate() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((n, i) => this.tone(n, n, 0.2, 'triangle', 0.13, i * 0.08));
    }
  }

  const sfx = new SoundFX();

  // === 游戏状态 ===
  let width = 600;
  let height = 500;
  let dpr = 1;
  let worldTime = 0;

  let mode = 'free'; // free | order
  let activeTab = 'scoop'; // scoop | sauce | topping | cone
  let selectedToppingId = 'star';
  let starsEarned = 0;
  let orderIndex = 0;
  let currentOrder = null;

  let coneId = 'waffle';
  let scoops = []; // [{ flavor, anim, bounce, sauce: { id, drip }, sauceId }]
  let toppings = []; // [{ kind, scoopIdx, ox, oy, rot, color, scale, anim }]
  let bitesTaken = 0; // 0 ~ 5
  let history = [];
  let particles = [];
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(260, rect.width);
    height = Math.max(240, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 120));

  function spawnSparkles(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const spd = 70 + Math.random() * 145;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        size: 4 + Math.random() * 5,
        color: STAR_COLORS[i % STAR_COLORS.length],
        shape: i % 2 === 0 ? 'star' : 'circle',
        gravity: 210,
      });
    }
  }

  // === 计算甜筒与每层冰淇淋球的位置（自动避开订单栏，移动端高叠也不裁切） ===
  function getLayout() {
    const orderH = mode === 'order' && !orderBar.classList.contains('hidden') ? (orderBar.offsetHeight || 74) + 18 : 20;
    const availH = Math.max(150, height - orderH - 18);
    const neededH = 165 + Math.max(1, scoops.length) * 60;
    const scale = Math.min(1.12, Math.max(0.46, availH / neededH));
    const cx = width * 0.5;
    const coneBottomY = height - 18;
    const coneHeight = 148 * scale;
    const coneTopY = coneBottomY - coneHeight;
    const scoopR = 54 * scale;
    const stepY = 56 * scale;
    return { cx, coneBottomY, coneTopY, coneHeight, scoopR, stepY, scale };
  }

  function getScoopCenter(idx, layout) {
    const { cx, coneTopY, scoopR, stepY } = layout;
    return {
      x: cx,
      y: coneTopY - scoopR * 0.42 - idx * stepY,
    };
  }

  // === 核心制作操作 ===
  function addScoop(flavorId) {
    sfx.unlock();
    if (bitesTaken > 0) {
      bitesTaken = 0;
    }
    if (scoops.length >= 5) {
      showToast('哇！已经叠了 5 层超高冰淇淋啦，快加酱和彩星星吧！');
      return;
    }
    const flavor = SCOOPS.find((s) => s.id === flavorId) || SCOOPS[0];
    scoops.push({
      flavor,
      anim: 0,
      sauce: null,
    });
    history.push({ type: 'scoop' });
    sfx.plop();
    const layout = getLayout();
    const pos = getScoopCenter(scoops.length - 1, layout);
    spawnSparkles(pos.x, pos.y, 10);
    updateOrderProgress();
  }

  function applySauce(sauceId) {
    sfx.unlock();
    if (scoops.length === 0) {
      showToast('先挖至少 1 个冰淇淋球，再淋酱哦！');
      return;
    }
    if (bitesTaken > 0) bitesTaken = 0;
    const topScoop = scoops[scoops.length - 1];
    const prevSauce = topScoop.sauce ? { ...topScoop.sauce } : null;
    if (sauceId === 'none') {
      topScoop.sauce = null;
      sfx.plop();
      showToast('已清掉最上层的淋酱！');
    } else {
      const s = SAUCES.find((item) => item.id === sauceId);
      if (!s) return;
      topScoop.sauce = { id: s.id, color: s.color, shine: s.shine, anim: 0 };
      sfx.sauce();
      const layout = getLayout();
      const pos = getScoopCenter(scoops.length - 1, layout);
      spawnSparkles(pos.x, pos.y - layout.scoopR * 0.5, 10);
    }
    history.push({ type: 'sauce', scoopIdx: scoops.length - 1, prevSauce });
    updateOrderProgress();
  }

  function addToppingAuto(kindId) {
    sfx.unlock();
    selectedToppingId = kindId;
    renderItems();
    if (scoops.length === 0) {
      showToast('先挖一个冰淇淋球，再撒彩星星和珍珠吧！');
      return;
    }
    if (bitesTaken > 0) bitesTaken = 0;

    const spec = TOPPINGS.find((t) => t.id === kindId) || TOPPINGS[0];
    const added = [];

    if (kindId === 'cherry') {
      const idx = scoops.length - 1;
      added.push({
        kind: 'cherry',
        scoopIdx: idx,
        ox: 0,
        oy: -1.04,
        rot: 0,
        color: '#ef4444',
        scale: 1,
        anim: 0,
      });
    } else if (kindId === 'cookie') {
      const idx = scoops.length - 1;
      const side = toppings.filter((t) => t.kind === 'cookie').length % 2 === 0 ? 1 : -1;
      added.push({
        kind: 'cookie',
        scoopIdx: idx,
        ox: side * 0.72,
        oy: -0.62,
        rot: side * 0.42,
        color: '#3b2416',
        scale: 1,
        anim: 0,
      });
    } else {
      const count = spec.batch;
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(Math.random() * scoops.length);
        const angle = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
        const dist = 0.2 + Math.random() * 0.62;
        added.push({
          kind: kindId,
          scoopIdx: idx,
          ox: Math.cos(angle) * dist,
          oy: Math.sin(angle) * dist * 0.88 + 0.08,
          rot: (Math.random() - 0.5) * 1.4,
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
          scale: 0.88 + Math.random() * 0.28,
          anim: 0,
        });
      }
    }

    toppings.push(...added);
    history.push({ type: 'toppings', count: added.length });

    if (kindId === 'boba' || kindId === 'pinkBoba') {
      sfx.boba();
    } else {
      sfx.sparkle();
    }

    const layout = getLayout();
    const pos = getScoopCenter(scoops.length - 1, layout);
    spawnSparkles(pos.x, pos.y, 12);
    updateOrderProgress();
  }

  function addToppingAtCanvasPoint(px, py) {
    if (scoops.length === 0) {
      addScoop('strawberry');
      return;
    }
    if (bitesTaken > 0) return;
    if (activeTab !== 'topping') return;

    const layout = getLayout();
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < scoops.length; i++) {
      const c = getScoopCenter(i, layout);
      const d = Math.hypot(px - c.x, py - c.y);
      if (d <= layout.scoopR * 1.15 && d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) return;

    sfx.unlock();
    const c = getScoopCenter(bestIdx, layout);
    const ox = (px - c.x) / layout.scoopR;
    const oy = (py - c.y) / layout.scoopR;
    toppings.push({
      kind: selectedToppingId,
      scoopIdx: bestIdx,
      ox,
      oy,
      rot: (Math.random() - 0.5) * 0.9,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      scale: 1,
      anim: 0,
    });
    history.push({ type: 'toppings', count: 1 });
    if (selectedToppingId === 'boba' || selectedToppingId === 'pinkBoba') {
      sfx.boba();
    } else {
      sfx.sparkle();
    }
    spawnSparkles(px, py, 6);
    updateOrderProgress();
  }

  function undoLast() {
    sfx.unlock();
    const last = history.pop();
    if (!last) {
      showToast('还没有可撤回的步骤哦~');
      return;
    }
    if (last.type === 'scoop') {
      const removedIdx = scoops.length - 1;
      scoops.pop();
      toppings = toppings.filter((t) => t.scoopIdx < removedIdx);
    } else if (last.type === 'sauce') {
      if (scoops[last.scoopIdx]) {
        scoops[last.scoopIdx].sauce = last.prevSauce;
      }
    } else if (last.type === 'toppings') {
      toppings.splice(Math.max(0, toppings.length - last.count), last.count);
    }
    sfx.plop();
    updateOrderProgress();
  }

  function resetIceCream(silent = false) {
    scoops = [];
    toppings = [];
    history = [];
    bitesTaken = 0;
    if (!silent) {
      sfx.unlock();
      sfx.plop();
      showToast('换好新甜筒啦，快来创作吧！');
    }
    updateOrderProgress();
  }

  function takeBite() {
    sfx.unlock();
    if (scoops.length === 0) {
      showToast('先放冰淇淋球再品尝吧！');
      return;
    }
    bitesTaken += 1;
    sfx.crunch();
    const layout = getLayout();
    const topPos = getScoopCenter(scoops.length - 1, layout);
    spawnSparkles(topPos.x, topPos.y, 12);
    if (bitesTaken >= 4) {
      showToast('😋 哇，太好吃啦！吃得干干净净，再做一个吧！');
      setTimeout(() => {
        if (bitesTaken >= 4) resetIceCream(true);
      }, 1100);
    } else {
      const yum = ['啊呜~ 冰冰甜甜！😋', '咔嚓！彩星星和珍珠好Q弹！✨', '再来最后一口就吃完啦！🍦'];
      showToast(yum[(bitesTaken - 1) % yum.length]);
    }
  }

  function takePhoto() {
    sfx.unlock();
    sfx.celebrate();
    try {
      const link = document.createElement('a');
      link.download = '我的梦幻冰淇淋.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('📸 已经把你的冰淇淋拍成照片保存啦！');
    } catch {
      showToast('📸 拍照成功！超漂亮的冰淇淋！');
    }
  }

  // === 小顾客订单模式 ===
  function createOrder(idx) {
    const customer = CUSTOMERS[idx % CUSTOMERS.length];
    if (idx === 0) {
      // 第一单致敬小朋友的设计：香脆甜筒 + 任意2球 + 巧克力酱 + 彩星星 + 珍珠！
      return {
        customer,
        reqs: [
          { type: 'scoops', count: 2, label: '2 个冰淇淋球' },
          { type: 'sauce', id: 'chocolate', label: '🍫 巧克力酱' },
          { type: 'topping', id: 'star', label: '⭐ 彩星星' },
          { type: 'toppingAnyBoba', label: '🧋 Q弹珍珠' },
        ],
      };
    }

    const flavor = SCOOPS[Math.floor(Math.random() * SCOOPS.length)];
    const sauce = SAUCES[Math.floor(Math.random() * 4)];
    const extraToppings = ['star', 'boba', 'pinkBoba', 'cherry', 'cookie'];
    const t1 = extraToppings[Math.floor(Math.random() * 3)]; // 保证经常点彩星星/珍珠
    const t2 = extraToppings[3 + Math.floor(Math.random() * 2)];
    const t1Obj = TOPPINGS.find((t) => t.id === t1);
    const t2Obj = TOPPINGS.find((t) => t.id === t2);
    const minScoops = 2 + (idx % 2);
    return {
      customer,
      reqs: [
        { type: 'flavor', id: flavor.id, label: `${flavor.emoji} ${flavor.name}` },
        { type: 'scoops', count: minScoops, label: `至少 ${minScoops} 球` },
        { type: 'sauce', id: sauce.id, label: `${sauce.emoji} ${sauce.name}` },
        { type: 'topping', id: t1, label: `${t1Obj.emoji} ${t1Obj.name}` },
        { type: 'topping', id: t2, label: `${t2Obj.emoji} ${t2Obj.name}` },
      ],
    };
  }

  function isReqMet(req) {
    if (req.type === 'scoops') return scoops.length >= req.count;
    if (req.type === 'flavor') return scoops.some((s) => s.flavor.id === req.id);
    if (req.type === 'sauce') return scoops.some((s) => s.sauce && s.sauce.id === req.id);
    if (req.type === 'topping') return toppings.some((t) => t.kind === req.id);
    if (req.type === 'toppingAnyBoba') {
      return toppings.some((t) => t.kind === 'boba' || t.kind === 'pinkBoba');
    }
    return false;
  }

  function updateOrderProgress() {
    if (mode !== 'order' || !currentOrder) return;
    customerAvatar.textContent = currentOrder.customer.avatar;
    orderTitle.textContent = `${currentOrder.customer.name} 想要这份甜筒冰淇淋：`;
    orderTags.innerHTML = '';
    for (const req of currentOrder.reqs) {
      const done = isReqMet(req);
      const span = document.createElement('span');
      span.className = `order-tag${done ? ' done' : ''}`;
      span.textContent = `${done ? '✓ ' : ''}${req.label}`;
      orderTags.appendChild(span);
    }
  }

  function serveOrder() {
    sfx.unlock();
    if (!currentOrder) return;
    const allMet = currentOrder.reqs.every(isReqMet);
    if (!allMet) {
      showToast('还有配料没放齐哦，看看上面还没打勾的项目吧！');
      sfx.plop();
      return;
    }
    starsEarned += 1;
    starCountEl.textContent = String(starsEarned);
    sfx.celebrate();
    spawnSparkles(width * 0.5, height * 0.42, 28);
    showToast(`🎉 ${currentOrder.customer.name}超级开心：“太好吃啦！” ⭐ +1`);
    orderIndex += 1;
    setTimeout(() => {
      resetIceCream(true);
      currentOrder = createOrder(orderIndex);
      updateOrderProgress();
    }, 1150);
  }

  // === 右侧原料面板渲染 ===
  const TAB_HINTS = {
    scoop: '点击喜欢的口味，就能挖一球叠在香脆甜筒上（最多 5 球）！',
    sauce: '选一种丝滑淋酱（比如浓郁巧克力酱），浇在最上面的冰淇淋球上！',
    topping: '点按钮自动撒彩星星、Q弹珍珠，也可以直接点冰淇淋精准摆放！',
    cone: '挑选你喜欢的香脆甜筒样式，随时可以更换！',
  };

  function renderItems() {
    panelHint.textContent = TAB_HINTS[activeTab];
    itemsGrid.innerHTML = '';

    if (activeTab === 'scoop') {
      for (const s of SCOOPS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'item-btn';
        const swatchBg = s.rainbow
          ? 'linear-gradient(135deg, #ff8fb8, #ffd147, #60c5ff, #c084fc)'
          : `radial-gradient(circle at 30% 30%, #ffffff 0%, ${s.color} 42%, ${s.shade} 100%)`;
        btn.innerHTML = `
          <div class="item-swatch" style="background:${swatchBg}">${s.emoji}</div>
          <span class="item-name">${s.name}</span>
          <span class="item-sub">${s.sub}</span>
        `;
        btn.addEventListener('click', () => addScoop(s.id));
        itemsGrid.appendChild(btn);
      }
    } else if (activeTab === 'sauce') {
      for (const s of SAUCES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'item-btn';
        btn.innerHTML = `
          <div class="item-swatch" style="background:${s.color}">${s.emoji}</div>
          <span class="item-name">${s.name}</span>
          <span class="item-sub">${s.sub}</span>
        `;
        btn.addEventListener('click', () => applySauce(s.id));
        itemsGrid.appendChild(btn);
      }
    } else if (activeTab === 'topping') {
      for (const t of TOPPINGS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `item-btn${selectedToppingId === t.id ? ' selected' : ''}`;
        btn.innerHTML = `
          <div class="item-swatch" style="background:${t.bg}">${t.emoji}</div>
          <span class="item-name">${t.name}</span>
          <span class="item-sub">${t.sub}</span>
        `;
        btn.addEventListener('click', () => addToppingAuto(t.id));
        itemsGrid.appendChild(btn);
      }
    } else if (activeTab === 'cone') {
      for (const c of CONES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `item-btn${coneId === c.id ? ' selected' : ''}`;
        btn.innerHTML = `
          <div class="item-swatch" style="background:linear-gradient(135deg, ${c.colorTop}, ${c.colorBot})">${c.emoji}</div>
          <span class="item-name">${c.name}</span>
          <span class="item-sub">${c.sub}</span>
        `;
        btn.addEventListener('click', () => {
          sfx.unlock();
          coneId = c.id;
          sfx.plop();
          renderItems();
        });
        itemsGrid.appendChild(btn);
      }
    }
  }

  // === 画布绘制 ===
  function drawBackground() {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#fff4fa');
    bg.addColorStop(0.55, '#fffaf0');
    bg.addColorStop(1, '#e0f7ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 柔和甜品店波点背景
    ctx.fillStyle = 'rgba(255, 182, 217, 0.22)';
    for (let gx = 32; gx < width; gx += 68) {
      for (let gy = 36; gy < height - 90; gy += 68) {
        ctx.beginPath();
        ctx.arc(gx + ((gy / 68) % 2) * 24, gy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 甜品店木质柜台与可爱立架
    const counterY = height - 66;
    ctx.fillStyle = '#ffe4c4';
    ctx.fillRect(0, counterY, width, 66);
    ctx.fillStyle = '#f5be71';
    ctx.fillRect(0, counterY, width, 8);

    // 甜筒底座阴影
    ctx.fillStyle = 'rgba(130, 60, 95, 0.14)';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height - 24, 56, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCone(layout) {
    const cone = CONES.find((c) => c.id === coneId) || CONES[0];
    const { cx, coneBottomY, coneTopY, coneHeight, scale } = layout;
    const topHalfW = 50 * scale;

    ctx.save();
    // 甜筒主体圆锥
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW, coneTopY);
    ctx.lineTo(cx + topHalfW, coneTopY);
    ctx.lineTo(cx + 8 * scale, coneBottomY);
    ctx.quadraticCurveTo(cx, coneBottomY + 8 * scale, cx - 8 * scale, coneBottomY);
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - topHalfW, coneTopY, cx + topHalfW, coneBottomY);
    grad.addColorStop(0, cone.colorTop);
    grad.addColorStop(1, cone.colorBot);
    ctx.fillStyle = grad;
    ctx.fill();

    // 华夫斜纹（裁切在甜筒内部）
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = cone.lineColor;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 2 * scale;
    const step = 16 * scale;
    for (let d = -coneHeight; d <= coneHeight; d += step) {
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW - 20, coneTopY + d);
      ctx.lineTo(cx + topHalfW + 20, coneTopY + d + topHalfW * 1.4);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + topHalfW + 20, coneTopY + d);
      ctx.lineTo(cx - topHalfW - 20, coneTopY + d + topHalfW * 1.4);
      ctx.stroke();
    }
    ctx.restore();

    // 甜筒外描边
    ctx.strokeStyle = cone.lineColor;
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW, coneTopY);
    ctx.lineTo(cx + topHalfW, coneTopY);
    ctx.lineTo(cx + 8 * scale, coneBottomY);
    ctx.quadraticCurveTo(cx, coneBottomY + 8 * scale, cx - 8 * scale, coneBottomY);
    ctx.closePath();
    ctx.stroke();

    // 甜筒顶部厚脆边
    ctx.fillStyle = cone.colorTop;
    ctx.strokeStyle = cone.lineColor;
    ctx.lineWidth = 2.2 * scale;
    roundRect(cx - topHalfW - 4 * scale, coneTopY - 7 * scale, (topHalfW + 4 * scale) * 2, 16 * scale, 8 * scale, true, true);

    // 底部可爱小纸套
    const wrapTopY = coneTopY + coneHeight * 0.48;
    const wrapTopHalfW = topHalfW * 0.56;
    ctx.fillStyle = cone.wrapper;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - wrapTopHalfW, wrapTopY);
    ctx.lineTo(cx + wrapTopHalfW, wrapTopY);
    ctx.lineTo(cx + 9 * scale, coneBottomY + 1);
    ctx.lineTo(cx - 9 * scale, coneBottomY + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawScoop(scoop, idx, layout) {
    const pos = getScoopCenter(idx, layout);
    const r = layout.scoopR;
    const t = scoop.anim;
    // 弹性落入效果
    const bounceScaleX = t < 1 ? 1 + Math.sin(t * Math.PI) * 0.16 : 1;
    const bounceScaleY = t < 1 ? 1 - Math.sin(t * Math.PI) * 0.14 : 1;
    const dropOffset = t < 1 ? (1 - t) * (1 - t) * -70 : 0;

    ctx.save();
    ctx.translate(pos.x, pos.y + dropOffset);
    ctx.scale(bounceScaleX, bounceScaleY);

    // 冰淇淋球主体
    let fillStyle;
    if (scoop.flavor.rainbow) {
      const rg = ctx.createLinearGradient(-r, -r, r, r);
      rg.addColorStop(0, '#ff8fb8');
      rg.addColorStop(0.35, '#ffd147');
      rg.addColorStop(0.68, '#7dd3fc');
      rg.addColorStop(1, '#c4b5fd');
      fillStyle = rg;
    } else {
      const sg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.12, 0, 0, r * 1.1);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.22, scoop.flavor.color);
      sg.addColorStop(1, scoop.flavor.shade);
      fillStyle = sg;
    }

    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // 底部可爱奶油波浪边（让每一球都饱满像真冰淇淋！）
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * r * 0.34, r * 0.66, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // 奶油光泽高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.34, r * 0.24, r * 0.13, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // 淋酱（如浓郁巧克力酱丝滑垂落！）
    if (scoop.sauce) {
      const drip = Math.min(1, scoop.sauce.anim);
      ctx.fillStyle = scoop.sauce.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.01, Math.PI * 1.08, Math.PI * 1.92, false);
      const waveY = -r * 0.2 + drip * r * 0.32;
      ctx.bezierCurveTo(
        r * 0.78, waveY + 26 * drip * layout.scale,
        r * 0.48, waveY - 6,
        r * 0.36, waveY + 38 * drip * layout.scale
      );
      ctx.bezierCurveTo(
        r * 0.22, waveY + 46 * drip * layout.scale,
        r * 0.1, waveY,
        0, waveY + 24 * drip * layout.scale
      );
      ctx.bezierCurveTo(
        -r * 0.14, waveY + 42 * drip * layout.scale,
        -r * 0.32, waveY + 2,
        -r * 0.44, waveY + 34 * drip * layout.scale
      );
      ctx.bezierCurveTo(
        -r * 0.62, waveY + 40 * drip * layout.scale,
        -r * 0.85, waveY,
        -r * 0.96, -r * 0.22
      );
      ctx.closePath();
      ctx.fill();

      // 巧克力酱亮晶晶高光
      ctx.strokeStyle = scoop.sauce.shine;
      ctx.lineWidth = 4 * layout.scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, Math.PI * 1.22, Math.PI * 1.56);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawTopping(t, layout) {
    if (t.scoopIdx >= scoops.length) return;
    const pos = getScoopCenter(t.scoopIdx, layout);
    const r = layout.scoopR;
    const x = pos.x + t.ox * r;
    const y = pos.y + t.oy * r;
    const pop = t.anim < 1 ? 0.3 + 0.7 * Math.sin((t.anim * Math.PI) / 2) : 1;
    const sc = layout.scale * t.scale * pop;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t.rot);
    ctx.scale(sc, sc);

    if (t.kind === 'star') {
      // ⭐ 梦幻彩星星（带柔光和白描边）
      ctx.fillStyle = t.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      drawStar(0, 0, 5, 11.5, 5.2);
      ctx.stroke();
    } else if (t.kind === 'boba' || t.kind === 'pinkBoba') {
      // 🧋 Q 弹珍珠（黑糖珍珠 / 粉红珍珠，带诱人双高光！）
      const isPink = t.kind === 'pinkBoba';
      const bg = ctx.createRadialGradient(-3, -3, 1.5, 0, 0, 10);
      if (isPink) {
        bg.addColorStop(0, '#ffe3f1');
        bg.addColorStop(0.35, '#ff7bb8');
        bg.addColorStop(1, '#be185d');
      } else {
        bg.addColorStop(0, '#8b5e3c');
        bg.addColorStop(0.38, '#3b1e0c');
        bg.addColorStop(1, '#1a0c04');
      }
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(-3.2, -3.2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.kind === 'cherry') {
      // 🍒 甜心樱桃
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(6, -24, 15, -27);
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(9, -22, 7, 3.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(-5, -5, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.kind === 'cookie') {
      // 🍪 奥利奥夹心饼干
      ctx.fillStyle = '#2e1a12';
      ctx.strokeStyle = '#5c3a21';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(-19, -2, 38, 4);
    } else if (t.kind === 'sprinkles') {
      // 🍬 彩虹糖针
      ctx.fillStyle = t.color;
      roundRect(-7, -2.6, 14, 5.2, 2.6, true, false);
    } else if (t.kind === 'berry') {
      // 🍓 新鲜小草莓
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.quadraticCurveTo(13, 2, 10, -8);
      ctx.quadraticCurveTo(0, -14, -10, -8);
      ctx.quadraticCurveTo(-13, 2, 0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(0, -14);
      ctx.lineTo(8, -8);
      ctx.lineTo(0, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      for (const [dx, dy] of [[-4, -2], [3, -1], [0, 5]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawBitesOverlay(layout) {
    if (bitesTaken <= 0 || scoops.length === 0) return;
    // 用背景色叠加可爱的咬痕圆弧！
    const topPos = getScoopCenter(scoops.length - 1, layout);
    const r = layout.scoopR;
    ctx.save();
    ctx.fillStyle = '#fff7f5';
    const marks = [
      { x: topPos.x + r * 0.52, y: topPos.y - r * 0.55, rad: r * 0.58 },
      { x: topPos.x - r * 0.48, y: topPos.y - r * 0.35, rad: r * 0.65 },
      { x: topPos.x + r * 0.15, y: topPos.y + r * 0.15, rad: r * 0.85 },
      { x: topPos.x, y: topPos.y + r * 0.65, rad: r * 1.15 },
    ];
    for (let i = 0; i < Math.min(bitesTaken, marks.length); i++) {
      const m = marks[i];
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEmptyHint(layout) {
    if (scoops.length > 0) return;
    const bob = Math.sin(worldTime * 3.5) * 5;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = '#ff9bc7';
    ctx.lineWidth = 2.5;
    const bw = 246;
    const bh = 42;
    const bx = layout.cx - bw / 2;
    const by = layout.coneTopY - 90 + bob;
    roundRect(bx, by, bw, bh, 21, true, true);
    ctx.fillStyle = '#d93b83';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('点右边口味，挖一球放甜筒上！', layout.cx, by + bh / 2);
    ctx.restore();
  }

  function drawParticles() {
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
    worldTime += dt;

    for (const s of scoops) {
      if (s.anim < 1) s.anim = Math.min(1, s.anim + dt * 4.5);
      if (s.sauce && s.sauce.anim < 1) s.sauce.anim = Math.min(1, s.sauce.anim + dt * 2.8);
    }
    for (const t of toppings) {
      if (t.anim < 1) t.anim = Math.min(1, t.anim + dt * 5.2);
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

    drawBackground();
    const layout = getLayout();
    drawCone(layout);
    for (let i = 0; i < scoops.length; i++) {
      drawScoop(scoops[i], i, layout);
    }
    for (const t of toppings) {
      drawTopping(t, layout);
    }
    drawBitesOverlay(layout);
    drawEmptyHint(layout);
    drawParticles();

    requestAnimationFrame(frame);
  }

  // === 事件绑定 ===
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      activeTab = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderItems();
    });
  });

  modeFreeBtn.addEventListener('click', () => {
    sfx.unlock();
    mode = 'free';
    modeFreeBtn.classList.add('active');
    modeOrderBtn.classList.remove('active');
    orderBar.classList.add('hidden');
  });

  modeOrderBtn.addEventListener('click', () => {
    sfx.unlock();
    mode = 'order';
    modeOrderBtn.classList.add('active');
    modeFreeBtn.classList.remove('active');
    orderBar.classList.remove('hidden');
    if (!currentOrder) currentOrder = createOrder(orderIndex);
    updateOrderProgress();
  });

  serveBtn.addEventListener('click', serveOrder);
  undoBtn.addEventListener('click', undoLast);
  eatBtn.addEventListener('click', takeBite);
  photoBtn.addEventListener('click', takePhoto);
  resetBtn.addEventListener('click', () => resetIceCream(false));
  clearBtn.addEventListener('click', () => resetIceCream(false));

  soundBtn.addEventListener('click', () => {
    sfx.unlock();
    sfx.toggleMute();
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    addToppingAtCanvasPoint(px, py);
  });

  // === 初始化 ===
  resize();
  renderItems();
  // 开局先给甜筒放一球香甜草莓球作为欢迎示例，小朋友立刻就能淋巧克力酱和撒彩星星、珍珠！
  addScoop('strawberry');
  history = [];
  requestAnimationFrame(frame);
})();
