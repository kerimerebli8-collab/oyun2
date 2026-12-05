    (function () {
      'use strict';
      let W = 960; const GW = 960, H = 540, T = 40, FLOOR = 470, CEIL = 70, HB = 30, VIS = 34, PW = 1600;
      const G = 2600, JUMP = 820, PAD = 1060, ORB = 860, MAXV = 1500;
      const $ = id => document.getElementById(id);
      let QUIET = false, ACT = null;
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const ov = (a1, a2, b1, b2) => a1 < b2 - .5 && a2 > b1 + .5;
      function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
      function hexA(h, a) { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
      function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

      /* ---------------- SAVE ---------------- */
      const MP3S = {"iron":"audio/iron.mp3","outlaw":"audio/outlaw.mp3"};
      const SAVE_KEY = 'neonRunner_v2';
      function defaults() { return { cores: 120, lv: {}, own: { skin: ['cyan'], cost: ['none'], trail: ['line'] }, eq: { skin: 'cyan', cost: 'none', trail: 'line' }, opt: { sfx: true, music: true, shake: true, fx: true, mobile: false }, practice: false, ach: {}, name: 'PLAYER', rk: { start: 0, n: 1, claimed: {}, msg: '' }, lb: {} }; }
      function detectMobile() { try { return !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches && window.matchMedia('(hover:none)').matches); } catch (e) { return false; } }
      function loadSave() { const d = defaults(); try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) { for (const k in d) { if (s[k] !== undefined) d[k] = s[k]; } d.opt = Object.assign(defaults().opt, s.opt || {}); if (!s.opt || s.opt.mobile === undefined) d.opt.mobile = detectMobile(); } else d.opt.mobile = detectMobile(); } catch (e) { d.opt.mobile = detectMobile(); } return d; }
      let save = loadSave();
      function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }
      function lv(i) { if (!save.lv[i]) save.lv[i] = { best: 0, done: false, coins: [0, 0, 0] }; return save.lv[i]; }

      /* ---------------- DATA ---------------- */
      const LEVELS = [
        { n: 'NEON START', bgx: 'neon', d: 1, speed: 360, dur: 32, bpm: 124, key: 45, top: '#1a0b4d', bot: '#3b1a9e', acc: '#00e5ff', haz: '#ff2a6d', shape: 'city' },
        { n: 'CYBER CITY', bgx: 'cyber', d: 2, speed: 390, dur: 36, bpm: 128, key: 47, top: '#031a35', bot: '#0b5f8f', acc: '#38f9d7', haz: '#ff5c8a', shape: 'city' },
        { n: 'SAW MILL', bgx: 'mill', d: 3, speed: 410, dur: 40, bpm: 132, key: 43, top: '#2a1100', bot: '#7a3300', acc: '#ffb703', haz: '#ff3b3b', shape: 'mount' },
        { n: 'GRAVITY', bgx: 'space', d: 4, speed: 430, dur: 44, bpm: 136, key: 50, top: '#190030', bot: '#59009c', acc: '#e07bff', haz: '#ffe14d', shape: 'orb' },
        { n: 'TURBO', d: 5, speed: 450, dur: 48, bpm: 140, key: 45, top: '#002820', bot: '#00805f', acc: '#39ff88', haz: '#ff2fd0', shape: 'city' },
        { n: 'THE VOID', d: 6, speed: 470, dur: 52, bpm: 144, key: 41, top: '#020208', bot: '#171745', acc: '#8f8fff', haz: '#ff4040', shape: 'orb' },
        { n: 'INFERNO', d: 7, speed: 490, dur: 56, bpm: 148, key: 38, top: '#2e0000', bot: '#b31b0a', acc: '#ff9a1f', haz: '#00e5ff', shape: 'mount' },
        { n: 'SINGULARITY', d: 8, speed: 520, dur: 60, bpm: 152, key: 42, top: '#0b0014', bot: '#34104f', acc: '#ff3df0', haz: '#fff04a', shape: 'orb' },
        { n: 'IRON CITY', d: 8, speed: 500, dur: 66, bpm: 92, key: 45, top: '#0a0e18', bot: '#2b3342', acc: '#ffcf70', haz: '#d63a2f', shape: 'skyline', special: true, rain: true, city: true, file: 'iron', seed: 2, lockTxt: 'COMPLETE LEVELS 1-5 TO UNLOCK', reward: { ach: 'iron', cost: 'street', costN: 'STREET LOOK', clear: 'CITY CLEARED!' } },
        { n: 'CRYSTAL CAVE', d: 8, speed: 530, dur: 62, bpm: 100, key: 40, top: '#06102b', bot: '#0f4c6b', acc: '#5ff0ff', haz: '#ff4fd8', shape: 'cave' },
        { n: 'SKY HIGH', d: 9, speed: 540, dur: 64, bpm: 140, key: 48, top: '#1c3f95', bot: '#78c7ff', acc: '#ffffff', haz: '#ff4a4a', shape: 'sky', ground: '#0b1f4a', seed: 1 },
        { n: 'NEON CHAOS', d: 9, speed: 550, dur: 68, bpm: 156, key: 43, top: '#12001f', bot: '#5a0a73', acc: '#3dffb5', haz: '#ff2f9b', shape: 'orb' },
        { n: 'OUTLAW RUN', d: 8, speed: 470, dur: 80, bpm: 90, key: 45, top: '#2b1038', bot: '#ff7a2f', acc: '#ffb054', haz: '#ff4a2a', shape: 'west', special: true, west: true, ground: '#1c0d0c', file: 'outlaw', seed: 3, lockTxt: 'COMPLETE LEVELS 1-8 TO UNLOCK', reward: { ach: 'outlaw', cost: 'outlaw', costN: 'OUTLAW', clear: 'OUTLAW RUN CLEARED!' } },
        { n: 'FROZEN PEAK', bgx: 'ice', d: 8, speed: 540, dur: 64, bpm: 126, key: 44, top: '#061226', bot: '#12396b', acc: '#bff4ff', haz: '#ff5a7a', shape: 'mount', ground: '#071a33', seed: 1 },
        { n: 'TOXIC SWAMP', bgx: 'swamp', d: 9, speed: 550, dur: 66, bpm: 132, key: 38, top: '#04100a', bot: '#0e3a22', acc: '#9dff4a', haz: '#ff4fa0', shape: 'orb', ground: '#06180f', seed: 1 },
        { n: 'DESERT RUINS', bgx: 'desert', d: 9, speed: 560, dur: 68, bpm: 118, key: 43, top: '#2b8fc7', bot: '#ffe3a0', acc: '#ffd166', haz: '#ff3b3b', shape: 'mount', ground: '#3a2410', seed: 0 },
        { n: 'DEEP ABYSS', bgx: 'abyss', d: 9, speed: 570, dur: 70, bpm: 112, key: 40, top: '#0a5a8a', bot: '#02081c', acc: '#4ff0ff', haz: '#ff5ad8', shape: 'orb', ground: '#020a1a', seed: 0 },
        { n: 'HAUNTED NIGHT', bgx: 'haunt', d: 9, speed: 580, dur: 72, bpm: 122, key: 36, top: '#0a0818', bot: '#2a1a40', acc: '#c58bff', haz: '#ff8a2a', shape: 'orb', ground: '#08060f', seed: 0 }
      ];
      const ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 16, 17], SPECIALS = [8, 12];
      const REQ = { 8: [0, 1, 2, 3, 4], 9: [7], 10: [9], 11: [10], 12: [0, 1, 2, 3, 4, 5, 6, 7], 13: [11], 14: [13], 15: [14], 16: [15], 17: [16] };
      function labelOf(i) { const o = ORDER.indexOf(i); return o >= 0 ? String(o + 1) : 'S' + (SPECIALS.indexOf(i) + 1); }
      function nextOf(i) { const o = ORDER.indexOf(i); return (o >= 0 && o + 1 < ORDER.length) ? ORDER[o + 1] : -1; }
      function unlocked(i) { if (i === 0) return true; const r = REQ[i]; if (r) return r.every(function (k) { return lv(k).done; }); return lv(i - 1).done; }
      const SKINS = [
        { id: 'cyan', n: 'NEON CYAN', p: 0, a: '#00e5ff', b: '#0077ff', face: 'eyes', pat: '' },
        { id: 'pink', n: 'HOT PINK', p: 300, a: '#ff6fb0', b: '#b0004f', face: 'happy', pat: 'dots' },
        { id: 'lime', n: 'TOXIC LIME', p: 300, a: '#c6ff4a', b: '#1f9d2b', face: 'angry', pat: 'stripes' },
        { id: 'mint', n: 'MINT', p: 400, a: '#b9ffe0', b: '#2bb59a', face: 'cat', pat: 'dots' },
        { id: 'ice', n: 'FROST', p: 400, a: '#d6f6ff', b: '#3a8fe0', face: 'sleepy', pat: 'stars' },
        { id: 'sunset', n: 'SUNSET', p: 500, a: '#ffb199', b: '#ff0844', face: 'happy', pat: 'stripes' },
        { id: 'ocean', n: 'OCEAN', p: 500, a: '#4facfe', b: '#00467f', face: 'cyclops', pat: 'zig' },
        { id: 'gold', n: 'GOLD RUSH', p: 600, a: '#fff08a', b: '#e09b00', face: 'happy', pat: 'checker' },
        { id: 'violet', n: 'VOID VIOLET', p: 600, a: '#c18bff', b: '#4b1a9c', face: 'robot', pat: 'zig' },
        { id: 'choco', n: 'CHOCOLATE', p: 600, a: '#b9825a', b: '#3e2218', face: 'happy', pat: 'dots' },
        { id: 'pumpkin', n: 'PUMPKIN', p: 600, a: '#ffb347', b: '#b34700', face: 'cyclops', pat: 'stripes' },
        { id: 'galaxy', n: 'GALAXY', p: 700, a: '#7b4fff', b: '#12062e', face: 'eyes', pat: 'stars' },
        { id: 'candy', n: 'CANDY', p: 700, a: '#ff9ff3', b: '#feca57', face: 'happy', pat: 'checker' },
        { id: 'steel', n: 'STEEL', p: 800, a: '#cfd8dc', b: '#455a64', face: 'robot', pat: 'grid' },
        { id: 'sakura', n: 'SAKURA', p: 800, a: '#ffd6e8', b: '#ff7eb6', face: 'sleepy', pat: 'dots' },
        { id: 'fire', n: 'INFERNO', p: 900, a: '#ffd23f', b: '#e8281c', face: 'angry', pat: 'zig' },
        { id: 'obsidian', n: 'OBSIDIAN', p: 900, a: '#3a3a52', b: '#050508', face: 'robot', pat: 'zig' },
        { id: 'emerald', n: 'EMERALD', p: 1000, a: '#7dffa6', b: '#087f23', face: 'cat', pat: 'grid' },
        { id: 'ruby', n: 'RUBY', p: 1000, a: '#ff7b8f', b: '#7a0019', face: 'angry', pat: 'stars' },
        { id: 'ghost', n: 'GHOST', p: 1200, a: '#ffffff', b: '#8fa8d8', face: 'happy', pat: '', alpha: .78 },
        { id: 'rainbow', n: 'PRISM', p: 2000, a: 'rainbow', b: 'rainbow', face: 'happy', pat: 'dots' }
      ];
      const COSTS = [
        { id: 'none', n: 'NO COSTUME', p: 0 }, { id: 'cap', n: 'RED CAP', p: 200 }, { id: 'shades', n: 'COOL SHADES', p: 250 }, { id: 'mustache', n: 'MUSTACHE', p: 250 },
        { id: 'bowtie', n: 'BOW TIE', p: 250 }, { id: 'antenna', n: 'ANTENNA', p: 300 }, { id: 'catears', n: 'CAT EARS', p: 300 }, { id: 'flower', n: 'FLOWER', p: 300 },
        { id: 'ninja', n: 'NINJA BAND', p: 350 }, { id: 'bunny', n: 'BUNNY EARS', p: 400 }, { id: 'horns', n: 'DEVIL HORNS', p: 400 }, { id: 'santa', n: 'SANTA HAT', p: 400 },
        { id: 'halo', n: 'HALO', p: 450 }, { id: 'chef', n: 'CHEF HAT', p: 450 }, { id: 'phones', n: 'HEADPHONES', p: 500 }, { id: 'hero', n: 'HERO MASK', p: 500 },
        { id: 'cowboy', n: 'COWBOY HAT', p: 550 }, { id: 'pirate', n: 'PIRATE', p: 600 }, { id: 'tophat', n: 'TOP HAT', p: 600 }, { id: 'viking', n: 'VIKING', p: 650 },
        { id: 'crown', n: 'ROYAL CROWN', p: 700 }, { id: 'wizard', n: 'WIZARD HAT', p: 800 }, { id: 'street', n: 'STREET LOOK', p: -1 }, { id: 'outlaw', n: 'OUTLAW', p: -1 }
      ];
      const TRAILS = [
        { id: 'line', n: 'CLASSIC', p: 0 }, { id: 'smoke', n: 'SMOKE', p: 200 }, { id: 'flame', n: 'FLAMES', p: 250 }, { id: 'ice', n: 'ICE', p: 300 }, { id: 'matrix', n: 'MATRIX', p: 300 },
        { id: 'petals', n: 'PETALS', p: 350 }, { id: 'stars', n: 'STARS', p: 400 }, { id: 'bubbles', n: 'BUBBLES', p: 400 }, { id: 'hearts', n: 'HEARTS', p: 450 }, { id: 'confetti', n: 'CONFETTI', p: 500 },
        { id: 'lightning', n: 'LIGHTNING', p: 550 }, { id: 'rainbow', n: 'RAINBOW', p: 600 }, { id: 'void', n: 'VOID', p: 700 }, { id: 'gold', n: 'GOLD DUST', p: 800 }
      ];
      const CAT = { skin: SKINS, cost: COSTS, trail: TRAILS };
      const skinById = id => SKINS.find(s => s.id === id) || SKINS[0];

      /* ---------------- AUDIO ---------------- */
      const CHORDS = { m: [0, 3, 7], M: [0, 4, 7], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
      const DRUMS = {
        rock: { k: [0, 8, 10], s: [4, 12], g: [], h: [0, 2, 4, 6, 8, 10, 12, 14], o: [] },
        four: { k: [0, 4, 8, 12], s: [4, 12], g: [], h: [0, 2, 4, 6, 8, 10, 12, 14], o: [2, 6, 10, 14] },
        brk: { k: [0, 3, 8, 11, 14], s: [4, 12], g: [7, 15], h: [0, 2, 4, 6, 8, 10, 12, 14], o: [] },
        half: { k: [0, 10], s: [8], g: [], h: [0, 2, 4, 6, 8, 10, 12, 14], o: [] },
        march: { k: [0, 6, 8], s: [4, 12, 14, 15], g: [], h: [], o: [] },
        calm: { k: [0], s: [], g: [], h: [4, 12], o: [] }
      };
      const MUS = [
        { drums: 'rock', bass: 'eighths', piano: 'chords', pad: 1, lead: 1, prog: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M']] },
        { drums: 'four', bass: 'syncop', piano: 'arp', pad: 1, lead: 1, prog: [[0, 'm7'], [-2, 'M7'], [-4, 'M7'], [-5, 'm7']] },
        { drums: 'brk', bass: 'syncop', piano: 'chords', pad: 0, stab: 1, lead: 1, prog: [[0, 'm'], [-2, 'M'], [0, 'm'], [-4, 'M']] },
        { drums: 'half', bass: 'long', piano: 'sparse', pad: 1, lead: 1, prog: [[0, 'm7'], [-4, 'M7'], [-7, 'M'], [-5, 'm7']] },
        { drums: 'four', bass: 'octave', piano: 'arp', pad: 1, lead: 1, prog: [[0, 'm'], [3, 'M'], [-2, 'M'], [-4, 'M']] },
        { drums: 'half', bass: 'long', piano: 'sparse', pad: 1, lead: 0, prog: [[0, 'm'], [-1, 'M'], [0, 'm'], [-2, 'M']] },
        { drums: 'brk', bass: 'syncop', piano: 'chords', pad: 1, stab: 1, lead: 1, prog: [[0, 'm'], [-4, 'M'], [-2, 'M'], [0, 'm']] },
        { drums: 'four', bass: 'octave', piano: 'arp', pad: 1, lead: 1, prog: [[0, 'm7'], [-4, 'M7'], [3, 'M7'], [-2, 'M']] },
        { drums: 'march', bass: 'long', piano: 'ost', pad: 1, lead: 'harm', prog: [[0, 'm'], [-5, 'M'], [0, 'm'], [-7, 'm']] },
        { drums: 'half', bass: 'long', piano: 'sparse', pad: 1, lead: 1, prog: [[0, 'm7'], [-2, 'M7'], [-4, 'M7'], [-5, 'm7']] },
        { drums: 'four', bass: 'octave', piano: 'arp', pad: 1, lead: 1, prog: [[0, 'M7'], [-3, 'M7'], [-5, 'M'], [-7, 'M7']] },
        { drums: 'brk', bass: 'syncop', piano: 'chords', pad: 1, stab: 1, lead: 1, prog: [[0, 'm'], [-2, 'M'], [-4, 'M'], [-5, 'm']] },
        { drums: 'calm', bass: 'long', piano: 'sparse', pad: 0, lead: 0, prog: [[0, 'm']] },
        { drums: 'half', bass: 'long', piano: 'arp', pad: 1, lead: 1, prog: [[0, 'M7'], [-5, 'M7'], [-3, 'm7'], [-7, 'M']] },
        { drums: 'brk', bass: 'syncop', piano: 'sparse', pad: 1, stab: 1, lead: 1, prog: [[0, 'm'], [-1, 'M'], [-5, 'M'], [-2, 'm']] },
        { drums: 'rock', bass: 'eighths', piano: 'ost', pad: 1, lead: 'harm', prog: [[0, 'm'], [-2, 'M'], [-4, 'M'], [0, 'm']] },
        { drums: 'half', bass: 'long', piano: 'sparse', pad: 1, lead: 0, prog: [[0, 'm7'], [-2, 'M7'], [-5, 'm7'], [-3, 'M7']] },
        { drums: 'brk', bass: 'octave', piano: 'chords', pad: 1, stab: 1, lead: 'harm', prog: [[0, 'm'], [-4, 'M'], [-5, 'M'], [-7, 'm']] }
      ];
      const MENU_MUS = { bpm: 84, key: 45, drums: 'calm', bass: 'long', piano: 'arp', pad: 1, lead: 0, prog: [[0, 'm7'], [-4, 'M7'], [3, 'M7'], [-2, 'M']] };
      LEVELS.forEach(function (L, i) { Object.assign(L, MUS[i]); });
      const RACE_IDX = 18;
      LEVELS.push({ n: 'RACE', bgx: 'neon', d: 4, speed: 440, dur: 40, seed: 1, bpm: 124, key: 45, top: '#1a0b4d', bot: '#3b1a9e', acc: '#00e5ff', haz: '#ff2a6d', shape: 'city' });
      const Aud = {
        bufs: {}, loadKey: null, curKey: null, ctx: null, mg: null, nb: null, comp: null, conv: null, mb: null, cfg: null, step: 0, next: 0, timer: null, bpm: 128, key: 45, on: false, vol: 1, pt0: 0,
        init() {
          if (this.ctx) return; try {
            const A = window.AudioContext || window.webkitAudioContext; const c = this.ctx = new A(); this.mg = c.createGain(); this.mg.gain.value = .55; this.mg.connect(c.destination);
            const n = c.createBuffer(1, c.sampleRate * .5 | 0, c.sampleRate); const d = n.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1; this.nb = n;
            this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -16; this.comp.ratio.value = 3; this.comp.connect(this.mg);
            const len = c.sampleRate * 2 | 0, buf = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const dd = buf.getChannelData(ch); for (let i = 0; i < len; i++)dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
            this.conv = c.createConvolver(); this.conv.buffer = buf; this.conv.connect(this.comp);
          } catch (e) { this.ctx = null; }
        },
        resumeCtx() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); if (this.fileOn && this.el && this.el.paused && this.failed) { const pr = this.el.play(); if (pr && pr.catch) pr.catch(function () { }); } },
        suspend() { if (this.el && this.fileOn && !this.el.paused) this.el.pause(); if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); },
        midi(n) { return 440 * Math.pow(2, (n - 69) / 12); },
        tone(f, dur, type, vol, to, when) { if (!this.ctx) return; const c = this.ctx, t = when || c.currentTime; const o = c.createOscillator(), g = c.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(this.mg); o.start(t); o.stop(t + dur + .03); },
        noise(dur, vol, when, rate) { if (!this.ctx || !this.nb) return; const c = this.ctx, t = when || c.currentTime; const s = c.createBufferSource(); s.buffer = this.nb; s.playbackRate.value = rate || 1; const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(g); g.connect(this.mg); s.start(t); s.stop(t + dur + .03); },
        sfx(n) {
          if (!save.opt.sfx || !this.ctx) return; const T_ = this.tone.bind(this), now = this.ctx.currentTime;
          switch (n) {
            case 'jump': T_(330, .12, 'square', .05, 660); break;
            case 'pad': T_(300, .25, 'sine', .15, 1100); break;
            case 'orb': T_(500, .16, 'triangle', .15, 1000); break;
            case 'shard': T_(1200, .06, 'square', .025, 1800); break;
            case 'coin': T_(880, .1, 'square', .08); T_(1320, .25, 'square', .08, 0, now + .09); break;
            case 'die': this.noise(.45, .3, 0, .6); T_(220, .4, 'sawtooth', .16, 40); break;
            case 'win': [0, 4, 7, 12, 16].forEach(function (s, i) { T_(Aud.midi(60 + s), .3, 'triangle', .12, 0, now + i * .09); }); break;
            case 'click': T_(600, .05, 'square', .05); break;
            case 'buy': T_(700, .08, 'square', .09); T_(1000, .2, 'square', .09, 0, now + .08); break;
            case 'no': T_(150, .2, 'sawtooth', .09, 100); break;
            case 'warn': T_(900, .08, 'square', .07); T_(900, .08, 'square', .07, 0, now + .14); break;
            case 'portal': T_(200, .3, 'sawtooth', .09, 800); break;
          }
        },
        /* ---- music instruments ---- */
        mnoise(t, dur, vol, ft, fr, q) { const c = this.ctx, s = c.createBufferSource(); s.buffer = this.nb; const f = c.createBiquadFilter(); f.type = ft; f.frequency.value = fr; f.Q.value = q || 1; const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(this.mb); s.start(t); s.stop(t + dur + .02); },
        mosc(type, f, t, dur, vol, to) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(this.mb); o.start(t); o.stop(t + dur + .02); },
        kick(t, v) { this.mosc('sine', 150, t, .4, v, 42); this.mnoise(t, .02, v * .35, 'highpass', 2500, .7); },
        snare(t, v) { this.mnoise(t, .2, v, 'bandpass', 1900, .7); this.mosc('triangle', 190, t, .12, v * .45, 110); },
        hat(t, v, op) { this.mnoise(t, op ? .2 : .05, v, 'highpass', 7500, .7); },
        bass(f, t, d, v) { const c = this.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.Q.value = 3; fl.frequency.setValueAtTime(1100, t); fl.frequency.exponentialRampToValueAtTime(180, t + .2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(fl); fl.connect(g); g.connect(this.mb); o.start(t); o.stop(t + d + .02); this.mosc('sine', f, t, d, v * .9); },
        piano(f, t, d, v) {
          const c = this.ctx, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(v * .35, t + .22); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(this.mb);
          [[1, 1], [2, .4], [3, .2], [4, .1], [5, .05]].forEach(function (h) { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = f * h[0] * (1 + (Math.random() - .5) * .0006); og.gain.value = h[1]; o.connect(og); og.connect(g); o.start(t); o.stop(t + d + .02); });
        },
        pad(fs, t, d, v) {
          const c = this.ctx, fl = c.createBiquadFilter(), g = c.createGain(); fl.type = 'lowpass'; fl.frequency.value = 1000; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .7); g.gain.setValueAtTime(v, t + d - .5); g.gain.linearRampToValueAtTime(0, t + d + .3); fl.connect(g); g.connect(this.mb);
          fs.forEach(function (f) { [-7, 7].forEach(function (dt) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + d + .35); }); });
        },
        pluck(f, t, d, v) { const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2; fl.type = 'lowpass'; fl.frequency.setValueAtTime(3200, t); fl.frequency.exponentialRampToValueAtTime(500, t + .25); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(this.mb); o.start(t); o2.start(t); o.stop(t + d + .02); o2.stop(t + d + .02); },
        string(f, t, d, v) { const c = this.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(), lf = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; lf.frequency.value = 5.5; lg.gain.value = 9; lf.connect(lg); lg.connect(o.detune); fl.type = 'lowpass'; fl.frequency.value = 2200; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .12); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); o.connect(fl); fl.connect(g); g.connect(this.mb); o.start(t); lf.start(t); o.stop(t + d + .02); lf.stop(t + d + .02); },
        startMusic(cfg, vol) {
          this.stopMusic(); if (!this.ctx || !save.opt.music) return; if (cfg.file) return this.playFile(cfg.file); const c = this.ctx; this.cfg = cfg; this.bpm = cfg.bpm; this.key = cfg.key;
          const mb = c.createGain(); mb.gain.value = (vol || 1) * .9; mb.connect(this.comp); const rv = c.createGain(); rv.gain.value = .3; mb.connect(rv); rv.connect(this.conv); this.mb = mb;
          this.step = 0; this.next = c.currentTime + .1; this.pt0 = performance.now() / 1000 + .1; this.on = true; const self = this; this.timer = setInterval(function () { self.tick(); }, 30); this.tick();
        },
        loadFile(key) {
          if (!this.ctx || !key || this.bufs[key] || this.loadKey === key) return; this.loadKey = key; this.failed = false; const self = this;
          const bad = function () { self.loadKey = null; self.failed = true; if (self.fileOn && self.curKey === key) self.playEl(); };
          if (location.protocol === 'file:') { bad(); return; }
          try {
            const ok = function (buf) { for (const k in self.bufs) delete self.bufs[k]; self.bufs[key] = buf; self.loadKey = null; if (self.fileOn && self.curKey === key && !self.src) self.startSrc(); };
            fetch(MP3S[key]).then(function (res) { if (!res.ok) throw new Error('Audio request failed: ' + res.status); return res.arrayBuffer(); }).then(function (buf) {
              const pr = self.ctx.decodeAudioData(buf, ok, bad); if (pr && pr.catch) pr.catch(bad);
            }).catch(bad);
          } catch (e) { bad(); }
        },
        playFile(key) {
          const c = this.ctx; this.fileOn = true; this.curKey = key; this.pk = .01; this.pl = 0;
          if (!this.an) { this.an = c.createAnalyser(); this.an.fftSize = 256; this.fb = new Uint8Array(this.an.frequencyBinCount); this.an.connect(this.mg); }
          if (this.bufs[key]) this.startSrc(); else if (this.failed) this.playEl(); else this.loadFile(key);
        },
        startSrc() { const c = this.ctx; if (this.src) { try { this.src.stop(); } catch (e) { } } const s = c.createBufferSource(); s.buffer = this.bufs[this.curKey]; s.connect(this.an); s.start(0); this.src = s; },
        playEl() { if (!this.el || this.elKey !== this.curKey) { if (this.el) this.el.pause(); this.el = new Audio(); this.el.src = MP3S[this.curKey]; this.elKey = this.curKey; } try { this.el.currentTime = 0; } catch (e) { } const pr = this.el.play(); if (pr && pr.catch) pr.catch(function () { }); },
        pulseLevel() { if (!this.an) return 0; this.an.getByteFrequencyData(this.fb); let e = 0; for (let i = 1; i < 7; i++)e += this.fb[i]; e /= 6 * 255; this.pk = Math.max(e, this.pk * .996); const r = this.pk > .02 ? e / this.pk : 0; const v = Math.max(0, Math.min(1, (r - .72) / .28)); this.pl = Math.max(v * v, this.pl * .86); return this.pl; },
        stopMusic() {
          this.fileOn = false; if (this.src) { try { this.src.stop(); } catch (e) { } this.src = null; } if (this.el && !this.el.paused) this.el.pause(); this.on = false; if (this.timer) { clearInterval(this.timer); this.timer = null; }
          if (this.mb && this.ctx) { const m = this.mb, c = this.ctx; try { m.gain.cancelScheduledValues(c.currentTime); m.gain.setValueAtTime(m.gain.value, c.currentTime); m.gain.linearRampToValueAtTime(0, c.currentTime + .12); } catch (e) { } setTimeout(function () { try { m.disconnect(); } catch (e) { } }, 500); this.mb = null; }
        },
        tick() { if (!this.ctx || !this.on || !this.mb) return; const sd = 60 / this.bpm / 4; while (this.next < this.ctx.currentTime + .15) { this.playStep(this.step, this.next, sd); this.next += sd; this.step++; } },
        playStep(s, t, sd) {
          const cf = this.cfg, n = cf.prog.length, bar = ((s >> 4) % n), i = s & 15, pr = cf.prog[bar], root = this.key + pr[0], ch = CHORDS[pr[1]], mi = this.midi.bind(this), D = DRUMS[cf.drums], minor = pr[1].charAt(0) === 'm';
          if (D.k.indexOf(i) >= 0) this.kick(t, .6);
          if (D.s.indexOf(i) >= 0) this.snare(t, .3);
          if (D.g.indexOf(i) >= 0) this.snare(t, .09);
          if (bar === n - 1 && i >= 13 && cf.drums !== 'calm' && cf.drums !== 'march') this.snare(t, .12 + (i - 13) * .05);
          if (D.o.indexOf(i) >= 0) this.hat(t, .07, true); else if (D.h.indexOf(i) >= 0) this.hat(t, i % 4 === 0 ? .09 : .055, false);
          const b = cf.bass;
          if (b === 'eighths' && i % 2 === 0) this.bass(mi(root - 12), t, sd * 1.8, .2);
          else if (b === 'syncop' && [0, 3, 6, 8, 11, 14].indexOf(i) >= 0) this.bass(mi(root - 12), t, sd * 2.2, .22);
          else if (b === 'octave' && i % 2 === 0) this.bass(mi(root - 12 + (i % 8 === 6 ? 12 : 0)), t, sd * 1.7, .2);
          else if (b === 'long' && (i === 0 || i === 8)) this.bass(mi(root - 12), t, sd * 7, .22);
          const pn = cf.piano;
          if (pn === 'chords' && (i === 0 || i === 6 || i === 10)) { for (let k = 0; k < 3; k++)this.piano(mi(root + 12 + ch[k]), t, sd * 3.5, .045); }
          else if (pn === 'arp' && i % 2 === 0) { const sq = [0, 1, 2, 3, 2, 1], nt = ch[sq[(i >> 1) % 6] % ch.length]; this.piano(mi(root + 24 + nt - (nt > 7 ? 12 : 0)), t, sd * 3, .06); }
          else if (pn === 'sparse' && (i === 0 || i === 8)) { for (let k = 0; k < ch.length; k++)this.piano(mi(root + 24 + ch[k]), t + k * .03, sd * 7, .045); }
          else if (pn === 'ost' && i % 2 === 0) { const idx = i >> 1, sq = [0, 7, 12, 7, 0, 7, 12, (minor ? 11 : 10)]; this.piano(mi(root + 12 + sq[idx]), t, sd * 3.5, .075); }
          if (i === 0 && cf.pad) this.pad(ch.map(function (x) { return mi(root + 12 + x); }), t, sd * 16, .04);
          if (cf.stab && [0, 6, 8, 14].indexOf(i) >= 0) { [0, 7, 12].forEach(function (x) { Aud.pluck(mi(root + 12 + x), t, sd * 1.5, .05); }); }
          if (cf.lead) {
            const harm = cf.lead === 'harm';
            const sc = harm ? [0, 2, 3, 5, 7, 8, 11, 12] : (minor ? [0, 3, 5, 7, 10, 12] : [0, 2, 4, 7, 9, 12]);
            const RM = harm ? [[0, 8], [0, 6, 8, 12], [0, 4, 8], [0, 6, 12]] : [[0, 3, 6, 10, 12, 14], [0, 2, 6, 8, 11, 14], [0, 4, 6, 10, 12], [0, 3, 6, 8, 10, 14]];
            const rm = RM[bar % RM.length], k = rm.indexOf(i);
            if (k >= 0) {
              const nt = root + 12 + sc[(k * 5 + bar * 3) % sc.length] + (k % 3 === 2 ? 12 : 0);
              if (harm) this.string(mi(nt), t, sd * 5, .05); else this.pluck(mi(nt), t, sd * 2.5, .04);
            }
          }
        },
        beat() { return ((performance.now() / 1000 - this.pt0) * this.bpm / 60); }
      };

      /* ---------------- PARTICLES ---------------- */
      const parts = [];
      function spawn(x, y, vx, vy, life, size, color, g, ring) { if (QUIET || !save.opt.fx || parts.length > 450) return; parts.push({ x: x, y: y, vx: vx, vy: vy, l: life, m: life, s: size, c: color, g: g || 0, ring: !!ring }); }
      function burst(x, y, color, n, speed, size) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = speed * (.3 + Math.random() * .7); spawn(x, y, Math.cos(a) * s, Math.sin(a) * s, .5 + Math.random() * .5, size || 7, color, 900); } }
      function updateParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } }
      function drawParts() { for (const p of parts) { const a = p.l / p.m; if (p.ring) { ctx.strokeStyle = p.c; ctx.globalAlpha = a; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1.6 - a) * 2, 0, 6.283); ctx.stroke(); } else { ctx.globalAlpha = Math.min(1, a * 1.5); ctx.fillStyle = p.c; const s = p.s * (.4 + .6 * a); ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s); } } ctx.globalAlpha = 1; }

      /* ---------------- LEVEL GENERATOR ---------------- */
      const cache = {};
      function getLevel(i) { return cache[i] || (cache[i] = genLevel(i)); }
      function genLevel(i) {
        const L = LEVELS[i], d = L.d, rnd = rng(777 + i * 131 + (L.seed || 0) * 7919);
        const O = { spikes: [], blocks: [], pads: [], orbs: [], saws: [], trig: [], ports: [], coins: [], shards: [], holes: [], end: 0, bg: null };
        const len = Math.round(L.speed * L.dur / T);
        let c = 14, mul = 1, side = 'floor', last = '', coinIdx = 0, speedLeft = 0;
        const thr = [.22, .5, .8].map(f => Math.floor(len * f));
        const sp = () => L.speed * mul, J = () => sp() * .63 / T;
        const wmax = () => Math.max(1, Math.floor((.365 * sp() - 8) / T));
        const pitMax = () => Math.max(2, Math.floor((.63 * sp() - 112) / T));
        const rest = () => Math.ceil(J() * .62) + Math.floor(rnd() * (Math.max(0, 5 - d * .7) + 1));
        const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
        const rowY = r => side === 'floor' ? FLOOR - T * (r + 1) : CEIL + T * r;
        const spike = (cc, r) => O.spikes.push({ x: cc * T, y: rowY(r || 0), dn: side === 'ceil' });
        const block = (cc, r, w, h) => O.blocks.push({ x: cc * T, w: w * T, h: h * T, y: side === 'floor' ? FLOOR - T * (r + h) : CEIL + T * r });
        const shard = (x, y) => O.shards.push({ x: x, y: y, u: false });
        const baseY = () => side === 'floor' ? FLOOR - 20 : CEIL + 20;
        const dir = () => side === 'floor' ? -1 : 1;
        const arc = (c0, c1, hh, n) => { n = n || 5; for (let k = 0; k < n; k++) { const u = (k + .5) / n; shard((c0 + (c1 - c0) * u) * T, baseY() + dir() * 4 * hh * u * (1 - u)); } };
        const topY = h => side === 'floor' ? FLOOR - T * h - 22 : CEIL + T * h + 22;
        const P = {
          spikes() { const w = R(1, wmax()); for (let k = 0; k < w; k++)spike(c + k); arc(c - 2.5, c + w + 1.5, 108); c += w; },
          block() {
            c += Math.ceil(sp() * .2 / T); const h = R(1, 2), w = R(d >= 4 ? 3 : 2, 4); block(c, 0, w, h); for (let k = 0; k < w; k += 2)shard((c + k + .5) * T, topY(h)); c += w;
            if (d >= 2 && rnd() < .55) { c += Math.max(3, Math.ceil(sp() * .5 / T)); const sw = Math.min(2, wmax()); for (let k = 0; k < sw; k++)spike(c + k); arc(c - 3, c + sw + 1, 120); c += sw; } c += 2;
          },
          stairs() {
            c += Math.ceil(sp() * .2 / T); const w = Math.max(3, Math.ceil(sp() * .22 / T)); block(c, 0, w, 1); block(c + w, 0, w, 2); shard((c + w / 2) * T, topY(1)); shard((c + w + w / 2) * T, topY(2)); c += 2 * w;
            if (d >= 3 && rnd() < .5) { c += Math.max(3, Math.ceil(sp() * .58 / T)); spike(c); c += 1; } c += 2;
          },
          pit() { if (side !== 'floor') return P.spikes(); const w = R(2, pitMax()); O.holes.push({ a: c * T, b: (c + w) * T }); arc(c - 2, c + w + 1.5, 100); c += w; },
          pad() { const wp = Math.max(2, Math.min(Math.floor((.755 * sp() - 102) / T), 3 + Math.ceil(d / 2))); O.pads.push({ x: c * T, y: rowY(0), dn: side === 'ceil' }); const f = c + 2; for (let k = 0; k < wp; k++)spike(f + k); arc(c, f + wp + 1, 190, 6); c = f + wp; },
          orbGap() {
            if (side !== 'floor') return P.spikes(); const extra = 1 + (d >= 6 ? 1 : 0); let w;
            if (rnd() < .5) { w = wmax() + extra; for (let k = 0; k < w; k++)spike(c + k); } else { w = pitMax() + extra; O.holes.push({ a: c * T, b: (c + w) * T }); }
            O.orbs.push({ x: (c + w / 2) * T, y: FLOOR - 95, u: false }); arc(c - 2, c + w + 1.5, 120, 7); c += w + 2;
          },
          saw() { if (side !== 'floor') return P.spikes(); O.saws.push({ x: (c + 1) * T, y: FLOOR - 26, mv: null }); arc(c - 2, c + 4, 108); c += 2; },
          movingSaw() { if (side !== 'floor') return P.spikes(); O.saws.push({ x: (c + 1) * T, y: FLOOR - 26, mv: { amp: 112, per: 1.5, ph: rnd() * 6.28 } }); for (let k = -1; k < 4; k += 2)shard((c + k) * T, FLOOR - 24); c += 2; },
          msl() {
            if (side !== 'floor') return P.spikes(); const nn = L.special ? R(1, 2) : (d >= 5 ? R(1, 3) : 1); const travel = (GW - 260 + 60) / (sp() + 480);
            const len = Math.ceil((sp() * (.55 + travel + (nn - 1) * 1.0) + 130) / T);
            for (let k = 0; k < nn; k++) { const hi = rnd() < .5; O.trig.push({ x: (c + k * Math.ceil(sp() * 1.0 / T)) * T, y: hi ? FLOOR - 62 : FLOOR - 18, u: false }); }
            for (let j = 2; j < len - 2; j += 3)shard((c + j) * T, FLOOR - 24); c += len;
          },
          combo() { const n = R(2, 3 + (d > 5 ? 1 : 0)); for (let k = 0; k < n; k++) { const w = R(1, Math.min(wmax(), 3)); for (let j = 0; j < w; j++)spike(c + j); c += w; if (k < n - 1) c += Math.ceil(J() * .62) + R(0, 1); } },
          flip() {
            O.ports.push({ x: c * T, type: 'g', to: -1, u: false }); c += Math.ceil(.75 * sp() / T) + 1; side = 'ceil';
            const n = R(2, 3 + (d > 5 ? 1 : 0)); const names = ['spikes', 'block', 'stairs', 'pad', 'spikes'];
            for (let k = 0; k < n; k++) { P[names[R(0, names.length - 1)]](); c += rest(); }
            O.ports.push({ x: c * T, type: 'g', to: 1, u: false }); c += Math.ceil(.75 * sp() / T) + 1; side = 'floor';
          },
          speed() { mul = 1.25; O.ports.push({ x: c * T, type: 's', mul: 1.25, u: false }); c += 3; speedLeft = R(3, 5); }
        };
        const pool = []; const add = (n, w, m) => { if (d >= m) for (let k = 0; k < w; k++)pool.push(n); };
        add('spikes', 6, 1); add('block', 3, 1); add('pit', 3, 1); add('pad', 2, 1); add('stairs', 2, 2); add('orbGap', 2, 2); add('msl', 2, 2);
        add('saw', 2, 3); add('combo', d, 3); add('flip', 2, 4); add('movingSaw', 2, 5); add('speed', 1, 5);
        while (c < len) {
          let n, guard = 0;
          do { n = pool[R(0, pool.length - 1)]; guard++; } while (guard < 50 && ((n === last && n !== 'spikes') || (n === 'speed' && mul !== 1) || (n === 'flip' && mul !== 1)));
          const c0 = c; P[n](); last = n;
          if (coinIdx < 3 && c >= thr[coinIdx] && n !== 'msl' && n !== 'flip' && n !== 'speed') { O.coins.push({ x: (c0 + c) / 2 * T + T * .5, y: side === 'floor' ? FLOOR - 112 : CEIL + 112, i: coinIdx, u: false }); coinIdx++; }
          c += rest();
          if (mul !== 1) { speedLeft--; if (speedLeft <= 0) { O.ports.push({ x: c * T, type: 's', mul: 1, u: false }); mul = 1; c += 3; } }
        }
        while (coinIdx < 3) { O.coins.push({ x: (c - 6 - coinIdx * 4) * T, y: FLOOR - 112, i: coinIdx, u: false }); coinIdx++; }
        c += 14; O.end = c * T;
        const br = rng(4242 + i * 17);
        const mk = (n, hmin, hmax, wmin, wmax) => { const a = []; for (let k = 0; k < n; k++)a.push({ x: br() * PW, w: wmin + br() * (wmax - wmin), h: hmin + br() * (hmax - hmin), k: Math.floor(br() * 7) }); return a; };
        O.bg = { far: mk(16, 90, 260, 60, 130), near: mk(14, 50, 150, 50, 110), fore: mk(10, 40, 130, 30, 60).map(function (q, ix) { q.k = (ix === 0 || ix === 5) ? 0 : (q.k === 0 ? 1 : q.k); return q; }), stars: Array.from({ length: 70 }, () => ({ x: br() * PW, y: br() * (FLOOR - 60), s: 1 + br() * 2, p: br() * 6 })) };
        return O;
      }
      function supported(holes, x0, x1) { for (const h of holes) { if (h.a > x1) break; if (h.a <= x0 && h.b >= x1) return false; } return true; }
      function sawY(s, t) { return s.mv ? s.y - s.mv.amp * (.5 - .5 * Math.cos(6.283 * t / s.mv.per + s.mv.ph)) : s.y; }

      /* ---------------- STATE ---------------- */
      const cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
      let RES = 1;
      const S = { mode: 'menu', lvl: 0, O: null, t: 0, att: 1, deadT: 0, winT: 0, shake: 0, flash: 0, run: null, cp: null, nextCp: 8, practice: false, camX: 0, warns: [], msl: [], trailT: 0, demo: 0, pulse: 0, shown: false };
      const P = { x: 60, y: FLOOR - HB, vy: 0, g: 1, mul: 1, rot: 0, grd: true, coy: 0, jb: 0, padCd: 0, held: false };
      let hudLast = -1;

      function fit() {
        const mob = !!save.opt.mobile, portrait = innerHeight > innerWidth, rot = mob && portrait; document.documentElement.classList.toggle('mobile', mob);
        const vw = rot ? innerHeight : innerWidth, vh = rot ? innerWidth : innerHeight;
        W = Math.max(GW, Math.min(1440, Math.round(H * vw / Math.max(1, vh) / 2) * 2));
        const sc = Math.min(vw / W, vh / H), tf = rot ? 'translate(-50%,-50%) rotate(90deg) scale(' + sc + ')' : 'translate(-50%,-50%) scale(' + sc + ')';
        stage.style.width = W + 'px'; cv.style.width = W + 'px'; stage.style.transform = tf;
        RES = 4;
        cv.width = Math.round(W * RES); cv.height = Math.round(H * RES);
        ctx.imageSmoothingEnabled = false;
        const h = $('hintTxt'); if (h) h.innerHTML = mob ? 'TAP ANYWHERE = JUMP (HOLD TO KEEP JUMPING)' : 'SPACE / CLICK / TAP = JUMP &nbsp;&nbsp; ESC = PAUSE';
      }
      function tryFS() { try { const e = document.documentElement; if (!document.fullscreenElement && e.requestFullscreen) { const pr = e.requestFullscreen(); if (pr && pr.catch) pr.catch(function () { }); } if (screen.orientation && screen.orientation.lock) { const q = screen.orientation.lock('landscape'); if (q && q.catch) q.catch(function () { }); } } catch (e) { } }

      function startRun() {
        const O = S.O, L = LEVELS[S.lvl];
        S.mode = 'play'; S.deadT = 0; S.warns = []; S.msl = []; parts.length = 0; S.shown = false; if (!S.race) S.t = 0;
        const cp = S.practice ? S.cp : null;
        if (!cp) { S.cp = null; S.nextCp = 8; for (const k of ['orbs', 'ports', 'shards', 'coins', 'trig']) for (const o of O[k]) o.u = false; S.run = { coins: [0, 0, 0], shards: 0 }; P.x = 60; P.y = FLOOR - HB; P.g = 1; P.mul = 1; P.grd = true; }
        else { if (!S.race) S.t = cp.t || 0; for (const k of ['orbs', 'ports', 'shards', 'coins', 'trig']) for (const o of O[k]) if (o.x > cp.x) o.u = false; P.x = cp.x; P.y = cp.y; P.g = cp.g; P.mul = cp.mul; P.grd = false; }
        P.vy = 0; P.rot = 0; P.jb = 0; P.padCd = 0; P.coy = 0;
        if (!S.race) Aud.startMusic(L, 1);
        hudLast = -1;
      }
      function openLevel(i) {
        levelPage = Math.max(0, PAGES.findIndex(function (pg) { return pg.indexOf(i) >= 0; }));
        if (save.opt.mobile) tryFS();
        S.lvl = i; S.O = getLevel(i); S.att = 1; S.cp = null; S.practice = !!save.practice; S.t = 0;
        hideScreens(); $('hud').classList.add('on');
        const L = LEVELS[i]; $('lvName').textContent = labelOf(i) + '. ' + L.n;
        if (L.file) Aud.loadFile(L.file);
        $('practiceTag').style.display = S.practice ? 'block' : 'none';
        document.documentElement.style.setProperty('--c1', L.acc);
        $('barBest').style.left = lv(i).best + '%';
        startRun();
      }

      /* ---------------- PHYSICS ---------------- */
      function die() {
        if (QUIET) { if (ACT) ACT.dead = true; return; }
        if (S.mode !== 'play') return;
        S.mode = 'dead'; S.deadT = 0;
        const pct = Math.floor(Math.min(100, P.x / S.O.end * 100));
        if (!S.practice) { const r = lv(S.lvl); if (pct > r.best) r.best = pct; }
        const sk = skinById(save.eq.skin);
        const col = sk.a === 'rainbow' ? '#ff7bd5' : sk.a;
        burst(P.x + HB / 2, P.y + HB / 2, col, 26, 420, 9); burst(P.x + HB / 2, P.y + HB / 2, '#fff', 10, 300, 6);
        spawn(P.x + HB / 2, P.y + HB / 2, 0, 0, .5, 40, col, 0, true);
        S.shake = 16; S.flash = .35; Aud.sfx('die'); if (!S.race) Aud.stopMusic(); persist();
      }
      function phys(h) {
        const O = S.O, L = LEVELS[S.lvl], p = P, win = !QUIET && S.mode === 'win';
        const sp = L.speed * p.mul;
        p.jb = Math.max(0, p.jb - h); p.padCd = Math.max(0, p.padCd - h);
        if (p.grd) p.coy = .07; else p.coy -= h;
        if (!win && (p.grd || p.coy > 0) && (p.held || p.jb > 0)) {
          p.vy = -p.g * JUMP; p.grd = false; p.coy = 0; p.jb = 0; SFX('jump');
          for (let i = 0; i < 3; i++)spawn(p.x + HB / 2, p.g === 1 ? p.y + HB : p.y, (Math.random() - .5) * 120 - 80, -p.g * Math.random() * 60, .3, 6, '#fff');
        }
        p.vy += p.g * G * h; if (p.vy > MAXV) p.vy = MAXV; if (p.vy < -MAXV) p.vy = -MAXV;
        const prevT = p.y, prevB = p.y + HB; p.y += p.vy * h;
        let grd = false;
        const sup = supported(O.holes, p.x, p.x + HB);
        if (p.g === 1) {
          if (p.y < CEIL) { p.y = CEIL; if (p.vy < 0) p.vy = 0; }
          if (sup && p.y + HB >= FLOOR && prevB <= FLOOR + .5) { p.y = FLOOR - HB; p.vy = 0; grd = true; }
          else if (sup && p.y + HB > FLOOR + 8 && !win) { die(); return; }
          if (p.y > FLOOR + 80 && !win) { die(); return; }
        } else {
          if (p.y <= CEIL) { p.y = CEIL; p.vy = 0; grd = true; }
          if (p.y + HB > FLOOR && sup) { p.y = FLOOR - HB; if (p.vy > 0) p.vy = 0; }
        }
        for (const b of O.blocks) {
          if (b.x > p.x + HB + 2 || b.x + b.w < p.x - 2) continue;
          if (ov(p.x, p.x + HB, b.x, b.x + b.w) && ov(p.y, p.y + HB, b.y, b.y + b.h)) {
            if (p.g === 1) { if (prevB <= b.y + 1) { p.y = b.y - HB; if (p.vy > 0) p.vy = 0; grd = true; } else { die(); return; } }
            else { if (prevT >= b.y + b.h - 1) { p.y = b.y + b.h; if (p.vy < 0) p.vy = 0; grd = true; } else { die(); return; } }
          }
        }
        p.grd = grd;
        p.x += sp * h;
        const cxm = Math.max(0, p.x - 260);
        if (!win) {
          for (const b of O.blocks) { if (b.x > p.x + HB + 2 || b.x + b.w < p.x - 2) continue; if (ov(p.x, p.x + HB, b.x, b.x + b.w) && ov(p.y, p.y + HB, b.y, b.y + b.h)) { die(); return; } }
          for (const s of O.spikes) {
            if (s.x > p.x + HB + 40 || s.x + 40 < p.x - 40) continue;
            const y0 = s.dn ? s.y : s.y + 14, y1 = s.dn ? s.y + 26 : s.y + 40;
            if (ov(p.x, p.x + HB, s.x + 11, s.x + 29) && ov(p.y, p.y + HB, y0, y1)) { die(); return; }
          }
          for (const s of O.saws) {
            if (s.x > p.x + HB + 40 || s.x < p.x - 40) continue;
            const sy = sawY(s, S.t), qx = clamp(s.x, p.x, p.x + HB), qy = clamp(sy, p.y, p.y + HB);
            if ((s.x - qx) * (s.x - qx) + (sy - qy) * (sy - qy) < 19 * 19) { die(); return; }
          }
        }
        for (const q of O.pads) {
          if (q.x > p.x + HB + 10 || q.x + T < p.x - 10) continue;
          const py = q.dn ? q.y : q.y + 30;
          if (p.padCd <= 0 && ov(p.x, p.x + HB, q.x + 3, q.x + T - 3) && ov(p.y, p.y + HB, py, py + 10)) {
            p.vy = -p.g * PAD; p.grd = false; p.padCd = .15; p.coy = 0; SFX('pad'); spawn(q.x + T / 2, q.dn ? q.y + 8 : q.y + 36, 0, 0, .4, 16, '#ffd23f', 0, true); S.shake = Math.max(S.shake, 4);
          }
        }
        for (const o of O.orbs) {
          if (o.u || o.x > p.x + 80 || o.x < p.x - 80) continue;
          if ((p.jb > 0 || (p.held && !p.grd)) && Math.hypot(p.x + HB / 2 - o.x, p.y + HB / 2 - o.y) < 46) { o.u = true; p.vy = -p.g * ORB; p.jb = 0; p.grd = false; p.coy = 0; SFX('orb'); spawn(o.x, o.y, 0, 0, .4, 16, '#ffd23f', 0, true); burst(o.x, o.y, '#ffd23f', 8, 200, 5); }
        }
        for (const o of O.ports) {
          if (o.u || o.x > p.x + HB) continue;
          if (p.x + HB / 2 >= o.x) {
            o.u = true; SFX('portal'); S.flash = Math.max(S.flash, .18);
            if (o.type === 'g') { p.g = o.to; p.vy *= .3; p.grd = false; } else p.mul = o.mul;
            burst(o.x, p.y + HB / 2, o.type === 'g' ? '#ff3df0' : '#ffb020', 12, 260, 6);
          }
        }
        for (const o of O.shards) {
          if (QUIET) break;
          if (o.u || o.x > p.x + 60 || o.x < p.x - 60) continue;
          if (Math.abs(o.x - (p.x + HB / 2)) < 26 && Math.abs(o.y - (p.y + HB / 2)) < 28) { o.u = true; save.cores++; S.run.shards++; SFX('shard'); burst(o.x, o.y, '#fff', 4, 120, 4); }
        }
        for (const o of O.coins) {
          if (QUIET) break;
          if (o.u || o.x > p.x + 60 || o.x < p.x - 60) continue;
          if (Math.hypot(o.x - (p.x + HB / 2), o.y - (p.y + HB / 2)) < 34) { o.u = true; S.run.coins[o.i] = 1; SFX('coin'); burst(o.x, o.y, '#ffd23f', 14, 300, 7); spawn(o.x, o.y, 0, 0, .5, 22, '#fff', 0, true); }
        }
        for (const tr of O.trig) { if (!tr.u && p.x >= tr.x) { tr.u = true; S.warns.push({ t: Math.max(.25, .55 - Math.max(0, W - GW) / (2200 + sp)), y: tr.y }); SFX('warn'); } }
        for (let i = S.warns.length - 1; i >= 0; i--) { const w = S.warns[i]; w.t -= h; if (w.t <= 0) { S.msl.push({ x: cxm + W + 70, y: w.y, vx: -480 }); S.warns.splice(i, 1); } }
        for (let i = S.msl.length - 1; i >= 0; i--) {
          const m = S.msl[i]; m.x += (m.x - cxm > GW + 70 ? -2200 : m.vx) * h;
          if (!win && ov(p.x, p.x + HB, m.x - 22, m.x + 22) && ov(p.y, p.y + HB, m.y - 6, m.y + 6)) { die(); return; }
          if (m.x < cxm - 120) S.msl.splice(i, 1);
        }
        if (!win && p.x >= O.end) { if (QUIET) { ACT.won = true; return; } S.mode = 'win'; if (S.race) meFin(); S.winT = 0; S.flash = .5; SFX('win'); if (!S.race) Aud.stopMusic(); for (let k = 0; k < 40; k++)spawn(p.x + HB / 2, p.y, (Math.random() - .3) * 700, -Math.random() * 700, 1.4, 8, ['#ff2a6d', '#ffd23f', '#00e5ff', '#7dff9a', '#fff'][k % 5], 1400); return; }
        if (!p.grd) p.rot += h * 5.2 * p.g;
        else { const tg = Math.round(p.rot / (Math.PI / 2)) * (Math.PI / 2); p.rot += (tg - p.rot) * Math.min(1, h * 22); }
      }
      function SFX(n) { if (!QUIET) Aud.sfx(n); }
      function trailCols(t) { const sk = skinById(save.eq.skin); if (sk.a === 'rainbow') return 'hsl(' + ((t * 160) % 360 | 0) + ',100%,60%)'; return sk.a; }
      function emitTrail(px, py, t) {
        const tr = save.eq.trail, r = Math.random;
        switch (tr) {
          case 'flame': spawn(px, py + 8 + r() * 6, -60, -40 - r() * 60, .4, 9, r() < .5 ? '#ffcf33' : '#ff5a1f'); break;
          case 'ice': spawn(px, py + (r() - .5) * 14, -30, 30, .5, 7, '#bfeaff'); break;
          case 'stars': spawn(px, py + (r() - .5) * 20, -50, (r() - .5) * 80, .6, 6, '#fff6a0'); break;
          case 'rainbow': spawn(px, py + (r() - .5) * 10, -10, 0, .45, 10, 'hsl(' + ((t * 400) % 360 | 0) + ',100%,60%)'); break;
          case 'smoke': spawn(px, py + 8, -20, -25, .6, 10, 'rgba(170,170,185,.8)'); break;
          case 'hearts': spawn(px, py, -30, -60, .7, 7, '#ff5c8a'); break;
          case 'lightning': spawn(px, py + (r() - .5) * 20, -80, (r() - .5) * 220, .12, 5, r() < .5 ? '#e8fbff' : '#46d6ff'); break;
          case 'bubbles': spawn(px, py, -20, -40, .7, 6, '#9fe8ff', 0, true); break;
          case 'petals': spawn(px, py + (r() - .5) * 10, -30, 20 + r() * 30, .9, 6, '#ffb3d1', 60); break;
          case 'matrix': spawn(px, py + (r() - .5) * 16, -10, 100 + r() * 80, .5, 5, '#39ff6a'); break;
          case 'gold': spawn(px, py + (r() - .5) * 14, -40, (r() - .5) * 60, .5, 6, r() < .5 ? '#ffd23f' : '#fff3a0'); break;
          case 'void': spawn(px, py + (r() - .5) * 14, -20, -50, .7, 9, r() < .5 ? '#7a2cff' : '#1a0033'); break;
          case 'confetti': spawn(px, py, -40, (r() - .5) * 120, .8, 6, ['#ff2a6d', '#ffd23f', '#00e5ff', '#7dff9a'][(r() * 4) | 0], 500); break;
          default: spawn(px, py + (r() - .5) * 8, -20, 0, .3, 10, trailCols(t));
        }
      }
      function updateGame(dt) {
        if (S.race && R.phase === 'count') { raceCount(dt); updateParts(dt); return; }
        S.t += dt;
        if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 40);
        if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 2.5);
        if (S.mode === 'play' || S.mode === 'win') {
          const n = Math.ceil(dt / (1 / 120)), h = dt / n;
          for (let i = 0; i < n && (S.mode === 'play' || S.mode === 'win'); i++)phys(h);
          if (S.mode === 'play' || S.mode === 'win') {
            S.trailT -= dt; while (S.trailT <= 0) { S.trailT += .02; emitTrail(P.x + HB / 2 - 12, P.y + HB / 2, S.t); }
            for (const m of S.msl) { spawn(m.x + 26, m.y, 40, (Math.random() - .5) * 40, .3, 8, Math.random() < .5 ? '#ffcf33' : '#ff5a1f'); }
            const pct = P.x / S.O.end * 100;
            if (S.practice && S.mode === 'play' && P.grd && pct >= S.nextCp && !S.warns.length && !S.msl.length && clearAhead()) { S.cp = { x: P.x, y: P.y, g: P.g, mul: P.mul, t: S.t }; S.nextCp = Math.floor(pct / 8) * 8 + 8; spawn(P.x + HB / 2, P.y + HB / 2, 0, 0, .5, 20, '#7dff9a', 0, true); }
          }
        } else if (S.mode === 'dead') {
          S.deadT += dt;
          if (S.deadT > .75) { S.att++; startRun(); }
        }
        if (S.race && R.me) raceTick(dt);
        updateParts(dt);
        if (S.mode === 'win') { S.winT += dt; if (S.winT > 1.5 && !S.shown && !S.race) showComplete(); }
      }
      function clearAhead(x) {
        if (x === undefined) x = P.x;
        for (const s of S.O.spikes) if (s.x > x - 40 && s.x < x + 220) return false;
        for (const s of S.O.saws) if (s.x > x - 60 && s.x < x + 240) return false;
        for (const b of S.O.blocks) if (b.x + b.w > x - 10 && b.x < x + 160) return false;
        for (const h of S.O.holes) if (h.b > x - 10 && h.a < x + 200) return false;
        for (const o of S.O.ports) if (o.x > x - 40 && o.x < x + 260) return false;
        for (const o of S.O.trig) if (o.x > x - 40 && o.x < x + 200) return false;
        return true;
      }

      /* ---------------- DRAWING ---------------- */
      function beatPhase(L) { return Aud.on ? ((Aud.beat() % 1) + 1) % 1 : ((performance.now() / 1000 * L.bpm / 60) % 1); }
      function layer(arr, par, shape, fill, stroke, cx) {
        for (const s of arr) {
          const x = ((s.x - cx * par) % PW + PW) % PW - 200; if (x > W || x + s.w * 1.2 < 0) continue;
          ctx.fillStyle = fill;
          if (shape === 'city' || shape === 'skyline') {
            ctx.fillRect(x, FLOOR - s.h, s.w, s.h);
            if (stroke) {
              ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.strokeRect(x + .5, FLOOR - s.h + .5, s.w - 1, s.h - 1); ctx.fillStyle = stroke;
              let j = 0; for (let yy = FLOOR - s.h + 10; yy < FLOOR - 10; yy += 18, j++) { let i = 0; for (let xx = x + 6; xx < x + s.w - 8; xx += 14, i++) { if ((i * 31 + j * 17 + s.k) % (shape === 'skyline' ? 3 : 4) === 0) ctx.fillRect(xx, yy, 5, 7); } }
            }
          } else if (shape === 'cave') {
            ctx.beginPath(); if (s.k % 2) { ctx.moveTo(x, CEIL); ctx.lineTo(x + s.w / 2, CEIL + s.h * .9); ctx.lineTo(x + s.w, CEIL); } else { ctx.moveTo(x, FLOOR); ctx.lineTo(x + s.w / 2, FLOOR - s.h * 1.05); ctx.lineTo(x + s.w, FLOOR); } ctx.closePath(); ctx.fill();
            if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
          } else if (shape === 'sky') {
            const cy = FLOOR - 90 - s.h * 1.2; ctx.fillStyle = fill === 'rgba(0,0,0,.25)' ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.4)';
            ctx.beginPath(); ctx.arc(x + s.w * .3, cy, s.w * .28, 0, 6.283); ctx.arc(x + s.w * .6, cy - s.w * .1, s.w * .34, 0, 6.283); ctx.arc(x + s.w * .9, cy, s.w * .26, 0, 6.283); ctx.fill(); ctx.fillRect(x + s.w * .3, cy, s.w * .6, s.w * .22);
          } else if (shape === 'mount') {
            ctx.beginPath(); ctx.moveTo(x - s.w * .2, FLOOR); ctx.lineTo(x + s.w / 2, FLOOR - s.h); ctx.lineTo(x + s.w * 1.2, FLOOR); ctx.closePath(); ctx.fill();
            if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
          } else {
            ctx.beginPath(); ctx.arc(x + s.w / 2, FLOOR - s.h * 1.2, s.w * .45, 0, 6.283); ctx.fill();
            if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + s.w / 2, FLOOR - s.h * 1.2, s.w * .75, s.w * .14, -.3, 0, 6.283); ctx.stroke(); }
          }
        }
      }
      function mesaPath(x, w, h, spire) {
        ctx.beginPath();
        if (spire) { const ww = w * .38; ctx.moveTo(x, FLOOR); ctx.lineTo(x + ww * .12, FLOOR - h * .8); ctx.quadraticCurveTo(x + ww * .5, FLOOR - h * 1.12, x + ww * .88, FLOOR - h * .8); ctx.lineTo(x + ww, FLOOR); }
        else { ctx.moveTo(x, FLOOR); ctx.lineTo(x + w * .06, FLOOR - h * .55); ctx.lineTo(x + w * .14, FLOOR - h * .6); ctx.lineTo(x + w * .19, FLOOR - h); ctx.lineTo(x + w * .78, FLOOR - h); ctx.lineTo(x + w * .84, FLOOR - h * .62); ctx.lineTo(x + w * .94, FLOOR - h * .56); ctx.lineTo(x + w, FLOOR); }
        ctx.closePath();
      }
      function westLayer(arr, par, fill, rim, cx, sc) {
        for (const q of arr) {
          const w = q.w * sc, x = ((q.x * sc * 1.2 - cx * par) % (PW * 1.4) + PW * 1.4) % (PW * 1.4) - 260; if (x > W || x + w < -20) continue;
          const sp = q.k % 3 === 0; mesaPath(x, w, q.h * (sp ? 1.25 : 1), sp); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.stroke();
        }
      }
      function drawCactus(x, h, a) {
        ctx.fillStyle = '#1a0910';
        const body = function () { rr(ctx, x, FLOOR - h, 14, h, 6); ctx.fill(); rr(ctx, x - 18, FLOOR - h * .58, 12, 8, 3); ctx.fill(); rr(ctx, x - 18, FLOOR - h * .58 - 26, 10, 34, 4); ctx.fill(); rr(ctx, x + 14, FLOOR - h * .42, 18, 8, 3); ctx.fill(); rr(ctx, x + 24, FLOOR - h * .42 - 22, 10, 30, 4); ctx.fill(); };
        ctx.strokeStyle = 'rgba(255,150,60,.25)'; ctx.lineWidth = 6; rr(ctx, x, FLOOR - h, 14, h, 6); ctx.stroke();
        body(); ctx.strokeStyle = a; ctx.lineWidth = 2; rr(ctx, x, FLOOR - h, 14, h, 6); ctx.stroke(); rr(ctx, x - 18, FLOOR - h * .58 - 26, 10, 34, 4); ctx.stroke(); rr(ctx, x + 24, FLOOR - h * .42 - 22, 10, 30, 4); ctx.stroke();
      }
      function drawSaloon(x, a, t) {
        const w = 170, top = FLOOR - 84;
        ctx.fillStyle = '#1d0b12'; ctx.fillRect(x, top, w, 84); ctx.fillRect(x + 22, top - 34, w - 44, 38);
        ctx.beginPath(); ctx.moveTo(x + 14, top - 34); ctx.lineTo(x + w / 2, top - 52); ctx.lineTo(x + w - 14, top - 34); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = a; ctx.lineWidth = 2; ctx.strokeRect(x + .5, top + .5, w - 1, 83); ctx.strokeRect(x + 22.5, top - 33.5, w - 45, 37);
        ctx.fillStyle = '#3a1410'; ctx.fillRect(x + w / 2 - 44, top - 26, 88, 16); ctx.strokeRect(x + w / 2 - 44.5, top - 26.5, 89, 17);
        ctx.fillStyle = a; ctx.font = '8px "Press Start 2P",monospace'; ctx.fillText('SALOON', x + w / 2 - 24, top - 14);
        ctx.fillStyle = '#ffc766'; const fl = .75 + .25 * Math.sin(t * 5 + x); ctx.globalAlpha = fl; ctx.fillRect(x + 16, top + 16, 26, 24); ctx.fillRect(x + w - 42, top + 16, 26, 24); ctx.globalAlpha = 1;
        ctx.fillStyle = '#0c0408'; ctx.fillRect(x + w / 2 - 13, top + 22, 26, 62);
        ctx.fillStyle = '#2a0f16'; ctx.fillRect(x + 6, top + 76, 8, 8); ctx.fillRect(x + w - 14, top + 76, 8, 8);
        ctx.fillStyle = '#120609'; ctx.fillRect(x - 8, top + 44, 6, 40); ctx.fillRect(x + w + 2, top + 44, 6, 40); ctx.fillRect(x - 12, top + 40, w + 24, 6);
      }
      function drawTrain(fx, railY, t, rot, a) {
        ctx.save(); ctx.translate(0, Math.sin(t * 38) * .7);
        const rim = function () { ctx.strokeStyle = a; ctx.lineWidth = 1.5; ctx.stroke(); };
        // cars
        let x = fx - 196;
        for (let i = 0; i < 3; i++) {
          x -= 102; ctx.fillStyle = '#26101c'; rr(ctx, x, railY - 48, 96, 40, 3); ctx.fill(); rim();
          ctx.fillStyle = '#180a12'; ctx.fillRect(x + 4, railY - 14, 88, 5);
          for (let k = 0; k < 4; k++) { ctx.fillStyle = ((k + i) % 3 === 0) ? '#2d1520' : '#ffc766'; ctx.globalAlpha = ((k + i) % 3 === 0) ? 1 : .85; ctx.fillRect(x + 10 + k * 22, railY - 38, 12, 14); } ctx.globalAlpha = 1;
          ctx.fillStyle = '#0d0509'; ctx.beginPath(); ctx.arc(x + 18, railY - 5, 6, 0, 6.283); ctx.arc(x + 78, railY - 5, 6, 0, 6.283); ctx.fill();
          ctx.fillStyle = '#120609'; ctx.fillRect(x + 96, railY - 18, 6, 4);
        }
        // tender
        ctx.fillStyle = '#20101a'; rr(ctx, fx - 188, railY - 40, 62, 32, 3); ctx.fill(); rim(); ctx.fillStyle = '#0a0307'; ctx.fillRect(fx - 182, railY - 46, 50, 8);
        ctx.fillStyle = '#0d0509'; ctx.beginPath(); ctx.arc(fx - 170, railY - 5, 6, 0, 6.283); ctx.arc(fx - 142, railY - 5, 6, 0, 6.283); ctx.fill();
        // loco
        ctx.fillStyle = '#1b0b13';
        rr(ctx, fx - 126, railY - 70, 46, 62, 3); ctx.fill(); rim();
        ctx.fillStyle = '#ffc766'; ctx.fillRect(fx - 116, railY - 58, 16, 14);
        rr(ctx, fx - 82, railY - 52, 76, 34, 14); ctx.fillStyle = '#1b0b13'; ctx.fill(); rim();
        ctx.fillRect(fx - 34, railY - 78, 13, 28); ctx.beginPath(); ctx.moveTo(fx - 40, railY - 78); ctx.lineTo(fx - 15, railY - 78); ctx.lineTo(fx - 21, railY - 88); ctx.lineTo(fx - 34, railY - 88); ctx.closePath(); ctx.fill();
        ctx.fillRect(fx - 58, railY - 60, 14, 10); ctx.fillRect(fx - 76, railY - 18, 70, 6);
        ctx.beginPath(); ctx.moveTo(fx - 2, railY - 10); ctx.lineTo(fx + 18, railY); ctx.lineTo(fx - 2, railY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,230,150,.9)'; ctx.beginPath(); ctx.arc(fx - 2, railY - 40, 4, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(255,210,120,.18)'; ctx.beginPath(); ctx.moveTo(fx, railY - 40); ctx.lineTo(fx + 120, railY - 70); ctx.lineTo(fx + 120, railY - 12); ctx.closePath(); ctx.fill();
        // wheels
        for (const wx of [fx - 104, fx - 78, fx - 52, fx - 26]) {
          ctx.fillStyle = '#0d0509'; ctx.beginPath(); ctx.arc(wx, railY - 11, 11, 0, 6.283); ctx.fill(); ctx.strokeStyle = a; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,170,90,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k < 3; k++) { const an = rot + k * 1.047; ctx.moveTo(wx + Math.cos(an) * 10, railY - 11 + Math.sin(an) * 10); ctx.lineTo(wx - Math.cos(an) * 10, railY - 11 - Math.sin(an) * 10); } ctx.stroke();
        }
        ctx.strokeStyle = '#0d0509'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx - 104 + Math.cos(rot) * 6, railY - 11 + Math.sin(rot) * 6); ctx.lineTo(fx - 26 + Math.cos(rot) * 6, railY - 11 + Math.sin(rot) * 6); ctx.stroke();
        // smoke
        for (let i = 0; i < 10; i++) { const age = ((t * .7 + i * .1) % 1), px = fx - 28 - age * 190, py = railY - 92 - age * 34 - Math.sin(age * 5 + i) * 4, r = 6 + age * 17; ctx.fillStyle = 'rgba(230,200,190,' + ((1 - age) * .45) + ')'; ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.fill(); }
        ctx.restore();
      }
      function drawWestBg(L, O, cx, t) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#1b0a2e'); g.addColorStop(.38, '#6e1f3a'); g.addColorStop(.72, '#d9462a'); g.addColorStop(1, '#ff9a3c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const pulse = Aud.fileOn ? Aud.pulseLevel() : 0; S.pulse = pulse;
        for (const s of O.bg.stars) { if (s.y > 170) continue; const x = ((s.x - cx * .02) % PW + PW) % PW; if (x > W) continue; ctx.fillStyle = 'rgba(255,230,210,' + (.2 + .3 * Math.sin(t * 2 + s.p)) + ')'; ctx.fillRect(x, s.y * .6, 2, 2); }
        const sx = W * .5, sy = FLOOR - 86, sr = 70 + pulse * 7;
        const gl = ctx.createRadialGradient(sx, sy, sr * .6, sx, sy, sr * 3.4); gl.addColorStop(0, 'rgba(255,190,90,' + (.5 + .25 * pulse) + ')'); gl.addColorStop(1, 'rgba(255,120,60,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#ffcf6e'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 6.283); ctx.fill(); ctx.fillStyle = '#ffe8a6'; ctx.beginPath(); ctx.arc(sx, sy, sr * .8, 0, 6.283); ctx.fill();
        westLayer(O.bg.far, .05, '#7a2338', 'rgba(255,150,90,.35)', cx, 1.9);
        westLayer(O.bg.near, .12, '#4a1428', 'rgba(255,140,80,.45)', cx, 1.5);
        // trestle bridge
        const deckY = FLOOR - 142, pct = clamp(P.x / (O.end || 1), 0, 1);
        const off = -((cx * .3) % 110);
        ctx.strokeStyle = '#24101a'; ctx.lineWidth = 7; ctx.beginPath(); for (let x = off - 110; x < W + 110; x += 110) { ctx.moveTo(x, deckY + 10); ctx.lineTo(x, FLOOR); ctx.moveTo(x + 60, deckY + 10); ctx.lineTo(x + 60, FLOOR); } ctx.stroke();
        ctx.lineWidth = 3; ctx.strokeStyle = '#2d1520'; ctx.beginPath(); for (let x = off - 110; x < W + 110; x += 110) { ctx.moveTo(x, deckY + 10); ctx.lineTo(x + 60, FLOOR - 28); ctx.moveTo(x + 60, deckY + 10); ctx.lineTo(x, FLOOR - 28); ctx.moveTo(x, FLOOR - 70); ctx.lineTo(x + 60, FLOOR - 70); } ctx.stroke();
        ctx.fillStyle = '#24101a'; ctx.fillRect(0, deckY, W, 14); ctx.fillStyle = 'rgba(255,154,90,.7)'; ctx.fillRect(0, deckY, W, 2);
        ctx.fillStyle = '#120609'; for (let x = ((-cx * .3) % 18) - 18; x < W; x += 18)ctx.fillRect(x, deckY - 2, 6, 3);
        const fx = 240 + pct * (W + 330 - 240);
        drawTrain(fx, deckY, t, P.x * .045, 'rgba(255,160,90,.75)');
        // haze + foreground
        const hz = ctx.createLinearGradient(0, FLOOR - 110, 0, FLOOR); hz.addColorStop(0, 'rgba(255,150,80,0)'); hz.addColorStop(1, 'rgba(255,150,80,.28)'); ctx.fillStyle = hz; ctx.fillRect(0, FLOOR - 110, W, 110);
        for (const q of O.bg.fore) {
          const x = ((q.x * 1.4 - cx * .55) % (PW * 1.4) + PW * 1.4) % (PW * 1.4) - 260; if (x > W || x < -200) continue;
          if (q.k === 0) drawSaloon(x, 'rgba(255,170,90,.9)', t); else if (q.k <= 4) drawCactus(x, q.h * .9 + 22, 'rgba(255,160,80,.9)');
          else { ctx.fillStyle = '#1a0910'; ctx.beginPath(); ctx.ellipse(x + 20, FLOOR, q.w * .8, q.h * .38, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = 'rgba(255,150,80,.7)'; ctx.lineWidth = 2; ctx.stroke(); }
        }
        for (let i = 0; i < 3; i++) {
          const x = (((t * 70 + i * 340 - cx * .9) % (W + 300)) + W + 300) % (W + 300) - 100, y = FLOOR - 14 - Math.abs(Math.sin(t * 3 + i * 2)) * 12;
          ctx.strokeStyle = 'rgba(120,60,30,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.283); ctx.stroke(); ctx.beginPath(); for (let k = 0; k < 5; k++) { const an = t * 4 + k * 1.26; ctx.moveTo(x + Math.cos(an) * 11, y + Math.sin(an) * 11); ctx.lineTo(x - Math.cos(an) * 11, y - Math.sin(an) * 11); } ctx.stroke();
        }
      }
      function hs(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
      function cityRow(par, step, seed, hMin, hMax, cx, fn) {
        const off = cx * par, n0 = Math.floor(off / step) - 2, n1 = Math.ceil((off + W) / step) + 2;
        for (let n = n0; n <= n1; n++) {
          const r1 = hs(n * 3.1 + seed), r2 = hs(n * 7.7 + seed * 2), r3 = hs(n * 5.3 + seed * 3);
          const w = Math.round((step * .6 + r1 * step * .5) / 4) * 4, h = Math.round((hMin + r2 * (hMax - hMin)) / 4) * 4, x = Math.round(n * step + r3 * step * .25 - off);
          fn(x, w, h, n, r1, r2, r3);
        }
      }
      function cityWindows(x, w, h, n, thr, cell, t, cols, dim) {
        const top = FLOOR - h, gx = Math.floor((w - 6) / cell), gy = Math.floor((h - 10) / (cell + 4));
        for (let j = 0; j < gy; j++) {
          for (let i = 0; i < gx; i++) {
            const r = hs(n * 13.7 + i * 3.9 + j * 1.7); if (r < thr) continue;
            let a = dim; if (r > .985) a *= .5 + .5 * Math.sin(t * 3 + i + j);
            ctx.globalAlpha = a; ctx.fillStyle = cols[(r * 10 | 0) % cols.length]; ctx.fillRect(x + 4 + i * cell, top + 8 + j * (cell + 4), cell - 3, cell);
          }
        }
        ctx.globalAlpha = 1;
      }
      function cityGlow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hexA(col, a)); g.addColorStop(1, hexA(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
      function drawHeli(hx, hy, t, fl) {
        const u = 4, px = function (a, b, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(hx + a * u), Math.round(hy + b * u), w * u, h * u); };
        const red = Math.floor(t * 4) % 2 === 0;
        // searchlight beam
        const bx = hx + 14 * u, by = hy + 10 * u, ang = .62, len = 420;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const bg = ctx.createLinearGradient(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len); bg.addColorStop(0, 'rgba(255,248,214,.42)'); bg.addColorStop(1, 'rgba(255,248,214,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang - .13) * len, by + Math.sin(ang - .13) * len); ctx.lineTo(bx + Math.cos(ang + .13) * len, by + Math.sin(ang + .13) * len); ctx.closePath(); ctx.fill();
        const ex = bx + Math.cos(ang) * len * .95, ey = by + Math.sin(ang) * len * .95;
        ctx.fillStyle = 'rgba(255,246,210,.16)'; ctx.beginPath(); ctx.ellipse(ex, ey, 70, 24, ang - 1.2, 0, 6.283); ctx.fill(); ctx.restore();
        // body
        px(-15, 3, 14, 2, '#141c2b'); px(-17, 0, 3, 5, '#1b2538'); px(-17, 0, 3, 1, '#2c3a55');
        px(0, 1, 16, 8, '#1f2a40'); px(2, 0, 10, 1, '#1f2a40'); px(16, 3, 2, 5, '#1f2a40'); px(18, 5, 1, 3, '#1a2336');
        px(0, 6, 16, 1, '#e8edf5'); px(0, 8, 16, 1, '#151d2e'); px(2, 1, 9, 1, '#34445f');
        px(11, 2, 5, 4, '#76b6ff'); px(12, 2, 3, 1, '#c4e2ff'); px(16, 4, 2, 2, '#5d98e0'); px(3, 3, 5, 3, '#4a79b0'); px(3, 3, 5, 1, '#7ba6d8');
        px(1, 9, 1, 2, '#0d1119'); px(13, 9, 1, 2, '#0d1119'); px(-1, 11, 18, 1, '#0d1119'); px(14, 11, 3, 1, '#0d1119');
        px(7, -1, 2, 2, '#0d1119');
        // rotors
        const rl = Math.abs(Math.cos(t * 28)) * 96 + 8, mx = hx + 8 * u, my = hy - 1 * u;
        ctx.fillStyle = 'rgba(8,12,20,.16)'; ctx.beginPath(); ctx.ellipse(mx, my, 100, 6, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#0b1019'; ctx.fillRect(Math.round(mx - rl), Math.round(my - 2), Math.round(rl * 2), 4);
        const tr = Math.abs(Math.sin(t * 34)) * 14 + 2, tx = hx - 16 * u, ty = hy + 2 * u; ctx.fillRect(Math.round(tx - 1), Math.round(ty - tr), 3, Math.round(tr * 2));
        // police strobes (alternate red / blue)
        const sc = red ? '#ff2a2a' : '#2a6bff', sc2 = red ? '#2a6bff' : '#ff2a2a';
        ctx.fillStyle = sc; ctx.fillRect(Math.round(hx + 3 * u), Math.round(hy + 9 * u), 8, 6); ctx.fillRect(Math.round(hx - 17 * u), Math.round(hy - 4), 8, 8);
        ctx.fillStyle = sc2; ctx.fillRect(Math.round(hx + 12 * u), Math.round(hy + 9 * u), 8, 6);
        ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(hx + 9 * u), Math.round(hy - 2 * u), 4, 4); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(Math.round(bx - 4), Math.round(by - 3), 8, 6);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        cityGlow(hx + 6 * u, hy + 10 * u, 70, red ? '#ff2a2a' : '#2a6bff', .45); cityGlow(hx + 15 * u, hy + 10 * u, 70, red ? '#2a6bff' : '#ff2a2a', .45); cityGlow(hx - 16 * u, hy, 44, red ? '#ff2a2a' : '#2a6bff', .4);
        cityGlow(hx + 8 * u, hy + 4 * u, 420, red ? '#ff2a2a' : '#2a6bff', .1 + .06 * fl);
        cityGlow(bx, by, 26, '#fff6d0', .55);
        ctx.restore();
      }
      function drawCityBg(L, O, cx, t, pu) {
        const pct = Math.max(0, Math.min(1, P.x / O.end));
        // lightning schedule
        const per = 4.6, ph = (t + 2.2) % per, ev = Math.floor((t + 2.2) / per), k = ph / .5;
        const fl = k < 1 ? (k < .12 ? 1 : k < .26 ? .15 : k < .42 ? .95 : k < .7 ? .35 : .1) : 0;
        const sky = ctx.createLinearGradient(0, 0, 0, FLOOR); sky.addColorStop(0, '#060912'); sky.addColorStop(.55, '#161e2e'); sky.addColorStop(1, '#2a3547'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        if (fl > 0) { ctx.fillStyle = 'rgba(150,175,225,' + (.3 * fl) + ')'; ctx.fillRect(0, 0, W, FLOOR); }
        // clouds
        for (let row = 0; row < 3; row++) {
          const par = .02 + row * .015, y0 = 40 + row * 34;
          cityRow(par, 170 + row * 40, 50 + row * 9, 24, 42, cx, function (x, w, h, n, r1, r2) {
            ctx.fillStyle = 'rgba(' + (14 + row * 5) + ',' + (20 + row * 6) + ',' + (34 + row * 8) + ',.8)';
            ctx.beginPath(); ctx.ellipse(x + w / 2, y0 + (r2 * 20), w * .9, h * .55, 0, 0, 6.283); ctx.fill();
            if (fl > 0) { ctx.fillStyle = 'rgba(140,165,215,' + (.22 * fl) + ')'; ctx.beginPath(); ctx.ellipse(x + w / 2, y0 + (r2 * 20) + h * .2, w * .8, h * .3, 0, 0, 6.283); ctx.fill(); }
          });
        }
        // lightning bolt
        if (ph < .3) {
          const bx0 = W * (.12 + .76 * hs(ev * 1.93)), pts = [[bx0, 70]]; let bx = bx0; for (let y = 92; y < FLOOR - 200; y += 22) { bx += (hs(ev * 9.1 + y) - .5) * 46; pts.push([bx, y]); }
          const strokeBolt = function (arr, wd, col, al) { ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineJoin = 'miter'; ctx.beginPath(); arr.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); };
          const br = [pts[Math.floor(pts.length * .45)]]; let qx = br[0][0]; for (let y = br[0][1] + 20; y < br[0][1] + 130; y += 20) { qx += (hs(ev * 3.3 + y) + .1) * 30; br.push([qx, y]); }
          const a = Math.max(.2, fl); strokeBolt(pts, 9, '#8fb4ff', .28 * a); strokeBolt(br, 6, '#8fb4ff', .22 * a); strokeBolt(pts, 3, '#ffffff', a); strokeBolt(br, 2, '#ffffff', a * .9); ctx.globalAlpha = 1;
          cityGlow(bx0, 120, 150, '#9fc0ff', .35 * a);
        }
        // far skyline + bridge
        const dimF = .55 + .3 * fl;
        cityRow(.07, 150, 5, 150, 330, cx, function (x, w, h, n, r1) { ctx.fillStyle = '#0f1624'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(120,150,200,' + (.08 + .14 * fl) + ')'; ctx.fillRect(x, FLOOR - h, w, 2); cityWindows(x, w, h, n, .86, 8, t, ['#8a8466', '#9aa4b8'], .5 * dimF); });
        {
          const step = 700, off = cx * .1, n0 = Math.floor(off / step) - 1, n1 = Math.ceil((off + W) / step) + 1, deck = FLOOR - 120;
          ctx.fillStyle = '#16202f'; ctx.fillRect(0, deck, W, 6); ctx.fillStyle = 'rgba(120,150,200,' + (.12 + .2 * fl) + ')'; ctx.fillRect(0, deck, W, 1);
          for (let n = n0; n <= n1; n++) {
            const tx = Math.round(n * step - off + 260), tx2 = tx + step;
            ctx.fillStyle = '#16202f'; ctx.fillRect(tx - 6, deck - 170, 12, 170); ctx.fillRect(tx - 6, deck - 170, 12, 6); ctx.fillRect(tx - 16, deck - 120, 32, 5); ctx.fillRect(tx - 16, deck - 60, 32, 5);
            ctx.strokeStyle = '#1b293d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx + 6, deck - 166); ctx.quadraticCurveTo((tx + tx2) / 2, deck - 60, tx2 - 6, deck - 166); ctx.stroke();
            ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(27,41,61,.9)'; ctx.beginPath(); for (let q = tx + 22; q < tx2 - 18; q += 22) { const u = (q - tx - 6) / (tx2 - tx - 12), yy = (deck - 166) * (1 - 4 * u * (1 - u)) + (deck - 60) * (4 * u * (1 - u)); const cy = (1 - u) * (1 - u) * (deck - 166) + 2 * u * (1 - u) * (deck - 60) + u * u * (deck - 166); ctx.moveTo(q, cy); ctx.lineTo(q, deck); } ctx.stroke();
            if (Math.sin(t * 3 + n) > .2) { ctx.fillStyle = '#ff3030'; ctx.fillRect(tx - 2, deck - 178, 4, 4); }
          }
        }
        // mid buildings
        cityRow(.2, 125, 17, 210, 390, cx, function (x, w, h, n, r1, r2, r3) {
          ctx.fillStyle = '#0b111c'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(130,160,210,' + (.1 + .18 * fl) + ')'; ctx.fillRect(x, FLOOR - h, w, 2); ctx.fillRect(x, FLOOR - h, 2, h);
          cityWindows(x, w, h, n, .5, 8, t, ['#ffc864', '#ffe2a0', '#ffb347', '#bcd6ff'], (.75 + .2 * pu) * (.8 + .3 * fl));
          if (r1 > .55) { ctx.fillStyle = '#0b111c'; ctx.fillRect(x + w / 2 - 1, FLOOR - h - 28, 3, 28); if (Math.sin(t * 3 + n * 1.7) > .5) { ctx.fillStyle = '#ff3a3a'; ctx.fillRect(x + w / 2 - 2, FLOOR - h - 32, 5, 5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; cityGlow(x + w / 2, FLOOR - h - 30, 34, '#ff3030', .6); ctx.restore(); } }
          if (r3 > .74) {
            const on = Math.floor(t * 5 + n) % 2 === 0, c1 = on ? '#ff2a2a' : '#2a6bff', c2 = on ? '#2a6bff' : '#ff2a2a', ry = FLOOR - h - 6;
            ctx.fillStyle = '#10161f'; ctx.fillRect(x + w / 2 - 12, ry + 2, 24, 4); ctx.fillStyle = c1; ctx.fillRect(x + w / 2 - 11, ry - 2, 9, 5); ctx.fillStyle = c2; ctx.fillRect(x + w / 2 + 2, ry - 2, 9, 5);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; cityGlow(x + w / 2 - 7, ry, 70, c1, .55); cityGlow(x + w / 2 + 7, ry, 70, c2, .55); ctx.restore();
          }
        });
        // helicopter (single, travels with progress like the train)
        const hx = 110 + pct * (W - 380) + Math.sin(t * .9) * 10, hy = 118 + Math.sin(t * 1.6) * 9 + Math.sin(t * .45) * 6;
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(.05 + Math.sin(t * 1.3) * .015); ctx.translate(-hx, -hy); drawHeli(hx, hy, t, fl); ctx.restore();
        // near buildings
        cityRow(.38, 200, 31, 150, 320, cx, function (x, w, h, n, r1, r2, r3) {
          ctx.fillStyle = '#06090f'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(130,160,210,' + (.08 + .14 * fl) + ')'; ctx.fillRect(x, FLOOR - h, w, 3);
          cityWindows(x, w, h, n, .74, 10, t, ['#ffc864', '#ffd88a', '#ffb347'], .85 * (.8 + .3 * fl));
          if (r2 > .55) { ctx.fillStyle = '#06090f'; ctx.fillRect(x + 10, FLOOR - h - 26, 24, 20); ctx.fillRect(x + 12, FLOOR - h - 8, 3, 8); ctx.fillRect(x + 28, FLOOR - h - 8, 3, 8); }
          if (r3 > .8 && Math.sin(t * 3.4 + n) > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; cityGlow(x + w - 10, FLOOR - h - 4, 40, '#ff3030', .5); ctx.restore(); ctx.fillStyle = '#ff3a3a'; ctx.fillRect(x + w - 12, FLOOR - h - 7, 5, 5); }
        });
        // fog + rain
        const fg = ctx.createLinearGradient(0, FLOOR - 190, 0, FLOOR); fg.addColorStop(0, 'rgba(120,135,160,0)'); fg.addColorStop(1, 'rgba(120,135,160,' + (.24 + .1 * fl) + ')'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 190, W, 190);
        ctx.strokeStyle = 'rgba(190,210,235,.18)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 110; i++) { const rx = (i * 97 + t * 150) % (W + 60), ry = ((i * 53 + t * 720) % (H + 40)) - 20; ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); } ctx.stroke();
        ctx.strokeStyle = 'rgba(210,225,245,.3)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 34; i++) { const rx = (i * 151 + t * 230) % (W + 80), ry = ((i * 89 + t * 1050) % (H + 60)) - 30; ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 28); } ctx.stroke();
        if (fl > 0) { ctx.fillStyle = 'rgba(200,215,255,' + (.2 * fl) + ')'; ctx.fillRect(0, 0, W, H); }
      }
      function pxCloud(x, y, w, col) { const h = Math.max(8, Math.min(28, Math.round(w / 14) * 4)); x = Math.round(x); y = Math.round(y); ctx.fillStyle = col; ctx.fillRect(x + Math.round(w * .08), y + h / 2, Math.round(w * .84), h / 2); ctx.fillRect(x + Math.round(w * .22), y + Math.round(h * .2), Math.round(w * .34), h / 2); ctx.fillRect(x + Math.round(w * .5), y, Math.round(w * .3), Math.round(h * .65)); }
      function addGlow(x, y, r, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; cityGlow(x, y, r, col, a); ctx.restore(); }
      function bridgeRow(cx, par, deck, col, lit, t, step) {
        const off = cx * par, n0 = Math.floor(off / step) - 1, n1 = Math.ceil((off + W) / step) + 1;
        ctx.fillStyle = col; ctx.fillRect(0, deck, W, 5);
        for (let n = n0; n <= n1; n++) {
          const tx = Math.round(n * step - off + 200), tx2 = tx + step, top = deck - 150;
          ctx.fillStyle = col; ctx.fillRect(tx - 6, top, 12, 150); ctx.fillRect(tx - 14, top + 34, 28, 5); ctx.fillRect(tx - 14, top + 92, 28, 5);
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx + 6, top + 4); ctx.quadraticCurveTo((tx + tx2) / 2, deck - 34, tx2 - 6, top + 4); ctx.stroke();
          ctx.lineWidth = 1; ctx.beginPath(); for (let q = tx + 20; q < tx2 - 14; q += 18) { const u = (q - tx - 6) / (tx2 - tx - 12), cy = (1 - u) * (1 - u) * (top + 4) + 2 * u * (1 - u) * (deck - 34) + u * u * (top + 4); ctx.moveTo(q, cy); ctx.lineTo(q, deck); } ctx.stroke();
          if (lit) { ctx.fillStyle = lit; for (let q = tx + 20; q < tx2 - 14; q += 36) { const u = (q - tx - 6) / (tx2 - tx - 12), cy = (1 - u) * (1 - u) * (top + 4) + 2 * u * (1 - u) * (deck - 34) + u * u * (top + 4); ctx.globalAlpha = .6 + .4 * Math.sin(t * 3 + q); ctx.fillRect(q - 1, cy, 3, 3); } ctx.globalAlpha = 1; }
        }
      }
      function drawNeonBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#0c0630'); g.addColorStop(.45, '#2a1470'); g.addColorStop(.8, '#7a2ab0'); g.addColorStop(1, '#d04aa8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const s of O.bg.stars) { const x = ((s.x - cx * .03) % PW + PW) % PW; if (x > W || s.y > 300) continue; ctx.fillStyle = 'rgba(255,255,255,' + (.3 + .5 * Math.abs(Math.sin(t * 1.6 + s.p))) + ')'; ctx.fillRect(Math.round(x), Math.round(s.y * .7), s.s > 2 ? 3 : 2, s.s > 2 ? 3 : 2); }
        for (let i = 0; i < 7; i++) { const x = ((hs(i + 3) * PW - cx * .04) % PW + PW) % PW, y = 60 + hs(i * 2.3) * 170; if (x > W) continue; ctx.fillStyle = 'rgba(225,238,255,' + (.4 + .6 * Math.abs(Math.sin(t * 2 + i))) + ')'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 6, 2, 12); ctx.fillRect(Math.round(x) - 6, Math.round(y) - 1, 12, 2); }
        cityRow(.03, 300, 71, 40, 60, cx, function (x, w, h, n, r1, r2) { pxCloud(x, 76 + Math.round(r2 * 80), w * 1.5, 'rgba(42,22,112,.8)'); });
        addGlow(W * .5, FLOOR - 20, W * .62, '#ff4ad0', .28 + .12 * pu);
        cityRow(.07, 130, 5, 160, 330, cx, function (x, w, h, n, r1) { ctx.fillStyle = '#1b1058'; ctx.fillRect(x, FLOOR - h, w, h); cityWindows(x, w, h, n, .84, 8, t, ['#4fdcff', '#c58bff'], .45); });
        bridgeRow(cx, .1, FLOOR - 130, '#241470', '#ff5ad8', t, 720);
        cityRow(.2, 125, 17, 200, 390, cx, function (x, w, h, n, r1, r2, r3) {
          ctx.fillStyle = r1 > .5 ? '#1d1466' : '#251a78'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(80,230,255,.5)'; ctx.fillRect(x, FLOOR - h, w, 2); ctx.fillRect(x, FLOOR - h, 2, h);
          cityWindows(x, w, h, n, .6, 8, t, ['#46e6ff', '#ffe36b', '#ff5ad8', '#7ea4ff'], .8 + .15 * pu);
          if (r2 > .42) { const c = r1 > .5 ? '#ff3ad8' : '#2ee6ff'; ctx.fillStyle = c; ctx.globalAlpha = .75 + .25 * pu; ctx.fillRect(x + w - 10, FLOOR - h + 12, 4, h - 12); ctx.globalAlpha = 1; addGlow(x + w - 8, FLOOR - h / 2, 46, c, .22); }
          if (r3 > .5) {
            const sx = x + 6, sy = FLOOR - Math.round(h * .6), c = r2 > .7 ? '#2ee6ff' : '#ff3ad8', on = hs(Math.floor(t * 7) + n) > .06;
            if (on) {
              ctx.fillStyle = 'rgba(8,4,34,.85)'; ctx.fillRect(sx, sy, 20, 66); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.strokeRect(sx + 1, sy + 1, 18, 64); ctx.fillStyle = c;
              for (let q = 0; q < 6; q++) { const rw = 4 + Math.floor(hs(n * 5 + q) * 10); ctx.fillRect(sx + 4, sy + 6 + q * 10, rw, 3); if (hs(n * 9 + q) > .5) ctx.fillRect(sx + 4 + rw, sy + 6 + q * 10, 3, 8); } addGlow(sx + 10, sy + 33, 48, c, .28 + .1 * pu);
            }
          }
          if (r1 > .78) { ctx.fillStyle = '#0d0830'; ctx.fillRect(x + w / 2 - 1, FLOOR - h - 30, 3, 30); ctx.fillRect(x + w / 2 - 8, FLOOR - h - 22, 17, 2); const on = Math.floor(t * 4 + n) % 2 === 0; ctx.fillStyle = on ? '#ff2a2a' : '#2a6bff'; ctx.fillRect(x + w / 2 - 2, FLOOR - h - 34, 5, 5); addGlow(x + w / 2, FLOOR - h - 32, 34, on ? '#ff2a2a' : '#2a6bff', .6); }
          if (r3 < .16) { const bxx = x + 8, byy = FLOOR - h - 34; ctx.fillStyle = '#0d0830'; ctx.fillRect(bxx + 8, byy + 30, 3, 22); ctx.fillRect(bxx + 34, byy + 30, 3, 22); const bg = ctx.createLinearGradient(bxx, byy, bxx + 48, byy + 30); bg.addColorStop(0, '#ff3ad8'); bg.addColorStop(1, '#2ee6ff'); ctx.fillStyle = bg; ctx.globalAlpha = .85; ctx.fillRect(bxx, byy, 48, 30); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(10,5,40,.5)'; for (let q = 0; q < 4; q++)ctx.fillRect(bxx + 4, byy + 4 + q * 7, 10 + ((t * 18 + q * 13 + n * 7) % 28), 3); addGlow(bxx + 24, byy + 15, 60, '#ff3ad8', .18); }
        });
        cityRow(.4, 190, 31, 130, 300, cx, function (x, w, h, n, r1, r2, r3) {
          ctx.fillStyle = '#0e0838'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(80,230,255,.35)'; ctx.fillRect(x, FLOOR - h, w, 3);
          cityWindows(x, w, h, n, .72, 10, t, ['#46e6ff', '#ffe36b', '#ff5ad8'], .9);
          if (r2 > .5) { ctx.fillStyle = r1 > .5 ? '#ff3ad8' : '#2ee6ff'; ctx.fillRect(x + w - 14, FLOOR - h + 6, 4, h - 6); }
          if (r3 > .7) { const on = Math.floor(t * 4 + n * 1.7) % 2 === 0; ctx.fillStyle = on ? '#ff2a2a' : '#2a6bff'; ctx.fillRect(x + 12, FLOOR - h - 6, 6, 6); addGlow(x + 15, FLOOR - h - 3, 36, on ? '#ff2a2a' : '#2a6bff', .55); }
        });
        const fg = ctx.createLinearGradient(0, FLOOR - 150, 0, FLOOR); fg.addColorStop(0, 'rgba(190,80,230,0)'); fg.addColorStop(1, 'rgba(70,200,255,' + (.25 + .1 * pu) + ')'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 150, W, 150);
      }
      function drawCyberBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#031826'); g.addColorStop(.45, '#0a4a5e'); g.addColorStop(.85, '#1c9a9c'); g.addColorStop(1, '#46e0cc'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const s of O.bg.stars) { const x = ((s.x - cx * .02) % PW + PW) % PW; if (x > W || s.y > 240) continue; ctx.fillStyle = 'rgba(200,255,250,' + (.25 + .45 * Math.abs(Math.sin(t * 1.5 + s.p))) + ')'; ctx.fillRect(Math.round(x), Math.round(s.y * .6), 2, 2); }
        // distant giant towers
        cityRow(.04, 170, 9, 260, 430, cx, function (x, w, h, n, r1) { ctx.fillStyle = 'rgba(18,90,110,.55)'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(120,255,240,.25)'; ctx.fillRect(x, FLOOR - h, w, 2); if (r1 > .5) { ctx.fillRect(x + w / 2 - 1, FLOOR - h - 30, 2, 30); } cityWindows(x, w, h, n, .8, 8, t, ['#9ffff2'], .35); });
        // flying vehicles (independent of scroll)
        for (let i = 0; i < 10; i++) {
          const sp = 40 + hs(i * 3.7) * 90, dir = i % 2 ? 1 : -1, x = (((t * sp * dir + hs(i) * (W + 300)) % (W + 300)) + W + 300) % (W + 300) - 150, y = 90 + hs(i * 5.1) * 190, d = hs(i * 2.2) > .5;
          ctx.fillStyle = '#04141c'; const wv = d ? 10 : 18; ctx.fillRect(Math.round(x), Math.round(y), wv, 5); ctx.fillRect(Math.round(x) + (dir > 0 ? wv - 5 : 0), Math.round(y) - 3, 5, 3);
          ctx.fillStyle = (Math.floor(t * 3 + i) % 2) ? '#ff4a6a' : '#7ffff0'; ctx.fillRect(Math.round(x) + (dir > 0 ? wv - 3 : 0), Math.round(y) + 1, 3, 3);
          ctx.fillStyle = 'rgba(120,255,240,.25)'; ctx.fillRect(Math.round(x) + (dir > 0 ? -34 : wv), Math.round(y) + 2, 34, 2);
        }
        cityRow(.12, 135, 13, 230, 420, cx, function (x, w, h, n, r1, r2, r3) {
          ctx.fillStyle = '#0a3a4a'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(130,255,240,.55)'; ctx.fillRect(x, FLOOR - h, w, 2); ctx.fillRect(x, FLOOR - h, 2, h);
          cityWindows(x, w, h, n, .5, 8, t, ['#8ffff0', '#c8fff8', '#ffe9a8', '#4fe3ff'], .8 + .15 * pu);
          if (r3 > .4) { const sx = x + 8, sy = FLOOR - h + 30 + Math.round(r2 * 60), c = r1 > .55 ? '#ff5ad8' : '#7ffff0'; ctx.fillStyle = 'rgba(4,28,40,.8)'; ctx.fillRect(sx, sy, w - 22, 46); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.strokeRect(sx + 1, sy + 1, w - 24, 44); ctx.fillStyle = c; ctx.globalAlpha = .75; for (let q = 0; q < 4; q++)ctx.fillRect(sx + 6, sy + 6 + q * 10, 6 + ((t * 22 + q * 17 + n * 5) % Math.max(10, w - 40)), 3); ctx.globalAlpha = 1; addGlow(sx + w / 2 - 10, sy + 22, 60, c, .2); }
          if (r1 > .8) { ctx.fillStyle = '#052a38'; ctx.fillRect(x + w / 2 - 1, FLOOR - h - 46, 3, 46); ctx.fillRect(x + w / 2 - 10, FLOOR - h - 30, 21, 2); ctx.fillRect(x + w / 2 - 6, FLOOR - h - 14, 13, 2); if (Math.sin(t * 3 + n) > .2) { ctx.fillStyle = '#ff4a6a'; ctx.fillRect(x + w / 2 - 2, FLOOR - h - 50, 5, 5); addGlow(x + w / 2, FLOOR - h - 48, 30, '#ff4a6a', .6); } }
          else if (r1 > .62) { ctx.fillStyle = '#052a38'; ctx.beginPath(); ctx.arc(x + w - 18, FLOOR - h - 2, 14, Math.PI, 0); ctx.fill(); ctx.fillRect(x + w - 20, FLOOR - h - 4, 4, 12); }
        });
        // walkways between mid buildings
        ctx.fillStyle = '#06303d'; { const off = cx * .12, y = FLOOR - 210; for (let n = Math.floor(off / 540) - 1; n <= Math.ceil((off + W) / 540) + 1; n++) { const x = Math.round(n * 540 - off + 120); ctx.fillRect(x, y, 160, 6); ctx.fillRect(x + 20, y + 6, 3, 26); ctx.fillRect(x + 110, y + 6, 3, 26); ctx.fillStyle = 'rgba(127,255,240,.8)'; ctx.fillRect(x, y, 160, 1); ctx.fillStyle = '#06303d'; } }
        // mist
        const mg = ctx.createLinearGradient(0, FLOOR - 230, 0, FLOOR); mg.addColorStop(0, 'rgba(80,230,215,0)'); mg.addColorStop(1, 'rgba(80,230,215,.3)'); ctx.fillStyle = mg; ctx.fillRect(0, FLOOR - 230, W, 230);
        cityRow(.34, 180, 29, 110, 260, cx, function (x, w, h, n, r1, r2, r3) {
          ctx.fillStyle = 'rgba(2,24,32,.92)'; ctx.fillRect(x, FLOOR - h, w, h); ctx.fillStyle = 'rgba(120,255,240,.4)'; ctx.fillRect(x, FLOOR - h, w, 3); cityWindows(x, w, h, n, .74, 10, t, ['#6ffff0', '#a8fff6'], .8);
          if (r3 > .75) { ctx.fillStyle = '#021820'; ctx.fillRect(x + 10, FLOOR - h - 14, 26, 14); }
        });
        const mg2 = ctx.createLinearGradient(0, FLOOR - 90, 0, FLOOR); mg2.addColorStop(0, 'rgba(60,220,205,0)'); mg2.addColorStop(1, 'rgba(60,220,205,.28)'); ctx.fillStyle = mg2; ctx.fillRect(0, FLOOR - 90, W, 90);
      }
      function drawMillBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#2c1218'); g.addColorStop(.3, '#8a3326'); g.addColorStop(.62, '#e8742a'); g.addColorStop(.9, '#ffb13c'); g.addColorStop(1, '#ffcf6a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // pixel clouds in warm stripes
        cityRow(.025, 330, 61, 16, 30, cx, function (x, w, h, n, r1, r2) { pxCloud(x, 60 + Math.round(r2 * 70), w * 1.6, 'rgba(150,40,40,.7)'); });
        cityRow(.045, 260, 63, 14, 24, cx, function (x, w, h, n, r1, r2) { pxCloud(x, 150 + Math.round(r2 * 50), w * 1.4, 'rgba(255,150,60,.55)'); });
        addGlow(W * .62, FLOOR - 110, W * .5, '#ffb13c', .2 + .08 * pu);
        // mountains
        const mount = function (par, step, seed, hMin, hMax, fill, rim) { cityRow(par, step, seed, hMin, hMax, cx, function (x, w, h, n, r1, r2) { const pk = x + w * (.3 + r2 * .4); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x - w * .3, FLOOR); ctx.lineTo(x + w * .1, FLOOR - h * .45); ctx.lineTo(pk - w * .1, FLOOR - h * .8); ctx.lineTo(pk, FLOOR - h); ctx.lineTo(pk + w * .16, FLOOR - h * .72); ctx.lineTo(x + w * .9, FLOOR - h * .4); ctx.lineTo(x + w * 1.3, FLOOR); ctx.closePath(); ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pk - w * .1, FLOOR - h * .8); ctx.lineTo(pk, FLOOR - h); ctx.lineTo(pk + w * .16, FLOOR - h * .72); ctx.stroke(); }); };
        mount(.05, 320, 3, 200, 300, '#7a3a24', 'rgba(255,190,110,.55)');
        mount(.1, 260, 7, 130, 230, '#552618', 'rgba(255,160,90,.4)');
        // pine rows
        const pines = function (par, step, seed, hMin, hMax, fill) { cityRow(par, step, seed, hMin, hMax, cx, function (x, w, h, n) { const tw = Math.min(34, w * .5); for (let k = 0; k < 2; k++) { const bx = x + k * (step * .5), hh = h * (k ? .8 : 1); ctx.fillStyle = fill; ctx.fillRect(bx + tw / 2 - 2, FLOOR - 8, 4, 8); for (let q = 0; q < 4; q++) { const wy = FLOOR - hh * (q / 4.4) - 10, ww = tw * (1 - q * .2); ctx.beginPath(); ctx.moveTo(bx + tw / 2 - ww / 2, wy); ctx.lineTo(bx + tw / 2, wy - hh * .34); ctx.lineTo(bx + tw / 2 + ww / 2, wy); ctx.closePath(); ctx.fill(); } } }); };
        pines(.2, 90, 11, 80, 150, '#25120d');
        // sawmill complex (repeats)
        {
          const per = 1100, off = cx * .42, n0 = Math.floor(off / per) - 1, n1 = Math.ceil((off + W) / per) + 1;
          for (let n = n0; n <= n1; n++) {
            const bx = Math.round(n * per - off + 60);
            // chimneys
            ctx.fillStyle = '#5a2c20'; ctx.fillRect(bx + 90, FLOOR - 330, 26, 330); ctx.fillRect(bx + 130, FLOOR - 290, 22, 290); ctx.fillStyle = '#3a1a12'; ctx.fillRect(bx + 86, FLOOR - 336, 34, 8); ctx.fillRect(bx + 126, FLOOR - 296, 30, 8); ctx.fillStyle = 'rgba(255,170,90,.35)'; ctx.fillRect(bx + 90, FLOOR - 330, 3, 330);
            for (let i = 0; i < 9; i++) { const a = ((t * .3 + i / 9) % 1), sx = i % 2 ? bx + 141 : bx + 103, sy = i % 2 ? FLOOR - 296 : FLOOR - 336; ctx.fillStyle = 'rgba(70,48,44,' + (.5 * (1 - a)) + ')'; const r = 7 + a * 22; ctx.beginPath(); ctx.arc(sx + a * 70 + Math.sin(t + i) * 5, sy - a * 150, r, 0, 6.283); ctx.fill(); }
            // main hall
            ctx.fillStyle = '#4b2a1a'; ctx.fillRect(bx + 170, FLOOR - 170, 260, 170); ctx.fillStyle = '#35190f'; ctx.beginPath(); ctx.moveTo(bx + 156, FLOOR - 170); ctx.lineTo(bx + 300, FLOOR - 250); ctx.lineTo(bx + 444, FLOOR - 170); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(255,170,90,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + 156, FLOOR - 170); ctx.lineTo(bx + 300, FLOOR - 250); ctx.lineTo(bx + 444, FLOOR - 170); ctx.stroke();
            ctx.strokeStyle = 'rgba(20,8,4,.6)'; ctx.lineWidth = 1; for (let q = 0; q < 13; q++) { ctx.beginPath(); ctx.moveTo(bx + 170 + q * 20, FLOOR - 170); ctx.lineTo(bx + 170 + q * 20, FLOOR); ctx.stroke(); }
            ctx.fillStyle = '#ffb347'; ctx.fillRect(bx + 196, FLOOR - 130, 34, 26); ctx.fillRect(bx + 266, FLOOR - 130, 34, 26); ctx.fillRect(bx + 356, FLOOR - 130, 34, 26); addGlow(bx + 213, FLOOR - 117, 48, '#ffb347', .3); addGlow(bx + 373, FLOOR - 117, 48, '#ffb347', .3);
            ctx.fillStyle = '#2a140c'; ctx.fillRect(bx + 300, FLOOR - 80, 56, 80);
            // big saw blade
            ctx.save(); ctx.translate(bx + 470, FLOOR - 170); ctx.rotate(t * .8); ctx.fillStyle = '#7a4a38'; ctx.beginPath(); for (let k = 0; k < 28; k++) { const a = k * Math.PI / 14, r = k % 2 ? 64 : 78; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,180,110,.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#3a1c12'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 6.283); ctx.fill(); ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 1.5708) * 58, Math.sin(k * 1.5708) * 58); } ctx.strokeStyle = '#3a1c12'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
            ctx.fillStyle = '#3a1c12'; ctx.fillRect(bx + 430, FLOOR - 190, 10, 190); ctx.fillRect(bx + 498, FLOOR - 190, 10, 190);
            // water tower
            ctx.fillStyle = '#3a1c12'; ctx.fillRect(bx - 70, FLOOR - 110, 5, 110); ctx.fillRect(bx - 34, FLOOR - 110, 5, 110); ctx.fillStyle = '#5a2c20'; ctx.fillRect(bx - 82, FLOOR - 170, 66, 60); ctx.beginPath(); ctx.moveTo(bx - 86, FLOOR - 170); ctx.lineTo(bx - 49, FLOOR - 196); ctx.lineTo(bx - 12, FLOOR - 170); ctx.closePath(); ctx.fill();
            // log piles
            for (let r = 0; r < 3; r++)for (let c = 0; c < 4 - r; c++) { ctx.fillStyle = (r + c) % 2 ? '#8a5a34' : '#a06a3e'; ctx.beginPath(); ctx.arc(bx + 560 + c * 22 + r * 11, FLOOR - 12 - r * 19, 10, 0, 6.283); ctx.fill(); ctx.fillStyle = '#d9a56a'; ctx.beginPath(); ctx.arc(bx + 560 + c * 22 + r * 11, FLOOR - 12 - r * 19, 4, 0, 6.283); ctx.fill(); }
            // cabin
            ctx.fillStyle = '#3d2014'; ctx.fillRect(bx + 700, FLOOR - 80, 110, 80); ctx.fillStyle = '#2a140c'; ctx.beginPath(); ctx.moveTo(bx + 692, FLOOR - 80); ctx.lineTo(bx + 755, FLOOR - 118); ctx.lineTo(bx + 818, FLOOR - 80); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffb347'; ctx.fillRect(bx + 722, FLOOR - 56, 24, 22); ctx.fillRect(bx + 766, FLOOR - 56, 24, 22); addGlow(bx + 756, FLOOR - 45, 60, '#ffb347', .25);
            ctx.fillStyle = '#25120d'; for (let q = 0; q < 9; q++) { ctx.fillRect(bx + 830 + q * 26, FLOOR - 30, 4, 30); } ctx.fillRect(bx + 830, FLOOR - 24, 208, 3);
          }
        }
        pines(.5, 120, 19, 70, 130, '#150906');
        // embers
        for (let i = 0; i < 40; i++) { const hr = hs(i * 1.7), x = ((hr * (W + 200) + t * (12 + hr * 30) - cx * .5) % (W + 200) + W + 200) % (W + 200) - 100, y = FLOOR - (((t * (26 + hr * 50) + i * 53) % 420)); const a = .35 + .65 * Math.abs(Math.sin(t * 5 + i)); ctx.fillStyle = 'rgba(255,' + (130 + hr * 90 | 0) + ',50,' + a + ')'; ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3); }
        const fg = ctx.createLinearGradient(0, FLOOR - 120, 0, FLOOR); fg.addColorStop(0, 'rgba(255,140,60,0)'); fg.addColorStop(1, 'rgba(255,140,60,.22)'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 120, W, 120);
      }
      /* ===== extra backgrounds: space, ice, swamp, desert, abyss, haunt ===== */
      let nebTex = null;
      function makeNebula() {
        const cw = 400, ch = 104, c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch; const c = c2.getContext('2d'), im = c.createImageData(cw, ch), d = im.data, P1 = 8;
        function lat(ix, iy, per, sd) { return hs((((ix % per) + per) % per) * 7.13 + iy * 3.77 + sd * 11.1); }
        function vn(x, y, per, sd) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = lat(ix, iy, per, sd), b = lat(ix + 1, iy, per, sd), e = lat(ix, iy + 1, per, sd), f = lat(ix + 1, iy + 1, per, sd); return a + (b - a) * u + (e - a) * v + (a - b - e + f) * u * v; }
        function fbm(x, y, sd) { let s = 0, a = .5, f = 1; for (let o = 0; o < 5; o++) { s += a * vn(x * f, y * f, P1 * f, sd + o); a *= .5; f *= 2; } return s; }
        const B = [[.41, 60, 20, 120, .5], [.48, 92, 34, 168, .62], [.55, 140, 46, 200, .72], [.61, 200, 60, 210, .8], [.67, 245, 90, 205, .86], [.73, 255, 140, 222, .9], [.80, 255, 215, 246, .95]];
        for (let py = 0; py < ch; py++)for (let px = 0; px < cw; px++) {
          const nx = px / cw * P1, ny = py / cw * P1, q = fbm(nx, ny, 1), r = fbm(nx + q * 2.2 + 1.7, ny + q * 2.2 + 9.2, 2); let v = fbm(nx + r * 2.1, ny + r * 2.1, 3);
          const w = Math.min(1, py / (ch * .2), (ch - 1 - py) / (ch * .25)); v = v * (.55 + .45 * Math.max(0, w)) * 1.12 - (w < 1 ? (1 - w) * .25 : 0);
          let col = null; for (let k = B.length - 1; k >= 0; k--) { if (v >= B[k][0]) { col = B[k]; break; } }
          const i = (py * cw + px) * 4; if (col) { d[i] = col[1]; d[i + 1] = col[2]; d[i + 2] = col[3]; d[i + 3] = col[4] * 255; }
        }
        c.putImageData(im, 0, 0); return c2;
      }
      const PLPAL = [
        { a: '#8f6bff', b: '#4a2aa8', c: '#251058', band: '#b79bff', ring: '#d9b8ff', rim: '#c8a8ff' },
        { a: '#ff8fd0', b: '#c0388a', c: '#6a1a5a', band: '#ffc0e8', ring: '#ffd0f0', rim: '#ffd0f0' },
        { a: '#6a4fd0', b: '#35208a', c: '#180c48', band: '#8f78f0', ring: '#a090ff', rim: '#a0a0ff' },
        { a: '#4a2a88', b: '#2a1260', c: '#12063a', band: '#6a40b0', ring: '#9a70e0', rim: '#a47af0' },
        { a: '#ffb0e0', b: '#e060b0', c: '#8a2a78', band: '#ffd8f4', ring: '#ffe0f8', rim: '#ffe8fa' }
      ];
      function drawPlanet(x, y, r, pal, ring, sd, al) {
        const tilt = -.3 + hs(sd) * .22; ctx.globalAlpha = al;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; cityGlow(x, y, r * 2.2, pal.rim, .14); ctx.restore();
        const ringArc = function (a0, a1, al2) { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.strokeStyle = pal.ring; ctx.globalAlpha = al * al2; ctx.lineWidth = Math.max(2, r * .11); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.8, r * .42, 0, a0, a1); ctx.stroke(); ctx.lineWidth = Math.max(1.5, r * .05); ctx.globalAlpha = al * al2 * .7; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.55, r * .36, 0, a0, a1); ctx.stroke(); ctx.restore(); };
        if (ring) ringArc(Math.PI, 2 * Math.PI, .7);
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.clip();
        ctx.fillStyle = pal.c; ctx.fillRect(x - r, y - r, r * 2, r * 2);
        ctx.fillStyle = pal.b; ctx.beginPath(); ctx.arc(x - r * .18, y - r * .18, r * .96, 0, 6.283); ctx.fill();
        ctx.fillStyle = pal.a; ctx.beginPath(); ctx.arc(x - r * .4, y - r * .4, r * .76, 0, 6.283); ctx.fill();
        ctx.globalAlpha = al * .32; ctx.fillStyle = pal.band;
        for (let k = 0; k < 5; k++) { const by = y - r + r * 2 * ((k + .5 + hs(sd + k) * .45) / 5.5), bh = Math.max(2, Math.round(r * (.06 + hs(sd * 2 + k) * .08))); ctx.fillRect(x - r, Math.round(by), r * 2, bh); }
        if (sd % 3 === 0) { ctx.globalAlpha = al * .35; ctx.fillStyle = pal.c; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x + (hs(sd + k * 3) - .5) * r * 1.3, y + (hs(sd + k * 5) - .5) * r * 1.3, r * .12, r * .09, 0, 0, 6.283); ctx.fill(); } }
        ctx.restore(); ctx.globalAlpha = al * .8; ctx.strokeStyle = pal.rim; ctx.lineWidth = Math.max(2, r * .05); ctx.beginPath(); ctx.arc(x, y, r - 1, Math.PI * .8, Math.PI * 1.55); ctx.stroke();
        ctx.globalAlpha = al; if (ring) ringArc(0, Math.PI, 1); ctx.globalAlpha = 1;
      }
      function moonCres(x, y, r, col, al) { ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.clip(); ctx.beginPath(); ctx.rect(x - r * 2, y - r * 2, r * 4, r * 4); ctx.arc(x + r * .5, y - r * .1, r * .9, 0, 6.283); ctx.fill('evenodd'); ctx.restore(); }
      function sparkle(x, y, s, col, a) { x = Math.round(x); y = Math.round(y); ctx.save(); ctx.globalCompositeOperation = 'lighter'; cityGlow(x, y, s * 3.2, col, a * .5); ctx.restore(); ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(x - 1, y - s, 3, s * 2 + 1); ctx.fillRect(x - s, y - 1, s * 2 + 1, 3); ctx.globalAlpha = a * .6; ctx.fillRect(x - s * .5, y - s * .5, 2, 2); ctx.fillRect(x + s * .5, y - s * .5, 2, 2); ctx.fillRect(x - s * .5, y + s * .5, 2, 2); ctx.fillRect(x + s * .5, y + s * .5, 2, 2); ctx.globalAlpha = 1; }
      function planetLayer(par, step, seed, rMin, rMax, al, cx, t) {
        const off = cx * par, n0 = Math.floor(off / step) - 2, n1 = Math.ceil((off + W) / step) + 2;
        for (let n = n0; n <= n1; n++) {
          if (hs(n * 9.7 + seed) < .22) continue;
          const r = rMin + hs(n * 7.7 + seed * 2) * (rMax - rMin), x = n * step + hs(n * 3.1 + seed) * step * .6 - off, y = 84 + r + hs(n * 5.3 + seed * 3) * Math.max(10, 360 - 2 * r);
          const pal = PLPAL[Math.floor(hs(n * 2.3 + seed) * PLPAL.length)], ring = hs(n * 4.1 + seed) > .5;
          if (x < -r * 2.2 || x > W + r * 2.2) continue;
          drawPlanet(x, y, r, pal, ring, n * 13 + seed, al);
          if (hs(n * 6.1 + seed) > .6) { const a = t * .25 + n, mr = Math.max(4, r * .13); moonCres(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * .6 - r * .2, mr, pal.ring, al * .9); }
        }
      }
      function asteroidBelt(par, seed, yc, amp, cnt, cx, t, al) {
        for (let i = 0; i < cnt; i++) {
          const sp = .8 + hs(i + seed) * .5, off = cx * par * sp, x = ((hs(i * 1.7 + seed) * 1800 - off - t * 8 * sp) % 1800 + 1800) % 1800 - 100; if (x > W + 20) continue;
          const y = yc + Math.sin(x * .0045 + seed) * amp + (hs(i * 2.9 + seed) - .5) * 70, s = 2 + Math.floor(hs(i * 3.3 + seed) * 5);
          ctx.globalAlpha = al; ctx.fillStyle = ['#5a3a7e', '#7a5aa0', '#3e2862', '#9a7ac0'][i % 4]; ctx.fillRect(Math.round(x), Math.round(y), s, s - 1); ctx.fillRect(Math.round(x) + 1, Math.round(y) - 1, Math.max(1, s - 2), 1); ctx.fillStyle = 'rgba(255,210,250,.55)'; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, s >> 1), 1);
        }
        ctx.globalAlpha = 1;
      }
      function drawSpaceBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#08031c'); g.addColorStop(.5, '#1d0a48'); g.addColorStop(1, '#3d1470'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        if (!nebTex) nebTex = makeNebula();
        ctx.imageSmoothingEnabled = false; ctx.globalAlpha = .92 + .08 * pu;
        const x0 = -(((cx * .05 + t * 4) % 1600) + 1600) % 1600; for (let k = 0; k < 2; k++) { ctx.drawImage(nebTex, Math.round(x0 + k * 1600), 62, 1600, 416); }
        ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1;
        addGlow(W * .45, FLOOR - 190, W * .6, '#d040e0', .08 + .05 * pu);
        for (const s of O.bg.stars) { const x = ((s.x - cx * .03) % PW + PW) % PW; if (x > W || s.y > FLOOR - 70) continue; ctx.fillStyle = 'rgba(255,255,255,' + (.3 + .5 * Math.abs(Math.sin(t * 1.7 + s.p))) + ')'; ctx.fillRect(Math.round(x), Math.round(s.y), s.s > 2 ? 3 : 2, s.s > 2 ? 3 : 2); }
        planetLayer(.05, 330, 3, 14, 30, .8, cx, t);
        asteroidBelt(.12, 1, 170, 55, 70, cx, t, .85);
        planetLayer(.1, 520, 7, 34, 56, .95, cx, t);
        for (let i = 0; i < 7; i++) { const x = ((hs(i * 3.1 + 2) * 1700 - cx * .07) % 1700 + 1700) % 1700 - 40; if (x > W + 20) continue; sparkle(x, 90 + hs(i * 5.3) * 300, 5 + Math.floor(hs(i * 7.1) * 6), i % 2 ? '#ffffff' : '#ffc8f4', .55 + .45 * Math.abs(Math.sin(t * 1.8 + i * 2))); }
        planetLayer(.18, 820, 11, 56, 92, 1, cx, t);
        asteroidBelt(.22, 5, 390, 40, 48, cx, t, 1);
        const fg = ctx.createLinearGradient(0, FLOOR - 140, 0, FLOOR); fg.addColorStop(0, 'rgba(150,60,230,0)'); fg.addColorStop(1, 'rgba(170,70,240,' + (.3 + .1 * pu) + ')'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 140, W, 140);
      }

      function drawDeadTree(x, y, h, sd, col, lw, t) {
        ctx.strokeStyle = col; ctx.lineCap = 'round';
        const br = function (bx, by, len, ang, d, w) {
          const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke(); if (d <= 0) return;
          const k = hs(sd * 5.1 + d * 7.3 + len); br(ex, ey, len * (.66 + k * .12), ang - .5 - k * .4, d - 1, w * .66); br(ex, ey, len * (.6 + k * .15), ang + .45 + k * .4, d - 1, w * .66); if (d > 2 && k > .5) br(ex, ey, len * .5, ang + .05, d - 2, w * .5);
        };
        br(x, y, h * .34, -Math.PI / 2 + (hs(sd) - .5) * .2, 4, lw); ctx.lineCap = 'butt';
      }
      function drawIceBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#050f24'); g.addColorStop(.5, '#123b6e'); g.addColorStop(.85, '#5fb0dc'); g.addColorStop(1, '#b8ecff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const s of O.bg.stars) { const x = ((s.x - cx * .02) % PW + PW) % PW; if (x > W || s.y > 230) continue; ctx.fillStyle = 'rgba(235,248,255,' + (.3 + .5 * Math.abs(Math.sin(t * 1.5 + s.p))) + ')'; ctx.fillRect(Math.round(x), Math.round(s.y * .8), 2, 2); }
        const mx = W * .78, my = 152; addGlow(mx, my, 170, '#cfeaff', .4 + .1 * pu); ctx.fillStyle = '#f4fcff'; ctx.beginPath(); ctx.arc(mx, my, 46, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(170,200,230,.45)';[[-14, -10, 9], [12, 8, 12], [-4, 18, 7], [16, -18, 6]].forEach(function (q) { ctx.beginPath(); ctx.arc(mx + q[0], my + q[1], q[2], 0, 6.283); ctx.fill(); });
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        [['#38ffb0', 0], ['#4ac8ff', 1], ['#b57bff', 2]].forEach(function (cc) {
          const k = cc[1], gr = ctx.createLinearGradient(0, 0, 0, 130); gr.addColorStop(0, hexA(cc[0], 0)); gr.addColorStop(.35, hexA(cc[0], .3 + .08 * pu)); gr.addColorStop(1, hexA(cc[0], 0)); ctx.fillStyle = gr;
          for (let x = 0; x < W; x += 10) { const xx = x + cx * .03, wv = Math.sin(xx * .006 + t * .5 + k * 2) + Math.sin(xx * .013 - t * .35 + k) * .5, top = 84 + k * 24 + wv * 34, sh = Math.sin(xx * .01 + t * .7 + k * 1.3); ctx.globalAlpha = .55 + .4 * sh; ctx.save(); ctx.translate(x, top); ctx.fillRect(0, 0, 10, 130); ctx.restore(); }
        });
        ctx.restore(); ctx.globalAlpha = 1;
        const peaks = function (par, step, seed, hMin, hMax, fill, shade, cap) {
          cityRow(par, step, seed, hMin, hMax, cx, function (x, w, h, n, r1, r2) {
            const pk = x + w * (.35 + r2 * .3), pt = FLOOR - h, lb = x - w * .3, rb = x + w * 1.3;
            ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(lb, FLOOR); ctx.lineTo(pk - w * .12, pt + h * .18); ctx.lineTo(pk, pt); ctx.lineTo(pk + w * .15, pt + h * .22); ctx.lineTo(rb, FLOOR); ctx.closePath(); ctx.fill();
            ctx.fillStyle = shade; ctx.beginPath(); ctx.moveTo(pk, pt); ctx.lineTo(pk + w * .15, pt + h * .22); ctx.lineTo(rb, FLOOR); ctx.lineTo(pk + w * .1, FLOOR); ctx.lineTo(pk + w * .04, pt + h * .5); ctx.closePath(); ctx.fill();
            ctx.fillStyle = cap; ctx.beginPath(); ctx.moveTo(pk, pt); ctx.lineTo(pk + w * .15, pt + h * .22); ctx.lineTo(pk + w * .09, pt + h * .2); ctx.lineTo(pk + w * .07, pt + h * .34); ctx.lineTo(pk + w * .0, pt + h * .24); ctx.lineTo(pk - w * .05, pt + h * .38); ctx.lineTo(pk - w * .08, pt + h * .25); ctx.lineTo(pk - w * .12, pt + h * .18); ctx.closePath(); ctx.fill();
          });
        };
        peaks(.05, 320, 3, 230, 340, '#2d65a0', '#214d82', '#eaf7ff');
        peaks(.1, 270, 7, 160, 270, '#1f4f88', '#173c6c', '#d6eeff');
        peaks(.2, 230, 11, 100, 190, '#173f70', '#0f2e56', '#bfe0f8');
        cityRow(.33, 260, 19, 70, 150, cx, function (x, w, h, n, r1, r2) {
          const bx = x + w * .5;
          ctx.fillStyle = 'rgba(120,220,255,.55)'; ctx.beginPath(); ctx.moveTo(bx - w * .28, FLOOR); ctx.lineTo(bx - w * .18, FLOOR - h * .7); ctx.lineTo(bx - w * .05, FLOOR - h); ctx.lineTo(bx + w * .08, FLOOR - h * .62); ctx.lineTo(bx + w * .24, FLOOR); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(220,250,255,.65)'; ctx.beginPath(); ctx.moveTo(bx - w * .05, FLOOR - h); ctx.lineTo(bx + w * .08, FLOOR - h * .62); ctx.lineTo(bx - w * .02, FLOOR - h * .5); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(60,170,230,.6)'; ctx.beginPath(); ctx.moveTo(bx + w * .08, FLOOR - h * .62); ctx.lineTo(bx + w * .24, FLOOR); ctx.lineTo(bx, FLOOR); ctx.closePath(); ctx.fill();
          addGlow(bx, FLOOR - h * .4, w * .7, '#8fe8ff', .14 + .08 * pu); if (r1 > .55) { sparkle(bx - w * .05, FLOOR - h * 1.05, 5, '#ffffff', .5 + .5 * Math.abs(Math.sin(t * 2 + n))); }
        });
        cityRow(.5, 100, 23, 60, 115, cx, function (x, w, h, n, r1, r2) { const tw = Math.min(40, w * .6), bx = x; ctx.fillStyle = '#0b2342'; ctx.fillRect(bx + tw / 2 - 2, FLOOR - 8, 4, 8); for (let q = 0; q < 4; q++) { const wy = FLOOR - h * (q / 4.2) - 8, ww = tw * (1 - q * .2); ctx.fillStyle = '#0b2342'; ctx.beginPath(); ctx.moveTo(bx + tw / 2 - ww / 2, wy); ctx.lineTo(bx + tw / 2, wy - h * .36); ctx.lineTo(bx + tw / 2 + ww / 2, wy); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.moveTo(bx + tw / 2 - ww * .28, wy - h * .2); ctx.lineTo(bx + tw / 2, wy - h * .36); ctx.lineTo(bx + tw / 2 + ww * .28, wy - h * .2); ctx.closePath(); ctx.fill(); } });
        for (let i = 0; i < 95; i++) { const hr = hs(i * 1.3), x = ((hr * (W + 100) + Math.sin(t * .7 + i) * 22 - cx * (.18 + hs(i + 3) * .45)) % (W + 100) + W + 100) % (W + 100) - 50, y = ((hs(i + 7) * H + t * (28 + hs(i + 11) * 70)) % (H + 20)) - 10; ctx.fillStyle = 'rgba(255,255,255,' + (.5 + .45 * hr) + ')'; const sz = hr > .7 ? 3 : 2; ctx.fillRect(Math.round(x), Math.round(y), sz, sz); }
        const fg = ctx.createLinearGradient(0, FLOOR - 130, 0, FLOOR); fg.addColorStop(0, 'rgba(190,235,255,0)'); fg.addColorStop(1, 'rgba(190,235,255,' + (.34 + .08 * pu) + ')'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 130, W, 130);
      }
      function drawSwampBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#020a06'); g.addColorStop(.5, '#0b2e1a'); g.addColorStop(1, '#3a8a40'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const s of O.bg.stars) { const x = ((s.x - cx * .02) % PW + PW) % PW; if (x > W || s.y > 180) continue; ctx.fillStyle = 'rgba(200,255,200,' + (.2 + .35 * Math.abs(Math.sin(t * 1.4 + s.p))) + ')'; ctx.fillRect(Math.round(x), Math.round(s.y * .7), 2, 2); }
        const mx = W * .3, my = 140; addGlow(mx, my, 190, '#b8ff9a', .32 + .1 * pu); ctx.fillStyle = '#e8ffd0'; ctx.beginPath(); ctx.arc(mx, my, 56, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(120,170,90,.4)';[[-18, -12, 12], [14, 10, 15], [-6, 22, 8], [22, -22, 7]].forEach(function (q) { ctx.beginPath(); ctx.arc(mx + q[0], my + q[1], q[2], 0, 6.283); ctx.fill(); });
        for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(6,24,14,' + (.5 + k * .1) + ')'; for (let j = 0; j < 4; j++) { const x = ((j * 420 + t * (8 + k * 5) - cx * .02) % (W + 500) + W + 500) % (W + 500) - 250; ctx.beginPath(); ctx.ellipse(x, 70 + k * 34 + j * 9, 200 + k * 30, 16, 0, 0, 6.283); ctx.fill(); } }
        cityRow(.07, 300, 5, 120, 200, cx, function (x, w, h, n, r1) { drawDeadTree(x + w * .5, FLOOR, h * 1.5, n * 3, '#07241a', 9); });
        const fogb = function (y, a, sp) { ctx.fillStyle = 'rgba(120,220,130,' + a + ')'; for (let j = 0; j < 5; j++) { const x = ((j * 360 + t * sp - cx * .12) % (W + 600) + W + 600) % (W + 600) - 300; ctx.beginPath(); ctx.ellipse(x, y, 300, 24, 0, 0, 6.283); ctx.fill(); } };
        fogb(FLOOR - 210, .07, 9);
        cityRow(.16, 230, 13, 160, 260, cx, function (x, w, h, n, r1, r2) { drawDeadTree(x + w * .5, FLOOR, h * 1.5, n * 7 + 1, '#04150d', 11); ctx.strokeStyle = 'rgba(70,140,70,.55)'; ctx.lineWidth = 2; for (let m = 0; m < 4; m++) { const mx2 = x + w * .5 - 24 + m * 16, my2 = FLOOR - h * 1.1 + hs(n + m) * 50, ml = 36 + hs(n * 2 + m) * 50 + Math.sin(t * 1.3 + m + n) * 3; ctx.beginPath(); ctx.moveTo(mx2, my2); ctx.lineTo(mx2 + Math.sin(t * .8 + m) * 2, my2 + ml); ctx.stroke(); } });
        fogb(FLOOR - 130, .1, 14);
        cityRow(.3, 210, 29, 24, 46, cx, function (x, w, h, n, r1, r2, r3) {
          if (r3 < .2) return; const cc = r1 > .5 ? '#5fffd0' : '#b8ff5a', pl = .75 + .25 * Math.sin(t * 2.4 + n) + .15 * pu;
          ctx.fillStyle = '#0a2616'; ctx.fillRect(x + w * .5 - 3, FLOOR - h * .6, 6, h * .6); ctx.fillStyle = cc; ctx.globalAlpha = Math.min(1, pl); ctx.beginPath(); ctx.ellipse(x + w * .5, FLOOR - h * .62, h * .7, h * .42, 0, Math.PI, 2 * Math.PI); ctx.fill(); ctx.fillStyle = '#0a2616'; ctx.fillRect(x + w * .5 - h * .4, FLOOR - h * .62, 4, 3); ctx.globalAlpha = 1; addGlow(x + w * .5, FLOOR - h * .7, h * 2.4, cc, .28 * pl);
        });
        cityRow(.44, 34, 31, 48, 110, cx, function (x, w, h, n, r1, r2) { const sw = Math.sin(t * 1.4 + n) * 3; ctx.strokeStyle = '#04140a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.quadraticCurveTo(x + sw * .5, FLOOR - h * .5, x + sw, FLOOR - h); ctx.stroke(); if (r1 > .55) { ctx.fillStyle = '#3a2410'; ctx.fillRect(Math.round(x + sw - 3), Math.round(FLOOR - h - 14), 6, 16); } });
        for (let i = 0; i < 30; i++) { const x = ((hs(i * 1.9) * W * 1.6 + Math.sin(t * .6 + i) * 45 - cx * .5) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * .3, y = FLOOR - 50 - hs(i * 4.1) * 230 + Math.sin(t * .9 + i * 2) * 20; if (x < -10 || x > W + 10) continue; const a = .4 + .6 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = 'rgba(210,255,120,' + a + ')'; ctx.fillRect(Math.round(x), Math.round(y), 3, 3); addGlow(x, y, 18, '#d0ff70', .35 * a); }
        const wg = ctx.createLinearGradient(0, FLOOR - 30, 0, FLOOR); wg.addColorStop(0, 'rgba(120,255,90,.0)'); wg.addColorStop(1, 'rgba(90,230,70,.45)'); ctx.fillStyle = wg; ctx.fillRect(0, FLOOR - 30, W, 30);
        ctx.strokeStyle = 'rgba(190,255,150,.45)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const y = FLOOR - 12 + Math.sin(x * .05 + t * 2 + cx * .02) * 2; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
        ctx.strokeStyle = 'rgba(200,255,170,.55)'; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = ((hs(i * 2.7) * W * 1.2 - cx * .4) % (W * 1.2) + W * 1.2) % (W * 1.2), ph = ((t * .5 + hs(i) * 3) % 1), y = FLOOR - 4 - ph * 26, r = 2 + ph * 3; if (x > W) continue; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke(); }
        fogb(FLOOR - 40, .12, 20);
      }
      function drawDesertBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#1b72b0'); g.addColorStop(.55, '#62bde4'); g.addColorStop(1, '#ffe7a8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const sx = W * .68, sy = 150; ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * .05); ctx.fillStyle = 'rgba(255,250,200,' + (.14 + .05 * pu) + ')'; for (let k = 0; k < 14; k++) { ctx.rotate(Math.PI * 2 / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(420, -26); ctx.lineTo(420, 26); ctx.closePath(); ctx.fill(); } ctx.restore();
        addGlow(sx, sy, 200, '#fff6c0', .55); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(sx, sy, 52, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff09a'; ctx.beginPath(); ctx.arc(sx, sy, 44, 0, 6.283); ctx.fill();
        cityRow(.025, 360, 41, 16, 26, cx, function (x, w, h, n, r1, r2) { pxCloud(x, 80 + Math.round(r2 * 90), w * 1.4, 'rgba(255,255,255,.75)'); });
        const dune = function (par, base, amp, fill, edge, sd) { const off = cx * par; ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(0, FLOOR); for (let x = 0; x <= W + 8; x += 8) { const xx = x + off; ctx.lineTo(x, FLOOR - base + Math.sin(xx * .004 + sd) * amp + Math.sin(xx * .011 + sd * 2) * amp * .35); } ctx.lineTo(W + 8, FLOOR); ctx.closePath(); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= W + 8; x += 8) { const xx = x + off, y = FLOOR - base + Math.sin(xx * .004 + sd) * amp + Math.sin(xx * .011 + sd * 2) * amp * .35; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); };
        dune(.05, 130, 26, '#efc27a', 'rgba(255,240,190,.8)', 1);
        cityRow(.09, 720, 9, 200, 300, cx, function (x, w, h, n, r1, r2) {
          const bw = w * 1.5, px = x, pk = px + bw / 2, pt = FLOOR - h;
          ctx.fillStyle = '#f6cf86'; ctx.beginPath(); ctx.moveTo(px, FLOOR); ctx.lineTo(pk, pt); ctx.lineTo(pk + bw * .04, FLOOR); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#c48b48'; ctx.beginPath(); ctx.moveTo(pk, pt); ctx.lineTo(px + bw, FLOOR); ctx.lineTo(pk + bw * .04, FLOOR); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(120,70,20,.3)'; ctx.lineWidth = 1; for (let q = 1; q < 7; q++) { const yy = pt + (FLOOR - pt) * q / 7, hw = bw / 2 * q / 7; ctx.beginPath(); ctx.moveTo(pk - hw, yy); ctx.lineTo(pk + hw, yy); ctx.stroke(); }
        });
        dune(.13, 92, 20, '#dcA457'.toLowerCase(), 'rgba(255,225,160,.8)', 4);
        cityRow(.26, 340, 17, 70, 190, cx, function (x, w, h, n, r1, r2, r3) {
          const st = '#a8793c', sh = '#7a5326', ed = '#ffdca0', base = FLOOR - 18;
          if (r1 < .28) { [0, 1].forEach(function (k) { const cx2 = x + k * 70; ctx.fillStyle = st; ctx.fillRect(cx2, base - h, 22, h); ctx.fillStyle = sh; ctx.fillRect(cx2 + 14, base - h, 8, h); ctx.fillStyle = ed; ctx.fillRect(cx2, base - h, 3, h); ctx.fillStyle = st; ctx.fillRect(cx2 - 5, base - h - 9, 32, 9); }); ctx.fillStyle = st; ctx.fillRect(x - 5, base - h - 22, 102, 14); ctx.fillStyle = ed; ctx.fillRect(x - 5, base - h - 22, 102, 2); }
          else if (r1 < .55) { ctx.fillStyle = st; ctx.beginPath(); ctx.moveTo(x + 4, base); ctx.lineTo(x + 12, base - h * 1.1); ctx.lineTo(x + 20, base); ctx.closePath(); ctx.fill(); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(x + 12, base - h * 1.1); ctx.lineTo(x + 20, base); ctx.lineTo(x + 13, base); ctx.closePath(); ctx.fill(); const gl = .55 + .45 * Math.sin(t * 2 + n); ctx.fillStyle = 'rgba(90,255,230,' + gl + ')'; for (let q = 0; q < 4; q++)ctx.fillRect(x + 10, base - h * (.2 + q * .2), 4, 5); addGlow(x + 12, base - h * .5, 40, '#5fffe0', .18 * gl); }
          else if (r1 < .8) { ctx.fillStyle = st; ctx.fillRect(x, base - h * .6, 24, h * .6); ctx.fillStyle = sh; ctx.fillRect(x + 15, base - h * .6, 9, h * .6); ctx.fillStyle = ed; ctx.fillRect(x, base - h * .6, 3, h * .6); ctx.fillStyle = st; ctx.beginPath(); ctx.moveTo(x - 4, base - h * .6); ctx.lineTo(x + 12, base - h * .6 - 14); ctx.lineTo(x + 30, base - h * .6 - 4); ctx.lineTo(x + 28, base - h * .6); ctx.closePath(); ctx.fill(); ctx.fillStyle = sh; ctx.fillRect(x + 34, base - 14, 26, 14); ctx.fillRect(x + 66, base - 8, 16, 8); }
          else { ctx.fillStyle = st; ctx.fillRect(x, base - 46, 70, 46); ctx.fillStyle = sh; ctx.fillRect(x + 44, base - 46, 26, 46); ctx.fillStyle = ed; ctx.fillRect(x, base - 46, 70, 2); ctx.fillStyle = st; ctx.fillRect(x + 12, base - 70, 34, 24); ctx.fillStyle = sh; ctx.fillRect(x + 32, base - 70, 14, 24); }
        });
        cityRow(.38, 420, 31, 70, 130, cx, function (x, w, h, n, r1, r2, r3) {
          if (r3 < .5) return; const bx = x, by = FLOOR - 14, sw = Math.sin(t * 1.2 + n) * 2; ctx.strokeStyle = '#5a3a18'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 14, by - h * .5, bx + 22 + sw, by - h); ctx.stroke();
          ctx.strokeStyle = '#1f6a2e'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .55; ctx.beginPath(); ctx.moveTo(bx + 22 + sw, by - h); ctx.quadraticCurveTo(bx + 22 + sw + Math.cos(a) * 30, by - h + Math.sin(a) * 24 - 6, bx + 22 + sw + Math.cos(a) * 52, by - h + Math.sin(a) * 30 + 22); ctx.stroke(); }
        });
        dune(.5, 40, 10, '#bd8640', 'rgba(255,215,150,.7)', 7);
        ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 12) { const y = FLOOR - 120 - k * 7 + Math.sin(x * .03 + t * 2 + k) * 2.5; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
        for (let i = 0; i < 36; i++) { const hr = hs(i * 1.7), x = ((hr * (W + 80) - t * (120 + hr * 160) - cx * .6) % (W + 80) + W + 80) % (W + 80) - 40, y = FLOOR - 20 - hs(i * 3.3) * 210; ctx.fillStyle = 'rgba(255,236,190,' + (.25 + .3 * hr) + ')'; ctx.fillRect(Math.round(x), Math.round(y), hr > .6 ? 10 : 5, 2); }
      }
      function jelly(x, y, r, col, t, sd) {
        const pl = 1 + .12 * Math.sin(t * 2 + sd); ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = hexA(col, .5); ctx.beginPath(); ctx.ellipse(0, 0, r * pl, r * .8 / pl, 0, Math.PI, 2 * Math.PI); ctx.lineTo(r * pl * .85, r * .15); ctx.quadraticCurveTo(0, r * .35, -r * pl * .85, r * .15); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = hexA(col, .9); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, r * pl, r * .8 / pl, 0, Math.PI, 2 * Math.PI); ctx.stroke();
        ctx.strokeStyle = hexA(col, .55); ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * .3, r * .15); for (let q = 1; q <= 6; q++)ctx.lineTo(k * r * .3 + Math.sin(t * 2.2 + q * .9 + k + sd) * 4, r * .15 + q * r * .28); ctx.stroke(); }
        ctx.restore(); addGlow(x, y, r * 3, col, .22);
      }
      function drawAbyssBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#0b6aa0'); g.addColorStop(.45, '#073f70'); g.addColorStop(1, '#020a22'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createLinearGradient(0, 0, 0, FLOOR); rg.addColorStop(0, 'rgba(170,235,255,' + (.2 + .06 * pu) + ')'); rg.addColorStop(1, 'rgba(170,235,255,0)'); ctx.fillStyle = rg;
        for (let i = 0; i < 7; i++) { const x0 = ((i * 230 + 60 - cx * .04) % (W + 400) + W + 400) % (W + 400) - 200, sw = Math.sin(t * .35 + i * 1.7) * 28; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 46, 0); ctx.lineTo(x0 + 46 - 170 + sw, FLOOR); ctx.lineTo(x0 - 170 + sw, FLOOR); ctx.closePath(); ctx.fill(); } ctx.restore();
        { const wx = ((t * 16 - cx * .03) % (W + 900) + W + 900) % (W + 900) - 450, wy = 150 + Math.sin(t * .25) * 14; ctx.fillStyle = 'rgba(4,28,62,.6)'; ctx.beginPath(); ctx.ellipse(wx, wy, 200, 44, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.moveTo(wx - 170, wy - 4); ctx.quadraticCurveTo(wx - 240, wy - 40 + Math.sin(t * .8) * 10, wx - 290, wy - 56); ctx.quadraticCurveTo(wx - 250, wy - 8, wx - 290, wy + 34); ctx.quadraticCurveTo(wx - 230, wy + 10, wx - 170, wy + 8); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(wx + 30, wy + 30); ctx.lineTo(wx + 90, wy + 90); ctx.lineTo(wx + 90, wy + 26); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(90,160,210,.25)'; ctx.beginPath(); ctx.ellipse(wx + 20, wy + 20, 160, 16, .05, 0, 6.283); ctx.fill(); }
        cityRow(.08, 360, 5, 90, 220, cx, function (x, w, h, n, r1, r2) { ctx.fillStyle = '#04163a'; ctx.beginPath(); ctx.moveTo(x - w * .2, FLOOR); ctx.lineTo(x + w * .08, FLOOR - h * .7); ctx.lineTo(x + w * .2, FLOOR - h); ctx.lineTo(x + w * .34, FLOOR - h * .55); ctx.lineTo(x + w * .6, FLOOR - h * .85); ctx.lineTo(x + w * 1.1, FLOOR); ctx.closePath(); ctx.fill(); });
        for (let s = 0; s < 4; s++) {
          const dir = s % 2 ? 1 : -1, gx = ((t * (26 + s * 9) * dir + s * 460 - cx * (.04 + s * .02)) % (W + 500) + W + 500) % (W + 500) - 250, gy = 110 + s * 80 + Math.sin(t * .4 + s) * 14;
          for (let f = 0; f < 9; f++) { const fx = gx + (f % 3) * 26 * dir * -1 + hs(f + s) * 14, fy = gy + Math.floor(f / 3) * 16 + Math.sin(t * 2 + f) * 4; ctx.fillStyle = s % 2 ? '#0b2f55' : '#2a8ab8'; ctx.fillRect(Math.round(fx), Math.round(fy), 9, 4); ctx.beginPath(); ctx.moveTo(fx + (dir > 0 ? 0 : 9), fy + 2); ctx.lineTo(fx + (dir > 0 ? -5 : 14), fy - 2); ctx.lineTo(fx + (dir > 0 ? -5 : 14), fy + 6); ctx.closePath(); ctx.fill(); }
        }
        for (let i = 0; i < 7; i++) { const col = i % 2 ? '#6af0ff' : '#ff7ad9', x = ((hs(i * 3.3) * W * 1.5 - cx * (.22 + hs(i) * .15)) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * .25, y = ((hs(i * 5.1) * 340 + 120 - t * (6 + hs(i + 2) * 8)) % 330 + 330) % 330 + 90; if (x < -60 || x > W + 60) continue; jelly(x, y, 14 + hs(i * 2.3) * 16, col, t, i); }
        cityRow(.2, 200, 13, 50, 130, cx, function (x, w, h, n, r1, r2, r3) { const cc = r1 > .5 ? '#ff6ab8' : '#4ae6ff'; ctx.strokeStyle = '#05223e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * .5, bx = x + w * .4, ex = bx + Math.cos(a) * h * .8, ey = FLOOR - Math.sin(-a) * h * .9; ctx.beginPath(); ctx.moveTo(bx, FLOOR); ctx.quadraticCurveTo(bx + (ex - bx) * .4 + Math.sin(t + k) * 3, FLOOR - h * .5, ex, ey); ctx.stroke(); ctx.fillStyle = cc; ctx.globalAlpha = .7 + .3 * Math.sin(t * 2 + n + k); ctx.fillRect(Math.round(ex) - 3, Math.round(ey) - 3, 6, 6); addGlow(ex, ey, 22, cc, .3); ctx.globalAlpha = 1; } ctx.lineCap = 'butt'; });
        cityRow(.38, 64, 23, 90, 230, cx, function (x, w, h, n, r1) { ctx.strokeStyle = 'rgba(8,72,80,.85)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, FLOOR); for (let q = 1; q <= 8; q++)ctx.lineTo(x + Math.sin(t * 1.1 + q * .6 + n) * (q * 2.2), FLOOR - h * q / 8); ctx.stroke(); });
        ctx.strokeStyle = 'rgba(190,240,255,.4)'; ctx.lineWidth = 2; for (let i = 0; i < 46; i++) { const hr = hs(i * 1.9), x = ((hr * (W + 60) + Math.sin(t + i) * 10 - cx * (.15 + hr * .35)) % (W + 60) + W + 60) % (W + 60) - 30, y = (((hs(i + 5) * H - t * (22 + hr * 46)) % H) + H) % H, r = 1.5 + hr * 3.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke(); }
        const fg = ctx.createLinearGradient(0, FLOOR - 110, 0, FLOOR); fg.addColorStop(0, 'rgba(10,60,110,0)'); fg.addColorStop(1, 'rgba(10,60,110,.45)'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 110, W, 110);
      }
      function drawHauntBg(L, O, cx, t, pu) {
        const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#06040e'); g.addColorStop(.55, '#1a1038'); g.addColorStop(1, '#4a2a62'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const s of O.bg.stars) { const x = ((s.x - cx * .02) % PW + PW) % PW; if (x > W || s.y > 200) continue; ctx.fillStyle = 'rgba(235,225,255,' + (.2 + .35 * Math.abs(Math.sin(t * 1.3 + s.p))) + ')'; ctx.fillRect(Math.round(x), Math.round(s.y * .75), 2, 2); }
        const mx = W * .7, my = 150; addGlow(mx, my, 230, '#e8dcff', .36 + .1 * pu); ctx.fillStyle = '#f6f0ff'; ctx.beginPath(); ctx.arc(mx, my, 62, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(170,150,205,.45)';[[-20, -14, 13], [18, 12, 17], [-8, 26, 9], [26, -24, 8], [-30, 16, 7]].forEach(function (q) { ctx.beginPath(); ctx.arc(mx + q[0], my + q[1], q[2], 0, 6.283); ctx.fill(); });
        for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(14,8,32,' + (.55 + k * .1) + ')'; for (let j = 0; j < 3; j++) { const x = ((j * 480 + t * (7 + k * 4) - cx * .02 + k * 120) % (W + 600) + W + 600) % (W + 600) - 300; ctx.beginPath(); ctx.ellipse(x, 120 + k * 26 + j * 12, 220, 14 + k * 3, -.05, 0, 6.283); ctx.fill(); } }
        cityRow(.08, 980, 5, 240, 320, cx, function (x, w, h, n, r1, r2, r3) {
          const bx = x, col = '#0b0716', bh = h * .6;
          ctx.fillStyle = col; ctx.fillRect(bx, FLOOR - bh, w * 1.1, bh); ctx.fillRect(bx + w * .3, FLOOR - h, w * .28, h); ctx.beginPath(); ctx.moveTo(bx + w * .26, FLOOR - h); ctx.lineTo(bx + w * .44, FLOOR - h - h * .32); ctx.lineTo(bx + w * .62, FLOOR - h); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(bx - 8, FLOOR - bh); ctx.lineTo(bx + w * .22, FLOOR - bh - h * .18); ctx.lineTo(bx + w * .34, FLOOR - bh); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx + w * .56, FLOOR - bh); ctx.lineTo(bx + w * .86, FLOOR - bh - h * .2); ctx.lineTo(bx + w * 1.16, FLOOR - bh); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(200,170,255,.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + w * .26, FLOOR - h); ctx.lineTo(bx + w * .44, FLOOR - h - h * .32); ctx.lineTo(bx + w * .62, FLOOR - h); ctx.stroke();
          for (let q = 0; q < 9; q++) {
            const wx = q < 3 ? bx + 10 + q * (w * .3) : (q < 6 ? bx + w * .34 + ((q - 3) % 1) * 0 + (q - 3) * 0 + 6 : bx + w * .62 + (q - 6) * (w * .16)), wy = q < 3 ? FLOOR - bh + 22 : (q < 6 ? FLOOR - h + 24 + (q - 3) * 40 : FLOOR - bh + 22);
            const on = hs(n * 3.3 + q + Math.floor(t * (.7 + hs(q) * .6))) > .42, fl = on ? (.7 + .3 * Math.sin(t * 9 + q * 3)) : 0; if (!on) continue; const wc = q % 3 === 0 ? '#9dff8a' : '#ffd070'; ctx.fillStyle = wc; ctx.globalAlpha = fl; ctx.fillRect(Math.round(wx), Math.round(wy), 10, 16); addGlow(wx + 5, wy + 8, 34, wc, .35 * fl); ctx.globalAlpha = 1;
          }
        });
        cityRow(.17, 300, 13, 150, 230, cx, function (x, w, h, n, r1) { drawDeadTree(x + w * .5, FLOOR, h * 1.5, n * 9 + 3, '#080512', 10); });
        cityRow(.3, 66, 17, 22, 44, cx, function (x, w, h, n, r1, r2, r3) { ctx.fillStyle = '#120b24'; if (r1 < .5) { rr(ctx, x, FLOOR - h, 24, h, 10); ctx.fill(); ctx.fillStyle = 'rgba(190,170,230,.3)'; ctx.fillRect(x + 10, FLOOR - h + 6, 4, h * .5); ctx.fillRect(x + 5, FLOOR - h + 12, 14, 3); } else { ctx.fillRect(x + 9, FLOOR - h - 10, 6, h + 10); ctx.fillRect(x + 1, FLOOR - h + 2, 22, 6); } ctx.fillStyle = 'rgba(190,170,230,.2)'; ctx.fillRect(x, FLOOR - h, 2, h); });
        ctx.fillStyle = '#0d0819'; ctx.fillRect(0, FLOOR - 30, W, 3); { const off = cx * .34; for (let x = -((off % 14) + 14) % 14; x < W; x += 14) { ctx.fillRect(x, FLOOR - 44, 3, 44); ctx.beginPath(); ctx.moveTo(x - 1, FLOOR - 44); ctx.lineTo(x + 1.5, FLOOR - 54); ctx.lineTo(x + 4, FLOOR - 44); ctx.fill(); } }
        cityRow(.42, 520, 29, 26, 38, cx, function (x, w, h, n, r1, r2, r3) { if (r3 < .45) return; const fl = .8 + .2 * Math.sin(t * 6 + n) + .15 * pu; ctx.fillStyle = '#e8701a'; ctx.beginPath(); ctx.ellipse(x, FLOOR - h * .5, h * .62, h * .5, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#b84a0a'; ctx.fillRect(x - 3, FLOOR - h * 1.02, 6, 7); ctx.fillStyle = '#ffe070'; ctx.globalAlpha = Math.min(1, fl); ctx.beginPath(); ctx.moveTo(x - h * .34, FLOOR - h * .62); ctx.lineTo(x - h * .12, FLOOR - h * .62); ctx.lineTo(x - h * .23, FLOOR - h * .78); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + h * .12, FLOOR - h * .62); ctx.lineTo(x + h * .34, FLOOR - h * .62); ctx.lineTo(x + h * .23, FLOOR - h * .78); ctx.closePath(); ctx.fill(); ctx.fillRect(x - h * .3, FLOOR - h * .34, h * .6, 5); ctx.globalAlpha = 1; addGlow(x, FLOOR - h * .5, h * 2.4, '#ff9a2a', .35 * fl); });
        for (let i = 0; i < 4; i++) { const x = ((i * 330 + t * (14 + i * 5) - cx * .1) % (W + 500) + W + 500) % (W + 500) - 250, y = 210 + i * 50 + Math.sin(t * .9 + i * 2) * 18, a = .3 + .15 * Math.sin(t * 1.2 + i); ctx.fillStyle = 'rgba(235,235,255,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 20, Math.PI, 2 * Math.PI); ctx.lineTo(x + 20, y + 34); for (let q = 0; q < 4; q++)ctx.lineTo(x + 20 - (q + 1) * 10, y + 34 + (q % 2 ? -6 : 6)); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(10,6,24,' + (a * 2.2) + ')'; ctx.beginPath(); ctx.ellipse(x - 7, y + 2, 3, 5, 0, 0, 6.283); ctx.ellipse(x + 7, y + 2, 3, 5, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + 14, 4, 6, 0, 0, 6.283); ctx.fill(); }
        for (let i = 0; i < 9; i++) { const dir = i % 2 ? 1 : -1, x = ((hs(i * 2.3) * (W + 400) + t * (60 + hs(i) * 50) * dir - cx * .2) % (W + 400) + W + 400) % (W + 400) - 200, y = 70 + hs(i * 4.7) * 220 + Math.sin(t * 3 + i * 2) * 14, fw = Math.sin(t * 14 + i * 3) * 7; ctx.fillStyle = '#07040e'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y - 5 + fw); ctx.lineTo(x - 8, y + 2); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y - 5 + fw); ctx.lineTo(x + 8, y + 2); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 2, y - 2, 4, 6); }
        for (let i = 0; i < 14; i++) { const x = ((hs(i * 1.9) * W * 1.4 + Math.sin(t * .5 + i) * 30 - cx * .45) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, y = FLOOR - 40 - hs(i * 3.7) * 190 + Math.sin(t * 1.1 + i * 2) * 16, a = .4 + .5 * Math.abs(Math.sin(t * 2.3 + i)); if (x < -10 || x > W + 10) continue; addGlow(x, y, 20, '#7fe8ff', .5 * a); ctx.fillStyle = 'rgba(190,250,255,' + a + ')'; ctx.fillRect(Math.round(x), Math.round(y), 3, 4); }
        const fg = ctx.createLinearGradient(0, FLOOR - 150, 0, FLOOR); fg.addColorStop(0, 'rgba(150,120,200,0)'); fg.addColorStop(1, 'rgba(150,120,200,' + (.32 + .06 * pu) + ')'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 150, W, 150);
        ctx.fillStyle = 'rgba(170,150,215,.08)'; for (let j = 0; j < 5; j++) { const x = ((j * 340 + t * 18 - cx * .25) % (W + 600) + W + 600) % (W + 600) - 300; ctx.beginPath(); ctx.ellipse(x, FLOOR - 24, 300, 20, 0, 0, 6.283); ctx.fill(); }
      }
      function drawBg(L, O, cx, t) {
        if (L.west) return drawWestBg(L, O, cx, t);
        if (L.bgx) { const pu = Aud.fileOn ? Aud.pulseLevel() : Math.pow(1 - beatPhase(L), 3); S.pulse = pu; return ({ neon: drawNeonBg, cyber: drawCyberBg, mill: drawMillBg, space: drawSpaceBg, ice: drawIceBg, swamp: drawSwampBg, desert: drawDesertBg, abyss: drawAbyssBg, haunt: drawHauntBg })[L.bgx](L, O, cx, t, pu); }
        if (L.city) { const pu = Aud.fileOn ? Aud.pulseLevel() : Math.pow(1 - beatPhase(L), 3); S.pulse = pu; return drawCityBg(L, O, cx, t, pu); }
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, L.top); g.addColorStop(1, L.bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const pulse = Aud.fileOn ? Aud.pulseLevel() : Math.pow(1 - beatPhase(L), 3); S.pulse = pulse;
        ctx.fillStyle = hexA(L.acc, .04 + .1 * pulse); ctx.fillRect(0, 0, W, H);
        for (const s of O.bg.stars) { const x = ((s.x - cx * .05) % PW + PW) % PW; if (x > W) continue; ctx.fillStyle = 'rgba(255,255,255,' + (.35 + .35 * Math.sin(t * 2 + s.p)) + ')'; ctx.fillRect(x, s.y, s.s, s.s); }
        layer(O.bg.far, .12, L.shape, 'rgba(0,0,0,.25)', hexA(L.acc, .18), cx);
        layer(O.bg.near, .3, L.shape, 'rgba(0,0,0,.42)', hexA(L.acc, .35), cx);
        if (L.rain) {
          const fg = ctx.createLinearGradient(0, FLOOR - 180, 0, FLOOR); fg.addColorStop(0, 'rgba(130,140,160,0)'); fg.addColorStop(1, 'rgba(130,140,160,.22)'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR - 180, W, 180);
          ctx.strokeStyle = 'rgba(200,215,235,.22)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 90; i++) { const rx = (i * 97 + t * 140) % (W + 60), ry = ((i * 53 + t * 760) % (H + 40)) - 20; ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); } ctx.stroke();
        }
      }
      function drawFloor(L, O, cx) {
        const x0 = cx - 10, x1 = cx + W + 10;
        ctx.fillStyle = L.ground || 'rgba(4,4,18,.94)'; ctx.fillRect(x0, 0, W + 20, CEIL);
        ctx.fillStyle = L.acc; ctx.fillRect(x0, CEIL - 3, W + 20, 3);
        ctx.fillStyle = hexA(L.acc, .12 + .15 * S.pulse); ctx.fillRect(x0, CEIL, W + 20, 8);
        for (let x = Math.ceil(x0 / 80) * 80; x < x1; x += 80) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(x, 0, 2, CEIL - 3); }
        const piece = (a, b) => {
          ctx.fillStyle = L.ground || 'rgba(4,4,18,.95)'; ctx.fillRect(a, FLOOR, b - a, H - FLOOR);
          ctx.fillStyle = hexA(L.acc, .12 + .15 * S.pulse); ctx.fillRect(a, FLOOR - 8, b - a, 8);
          ctx.save();
          ctx.shadowColor = L.acc;
          ctx.shadowBlur = 10 + 8 * S.pulse;
          ctx.fillStyle = L.acc; ctx.fillRect(a, FLOOR, b - a, 3 + S.pulse * 2);
          ctx.restore();
          ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let x = Math.ceil(a / T) * T; x < b; x += T)ctx.fillRect(x, FLOOR + 6, 2, H - FLOOR);
          ctx.fillStyle = hexA(L.acc, .08);
          for (let x = Math.ceil(a / 20) * 20; x < b; x += 20) {
            ctx.fillRect(x, FLOOR + 18 + ((Math.floor(x / 20) * 13) % 54), 2, 2);
            ctx.fillRect(x + 7, FLOOR + 34 + ((Math.floor(x / 20) * 19) % 70), 1, 1);
          }
        };
        let cur = x0;
        for (const h of O.holes) {
          if (h.b < x0) continue; if (h.a > x1) break; if (h.a > cur) piece(cur, h.a);
          const lg = ctx.createLinearGradient(0, FLOOR, 0, H); lg.addColorStop(0, hexA(L.haz, 0)); lg.addColorStop(1, hexA(L.haz, .5)); ctx.fillStyle = lg; ctx.fillRect(h.a, FLOOR, h.b - h.a, H - FLOOR);
          ctx.fillStyle = L.haz; ctx.fillRect(h.a - 3, FLOOR, 3, H - FLOOR); ctx.fillRect(h.b, FLOOR, 3, H - FLOOR); cur = Math.max(cur, h.b);
        }
        if (cur < x1) piece(cur, x1);
      }
      function drawObjects(L, O, cx, t) {
        const x0 = cx - 80, x1 = cx + W + 80, acc = L.acc, haz = L.haz;
        for (const b of O.blocks) {
          if (b.x + b.w < x0 || b.x > x1) continue;
          if (L.west) {
            for (let i = 0; i < b.w / T; i++)for (let j = 0; j < b.h / T; j++) {
              const bx = b.x + i * T, by = b.y + j * T;
              ctx.fillStyle = '#c4492b'; ctx.fillRect(bx, by, T, T); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(bx, by + T * .32, T, 3); ctx.fillRect(bx, by + T * .68, T, 3);
              ctx.fillStyle = '#f0d9b0'; ctx.fillRect(bx + 7, by + 14, T - 14, 12); ctx.fillStyle = '#2a0c08'; ctx.font = 'bold 9px monospace'; ctx.fillText('TNT', bx + 10, by + 24);
              ctx.strokeStyle = '#2a0c08'; ctx.lineWidth = 3; ctx.strokeRect(bx + 1.5, by + 1.5, T - 3, T - 3);
            }
            ctx.strokeStyle = L.acc; ctx.lineWidth = 1.5; ctx.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1); continue;
          }
          ctx.save();
          ctx.shadowColor = hexA(acc, .28);
          ctx.shadowBlur = 12;
          const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
          bg.addColorStop(0, hexA(acc, .18));
          bg.addColorStop(.08, '#15153b');
          bg.addColorStop(1, '#080819');
          ctx.fillStyle = bg; ctx.fillRect(b.x, b.y, b.w, b.h);
          ctx.shadowBlur = 0;
          ctx.fillStyle = hexA(acc, .9); ctx.fillRect(b.x, b.y, b.w, 2);
          ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(b.x + 2, b.y + 3, b.w - 4, 2);
          ctx.fillStyle = hexA(acc, .48);
          for (let i = 0; i < b.w / 10; i++) {
            const px = b.x + i * 10 + Math.floor(hs(i * 3.1 + b.x) * 7);
            ctx.fillRect(px, b.y + 5 + Math.floor(hs(i * 5.7 + b.y) * 23), i % 5 === 0 ? 3 : 2, 1);
          }
          ctx.strokeStyle = hexA(acc, .35); ctx.lineWidth = 1;
          for (let i = 0; i < b.w / T; i++)for (let j = 0; j < b.h / T; j++)ctx.strokeRect(b.x + i * T + 4.5, b.y + j * T + 4.5, T - 9, T - 9);
          ctx.strokeStyle = acc; ctx.lineWidth = 2.5; ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
          ctx.restore();
        }
        ctx.beginPath();
        for (const s of O.spikes) {
          if (s.x < x0 || s.x > x1) continue;
          if (s.dn) { ctx.moveTo(s.x + 2, s.y); ctx.lineTo(s.x + 20, s.y + 38); ctx.lineTo(s.x + 38, s.y); }
          else { ctx.moveTo(s.x + 2, s.y + 40); ctx.lineTo(s.x + 20, s.y + 2); ctx.lineTo(s.x + 38, s.y + 40); }
          ctx.closePath();
        }
        ctx.fillStyle = '#0a0a18'; ctx.fill(); ctx.lineJoin = 'round';
        ctx.save();
        ctx.shadowColor = haz;
        ctx.shadowBlur = 14;
        ctx.strokeStyle = hexA(haz, .28); ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = haz; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
        for (const q of O.pads) {
          if (q.x < x0 || q.x > x1) continue;
          const y = q.dn ? q.y : q.y + 32, gl = .5 + .5 * Math.sin(t * 8);
          ctx.save();
          ctx.shadowColor = '#ffd23f';
          ctx.shadowBlur = 10 + gl * 14;
          ctx.fillStyle = 'rgba(255,210,63,' + (.2 + .25 * gl) + ')'; ctx.fillRect(q.x + 2, q.dn ? q.y : q.y + 20, T - 4, 20);
          ctx.fillStyle = '#ffd23f'; rr(ctx, q.x + 4, y, T - 8, 8, 3); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#fff7c2';
          for (let i = 0; i < 4; i++) ctx.fillRect(q.x + 8 + i * 7, y + 2, i % 2 ? 4 : 2, 2);
          ctx.restore();
        }
        for (const o of O.orbs) {
          if (o.x < x0 || o.x > x1) continue;
          const pu = 1 + .12 * Math.sin(t * 6); ctx.globalAlpha = o.u ? .25 : 1;
          ctx.save();
          ctx.shadowColor = '#ffd23f';
          ctx.shadowBlur = 20;
          ctx.fillStyle = 'rgba(255,210,63,.25)'; ctx.beginPath(); ctx.arc(o.x, o.y, 22 * pu, 0, 6.283); ctx.fill();
          ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(o.x, o.y, 13, 0, 6.283); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(o.x, o.y, 5, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
          ctx.restore();
        }
        for (const o of O.ports) {
          if (o.x < x0 || o.x > x1) continue;
          const col = o.type === 'g' ? (o.to === -1 ? '#ff3df0' : '#3df0ff') : (o.mul > 1 ? '#ffb020' : '#4aa8ff');
          const gr = ctx.createLinearGradient(o.x - 16, 0, o.x + 16, 0); gr.addColorStop(0, hexA(col, 0)); gr.addColorStop(.5, hexA(col, .6)); gr.addColorStop(1, hexA(col, 0));
          ctx.fillStyle = gr; ctx.fillRect(o.x - 16, CEIL, 32, FLOOR - CEIL);
          ctx.strokeStyle = col; ctx.lineWidth = 3;
          const dv = o.type === 'g' ? (o.to === -1 ? -1 : 1) : 1;
          for (let k = 0; k < 6; k++) {
            const y = CEIL + 20 + (((k * 60 + t * 100 * dv) % 360) + 360) % 360; ctx.beginPath();
            if (o.type === 'g') { const u = o.to === -1; ctx.moveTo(o.x - 9, y + (u ? 6 : -6)); ctx.lineTo(o.x, y + (u ? -5 : 5)); ctx.lineTo(o.x + 9, y + (u ? 6 : -6)); }
            else { const f = o.mul > 1; ctx.moveTo(o.x + (f ? -6 : 6), y - 9); ctx.lineTo(o.x + (f ? 6 : -6), y); ctx.lineTo(o.x + (f ? -6 : 6), y + 9); }
            ctx.stroke();
          }
        }
        for (const s of O.saws) {
          if (s.x < x0 || s.x > x1) continue;
          const y = sawY(s, t);
          if (s.mv) { ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y - s.mv.amp); ctx.stroke(); }
          ctx.save(); ctx.translate(s.x, y); ctx.rotate(t * 9);
          ctx.shadowColor = haz;
          ctx.shadowBlur = 18;
          ctx.beginPath(); for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10, r = k % 2 ? 18 : 27; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
          ctx.fillStyle = '#8b90a8'; ctx.fill(); ctx.strokeStyle = hexA(haz, .35); ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = haz; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.fillStyle = '#14142a'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
        }
        for (const m of S.msl) {
          ctx.fillStyle = '#e9e9f7'; ctx.fillRect(m.x - 22, m.y - 7, 36, 14);
          ctx.beginPath(); ctx.moveTo(m.x - 22, m.y - 7); ctx.lineTo(m.x - 34, m.y); ctx.lineTo(m.x - 22, m.y + 7); ctx.closePath(); ctx.fillStyle = haz; ctx.fill();
          ctx.fillStyle = haz; ctx.fillRect(m.x - 4, m.y - 7, 6, 14);
          ctx.fillStyle = '#ffcf33'; const fl = 10 + Math.random() * 8; ctx.beginPath(); ctx.moveTo(m.x + 14, m.y - 5); ctx.lineTo(m.x + 14 + fl, m.y); ctx.lineTo(m.x + 14, m.y + 5); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(m.x - 22, m.y - 7, 36, 14);
        }
        for (const s of O.shards) {
          if (s.u || s.x < x0 || s.x > x1) continue;
          const y = s.y + Math.sin(t * 4 + s.x * .01) * 3;
          ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(s.x, y, 11, 0, 6.283); ctx.fill();
          ctx.beginPath(); ctx.moveTo(s.x, y - 7); ctx.lineTo(s.x + 5, y); ctx.lineTo(s.x, y + 7); ctx.lineTo(s.x - 5, y); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.stroke();
        }
        for (const o of O.coins) {
          if (o.x < x0 || o.x > x1) continue;
          const got = save.lv[S.lvl] && save.lv[S.lvl].coins[o.i];
          ctx.globalAlpha = o.u ? .2 : (got ? .5 : 1);
          const y = o.y + Math.sin(t * 3 + o.i) * 4, sx = Math.abs(Math.cos(t * 3 + o.i)) * .7 + .3;
          ctx.save();
          ctx.shadowColor = '#ffd23f';
          ctx.shadowBlur = 16;
          ctx.fillStyle = 'rgba(255,210,63,.25)'; ctx.beginPath(); ctx.arc(o.x, y, 24, 0, 6.283); ctx.fill();
          ctx.save(); ctx.translate(o.x, y); ctx.scale(sx, 1);
          ctx.fillStyle = got ? '#8fd3ff' : '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.stroke();
          ctx.strokeStyle = '#fff7c2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.283); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.fillRect(-2, -8, 4, 3); ctx.restore();
          ctx.restore(); ctx.globalAlpha = 1;
        }
        if (O.end < x1) {
          for (let j = 0; j < (FLOOR - CEIL) / 20; j++)for (let i = 0; i < 2; i++) { ctx.fillStyle = ((i + j) & 1) ? '#fff' : '#111'; ctx.fillRect(O.end + i * 20, CEIL + j * 20, 20, 20); }
          const gr = ctx.createLinearGradient(O.end - 80, 0, O.end, 0); gr.addColorStop(0, hexA('#ffffff', 0)); gr.addColorStop(1, hexA('#ffffff', .35)); ctx.fillStyle = gr; ctx.fillRect(O.end - 80, CEIL, 80, FLOOR - CEIL);
        }
      }

      /* cube + costumes + faces */
      function face(c, h, f) {
        if (f === 'cyclops') { c.fillStyle = '#fff'; c.fillRect(-h * .42, -h * .42, h * .84, h * .72); c.fillStyle = '#111'; c.fillRect(0, -h * .26, h * .36, h * .42); c.fillRect(-h * .3, h * .45, h * .6, h * .12); return; }
        if (f === 'sleepy') { c.fillStyle = '#111'; c.fillRect(-h * .62, -h * .1, h * .5, h * .14); c.fillRect(h * .12, -h * .1, h * .5, h * .14); c.fillRect(-h * .2, h * .4, h * .4, h * .12); return; }
        if (f === 'robot') { c.fillStyle = '#ff3355'; c.fillRect(-h * .62, -h * .3, h * .46, h * .32); c.fillRect(h * .16, -h * .3, h * .46, h * .32); c.fillStyle = '#111'; c.fillRect(-h * .5, h * .4, h, h * .14); return; }
        c.fillStyle = '#fff'; c.fillRect(-h * .62, -h * .35, h * .5, h * .52); c.fillRect(h * .12, -h * .35, h * .5, h * .52);
        c.fillStyle = '#111'; c.fillRect(-h * .3, -h * .2, h * .26, h * .34); c.fillRect(h * .44, -h * .2, h * .26, h * .34);
        if (f === 'happy') { c.fillRect(-h * .35, h * .42, h * .7, h * .14); c.fillRect(-h * .45, h * .32, h * .12, h * .12); c.fillRect(h * .33, h * .32, h * .12, h * .12); }
        if (f === 'cat') { c.strokeStyle = '#111'; c.lineWidth = Math.max(1.5, h * .09); c.beginPath(); c.moveTo(-h * .4, h * .35); c.lineTo(-h * 1.0, h * .25); c.moveTo(-h * .4, h * .5); c.lineTo(-h * 1.0, h * .6); c.moveTo(h * .4, h * .35); c.lineTo(h * 1.0, h * .25); c.moveTo(h * .4, h * .5); c.lineTo(h * 1.0, h * .6); c.stroke(); c.fillStyle = '#111'; c.fillRect(-h * .1, h * .3, h * .2, h * .12); }
        if (f === 'angry') { c.strokeStyle = '#111'; c.lineWidth = Math.max(2, h * .16); c.beginPath(); c.moveTo(-h * .75, -h * .62); c.lineTo(-h * .1, -h * .38); c.moveTo(h * .75, -h * .62); c.lineTo(h * .1, -h * .38); c.stroke(); }
      }
      function costume(c, h, id) {
        c.lineWidth = Math.max(1.5, h * .12); c.strokeStyle = '#050510'; c.lineJoin = 'round';
        switch (id) {
          case 'cap': c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(-h, -h + 2); c.quadraticCurveTo(-h, -h - h * .95, 0, -h - h * .75); c.quadraticCurveTo(h * .9, -h - h * .6, h * .95, -h + 2); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#b5202c'; c.fillRect(h * .3, -h - 1, h * 1.1, h * .24); c.strokeRect(h * .3, -h - 1, h * 1.1, h * .24); break;
          case 'crown': c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-h * .8, -h + 1); c.lineTo(-h * .8, -h - h * .7); c.lineTo(-h * .4, -h - h * .3); c.lineTo(0, -h - h * .85); c.lineTo(h * .4, -h - h * .3); c.lineTo(h * .8, -h - h * .7); c.lineTo(h * .8, -h + 1); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#ff2a6d'; c.beginPath(); c.arc(0, -h - h * .25, h * .14, 0, 6.283); c.fill(); break;
          case 'horns': c.fillStyle = '#e8281c';
            c.beginPath(); c.moveTo(-h * .8, -h + 2); c.lineTo(-h * 1.05, -h - h * .85); c.lineTo(-h * .3, -h + 2); c.closePath(); c.fill(); c.stroke();
            c.beginPath(); c.moveTo(h * .8, -h + 2); c.lineTo(h * 1.05, -h - h * .85); c.lineTo(h * .3, -h + 2); c.closePath(); c.fill(); c.stroke(); break;
          case 'halo': c.strokeStyle = '#050510'; c.lineWidth = h * .34; c.beginPath(); c.ellipse(0, -h - h * .55, h * .62, h * .2, 0, 0, 6.283); c.stroke();
            c.strokeStyle = '#ffe36b'; c.lineWidth = h * .18; c.beginPath(); c.ellipse(0, -h - h * .55, h * .62, h * .2, 0, 0, 6.283); c.stroke(); break;
          case 'phones': c.strokeStyle = '#050510'; c.lineWidth = h * .36; c.beginPath(); c.arc(0, 0, h * 1.06, Math.PI, 2 * Math.PI); c.stroke();
            c.strokeStyle = '#33384f'; c.lineWidth = h * .2; c.beginPath(); c.arc(0, 0, h * 1.06, Math.PI, 2 * Math.PI); c.stroke();
            c.fillStyle = '#ff2a6d'; c.lineWidth = Math.max(1.5, h * .1); c.strokeStyle = '#050510'; c.fillRect(-h * 1.28, -h * .35, h * .34, h * .7); c.strokeRect(-h * 1.28, -h * .35, h * .34, h * .7); c.fillRect(h * .94, -h * .35, h * .34, h * .7); c.strokeRect(h * .94, -h * .35, h * .34, h * .7); break;
          case 'wizard': c.fillStyle = '#6a2fd0'; c.beginPath(); c.moveTo(-h * .9, -h + 2); c.lineTo(h * .1, -h - h * 1.7); c.lineTo(h * .9, -h + 2); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#4a1fa0'; c.fillRect(-h * 1.15, -h - 1, h * 2.3, h * .26); c.strokeRect(-h * 1.15, -h - 1, h * 2.3, h * .26);
            c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -h - h * .7, h * .17, 0, 6.283); c.fill(); break;
          case 'antenna': c.strokeStyle = '#050510'; c.lineWidth = h * .22; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, -h - h * .75); c.stroke();
            c.fillStyle = '#ff2a6d'; c.lineWidth = Math.max(1.5, h * .1); c.beginPath(); c.arc(0, -h - h * .85, h * .24, 0, 6.283); c.fill(); c.stroke(); break;
          case 'pirate': c.fillStyle = '#1a1a24'; c.beginPath(); c.moveTo(-h * 1.15, -h + 3); c.lineTo(-h * .6, -h - h * .75); c.lineTo(h * .6, -h - h * .75); c.lineTo(h * 1.15, -h + 3); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -h - h * .3, h * .17, 0, 6.283); c.fill(); c.fillStyle = '#111'; c.fillRect(-h * .72, -h * .42, h * .58, h * .56); c.strokeStyle = '#111'; c.lineWidth = h * .1; c.beginPath(); c.moveTo(-h * .72, -h * .4); c.lineTo(h * .95, -h * .62); c.stroke(); break;
          case 'ninja': c.fillStyle = '#d62839'; c.fillRect(-h - 1, -h * .86, h * 2 + 2, h * .3); c.strokeRect(-h - 1, -h * .86, h * 2 + 2, h * .3); c.beginPath(); c.moveTo(-h, -h * .7); c.lineTo(-h * 1.55, -h * .4); c.lineTo(-h * 1.4, -h * .78); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-h, -h * .7); c.lineTo(-h * 1.6, -h * .7); c.lineTo(-h * 1.45, -h * 1.05); c.closePath(); c.fill(); c.stroke(); break;
          case 'santa': c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(-h, -h + 2); c.lineTo(-h * .8, -h - h * .55); c.quadraticCurveTo(h * .4, -h - h * .9, h * 1.15, -h - h * .1); c.lineTo(h, -h + 2); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#fff'; c.fillRect(-h - 2, -h - h * .12, h * 2 + 4, h * .3); c.strokeRect(-h - 2, -h - h * .12, h * 2 + 4, h * .3); c.beginPath(); c.arc(h * 1.15, -h - h * .05, h * .24, 0, 6.283); c.fill(); c.stroke(); break;
          case 'bunny': [[-.45, -.15], [.45, .15]].forEach(function (e) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(e[0] * h, -h - h * .7, h * .22, h * .72, e[1], 0, 6.283); c.fill(); c.stroke(); c.fillStyle = '#ffb3d1'; c.beginPath(); c.ellipse(e[0] * h, -h - h * .65, h * .1, h * .45, e[1], 0, 6.283); c.fill(); }); break;
          case 'catears': [-1, 1].forEach(function (sg) { c.fillStyle = '#3b3b4f'; c.beginPath(); c.moveTo(sg * h, -h + 2); c.lineTo(sg * h * .95, -h - h * .6); c.lineTo(sg * h * .3, -h + 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff9ff3'; c.beginPath(); c.moveTo(sg * h * .85, -h); c.lineTo(sg * h * .85, -h - h * .35); c.lineTo(sg * h * .5, -h); c.closePath(); c.fill(); }); break;
          case 'chef': c.fillStyle = '#fff';[[-.45, .85], [0, 1.05], [.45, .85]].forEach(function (q) { c.beginPath(); c.arc(q[0] * h, -h - q[1] * h * .5 - h * .2, h * .42, 0, 6.283); c.fill(); c.stroke(); }); c.fillRect(-h * .8, -h - h * .35, h * 1.6, h * .37); c.strokeRect(-h * .8, -h - h * .35, h * 1.6, h * .37); break;
          case 'tophat': c.fillStyle = '#16161e'; c.fillRect(-h * .7, -h - h * 1.1, h * 1.4, h * 1.1); c.strokeRect(-h * .7, -h - h * 1.1, h * 1.4, h * 1.1); c.fillStyle = '#d62839'; c.fillRect(-h * .7, -h - h * .32, h * 1.4, h * .24); c.fillStyle = '#16161e'; c.fillRect(-h * 1.2, -h - 2, h * 2.4, h * .24); c.strokeRect(-h * 1.2, -h - 2, h * 2.4, h * .24); break;
          case 'viking': c.fillStyle = '#f5e6c8';[-1, 1].forEach(function (sg) { c.beginPath(); c.moveTo(sg * h * .85, -h - h * .1); c.lineTo(sg * h * 1.45, -h - h * .95); c.lineTo(sg * h * .6, -h - h * .3); c.closePath(); c.fill(); c.stroke(); });
            c.fillStyle = '#9aa3b5'; c.beginPath(); c.moveTo(-h, -h + 2); c.quadraticCurveTo(-h, -h - h * 1.1, 0, -h - h * .95); c.quadraticCurveTo(h, -h - h * 1.1, h, -h + 2); c.closePath(); c.fill(); c.stroke(); break;
          case 'cowboy': c.fillStyle = '#8a5a2b'; c.beginPath(); c.ellipse(0, -h - 1, h * 1.5, h * .26, 0, 0, 6.283); c.fill(); c.stroke(); rr(c, -h * .62, -h - h * .8, h * 1.24, h * .85, h * .3); c.fill(); c.stroke(); c.fillStyle = '#4a2c12'; c.fillRect(-h * .62, -h - h * .25, h * 1.24, h * .2); break;
          case 'hero': c.fillStyle = '#1b3bd1'; c.beginPath(); c.moveTo(-h * .95, -h * .55); c.lineTo(h * .95, -h * .55); c.lineTo(h * 1.05, h * .05); c.lineTo(h * .2, h * .25); c.lineTo(-h * .2, h * .25); c.lineTo(-h * 1.05, h * .05); c.closePath(); c.fill(); c.stroke(); face(c, h, 'eyes'); break;
          case 'mustache': c.fillStyle = '#2b1b10'; c.fillRect(-h * .6, h * .3, h * 1.2, h * .2); c.beginPath(); c.arc(-h * .6, h * .44, h * .17, 0, 6.283); c.arc(h * .6, h * .44, h * .17, 0, 6.283); c.fill(); break;
          case 'bowtie': c.fillStyle = '#d62839'; c.beginPath(); c.moveTo(0, h * .95); c.lineTo(-h * .55, h * .68); c.lineTo(-h * .55, h * 1.22); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, h * .95); c.lineTo(h * .55, h * .68); c.lineTo(h * .55, h * 1.22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8f1624'; c.beginPath(); c.arc(0, h * .95, h * .14, 0, 6.283); c.fill(); break;
          case 'flower': c.strokeStyle = '#2c8c3c'; c.lineWidth = h * .16; c.beginPath(); c.moveTo(h * .4, -h); c.lineTo(h * .4, -h - h * .35); c.stroke(); c.fillStyle = '#ff7eb6'; for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.beginPath(); c.arc(h * .4 + Math.cos(a) * h * .26, -h - h * .55 + Math.sin(a) * h * .26, h * .17, 0, 6.283); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(h * .4, -h - h * .55, h * .15, 0, 6.283); c.fill(); break;
          case 'outlaw': {
            c.fillStyle = '#b3262a'; c.strokeStyle = '#050510'; c.lineWidth = Math.max(1.5, h * .11); c.beginPath(); c.moveTo(-h * 1.04, h * .08); c.lineTo(h * 1.04, h * .08); c.lineTo(h * .15, h * 1.02); c.lineTo(-h * .15, h * 1.02); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,.5)';[[-.5, .28], [.1, .42], [.55, .28], [-.1, .7]].forEach(function (q) { c.beginPath(); c.arc(q[0] * h, q[1] * h, h * .07, 0, 6.283); c.fill(); });
            c.fillStyle = '#8f1c20'; c.beginPath(); c.moveTo(h * .95, h * .08); c.lineTo(h * 1.4, h * .4); c.lineTo(h * 1.1, h * .55); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#2b2118'; c.beginPath(); c.ellipse(0, -h - 1, h * 1.55, h * .28, 0, 0, 6.283); c.fill(); c.stroke(); rr(c, -h * .66, -h - h * .85, h * 1.32, h * .92, h * .3); c.fill(); c.stroke();
            c.fillStyle = '#6b4a2a'; c.fillRect(-h * .66, -h - h * .26, h * 1.32, h * .2); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -h - h * .17, h * .1, 0, 6.283); c.fill();
            c.fillStyle = '#050510'; c.fillRect(-h * .62, -h * .38, h * .5, h * .26); c.fillRect(h * .12, -h * .38, h * .5, h * .26); c.fillStyle = '#fff'; c.fillRect(-h * .5, -h * .34, h * .18, h * .14); c.fillRect(h * .24, -h * .34, h * .18, h * .14);
            break;
          }
          case 'street': {
            const jk = '#6b4a2f', jd = '#4a3120', jl = '#8a6240';
            // jacket shoulders + panels
            c.lineWidth = Math.max(1.5, h * .11); c.strokeStyle = '#050510';
            [-1, 1].forEach(function (sg) {
              c.fillStyle = jk; c.beginPath(); c.moveTo(sg * h * 1.22, h * .22); c.lineTo(sg * h * .3, h * .5); c.lineTo(sg * h * .12, h * 1.18); c.lineTo(sg * h * 1.12, h * 1.18); c.closePath(); c.fill(); c.stroke();
              c.fillStyle = jd; c.beginPath(); c.moveTo(sg * h * 1.22, h * .22); c.lineTo(sg * h * .78, h * .34); c.lineTo(sg * h * .95, h * .62); c.lineTo(sg * h * 1.18, h * .5); c.closePath(); c.fill();
              c.strokeStyle = jl; c.lineWidth = Math.max(1, h * .07); c.beginPath(); c.moveTo(sg * h * .8, h * .8); c.lineTo(sg * h * .5, h * .72); c.stroke(); c.strokeStyle = '#050510'; c.lineWidth = Math.max(1.5, h * .11);
            });
            // dark inner shirt
            c.fillStyle = '#22222c'; c.fillRect(-h * .16, h * .5, h * .32, h * .68);
            // zipper
            c.strokeStyle = '#b9bcc4'; c.lineWidth = Math.max(1, h * .08); c.beginPath(); c.moveTo(0, h * .55); c.lineTo(0, h * 1.18); c.stroke();
            // chain + pendant
            c.strokeStyle = '#d7dbe6'; c.lineWidth = Math.max(1.2, h * .09); c.beginPath(); c.moveTo(-h * .32, h * .46); c.quadraticCurveTo(0, h * 1.12, h * .32, h * .46); c.stroke();
            c.fillStyle = '#e8ecf5'; c.strokeStyle = '#050510'; c.lineWidth = Math.max(1, h * .08); c.fillRect(-h * .17, h * .82, h * .34, h * .34); c.strokeRect(-h * .17, h * .82, h * .34, h * .34);
            c.fillStyle = '#8f97ab'; c.fillRect(-h * .08, h * .91, h * .16, h * .16);
            // sunglasses
            c.fillStyle = '#07070d'; c.fillRect(-h * .96, -h * .52, h * .9, h * .56); c.fillRect(h * .06, -h * .52, h * .9, h * .56); c.fillRect(-h * .08, -h * .4, h * .16, h * .1); c.fillRect(-h * 1.1, -h * .5, h * .16, h * .1); c.fillRect(h * .94, -h * .5, h * .16, h * .1);
            c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-h * .8, -h * .42, h * .3, h * .1); c.fillRect(h * .22, -h * .42, h * .3, h * .1);
            // beanie
            c.lineWidth = Math.max(1.5, h * .11); c.strokeStyle = '#050510';
            c.fillStyle = '#4b5150'; c.beginPath(); c.moveTo(-h * 1.08, -h * .66); c.quadraticCurveTo(-h * 1.25, -h * 1.95, 0, -h * 1.9); c.quadraticCurveTo(h * 1.25, -h * 1.95, h * 1.08, -h * .66); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#3a3f3e'; rr(c, -h * 1.14, -h * 1.1, h * 2.28, h * .5, h * .14); c.fill(); c.stroke();
            c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(1, h * .06); for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * h * .32, -h * 1.08); c.lineTo(i * h * .32, -h * .62); c.stroke(); }
            break;
          }
          case 'shades': c.fillStyle = '#050510'; c.fillRect(-h * .88, -h * .45, h * 1.76, h * .5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-h * .6, -h * .38, h * .3, h * .12); c.fillRect(h * .1, -h * .38, h * .3, h * .12); break;
        }
      }
      function drawCube(c, cx, cy, s, rot, skId, coId, t) {
        const sk = skinById(skId), h = s / 2;
        let a = sk.a, b = sk.b;
        if (a === 'rainbow') { const hh = (t * 120) % 360; a = 'hsl(' + hh + ',100%,62%)'; b = 'hsl(' + (hh + 60) + ',100%,45%)'; }
        c.save(); c.translate(cx, cy); c.rotate(rot);
        if (sk.alpha) c.globalAlpha = sk.alpha;
        c.save();
        c.globalCompositeOperation = 'lighter';
        const ac = a.indexOf('#') === 0 ? hexA(a, .34) : 'rgba(255,255,255,.34)';
        const ac2 = a.indexOf('#') === 0 ? hexA(a, .11) : 'rgba(255,255,255,.11)';
        const aura = c.createRadialGradient(0, 0, h * .45, 0, 0, h * 1.65);
        aura.addColorStop(0, ac);
        aura.addColorStop(.55, ac2);
        aura.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = aura;
        c.beginPath(); c.arc(0, 0, h * 1.65, 0, 6.283); c.fill();
        c.restore();
        c.save();
        c.translate(h * .2, h * 1.55);
        c.scale(1.2, .32);
        c.globalAlpha *= .42;
        c.fillStyle = '#000';
        c.beginPath(); c.arc(0, 0, h * .9, 0, 6.283); c.fill();
        c.restore();
        c.fillStyle = '#050510'; rr(c, -h - 2, -h - 2, s + 4, s + 4, 5); c.fill();
        const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; rr(c, -h, -h, s, s, 3); c.fill();
        c.save(); rr(c, -h, -h, s, s, 3); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)';
        if (sk.pat === 'stripes') { for (let i = -2; i < 3; i++) { c.save(); c.rotate(-.6); c.fillRect(i * h * .7 - h * .15, -s, h * .3, s * 2); c.restore(); } }
        else if (sk.pat === 'checker') { const q = s / 4; for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++)if ((i + j) & 1) c.fillRect(-h + i * q, -h + j * q, q, q); }
        else if (sk.pat === 'dots') { for (let i = 0; i < 3; i++)for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(-h * .66 + i * h * .66, -h * .66 + j * h * .66, h * .12, 0, 6.283); c.fill(); } }
        else if (sk.pat === 'grid') { for (let i = -1; i <= 1; i++) { c.fillRect(i * h * .66 - 1, -h, 2, s); c.fillRect(-h, i * h * .66 - 1, s, 2); } }
        else if (sk.pat === 'stars') { c.fillStyle = 'rgba(255,255,255,.55)';[[-.55, -.5], [.5, -.2], [-.1, .6], [.6, .6]].forEach(function (q) { c.fillRect(q[0] * h - 1.5, q[1] * h - 4, 3, 8); c.fillRect(q[0] * h - 4, q[1] * h - 1.5, 8, 3); }); }
        else if (sk.pat === 'zig') { c.beginPath(); c.moveTo(-h, h); for (let i = 0; i < 5; i++)c.lineTo(-h + i * h * .5 + h * .25, h - (i & 1 ? 0 : h * .45)); c.lineTo(h, h); c.closePath(); c.fill(); }
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = Math.max(1, h * .1); rr(c, -h + 2, -h + 2, s - 4, s - 4, 2); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.72)';
        c.fillRect(-h + h * .12, -h + h * .12, h * .18, h * .055);
        c.fillRect(-h + h * .12, -h + h * .22, h * .055, h * .18);
        c.fillStyle = 'rgba(255,255,255,.18)';
        for (let i = 0; i < 8; i++) c.fillRect(-h + h * (.18 + i * .09), h * (.72 + hs(i) * .12), i % 3 ? 2 : 4, 1);
        face(c, h, sk.face);
        costume(c, h, coId);
        c.restore();
      }
      function drawScreenFx(L, t) {
        ctx.save();
        ctx.setTransform(RES, 0, 0, RES, 0, 0);
        ctx.globalCompositeOperation = 'lighter';

        const edge = ctx.createRadialGradient(W * .5, H * .48, H * .18, W * .5, H * .48, H * .82);
        edge.addColorStop(0, 'rgba(0,0,0,0)');
        edge.addColorStop(.72, 'rgba(0,0,0,0)');
        edge.addColorStop(1, 'rgba(0,0,20,.24)');
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, W, H);

        const speed = clamp(Math.abs(P.vy) / 900 + (S.mode === 'play' ? .08 : 0), 0, 1);
        if (speed > .12) {
          ctx.globalAlpha = speed * .14;
          ctx.strokeStyle = L.acc;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 0; i < 34; i++) {
            const hseed = hs(i * 8.13), y = 40 + hseed * (H - 150);
            const side = i % 2 ? 1 : -1;
            const x = side > 0 ? (i * 97 + t * (260 + hseed * 180)) % (W * .65) : W - ((i * 113 + t * (260 + hseed * 180)) % (W * .65));
            const len = 18 + hseed * 46 * speed;
            ctx.moveTo(x, y);
            ctx.lineTo(x + side * len, y + (hseed - .5) * 12);
          }
          ctx.stroke();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = .035;
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 180; i++) {
          const x = hs(i * 3.71 + Math.floor(t * 3)) * W;
          const y = hs(i * 7.19 + Math.floor(t * 5)) * H;
          ctx.fillRect(Math.round(x), Math.round(y), i % 13 ? 1 : 3, i % 17 ? 1 : 2);
        }
        ctx.restore();
      }
      function drawGame() {
        const O = S.O, L = LEVELS[S.lvl], t = S.t, cx = S.camX = Math.max(0, P.x - 260);
        ctx.setTransform(RES, 0, 0, RES, 0, 0);
        drawBg(L, O, cx, t);
        ctx.save();
        let sx = 0, sy = 0; if (S.shake > 0 && save.opt.shake) { sx = (Math.random() - .5) * S.shake; sy = (Math.random() - .5) * S.shake; }
        ctx.translate(-Math.floor(cx) + sx, sy);
        drawFloor(L, O, cx);
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '18px "Press Start 2P",monospace'; ctx.fillText(S.race ? 'RACE' : 'ATTEMPT ' + S.att, 100, CEIL + 80);
        if (L.special) { ctx.fillStyle = '#ff6a5c'; ctx.font = '10px "Press Start 2P",monospace'; ctx.fillText('SPECIAL LEVEL: ' + L.n, 100, CEIL + 106); }
        drawObjects(L, O, cx, t);
        drawParts();
        if (S.race && R.me) drawRacers(t); else if (S.mode !== 'dead') drawCube(ctx, P.x + HB / 2, P.y + HB / 2, VIS, P.rot, save.eq.skin, save.eq.cost, t);
        ctx.restore();
        drawScreenFx(L, t);
        for (const w of S.warns) {
          const on = Math.floor(w.t * 14) % 2 === 0; if (!on) continue;
          ctx.fillStyle = '#ff2a6d'; ctx.beginPath(); ctx.moveTo(W - 14, w.y - 16); ctx.lineTo(W - 46, w.y); ctx.lineTo(W - 14, w.y + 16); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = '16px "Press Start 2P",monospace'; ctx.fillText('!', W - 30, w.y + 7);
        }
        if (S.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + S.flash + ')'; ctx.fillRect(0, 0, W, H); }
        updateHud();
      }
      const FO = { blocks: [], pads: [], orbs: [], saws: [], ports: [], shards: [], coins: [], holes: [], trig: [], end: 1e12, spikes: [] };
      function drawMenuScene(dt) {
        const L = LEVELS[0], O = getLevel(0); S.t += dt; S.demo += dt * 320; const cx = S.demo;
        ctx.setTransform(RES, 0, 0, RES, 0, 0);
        drawBg(L, O, cx, S.t);
        FO.spikes = []; const k0 = Math.floor((cx - 400) / 520), k1 = Math.ceil((cx + W) / 520);
        for (let k = k0; k <= k1; k++) { FO.spikes.push({ x: k * 520 + 270, y: FLOOR - T, dn: false }); FO.spikes.push({ x: k * 520 + 310, y: FLOOR - T, dn: false }); }
        const px = cx + 200, ph = (px - 170) / 520, k = Math.floor(ph), fr = ph - k, u = clamp(fr * 520 / 260, 0, 1);
        const arcH = 4 * 115 * u * (1 - u), rot = (k + u) * Math.PI / 2;
        const py = FLOOR - HB / 2 - arcH;
        S.trailT -= dt; while (S.trailT <= 0) { S.trailT += .025; emitTrail(px - 12, py, S.t); }
        updateParts(dt);
        ctx.save(); ctx.translate(-Math.floor(cx), 0);
        drawFloor(L, FO, cx); drawObjects(L, FO, cx, S.t); drawParts();
        drawCube(ctx, px, py, VIS, rot, save.eq.skin, save.eq.cost, S.t);
        ctx.restore();
        drawScreenFx(L, S.t);
      }

      /* ---------------- HUD ---------------- */
      function updateHud() {
        const pct = clamp(P.x / S.O.end * 100, 0, 100);
        $('barFill').style.width = pct + '%'; $('barIcon').style.left = pct + '%';
        const r = Math.floor(pct);
        if (r !== hudLast) { hudLast = r; $('pct').textContent = r + '%'; }
        $('hudCores').textContent = '\u25C6 ' + save.cores;
        if (S.race && R.me) raceHud();
      }

      /* ---------------- UI ---------------- */
      const screens = ['menu', 'levels', 'shop', 'settings', 'ach', 'pause', 'complete', 'race', 'lobby', 'podium', 'rank'];
      function hideScreens() { for (const s of screens) $(s).classList.remove('show'); }
      function show(n) { hideScreens(); $(n).classList.add('show'); }
      function updateCores() { document.querySelectorAll('.cores').forEach(e => e.textContent = save.cores); }
      function toast(msg) { const e = $('toast'); e.textContent = msg; e.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => e.style.display = 'none', 1400); }
      function menuMusic() { Aud.startMusic(MENU_MUS, .6); }
      function go(n) {
        if (S.race) raceCleanup();
        const wasGame = S.mode !== 'menu';
        if (wasGame) { S.mode = 'menu'; parts.length = 0; $('hud').classList.remove('on'); Aud.stopMusic(); document.documentElement.style.setProperty('--c1', '#00e5ff'); }
        show(n); updateCores();
        if (n === 'levels') buildLevels(); if (n === 'shop') buildShop(); if (n === 'settings') buildOpts(); if (n === 'ach') buildAch(); if (n === 'race') buildRace(); if (n === 'rank') { RKUI.v = null; buildRank(); }
        if (wasGame || (!Aud.on && Aud.ctx)) menuMusic();
      }
      const PAGES = [[0, 1, 2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 13, 14, 15, 16, 17, 12]]; let levelPage = 0;
      function buildLevels() {
        const grid = $('lvGrid'); grid.innerHTML = '';
        const normals = PAGES[levelPage].filter(function (i) { return !LEVELS[i].special; });
        for (let rw = 0; rw < Math.ceil(normals.length / 4); rw++) {
          if (levelPage > 0) grid.appendChild(arrowBtn(true, rw + 1));
          else { const sp = document.createElement('div'); sp.style.gridColumn = '1'; sp.style.gridRow = String(rw + 1); grid.appendChild(sp); }
        }
        PAGES[levelPage].forEach(function (i) {
          const L = LEVELS[i], r = lv(i), un = unlocked(i), lab = labelOf(i);
          const d = document.createElement('div'); d.className = 'card' + (L.special ? ' wide' : '') + (un ? '' : ' lock'); d.style.setProperty('--ac', L.acc);
          const coins = '<div class="cn" style="' + (L.special ? 'position:static' : '') + '">' + [0, 1, 2].map(function (k) { return '<s class="' + (r.coins[k] ? 'on' : '') + '"></s>'; }).join('') + '</div>';
          if (L.special) {
            d.innerHTML = '<div class="num" style="position:static;font-size:22px;min-width:42px">' + lab + '</div><div><div class="nm" style="width:auto;min-height:0">' + L.n + ' <span style="color:#ff6a5c">SPECIAL</span></div><div class="st" style="margin:8px 0 0">' + '★'.repeat(Math.min(L.d, 9)) + '</div></div><div class="pb" style="width:250px;margin-left:auto"><i style="width:' + r.best + '%"></i></div><div class="pc" style="margin:0">' + r.best + '%</div>' + coins + (un ? '' : '<div class="lk" style="font-size:10px">' + L.lockTxt + '</div>');
          } else {
            d.innerHTML = '<div class="num">' + lab + '</div><div class="nm">' + L.n + '</div><div class="st">' + '★'.repeat(Math.min(L.d, 8)) + '☆'.repeat(Math.max(0, 8 - L.d)) + '</div><div class="pb"><i style="width:' + r.best + '%"></i></div><div class="pc">' + r.best + '%</div>' + coins + (un ? '' : '<div class="lk">LOCKED</div>');
          }
          if (un) d.onclick = function () { Aud.sfx('click'); openLevel(i); };
          if (L.special) { d.style.gridRow = String(Math.ceil(normals.length / 4) + 1); }
          else { const k = normals.indexOf(i); d.style.gridColumn = String(k % 4 + 2); d.style.gridRow = String(Math.floor(k / 4) + 1); }
          grid.appendChild(d);
        });
        if (levelPage < PAGES.length - 1) for (let rw = 0; rw < Math.ceil(normals.length / 4); rw++)grid.appendChild(arrowBtn(false, rw + 1));
        $('practBtn').textContent = 'PRACTICE: ' + (save.practice ? 'ON' : 'OFF');
        $('lvTitle').textContent = 'SELECT LEVEL ' + (levelPage + 1) + '/' + PAGES.length;
      }
      function arrowBtn(left, row) {
        const b = document.createElement('button'); b.className = 'pgArrow' + (left ? ' l' : ''); b.title = left ? 'Previous levels' : 'More levels'; b.innerHTML = '<i></i>';
        b.style.gridColumn = left ? '1' : '6'; b.style.gridRow = String(row);
        b.onclick = function () { Aud.sfx('click'); levelPage = Math.max(0, Math.min(PAGES.length - 1, levelPage + (left ? -1 : 1))); buildLevels(); };
        return b;
      }
      let shopTab = 'skin', pvRot = 0;
      function trailPreview(c, id, w, h) {
        const cols = { line: '#00e5ff', flame: '#ff8a1f', ice: '#bfeaff', stars: '#fff6a0', rainbow: 'hsl(300,100%,65%)', smoke: '#aaaabb', hearts: '#ff5c8a', lightning: '#9fe8ff', bubbles: '#9fe8ff', petals: '#ffb3d1', matrix: '#39ff6a', gold: '#ffd23f', void: '#7a2cff', confetti: '#ffd23f' }[id] || '#fff';
        for (let i = 0; i < 7; i++) { c.globalAlpha = .15 + i * .12; c.fillStyle = id === 'rainbow' ? 'hsl(' + (i * 50) + ',100%,60%)' : cols; const s = 4 + i * 1.6; c.fillRect(8 + i * 7, h / 2 - s / 2 + (id === 'flame' ? -i : 0) + (id === 'stars' ? Math.sin(i * 2) * 6 : 0), s, s); }
        c.globalAlpha = 1;
      }
      function buildShop() {
        const tabs = $('tabs'); tabs.innerHTML = '';
        [['skin', 'SKINS'], ['cost', 'COSTUMES'], ['trail', 'TRAILS']].forEach(function (p) {
          const b = document.createElement('button'); b.className = 'tab' + (shopTab === p[0] ? ' on' : ''); b.textContent = p[1]; b.onclick = function () { Aud.sfx('click'); shopTab = p[0]; buildShop(); }; tabs.appendChild(b);
        });
        const box = $('items'); box.innerHTML = '';
        CAT[shopTab].forEach(function (it) {
          const own = save.own[shopTab].indexOf(it.id) >= 0, eq = save.eq[shopTab] === it.id;
          const d = document.createElement('div'); d.className = 'item' + (eq ? ' eq' : '');
          const c = document.createElement('canvas'); c.width = 128; c.height = 128; const cc = c.getContext('2d');
          if (shopTab === 'skin') drawCube(cc, 64, 70, 64, 0, it.id, save.eq.cost, 1);
          else if (shopTab === 'cost') drawCube(cc, 64, 76, 56, 0, save.eq.skin, it.id, 1);
          else { trailPreview(cc, it.id, 128, 128); drawCube(cc, 86, 64, 44, 0, save.eq.skin, 'none', 1); }
          d.appendChild(c);
          const nm = document.createElement('div'); nm.textContent = it.n; d.appendChild(nm);
          const st = document.createElement('div'); st.className = own ? 'ow' : 'pr'; st.textContent = eq ? 'EQUIPPED' : (own ? 'EQUIP' : (it.p < 0 ? 'LOCKED' : '\u25C6 ' + it.p)); d.appendChild(st);
          d.onclick = function () {
            const list = save.own[shopTab];
            if (list.indexOf(it.id) >= 0) { save.eq[shopTab] = it.id; Aud.sfx('click'); }
            else if (it.p < 0) { toast('BEAT IRON CITY TO UNLOCK THIS'); Aud.sfx('no'); return; }
            else if (save.cores >= it.p) { save.cores -= it.p; list.push(it.id); save.eq[shopTab] = it.id; Aud.sfx('buy'); toast('UNLOCKED: ' + it.n); }
            else { Aud.sfx('no'); toast('NOT ENOUGH CORES'); return; }
            persist(); buildShop(); updateCores();
          };
          box.appendChild(d);
        });
        const sk = skinById(save.eq.skin);
        $('pvName').innerHTML = sk.n + '<br>' + (COSTS.find(x => x.id === save.eq.cost) || COSTS[0]).n + '<br>TRAIL: ' + (TRAILS.find(x => x.id === save.eq.trail) || TRAILS[0]).n;
      }
      function drawPreview(dt) {
        const c = $('pv').getContext('2d'); pvRot += dt;
        c.clearRect(0, 0, 220, 220);
        const bob = Math.sin(pvRot * 2.2) * 6;
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(110, 176, 44 + bob * .3, 8, 0, 0, 6.283); c.fill();
        drawCube(c, 110, 110 + bob, 96, Math.sin(pvRot * 1.3) * .18, save.eq.skin, save.eq.cost, pvRot);
      }
      function buildOpts() {
        const box = $('optList'); box.innerHTML = '';
        { const d = document.createElement('div'); d.className = 'opt'; d.innerHTML = '<span>PLAY ON</span><b>' + (save.opt.mobile ? 'MOBILE' : 'PC') + '</b>'; d.onclick = function () { save.opt.mobile = !save.opt.mobile; persist(); Aud.sfx('click'); fit(); buildOpts(); toast(save.opt.mobile ? 'MOBILE MODE: TAP TO JUMP' : 'PC MODE: SPACE / CLICK TO JUMP'); if (save.opt.mobile) tryFS(); }; box.appendChild(d); }
        {
          const d = document.createElement('div'); d.className = 'opt'; d.style.cursor = 'default'; d.innerHTML = '<span>RACE NAME</span><input maxlength="10" spellcheck="false" autocomplete="off">'; const inp = d.querySelector('input'); inp.value = save.name || 'PLAYER';
          inp.oninput = function () { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9_]/g, ''); save.name = inp.value || 'PLAYER'; persist(); }; inp.onblur = function () { if (!inp.value) { inp.value = 'PLAYER'; } }; box.appendChild(d);
        }
        [['sfx', 'SOUND FX'], ['music', 'MUSIC'], ['shake', 'SCREEN SHAKE'], ['fx', 'PARTICLES']].forEach(function (p) {
          const d = document.createElement('div'); d.className = 'opt';
          d.innerHTML = '<span>' + p[1] + '</span><b class="' + (save.opt[p[0]] ? '' : 'off') + '">' + (save.opt[p[0]] ? 'ON' : 'OFF') + '</b>';
          d.onclick = function () { save.opt[p[0]] = !save.opt[p[0]]; persist(); Aud.sfx('click'); if (p[0] === 'music') { if (save.opt.music) menuMusic(); else Aud.stopMusic(); } buildOpts(); };
          box.appendChild(d);
        });
      }
      const ACH = [
        { id: 'first', n: 'FIRST STEPS', d: 'Complete level 1.' },
        { id: 'five', n: 'FIVE DOWN', d: 'Complete levels 1-5 to unlock IRON CITY.' },
        { id: 'coins', n: 'TREASURE HUNTER', d: 'Collect all 3 secret coins in one run.' },
        { id: 'champ', n: 'CHAMPION', d: 'Complete levels 1-8 to unlock OUTLAW RUN.' },
        { id: 'iron', n: 'CITY SURVIVOR', d: 'Beat IRON CITY. Reward: Street Look costume.' },
        { id: 'outlaw', n: 'OUTLAW', d: 'Beat OUTLAW RUN. Reward: Outlaw costume.' },
        { id: 'racer', n: 'RACER', d: 'Finish a race in Race Mode.' },
        { id: 'racewin', n: 'PODIUM KING', d: 'Win a race in Race Mode.' },
        { id: 'champ', n: 'SEASON CHAMPION', d: 'Finish a ranked season #1 on the leaderboard.' }
      ];
      const achQueue = []; let achBusy = false;
      function queueAch(id) { if (save.ach[id]) return false; save.ach[id] = 1; persist(); achQueue.push(id); pumpAch(); return true; }
      function pumpAch() {
        if (achBusy || !achQueue.length) return;
        const id = achQueue.shift(); const a = ACH.find(function (x) { return x.id === id; }); if (!a) { pumpAch(); return; } achBusy = true;
        $('apN').textContent = a.n; $('apD').textContent = a.d; $('achPop').classList.add('show'); Aud.sfx('win');
        setTimeout(function () { $('achPop').classList.remove('show'); setTimeout(function () { achBusy = false; pumpAch(); }, 600); }, 4200);
      }
      function buildAch() {
        const box = $('achList'); box.innerHTML = '';
        ACH.forEach(function (a) { const on = !!save.ach[a.id]; const d = document.createElement('div'); d.className = 'achRow' + (on ? ' on' : ''); d.innerHTML = '<i>' + (on ? '\u2605' : '\u2606') + '</i><div><b>' + a.n + '</b><span>' + a.d + '</span></div>'; box.appendChild(d); });
      }
      function showComplete() {
        S.shown = true; S.mode = 'done';
        const L = LEVELS[S.lvl], rec = lv(S.lvl); let bonus = 0, coinGain = 0, extra = '';
        if (!S.practice) {
          if (!rec.done) { bonus = 200 + 100 * L.d; rec.done = true; } else bonus = 20 * L.d;
          S.run.coins.forEach(function (g, i) { if (g && !rec.coins[i]) { rec.coins[i] = 1; coinGain += 150; } });
          rec.best = 100; save.cores += bonus + coinGain;
          if (S.lvl === 0) queueAch('first');
          if ([0, 1, 2, 3, 4].every(function (k) { return lv(k).done; }) && queueAch('five')) extra += '<br><b>NEW SPECIAL LEVEL UNLOCKED!</b>';
          if (S.run.coins.every(Boolean)) queueAch('coins');
          if ([0, 1, 2, 3, 4, 5, 6, 7].every(function (k) { return lv(k).done; }) && queueAch('champ')) extra += '<br><b>NEW SPECIAL LEVEL: OUTLAW RUN</b>';
          if (L.reward) { queueAch(L.reward.ach); if (save.own.cost.indexOf(L.reward.cost) < 0) { save.own.cost.push(L.reward.cost); extra += '<br><b>NEW COSTUME: ' + L.reward.costN + '</b>'; } }
          persist();
        }
        const cnt = S.run.coins.reduce(function (a, b) { return a + b; }, 0);
        $('cTitle').textContent = (L.reward && !S.practice) ? L.reward.clear : (S.practice ? 'PRACTICE COMPLETE' : 'LEVEL COMPLETE!');
        $('cStats').innerHTML = (S.practice ? '<b>TRY IT IN NORMAL MODE<br>TO EARN REWARDS</b>' : 'ATTEMPTS: <b>' + S.att + '</b><br>CORES COLLECTED: <b>' + S.run.shards + '</b><br>SECRET COINS: <b>' + cnt + '/3</b><br>BONUS: <b>+' + (bonus + coinGain) + ' \u25C6</b>' + extra);
        const nx = nextOf(S.lvl) >= 0 && (lv(S.lvl).done);
        $('nextBtn').style.display = nx ? '' : 'none';
        show('complete'); updateCores();
      }
      function pauseGame() { if (S.mode !== 'play' || (S.race && R.online)) return; S.mode = 'pause'; Aud.suspend(); show('pause'); }
      function resumeGame() { if (S.mode !== 'pause') return; hideScreens(); S.mode = 'play'; P.held = false; Aud.resumeCtx(); }

      /* ---------------- INPUT ---------------- */
      let started = false;
      function firstGesture() { if (started) return; started = true; Aud.init(); Aud.resumeCtx(); if (S.mode === 'menu') menuMusic(); }
      function press() { P.held = true; P.jb = .12; }
      window.addEventListener('keydown', function (e) {
        firstGesture();
        if ($('rank').classList.contains('show') && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { rkGo(e.code === 'ArrowLeft' ? -1 : 1); return; }
        if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Escape') e.target.blur(); return; }
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); if (!e.repeat && S.mode === 'play') press(); else if (S.mode === 'play') P.held = true; }
        else if (e.code === 'Escape' || e.code === 'KeyP') {
          if (S.mode === 'play') pauseGame(); else if (S.mode === 'pause') resumeGame(); else if (S.mode === 'menu' && !$('menu').classList.contains('show')) go('menu');
        }
        else if (e.code === 'KeyR' && !S.race && (S.mode === 'play' || S.mode === 'dead')) { S.att++; startRun(); }
      });
      window.addEventListener('keyup', function (e) { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') P.held = false; });
      stage.addEventListener('pointerdown', function (e) { firstGesture(); if (e.target.closest && e.target.closest('button,.card,.item,.opt,.tab')) return; if (S.mode === 'play') press(); });
      window.addEventListener('pointerup', function () { P.held = false; });
      window.addEventListener('pointercancel', function () { P.held = false; });
      window.addEventListener('blur', function () { if (S.mode === 'play') pauseGame(); });
      document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

      document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { firstGesture(); Aud.sfx('click'); go(b.dataset.go); }); });
      $('practBtn').onclick = function () { save.practice = !save.practice; persist(); Aud.sfx('click'); buildLevels(); };
      $('pauseBtn').onclick = function () { if (S.race && R.online) { if (confirm('Leave the race?')) go('race'); return; } pauseGame(); };
      $('resumeBtn').onclick = function () { Aud.sfx('click'); resumeGame(); };
      $('restartBtn').onclick = function () { Aud.resumeCtx(); hideScreens(); S.att++; S.cp = null; startRun(); };
      $('quitBtn').onclick = function () { Aud.resumeCtx(); go(S.race ? 'race' : 'levels'); };
      $('nextBtn').onclick = function () { Aud.sfx('click'); openLevel(nextOf(S.lvl)); };
      $('replayBtn').onclick = function () { Aud.sfx('click'); openLevel(S.lvl); };
      $('cMenuBtn').onclick = function () { Aud.sfx('click'); go('levels'); };
      $('resetBtn').onclick = function () { if (confirm('Delete all progress?')) { save = defaults(); persist(); updateCores(); buildOpts(); toast('PROGRESS RESET'); } };

      /* ================= RANKED SEASON / LEADERBOARD ================= */
      const RK = [['WOOD', '#a0703c'], ['BRONZE', '#cd7f32'], ['SILVER', '#c9d3e0'], ['GOLD', '#ffd23f'], ['DIAMOND', '#6fe3ff'], ['MYTHIC', '#c45cff'], ['LEGENDARY', '#ff7a1a'], ['MASTER', '#ff2a6d']];
      const RN = ['I', 'II', 'III'], SEASON_MS = 30 * 86400000;
      const STEPS = [{ name: 'WOOD', c: RK[0][1], need: 0 }];
      (function () { let cum = 0; for (let i = 1; i < RK.length; i++)for (let t = 0; t < 3; t++) { cum += 60 + (STEPS.length - 1) * 12; STEPS.push({ name: RK[i][0] + ' ' + RN[t], c: RK[i][1], need: cum }); } })();
      const RWD = { 1: { c: 100 }, 2: { trail: 'smoke' }, 3: { c: 150 }, 4: { skin: 'steel' }, 5: { c: 200 }, 6: { cost: 'shades' }, 7: { c: 250 }, 8: { cost: 'hero' }, 9: { trail: 'lightning' }, 10: { skin: 'ice' }, 11: { cost: 'wizard' }, 12: { c: 500 }, 13: { trail: 'void' }, 14: { skin: 'galaxy' }, 15: { c: 800 }, 16: { cost: 'crown' }, 17: { trail: 'gold' }, 18: { skin: 'rainbow' }, 19: { c: 1000 }, 20: { skin: 'obsidian' }, 21: { c: 2000 } };

      function xpFor(place, n) { return Math.round(-12 + 42 * (n - place) / (n - 1)); }
      function stepOf(xp) { let r = 0; for (let i = 0; i < STEPS.length; i++)if (xp >= STEPS[i].need) r = i; return r; }
      function rwText(rw) { if (!rw) return '-'; if (rw.c) return '+' + rw.c + ' ◆'; const k = rw.skin ? 'skin' : rw.cost ? 'cost' : 'trail', id = rw[k], it = CAT[k].find(function (x) { return x.id === id; }); return (k === 'skin' ? 'SKIN: ' : k === 'cost' ? 'COSTUME: ' : 'TRAIL: ') + (it ? it.n : id); }
      function meE() { if (!save.lb) save.lb = {}; return save.lb.__me || (save.lb.__me = { n: save.name, xp: 0, wins: 0, races: 0, best: null, ai: 0 }); }
      function lbSorted(mode) {
        const arr = []; for (const k in save.lb) { const e = save.lb[k]; if (mode === 'best' && e.best == null) continue; if (mode === 'wins' && !e.wins && k !== '__me') continue; arr.push({ k: k, e: e }); }
        arr.sort(function (a, b) { if (mode === 'best') return a.e.best - b.e.best; if (mode === 'wins') return b.e.wins - a.e.wins || b.e.xp - a.e.xp; return b.e.xp - a.e.xp; });
        return arr;
      }
      function seasonCheck() {
        if (!save.rk) save.rk = { start: 0, n: 1, claimed: {}, msg: '' };
        const rk = save.rk, now = Date.now();
        if (!rk.start) { rk.start = now; persist(); return; }
        if (!rk.v) { rk.v = 2; save.lb = {}; persist(); }
        if (now - rk.start >= SEASON_MS) {
          let msg = 'NEW SEASON STARTED';
          const arr = lbSorted('xp'), m = save.lb && save.lb.__me;
          if (arr.length && arr[0].k === '__me' && m && m.races > 0) { save.cores += 1500; msg = 'SEASON CHAMPION! +1500 ◆'; queueAch('champ'); }
          rk.n++; rk.start += Math.floor((now - rk.start) / SEASON_MS) * SEASON_MS; rk.claimed = {}; save.lb = {}; rk.msg = msg; persist();
        }
      }
      function lbRecord(res, online) {
        const hum = res.filter(function (r) { return !(r.a.kind === 'bot' || r.a.isBot); });
        res.forEach(function (r) { r.xp = 0; });
        if (!online || hum.length < 2) return false;
        if (!save.lb) save.lb = {};
        const n = hum.length;
        hum.forEach(function (r, i) {
          const a = r.a, me = a.kind === 'me', key = me ? '__me' : a.name;
          const e = save.lb[key] || (save.lb[key] = { n: a.name, xp: 0, wins: 0, races: 0, best: null, ai: 0 });
          e.n = a.name; e.races++;
          let x = xpFor(i + 1, n); if (r.fin == null && x > 0) x = 0;
          x = Math.max(x, (me ? STEPS[stepOf(e.xp)].need : 0) - e.xp);
          e.xp += x; r.xp = x;
          if (r.fin != null) { if (i === 0) e.wins++; if (e.best == null || r.fin < e.best) e.best = r.fin; }
        });
        return true;
      }
      function grantRank(before, after) {
        const out = [], rk = save.rk;
        for (let i = before + 1; i <= after; i++) {
          if (rk.claimed[i]) continue; rk.claimed[i] = 1; const rw = RWD[i]; if (!rw) continue;
          if (rw.c) { save.cores += rw.c; out.push(STEPS[i].name + ': ' + rwText(rw)); }
          else {
            const k = rw.skin ? 'skin' : rw.cost ? 'cost' : 'trail', id = rw[k];
            if (save.own[k].indexOf(id) >= 0) { save.cores += 150; out.push(STEPS[i].name + ': ' + rwText(rw) + ' (OWNED → +150 ◆)'); }
            else { save.own[k].push(id); out.push(STEPS[i].name + ': ' + rwText(rw)); }
          }
        }
        return out;
      }
      function badge(step) { const s = STEPS[step]; return '<span class="rkb" style="color:' + s.c + ';border-color:' + s.c + '">' + s.name + '</span>'; }
      const RKUI = { s: 'xp', v: null };
      const EMB = [['#d9a566', '#a0703c', '#5a3a1c', '#f2d49b'], ['#ffc58a', '#cd7f32', '#7a3f12', '#ffe0b8'], ['#ffffff', '#c9d3e0', '#6f7c8d', '#e8f1ff'], ['#fff4a8', '#ffd23f', '#b87a00', '#fff9d8'], ['#c9f6ff', '#4fd0ff', '#0a66a8', '#ffffff'], ['#f0b5ff', '#b04cf0', '#4b1478', '#ff7bff'], ['#ffe27a', '#ff7a1a', '#9a1408', '#fff2a0'], ['#ffb0cc', '#ff2a6d', '#7a0830', '#ffd23f']];
      const RBG = [['#3a2410', '#a0703c'], ['#4a2610', '#cd7f32'], ['#2a3342', '#9aa7b8'], ['#5a3c00', '#e0a800'], ['#06364f', '#2fb8e8'], ['#380a58', '#a63be0'], ['#5a0a0a', '#ff5a1a'], ['#5a0624', '#ff2a6d']];
      let EID = 0;
      function emblem(r, tier, size) {
        const id = 'em' + (EID++), P = EMB[r], L = P[0], M = P[1], D = P[2], A = P[3], ST = '#1a0c06';
        const lg = function (n, a, b) { return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; };
        let defs = lg('a', L, M) + lg('b', M, D) + lg('c', A, L);
        const fa = 'url(#' + id + 'a)', fb = 'url(#' + id + 'b)', fc = 'url(#' + id + 'c)', sw = 'stroke="' + ST + '" stroke-width="6" stroke-linejoin="round"';
        let g = '';
        const shield = function (f) { return '<path d="M100 28 L168 48 L168 112 Q168 160 100 186 Q32 160 32 112 L32 48 Z" fill="' + f + '" ' + sw + '/>'; };
        const wing = function (sx, n, col) { let o = ''; for (let i = 0; i < n; i++) { const y = 44 + i * 20, x = sx > 0 ? 168 + 6 : 32 - 6; const L2 = 26 + (n - i) * 9; o += '<path d="M' + (sx > 0 ? 168 : 32) + ' ' + y + ' L' + (sx > 0 ? 168 + L2 : 32 - L2) + ' ' + (y - 14 + i * 3) + ' L' + (sx > 0 ? 168 + L2 - 8 : 32 - L2 + 8) + ' ' + (y + 16) + ' L' + (sx > 0 ? 168 : 32) + ' ' + (y + 22) + ' Z" fill="' + (i % 2 ? fb : fa) + '" ' + sw.replace('6', '4') + '/>'; } return o; };
        const star = function (cx, cy, R, f) { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .45 : R; p += (cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1) + ' '; } return '<polygon points="' + p + '" fill="' + f + '" ' + sw.replace('6', '3') + '/>'; };
        const crown = function (cy, w) { return '<path d="M' + (100 - w) + ' ' + (cy + 22) + ' L' + (100 - w) + ' ' + (cy - 8) + ' L' + (100 - w / 2) + ' ' + (cy + 8) + ' L100 ' + (cy - 18) + ' L' + (100 + w / 2) + ' ' + (cy + 8) + ' L' + (100 + w) + ' ' + (cy - 8) + ' L' + (100 + w) + ' ' + (cy + 22) + ' Z" fill="' + fc + '" ' + sw.replace('6', '4') + '/><circle cx="100" cy="' + (cy - 20) + '" r="5" fill="' + A + '" stroke="' + ST + '" stroke-width="3"/>'; };
        if (r === 0) {
          g += '<rect x="36" y="32" width="128" height="148" rx="16" fill="' + fa + '" ' + sw + '/>';
          for (let i = 0; i < 3; i++)g += '<line x1="' + (66 + i * 34) + '" y1="40" x2="' + (66 + i * 34) + '" y2="172" stroke="' + D + '" stroke-width="4" opacity=".7"/>';
          g += '<ellipse cx="100" cy="104" rx="16" ry="22" fill="' + M + '" stroke="' + D + '" stroke-width="4"/><ellipse cx="100" cy="104" rx="7" ry="11" fill="' + D + '"/>';
          [[50, 46], [150, 46], [50, 166], [150, 166]].forEach(function (p) { g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + A + '" stroke="' + ST + '" stroke-width="3"/>'; });
        } else if (r === 1) {
          g += wing(-1, 2) + wing(1, 2) + shield(fa) + '<path d="M100 44 L152 58 L152 108 Q152 146 100 166 Q48 146 48 108 L48 58 Z" fill="' + fb + '" stroke="' + ST + '" stroke-width="4"/><circle cx="100" cy="102" r="26" fill="' + fc + '" ' + sw.replace('6', '4') + '/><circle cx="100" cy="102" r="12" fill="' + M + '"/>';
        } else if (r === 2) {
          g += wing(-1, 3) + wing(1, 3) + shield(fa) + '<path d="M100 44 L152 58 L152 108 Q152 146 100 166 Q48 146 48 108 L48 58 Z" fill="' + fb + '" stroke="' + ST + '" stroke-width="4"/>' + star(100, 104, 40, fc);
        } else if (r === 3) {
          g += wing(-1, 3) + wing(1, 3) + shield(fa) + '<path d="M100 44 L152 58 L152 108 Q152 146 100 166 Q48 146 48 108 L48 58 Z" fill="' + fb + '" stroke="' + ST + '" stroke-width="4"/>' + crown(22, 34) + star(100, 112, 34, fc);
        } else if (r === 4) {
          g += '<polygon points="100,12 168,62 100,190 32,62" fill="' + fa + '" ' + sw + '/><polygon points="100,12 132,62 100,190 68,62" fill="' + fc + '" opacity=".85"/><polygon points="32,62 68,62 100,190" fill="' + fb + '" opacity=".8"/><polygon points="168,62 132,62 100,190" fill="' + fb + '"/><line x1="32" y1="62" x2="168" y2="62" stroke="' + ST + '" stroke-width="4"/><polygon points="100,12 68,62 132,62" fill="#fff" opacity=".55"/>' +
            '<path d="M40 24 l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4z" fill="#fff"/><path d="M168 96 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#fff"/>';
        } else if (r === 5) {
          g += '<polygon points="100,10 124,46 154,22 148,80 176,112 134,126 100,190 66,126 24,112 52,80 46,22 76,46" fill="' + fa + '" ' + sw + '/><polygon points="100,34 126,70 100,170 74,70" fill="' + fb + '" opacity=".9"/>' +
            '<polygon points="64,86 94,98 90,112 62,104" fill="#fff" stroke="' + ST + '" stroke-width="3"/><polygon points="136,86 106,98 110,112 138,104" fill="#fff" stroke="' + ST + '" stroke-width="3"/><polygon points="100,112 108,128 92,128" fill="' + ST + '"/><path d="M78 142 h44 M86 142 v14 M100 142 v16 M114 142 v14" stroke="' + A + '" stroke-width="4"/>';
        } else if (r === 6) {
          g += wing(-1, 3) + wing(1, 3) + '<circle cx="100" cy="116" r="66" fill="' + fa + '" ' + sw + '/><circle cx="100" cy="116" r="48" fill="' + fb + '" stroke="' + ST + '" stroke-width="4"/>' +
            '<path d="M100 6 C128 36 110 50 124 70 C106 62 100 78 102 92 C78 78 74 52 100 6 Z" fill="#ff7a1a" ' + sw.replace('6', '4') + '/><path d="M100 36 C112 52 106 60 112 72 C100 68 96 76 98 84 C86 74 86 56 100 36Z" fill="#fff2a0"/>' +
            '<path d="M70 108 L96 118 L92 130 L66 122Z" fill="#fff2a0" stroke="' + ST + '" stroke-width="3"/><path d="M130 108 L104 118 L108 130 L134 122Z" fill="#fff2a0" stroke="' + ST + '" stroke-width="3"/><path d="M84 152 q16 12 32 0" stroke="' + ST + '" stroke-width="5" fill="none"/>';
        } else {
          g += wing(-1, 3) + wing(1, 3) + '<circle cx="100" cy="112" r="74" fill="' + M + '" opacity=".35"/>' + shield(fa) + '<path d="M100 44 L152 58 L152 108 Q152 146 100 166 Q48 146 48 108 L48 58 Z" fill="' + fb + '" stroke="' + ST + '" stroke-width="4"/>' + crown(24, 40) + star(100, 114, 36, fc) + '<circle cx="100" cy="114" r="10" fill="' + M + '"/>';
        }
        let pips = '';
        if (tier > 0 && r > 0) { const n = tier; for (let i = 0; i < n; i++)pips += star(100 + (i - (n - 1) / 2) * 28, 206, 13, '#ffd23f').replace('stroke-width="3"', 'stroke-width="1.5"'); }
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -16 200 234" width="' + size + '" height="' + Math.round(size * 234 / 200) + '"><defs>' + defs + '</defs>' + g + pips + '</svg>';
      }
      function stepR(i) { return i === 0 ? 0 : Math.floor((i - 1) / 3) + 1; }
      function stepT(i) { return i === 0 ? 0 : ((i - 1) % 3) + 1; }
      function rwGlyph(rw) { return rw ? (rw.c ? '◆' : rw.skin ? '■' : rw.cost ? '♛' : '≈') : ''; }
      function rwCol(rw) { return rw ? (rw.c ? '#ffd23f' : rw.skin ? '#6fe3ff' : rw.cost ? '#ff7bd5' : '#7dff9a') : '#fff'; }
      function buildRank() {
        seasonCheck(); const rk = save.rk, e = meE(), st = stepOf(e.xp), r = stepR(st), t = stepT(st), nx = STEPS[st + 1];
        const ms = Math.max(0, rk.start + SEASON_MS - Date.now()), dd = Math.floor(ms / 86400000), hh = Math.floor(ms % 86400000 / 3600000);
        $('rkSeason').innerHTML = 'Season ' + rk.n + ' &bull; ends in: ' + dd + 'd ' + hh + 'h' + (rk.msg ? '<br><b>' + rk.msg + '</b>' : '');
        const vr = RKUI.v == null ? r : RKUI.v; RKUI.v = vr; const bg = RBG[vr]; $('rkBg').style.background = 'radial-gradient(ellipse at 62% 38%,' + bg[1] + ' 0%,' + bg[0] + ' 78%)';
        $('rkEmb').innerHTML = emblem(vr, vr === r ? t : (vr < r ? 3 : 0), 184) + (vr > r ? '<div class="rkLock">\uD83D\uDD12</div>' : '');
        const nm = $('rkName'); nm.textContent = vr === r ? STEPS[st].name : RK[vr][0]; nm.style.color = EMB[vr][0]; nm.style.setProperty('--rc', EMB[vr][2]);
        // track
        const a = vr === 0 ? 0 : 3 * vr - 3, xs = [0, 1, 2, 3].map(function (k) { return a + k; }), x0 = STEPS[a].need, x1 = STEPS[a + 3].need;
        const pos = function (xp) { return Math.max(0, Math.min(1, (xp - x0) / (x1 - x0))); };
        let h = '<div class="tkBar"><i style="width:' + (pos(e.xp) * 100) + '%;background:linear-gradient(90deg,' + EMB[vr][2] + ',' + EMB[vr][1] + ')"></i></div>';
        xs.forEach(function (i, k) {
          const p = k / 3 * 100, rw = RWD[i], done = st >= i;
          h += '<div class="tkM" style="left:' + p + '%"><div class="tkChip' + (done ? ' done' : '') + '" style="border-color:' + STEPS[i].c + '"><span style="color:' + rwCol(rw) + '">' + (i === 0 ? '★' : rwGlyph(rw)) + '</span>' + (done ? '<b>✓</b>' : '') + '</div><div class="tkL"></div><div class="tkX">' + (i === 0 ? 'START' : STEPS[i].need) + '</div><div class="tkN" style="color:' + STEPS[i].c + '">' + STEPS[i].name + '</div></div>';
        });
        if (e.xp >= x0 && e.xp <= x1) h += '<div class="tkFlag" style="left:' + (pos(e.xp) * 100) + '%"><span>' + e.xp + '</span></div>';
        $('rkTrack').innerHTML = h;
        $('rkNext').innerHTML = vr < r ? '<b>RANK COMPLETED</b>' : vr > r ? ('REACH <b style="color:' + STEPS[vr === 0 ? 0 : 3 * vr - 2].c + '">' + STEPS[3 * vr - 2].name + '</b> AT ' + STEPS[3 * vr - 2].need + ' XP &bull; ' + (STEPS[3 * vr - 2].need - e.xp) + ' XP TO GO') : nx ? ('NEXT: <b style="color:' + nx.c + '">' + nx.name + '</b> &mdash; ' + (nx.need - e.xp) + ' XP TO GO &bull; REWARD ' + rwText(RWD[st + 1]).toUpperCase()) : '<b>MAX RANK REACHED</b>';
        // ranks strip
        let sr = ''; for (let i = 0; i < RK.length; i++)sr += '<div class="rsm' + (i === vr ? ' on' : '') + '" data-r="' + i + '" title="' + RK[i][0] + '">' + emblem(i, 0, 34) + '</div>'; $('rkRanks').innerHTML = sr; document.querySelectorAll('#rkRanks .rsm').forEach(function (d) { d.onclick = function () { Aud.sfx('click'); RKUI.v = +d.dataset.r; buildRank(); }; });
        // side card
        document.querySelectorAll('#rkTabs2 button').forEach(function (b) { b.classList.toggle('sel', b.dataset.s === RKUI.s); });
        const arr = lbSorted(RKUI.s), val = function (x) { return RKUI.s === 'xp' ? x.e.xp : RKUI.s === 'wins' ? x.e.wins : fmtT(x.e.best); };
        let o = '';
        const row = function (x, i) { return '<div class="sdr' + (x.k === '__me' ? ' me' : '') + '"><span class="p">' + (i + 1) + '</span><span class="em">' + emblem(stepR(stepOf(x.e.xp)), 0, 22) + '</span><span class="n">' + String(x.e.n).replace(/[<>&]/g, '') + '</span><span class="v">' + val(x) + '</span></div>'; };
        arr.slice(0, 6).forEach(function (x, i) { o += row(x, i); });
        const mi = arr.findIndex(function (x) { return x.k === '__me'; });
        if (mi >= 6) o += '<div class="sdd">...</div>' + row(arr[mi], mi);
        if (!arr.length) o = '<div class="sdd">NO PLAYERS YET.<br>RACE ONLINE VS REAL PLAYERS</div>';
        $('rkList').innerHTML = o;
        $('rkStats').innerHTML = 'RACES <b>' + e.races + '</b> &bull; WINS <b>' + e.wins + '</b> &bull; BEST <b>' + (e.best != null ? fmtT(e.best) : '--') + '</b>';
        $('rkN').textContent = R.sel.n + ' PLAYERS';
      }
      function rkOverlay(kind) {
        const ov = $('rkOv'), st = stepOf(meE().xp); let o = '';
        if (kind === 'help') {
          const n = 8, t = []; for (let p = 1; p <= n; p++)t.push(xpFor(p, n));
          o = '<h3>HOW RANKED WORKS</h3><p>Rank XP is earned <b>only in ONLINE races against real players</b> (2+ humans). AI races never give XP and never appear on the leaderboard.</p><p>XP depends on your place. In an 8 player race: ' + t.map(function (v, i) { return ordN(i + 1) + ' <b>' + (v > 0 ? '+' : '') + v + '</b>'; }).join(' &bull; ') + '. Smaller lobbies scale the same way: 1st always +30, last always &minus;12.</p><p>Every rank has tiers I, II, III (WOOD has none). Ranks: WOOD &rarr; BRONZE &rarr; SILVER &rarr; GOLD &rarr; DIAMOND &rarr; MYTHIC &rarr; LEGENDARY &rarr; MASTER. You never drop below the tier you reached.</p><p>Each new tier gives a reward (diamonds, skins, costumes, trails). The season lasts 30 days, then XP and the leaderboard reset. #1 on the leaderboard gets the SEASON CHAMPION reward.</p>';
        } else {
          o = '<h3>REWARD TRACK</h3><div class="ovList">';
          STEPS.forEach(function (s, i) { if (!i) return; const done = save.rk.claimed[i] || st >= i; o += '<div class="lbr' + (i === st ? ' me' : '') + '" style="opacity:' + (done ? 1 : .75) + '"><span class="p">' + (done ? '✓' : '○') + '</span><span class="b">' + badge(i) + '</span><span class="n">' + rwText(RWD[i]) + '</span><span class="v">' + s.need + ' XP</span></div>'; });
          o += '</div>';
        }
        ov.innerHTML = '<div class="ovBox">' + o + '<button class="btn small" id="ovClose">CLOSE</button></div>'; ov.style.display = 'flex';
        $('ovClose').onclick = function () { Aud.sfx('click'); ov.style.display = 'none'; };
      }
      function ordN(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
      function rkGo(d) { RKUI.v = (RKUI.v + d + RK.length) % RK.length; Aud.sfx('click'); buildRank(); }
      function wireRank() {
        $('rkL').onclick = function () { rkGo(-1); }; $('rkR').onclick = function () { rkGo(1); };
        document.querySelectorAll('#rkTabs2 button').forEach(function (b) { b.onclick = function () { Aud.sfx('click'); RKUI.s = b.dataset.s; buildRank(); }; });
        $('rkHelp').onclick = function () { Aud.sfx('click'); rkOverlay('help'); };
        $('rkRew').onclick = function () { Aud.sfx('click'); rkOverlay('track'); };
        $('rkBack').onclick = function () { Aud.sfx('click'); $('rkOv').style.display = 'none'; go('race'); };
        const ns = [2, 3, 4, 6, 8];
        $('rkPrev').onclick = function () { Aud.sfx('click'); R.sel.n = ns[(ns.indexOf(R.sel.n) + ns.length - 1) % ns.length]; buildRank(); };
        $('rkNextN').onclick = function () { Aud.sfx('click'); R.sel.n = ns[(ns.indexOf(R.sel.n) + 1) % ns.length]; buildRank(); };
        $('rkPlay').onclick = function () { Aud.sfx('click'); R.sel.mode = 'online'; mmStart(R.sel.n); };
      }

      /* ================= RACE MODE ================= */
      const RCOL = ['#ff2a6d', '#ffd23f', '#00e5ff', '#7dff9a', '#c18bff', '#ff9a3d', '#ff7bd5', '#9fe8ff'];
      const BNAMES = ['NOVA', 'VIPER', 'BLAZE', 'ECHO', 'RAVEN', 'PIXEL', 'ZERO', 'TURBO', 'GHOST', 'COMET', 'NITRO', 'ORBIT', 'KAIRO', 'DRIFT', 'LYNX', 'FLUX', 'RIOT', 'SOLAR', 'ONYX', 'HAZE'];
      const RACE_SEEDS =/*SEEDS*/{ 420: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80], 440: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80], 460: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80] }/*END*/ /* all verified solvable with solver */;
      const RWARD = [200, 120, 80, 50, 40, 30, 25, 20], RWARD_ON = [500, 300, 200, 120, 90, 70, 50, 40];
      const R = { sel: { mode: 'bots', n: 4 }, on: false, phase: 'idle', actors: [], me: null, cfg: null, online: false, endT: null, cd: 0, goT: 0, sendT: 0, limit: 0, st: [], trT: 0 };
      const UK = ['orbs', 'ports', 'trig'];
      const HOLDS = [2, 18, 8, 34];
      function cleanName(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 10) || 'PLAYER'; }
      function ord(n) { return n + (n === 1 ? 'ST' : n === 2 ? 'ND' : n === 3 ? 'RD' : 'TH'); }
      function fmtT(t) { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }
      function pickCfg() { const sp = [420, 440, 460][(Math.random() * 3) | 0], arr = RACE_SEEDS[sp]; return { seed: arr[(Math.random() * arr.length) | 0], speed: sp, theme: (Math.random() * 18) | 0 }; }
      function setupRaceLevel(cfg) {
        const T0 = LEVELS[cfg.theme], L = LEVELS[RACE_IDX];
        for (const k in L) delete L[k];
        for (const k in T0) if (['special', 'reward', 'lockTxt', 'n', 'd', 'speed', 'dur', 'seed'].indexOf(k) < 0) L[k] = T0[k];
        Object.assign(L, { n: 'RACE: ' + T0.n, d: 4, speed: cfg.speed, dur: 40, seed: cfg.seed });
        delete cache[RACE_IDX];
      }
      function randSkin() { return SKINS[(Math.random() * SKINS.length) | 0].id; }
      function randCost() { return COSTS[(Math.random() * COSTS.length) | 0].id; }
      function mkActor(o) {
        return Object.assign({
          kind: 'bot', name: '', skin: 'cyan', cost: 'none', trail: 'line', col: '#fff', x: 60, y: FLOOR - HB, rot: 0, g: 1, dead: false, fin: null, mx: 60, rx: 60, ry: FLOOR - HB, rr: 0, vx: 0, last: 0, seen: false, gone: false,
          p: null, u: null, msl: [], warns: [], cp: null, nextCp: 8, deadT: 0, pause: .8, cpDeaths: 0, deaths: 0, ai: null, won: false, trT: 0, dot: null, acc: 0, plan: null, f: 0, late: 0, prevAct: 0, buf: [], off: 0
        }, o);
      }
      function mkBot(o) {
        const O = S.O, a = mkActor(Object.assign({ kind: 'bot' }, o));
        a.p = { x: 60, y: FLOOR - HB, vy: 0, g: 1, mul: 1, rot: 0, grd: true, coy: 0, jb: 0, padCd: 0, held: false };
        a.u = { orbs: O.orbs.map(() => false), ports: O.ports.map(() => false), trig: O.trig.map(() => false) };
        a.ai = { hz: 76, mist: .015 + Math.random() * .04, hf: 0, ts: 1 + ((Math.random() * 4) | 0), ti: 2 + ((Math.random() * 3) | 0), pend: false, wf: 0, ph: 0 };
        return a;
      }
      function raceBegin(cfg, opt) {
        opt = opt || {};
        R.cfg = cfg; R.online = !!opt.online; R.on = true; S.race = true; S.practice = true; S.cp = null;
        setupRaceLevel(cfg); S.lvl = RACE_IDX; S.O = getLevel(RACE_IDX); S.att = 1;
        const L = LEVELS[RACE_IDX];
        hideScreens(); $('hud').classList.add('on');
        $('lvName').textContent = 'RACE\n' + L.n.slice(6); $('lvName').style.whiteSpace = 'pre';
        document.documentElement.style.setProperty('--c1', L.acc);
        $('practiceTag').style.display = 'none'; $('barBest').style.display = 'none'; $('raceHud').style.display = 'block';
        $('restartBtn').style.display = 'none';
        if (L.file) Aud.loadFile(L.file);
        R.actors = [];
        const names = BNAMES.slice().sort(() => Math.random() - .5); let bi = 0;
        const meA = mkActor({ kind: 'me', name: save.name, skin: save.eq.skin, cost: save.eq.cost, trail: save.eq.trail, col: '#ffffff' });
        if (opt.roster) {
          opt.roster.forEach(function (r, i) {
            let a;
            if (i === opt.idx) a = meA;
            else if (r.bot && M.isHost) a = mkBot({ name: r.name, skin: r.skin, cost: r.cost, trail: 'line' });
            else a = mkActor({ kind: 'net', name: r.name, skin: r.skin, cost: r.cost, trail: r.trail || 'line', isBot: !!r.bot });
            R.actors.push(a);
          });
          if (opt.idx === undefined || !R.actors.length) R.actors.push(meA);
        } else {
          R.actors.push(meA);
          for (let i = 1; i < opt.n; i++)R.actors.push(mkBot({ name: names[bi++ % names.length], skin: randSkin(), cost: Math.random() < .5 ? 'none' : randCost() }));
        }
        R.me = meA; R.planQ = R.actors.filter(function (a) { return a.kind === 'bot'; });
        const dots = document.querySelectorAll('#barWrap .rdot'); dots.forEach(function (d) { d.remove(); });
        R.actors.forEach(function (a, i) {
          a.col = a === meA ? '#ffffff' : RCOL[i % RCOL.length];
          if (a !== meA) { const d = document.createElement('i'); d.className = 'rdot'; d.style.background = a.col; $('barWrap').appendChild(d); a.dot = d; }
        });
        startRun();
        S.t = 0; Aud.startMusic(L, 1);
        R.phase = 'count'; R.cd = opt.delay || 3.2; R.endT = null; R.goT = 0; R.sendT = 0; R.limit = 170; R.lastCd = -1;
        $('rBanner').textContent = ''; $('skipBtn').style.display = 'none';
        for (const a of R.actors) if (a.kind === 'net') { a.seen = false; a.buf = []; a.off = 0; }
      }
      function raceCleanup() {
        R.on = false; R.phase = 'idle'; S.race = false; S.practice = !!save.practice; QUIET = false; ACT = null; R.actors = []; R.me = null;
        mmStop();
        document.querySelectorAll('#barWrap .rdot').forEach(function (d) { d.remove(); });
        $('raceHud').style.display = 'none'; $('cdBig').style.display = 'none'; $('barBest').style.display = ''; $('restartBtn').style.display = '';
        $('lvName').style.whiteSpace = '';
      }
      /* ---- standings / hud ---- */
      function curX(a) { return a.kind === 'me' ? P.x : a.x; }
      function standings() {
        return R.actors.slice().sort(function (a, b) { const fa = a.fin != null, fb = b.fin != null; if (fa && fb) return a.fin - b.fin; if (fa) return -1; if (fb) return 1; return curX(b) - curX(a); });
      }
      function raceHud() {
        const st = R.st.length ? R.st : standings(), pl = st.indexOf(R.me) + 1;
        const e = $('rPlace'); e.textContent = ord(pl || 1); e.style.color = pl === 1 ? '#ffd23f' : pl === 2 ? '#dfe6ee' : pl === 3 ? '#ff9a52' : '#fff';
        $('rTime').textContent = fmtT(Math.max(0, S.t));
        const end = S.O.end;
        for (const a of R.actors) { if (!a.dot) continue; a.dot.style.left = clamp((a.fin != null ? end : curX(a)) / end * 100, 0, 100) + '%'; a.dot.style.opacity = a.gone ? '.25' : (a.dead ? '.5' : '1'); }
      }
      /* ---- bot physics actor swap ---- */
      function getU() { const O = S.O, r = {}; for (const k of UK) r[k] = O[k].map(function (o) { return o.u; }); return r; }
      function setU(u) { const O = S.O; for (const k of UK) { const arr = O[k], s = u[k]; for (let i = 0; i < arr.length; i++)arr[i].u = s[i]; } }
      function loadAct(a) { Object.assign(P, a.p); S.msl = a.msl; S.warns = a.warns; setU(a.u); }
      function saveAct(a) {
        Object.assign(a.p, P); a.msl = S.msl; a.warns = S.warns; const O = S.O; for (const k of UK) { const arr = O[k], s = a.u[k]; for (let i = 0; i < arr.length; i++)s[i] = arr[i].u; }
        a.x = P.x; a.y = P.y; a.rot = P.rot; a.g = P.g; if (P.x > a.mx) a.mx = P.x;
      }
      function simSurvive(steps, delay, hold) {
        const sp = Object.assign({}, P), sm = S.msl.map(function (m) { return { x: m.x, y: m.y, vx: m.vx }; }), sw = S.warns.map(function (w) { return { t: w.t, y: w.y }; }), su = getU(), st = S.t;
        let ok = steps; ACT.dead = false; ACT.won = false;
        for (let k = 0; k < steps; k++) {
          if (hold > 0 && k >= delay && k < delay + hold) { P.held = true; if (k === delay) P.jb = .12; } else P.held = false;
          phys(1 / 120); if (!ACT.dead && !ACT.won) phys(1 / 120); S.t += 1 / 60;
          if (ACT.dead) { ok = k; break; } if (ACT.won) break;
        }
        Object.assign(P, sp); S.msl = sm; S.warns = sw; setU(su); S.t = st; ACT.dead = false; ACT.won = false;
        return ok;
      }
      function hazNear(x0, x1) {
        const O = S.O;
        for (const s of O.spikes) { if (s.x > x1) break; if (s.x > x0 - 50) return true; }
        for (const s of O.saws) if (s.x > x0 - 60 && s.x < x1) return true;
        for (const b of O.blocks) if (b.x + b.w > x0 - 20 && b.x < x1) return true;
        for (const h of O.holes) if (h.b > x0 - 20 && h.a < x1) return true;
        for (const o of O.trig) if (o.x > x0 - 30 && o.x < x1) return true;
        return false;
      }
      function botThink(a, bud) {
        const ai = a.ai, L = LEVELS[RACE_IDX];
        if (!S.msl.length && !S.warns.length && !hazNear(P.x, P.x + L.speed * P.mul * .95 + 140)) { P.held = false; return true; }
        const hz = ai.hz, s0 = simSurvive(hz, 0, 0);
        if (s0 >= hz) { P.held = false; return true; }
        if (bud.n <= 0) return false;
        bud.n--;
        let best = s0, bd = -1, bh = 0;
        const dmax = Math.min(s0 - 1, 60);
        let hi = -1, lo = -1, hiH = 0;
        for (let d = dmax; d >= 0; d--) {
          let ok = 0;
          for (const h of HOLDS) { const H = d + 68, sc = simSurvive(H, d, h); if (sc >= H) { ok = h; break; } if (sc > best) { best = sc; bd = d; bh = h; } }
          if (ok) { if (hi < 0) { hi = d; hiH = ok; } lo = d; } else if (hi >= 0) break;
        }
        if (hi >= 0) { let m = (hi + lo) >> 1, f = 0; for (const h of HOLDS) { const H = m + 68; if (simSurvive(H, m, h) >= H) { f = h; break; } } if (f) { bd = m; bh = f; } else { bd = hi; bh = hiH; } }
        P.held = false;
        if (bd < 0) return true;
        if (Math.random() < ai.mist) bd += 4 + ((Math.random() * 9) | 0);
        ai.wf = bd; ai.ph = bh; ai.pend = true;
        return true;
      }
      function snapB() { return { P: Object.assign({}, P), u: getU(), msl: S.msl.map(function (m) { return { x: m.x, y: m.y, vx: m.vx }; }), warns: S.warns.map(function (w) { return { t: w.t, y: w.y }; }), t: S.t }; }
      function restB(z) { Object.assign(P, z.P); setU(z.u); S.msl = z.msl.map(function (m) { return { x: m.x, y: m.y, vx: m.vx }; }); S.warns = z.warns.map(function (w) { return { t: w.t, y: w.y }; }); S.t = z.t; }
      /* a bot "sees" the whole map: it searches (real physics, depth-first with memo) for an input sequence that reaches the finish */
      function buildPlan(a) {
        const mP = Object.assign({}, P), mM = S.msl, mW = S.warns, mU = getU(), mT = S.t, mA = ACT, mQ = QUIET, O = S.O, L = LEVELS[RACE_IDX];
        const tmp = { dead: false, won: false }; QUIET = true; ACT = tmp;
        Object.assign(P, { x: 60, y: FLOOR - HB, vy: 0, g: 1, mul: 1, rot: 0, grd: true, coy: 0, jb: 0, padCd: 0, held: false });
        for (const k of UK) for (const o of O[k]) o.u = false;
        S.msl = []; S.warns = []; S.t = 0;
        const GR = Math.max(4, Math.round(40 / L.speed * 60)) + ((Math.random() * 2) | 0);
        const seen = new Set(), stack = [{ s: snapB(), f: 0, tried: 0, ord: null, act: 0 }];
        let nodes = 0, path = null;
        const bias = .55 + Math.random() * .4;
        while (stack.length && nodes < 90000) {
          const top = stack[stack.length - 1];
          if (!top.ord) top.ord = Math.random() < bias ? [0, 1] : [1, 0];
          if (top.tried >= 2) { stack.pop(); continue; }
          const act = top.ord[top.tried++];
          restB(top.s); tmp.dead = false; tmp.won = false;
          let dead = false, won = false;
          for (let q = 0; q < GR; q++) {
            if (act) { P.held = true; P.jb = .12; } else P.held = false;
            phys(1 / 120); if (!tmp.dead && !tmp.won) phys(1 / 120); S.t += 1 / 60; nodes++;
            if (tmp.won) { won = true; break; } if (tmp.dead) { dead = true; break; }
          }
          if (won) { path = stack.slice(1).map(function (n) { return n.act; }); path.push(act); break; }
          if (dead) continue;
          const f = top.f + GR, key = f + '|' + ((P.y / 1.5) | 0) + '|' + ((P.vy / 15) | 0) + '|' + P.g + '|' + (P.grd ? 1 : 0) + '|' + ((P.jb * 40) | 0) + '|' + (P.padCd > 0 ? 1 : 0);
          if (seen.has(key)) continue; seen.add(key);
          stack.push({ s: snapB(), f: f, tried: 0, ord: null, act: act });
        }
        Object.assign(P, mP); S.msl = mM; S.warns = mW; setU(mU); S.t = mT; ACT = mA; QUIET = mQ;
        if (!path) return null;
        const plan = []; for (const act of path) for (let q = 0; q < GR; q++)plan.push(act);
        return plan;
      }
      function botStep60(a, bud) {
        const ai = a.ai;
        if (a.plan) {
          let act = a.plan[a.f] || 0;
          if (a.late > 0) { a.late--; act = 0; }
          else if (act && !a.prevAct && Math.random() < ai.mist) { a.late = 4 + ((Math.random() * 8) | 0); act = 0; }
          a.prevAct = act; a.f++;
          if (act) { P.held = true; P.jb = .12; } else P.held = false;
        } else {
          if (!ai.pend && ai.hf <= 0) { if (--ai.ts <= 0 && botThink(a, bud)) ai.ts = ai.ti; }
          if (ai.pend) { if (ai.wf <= 0) { ai.pend = false; P.held = true; P.jb = .12; ai.hf = ai.ph; } else ai.wf--; }
        }
        phys(1 / 120); if (!a.dead && !a.won) phys(1 / 120);
        if (!a.plan && ai.hf > 0) { ai.hf--; if (ai.hf <= 0) P.held = false; }
        if (!a.dead && !a.won) botCheckpoint(a);
      }
      function botsStep(dt) {
        const bots = R.actors.filter(function (a) { return a.kind === 'bot' && a.fin == null; });
        if (!bots.length || R.phase === 'count') return;
        const mP = Object.assign({}, P), mM = S.msl, mW = S.warns, mSh = S.shake, mFl = S.flash, mU = getU(), mA = ACT, ev = [], bud = { n: 1 };
        QUIET = true;
        for (const a of bots) {
          if (a.dead) { a.deadT += dt; if (a.deadT >= a.pause) botRespawn(a); continue; }
          loadAct(a); ACT = a; a.won = false;
          a.acc += dt; let gd = 0;
          while (a.acc >= 1 / 60 - 1e-9 && gd++ < 4 && !a.dead && !a.won) { a.acc -= 1 / 60; botStep60(a, bud); }
          saveAct(a);
          if (a.dead) ev.push(a); else if (a.won) { a.fin = S.t; }
        }
        QUIET = false; ACT = mA; Object.assign(P, mP); S.msl = mM; S.warns = mW; S.shake = mSh; S.flash = mFl; setU(mU);
        for (const a of ev) botDeath(a);
      }
      function botCheckpoint(a) {
        const O = S.O, pct = P.x / O.end * 100;
        if (P.grd && pct >= a.nextCp && !S.warns.length && !S.msl.length && clearAhead(P.x)) { a.cp = { x: P.x, y: P.y, g: P.g, mul: P.mul, f: a.f, P: Object.assign({}, P) }; a.nextCp = Math.floor(pct / 8) * 8 + 8; a.cpDeaths = 0; }
      }
      function botDeath(a) {
        a.deaths++; a.cpDeaths++; a.deadT = 0; a.pause = .7 + Math.random() * .5; a.dead = true;
        if (a.cpDeaths >= 1) a.ai.mist *= .3; if (a.cpDeaths >= 3) a.ai.mist = 0;
        if (Math.abs(a.x - P.x) < W) { burst(a.x + HB / 2, a.y + HB / 2, a.col, 18, 380, 8); spawn(a.x + HB / 2, a.y + HB / 2, 0, 0, .45, 34, a.col, 0, true); }
      }
      function botRespawn(a) {
        const cp = a.cp, O = S.O, p = a.p;
        if (cp) { Object.assign(p, cp.P); a.f = cp.f; } else { Object.assign(p, { x: 60, y: FLOOR - HB, vy: 0, g: 1, mul: 1, rot: 0, grd: true, coy: 0, jb: 0, padCd: 0 }); a.nextCp = 8; a.f = 0; }
        p.held = false; a.late = 0; a.prevAct = 0;
        for (const k of UK) O[k].forEach(function (o, i) { if (!cp || o.x > cp.x) a.u[k][i] = false; });
        a.msl = []; a.warns = []; a.dead = false; a.deadT = 0; a.ai.hf = 0; a.ai.pend = false; a.ai.ts = 1; a.acc = 0; a.x = p.x; a.y = p.y; a.rot = 0; a.g = p.g;
      }
      /* ---- per frame ---- */
      function raceCount(dt) {
        R.cd -= dt;
        if (R.planQ && R.planQ.length) { const a = R.planQ.shift(); a.plan = buildPlan(a); if (!a.plan && (a.tries = (a.tries || 0) + 1) < 5) R.planQ.push(a); }
        const e = $('cdBig'), n = Math.ceil(Math.min(R.cd, 3));
        e.style.display = 'block';
        if (R.cd > 3.05) { e.textContent = 'GET READY'; e.dataset.k = 'r'; }
        else if (R.cd > 0) { if (R.lastCd !== n) { R.lastCd = n; e.textContent = n; e.dataset.k = n; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; Aud.sfx('click'); } }
        else { R.phase = 'race'; S.t = 0; P.held = false; P.jb = 0; R.goT = .8; e.textContent = 'GO!'; e.dataset.k = 'go'; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; Aud.sfx('portal'); }
      }
      function raceTick(dt) {
        const me = R.me; if (!me) return;
        me.x = P.x; me.y = P.y; me.rot = P.rot; me.g = P.g; me.dead = S.mode === 'dead'; if (!me.fin && P.x > me.mx) me.mx = Math.min(P.x, S.O.end);
        if (R.goT > 0) { R.goT -= dt; if (R.goT <= 0) $('cdBig').style.display = 'none'; }
        botsStep(dt);
        const now = performance.now();
        for (const a of R.actors) {
          if (a.kind === 'net' && a.seen && a.buf.length) {
            const bf = a.buf, tr = (now - a.off) / 1000 - .11, n = bf.length;
            let x, y, r, g, dd;
            if (tr <= bf[0].t) { const q = bf[0]; x = q.x; y = q.y; r = q.r; g = q.g; dd = q.d; }
            else if (tr >= bf[n - 1].t) {
              const q = bf[n - 1]; x = q.x; y = q.y; r = q.r; g = q.g; dd = q.d;
              if (n > 1 && !dd && !a.gone) { const p = bf[n - 2], span = q.t - p.t; if (span > .005) { const v = (q.x - p.x) / span; if (v > 0 && v < 1400) x += v * Math.min(.12, tr - q.t); } }
            } else {
              let i = n - 1; while (i > 1 && bf[i - 1].t > tr) i--;
              const p0 = bf[i - 1], p1 = bf[i], k = (tr - p0.t) / Math.max(.001, p1.t - p0.t);
              if (p1.x < p0.x - 40 || p0.d !== p1.d || p0.g !== p1.g) { x = p0.x; y = p0.y; r = p0.r; g = p0.g; dd = p0.d; if (k > .5) { x = p1.x; y = p1.y; r = p1.r; g = p1.g; dd = p1.d; } }
              else { x = p0.x + (p1.x - p0.x) * k; y = p0.y + (p1.y - p0.y) * k; r = Math.abs(p1.r - p0.r) > 2 ? p1.r : p0.r + (p1.r - p0.r) * k; g = p1.g; dd = p0.d; }
            }
            while (bf.length > 3 && bf[1].t < tr - .4) bf.shift();
            a.rx = x; a.ry = y; a.rr = r; a.g = g;
            if (dd && !a.dead && a.fin == null) { const bx = x + HB / 2, by = y + HB / 2; burst(bx, by, a.col, 18, 380, 8); spawn(bx, by, 0, 0, .45, 34, a.col, 0, true); }
            a.dead = !!dd;
          }
          if (a.kind !== 'me' && !a.dead && a.fin == null && !a.gone && (a.kind === 'bot' || a.seen)) {
            a.trT -= dt; if (a.trT <= 0) { a.trT = .035; const dx = a.kind === 'net' ? a.rx : a.x, dy = a.kind === 'net' ? a.ry : a.y; if (Math.abs(dx - P.x) < W) spawn(dx + HB / 2 - 12, dy + HB / 2, -25, 0, .28, 8, a.col); }
          }
        }
        netTick(dt);
        raceEndCheck(dt);
      }
      function raceEndCheck(dt) {
        if (R.phase !== 'race' && R.phase !== 'ending') return;
        const A = R.actors;
        if (R.endT === null && A.some(function (a) { return a.fin != null; })) { R.endT = 15; R.phase = 'ending'; }
        if (R.endT !== null) R.endT -= dt;
        R.limit -= dt;
        const live = A.filter(function (a) { return !a.gone; });
        const done = live.every(function (a) { return a.fin != null; });
        $('rBanner').textContent = R.endT !== null ? 'RACE ENDS IN ' + Math.max(0, Math.ceil(R.endT)) : '';
        $('skipBtn').style.display = R.me.fin != null ? 'block' : 'none';
        if (done || (R.endT !== null && R.endT <= 0) || R.limit <= 0) raceFinish();
      }
      function meFin() {
        const me = R.me; if (!me || me.fin != null) return;
        me.fin = S.t; me.mx = S.O.end;
      }
/*RANK*/function raceFinish() {
        if (R.phase === 'done') return;
        R.phase = 'done'; S.mode = 'done'; Aud.stopMusic();
        $('hud').classList.remove('on'); $('cdBig').style.display = 'none';
        const end = S.O.end;
        const res = R.actors.map(function (a) { return { a: a, fin: a.fin, mx: a.fin != null ? end : Math.min(end, Math.max(a.mx, a.kind === 'me' ? P.x : a.x)) }; });
        res.sort(function (x, y) { const fx = x.fin != null, fy = y.fin != null; if (fx && fy) return x.fin - y.fin; if (fx) return -1; if (fy) return 1; return y.mx - x.mx; });
        const tbl = R.online ? RWARD_ON : RWARD;
        let mine = 0, place = 0;
        res.forEach(function (r, i) { r.reward = r.fin != null ? tbl[Math.min(i, tbl.length - 1)] : Math.round(tbl[tbl.length - 1] / 2); if (r.a === R.me) { mine = r.reward; place = i + 1; } });
        seasonCheck();
        const eb = meE(), stB = stepOf(eb.xp);
        const ranked = lbRecord(res, R.online);
        const mr = res.find(function (r) { return r.a === R.me; }), stA = stepOf(meE().xp), gr = grantRank(stB, stA);
        save.cores += mine; persist();
        if (R.me.fin != null) queueAch('racer'); if (place === 1 && R.me.fin != null && res.length > 1) queueAch('racewin');
        buildPodium(res, mine);
        if (R.online) {
          const sf = function () {
            const me = R.me; if (!me || (!M.isHost && !M.conn)) return; const m = { t: 's', ts: Math.round(S.t * 1000) / 1000, i: M.isHost ? R.actors.indexOf(me) : 0, x: Math.round(Math.min(P.x, S.O.end + 40)), y: Math.round(P.y), r: 0, g: P.g, d: 0, f: me.fin, mx: Math.round(me.mx) };
            if (M.isHost) { for (const o of M.players) if (o.conn) try { o.conn.send(m); } catch (e) { } } else try { M.conn.send(m); } catch (e) { }
          };
          sf(); setTimeout(sf, 150); setTimeout(sf, 400); setTimeout(sf, 900);
        }
        {
          let h; if (!R.online) h = '<span style="color:#9ab">AI RACE &mdash; NO RANK XP. PLAY ONLINE VS REAL PLAYERS TO RANK UP.</span>';
          else if (!ranked) h = '<span style="color:#9ab">NEED 2+ REAL PLAYERS FOR RANK XP.</span>';
          else { const x = mr ? mr.xp : 0; h = '<b>' + (x > 0 ? '+' : '') + x + ' XP</b> &bull; ' + badge(stA) + ' (' + meE().xp + ' XP)'; if (stA > stB) h += '<br><b>RANK UP! ' + STEPS[stA].name + '</b>'; gr.forEach(function (t) { h += '<br>REWARD &mdash; ' + t; }); }
          $('pdXp').innerHTML = h;
        }
        show('podium'); updateCores();
      }
      function buildPodium(res, mine) {
        const top = $('pdTop'); top.innerHTML = '';
        const order = res.length >= 3 ? [1, 0, 2] : (res.length === 2 ? [1, 0] : [0]);
        order.forEach(function (i) {
          const r = res[i], d = document.createElement('div'); d.className = 'pdp p' + (i + 1);
          const c = document.createElement('canvas'); c.width = 60; c.height = 60; d.appendChild(c);
          const cc = c.getContext('2d'); drawCube(cc, 30, 30, 40, 0, r.a.skin, r.a.cost, 0);
          const nm = document.createElement('div'); nm.className = 'pdn'; nm.textContent = r.a.name; nm.style.color = r.a === R.me ? '#7dff9a' : '#fff'; d.appendChild(nm);
          const bar = document.createElement('div'); bar.className = 'pdb'; bar.textContent = i + 1; d.appendChild(bar);
          top.appendChild(d);
        });
        const box = $('pdList'); box.innerHTML = '';
        res.forEach(function (r, i) {
          const d = document.createElement('div'); d.className = 'pdr' + (r.a === R.me ? ' me' : '');
          d.innerHTML = '<span class="k">' + ord(i + 1) + '</span><span class="n" style="color:' + (r.a === R.me ? '#7dff9a' : r.a.col) + '"></span><span class="t">' + (r.fin != null ? fmtT(r.fin) : 'DNF ' + Math.floor(r.mx / S.O.end * 100) + '%') + '</span><span class="r">+' + r.reward + ' ◆</span>';
          d.querySelector('.n').textContent = r.a.name + (r.a === R.me ? ' (YOU)' : '') + (r.a.gone ? ' (LEFT)' : '');
          box.appendChild(d);
        });
        $('pdTotal').textContent = 'YOU EARNED +' + mine + ' ◆';
        $('pdRe').disabled = false; $('pdRe').style.opacity = 1;
        if (R.online && !M.isHost && !M.conn) { $('pdRe').disabled = true; $('pdRe').style.opacity = .4; }
      }
      /* ---- drawing ---- */
      function drawRacers(t) {
        const cx = S.camX, st = R.st = standings();
        const tag = function (a, x, y, rank) {
          ctx.font = '9px "Press Start 2P",monospace'; ctx.textAlign = 'center';
          const s = '#' + rank + ' ' + a.name, ty = a.g === -1 ? y + HB + 26 : y - 24;
          ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(s, x + HB / 2, ty); ctx.fillStyle = a.kind === 'me' ? '#7dff9a' : a.col; ctx.fillText(s, x + HB / 2, ty); ctx.textAlign = 'left';
        };
        const draw = function (a) {
          let x, y, rot;
          if (a.kind === 'me') { if (S.mode === 'dead') return; x = P.x; y = P.y; rot = P.rot; }
          else {
            if (a.dead || a.fin != null || a.gone && !a.seen && a.kind === 'net') return;
            if (a.kind === 'net') { if (!a.seen) return; x = a.rx; y = a.ry; rot = a.rr; } else { x = a.x; y = a.y; rot = a.rot; }
          }
          if (x < cx - 90 || x > cx + W + 90) return;
          if (a.kind !== 'me') ctx.globalAlpha = .82;
          drawCube(ctx, x + HB / 2, y + HB / 2, VIS, rot, a.skin, a.cost, t);
          ctx.globalAlpha = 1;
          tag(a, x, y, st.indexOf(a) + 1);
        };
        for (const a of R.actors) if (a.kind !== 'me') draw(a);
        draw(R.me);
      }
      /* ---- UI: setup / podium / name ---- */
      function buildRace() {
        document.querySelectorAll('#rsMode .rsb').forEach(function (b) { b.classList.toggle('sel', b.dataset.m === R.sel.mode); });
        document.querySelectorAll('#rsCount .rsb').forEach(function (b) { b.classList.toggle('sel', +b.dataset.n === R.sel.n); });
        { seasonCheck(); const e = meE(), st = stepOf(e.xp); $('rsRank').innerHTML = 'YOUR RANK ' + badge(st) + ' <span style="font-size:9px;color:#ffd23f">' + e.xp + ' XP</span>'; }
        $('rsGo').textContent = R.sel.mode === 'bots' ? 'START RACE' : 'FIND MATCH';
        $('rsInfo').innerHTML = R.sel.mode === 'bots' ? ('YOU + <b>' + (R.sel.n - 1) + '</b> AI BOT' + (R.sel.n > 2 ? 'S' : '') + ' &bull; RANDOM THEME &amp; MAP<br>REWARD: 1ST +' + RWARD[0] + ' ◆<br><span style="color:#9ab">AI RACES GIVE NO RANK XP</span>') : ('MATCH WITH <b>' + (R.sel.n - 1) + '</b> REAL PLAYER' + (R.sel.n > 2 ? 'S' : '') + ' &bull; SAME MAP FOR ALL<br>REWARD: 1ST +' + RWARD_ON[0] + ' ◆ &bull; RANKED: XP FOR 1ST +30<br>RACING AS <b>' + save.name + '</b>');
      }
      function lobbyUI(list, N) {
        $('lbTxt').textContent = list.length >= N ? 'Oyunçular tapıldı! (' + list.length + '/' + N + ')' : 'Oyunçular axtarılır... (' + list.length + '/' + N + ')';
        const box = $('lbList'); box.innerHTML = '';
        for (let i = 0; i < N; i++) {
          const d = document.createElement('div'); d.className = 'lbp' + (list[i] ? ' on' : '');
          if (list[i]) { const c = document.createElement('canvas'); c.width = 30; c.height = 30; d.appendChild(c); drawCube(c.getContext('2d'), 15, 15, 22, 0, list[i].skin || 'cyan', 'none', 0); const s = document.createElement('span'); s.textContent = list[i].name; d.appendChild(s); }
          else d.innerHTML = '<span class="wait">...</span>';
          box.appendChild(d);
        }
      }
      function lobbyFail(msg) {
        $('lbTxt').textContent = msg; $('lbFill').style.display = 'none'; $('lbBots').style.display = '';
      }
      function wireRace() {
        document.querySelectorAll('#rsMode .rsb').forEach(function (b) { b.onclick = function () { Aud.sfx('click'); R.sel.mode = b.dataset.m; buildRace(); }; });
        document.querySelectorAll('#rsCount .rsb').forEach(function (b) { b.onclick = function () { Aud.sfx('click'); R.sel.n = +b.dataset.n; buildRace(); }; });
        $('rsGo').onclick = function () { Aud.sfx('click'); if (R.sel.mode === 'bots') raceBegin(pickCfg(), { n: R.sel.n }); else mmStart(R.sel.n); };
        $('lbCancel').onclick = function () { Aud.sfx('click'); mmStop(); go('race'); };
        $('lbBots').onclick = function () { Aud.sfx('click'); mmStop(); raceBegin(pickCfg(), { n: R.sel.n }); };
        $('lbFill').onclick = function () { Aud.sfx('click'); if (M.isHost && !M.started) { M.fillBots = true; hostStartRace(false); } };
        $('skipBtn').onclick = function () { raceFinish(); };
        $('pdMenu').onclick = function () { Aud.sfx('click'); go('menu'); };
        $('pdNew').onclick = function () { Aud.sfx('click'); if (R.online) { const n = R.sel.n; raceCleanup(); S.mode = 'menu'; mmStart(n); } else raceBegin(pickCfg(), { n: R.sel.n }); };
        $('pdRe').onclick = function () {
          Aud.sfx('click');
          if (R.online) { if (M.isHost) hostStartRace(true); else if (M.conn) { M.conn.send({ t: 'rematch' }); toast('WAITING FOR HOST...'); } }
          else raceBegin(R.cfg, { n: R.sel.n });
        };
      }
      /* ================= ONLINE MATCHMAKING (WebRTC via PeerJS) ================= */
      const M = { N: 4, slot: 0, isHost: false, peer: null, cp: null, conn: null, players: [], started: false, cancelled: true, tries: 0, fillT: null, gen: 0, PC: null, fillBots: false, cfg: null, curErr: null, pend: 0, fire: null };
      const TRANSPORT = (/[?&]transport=(\w+)/.exec(location.search) || [])[1] || 'peer';
      function FConn(peer, remote, cid) { this.ev = {}; this.remote = remote; this.cid = cid; this.open = false; this.peer = peer; }
      FConn.prototype.on = function (e, f) { (this.ev[e] = this.ev[e] || []).push(f); return this; };
      FConn.prototype.emit = function (e, a) { (this.ev[e] || []).slice().forEach(function (f) { f(a); }); };
      FConn.prototype.send = function (d) { if (this.open) this.peer.bc.postMessage({ t: 'd', to: this.remote, cid: this.cid, data: d, from: this.peer.id }); };
      FConn.prototype.close = function () { if (!this.open) return; this.open = false; try { this.peer.bc.postMessage({ t: 'bye', to: this.remote, cid: this.cid }); } catch (e) { } this.emit('close'); };
      function FakePeer(id) { /* BroadcastChannel stand-in for PeerJS (testing between tabs of one browser: ?transport=bc) */
        const self = this; self.ev = {}; self.uid = Math.random().toString(36).slice(2); self.id = id || ('anon-' + self.uid); self.conns = {}; self.open = false; self.destroyed = false; self.claiming = !!id;
        self.bc = new BroadcastChannel('nr-fake-peer');
        const emit = function (e, a) { (self.ev[e] || []).slice().forEach(function (f) { f(a); }); };
        self.on = function (e, f) { (self.ev[e] = self.ev[e] || []).push(f); return self; };
        self.bc.onmessage = function (ev) {
          const m = ev.data; if (self.destroyed) return;
          if (m.t === 'claim' && self.open && self.id === m.id) self.bc.postMessage({ t: 'taken', id: m.id, to: m.uid });
          else if (m.t === 'taken' && self.claiming && m.to === self.uid) { self.claiming = false; self.failed = true; emit('error', { type: 'unavailable-id' }); }
          else if (m.t === 'conn' && self.open && self.id === m.to) { const c = new FConn(self, m.from, m.cid); c.open = true; self.conns[m.cid] = c; self.bc.postMessage({ t: 'ack', to: m.from, cid: m.cid }); emit('connection', c); }
          else if (m.t === 'ack' && m.to === self.id) { const c = self.conns[m.cid]; if (c && !c.open) { c.open = true; c.acked = true; c.emit('open'); } }
          else if (m.t === 'd' && m.to === self.id) { const c = self.conns[m.cid]; if (c) c.emit('data', m.data); }
          else if (m.t === 'bye' && m.to === self.id) { const c = self.conns[m.cid]; if (c && c.open) { c.open = false; c.emit('close'); } }
        };
        self.connect = function (to) {
          const cid = Math.random().toString(36).slice(2), c = new FConn(self, to, cid); self.conns[cid] = c;
          self.bc.postMessage({ t: 'conn', from: self.id, to: to, cid: cid });
          setTimeout(function () { if (!c.acked && !self.destroyed) emit('error', { type: 'peer-unavailable' }); }, 500);
          return c;
        };
        self.destroy = function () { if (self.destroyed) return; self.destroyed = true; self.open = false; for (const k in self.conns) self.conns[k].close(); try { self.bc.close(); } catch (e) { } };
        setTimeout(function () {
          if (self.destroyed) return;
          if (id) { self.bc.postMessage({ t: 'claim', id: id, uid: self.uid }); setTimeout(function () { if (!self.failed && !self.destroyed) { self.claiming = false; self.open = true; emit('open', id); } }, 300); }
          else { self.open = true; emit('open', self.id); }
        }, 0);
      }
      function getPeerCls(cb) {
        if (TRANSPORT === 'bc') { cb(FakePeer); return; }
        if (window.Peer) { cb(window.Peer); return; }
        let fin = false; const done = function (ok) { if (fin) return; fin = true; cb(ok && window.Peer ? window.Peer : null); };
        try { const s = document.createElement('script'); s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'; s.onload = function () { done(true); }; s.onerror = function () { done(false); }; document.head.appendChild(s); } catch (e) { done(false); }
        setTimeout(function () { done(false); }, 9000);
      }
      function mmStop() {
        M.cancelled = true; M.gen++; clearTimeout(M.fillT);
        for (const p of M.players) if (p.conn) try { p.conn.close(); } catch (e) { }
        if (M.conn) try { M.conn.close(); } catch (e) { }
        for (const p of [M.peer, M.cp]) if (p) try { p.destroy(); } catch (e) { }
        M.peer = M.cp = M.conn = null; M.players = []; M.started = false; M.isHost = false; M.fillBots = false; M.curErr = null;
      }
      function lobbyId() { return 'nrunner-v1-q' + M.N + '-' + M.slot; }
      function mmStart(N) {
        mmStop(); M.cancelled = false; M.N = N; M.slot = 0; M.tries = 0; const g = M.gen;
        show('lobby'); lobbyUI([{ name: save.name, skin: save.eq.skin }], N);
        $('lbFill').style.display = 'none'; $('lbBots').style.display = 'none';
        getPeerCls(function (PC) {
          if (g !== M.gen) return;
          if (!PC) { lobbyFail('Online is unavailable (no internet connection).'); return; }
          M.PC = PC; tryHost(g);
        });
      }
      function tryHost(g) {
        if (g !== M.gen) return;
        if (M.slot >= 8) { lobbyFail('No free lobby found. Try again.'); return; }
        let done = false, p;
        try { p = new M.PC(lobbyId()); } catch (e) { lobbyFail('Network error.'); return; }
        const to = setTimeout(function () { if (done || g !== M.gen) return; done = true; try { p.destroy(); } catch (e) { } lobbyFail('Matchmaking server is not reachable.'); }, 10000);
        p.on('open', function () { if (done) return; done = true; clearTimeout(to); if (g !== M.gen) { try { p.destroy(); } catch (e) { } return; } becomeHost(p, g); });
        p.on('error', function (err) {
          if (done) return; done = true; clearTimeout(to); try { p.destroy(); } catch (e) { }
          if (g !== M.gen) return;
          if (err && err.type === 'unavailable-id') tryJoin(g); else lobbyFail('Network error (' + ((err && err.type) || '?') + ').');
        });
      }
      function tryJoin(g) {
        if (g !== M.gen) return;
        if (M.cp && M.cp.open) { connectSlot(g); return; }
        M.cp = new M.PC();
        M.cp.on('open', function () { if (g !== M.gen) return; connectSlot(g); });
        M.cp.on('error', function (err) { if (g !== M.gen) return; if (M.curErr) M.curErr(err); else lobbyFail('Network error (' + ((err && err.type) || '?') + ').'); });
      }
      function connectSlot(g) {
        if (g !== M.gen) return;
        let st = 0; const conn = M.cp.connect(lobbyId(), { reliable: true });
        const fail = function (next) {
          if (st) return; st = 2; clearTimeout(to); M.curErr = null; try { conn.close(); } catch (e) { }
          if (g !== M.gen) return;
          if (next) { M.slot++; M.tries = 0; tryJoin(g); } else { M.tries++; if (M.tries >= 2) { M.slot++; M.tries = 0; } tryHost(g); }
        };
        const to = setTimeout(function () { fail(false); }, 6000);
        M.curErr = function (err) { if (err && err.type === 'peer-unavailable') fail(false); else if (st === 0) { st = 2; clearTimeout(to); lobbyFail('Network error (' + ((err && err.type) || '?') + ').'); } };
        conn.on('open', function () { conn.send({ t: 'join', name: save.name, skin: save.eq.skin, cost: save.eq.cost, trail: save.eq.trail }); });
        const ok = function () { if (st === 0) { st = 1; clearTimeout(to); M.curErr = null; M.conn = conn; } };
        conn.on('data', function (d) {
          if (g !== M.gen) return;
          switch (d.t) {
            case 'full': fail(true); break;
            case 'welcome': ok(); break;
            case 'lobby': ok(); lobbyUI(d.list, d.N); break;
            case 'ping': conn.send({ t: 'pong' }); break;
            case 'start': ok(); raceBegin(d.cfg, { online: true, roster: d.roster, idx: d.idx, delay: d.delay }); break;
            case 's': applyRemote(d); break;
            case 'left': markGone(d.i); break;
          }
        });
        conn.on('close', function () { if (g !== M.gen) return; if (st === 1) hostLost(g); else if (st === 0) fail(false); });
      }
      function hostLost(g) {
        M.conn = null;
        if (R.on && R.online && R.phase !== 'done' && R.phase !== 'idle') { R.actors.forEach(function (a) { if (a.kind === 'net') a.gone = true; }); toast('HOST LEFT THE RACE'); }
        else if (R.phase === 'done') { toast('HOST LEFT'); $('pdRe').disabled = true; $('pdRe').style.opacity = .4; }
        else if (!R.on) { mmStart(M.N); }
      }
      function becomeHost(p, g) {
        M.isHost = true; M.peer = p; M.players = [{ name: save.name, skin: save.eq.skin, cost: save.eq.cost, trail: save.eq.trail, conn: null, me: true }];
        p.on('connection', function (conn) { conn.on('data', function (d) { hostData(conn, d); }); conn.on('close', function () { hostLeft(conn); }); });
        p.on('error', function () { });
        hostLobby();
        M.fillT = setTimeout(function () { if (g === M.gen && M.isHost && !M.started) $('lbFill').style.display = ''; }, 12000);
      }
      function hostLobby() {
        const list = M.players.map(function (p) { return { name: p.name, skin: p.skin }; });
        lobbyUI(list, M.N);
        for (const p of M.players) if (p.conn) try { p.conn.send({ t: 'lobby', list: list, N: M.N }); } catch (e) { }
      }
      function hostData(conn, d) {
        if (d.t === 'join') {
          if (M.started || M.players.length >= M.N) { try { conn.send({ t: 'full' }); } catch (e) { } setTimeout(function () { try { conn.close(); } catch (e) { } }, 300); return; }
          if (conn.__pl) return;
          const pl = { name: cleanName(d.name), skin: d.skin || 'cyan', cost: d.cost || 'none', trail: d.trail || 'line', conn: conn }; conn.__pl = pl; M.players.push(pl);
          conn.send({ t: 'welcome', N: M.N }); hostLobby();
          if (M.players.length >= M.N) setTimeout(function () { if (M.isHost && !M.started) hostStartRace(false); }, 500);
        } else if (d.t === 'pong') {
          const pl = conn.__pl; if (pl && pl.ts) { pl.rtt = performance.now() - pl.ts; pl.ts = 0; if (--M.pend <= 0 && M.fire) M.fire(); }
        } else if (d.t === 's') {
          const pl = conn.__pl; if (!pl || pl.ridx === undefined) return;
          d.i = pl.ridx; for (const o of M.players) if (o.conn && o !== pl) try { o.conn.send(d); } catch (e) { }
          applyRemote(d);
        } else if (d.t === 'rematch') {
          if (R.phase === 'done' && M.started) hostStartRace(true);
        }
      }
      function hostLeft(conn) {
        const pl = conn.__pl; if (!pl) return;
        if (!M.started || R.phase === 'done') { const i = M.players.indexOf(pl); if (i >= 0) M.players.splice(i, 1); if (!M.started) hostLobby(); return; }
        pl.gone = true; markGone(pl.ridx);
        for (const o of M.players) if (o.conn && o !== pl) try { o.conn.send({ t: 'left', i: pl.ridx }); } catch (e) { }
      }
      function hostStartRace(reuse) {
        if (!M.isHost) return;
        M.started = true; clearTimeout(M.fillT); $('lbFill').style.display = 'none';
        M.players = M.players.filter(function (p) { return p.me || (p.conn && !p.gone && p.conn.open); });
        if (!reuse || !M.cfg) M.cfg = pickCfg();
        const roster = M.players.map(function (p) { return { name: p.name, skin: p.skin, cost: p.cost, trail: p.trail }; });
        if (!reuse && M.fillBots) { const names = BNAMES.slice().sort(function () { return Math.random() - .5; }); while (roster.length < M.N) roster.push({ name: names.pop(), skin: randSkin(), cost: 'none', bot: true }); }
        M.players.forEach(function (p, i) { p.ridx = i; });
        const clients = M.players.filter(function (p) { return !p.me; }), LEAD = 3.2;
        let fired = false;
        M.fire = function () {
          if (fired) return; fired = true;
          clients.forEach(function (p) { try { p.conn.send({ t: 'start', cfg: M.cfg, roster: roster, idx: p.ridx, delay: Math.max(1.2, LEAD - (p.rtt || 0) / 2000) }); } catch (e) { } });
          raceBegin(M.cfg, { online: true, roster: roster, idx: 0, delay: LEAD });
        };
        M.pend = clients.length;
        if (!clients.length) { M.fire(); return; }
        clients.forEach(function (p) { p.ts = performance.now(); try { p.conn.send({ t: 'ping' }); } catch (e) { } });
        setTimeout(function () { if (M.fire) M.fire(); }, 800);
      }
      function markGone(i) { const a = R.actors[i]; if (a && a.kind === 'net') { a.gone = true; a.dead = false; toast(a.name + ' LEFT'); } }
      function applyRemote(d) {
        const a = R.actors[d.i]; if (!a || a.kind !== 'net' || R.phase === 'idle') return;
        const now = performance.now(), ts = d.ts != null ? d.ts : S.t, v = now - ts * 1000;
        if (!a.seen) { a.seen = true; a.buf = []; a.off = v; a.rx = d.x; a.ry = d.y; a.rr = d.r; }
        a.off = Math.min(v, a.off + .25);
        const bf = a.buf;
        if (bf.length && ts <= bf[bf.length - 1].t) return;
        bf.push({ t: ts, x: d.x, y: d.y, r: d.r, g: d.g, d: d.d ? 1 : 0 }); if (bf.length > 90) bf.shift();
        a.x = d.x; a.y = d.y; a.mx = Math.max(a.mx, d.mx || 0, d.x);
        if (d.f != null && a.fin == null) a.fin = d.f;
        a.last = now;
      }
      function netTick(dt) {
        if (!R.online || R.phase === 'count' || R.phase === 'done') return;
        R.sendT -= dt; if (R.sendT > 0) return; R.sendT = 1 / 30;
        const me = R.me;
        const pack = function (i, a, x, y, rot, g, dead) { return { t: 's', ts: Math.round(S.t * 1000) / 1000, i: i, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r: Math.round(rot * 100) / 100, g: g, d: dead ? 1 : 0, f: a.fin, mx: Math.round(a.mx) }; };
        if (M.isHost) {
          R.actors.forEach(function (a, i) {
            if (a.kind !== 'me' && a.kind !== 'bot') return;
            const m = a.kind === 'me' ? pack(i, a, P.x, P.y, P.rot, P.g, S.mode === 'dead') : pack(i, a, a.x, a.y, a.rot, a.g, a.dead);
            for (const o of M.players) if (o.conn) try { o.conn.send(m); } catch (e) { }
          });
        } else if (M.conn) {
          try { M.conn.send(pack(0, me, P.x, P.y, P.rot, P.g, S.mode === 'dead')); } catch (e) { }
        }
      }

      wireRace(); wireRank(); seasonCheck();
      /* ---------------- MAIN LOOP ---------------- */
      let lastT = 0;
      function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.min(.05, Math.max(0, (now - lastT) / 1000)); lastT = now;
        if (S.mode === 'play' || S.mode === 'dead' || S.mode === 'win') { updateGame(dt); drawGame(); }
        else if (S.mode === 'pause' || S.mode === 'done') { if (S.mode === 'done') { S.t += dt; updateParts(dt); } drawGame(); }
        else { drawMenuScene(dt); if ($('shop').classList.contains('show')) drawPreview(dt); }
      }
      fit(); updateCores();
      window.__neon = { R: R, M: M, raceBegin: raceBegin, pickCfg: pickCfg, mmStart: mmStart, RACE_SEEDS: RACE_SEEDS, raceFinish: raceFinish, Aud: Aud, MUS: MUS, MENU_MUS: MENU_MUS, showComplete: showComplete, genLevel: genLevel, LEVELS: LEVELS, S: S, P: P, openLevel: openLevel, frame: frame, startRun: startRun, phys: phys, press: press };
      requestAnimationFrame(frame);
    })();
  