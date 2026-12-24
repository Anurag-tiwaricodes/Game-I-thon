/* ==========================================================================
   SnowCrunch: Wrapper Break! — Problem #7 High Score Break (Christmas Edition)
   Sections:
     1. CONFIG | 2. AUDIO | 3. STATE | 4. SPAWNER | 5. INPUT
     6. COMBO & SCORING | 7. RENDER | 8. LEADERBOARD | 9. UI
   ========================================================================== */

(function () {
  "use strict";

  /* ======================== 1. CONFIG ======================== */
  const CONFIG = {
    STORAGE_BOARD_KEY: "snowcrunch_board_v2",
    STORAGE_NAME_KEY: "snowcrunch_tag_v1",
    STORAGE_MUTE_KEY: "snowcrunch_mute_v1",

    // Timer & 45-60s Arcade Loop Pacing
    BLITZ_SECONDS: 45,
    MAX_TIME_LEFT: 45,
    MAX_BONUS_SECONDS_PER_RUN: 12,
    GOLD_TIME_BONUS: 1.0,
    COAL_TIME_PENALTY: 4.0,
    RESUME_GRACE_SECONDS: 1.2,
    GAMEOVER_GUARD_MS: 650,

    // Speed & Late-Run Intensity Ramp (after 25s)
    LANE_COUNT: 3,
    MAX_DT: 0.05,
    MAX_DPR: 2,
    BASE_DROP_SPEED: 156,
    MAX_SPEED_MULT: 1.62,
    RAMP_BOOST_AT_SECONDS: 25,
    RAMP_EXTRA_SPEED_MULT: 1.18,
    SPAWN_INTERVAL_START: 0.92,
    SPAWN_INTERVAL_MIN: 0.48,
    COAL_CHANCE_EARLY: 0.14,
    COAL_CHANCE_LATE: 0.28,
    GOLD_CHANCE: 0.14,
    TWIN_DROP_CHANCES: [0, 0.26, 0.4],
    STAGE_SECONDS: 15,

    // Hit-Zone, Combo & Scoring Thresholds
    BASE_SNAP_POINTS: 100,
    FEVER_COMBO: 5,
    FEVER_BONUS: 50,
    MAX_MULT: 8,
    GOLD_SCORE_MULT: 2,
    AURORA_SCORE_MULT: 1.5,
    PERFECT_RATIO: 0.42,
    HIT_ZONE_SLACK: 0.78,
    MISS_RESET_COMBO: true,

    // Dynamic Festive Web Audio & Crunch SFX
    AUDIO: {
      SNAP_PENTATONIC_HZ: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98],
      SNAP_NOISE_HP_HZ: 2800,
      SNAP_NOISE_DUR: 0.065,
      SLEIGH_HP_HZ: 5400,
      STAGE_STEP_SEC: [0.135, 0.115, 0.098], // Bakery -> Village Rush -> Aurora Fever
      FEVER_TEMPO_SCALE: 0.9,
      BGM_MELODY_VOL: 0.052,
      BGM_BASS_VOL: 0.046,
      BGM_SLEIGH_VOL: 0.017,
      JINGLE_MELODY: [
        659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
        659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
        659.25, 0, 783.99, 0, 523.25, 0, 587.33, 0,
        659.25, 0, 0, 0, 0, 0, 0, 0,
        698.46, 0, 698.46, 0, 698.46, 0, 698.46, 0,
        698.46, 0, 659.25, 0, 659.25, 0, 659.25, 659.25,
        659.25, 0, 587.33, 0, 587.33, 0, 659.25, 0,
        587.33, 0, 0, 0, 783.99, 0, 0, 0,
        659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
        659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
        659.25, 0, 783.99, 0, 523.25, 0, 587.33, 0,
        659.25, 0, 0, 0, 0, 0, 0, 0,
        698.46, 0, 698.46, 0, 698.46, 0, 698.46, 0,
        698.46, 0, 659.25, 0, 659.25, 0, 659.25, 659.25,
        783.99, 0, 783.99, 0, 698.46, 0, 587.33, 0,
        523.25, 0, 0, 0, 0, 0, 0, 0
      ],
      BASS_CHORDS: [130.81, 130.81, 174.61, 196.0, 130.81, 130.81, 174.61, 196.0]
    },

    // Game-Feel Screen Shake & Record Confetti
    JUICE: {
      COAL_SHAKE_SEC: 0.12,
      COAL_SHAKE_PX: 3.5,
      RECORD_CONFETTI_COUNT: 42
    },

    POOLS: {
      PACKS: 20,
      HALVES: 24,
      PARTICLES: 160,
      SNOW: 56,
      POPUPS: 16
    },

    // Seeded only on first load if localStorage has no saved leaderboard
    SEED_BOARD: [
      { name: "CLAUS", score: 7000, maxCombo: 9, seed: true },
      { name: "FROST", score: 5000, maxCombo: 7, seed: true },
      { name: "JINGLE", score: 3200, maxCombo: 5, seed: true },
      { name: "PIP", score: 2000, maxCombo: 4, seed: true },
      { name: "DASH", score: 1000, maxCombo: 2, seed: true }
    ],

    // Company-Safe Earned Reward Tiers (No giveaway below MIN_REWARD_SCORE, hard cap at 30% OFF)
    MIN_REWARD_SCORE: 2000,
    MAX_REWARD_CAP_PERCENT: 30,
    COUPONS: [
      { minScore: 8000, prefix: "SNOW30", offer: "30% OFF", tier: "Golden Wafer VIP" },
      { minScore: 4500, prefix: "SNOW20", offer: "20% OFF", tier: "North Pole Pro" },
      { minScore: 2000, prefix: "SNOW10", offer: "10% OFF", tier: "Frosty Fan" }
    ],

    COLORS: {
      frost: "#6eeeff",
      frostLight: "#e3feff",
      gold: "#ffd166",
      crimson: "#e0344b",
      chocoDark: "#38180e",
      chocoMid: "#622e1c",
      chocoTop: "#85432b",
      coalDark: "#19191f",
      ember: "#ff6638"
    }
  };

  /* ======================== 2. AUDIO ======================== */
  const AUDIO = {
    ctx: null,
    masterGain: null,
    noiseBuf: null,

    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(STATE.muted ? 0 : 1, this.ctx.currentTime);
          this.masterGain.connect(this.ctx.destination);

          const len = Math.floor(this.ctx.sampleRate * 0.14);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i += 1) {
            ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.028));
          }
          this.noiseBuf = buf;
        }
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        // iOS/Android Safari silent 1-sample warm-up inside user gesture
        if (this.ctx.state === "running") {
          const warm = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
          const src = this.ctx.createBufferSource();
          src.buffer = warm;
          src.connect(this.masterGain);
          src.start(0);
        }
      } catch (_) {
        // Silent fallback if Web Audio blocked
      }
    },

    setMuted(muted) {
      if (!this.ctx || !this.masterGain) return;
      try {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.015);
      } catch (_) {
        // Ignore gain update failure
      }
    },

    canPlay() {
      return !STATE.muted && this.ctx && this.masterGain && this.ctx.state === "running";
    },

    tone(freq, dur, type, vol, delay, endFreq) {
      if (!this.canPlay() || !freq) return;
      try {
        const now = this.ctx.currentTime + (delay || 0);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type || "triangle";
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (_) {
        // Ignore audio scheduling error
      }
    },

    noiseBurst(filterType, freq, q, dur, vol) {
      if (!this.canPlay() || !this.noiseBuf) return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(freq, now);
        filter.Q.setValueAtTime(q, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start(now);
        src.stop(now + dur + 0.01);
      } catch (_) {
        // Ignore audio error
      }
    },

    playBreak(combo, isGold) {
      this.unlock();
      const scale = CONFIG.AUDIO.SNAP_PENTATONIC_HZ;
      const note = scale[Math.min(Math.max(combo - 1, 0), scale.length - 1)];
      // Short high-passed white noise wafer snap + ascending pentatonic bell chime
      this.noiseBurst("highpass", CONFIG.AUDIO.SNAP_NOISE_HP_HZ, 0.9, CONFIG.AUDIO.SNAP_NOISE_DUR, 0.22);
      this.tone(note, 0.16, "triangle", 0.14, 0);
      this.tone(note * 1.5, 0.13, "sine", 0.075, 0.025);
      if (isGold) this.tone(note * 2, 0.22, "sine", 0.11, 0.055);
    },

    playCoal() {
      this.unlock();
      this.tone(165, 0.24, "sawtooth", 0.12, 0, 62);
      this.noiseBurst("bandpass", 620, 1.5, 0.11, 0.15);
    },

    playWhiff() {
      // Soft muffled miss thud (subtle, non-jarring)
      this.unlock();
      this.tone(175, 0.075, "sine", 0.045, 0, 105);
    },

    playRecordFanfare() {
      this.unlock();
      this.tone(523.25, 0.1, "triangle", 0.1, 0);
      this.tone(659.25, 0.11, "triangle", 0.11, 0.06);
      this.tone(783.99, 0.12, "triangle", 0.11, 0.12);
      this.tone(1046.5, 0.26, "sine", 0.14, 0.18);
    },

    sleighHat(vol) {
      this.noiseBurst("highpass", CONFIG.AUDIO.SLEIGH_HP_HZ, 0.7, 0.045, vol || CONFIG.AUDIO.BGM_SLEIGH_VOL);
    },

    playMusicStep(step, sceneIndex, isFever) {
      if (!this.canPlay()) return;
      const melHz = CONFIG.AUDIO.JINGLE_MELODY[step];
      const bar = Math.floor(step / 16) % CONFIG.AUDIO.BASS_CHORDS.length;
      const bassRoot = CONFIG.AUDIO.BASS_CHORDS[bar];

      // Warm triangle bass pulse
      if (step % 4 === 0) {
        const bassHz = step % 8 === 0 ? bassRoot : bassRoot * 1.5;
        this.tone(bassHz, 0.18, "triangle", CONFIG.AUDIO.BGM_BASS_VOL, 0);
      }

      // Dynamic sleigh-bell ticks scale up from Village Rush (scene 1) -> Aurora Fever (scene 2)
      const hasSleigh = sceneIndex >= 1 || isFever;
      if (hasSleigh && (step % 4 === 2 || (sceneIndex >= 2 && step % 2 === 1))) {
        this.sleighHat(sceneIndex >= 2 ? CONFIG.AUDIO.BGM_SLEIGH_VOL * 1.15 : CONFIG.AUDIO.BGM_SLEIGH_VOL);
      }

      // Festive Jingle Bells bell + chiptune lead
      if (melHz > 0) {
        const leadVol = CONFIG.AUDIO.BGM_MELODY_VOL * (sceneIndex >= 2 ? 1.12 : 1);
        this.tone(melHz, 0.16, "triangle", leadVol, 0);
        const bellVol = sceneIndex >= 2 || isFever ? 0.022 : (sceneIndex === 1 ? 0.015 : 0.009);
        this.tone(melHz * 2, 0.09, "sine", bellVol, 0);
      }
    },

    playGameOver() {
      this.unlock();
      this.tone(523.25, 0.16, "triangle", 0.11, 0);
      this.tone(659.25, 0.16, "triangle", 0.11, 0.09);
      this.tone(783.99, 0.18, "triangle", 0.11, 0.18);
      this.tone(1046.5, 0.3, "sine", 0.13, 0.27);
    }
  };

  /* ======================== 3. STATE ======================== */
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const DOM = {
    hudScore: document.getElementById("hudScore"),
    hudChaseText: document.getElementById("hudChaseText"),
    hudVipFill: document.getElementById("hudVipFill"),
    hudVipText: document.getElementById("hudVipText"),
    hudTimer: document.getElementById("hudTimer"),
    timerPill: document.getElementById("timerPill"),
    hudComboBadge: document.getElementById("hudComboBadge"),
    muteBtn: document.getElementById("muteBtn"),
    muteSvgOn: document.getElementById("muteSvgOn"),
    muteSvgOff: document.getElementById("muteSvgOff"),
    pauseBtn: document.getElementById("pauseBtn"),
    pauseSvgPause: document.getElementById("pauseSvgPause"),
    pauseSvgPlay: document.getElementById("pauseSvgPlay"),
    titleCard: document.getElementById("titleCard"),
    playerNameInput: document.getElementById("playerNameInput"),
    titleBestScore: document.getElementById("titleBestScore"),
    titleBoardList: document.getElementById("titleBoardList"),
    startBtn: document.getElementById("startBtn"),
    pauseCard: document.getElementById("pauseCard"),
    pauseScore: document.getElementById("pauseScore"),
    pauseTime: document.getElementById("pauseTime"),
    pauseCombo: document.getElementById("pauseCombo"),
    resumeBtn: document.getElementById("resumeBtn"),
    pauseRestartBtn: document.getElementById("pauseRestartBtn"),
    gameOverCard: document.getElementById("gameOverCard"),
    goEyesWin: document.getElementById("goEyesWin"),
    goEyesTry: document.getElementById("goEyesTry"),
    newRecordBadge: document.getElementById("newRecordBadge"),
    goRankLine: document.getElementById("goRankLine"),
    finalScore: document.getElementById("finalScore"),
    finalBest: document.getElementById("finalBest"),
    finalCombo: document.getElementById("finalCombo"),
    goDeltaText: document.getElementById("goDeltaText"),
    goBoardList: document.getElementById("goBoardList"),
    voucherBox: document.getElementById("voucherBox"),
    voucherOffer: document.getElementById("voucherOffer"),
    voucherCode: document.getElementById("voucherCode"),
    voucherTier: document.getElementById("voucherTier"),
    voucherNote: document.getElementById("voucherNote"),
    barcodeCanvas: document.getElementById("barcodeCanvas"),
    restartBtn: document.getElementById("restartBtn"),
    shareBtn: document.getElementById("shareBtn"),
    shareFeedback: document.getElementById("shareFeedback")
  };

  function safeGet(key, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, String(val));
    } catch (_) {
      // Offline/private storage blocked; continue in-memory safely
    }
  }

  function sanitizeTag(raw, fallback) {
    const cleaned = String(raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9 ]/g, "")
      .trim()
      .slice(0, 8);
    return cleaned || fallback || "PLAYER";
  }

  function createPool(count, factory) {
    const arr = new Array(count);
    for (let i = 0; i < count; i += 1) arr[i] = factory();
    return arr;
  }

  function createBuffer() {
    const c = document.createElement("canvas");
    return { canvas: c, ctx: c.getContext("2d", { alpha: false }) };
  }

  const STATE = {
    mode: "TITLE", // TITLE | PLAYING | PAUSED | GAMEOVER
    width: 390,
    height: 844,
    dpr: 1,
    isMobileLayout: false,
    laneX: [100, 195, 290],
    laneW: 90,
    boardLeft: 45,
    boardRight: 345,
    laneTop: 74,
    zoneY: 690,
    zoneH: 88,
    packW: 78,
    packH: 52,

    laneFlash: [0, 0, 0],
    laneMissFlash: [0, 0, 0],
    lanePress: [0, 0, 0],
    hoverLane: -1,
    heldLanes: [false, false, false],
    lastLaneTapAt: [0, 0, 0],
    lastFrameAt: 0,
    gameOverAt: 0,
    resumeGraceTimer: 0,

    playerName: sanitizeTag(safeGet(CONFIG.STORAGE_NAME_KEY, "PLAYER"), "PLAYER"),
    leaderboard: [],
    personalBest: 0,
    lastRunId: -1,

    score: 0,
    timeLeft: CONFIG.BLITZ_SECONDS,
    bonusSecondsEarned: 0,
    elapsedRun: 0,
    currentCombo: 0,
    maxCombo: 0,
    breaks: 0,
    passedTopThisRun: false,
    spawnTimer: 0.4,
    spawnCount: 0,
    lastCoalLane: -1,
    sceneIndex: 0,
    sceneBannerTimer: 0,
    sceneBannerText: "",
    ambientTime: 0,
    beltScroll: 0,
    sleighProgress: 0.2,
    jingleTimer: 0,
    jingleStep: 0,

    mascotMood: "idle", // idle | happy | oops
    mascotTimer: 0,
    shakeTime: 0,
    shakeMag: 0,
    hurtFlash: 0,
    muted: safeGet(CONFIG.STORAGE_MUTE_KEY, "0") === "1",

    offscreen: {
      bakery: createBuffer(),
      village: createBuffer(),
      sky: createBuffer()
    },

    pools: {
      packs: createPool(CONFIG.POOLS.PACKS, () => ({
        active: false,
        lane: 0,
        y: 0,
        type: "wafer", // wafer | gold | coal
        w: 78,
        h: 52,
        judged: false,
        demoBroken: false
      })),
      halves: createPool(CONFIG.POOLS.HALVES, () => ({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        side: -1,
        type: "wafer",
        w: 38,
        h: 52,
        life: 0,
        maxLife: 0.65
      })),
      particles: createPool(CONFIG.POOLS.PARTICLES, () => ({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        rot: 0,
        vrot: 0,
        life: 0,
        maxLife: 0.5,
        color: "#ffffff",
        shape: "crumb"
      })),
      snow: createPool(CONFIG.POOLS.SNOW, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 1.4 + Math.random() * 2.2,
        vy: 20 + Math.random() * 32,
        vx: -8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.5
      })),
      popups: createPool(CONFIG.POOLS.POPUPS, () => ({
        active: false,
        x: 0,
        y: 0,
        vy: -56,
        text: "",
        color: "#ffffff",
        life: 0,
        maxLife: 0.85,
        scale: 1
      }))
    }
  };

  /* ======================== 4. SPAWNER ======================== */
  const SPAWNER = {
    clearPools() {
      for (let i = 0; i < STATE.pools.packs.length; i += 1) STATE.pools.packs[i].active = false;
      for (let i = 0; i < STATE.pools.halves.length; i += 1) STATE.pools.halves[i].active = false;
      for (let i = 0; i < STATE.pools.particles.length; i += 1) STATE.pools.particles[i].active = false;
      for (let i = 0; i < STATE.pools.popups.length; i += 1) STATE.pools.popups[i].active = false;
    },

    getDropSpeed() {
      const p = Math.min(1, STATE.elapsedRun / CONFIG.BLITZ_SECONDS);
      let mult = 1 + p * (CONFIG.MAX_SPEED_MULT - 1);
      if (STATE.elapsedRun >= CONFIG.RAMP_BOOST_AT_SECONDS) {
        const lateP = Math.min(1, (STATE.elapsedRun - CONFIG.RAMP_BOOST_AT_SECONDS) / 20);
        mult *= 1 + lateP * (CONFIG.RAMP_EXTRA_SPEED_MULT - 1);
      }
      return CONFIG.BASE_DROP_SPEED * (STATE.height / 760) * mult;
    },

    getCoalChance() {
      if (STATE.elapsedRun < CONFIG.RAMP_BOOST_AT_SECONDS) return CONFIG.COAL_CHANCE_EARLY;
      const lateP = Math.min(1, (STATE.elapsedRun - CONFIG.RAMP_BOOST_AT_SECONDS) / 20);
      return CONFIG.COAL_CHANCE_EARLY + lateP * (CONFIG.COAL_CHANCE_LATE - CONFIG.COAL_CHANCE_EARLY);
    },

    getSpawnInterval() {
      const p = Math.min(1, STATE.elapsedRun / CONFIG.BLITZ_SECONDS);
      return Math.max(
        CONFIG.SPAWN_INTERVAL_MIN,
        CONFIG.SPAWN_INTERVAL_START - p * (CONFIG.SPAWN_INTERVAL_START - CONFIG.SPAWN_INTERVAL_MIN)
      );
    },

    spawnParticle(x, y, vx, vy, size, life, color, shape) {
      const pool = STATE.pools.particles;
      let slot = null;
      for (let i = 0; i < pool.length; i += 1) {
        if (!pool[i].active) {
          slot = pool[i];
          break;
        }
      }
      if (!slot) slot = pool[0];
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vx = vx;
      slot.vy = vy;
      slot.size = size;
      slot.rot = Math.random() * Math.PI * 2;
      slot.vrot = (Math.random() - 0.5) * 12;
      slot.life = life;
      slot.maxLife = life;
      slot.color = color;
      slot.shape = shape || "crumb";
    },

    spawnSplitHalves(pack) {
      const pool = STATE.pools.halves;
      const x = STATE.laneX[pack.lane];
      const halfW = Math.round(pack.w * 0.5);

      for (let s = 0; s < 2; s += 1) {
        const side = s === 0 ? -1 : 1;
        let slot = null;
        for (let i = 0; i < pool.length; i += 1) {
          if (!pool[i].active) {
            slot = pool[i];
            break;
          }
        }
        if (!slot) slot = pool[s];
        slot.active = true;
        slot.side = side;
        slot.type = pack.type;
        slot.w = halfW;
        slot.h = pack.h;
        slot.x = x + side * (halfW * 0.45);
        slot.y = pack.y;
        slot.vx = side * (90 + Math.random() * 65);
        slot.vy = -130 - Math.random() * 65;
        slot.rot = 0;
        slot.vrot = side * (3 + Math.random() * 2.2);
        slot.life = 0.68;
        slot.maxLife = 0.68;
      }
    },

    emitCrumbs(x, y, mode) {
      const count = mode === "gold" ? 26 : (mode === "coal" ? 20 : 16);
      for (let i = 0; i < count; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 85 + Math.random() * 220;
        let color = CONFIG.COLORS.frostLight;
        let shape = "shard";
        if (mode === "coal") {
          color = i % 2 === 0 ? CONFIG.COLORS.ember : CONFIG.COLORS.crimson;
          shape = "crumb";
        } else if (i % 3 !== 0) {
          color = i % 2 === 0 ? CONFIG.COLORS.chocoMid : CONFIG.COLORS.chocoDark;
          shape = "crumb";
        } else if (mode === "gold") {
          color = CONFIG.COLORS.gold;
        }
        this.spawnParticle(
          x + (Math.random() - 0.5) * 18,
          y + (Math.random() - 0.5) * 14,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 70,
          shape === "crumb" ? 4.5 + Math.random() * 4 : 3.5 + Math.random() * 3.5,
          0.42 + Math.random() * 0.25,
          color,
          shape
        );
      }
    },

    spawnPopup(x, y, text, color, scale) {
      const pool = STATE.pools.popups;
      for (let i = 0; i < pool.length; i += 1) {
        const ex = pool[i];
        if (ex.active && Math.abs(ex.x - x) < 75 && Math.abs(ex.y - y) < 26) {
          ex.y -= 26;
          ex.life = Math.min(ex.life, 0.38);
        }
      }
      let slot = null;
      for (let i = 0; i < pool.length; i += 1) {
        if (!pool[i].active) {
          slot = pool[i];
          break;
        }
      }
      if (!slot) slot = pool[0];
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vy = -56;
      slot.text = text;
      slot.color = color || "#ffffff";
      slot.life = 0.85;
      slot.maxLife = 0.85;
      slot.scale = scale || 1;
    },

    spawnPackInLane(lane, type, startY) {
      const pool = STATE.pools.packs;
      let slot = null;
      for (let i = 0; i < pool.length; i += 1) {
        if (!pool[i].active) {
          slot = pool[i];
          break;
        }
      }
      if (!slot) return;

      for (let i = 0; i < pool.length; i += 1) {
        if (pool[i].active && pool[i].lane === lane && pool[i].y < startY + STATE.packH * 1.65) {
          return;
        }
      }

      slot.active = true;
      slot.lane = lane;
      slot.y = startY;
      slot.type = type;
      slot.w = STATE.packW;
      slot.h = STATE.packH;
      slot.judged = false;
      slot.demoBroken = false;
    },

    spawnWave(isDemo) {
      const startY = STATE.laneTop - STATE.packH * 0.45;
      if (isDemo) {
        const lane = STATE.spawnCount % CONFIG.LANE_COUNT;
        STATE.spawnCount += 1;
        this.spawnPackInLane(lane, lane === 1 ? "gold" : "wafer", startY);
        return;
      }

      const lane = Math.floor(Math.random() * CONFIG.LANE_COUNT);
      let type = "wafer";
      if (STATE.spawnCount >= 3) {
        const roll = Math.random();
        const coalChance = STATE.lastCoalLane === lane ? 0 : this.getCoalChance();
        if (roll < coalChance) type = "coal";
        else if (roll < coalChance + CONFIG.GOLD_CHANCE) type = "gold";
      }
      STATE.lastCoalLane = type === "coal" ? lane : -1;
      STATE.spawnCount += 1;
      this.spawnPackInLane(lane, type, startY);

      const twinChance = CONFIG.TWIN_DROP_CHANCES[STATE.sceneIndex] || 0;
      if (twinChance > 0 && Math.random() < twinChance) {
        const otherLane = (lane + 1 + Math.floor(Math.random() * 2)) % CONFIG.LANE_COUNT;
        const twinType = type === "coal" ? "wafer" : (Math.random() < 0.18 ? "gold" : "wafer");
        this.spawnPackInLane(otherLane, twinType, startY - STATE.packH * 0.45);
      }
    }
  };

  /* ======================== 5. INPUT ======================== */
  function getLaneFromX(x) {
    const cut1 = (STATE.laneX[0] + STATE.laneX[1]) * 0.5;
    const cut2 = (STATE.laneX[1] + STATE.laneX[2]) * 0.5;
    if (x < cut1) return 0;
    if (x > cut2) return 2;
    return 1;
  }

  function laneFromKeyCode(code) {
    if (code === "KeyA" || code === "ArrowLeft" || code === "Digit1") return 0;
    if (code === "KeyS" || code === "ArrowDown" || code === "Digit2") return 1;
    if (code === "KeyD" || code === "ArrowRight" || code === "Digit3") return 2;
    return -1;
  }

  function blurActiveHudControl() {
    const el = document.activeElement;
    if (el && el !== document.body && el !== DOM.playerNameInput && typeof el.blur === "function") {
      el.blur();
    }
  }

  const INPUT = {
    init() {
      canvas.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        if (STATE.mode !== "PLAYING") {
          STATE.hoverLane = -1;
          canvas.style.cursor = "default";
          return;
        }
        const insideBoard = e.clientX >= STATE.boardLeft - 14 &&
          e.clientX <= STATE.boardRight + 14 &&
          e.clientY >= STATE.laneTop - 8;
        STATE.hoverLane = insideBoard ? getLaneFromX(e.clientX) : -1;
        canvas.style.cursor = STATE.hoverLane >= 0 ? "pointer" : "default";
      });

      canvas.addEventListener("pointerleave", () => {
        STATE.hoverLane = -1;
        canvas.style.cursor = "default";
      });

      canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        AUDIO.unlock();
        blurActiveHudControl();
        if (STATE.mode !== "PLAYING") return;

        const lane = getLaneFromX(e.clientX);
        STATE.hoverLane = e.pointerType === "touch" ? -1 : lane;

        const now = performance.now();
        if (now - STATE.lastLaneTapAt[lane] < 55) return;
        STATE.lastLaneTapAt[lane] = now;
        SCORING.triggerLaneBreak(lane);
      }, { passive: false });

      DOM.playerNameInput.addEventListener("input", () => {
        const clean = sanitizeTag(DOM.playerNameInput.value, "PLAYER");
        STATE.playerName = clean;
        safeSet(CONFIG.STORAGE_NAME_KEY, clean);
      });

      DOM.playerNameInput.addEventListener("blur", () => {
        DOM.playerNameInput.value = STATE.playerName;
      });

      DOM.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.startBtn.blur();
        AUDIO.unlock();
        STATE.playerName = sanitizeTag(DOM.playerNameInput.value, "PLAYER");
        DOM.playerNameInput.value = STATE.playerName;
        safeSet(CONFIG.STORAGE_NAME_KEY, STATE.playerName);
        startNewRun();
      });

      DOM.muteBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      DOM.muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.muteBtn.blur();
        toggleMute();
      });

      DOM.pauseBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      DOM.pauseBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.pauseBtn.blur();
        togglePause();
      });

      DOM.resumeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.resumeBtn.blur();
        resumeRun();
      });

      DOM.pauseRestartBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.pauseRestartBtn.blur();
        startNewRun();
      });

      DOM.restartBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.restartBtn.blur();
        if (performance.now() - STATE.gameOverAt < CONFIG.GAMEOVER_GUARD_MS) return;
        startNewRun();
      });

      DOM.shareBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        copyScoreCard();
      });

      window.addEventListener("keydown", (e) => {
        if (document.activeElement === DOM.playerNameInput) {
          if (e.code === "Enter") {
            e.preventDefault();
            DOM.playerNameInput.blur();
            AUDIO.unlock();
            startNewRun();
          }
          return;
        }

        const code = e.code;
        const heldLane = laneFromKeyCode(code);
        if (heldLane >= 0) STATE.heldLanes[heldLane] = true;

        if (e.repeat) return;

        if (code === "KeyM") {
          e.preventDefault();
          toggleMute();
          return;
        }
        if (code === "KeyP" || code === "Escape") {
          if (STATE.mode === "PLAYING" || STATE.mode === "PAUSED") {
            e.preventDefault();
            togglePause();
          }
          return;
        }

        if (STATE.mode === "PLAYING") {
          if (heldLane >= 0) {
            e.preventDefault();
            SCORING.triggerLaneBreak(heldLane);
          } else if (code === "Space") {
            e.preventDefault();
            SCORING.triggerSpaceBreak();
          }
          return;
        }

        if (code === "Space" || code === "Enter") {
          e.preventDefault();
          AUDIO.unlock();
          if (STATE.mode === "TITLE") startNewRun();
          else if (STATE.mode === "PAUSED") resumeRun();
          else if (STATE.mode === "GAMEOVER") {
            if (performance.now() - STATE.gameOverAt >= CONFIG.GAMEOVER_GUARD_MS) {
              startNewRun();
            }
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        const lane = laneFromKeyCode(e.code);
        if (lane >= 0) STATE.heldLanes[lane] = false;
      });

      document.addEventListener("visibilitychange", () => {
        STATE.heldLanes[0] = false;
        STATE.heldLanes[1] = false;
        STATE.heldLanes[2] = false;
        if (document.hidden && STATE.mode === "PLAYING") pauseRun();
        else if (!document.hidden) STATE.lastFrameAt = performance.now();
      });

      window.addEventListener("blur", () => {
        STATE.heldLanes[0] = false;
        STATE.heldLanes[1] = false;
        STATE.heldLanes[2] = false;
        STATE.hoverLane = -1;
        if (STATE.mode === "PLAYING") pauseRun();
      });

      window.addEventListener("resize", handleResize);
      window.addEventListener("orientationchange", handleResize);
    }
  };

  function triggerHaptic(pattern) {
    try {
      if (typeof navigator !== "undefined") navigator.vibrate?.(pattern);
    } catch (_) {
      // Ignore if vibration unsupported or blocked
    }
  }

  /* ======================== 6. COMBO & SCORING ======================== */
  const SCORING = {
    getHitLimit() {
      return STATE.zoneH * CONFIG.HIT_ZONE_SLACK + STATE.packH * 0.44;
    },

    getDynamicReward(score, maxCombo) {
      if (score < CONFIG.MIN_REWARD_SCORE) {
        const needed = Math.max(0, CONFIG.MIN_REWARD_SCORE - Math.floor(score));
        return {
          unlocked: false,
          offer: "LOCKED",
          tier: "Need " + needed.toLocaleString() + " more pts",
          code: "SCORE " + CONFIG.MIN_REWARD_SCORE.toLocaleString() + "+"
        };
      }

      let tier = CONFIG.COUPONS[CONFIG.COUPONS.length - 1];
      for (let i = 0; i < CONFIG.COUPONS.length; i += 1) {
        if (score >= CONFIG.COUPONS[i].minScore) {
          tier = CONFIG.COUPONS[i];
          break;
        }
      }
      const kVal = Math.floor(score / 1000);
      const check = ((score + maxCombo * 7) % 9) + 1;
      const letter = String.fromCharCode(65 + ((score + maxCombo) % 26));
      return {
        unlocked: true,
        offer: tier.offer,
        tier: tier.tier,
        code: tier.prefix + "-" + kVal + "K" + check + letter
      };
    },

    getVipProgress(score) {
      for (let i = CONFIG.COUPONS.length - 1; i >= 0; i -= 1) {
        const target = CONFIG.COUPONS[i];
        if (score < target.minScore) {
          const prevMin = i === CONFIG.COUPONS.length - 1 ? 0 : CONFIG.COUPONS[i + 1].minScore;
          const span = Math.max(1, target.minScore - prevMin);
          const pct = Math.min(100, Math.max(0, Math.round(((score - prevMin) / span) * 100)));
          const offLabel = target.offer.replace(" OFF", "");
          return {
            label: (i === 0 ? "MAX 30% CAP: " : offLabel + " AT ") + target.minScore.toLocaleString(),
            pct
          };
        }
      }
      return { label: "★ MAX " + CONFIG.MAX_REWARD_CAP_PERCENT + "% CAP EARNED", pct: 100 };
    },

    triggerSpaceBreak() {
      if (STATE.mode !== "PLAYING" || STATE.resumeGraceTimer > 0) return;

      if (STATE.heldLanes[0] && !STATE.heldLanes[2]) {
        this.triggerLaneBreak(0);
        return;
      }
      if (STATE.heldLanes[2] && !STATE.heldLanes[0]) {
        this.triggerLaneBreak(2);
        return;
      }
      if (STATE.heldLanes[1]) {
        this.triggerLaneBreak(1);
        return;
      }

      const packs = STATE.pools.packs;
      const hitLimit = this.getHitLimit();
      let bestLane = -1;
      let bestDist = Infinity;
      for (let i = 0; i < packs.length; i += 1) {
        const p = packs[i];
        if (!p.active || p.judged || p.type === "coal") continue;
        const d = Math.abs(p.y - STATE.zoneY);
        if (d <= hitLimit && d < bestDist) {
          bestDist = d;
          bestLane = p.lane;
        }
      }

      if (bestLane >= 0) {
        this.triggerLaneBreak(bestLane);
        return;
      }

      this.triggerLaneBreak(STATE.hoverLane >= 0 ? STATE.hoverLane : 1);
    },

    triggerLaneBreak(lane) {
      if (STATE.mode !== "PLAYING" || STATE.resumeGraceTimer > 0) return;
      STATE.laneFlash[lane] = 1;
      STATE.lanePress[lane] = 1;

      const packs = STATE.pools.packs;
      const hitLimit = this.getHitLimit();
      let best = null;
      let bestDist = Infinity;

      for (let i = 0; i < packs.length; i += 1) {
        const p = packs[i];
        if (!p.active || p.judged || p.lane !== lane) continue;
        const d = Math.abs(p.y - STATE.zoneY);
        if (d < bestDist && d <= hitLimit) {
          bestDist = d;
          best = p;
        }
      }

      const lx = STATE.laneX[lane];
      if (!best) {
        // Anti-mash: reset current streak subtly with lane flash & muffled whiff (no text spam)
        STATE.currentCombo = 0;
        STATE.laneMissFlash[lane] = 1;
        STATE.mascotMood = "oops";
        STATE.mascotTimer = 0.4;
        AUDIO.playWhiff();
        UI.syncHUD();
        return;
      }

      best.judged = true;
      best.active = false;

      if (best.type === "coal") {
        STATE.currentCombo = 0;
        STATE.timeLeft = Math.max(0, STATE.timeLeft - CONFIG.COAL_TIME_PENALTY);
        STATE.laneMissFlash[lane] = 1;
        STATE.hurtFlash = 1;
        STATE.mascotMood = "oops";
        STATE.mascotTimer = 1.0;
        RENDER.triggerShake(CONFIG.JUICE.COAL_SHAKE_SEC, CONFIG.JUICE.COAL_SHAKE_PX);
        triggerHaptic([35, 25, 35]);
        AUDIO.playCoal();
        SPAWNER.emitCrumbs(lx, best.y, "coal");
        SPAWNER.spawnPopup(lx, best.y - 26, "-4.0s COAL!", CONFIG.COLORS.crimson, 1.08);
        UI.syncHUD();
        if (STATE.timeLeft <= 0) endRun();
        return;
      }

      STATE.breaks += 1;
      const isGold = best.type === "gold";
      const isPerfect = bestDist <= STATE.zoneH * CONFIG.PERFECT_RATIO;
      const skyMult = STATE.sceneIndex === 2 ? CONFIG.AURORA_SCORE_MULT : 1;

      // Every valid wafer snap increments consecutive streak and updates peak maxCombo accurately
      STATE.currentCombo += 1;
      STATE.maxCombo = Math.max(STATE.maxCombo, STATE.currentCombo);

      const mult = Math.min(STATE.currentCombo, CONFIG.MAX_MULT);
      const feverBonus = STATE.currentCombo >= CONFIG.FEVER_COMBO ? CONFIG.FEVER_BONUS : 0;
      const rawPts = (CONFIG.BASE_SNAP_POINTS * mult + feverBonus) *
        (isGold ? CONFIG.GOLD_SCORE_MULT : 1) * skyMult;
      const pts = Math.round(rawPts);
      STATE.score += pts;

      let addedSec = 0;
      if (isGold && STATE.bonusSecondsEarned < CONFIG.MAX_BONUS_SECONDS_PER_RUN) {
        const roomInCap = CONFIG.MAX_BONUS_SECONDS_PER_RUN - STATE.bonusSecondsEarned;
        const roomOnClock = CONFIG.MAX_TIME_LEFT - STATE.timeLeft;
        addedSec = Math.max(0, Math.min(CONFIG.GOLD_TIME_BONUS, roomInCap, roomOnClock));
        if (addedSec > 0) {
          STATE.timeLeft = Math.min(CONFIG.MAX_TIME_LEFT, STATE.timeLeft + addedSec);
          STATE.bonusSecondsEarned += addedSec;
        }
      }

      STATE.mascotMood = "happy";
      STATE.mascotTimer = 0.85;
      RENDER.triggerShake(0.09, isGold ? 4 : (isPerfect ? 3 : 2));
      triggerHaptic(isGold ? 20 : 12);
      AUDIO.playBreak(STATE.currentCombo, isGold);
      SPAWNER.spawnSplitHalves(best);
      SPAWNER.emitCrumbs(lx, best.y, isGold ? "gold" : "wafer");

      const label = isGold
        ? (addedSec >= 0.4 ? "+" + pts + " & +1s!" : "+" + pts + " GOLD!")
        : (isPerfect ? "PERFECT! +" + pts : "+" + pts + " SNAP!");
      SPAWNER.spawnPopup(
        lx,
        best.y - 28,
        label,
        isGold ? CONFIG.COLORS.gold : CONFIG.COLORS.frostLight,
        isGold ? 1.14 : 1.02
      );

      const topScore = STATE.leaderboard.length ? STATE.leaderboard[0].score : 0;
      if (!STATE.passedTopThisRun && STATE.score > topScore && topScore > 0) {
        STATE.passedTopThisRun = true;
        AUDIO.playRecordFanfare();
        RENDER.triggerRecordConfetti();
        SPAWNER.spawnPopup(
          STATE.width * 0.5,
          STATE.zoneY - STATE.zoneH - 22,
          "★ NEW #1 RECORD! ★",
          CONFIG.COLORS.gold,
          1.24
        );
      }

      UI.syncHUD();
    },

    handleMissedWafer(pack) {
      if (pack.type !== "coal" && CONFIG.MISS_RESET_COMBO && STATE.currentCombo > 0) {
        STATE.currentCombo = 0;
        STATE.laneMissFlash[pack.lane] = 0.8;
        STATE.mascotMood = "oops";
        STATE.mascotTimer = 0.45;
        UI.syncHUD();
      }
    }
  };

  /* ======================== 7. RENDER ======================== */
  function rrect(tctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    tctx.beginPath();
    tctx.moveTo(x + rad, y);
    tctx.lineTo(x + w - rad, y);
    tctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    tctx.lineTo(x + w, y + h - rad);
    tctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    tctx.lineTo(x + rad, y + h);
    tctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    tctx.lineTo(x, y + rad);
    tctx.quadraticCurveTo(x, y, x + rad, y);
    tctx.closePath();
  }

  function drawTreeDecor(tctx, cx, baseY, sc) {
    tctx.fillStyle = "#5b321d";
    tctx.fillRect(cx - 7 * sc, baseY - 16 * sc, 14 * sc, 16 * sc);
    const tiers = [
      { top: -58, bot: -14, hw: 44, col: "#145940" },
      { top: -92, bot: -46, hw: 34, col: "#196e4f" },
      { top: -122, bot: -78, hw: 23, col: "#1f845e" }
    ];
    for (let i = 0; i < tiers.length; i += 1) {
      const t = tiers[i];
      tctx.fillStyle = t.col;
      tctx.beginPath();
      tctx.moveTo(cx, baseY + t.top * sc);
      tctx.lineTo(cx + t.hw * sc, baseY + t.bot * sc);
      tctx.lineTo(cx - t.hw * sc, baseY + t.bot * sc);
      tctx.closePath();
      tctx.fill();
    }
    const orbs = [
      [-14, -30, "#ff4f64"],
      [14, -36, "#6eeeff"],
      [0, -56, "#ffd166"],
      [-10, -72, "#ffd166"],
      [10, -82, "#ff4f64"]
    ];
    for (let i = 0; i < orbs.length; i += 1) {
      tctx.fillStyle = orbs[i][2];
      tctx.beginPath();
      tctx.arc(cx + orbs[i][0] * sc, baseY + orbs[i][1] * sc, 3.6 * sc, 0, Math.PI * 2);
      tctx.fill();
    }
    tctx.fillStyle = CONFIG.COLORS.gold;
    tctx.beginPath();
    tctx.arc(cx, baseY - 126 * sc, 6 * sc, 0, Math.PI * 2);
    tctx.fill();
  }

  function buildBakeryBuffer(bctx, W, H) {
    const grad = bctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#1c0b0c");
    grad.addColorStop(0.45, "#2b1312");
    grad.addColorStop(1, "#160908");
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, W, H);

    // Warm confectionery oven/hearth radial glow behind the line
    const glow = bctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, Math.max(W, H) * 0.58);
    glow.addColorStop(0, "rgba(245, 170, 82, 0.14)");
    glow.addColorStop(1, "rgba(245, 170, 82, 0)");
    bctx.fillStyle = glow;
    bctx.fillRect(0, 0, W, H);

    // Subtle warm brick masonry + mahogany wainscot trim
    bctx.fillStyle = "rgba(255, 205, 155, 0.032)";
    for (let by = 24; by < H - 96; by += 26) {
      const off = (by / 26) % 2 === 0 ? 0 : 28;
      for (let bx = -off; bx < W; bx += 56) bctx.fillRect(bx + 2, by, 50, 18);
    }
    bctx.fillStyle = "rgba(24, 10, 8, 0.65)";
    bctx.fillRect(0, H - 72, W, 72);
    bctx.fillStyle = "rgba(245, 198, 93, 0.24)";
    bctx.fillRect(0, H - 74, W, 3);

    // Side-margin decorations (frosted window, candy-cane pillars, pine tree, wrapped gifts) on desktop (> 640px)
    if (W > 640) {
      const pipeY = Math.max(88, H * 0.13);
      bctx.fillStyle = "#5c331c";
      bctx.fillRect(0, pipeY, W, 8);
      bctx.fillStyle = "rgba(245, 198, 93, 0.35)";
      bctx.fillRect(0, pipeY + 1, W, 2);

      // Peppermint candy-cane pillars flanking the conveyor chute
      const railOffset = 22;
      const pillars = [STATE.boardLeft - railOffset - 10, STATE.boardRight + railOffset];
      for (let p = 0; p < pillars.length; p += 1) {
        const px = pillars[p];
        if (px > 12 && px + 10 < W - 12) {
          bctx.fillStyle = "#fff4e2";
          bctx.fillRect(px, pipeY + 8, 10, H - pipeY - 80);
          bctx.fillStyle = "#b71d33";
          for (let sy = pipeY + 16; sy < H - 84; sy += 24) {
            bctx.fillRect(px, sy, 10, 11);
          }
          bctx.fillStyle = "#d99d30";
          bctx.fillRect(px - 2, pipeY + 6, 14, 6);
          bctx.fillRect(px - 2, H - 78, 14, 6);
        }
      }

      const wx = Math.max(24, (STATE.boardLeft - 36) * 0.5 - 70);
      const wy = Math.max(115, H * 0.21);
      const ww = Math.min(144, STATE.boardLeft - 62);
      const wh = 164;
      if (ww > 68) {
        bctx.fillStyle = "#0b1e36";
        rrect(bctx, wx, wy, ww, wh, 16);
        bctx.fill();
        bctx.fillStyle = "#fff1c7";
        bctx.beginPath();
        bctx.arc(wx + ww * 0.72, wy + 34, 11, 0, Math.PI * 2);
        bctx.fill();
        bctx.fillStyle = "#173c36";
        bctx.beginPath();
        bctx.moveTo(wx + ww * 0.34, wy + wh - 24);
        bctx.lineTo(wx + ww * 0.2, wy + wh - 66);
        bctx.lineTo(wx + ww * 0.48, wy + wh - 24);
        bctx.fill();
        bctx.fillStyle = "#dff6ff";
        bctx.fillRect(wx + 6, wy + wh - 24, ww - 12, 18);
        bctx.strokeStyle = "#8a5337";
        bctx.lineWidth = 5;
        rrect(bctx, wx, wy, ww, wh, 16);
        bctx.stroke();
        bctx.lineWidth = 3;
        bctx.beginPath();
        bctx.moveTo(wx + ww * 0.5, wy + 4);
        bctx.lineTo(wx + ww * 0.5, wy + wh - 4);
        bctx.moveTo(wx + 4, wy + wh * 0.52);
        bctx.lineTo(wx + ww - 4, wy + wh * 0.52);
        bctx.stroke();
      }
      const tx = STATE.boardRight + (W - STATE.boardRight) * 0.56;
      if (W - STATE.boardRight > 106) {
        drawTreeDecor(bctx, tx, H - 36, Math.min(1.22, (W - STATE.boardRight) / 155));
      }

      bctx.fillStyle = "#b71d33";
      rrect(bctx, 20, H - 52, 36, 32, 4);
      bctx.fill();
      bctx.fillStyle = CONFIG.COLORS.gold;
      bctx.fillRect(35, H - 52, 6, 32);

      bctx.fillStyle = "#1b7895";
      rrect(bctx, 50, H - 42, 26, 22, 4);
      bctx.fill();
      bctx.fillStyle = "#fff6e5";
      bctx.fillRect(61, H - 42, 4, 22);
    }
  }

  function buildVillageBuffer(vctx, W, H) {
    const grad = vctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#091429");
    grad.addColorStop(0.55, "#162d4e");
    grad.addColorStop(1, "#22466e");
    vctx.fillStyle = grad;
    vctx.fillRect(0, 0, W, H);

    // Distant twilight mountain silhouette
    vctx.fillStyle = "rgba(18, 42, 74, 0.9)";
    vctx.beginPath();
    vctx.moveTo(0, H);
    vctx.lineTo(0, H - 150);
    for (let mx = 0; mx <= W + 120; mx += 110) {
      const peakH = 148 + ((mx * 37) % 64);
      vctx.lineTo(mx + 55, H - peakH);
      vctx.lineTo(mx + 110, H - 122);
    }
    vctx.lineTo(W, H);
    vctx.closePath();
    vctx.fill();

    // Cottages & evergreen trees along horizon
    const count = Math.max(4, Math.floor(W / 138));
    const slot = W / count;
    for (let i = 0; i < count; i += 1) {
      const cw = slot * 0.68;
      const ch = 84 + (i % 2) * 28;
      const cx = i * slot + slot * 0.14;
      const cy = H - ch - 30;
      vctx.fillStyle = i % 2 === 0 ? "#4d2320" : "#293b56";
      vctx.fillRect(cx, cy, cw, ch);
      vctx.fillStyle = "#e6f8ff";
      vctx.beginPath();
      vctx.moveTo(cx - 7, cy + 3);
      vctx.lineTo(cx + cw * 0.5, cy - 28);
      vctx.lineTo(cx + cw + 7, cy + 3);
      vctx.closePath();
      vctx.fill();
      vctx.fillStyle = "#ffd975";
      vctx.fillRect(cx + cw * 0.2, cy + 20, cw * 0.22, 20);
      vctx.fillRect(cx + cw * 0.58, cy + 20, cw * 0.22, 20);

      // Warm streetlamp beside cottage
      const lx = cx - 8;
      if (lx > 10) {
        vctx.fillStyle = "#182433";
        vctx.fillRect(lx, H - 68, 3, 38);
        vctx.fillStyle = "rgba(255, 224, 130, 0.3)";
        vctx.beginPath();
        vctx.arc(lx + 1.5, H - 71, 11, 0, Math.PI * 2);
        vctx.fill();
        vctx.fillStyle = "#ffe388";
        vctx.beginPath();
        vctx.arc(lx + 1.5, H - 71, 3.5, 0, Math.PI * 2);
        vctx.fill();
      }
    }

    // Gently drifted snow bank
    vctx.fillStyle = "#d9f3ff";
    vctx.beginPath();
    vctx.moveTo(0, H);
    vctx.lineTo(0, H - 32);
    for (let sx = 0; sx <= W + 80; sx += 80) {
      vctx.quadraticCurveTo(sx + 40, H - 42, sx + 80, H - 30);
    }
    vctx.lineTo(W, H);
    vctx.closePath();
    vctx.fill();
  }

  function buildSkyBuffer(sctx, W, H) {
    const grad = sctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#040814");
    grad.addColorStop(0.55, "#0d1a38");
    grad.addColorStop(1, "#162d54");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 72; i += 1) {
      sctx.fillStyle = i % 4 === 0 ? "#ffe38f" : (i % 3 === 0 ? "#9ff4ff" : "#ffffff");
      const sx = ((i * 139 + 17) % 1000) * (W / 1000);
      const sy = ((i * 83 + 29) % 820) * (H / 1000);
      sctx.fillRect(sx, sy, (i % 2) + 1, (i % 2) + 1);
    }

    const mx = W * 0.14;
    const my = Math.max(85, H * 0.16);
    sctx.fillStyle = "rgba(255, 244, 194, 0.12)";
    sctx.beginPath();
    sctx.arc(mx, my, 38, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = "#fff4c2";
    sctx.beginPath();
    sctx.arc(mx, my, 22, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = "#081228";
    sctx.beginPath();
    sctx.arc(mx + 8, my - 4, 19, 0, Math.PI * 2);
    sctx.fill();

    // Distant pine ridge along bottom horizon
    sctx.fillStyle = "#0a1c2e";
    sctx.fillRect(0, H - 24, W, 24);
    for (let px = 8; px < W; px += 28) {
      const ph = 18 + ((px * 13) % 18);
      sctx.beginPath();
      sctx.moveTo(px, H - 22 - ph);
      sctx.lineTo(px + 14, H - 22);
      sctx.lineTo(px - 14, H - 22);
      sctx.closePath();
      sctx.fill();
    }
  }

  const RENDER = {
    rebuildSceneBuffers() {
      const W = STATE.width;
      const H = STATE.height;
      const dpr = STATE.dpr;
      const entries = [
        { buf: STATE.offscreen.bakery, fn: buildBakeryBuffer },
        { buf: STATE.offscreen.village, fn: buildVillageBuffer },
        { buf: STATE.offscreen.sky, fn: buildSkyBuffer }
      ];
      for (let i = 0; i < entries.length; i += 1) {
        const { canvas: oc, ctx: octx } = entries[i].buf;
        oc.width = Math.round(W * dpr);
        oc.height = Math.round(H * dpr);
        octx.save();
        octx.setTransform(dpr, 0, 0, dpr, 0, 0);
        entries[i].fn(octx, W, H);
        octx.restore();
      }
    },

    drawSleigh(x, y, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.strokeStyle = CONFIG.COLORS.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, 8);
      ctx.lineTo(10, 8);
      ctx.quadraticCurveTo(16, 8, 17, 2);
      ctx.stroke();
      ctx.fillStyle = "#c92e44";
      ctx.fillRect(-18, -3, 28, 9);
      ctx.fillStyle = "#8a5636";
      ctx.fillRect(22, -2, 12, 6);
      ctx.fillRect(38, -2, 12, 6);
      ctx.fillStyle = "#ff3b54";
      ctx.beginPath();
      ctx.arc(52, -1, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawWaferHalf(w, h, side, type) {
      const isGold = type === "gold";
      const xStart = side < 0 ? -w : 0;

      // Subtle foil crimp tab on the outer wrapper edge
      const crimpX = side < 0 ? xStart - 3 : w;
      ctx.fillStyle = isGold ? "#ffe48c" : "#d9a43c";
      ctx.fillRect(crimpX, -h * 0.34, 3, h * 0.68);

      ctx.fillStyle = isGold ? "#dda12a" : "#b81d34";
      rrect(ctx, xStart, -h * 0.5, w, h, 7);
      ctx.fill();
      ctx.strokeStyle = isGold ? "#fff2b0" : CONFIG.COLORS.gold;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const innerPad = 5;
      const fingerW = Math.max(8, (w - innerPad * 3) * 0.5);
      ctx.fillStyle = isGold ? "#ffe08c" : CONFIG.COLORS.chocoMid;
      for (let f = 0; f < 2; f += 1) {
        const fx = xStart + innerPad + f * (fingerW + innerPad);
        rrect(ctx, fx, -h * 0.5 + 5, fingerW, h - 10, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 244, 224, 0.28)";
        ctx.fillRect(fx + 2, -h * 0.5 + 7, 3, h - 16);
        ctx.fillStyle = isGold ? "#ffe08c" : CONFIG.COLORS.chocoMid;
      }
    },

    drawMascot(mx, my, ms) {
      const hop = STATE.mascotMood === "happy" ? -Math.abs(Math.sin(STATE.ambientTime * 16)) * 10 : 0;
      const wob = STATE.mascotMood === "oops" ? Math.sin(STATE.ambientTime * 34) * 5 : 0;
      ctx.save();
      ctx.translate(mx + wob, my + hop);
      ctx.scale(ms, ms);
      ctx.fillStyle = "#fff8ec";
      ctx.strokeStyle = STATE.mascotMood === "oops" ? CONFIG.COLORS.crimson : "#e0c49a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 8, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b71d33";
      rrect(ctx, -14, -5, 28, 6, 3);
      ctx.fill();
      ctx.fillStyle = "#d92b43";
      ctx.beginPath();
      ctx.moveTo(-12, -23);
      ctx.lineTo(12, -23);
      ctx.lineTo(4, -38);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ff8f36";
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(10, -11);
      ctx.lineTo(0, -9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0b1c30";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 10px ui-sans-serif, system-ui, sans-serif";
      if (STATE.mascotMood === "happy") {
        ctx.fillText("^ ^", 0, -16);
      } else if (STATE.mascotMood === "oops") {
        ctx.fillText("X X", 0, -16);
      } else {
        ctx.beginPath();
        ctx.arc(-4.5, -16, 2, 0, Math.PI * 2);
        ctx.arc(4.5, -16, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    drawPlayfield() {
      const W = STATE.width;
      const H = STATE.height;
      const isMobile = STATE.isMobileLayout;

      // 1. Pre-rendered static offscreen background blit
      const activeBuf = STATE.sceneIndex === 0
        ? STATE.offscreen.bakery.canvas
        : (STATE.sceneIndex === 1 ? STATE.offscreen.village.canvas : STATE.offscreen.sky.canvas);
      ctx.drawImage(activeBuf, 0, 0, W, H);

      // 2. Aurora ribbon in Scene 2 + Santa sleigh flyby
      if (STATE.sceneIndex === 2) {
        ctx.save();
        ctx.strokeStyle = "rgba(78, 244, 200, 0.22)";
        ctx.lineWidth = 22;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let x = 0; x <= W; x += 36) {
          const y = Math.max(85, H * 0.2) + Math.sin(x * 0.012 + STATE.ambientTime * 1.6) * 16;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }
      if (STATE.sceneIndex >= 1 && (!isMobile || STATE.mode !== "PLAYING")) {
        const sx = -60 + (STATE.sleighProgress / 1.25) * (W + 120);
        this.drawSleigh(sx, Math.max(76, H * 0.11), W < 500 ? 0.6 : 0.9);
      }

      // 3. Snowflakes
      const snow = STATE.pools.snow;
      ctx.save();
      ctx.fillStyle = "#e8fcff";
      for (let i = 0; i < snow.length; i += 1) {
        const f = snow[i];
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x * W, f.y * H, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. 3 Confectionery Conveyor Lanes & Brass-Trimmed Snap Gauge
      const laneTop = STATE.laneTop;
      const laneBot = STATE.zoneY + STATE.zoneH * 0.5 + 14;
      const boardW = STATE.boardRight - STATE.boardLeft;
      const isFever = STATE.currentCombo >= CONFIG.FEVER_COMBO;
      ctx.save();
      ctx.fillStyle = "rgba(22, 10, 8, 0.88)";
      ctx.strokeStyle = isFever ? "#ffd972" : "rgba(245, 198, 93, 0.62)";
      ctx.lineWidth = isFever ? 2.8 : 2.2;
      rrect(ctx, STATE.boardLeft - 6, laneTop, boardW + 12, laneBot - laneTop, 16);
      ctx.fill();
      ctx.stroke();

      // Subtle festive fairy lights along the conveyor top lintel
      const bulbColors = ["#e0344b", "#ffd166", "#67e6f7", "#6ce89d"];
      for (let b = 0; b < 9; b += 1) {
        const bx = STATE.boardLeft + 14 + (b / 8) * Math.max(40, boardW - 28);
        const pulse = 0.5 + 0.5 * Math.sin(STATE.ambientTime * 4.5 + b * 0.9);
        ctx.fillStyle = bulbColors[b % bulbColors.length];
        ctx.globalAlpha = 0.45 + pulse * 0.45;
        ctx.beginPath();
        ctx.arc(bx, laneTop + 5, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (let l = 0; l < 3; l += 1) {
        const lx = STATE.laneX[l];
        const lw = STATE.laneW - (isMobile ? 8 : 10);
        const isHovered = !isMobile && STATE.mode === "PLAYING" && STATE.hoverLane === l;
        const flash = STATE.laneFlash[l];
        const missFlash = STATE.laneMissFlash[l];

        if (missFlash > 0) {
          ctx.fillStyle = "rgba(224, 52, 75, " + (0.1 + missFlash * 0.18).toFixed(2) + ")";
        } else if (flash > 0) {
          ctx.fillStyle = "rgba(103, 230, 247, " + (0.12 + flash * 0.24).toFixed(2) + ")";
        } else if (isHovered) {
          ctx.fillStyle = "rgba(74, 34, 22, 0.72)";
        } else {
          ctx.fillStyle = "rgba(38, 17, 11, 0.76)";
        }
        rrect(ctx, lx - lw * 0.5, laneTop + 10, lw, laneBot - laneTop - 18, 11);
        ctx.fill();

        // Moving conveyor belt chevron ticks inside each lane
        ctx.save();
        ctx.strokeStyle = "rgba(255, 226, 176, 0.065)";
        ctx.lineWidth = 1.6;
        const cwHalf = lw * 0.26;
        for (let cy = laneTop + 18 + (STATE.beltScroll % 36); cy < STATE.zoneY - STATE.zoneH * 0.5; cy += 36) {
          ctx.beginPath();
          ctx.moveTo(lx - cwHalf, cy);
          ctx.lineTo(lx, cy + 7);
          ctx.lineTo(lx + cwHalf, cy);
          ctx.stroke();
        }
        ctx.restore();

        if (missFlash > 0) {
          ctx.strokeStyle = "rgba(255, 102, 86, " + (0.45 + missFlash * 0.5).toFixed(2) + ")";
          ctx.lineWidth = 2;
          rrect(ctx, lx - lw * 0.5, laneTop + 10, lw, laneBot - laneTop - 18, 11);
          ctx.stroke();
        } else if (isHovered) {
          ctx.strokeStyle = "rgba(245, 198, 93, 0.45)";
          ctx.lineWidth = 1.4;
          rrect(ctx, lx - lw * 0.5, laneTop + 10, lw, laneBot - laneTop - 18, 11);
          ctx.stroke();
        }
      }

      // Glowing Target Hit-Zone Band & Center Snap Sightline
      const zTop = STATE.zoneY - STATE.zoneH * 0.5;
      const bandGlow = 0.14 + Math.sin(STATE.ambientTime * 4) * 0.03;
      ctx.fillStyle = isFever
        ? "rgba(245, 198, 93, " + bandGlow.toFixed(2) + ")"
        : "rgba(103, 230, 247, " + bandGlow.toFixed(2) + ")";
      ctx.strokeStyle = isFever ? "#ffd972" : "#f5c65d";
      ctx.lineWidth = 2.4;
      rrect(ctx, STATE.boardLeft - 2, zTop, boardW + 4, STATE.zoneH, 12);
      ctx.fill();
      ctx.stroke();

      // Bright horizontal center snap wire across all 3 lanes for instant 3-second clarity
      ctx.save();
      ctx.strokeStyle = isFever ? "rgba(255, 224, 130, 0.62)" : "rgba(196, 251, 255, 0.46)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(STATE.boardLeft + 6, STATE.zoneY);
      ctx.lineTo(STATE.boardRight - 6, STATE.zoneY);
      ctx.stroke();
      ctx.restore();

      // Small embossed brass plaque marking "SNAP ZONE"
      ctx.fillStyle = isFever ? "#f5c65d" : "#c21d36";
      ctx.strokeStyle = "#fff1c7";
      ctx.lineWidth = 1.3;
      rrect(ctx, STATE.width * 0.5 - 42, zTop - 8, 84, 16, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isFever ? "#240e04" : "#fff8ec";
      ctx.font = "900 8.5px ui-sans-serif, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(isFever ? "FEVER x1.5" : "SNAP ZONE", STATE.width * 0.5, zTop);

      // 3 Tactile Confectionery Touch/Arcade Bumpers (hide keyboard hints on mobile <= 640px)
      const desktopLabels = ["A / ←", "S / SPACE", "D / →"];
      const btnW = STATE.laneW - (isMobile ? 10 : 14);
      const btnH = Math.max(52, STATE.zoneH - 14);
      for (let l = 0; l < 3; l += 1) {
        const lx = STATE.laneX[l];
        const press = Math.max(STATE.lanePress[l], STATE.heldLanes[l] ? 0.75 : 0);
        const missFlash = STATE.laneMissFlash[l];
        const isHovered = !isMobile && STATE.mode === "PLAYING" && STATE.hoverLane === l;
        const depY = press * 5;
        const bx = lx - btnW * 0.5;
        const by = STATE.zoneY - btnH * 0.5 + depY * 0.6;

        ctx.fillStyle = missFlash > 0.25 ? "#691220" : (isFever ? "#8f5f0b" : "#120705");
        rrect(ctx, bx, by + 5 - depY * 0.5, btnW, btnH, 11);
        ctx.fill();

        if (missFlash > 0.25) {
          ctx.fillStyle = "rgba(194, 29, 54, 0.52)";
        } else if (press > 0.25) {
          ctx.fillStyle = isFever ? "rgba(245, 198, 93, 0.44)" : "rgba(103, 230, 247, 0.34)";
        } else if (isHovered) {
          ctx.fillStyle = "rgba(88, 41, 26, 0.85)";
        } else {
          ctx.fillStyle = "rgba(48, 22, 14, 0.86)";
        }
        rrect(ctx, bx, by, btnW, btnH, 11);
        ctx.fill();
        ctx.strokeStyle = missFlash > 0.25
          ? "#ff7a89"
          : (press > 0.25 || isHovered ? "#fff4dc" : (isFever ? "#ffd972" : "rgba(245, 198, 93, 0.62)"));
        ctx.lineWidth = press > 0.25 || isHovered || missFlash > 0.25 ? 2.2 : 1.5;
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 244, 222, 0.2)";
        ctx.fillRect(bx + 10, by + 6, btnW - 20, 2);

        if (isMobile) {
          ctx.fillStyle = press > 0.25 ? "#ffffff" : "#f5c65d";
          ctx.beginPath();
          ctx.arc(lx, by + btnH * 0.42, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = press > 0.25 ? "#ffffff" : "#fff6e5";
          ctx.font = "900 11px ui-sans-serif, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("TAP", lx, by + btnH * 0.72);
        } else {
          ctx.fillStyle = press > 0.25 ? "#ffffff" : "rgba(255, 246, 229, 0.88)";
          ctx.font = "800 10.5px ui-sans-serif, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(desktopLabels[l], lx, by + btnH * 0.65);
        }
      }
      ctx.restore();

      // 5 & 6. Falling Wafer Packs, Coal Bricks & Split Halves clipped inside chute board
      ctx.save();
      rrect(ctx, STATE.boardLeft - 4, laneTop + 4, (STATE.boardRight - STATE.boardLeft) + 8, laneBot - laneTop - 8, 14);
      ctx.clip();

      const hitLimit = SCORING.getHitLimit();
      const packs = STATE.pools.packs;
      for (let i = 0; i < packs.length; i += 1) {
        const p = packs[i];
        if (!p.active) continue;
        const px = STATE.laneX[p.lane];
        const inSnapWindow = STATE.mode === "PLAYING" && !p.judged && p.type !== "coal" && Math.abs(p.y - STATE.zoneY) <= hitLimit;
        const pulseScale = inSnapWindow ? 1.06 + Math.sin(STATE.ambientTime * 22) * 0.025 : 1;

        ctx.save();
        ctx.translate(px, p.y);
        if (pulseScale !== 1) ctx.scale(pulseScale, pulseScale);

        if (p.type === "coal") {
          const rw = p.w * 0.42;
          const rh = p.h * 0.45;
          ctx.fillStyle = "rgba(255, 79, 100, " + (0.14 + Math.sin(STATE.ambientTime * 10) * 0.08).toFixed(2) + ")";
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.52, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = CONFIG.COLORS.coalDark;
          ctx.strokeStyle = CONFIG.COLORS.ember;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-rw * 0.9, -rh * 0.3);
          ctx.lineTo(-rw * 0.4, -rh);
          ctx.lineTo(rw * 0.4, -rh * 0.85);
          ctx.lineTo(rw, -rh * 0.15);
          ctx.lineTo(rw * 0.75, rh * 0.85);
          ctx.lineTo(-rw * 0.55, rh * 0.9);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ff4f64";
          rrect(ctx, -22, -rh - 14, 44, 15, 5);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "900 9.5px ui-sans-serif, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("COAL!", 0, -rh - 6.5);
        } else {
          if (inSnapWindow) {
            ctx.fillStyle = p.type === "gold" ? "rgba(255, 209, 102, 0.34)" : "rgba(110, 238, 255, 0.32)";
            rrect(ctx, -p.w * 0.56, -p.h * 0.62, p.w * 1.12, p.h * 1.24, 12);
            ctx.fill();
          }

          this.drawWaferHalf(p.w * 0.49, p.h, -1, p.type);
          this.drawWaferHalf(p.w * 0.49, p.h, 1, p.type);

          ctx.fillStyle = CONFIG.COLORS.frost;
          ctx.fillRect(-4, -p.h * 0.5 + 1, 8, p.h - 2);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(-1.2, -p.h * 0.45, 2.4, p.h * 0.9);

          if (p.type === "gold") {
            const sparkAngle = STATE.ambientTime * 4;
            ctx.fillStyle = "#fff5b8";
            for (let sp = 0; sp < 2; sp += 1) {
              const sx2 = Math.cos(sparkAngle + sp * Math.PI) * (p.w * 0.54);
              const sy2 = Math.sin(sparkAngle + sp * Math.PI) * (p.h * 0.44);
              ctx.beginPath();
              ctx.arc(sx2, sy2, 2.6, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = CONFIG.COLORS.gold;
            rrect(ctx, -24, -p.h * 0.5 - 15, 48, 14, 5);
            ctx.fill();
            ctx.fillStyle = "#2b1605";
            ctx.font = "900 9px ui-sans-serif, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("+1s • 2x", 0, -p.h * 0.5 - 8);
          }
        }
        ctx.restore();
      }

      // Split Halves
      const halves = STATE.pools.halves;
      for (let i = 0; i < halves.length; i += 1) {
        const h = halves[i];
        if (!h.active) continue;
        ctx.save();
        ctx.globalAlpha = Math.min(1, (h.life / h.maxLife) * 1.4);
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        this.drawWaferHalf(h.w, h.h, h.side, h.type);
        ctx.restore();
      }
      ctx.restore();

      // 7. Particles & Popups
      const parts = STATE.pools.particles;
      ctx.save();
      for (let i = 0; i < parts.length; i += 1) {
        const p = parts[i];
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
        ctx.restore();
      }
      ctx.restore();

      const pops = STATE.pools.popups;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < pops.length; i += 1) {
        const pop = pops[i];
        if (!pop.active) continue;
        ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        ctx.font = "900 " + Math.round(16 * pop.scale) + "px ui-sans-serif, system-ui, sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(5, 14, 26, 0.88)";
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.restore();

      // 8. Live Crumb Mascot (side margin on desktop; hidden on ultra-tight mobile to keep 95% lanes clean)
      if (STATE.mode === "PLAYING" && !isMobile) {
        const mx = Math.min(W - 56, STATE.boardRight + 54);
        const my = H - 56;
        this.drawMascot(mx, my, 0.98);
      }

      // 8b. Resume Grace Countdown Banner
      if (STATE.mode === "PLAYING" && STATE.resumeGraceTimer > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(30, 13, 9, 0.94)";
        ctx.strokeStyle = CONFIG.COLORS.gold;
        ctx.lineWidth = 2;
        rrect(ctx, W * 0.5 - 92, H * 0.45 - 24, 184, 48, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = CONFIG.COLORS.gold;
        ctx.font = "900 18px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("READY " + STATE.resumeGraceTimer.toFixed(1) + "s", W * 0.5, H * 0.45);
        ctx.restore();
      }

      // 9. Scene Twist Banner & Hurt Flash
      if (STATE.mode === "PLAYING" && STATE.sceneBannerTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, STATE.sceneBannerTimer * 1.4);
        const bw = Math.min(W - 24, 320);
        const by = Math.max(78, laneTop + 34);
        ctx.fillStyle = "rgba(30, 13, 9, 0.94)";
        ctx.strokeStyle = CONFIG.COLORS.gold;
        ctx.lineWidth = 2;
        rrect(ctx, W * 0.5 - bw * 0.5, by - 18, bw, 36, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = CONFIG.COLORS.gold;
        ctx.font = "900 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(STATE.sceneBannerText, W * 0.5, by);
        ctx.restore();
      }

      if (STATE.hurtFlash > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(224, 52, 75, " + (STATE.hurtFlash * 0.25).toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },

    triggerShake(durationSec, magPx) {
      STATE.shakeTime = Math.max(STATE.shakeTime, durationSec);
      STATE.shakeMag = Math.max(STATE.shakeMag, magPx);
    },

    triggerRecordConfetti() {
      const colors = [CONFIG.COLORS.gold, CONFIG.COLORS.frost, CONFIG.COLORS.crimson, CONFIG.COLORS.frostLight, "#7ef7b4"];
      const cx = STATE.width * 0.5;
      const cy = Math.max(120, STATE.zoneY - STATE.zoneH * 0.85);
      const count = CONFIG.JUICE.RECORD_CONFETTI_COUNT;
      for (let i = 0; i < count; i += 1) {
        const ang = -Math.PI * 0.92 + (i / Math.max(1, count - 1)) * (Math.PI * 0.84) + (Math.random() - 0.5) * 0.2;
        const spd = 160 + Math.random() * 240;
        SPAWNER.spawnParticle(
          cx + (Math.random() - 0.5) * 90,
          cy + (Math.random() - 0.5) * 18,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 90,
          5 + Math.random() * 4.5,
          0.75 + Math.random() * 0.35,
          colors[i % colors.length],
          "shard"
        );
      }
    },

    drawFrame() {
      ctx.save();
      ctx.setTransform(STATE.dpr, 0, 0, STATE.dpr, 0, 0);
      if (STATE.shakeTime > 0 && STATE.shakeMag > 0) {
        ctx.translate(
          (Math.random() - 0.5) * 2 * STATE.shakeMag,
          (Math.random() - 0.5) * 2 * STATE.shakeMag
        );
      }
      this.drawPlayfield();
      ctx.restore();
    }
  };

  /* ======================== 8. LEADERBOARD ======================== */
  const LEADERBOARD = {
    load() {
      const raw = safeGet(CONFIG.STORAGE_BOARD_KEY, "");
      if (!raw) {
        const seeded = CONFIG.SEED_BOARD.map((r) => ({ ...r }));
        this.save(seeded);
        return seeded;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return CONFIG.SEED_BOARD.map((r) => ({ ...r }));
        const valid = [];
        for (let i = 0; i < parsed.length; i += 1) {
          const row = parsed[i];
          if (!row || typeof row !== "object") continue;
          const sc = Number(row.score);
          const cb = Number(row.maxCombo);
          if (!Number.isFinite(sc) || sc < 0 || sc > 9999999) continue;
          valid.push({
            name: sanitizeTag(row.name, "PLAYER"),
            score: Math.floor(sc),
            maxCombo: Number.isFinite(cb) ? Math.max(0, Math.min(999, Math.floor(cb))) : 0,
            seed: Boolean(row.seed)
          });
        }
        if (valid.length === 0) return CONFIG.SEED_BOARD.map((r) => ({ ...r }));
        valid.sort((a, b) => b.score - a.score);
        return valid.slice(0, 5);
      } catch (_) {
        return CONFIG.SEED_BOARD.map((r) => ({ ...r }));
      }
    },

    save(board) {
      safeSet(CONFIG.STORAGE_BOARD_KEY, JSON.stringify(board.slice(0, 5)));
    },

    getChaseTarget() {
      const rows = STATE.leaderboard;
      if (!rows.length) return { name: "BEST", score: 1000 };
      for (let i = rows.length - 1; i >= 0; i -= 1) {
        if (STATE.score < rows[i].score) return rows[i];
      }
      return rows[0];
    },

    recordRun(score, maxCombo) {
      const entry = {
        name: STATE.playerName,
        score,
        maxCombo,
        seed: false
      };
      const next = STATE.leaderboard.slice();
      next.push(entry);
      next.sort((a, b) => b.score - a.score);
      const trimmed = next.slice(0, 5);
      STATE.leaderboard = trimmed;
      this.save(trimmed);
      return trimmed.indexOf(entry);
    },

    renderList(listEl, highlightIdx) {
      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      const rows = STATE.leaderboard;
      for (let i = 0; i < rows.length; i += 1) {
        const r = rows[i];
        const li = document.createElement("li");
        li.className = "board-item" + (i === highlightIdx ? " is-me" : "");

        const left = document.createElement("span");
        const rankSpan = document.createElement("span");
        rankSpan.className = "board-rank";
        rankSpan.textContent = "#" + (i + 1);
        left.appendChild(rankSpan);
        left.appendChild(document.createTextNode(r.name));

        const right = document.createElement("strong");
        right.textContent = r.score.toLocaleString();

        li.appendChild(left);
        li.appendChild(right);
        listEl.appendChild(li);
      }
    }
  };

  /* ======================== 9. UI & GAME LOOP ======================== */
  function drawBarcode(code) {
    const bctx = DOM.barcodeCanvas.getContext("2d");
    const w = DOM.barcodeCanvas.width;
    const h = DOM.barcodeCanvas.height;
    bctx.fillStyle = "#ffffff";
    bctx.fillRect(0, 0, w, h);
    bctx.fillStyle = "#0a1628";
    let x = 10;
    for (let i = 0; i < code.length; i += 1) {
      const c = code.charCodeAt(i);
      for (let b = 0; b < 6; b += 1) {
        const bw = ((c >> b) & 1) ? 3.5 : 1.5;
        if (b % 2 === 0) bctx.fillRect(x, 3, bw, h - 6);
        x += bw + 1.5;
      }
      x += 2;
    }
  }

  const UI = {
    syncHUD() {
      DOM.hudScore.textContent = STATE.score.toLocaleString();
      DOM.hudTimer.textContent = STATE.timeLeft.toFixed(1) + "s";
      DOM.timerPill.classList.toggle("urgent", STATE.mode === "PLAYING" && STATE.timeLeft <= 8);

      const target = LEADERBOARD.getChaseTarget();
      const topScore = STATE.leaderboard.length ? STATE.leaderboard[0].score : 0;
      if (STATE.mode === "GAMEOVER" && STATE.lastRunId === 0) {
        DOM.hudChaseText.textContent = "★ #1 CHAMPION";
      } else if (STATE.score > topScore && topScore > 0) {
        DOM.hudChaseText.textContent = "#1 LEAD (+" + (STATE.score - topScore).toLocaleString() + ")";
      } else if (STATE.score === topScore && topScore > 0) {
        DOM.hudChaseText.textContent = "TIED #1!";
      } else {
        const diff = Math.max(0, target.score - STATE.score);
        DOM.hudChaseText.textContent = "BEAT " + target.name + ": " + diff.toLocaleString();
      }

      const vip = SCORING.getVipProgress(STATE.score);
      DOM.hudVipFill.style.width = vip.pct + "%";
      DOM.hudVipText.textContent = vip.label;

      const mult = Math.min(STATE.currentCombo, CONFIG.MAX_MULT);
      DOM.hudComboBadge.classList.toggle("hidden", STATE.currentCombo < 2);
      DOM.hudComboBadge.textContent = STATE.currentCombo >= CONFIG.FEVER_COMBO
        ? "x" + mult + " FEVER!"
        : "x" + mult;

      DOM.muteBtn.classList.toggle("muted", STATE.muted);
      DOM.muteSvgOn.classList.toggle("hidden", STATE.muted);
      DOM.muteSvgOff.classList.toggle("hidden", !STATE.muted);
      const showPause = STATE.mode === "PLAYING" || STATE.mode === "PAUSED";
      DOM.pauseBtn.classList.toggle("hidden", !showPause);
      DOM.pauseSvgPause.classList.toggle("hidden", STATE.mode === "PAUSED");
      DOM.pauseSvgPlay.classList.toggle("hidden", STATE.mode !== "PAUSED");
    },

    syncScreens() {
      DOM.titleCard.classList.toggle("hidden", STATE.mode !== "TITLE");
      DOM.pauseCard.classList.toggle("hidden", STATE.mode !== "PAUSED");
      DOM.gameOverCard.classList.toggle("hidden", STATE.mode !== "GAMEOVER");

      if (STATE.mode === "TITLE") {
        DOM.playerNameInput.value = STATE.playerName;
        DOM.titleBestScore.textContent = STATE.personalBest.toLocaleString();
        LEADERBOARD.renderList(DOM.titleBoardList, -1);
      } else if (STATE.mode === "PAUSED") {
        DOM.pauseScore.textContent = STATE.score.toLocaleString();
        DOM.pauseTime.textContent = STATE.timeLeft.toFixed(1) + "s";
        DOM.pauseCombo.textContent = "x" + STATE.currentCombo;
      } else if (STATE.mode === "GAMEOVER") {
        DOM.newRecordBadge.classList.toggle("hidden", STATE.lastRunId !== 0);
        DOM.finalScore.textContent = STATE.score.toLocaleString();
        DOM.finalBest.textContent = STATE.personalBest.toLocaleString();
        DOM.finalCombo.textContent = "x" + STATE.maxCombo;

        const isTop = STATE.lastRunId === 0;
        DOM.goEyesWin.classList.toggle("hidden", !isTop);
        DOM.goEyesTry.classList.toggle("hidden", isTop);
        DOM.goRankLine.textContent = STATE.lastRunId >= 0
          ? "Rank #" + (STATE.lastRunId + 1) + " on Top 5 Leaderboard!"
          : "Beat " + STATE.leaderboard[STATE.leaderboard.length - 1].score.toLocaleString() + " to enter Top 5!";

        const topScore = STATE.leaderboard[0].score;
        DOM.goDeltaText.textContent = isTop
          ? "★ NEW #1!"
          : (topScore - STATE.score).toLocaleString() + " BEHIND #1";
        LEADERBOARD.renderList(DOM.goBoardList, STATE.lastRunId);

        const reward = SCORING.getDynamicReward(STATE.score, STATE.maxCombo);
        DOM.voucherOffer.textContent = reward.offer;
        DOM.voucherCode.textContent = reward.code;
        DOM.voucherTier.textContent = reward.tier;
        DOM.voucherBox.classList.toggle("is-locked", !reward.unlocked);
        DOM.barcodeCanvas.classList.toggle("hidden", !reward.unlocked);
        if (reward.unlocked) {
          drawBarcode(reward.code);
          DOM.voucherNote.textContent = "Campaign promo • Max " + CONFIG.MAX_REWARD_CAP_PERCENT + "% OFF cap • 1 per order (Demo)";
        } else {
          DOM.voucherNote.textContent = "Score " + CONFIG.MIN_REWARD_SCORE.toLocaleString() + "+ pts to earn 10%–" + CONFIG.MAX_REWARD_CAP_PERCENT + "% OFF (Max cap)";
        }
        DOM.shareFeedback.textContent = "";
        DOM.shareBtn.textContent = "COPY SCORE CARD";

        DOM.restartBtn.classList.add("is-locked");
        window.setTimeout(() => {
          DOM.restartBtn.classList.remove("is-locked");
        }, CONFIG.GAMEOVER_GUARD_MS);
      }
      this.syncHUD();
    }
  };

  function updateStep(dt) {
    STATE.ambientTime += dt;
    STATE.sleighProgress = (STATE.sleighProgress + dt * 0.08) % 1.25;

    for (let i = 0; i < 3; i += 1) {
      if (STATE.laneFlash[i] > 0) STATE.laneFlash[i] = Math.max(0, STATE.laneFlash[i] - dt * 5.2);
      if (STATE.laneMissFlash[i] > 0) STATE.laneMissFlash[i] = Math.max(0, STATE.laneMissFlash[i] - dt * 4.5);
      if (STATE.lanePress[i] > 0) STATE.lanePress[i] = Math.max(0, STATE.lanePress[i] - dt * 7.5);
    }
    if (STATE.mascotTimer > 0) {
      STATE.mascotTimer = Math.max(0, STATE.mascotTimer - dt);
      if (STATE.mascotTimer <= 0) STATE.mascotMood = "idle";
    }
    if (STATE.hurtFlash > 0) STATE.hurtFlash = Math.max(0, STATE.hurtFlash - dt * 3);
    if (STATE.sceneBannerTimer > 0) STATE.sceneBannerTimer = Math.max(0, STATE.sceneBannerTimer - dt);
    if (STATE.shakeTime > 0) {
      STATE.shakeTime = Math.max(0, STATE.shakeTime - dt);
      if (STATE.shakeTime <= 0) STATE.shakeMag = 0;
    }

    // Snowfall pool
    const snow = STATE.pools.snow;
    for (let i = 0; i < snow.length; i += 1) {
      const f = snow[i];
      f.phase += dt * 1.4;
      f.y += (f.vy * dt) / Math.max(STATE.height, 320);
      f.x += ((f.vx + Math.sin(f.phase) * 12) * dt) / Math.max(STATE.width, 320);
      if (f.y > 1.03) {
        f.y = -0.03;
        f.x = Math.random();
      }
      if (f.x < -0.03) f.x = 1.03;
      if (f.x > 1.03) f.x = -0.03;
    }

    // Split halves physics
    const halves = STATE.pools.halves;
    for (let i = 0; i < halves.length; i += 1) {
      const h = halves[i];
      if (!h.active) continue;
      h.life -= dt;
      if (h.life <= 0) {
        h.active = false;
        continue;
      }
      h.vy += 640 * dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.rot += h.vrot * dt;
    }

    // Crumbs & popups
    const parts = STATE.pools.particles;
    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += 400 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    const pops = STATE.pools.popups;
    for (let i = 0; i < pops.length; i += 1) {
      const pop = pops[i];
      if (!pop.active) continue;
      pop.life -= dt;
      if (pop.life <= 0) {
        pop.active = false;
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
    }

    if (STATE.mode === "PAUSED" || STATE.mode === "GAMEOVER") return;

    if (STATE.mode === "PLAYING" && STATE.resumeGraceTimer > 0) {
      STATE.resumeGraceTimer = Math.max(0, STATE.resumeGraceTimer - dt);
      return;
    }

    const isDemo = STATE.mode === "TITLE";
    if (!isDemo) {
      STATE.elapsedRun += dt;
      STATE.timeLeft = Math.max(0, STATE.timeLeft - dt);

      STATE.jingleTimer -= dt;
      if (STATE.jingleTimer <= 0) {
        const isFever = STATE.currentCombo >= CONFIG.FEVER_COMBO;
        const stepSec = CONFIG.AUDIO.STAGE_STEP_SEC[STATE.sceneIndex] || CONFIG.AUDIO.STAGE_STEP_SEC[0];
        STATE.jingleTimer = isFever ? stepSec * CONFIG.AUDIO.FEVER_TEMPO_SCALE : stepSec;
        AUDIO.playMusicStep(STATE.jingleStep, STATE.sceneIndex, isFever);
        STATE.jingleStep = (STATE.jingleStep + 1) % CONFIG.AUDIO.JINGLE_MELODY.length;
      }

      const nextScene = Math.min(2, Math.floor(STATE.elapsedRun / CONFIG.STAGE_SECONDS));
      if (nextScene !== STATE.sceneIndex) {
        STATE.sceneIndex = nextScene;
        STATE.sceneBannerTimer = 2.6;
        STATE.sceneBannerText = nextScene === 1
          ? "VILLAGE RUSH! Twin-Lane Drops!"
          : "AURORA SKY! 1.5x Frenzy Points!";
        AUDIO.playRecordFanfare();
      }

      UI.syncHUD();
      if (STATE.timeLeft <= 0) {
        endRun();
        return;
      }
    }

    const speed = isDemo ? CONFIG.BASE_DROP_SPEED * 0.9 : SPAWNER.getDropSpeed();
    STATE.beltScroll = (STATE.beltScroll + speed * dt * 0.35) % 36;
    STATE.spawnTimer -= dt;
    if (STATE.spawnTimer <= 0) {
      SPAWNER.spawnWave(isDemo);
      STATE.spawnTimer = isDemo ? 1.05 : SPAWNER.getSpawnInterval();
    }

    const packs = STATE.pools.packs;
    const missY = STATE.zoneY + STATE.zoneH * 0.52 + STATE.packH * 0.35;

    for (let i = 0; i < packs.length; i += 1) {
      const p = packs[i];
      if (!p.active) continue;
      p.y += speed * dt;

      if (isDemo && !p.demoBroken && p.y >= STATE.zoneY) {
        p.demoBroken = true;
        p.active = false;
        STATE.laneFlash[p.lane] = 0.9;
        SPAWNER.spawnSplitHalves(p);
        SPAWNER.emitCrumbs(STATE.laneX[p.lane], STATE.zoneY, p.type);
        continue;
      }

      if (!isDemo && !p.judged && p.y > missY) {
        p.judged = true;
        SCORING.handleMissedWafer(p);
      }

      if (p.y > STATE.height + STATE.packH) {
        p.active = false;
      }
    }
  }

  function startNewRun() {
    SPAWNER.clearPools();
    STATE.mode = "PLAYING";
    STATE.score = 0;
    STATE.timeLeft = CONFIG.BLITZ_SECONDS;
    STATE.bonusSecondsEarned = 0;
    STATE.elapsedRun = 0;
    STATE.currentCombo = 0;
    STATE.maxCombo = 0;
    STATE.breaks = 0;
    STATE.passedTopThisRun = false;
    STATE.spawnTimer = 0.25;
    STATE.spawnCount = 0;
    STATE.lastCoalLane = -1;
    STATE.sceneIndex = 0;
    STATE.sceneBannerTimer = 0;
    STATE.resumeGraceTimer = 0;
    STATE.mascotMood = "idle";
    STATE.mascotTimer = 0;
    STATE.hurtFlash = 0;
    STATE.shakeTime = 0;
    STATE.jingleTimer = 0;
    STATE.jingleStep = 0;
    STATE.hoverLane = -1;
    STATE.laneFlash = [0, 0, 0];
    STATE.laneMissFlash = [0, 0, 0];
    STATE.lanePress = [0, 0, 0];
    STATE.heldLanes = [false, false, false];
    STATE.lastFrameAt = performance.now();

    SPAWNER.spawnPackInLane(1, "wafer", Math.max(100, STATE.zoneY * 0.25));
    UI.syncScreens();
  }

  function pauseRun() {
    if (STATE.mode !== "PLAYING") return;
    STATE.mode = "PAUSED";
    UI.syncScreens();
  }

  function resumeRun() {
    if (STATE.mode !== "PAUSED") return;
    STATE.mode = "PLAYING";
    STATE.resumeGraceTimer = CONFIG.RESUME_GRACE_SECONDS;
    STATE.lastFrameAt = performance.now();
    UI.syncScreens();
  }

  function togglePause() {
    if (STATE.mode === "PLAYING") pauseRun();
    else if (STATE.mode === "PAUSED") resumeRun();
  }

  function toggleMute() {
    STATE.muted = !STATE.muted;
    safeSet(CONFIG.STORAGE_MUTE_KEY, STATE.muted ? "1" : "0");
    AUDIO.setMuted(STATE.muted);
    if (!STATE.muted) AUDIO.unlock();
    UI.syncHUD();
  }

  function endRun() {
    STATE.mode = "GAMEOVER";
    STATE.gameOverAt = performance.now();
    if (STATE.score > STATE.personalBest) STATE.personalBest = STATE.score;
    STATE.lastRunId = LEADERBOARD.recordRun(STATE.score, STATE.maxCombo);
    AUDIO.playGameOver();
    UI.syncScreens();
  }

  function copyWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(() => copyViaTextarea(text));
    }
    return copyViaTextarea(text) ? Promise.resolve() : Promise.reject();
  }

  function copyViaTextarea(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function copyScoreCard() {
    const reward = SCORING.getDynamicReward(STATE.score, STATE.maxCombo);
    const rewardPart = reward.unlocked
      ? "Reward unlocked: " + reward.code + " (" + reward.offer + ", max " + CONFIG.MAX_REWARD_CAP_PERCENT + "% cap)."
      : "Score " + CONFIG.MIN_REWARD_SCORE.toLocaleString() + "+ pts to unlock up to " + CONFIG.MAX_REWARD_CAP_PERCENT + "% OFF!";
    const msg =
      STATE.playerName + " scored " + STATE.score.toLocaleString() +
      " (Max Combo x" + STATE.maxCombo + ") in SnowCrunch: Wrapper Break! " +
      rewardPart + " Beat my score!";
    copyWithFallback(msg).then(() => {
      DOM.shareBtn.textContent = "COPIED!";
      DOM.shareFeedback.textContent = reward.unlocked
        ? "COPIED! (" + reward.code + ")"
        : "COPIED! Score card copied.";
    }).catch(() => {
      DOM.shareFeedback.textContent = reward.unlocked
        ? "Code ready: " + reward.code + " (screenshot to share!)"
        : "Screenshot your score card to share!";
    });
  }

  function handleResize() {
    const w = Math.max(280, window.innerWidth || document.documentElement.clientWidth || 375);
    const h = Math.max(320, window.innerHeight || document.documentElement.clientHeight || 667);
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DPR);

    STATE.width = w;
    STATE.height = h;
    STATE.dpr = dpr;
    STATE.isMobileLayout = w <= 640;

    // Use ~95% screen width on mobile (<= 640px), centered playfield on desktop
    const boardW = STATE.isMobileLayout
      ? Math.min(w - 12, Math.max(280, Math.round(w * 0.95)))
      : Math.min(w - 40, Math.max(360, Math.round(w * 0.42)));
    STATE.boardLeft = Math.round((w - boardW) * 0.5);
    STATE.boardRight = STATE.boardLeft + boardW;
    STATE.laneW = boardW / 3;
    STATE.laneX = [
      STATE.boardLeft + STATE.laneW * 0.5,
      STATE.boardLeft + STATE.laneW * 1.5,
      STATE.boardLeft + STATE.laneW * 2.5
    ];

    const isShort = h < 480;
    STATE.laneTop = STATE.isMobileLayout ? Math.max(66, Math.min(82, h * 0.11)) : Math.max(70, Math.min(92, h * 0.115));
    STATE.zoneH = isShort ? 64 : Math.round(Math.min(102, Math.max(82, h * 0.125)));
    STATE.zoneY = h - STATE.zoneH * 0.5 - (isShort ? 20 : (STATE.isMobileLayout ? 24 : 46));
    STATE.packW = Math.round(Math.min(STATE.laneW * 0.82, 122));
    STATE.packH = isShort ? 40 : Math.round(Math.min(64, Math.max(48, h * 0.072)));

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    RENDER.rebuildSceneBuffers();
  }

  function mainLoop(now) {
    if (!STATE.lastFrameAt) STATE.lastFrameAt = now;
    const dt = Math.min(Math.max((now - STATE.lastFrameAt) / 1000, 0), CONFIG.MAX_DT);
    STATE.lastFrameAt = now;
    updateStep(dt);
    RENDER.drawFrame();
    window.requestAnimationFrame(mainLoop);
  }

  function boot() {
    STATE.leaderboard = LEADERBOARD.load();
    for (let i = 0; i < STATE.leaderboard.length; i += 1) {
      if (!STATE.leaderboard[i].seed && STATE.leaderboard[i].score > STATE.personalBest) {
        STATE.personalBest = STATE.leaderboard[i].score;
      }
    }
    handleResize();
    INPUT.init();
    UI.syncScreens();
    STATE.lastFrameAt = performance.now();
    window.requestAnimationFrame(mainLoop);
  }

  boot();
})();
