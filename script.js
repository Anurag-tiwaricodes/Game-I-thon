/* ==========================================================================
   SnowCrunch: Wrapper Break! — Problem #7 High Score Break (Christmas Edition)
   Sections: CONFIG | STATE | AUDIO | INPUT | UPDATE | DRAW | UI
   ========================================================================== */

(function () {
  "use strict";

  /* ======================== 1. CONFIG ======================== */
  const CONFIG = {
    STORAGE_BOARD_KEY: "snowcrunch_board_v1",
    STORAGE_NAME_KEY: "snowcrunch_tag_v1",
    STORAGE_MUTE_KEY: "snowcrunch_mute_v1",
    BLITZ_SECONDS: 45,
    LANE_COUNT: 3,
    MAX_DT: 0.05,
    MAX_DPR: 2,
    GAMEOVER_GUARD_MS: 650,
    BASE_DROP_SPEED: 152,
    MAX_SPEED_MULT: 1.46,
    FEVER_COMBO: 5,
    MAX_MULT: 8,
    GOLD_TIME_BONUS: 2.0,
    COAL_TIME_PENALTY: 4.0,
    MISS_WINDOW_PENALTY_COMBO: true,
    SCENE_SECONDS: 15,
    JINGLE_STEP_SEC: 0.12,
    POOLS: {
      PACKS: 20,
      HALVES: 24,
      PARTICLES: 160,
      SNOW: 56,
      POPUPS: 16
    },
    SEED_BOARD: [
      { name: "CLAUS", score: 4500, maxCombo: 7, seed: true },
      { name: "RUDY", score: 3200, maxCombo: 5, seed: true },
      { name: "PIP", score: 2000, maxCombo: 4, seed: true },
      { name: "ELF", score: 1000, maxCombo: 2, seed: true }
    ],
    COUPONS: [
      { minScore: 5500, code: "GOLD30", offer: "30% OFF", tier: "Golden Wafer VIP" },
      { minScore: 3000, code: "CRUNCH20", offer: "20% OFF", tier: "North Pole Pro" },
      { minScore: 1200, code: "SNOW10", offer: "10% OFF", tier: "Frosty Fan" },
      { minScore: 0, code: "CRUNCH5", offer: "5% OFF", tier: "Holiday Starter" }
    ],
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
    BASS_CHORDS: [130.81, 130.81, 174.61, 196.0, 130.81, 130.81, 174.61, 196.0],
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

  /* ======================== 2. STATE ======================== */
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const DOM = {
    hudScore: document.getElementById("hudScore"),
    hudChaseText: document.getElementById("hudChaseText"),
    hudChaseFill: document.getElementById("hudChaseFill"),
    hudTimer: document.getElementById("hudTimer"),
    timerPill: document.getElementById("timerPill"),
    hudComboBadge: document.getElementById("hudComboBadge"),
    muteBtn: document.getElementById("muteBtn"),
    muteIcon: document.getElementById("muteIcon"),
    pauseBtn: document.getElementById("pauseBtn"),
    pauseIcon: document.getElementById("pauseIcon"),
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
    voucherOffer: document.getElementById("voucherOffer"),
    voucherCode: document.getElementById("voucherCode"),
    voucherTier: document.getElementById("voucherTier"),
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

  function sanitizeTag(raw) {
    const cleaned = String(raw || "YOU")
      .toUpperCase()
      .replace(/[^A-Z0-9 ]/g, "")
      .trim()
      .slice(0, 8);
    return cleaned || "YOU";
  }

  function loadLeaderboard() {
    const raw = safeGet(CONFIG.STORAGE_BOARD_KEY, "");
    if (!raw) return CONFIG.SEED_BOARD.map((r) => ({ ...r }));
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
          name: sanitizeTag(row.name),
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
  }

  function saveLeaderboard(board) {
    try {
      safeSet(CONFIG.STORAGE_BOARD_KEY, JSON.stringify(board.slice(0, 5)));
    } catch (_) {
      // Ignore storage error
    }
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
    lanePress: [0, 0, 0],
    hoverLane: -1,
    heldLanes: [false, false, false],
    lastLaneTapAt: [0, 0, 0],
    lastFrameAt: 0,
    gameOverAt: 0,
    resumeGraceTimer: 0,

    playerName: sanitizeTag(safeGet(CONFIG.STORAGE_NAME_KEY, "YOU")),
    leaderboard: loadLeaderboard(),
    personalBest: 0,
    lastRunId: -1,

    score: 0,
    timeLeft: CONFIG.BLITZ_SECONDS,
    elapsedRun: 0,
    combo: 0,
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

  /* ======================== 3. AUDIO ======================== */
  const AUDIO = {
    ctx: null,
    noiseBuf: null,
    notes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51],

    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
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
      } catch (_) {
        // Silent fallback if Web Audio blocked
      }
    },

    canPlay() {
      return !STATE.muted && this.ctx && this.ctx.state === "running";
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
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (_) {
        // Ignore audio scheduling error
      }
    },

    crunch(freq, vol) {
      if (!this.canPlay() || !this.noiseBuf) return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(freq, now);
        filter.Q.setValueAtTime(1.5, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
      } catch (_) {
        // Ignore audio error
      }
    },

    playBreak(combo, isGold) {
      this.unlock();
      const note = this.notes[Math.min(Math.max(combo - 1, 0), this.notes.length - 1)];
      this.crunch(2250, 0.2);
      this.tone(note, 0.17, "triangle", 0.15, 0);
      this.tone(note * 1.5, 0.14, "sine", 0.08, 0.03);
      if (isGold) this.tone(note * 2, 0.22, "sine", 0.11, 0.06);
    },

    playCoal() {
      this.unlock();
      this.tone(165, 0.24, "sawtooth", 0.12, 0, 62);
      this.crunch(620, 0.15);
    },

    playWhiff() {
      this.unlock();
      this.tone(240, 0.08, "sine", 0.06, 0, 150);
    },

    playRecordFanfare() {
      this.unlock();
      this.tone(659.25, 0.12, "triangle", 0.11, 0);
      this.tone(783.99, 0.12, "triangle", 0.11, 0.07);
      this.tone(1046.5, 0.24, "sine", 0.13, 0.14);
    },

    sleighHat() {
      if (!this.canPlay() || !this.noiseBuf) return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(5200, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.016, now);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.045);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
      } catch (_) {
        // Ignore audio error
      }
    },

    playMusicStep(step, melHz, isFever) {
      if (!this.canPlay()) return;
      const bar = Math.floor(step / 16) % CONFIG.BASS_CHORDS.length;
      const bassRoot = CONFIG.BASS_CHORDS[bar];

      if (step % 4 === 0) {
        const bassHz = (step % 8 === 0) ? bassRoot : bassRoot * 1.5;
        this.tone(bassHz, 0.19, "triangle", 0.048, 0);
      } else if (step % 4 === 2) {
        this.sleighHat();
      }

      if (melHz > 0) {
        this.tone(melHz, 0.17, "triangle", 0.056, 0);
        this.tone(melHz * 2, 0.09, "sine", isFever ? 0.022 : 0.013, 0);
      }
    },

    playGameOver() {
      this.unlock();
      this.tone(523.25, 0.16, "triangle", 0.1, 0);
      this.tone(659.25, 0.16, "triangle", 0.1, 0.1);
      this.tone(783.99, 0.28, "sine", 0.12, 0.2);
    }
  };

  /* ======================== 4. INPUT ======================== */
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
        STATE.hoverLane = lane;

        const now = performance.now();
        if (now - STATE.lastLaneTapAt[lane] < 55) return;
        STATE.lastLaneTapAt[lane] = now;
        triggerLaneBreak(lane);
      }, { passive: false });

      DOM.playerNameInput.addEventListener("input", () => {
        const clean = sanitizeTag(DOM.playerNameInput.value);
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
        STATE.playerName = sanitizeTag(DOM.playerNameInput.value);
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
        if (heldLane >= 0) {
          STATE.heldLanes[heldLane] = true;
        }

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
            triggerLaneBreak(heldLane);
          } else if (code === "Space") {
            e.preventDefault();
            triggerSpaceBreak();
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

  /* ======================== 5. UPDATE ======================== */
  function getTopTarget() {
    let top = STATE.leaderboard[0];
    if (!top) return { name: "BEST", score: 1000 };
    // Find first score strictly above current score to chase
    for (let i = STATE.leaderboard.length - 1; i >= 0; i -= 1) {
      if (STATE.score < STATE.leaderboard[i].score) {
        return STATE.leaderboard[i];
      }
    }
    return top;
  }

  function getProgressSpeed() {
    const p = Math.min(1, STATE.elapsedRun / CONFIG.BLITZ_SECONDS);
    let mult = 1 + p * (CONFIG.MAX_SPEED_MULT - 1);
    if (STATE.sceneIndex === 1) mult *= 1.05;
    if (STATE.sceneIndex === 2) mult *= 1.1;
    return CONFIG.BASE_DROP_SPEED * (STATE.height / 760) * mult;
  }

  function getHitLimit() {
    return STATE.zoneH * 0.74 + STATE.packH * 0.42;
  }

  function spawnParticle(x, y, vx, vy, size, life, color, shape) {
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
  }

  function spawnSplitHalves(pack) {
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
  }

  function emitCrumbs(x, y, mode) {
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
      spawnParticle(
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
  }

  function spawnPopup(x, y, text, color, scale) {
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
  }

  function spawnPackInLane(lane, type, startY) {
    const pool = STATE.pools.packs;
    let slot = null;
    for (let i = 0; i < pool.length; i += 1) {
      if (!pool[i].active) {
        slot = pool[i];
        break;
      }
    }
    if (!slot) return;

    // Prevent vertical overlap in same lane
    for (let i = 0; i < pool.length; i += 1) {
      if (pool[i].active && pool[i].lane === lane && pool[i].y < startY + STATE.packH * 1.6) {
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
  }

  function spawnWave(isDemo) {
    const startY = STATE.laneTop - STATE.packH * 0.45;
    if (isDemo) {
      const lane = STATE.spawnCount % CONFIG.LANE_COUNT;
      STATE.spawnCount += 1;
      spawnPackInLane(lane, lane === 1 ? "gold" : "wafer", startY);
      return;
    }

    const lane = Math.floor(Math.random() * CONFIG.LANE_COUNT);
    let type = "wafer";
    if (STATE.spawnCount >= 3) {
      const roll = Math.random();
      const coalChance = STATE.lastCoalLane === lane ? 0 : 0.16;
      if (roll < coalChance) type = "coal";
      else if (roll < coalChance + 0.14) type = "gold";
    }
    STATE.lastCoalLane = type === "coal" ? lane : -1;
    STATE.spawnCount += 1;
    spawnPackInLane(lane, type, startY);

    // Village Rush & Aurora Sky add Twin-Lane Drops (never double-coal!)
    if (STATE.sceneIndex >= 1 && Math.random() < (STATE.sceneIndex === 2 ? 0.36 : 0.24)) {
      const otherLane = (lane + 1 + Math.floor(Math.random() * 2)) % CONFIG.LANE_COUNT;
      const twinType = type === "coal" ? "wafer" : (Math.random() < 0.2 ? "gold" : "wafer");
      spawnPackInLane(otherLane, twinType, startY - STATE.packH * 0.45);
    }
  }

  function triggerSpaceBreak() {
    if (STATE.mode !== "PLAYING" || STATE.resumeGraceTimer > 0) return;

    // 1. Honor Left/Down/Right held + Space combo first
    if (STATE.heldLanes[0] && !STATE.heldLanes[2]) {
      triggerLaneBreak(0);
      return;
    }
    if (STATE.heldLanes[2] && !STATE.heldLanes[0]) {
      triggerLaneBreak(2);
      return;
    }
    if (STATE.heldLanes[1]) {
      triggerLaneBreak(1);
      return;
    }

    // 2. Smart auto-target: snap the closest non-coal wafer inside the break window
    const packs = STATE.pools.packs;
    const hitLimit = getHitLimit();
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
      triggerLaneBreak(bestLane);
      return;
    }

    // 3. Otherwise target hovered cursor lane (or center lane)
    triggerLaneBreak(STATE.hoverLane >= 0 ? STATE.hoverLane : 1);
  }

  function triggerLaneBreak(lane) {
    if (STATE.mode !== "PLAYING" || STATE.resumeGraceTimer > 0) return;
    STATE.laneFlash[lane] = 1;
    STATE.lanePress[lane] = 1;

    const packs = STATE.pools.packs;
    const hitLimit = getHitLimit();
    let best = null;
    let bestDist = Infinity;
    let waitingAbove = false;

    for (let i = 0; i < packs.length; i += 1) {
      const p = packs[i];
      if (!p.active || p.judged || p.lane !== lane) continue;
      const d = Math.abs(p.y - STATE.zoneY);
      if (d < bestDist && d <= hitLimit) {
        bestDist = d;
        best = p;
      } else if (p.type !== "coal" && p.y < STATE.zoneY && p.y > STATE.laneTop) {
        waitingAbove = true;
      }
    }

    const lx = STATE.laneX[lane];
    if (!best) {
      if (STATE.combo > 0) STATE.combo = 0;
      STATE.mascotMood = "oops";
      STATE.mascotTimer = 0.45;
      AUDIO.playWhiff();
      spawnPopup(lx, STATE.zoneY - STATE.zoneH * 0.62, waitingAbove ? "WAIT..." : "EMPTY!", "#d8f4ff", 0.9);
      UI.syncHUD();
      return;
    }

    best.judged = true;
    best.active = false;

    if (best.type === "coal") {
      STATE.combo = 0;
      STATE.timeLeft = Math.max(0, STATE.timeLeft - CONFIG.COAL_TIME_PENALTY);
      STATE.hurtFlash = 1;
      STATE.mascotMood = "oops";
      STATE.mascotTimer = 1.0;
      STATE.shakeTime = 0.24;
      STATE.shakeMag = 9;
      AUDIO.playCoal();
      emitCrumbs(lx, best.y, "coal");
      spawnPopup(lx, best.y - 26, "-4.0s COAL!", CONFIG.COLORS.crimson, 1.08);
      UI.syncHUD();
      if (STATE.timeLeft <= 0) endRun();
      return;
    }

    STATE.breaks += 1;
    const isGold = best.type === "gold";
    const isPerfect = bestDist <= STATE.zoneH * 0.4;
    const skyMult = STATE.sceneIndex === 2 ? 1.5 : 1;

    if (isPerfect) {
      STATE.combo += 1;
      if (STATE.combo > STATE.maxCombo) STATE.maxCombo = STATE.combo;
    } else {
      STATE.combo = Math.max(1, STATE.combo);
      if (STATE.combo > STATE.maxCombo) STATE.maxCombo = STATE.combo;
    }

    const mult = Math.min(STATE.combo, CONFIG.MAX_MULT);
    const feverBonus = STATE.combo >= CONFIG.FEVER_COMBO ? 50 : 0;
    const rawPts = (100 * mult + feverBonus) * (isGold ? 2 : 1) * skyMult;
    const pts = Math.round(rawPts);
    STATE.score += pts;

    if (isGold) {
      STATE.timeLeft = Math.min(CONFIG.BLITZ_SECONDS + 12, STATE.timeLeft + CONFIG.GOLD_TIME_BONUS);
    }

    STATE.mascotMood = "happy";
    STATE.mascotTimer = 0.85;
    STATE.shakeTime = 0.11;
    STATE.shakeMag = isGold ? 5.5 : (isPerfect ? 3.5 : 2.2);
    AUDIO.playBreak(STATE.combo, isGold);
    spawnSplitHalves(best);
    emitCrumbs(lx, best.y, isGold ? "gold" : "wafer");

    const label = isGold
      ? "+" + pts + " & +2s!"
      : (isPerfect && STATE.combo >= 2
        ? "PERFECT! +" + pts
        : (isPerfect ? "PERFECT! +" + pts : "+" + pts + " SNAP!"));
    spawnPopup(lx, best.y - 28, label, isGold ? CONFIG.COLORS.gold : CONFIG.COLORS.frostLight, isGold ? 1.14 : 1.02);

    // Mid-run "Beat #1!" celebration
    const topScore = STATE.leaderboard.length ? STATE.leaderboard[0].score : 0;
    if (!STATE.passedTopThisRun && STATE.score > topScore && topScore > 0) {
      STATE.passedTopThisRun = true;
      AUDIO.playRecordFanfare();
      spawnPopup(STATE.width * 0.5, STATE.zoneY - STATE.zoneH - 22, "★ NEW #1 RECORD! ★", CONFIG.COLORS.gold, 1.24);
    }

    UI.syncHUD();
  }

  function updateStep(dt) {
    STATE.ambientTime += dt;
    STATE.sleighProgress = (STATE.sleighProgress + dt * 0.08) % 1.25;

    for (let i = 0; i < 3; i += 1) {
      if (STATE.laneFlash[i] > 0) STATE.laneFlash[i] = Math.max(0, STATE.laneFlash[i] - dt * 5.2);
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

      // Web Audio background holiday jingle + bass + sleigh bell loop
      STATE.jingleTimer -= dt;
      if (STATE.jingleTimer <= 0) {
        const isFever = STATE.combo >= CONFIG.FEVER_COMBO;
        STATE.jingleTimer = isFever ? CONFIG.JINGLE_STEP_SEC * 0.88 : CONFIG.JINGLE_STEP_SEC;
        AUDIO.playMusicStep(STATE.jingleStep, CONFIG.JINGLE_MELODY[STATE.jingleStep], isFever);
        STATE.jingleStep = (STATE.jingleStep + 1) % CONFIG.JINGLE_MELODY.length;
      }

      const nextScene = Math.min(2, Math.floor(STATE.elapsedRun / CONFIG.SCENE_SECONDS));
      if (nextScene !== STATE.sceneIndex) {
        STATE.sceneIndex = nextScene;
        STATE.sceneBannerTimer = 2.8;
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

    const speed = isDemo ? CONFIG.BASE_DROP_SPEED * 0.9 : getProgressSpeed();
    STATE.spawnTimer -= dt;
    if (STATE.spawnTimer <= 0) {
      spawnWave(isDemo);
      if (isDemo) {
        STATE.spawnTimer = 1.05;
      } else {
        const diff = Math.min(1, STATE.elapsedRun / CONFIG.BLITZ_SECONDS);
        STATE.spawnTimer = Math.max(0.56, 0.94 - diff * 0.34);
      }
    }

    const packs = STATE.pools.packs;
    const missY = STATE.zoneY + STATE.zoneH * 0.52 + STATE.packH * 0.3;

    for (let i = 0; i < packs.length; i += 1) {
      const p = packs[i];
      if (!p.active) continue;
      p.y += speed * dt;

      if (isDemo && !p.demoBroken && p.y >= STATE.zoneY) {
        p.demoBroken = true;
        p.active = false;
        STATE.laneFlash[p.lane] = 0.9;
        spawnSplitHalves(p);
        emitCrumbs(STATE.laneX[p.lane], STATE.zoneY, p.type);
        continue;
      }

      if (!isDemo && !p.judged && p.y > missY) {
        p.judged = true;
        if (p.type !== "coal" && CONFIG.MISS_WINDOW_PENALTY_COMBO && STATE.combo > 0) {
          STATE.combo = 0;
          STATE.mascotMood = "oops";
          STATE.mascotTimer = 0.5;
          spawnPopup(STATE.laneX[p.lane], STATE.zoneY - 22, "MISSED!", "#a8cde0", 0.85);
          UI.syncHUD();
        }
      }

      if (p.y > STATE.height + STATE.packH) {
        p.active = false;
      }
    }
  }

  /* ======================== 6. DRAW ======================== */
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
    const orbs = [[-14, -30, "#ff4f64"], [14, -36, "#6eeeff"], [0, -56, "#ffd166"], [-10, -72, "#ffd166"], [10, -82, "#ff4f64"]];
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
    grad.addColorStop(0, "#1c1322");
    grad.addColorStop(0.6, "#2c1924");
    grad.addColorStop(1, "#1b1014");
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, W, H);

    // Brick texture
    bctx.fillStyle = "rgba(255, 195, 150, 0.035)";
    for (let by = 20; by < H - 80; by += 26) {
      const off = (by / 26) % 2 === 0 ? 0 : 28;
      for (let bx = -off; bx < W; bx += 56) bctx.fillRect(bx + 2, by, 50, 18);
    }

    // Left / right side decorations on wider screens
    if (W >= 680) {
      // Snowy cottage window on left wall
      const wx = Math.max(22, STATE.boardLeft * 0.5 - 75);
      const wy = Math.max(95, H * 0.19);
      const ww = Math.min(150, STATE.boardLeft - 36);
      const wh = 165;
      if (ww > 64) {
        bctx.fillStyle = "#0b1e36";
        rrect(bctx, wx, wy, ww, wh, 16);
        bctx.fill();
        bctx.fillStyle = "#d9f6ff";
        bctx.fillRect(wx + 6, wy + wh - 24, ww - 12, 18);
        bctx.strokeStyle = "#8a5337";
        bctx.lineWidth = 5;
        rrect(bctx, wx, wy, ww, wh, 16);
        bctx.stroke();
      }
      // Christmas tree on right side
      const tx = STATE.boardRight + (W - STATE.boardRight) * 0.55;
      if (W - STATE.boardRight > 90) {
        drawTreeDecor(bctx, tx, H - 36, Math.min(1.2, (W - STATE.boardRight) / 150));
      }
    }

    // Gift boxes along bottom corners
    bctx.fillStyle = "#c7263d";
    rrect(bctx, 18, H - 50, 34, 30, 4);
    bctx.fill();
    bctx.fillStyle = CONFIG.COLORS.gold;
    bctx.fillRect(32, H - 50, 6, 30);

    bctx.fillStyle = "#1c89a8";
    rrect(bctx, 48, H - 42, 26, 22, 4);
    bctx.fill();
    bctx.fillStyle = "#ffffff";
    bctx.fillRect(59, H - 42, 4, 22);
  }

  function buildVillageBuffer(vctx, W, H) {
    const grad = vctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#0a1b34");
    grad.addColorStop(0.6, "#16385c");
    grad.addColorStop(1, "#204e75");
    vctx.fillStyle = grad;
    vctx.fillRect(0, 0, W, H);

    // Snow cottages silhouette across lower horizon
    const count = Math.max(4, Math.floor(W / 140));
    const slot = W / count;
    for (let i = 0; i < count; i += 1) {
      const cw = slot * 0.78;
      const ch = 95 + (i % 2) * 32;
      const cx = i * slot + slot * 0.11;
      const cy = H - ch - 28;
      vctx.fillStyle = i % 2 === 0 ? "#4c2725" : "#283d59";
      vctx.fillRect(cx, cy, cw, ch);
      vctx.fillStyle = "#e3f7ff";
      vctx.beginPath();
      vctx.moveTo(cx - 6, cy + 2);
      vctx.lineTo(cx + cw * 0.5, cy - 28);
      vctx.lineTo(cx + cw + 6, cy + 2);
      vctx.closePath();
      vctx.fill();
      vctx.fillStyle = "#ffd975";
      vctx.fillRect(cx + cw * 0.2, cy + 22, cw * 0.22, 22);
      vctx.fillRect(cx + cw * 0.58, cy + 22, cw * 0.22, 22);
    }
    vctx.fillStyle = "#d5f4ff";
    vctx.fillRect(0, H - 30, W, 30);
  }

  function buildSkyBuffer(sctx, W, H) {
    const grad = sctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#030a17");
    grad.addColorStop(0.55, "#0a1b36");
    grad.addColorStop(1, "#122f52");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 65; i += 1) {
      sctx.fillStyle = i % 3 === 0 ? "#8ef4ff" : "#ffffff";
      const sx = ((i * 139 + 17) % 1000) * (W / 1000);
      const sy = ((i * 83 + 29) % 820) * (H / 1000);
      sctx.fillRect(sx, sy, (i % 2) + 1, (i % 2) + 1);
    }

    // Crescent Moon
    const mx = W * 0.14;
    const my = Math.max(85, H * 0.16);
    sctx.fillStyle = "#fff4c2";
    sctx.beginPath();
    sctx.arc(mx, my, 24, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = "#061124";
    sctx.beginPath();
    sctx.arc(mx + 9, my - 4, 20, 0, Math.PI * 2);
    sctx.fill();
  }

  function rebuildSceneBuffers() {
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
  }

  function drawSleigh(x, y, scale) {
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
  }

  function drawWaferHalf(w, h, side, type) {
    const isGold = type === "gold";
    const xStart = side < 0 ? -w : 0;

    // Festive foil wrapper cap
    ctx.fillStyle = isGold ? "#e8a532" : CONFIG.COLORS.crimson;
    rrect(ctx, xStart, -h * 0.5, w, h, 7);
    ctx.fill();
    ctx.strokeStyle = CONFIG.COLORS.gold;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Molded chocolate wafer fingers (2 fingers per half!)
    const innerPad = 5;
    const fingerW = Math.max(8, (w - innerPad * 3) * 0.5);
    ctx.fillStyle = isGold ? "#ffd77a" : CONFIG.COLORS.chocoMid;
    for (let f = 0; f < 2; f += 1) {
      const fx = xStart + innerPad + f * (fingerW + innerPad);
      rrect(ctx, fx, -h * 0.5 + 5, fingerW, h - 10, 3);
      ctx.fill();
      // Gloss highlight
      ctx.fillStyle = "rgba(255, 240, 220, 0.28)";
      ctx.fillRect(fx + 2, -h * 0.5 + 7, 3, h - 16);
      ctx.fillStyle = isGold ? "#ffd77a" : CONFIG.COLORS.chocoMid;
    }
  }

  function drawPlayfield() {
    const W = STATE.width;
    const H = STATE.height;

    // 1. Pre-rendered static offscreen background blit
    const activeBuf = STATE.sceneIndex === 0
      ? STATE.offscreen.bakery.canvas
      : (STATE.sceneIndex === 1 ? STATE.offscreen.village.canvas : STATE.offscreen.sky.canvas);
    ctx.drawImage(activeBuf, 0, 0, W, H);

    // 2. Aurora ribbon in Scene 2 + Santa sleigh flyby
    if (STATE.sceneIndex === 2) {
      ctx.save();
      ctx.strokeStyle = "rgba(78, 244, 200, 0.2)";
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
    const sx = -60 + (STATE.sleighProgress / 1.25) * (W + 120);
    drawSleigh(sx, Math.max(78, H * 0.12), W < 500 ? 0.65 : 0.9);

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

    // 4. 3 Festive Sleigh-Chute Lanes & Tactile Touch Arcade Buttons
    const laneTop = STATE.laneTop;
    const laneBot = STATE.zoneY + STATE.zoneH * 0.5 + 16;
    const isFever = STATE.combo >= CONFIG.FEVER_COMBO;
    ctx.save();
    ctx.fillStyle = "rgba(8, 22, 40, 0.72)";
    ctx.strokeStyle = isFever ? "rgba(255, 209, 102, 0.72)" : "rgba(110, 238, 255, 0.38)";
    ctx.lineWidth = isFever ? 2.6 : 2;
    rrect(ctx, STATE.boardLeft - 8, laneTop, (STATE.boardRight - STATE.boardLeft) + 16, laneBot - laneTop, 18);
    ctx.fill();
    ctx.stroke();

    for (let l = 0; l < 3; l += 1) {
      const lx = STATE.laneX[l];
      const lw = STATE.laneW - 10;
      const isHovered = STATE.mode === "PLAYING" && STATE.hoverLane === l;
      const flash = STATE.laneFlash[l];
      if (flash > 0) {
        ctx.fillStyle = "rgba(110, 238, 255, " + (0.12 + flash * 0.28).toFixed(2) + ")";
      } else if (isHovered) {
        ctx.fillStyle = "rgba(62, 148, 202, 0.28)";
      } else {
        ctx.fillStyle = "rgba(18, 42, 68, 0.55)";
      }
      rrect(ctx, lx - lw * 0.5, laneTop + 8, lw, laneBot - laneTop - 16, 12);
      ctx.fill();
      if (isHovered) {
        ctx.strokeStyle = "rgba(110, 238, 255, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // Sweet-spot Target Ribbon behind tactile lane buttons
    const zTop = STATE.zoneY - STATE.zoneH * 0.5;
    ctx.fillStyle = isFever ? "rgba(255, 209, 102, 0.14)" : "rgba(110, 238, 255, 0.13)";
    ctx.strokeStyle = isFever ? CONFIG.COLORS.gold : CONFIG.COLORS.frost;
    ctx.lineWidth = 2.2;
    rrect(ctx, STATE.boardLeft - 2, zTop, (STATE.boardRight - STATE.boardLeft) + 4, STATE.zoneH, 12);
    ctx.fill();
    ctx.stroke();

    // 3 Tactile Push-Buttons inside the Break Zone (cursor hover + press squish!)
    const btnLabels = W < 520 ? ["TAP", "TAP", "TAP"] : ["A / ←", "S / SPACE", "D / →"];
    const btnW = STATE.laneW - 14;
    const btnH = Math.max(46, STATE.zoneH - 12);
    for (let l = 0; l < 3; l += 1) {
      const lx = STATE.laneX[l];
      const press = Math.max(STATE.lanePress[l], STATE.heldLanes[l] ? 0.75 : 0);
      const isHovered = STATE.mode === "PLAYING" && STATE.hoverLane === l;
      const depY = press * 5;
      const bx = lx - btnW * 0.5;
      const by = STATE.zoneY - btnH * 0.5 + depY * 0.6;

      // 3D base lip
      ctx.fillStyle = isFever ? "#9c6d12" : "#0b5c78";
      rrect(ctx, bx, by + 5 - depY * 0.5, btnW, btnH, 10);
      ctx.fill();

      // Tactile button face
      if (press > 0.25) {
        ctx.fillStyle = isFever ? "rgba(255, 209, 102, 0.42)" : "rgba(110, 238, 255, 0.36)";
      } else if (isHovered) {
        ctx.fillStyle = "rgba(44, 130, 168, 0.56)";
      } else {
        ctx.fillStyle = "rgba(17, 56, 86, 0.72)";
      }
      rrect(ctx, bx, by, btnW, btnH, 10);
      ctx.fill();
      ctx.strokeStyle = press > 0.25 || isHovered ? "#ffffff" : (isFever ? CONFIG.COLORS.gold : "rgba(110, 238, 255, 0.68)");
      ctx.lineWidth = press > 0.25 || isHovered ? 2.2 : 1.5;
      ctx.stroke();

      // Inner snap target line + tactile label
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      ctx.fillRect(bx + 10, by + 7, btnW - 20, 2);
      ctx.fillStyle = press > 0.25 ? "#ffffff" : "rgba(227, 254, 255, 0.86)";
      ctx.font = "800 " + (W < 520 ? "12px" : "11px") + " ui-sans-serif, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(btnLabels[l], lx, by + btnH * 0.64);
    }
    ctx.restore();

    // 5 & 6. Falling Wafer Packs, Coal Bricks & Split Halves clipped strictly inside chute board
    ctx.save();
    rrect(ctx, STATE.boardLeft - 6, laneTop + 4, (STATE.boardRight - STATE.boardLeft) + 12, laneBot - laneTop - 8, 14);
    ctx.clip();

    const hitLimit = getHitLimit();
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
          ctx.fillStyle = p.type === "gold" ? "rgba(255, 209, 102, 0.3)" : "rgba(110, 238, 255, 0.28)";
          rrect(ctx, -p.w * 0.56, -p.h * 0.62, p.w * 1.12, p.h * 1.24, 12);
          ctx.fill();
        }

        drawWaferHalf(p.w * 0.49, p.h, -1, p.type);
        drawWaferHalf(p.w * 0.49, p.h, 1, p.type);

        // Center frost snap seam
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
          ctx.fillText("+2s • 2x", 0, -p.h * 0.5 - 8);
        }
      }
      ctx.restore();
    }

    // 6. Split Halves
    const halves = STATE.pools.halves;
    for (let i = 0; i < halves.length; i += 1) {
      const h = halves[i];
      if (!h.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (h.life / h.maxLife) * 1.4);
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot);
      drawWaferHalf(h.w, h.h, h.side, h.type);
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

    // 8. Live Crumb Mascot during active play (clear bottom-right spot on both portrait and desktop)
    if (STATE.mode === "PLAYING") {
      const isNarrow = W < 600;
      const ms = isNarrow ? 0.64 : 0.98;
      const mx = isNarrow ? W - 36 : Math.min(W - 56, STATE.boardRight + 54);
      const my = isNarrow ? H - 24 : H - 56;
      const hop = STATE.mascotMood === "happy" ? -Math.abs(Math.sin(STATE.ambientTime * 16)) * 10 : 0;
      const wob = STATE.mascotMood === "oops" ? Math.sin(STATE.ambientTime * 34) * 5 : 0;
      ctx.save();
      ctx.translate(mx + wob, my + hop);
      ctx.scale(ms, ms);
      ctx.fillStyle = "#eefaff";
      ctx.strokeStyle = STATE.mascotMood === "oops" ? CONFIG.COLORS.crimson : CONFIG.COLORS.frost;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 8, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2ccce8";
      rrect(ctx, -14, -5, 28, 6, 3);
      ctx.fill();
      ctx.fillStyle = "#d92b43";
      ctx.beginPath();
      ctx.moveTo(-12, -23);
      ctx.lineTo(12, -23);
      ctx.lineTo(4, -38);
      ctx.closePath();
      ctx.fill();
      // Carrot nose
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
    }

    // 8b. Resume Grace Countdown Banner
    if (STATE.mode === "PLAYING" && STATE.resumeGraceTimer > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(8, 22, 40, 0.86)";
      ctx.strokeStyle = CONFIG.COLORS.frost;
      ctx.lineWidth = 2;
      rrect(ctx, W * 0.5 - 92, H * 0.45 - 24, 184, 48, 14);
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
      ctx.fillStyle = "rgba(8, 22, 40, 0.92)";
      ctx.strokeStyle = CONFIG.COLORS.gold;
      ctx.lineWidth = 2;
      rrect(ctx, W * 0.5 - bw * 0.5, by - 18, bw, 36, 12);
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
  }

  function drawFrame() {
    ctx.save();
    ctx.setTransform(STATE.dpr, 0, 0, STATE.dpr, 0, 0);
    if (STATE.shakeTime > 0 && STATE.shakeMag > 0) {
      ctx.translate((Math.random() - 0.5) * 2 * STATE.shakeMag, (Math.random() - 0.5) * 2 * STATE.shakeMag);
    }
    drawPlayfield();
    ctx.restore();
  }

  /* ======================== 7. UI ======================== */
  function renderLeaderboardList(listEl, highlightIdx) {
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

  function getCoupon(score) {
    for (let i = 0; i < CONFIG.COUPONS.length; i += 1) {
      if (score >= CONFIG.COUPONS[i].minScore) return CONFIG.COUPONS[i];
    }
    return CONFIG.COUPONS[CONFIG.COUPONS.length - 1];
  }

  const UI = {
    syncHUD() {
      DOM.hudScore.textContent = STATE.score.toLocaleString();
      DOM.hudTimer.textContent = STATE.timeLeft.toFixed(1) + "s";
      DOM.timerPill.classList.toggle("urgent", STATE.mode === "PLAYING" && STATE.timeLeft <= 8);

      const target = getTopTarget();
      const topScore = STATE.leaderboard.length ? STATE.leaderboard[0].score : 0;
      if (STATE.score > topScore && topScore > 0) {
        DOM.hudChaseText.textContent = "★ #1 LEAD: +" + (STATE.score - topScore).toLocaleString();
        DOM.hudChaseFill.style.width = "100%";
      } else {
        const diff = Math.max(0, target.score - STATE.score);
        DOM.hudChaseText.textContent = "BEAT " + target.name + ": " + diff.toLocaleString();
        const pct = target.score > 0 ? Math.min(100, Math.round((STATE.score / target.score) * 100)) : 100;
        DOM.hudChaseFill.style.width = pct + "%";
      }

      const mult = Math.min(STATE.combo, CONFIG.MAX_MULT);
      DOM.hudComboBadge.classList.toggle("hidden", STATE.combo < 2);
      DOM.hudComboBadge.textContent = "x" + mult;

      DOM.muteBtn.classList.toggle("muted", STATE.muted);
      DOM.muteIcon.textContent = STATE.muted ? "🔇" : "🔊";
      const showPause = STATE.mode === "PLAYING" || STATE.mode === "PAUSED";
      DOM.pauseBtn.classList.toggle("hidden", !showPause);
      DOM.pauseIcon.textContent = STATE.mode === "PAUSED" ? "▶" : "⏸";
    },

    syncScreens() {
      DOM.titleCard.classList.toggle("hidden", STATE.mode !== "TITLE");
      DOM.pauseCard.classList.toggle("hidden", STATE.mode !== "PAUSED");
      DOM.gameOverCard.classList.toggle("hidden", STATE.mode !== "GAMEOVER");

      if (STATE.mode === "TITLE") {
        DOM.playerNameInput.value = STATE.playerName;
        DOM.titleBestScore.textContent = STATE.personalBest.toLocaleString();
        renderLeaderboardList(DOM.titleBoardList, -1);
      } else if (STATE.mode === "PAUSED") {
        DOM.pauseScore.textContent = STATE.score.toLocaleString();
        DOM.pauseTime.textContent = STATE.timeLeft.toFixed(1) + "s";
        DOM.pauseCombo.textContent = "x" + STATE.combo;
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
        renderLeaderboardList(DOM.goBoardList, STATE.lastRunId);

        const c = getCoupon(STATE.score);
        DOM.voucherOffer.textContent = c.offer;
        DOM.voucherCode.textContent = c.code;
        DOM.voucherTier.textContent = c.tier;
        drawBarcode(c.code + STATE.score);
        DOM.shareFeedback.textContent = "";

        DOM.restartBtn.classList.add("is-locked");
        window.setTimeout(() => {
          DOM.restartBtn.classList.remove("is-locked");
        }, CONFIG.GAMEOVER_GUARD_MS);
      }
      this.syncHUD();
    }
  };

  function clearPools() {
    for (let i = 0; i < STATE.pools.packs.length; i += 1) STATE.pools.packs[i].active = false;
    for (let i = 0; i < STATE.pools.halves.length; i += 1) STATE.pools.halves[i].active = false;
    for (let i = 0; i < STATE.pools.particles.length; i += 1) STATE.pools.particles[i].active = false;
    for (let i = 0; i < STATE.pools.popups.length; i += 1) STATE.pools.popups[i].active = false;
  }

  function startNewRun() {
    clearPools();
    STATE.mode = "PLAYING";
    STATE.score = 0;
    STATE.timeLeft = CONFIG.BLITZ_SECONDS;
    STATE.elapsedRun = 0;
    STATE.combo = 0;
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
    STATE.lanePress = [0, 0, 0];
    STATE.heldLanes = [false, false, false];
    STATE.lastFrameAt = performance.now();

    // Immediately drop 1 starter pack in center lane for instant 1-second clarity
    spawnPackInLane(1, "wafer", Math.max(100, STATE.zoneY * 0.25));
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
    STATE.resumeGraceTimer = 1.2;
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
    if (!STATE.muted) AUDIO.unlock();
    UI.syncHUD();
  }

  function endRun() {
    STATE.mode = "GAMEOVER";
    STATE.gameOverAt = performance.now();

    if (STATE.score > STATE.personalBest) {
      STATE.personalBest = STATE.score;
    }

    const entry = {
      name: STATE.playerName,
      score: STATE.score,
      maxCombo: STATE.maxCombo,
      seed: false
    };
    const next = STATE.leaderboard.slice();
    next.push(entry);
    next.sort((a, b) => b.score - a.score);
    const trimmed = next.slice(0, 5);
    STATE.leaderboard = trimmed;
    STATE.lastRunId = trimmed.indexOf(entry);
    saveLeaderboard(trimmed);

    AUDIO.playGameOver();
    UI.syncScreens();
  }

  function copyScoreCard() {
    const c = getCoupon(STATE.score);
    const msg =
      STATE.playerName + " scored " + STATE.score.toLocaleString() +
      " (Max Combo x" + STATE.maxCombo + ") in SnowCrunch: Wrapper Break! " +
      "Demo code: " + c.code + " (" + c.offer + "). Beat my score!";
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(msg).then(() => {
        DOM.shareFeedback.textContent = "Copied share card for " + c.code + "!";
      }).catch(() => {
        DOM.shareFeedback.textContent = "Screenshot card to share " + c.code + "!";
      });
    } else {
      DOM.shareFeedback.textContent = "Screenshot card to share " + c.code + "!";
    }
  }

  function handleResize() {
    const w = Math.max(280, window.innerWidth || document.documentElement.clientWidth || 390);
    const h = Math.max(320, window.innerHeight || document.documentElement.clientHeight || 844);
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DPR);

    STATE.width = w;
    STATE.height = h;
    STATE.dpr = dpr;

    const boardW = Math.min(w - 24, Math.max(296, w * 0.42));
    STATE.boardLeft = Math.round((w - boardW) * 0.5);
    STATE.boardRight = STATE.boardLeft + boardW;
    STATE.laneW = boardW / 3;
    STATE.laneX = [
      STATE.boardLeft + STATE.laneW * 0.5,
      STATE.boardLeft + STATE.laneW * 1.5,
      STATE.boardLeft + STATE.laneW * 2.5
    ];

    const isShort = h < 480;
    const isNarrow = w < 600;
    STATE.laneTop = Math.max(66, Math.min(92, h * 0.12));
    STATE.zoneH = isShort ? 64 : Math.round(Math.min(94, Math.max(72, h * 0.11)));
    STATE.zoneY = h - STATE.zoneH * 0.5 - (isShort ? 22 : (isNarrow ? 66 : 54));
    STATE.packW = Math.round(Math.min(STATE.laneW * 0.78, 118));
    STATE.packH = isShort ? 40 : Math.round(Math.min(64, Math.max(46, h * 0.072)));

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    rebuildSceneBuffers();
  }

  function mainLoop(now) {
    if (!STATE.lastFrameAt) STATE.lastFrameAt = now;
    const dt = Math.min(Math.max((now - STATE.lastFrameAt) / 1000, 0), CONFIG.MAX_DT);
    STATE.lastFrameAt = now;
    updateStep(dt);
    drawFrame();
    window.requestAnimationFrame(mainLoop);
  }

  function boot() {
    // Initialize personalBest from non-seed entries if present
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
