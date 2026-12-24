(function (root) {
  'use strict';

  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var ROUND_CONFIGS = [
    { grid: 2, maxH: 2, showMs: 3200 },
    { grid: 2, maxH: 3, showMs: 2600 },
    { grid: 3, maxH: 2, showMs: 2200 }
  ];
  var MAT_KEYS = ['terracotta', 'sage', 'limestone'];

  function hashSeed(rawCode) {
    var code = String(rawCode || '').trim().toUpperCase();
    var h = 0x811c9dc5 >>> 0;
    for (var i = 0; i < code.length; i++) {
      h ^= code.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h === 0 ? 1 : h >>> 0;
  }

  function createMulberry32(seed) {
    var state = seed >>> 0;
    return {
      nextUint32: function () {
        state = (state + 0x6D2B79F5) >>> 0;
        var t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0;
        t = (t ^ ((t + Math.imul(t ^ (t >>> 7), t | 61)) >>> 0)) >>> 0;
        return (t ^ (t >>> 14)) >>> 0;
      },
      nextInt: function (max) {
        return this.nextUint32() % max;
      }
    };
  }

  function sumHeights(heights) {
    var s = 0;
    for (var r = 0; r < heights.length; r++) {
      for (var c = 0; c < heights[r].length; c++) {
        s += heights[r][c];
      }
    }
    return s;
  }

  function generateRounds(rawSeedCode) {
    var seed = hashSeed(rawSeedCode);
    var rng = createMulberry32(seed);
    var rounds = [];

    for (var idx = 0; idx < ROUND_CONFIGS.length; idx++) {
      var cfg = ROUND_CONFIGS[idx];
      var g = cfg.grid;
      var maxH = cfg.maxH;
      var heights = [];
      var mats = [];

      for (var r = 0; r < g; r++) {
        heights.push([]);
        mats.push([]);
        for (var c = 0; c < g; c++) {
          var minBase = (r === 0 && c === 0) ? 1 : 0;
          var h = minBase + rng.nextInt(maxH - minBase + 1);
          heights[r].push(h);
          mats[r].push((r + c + rng.nextInt(3)) % 3);
        }
      }

      for (var r2 = 0; r2 < g; r2++) {
        for (var c2 = 0; c2 < g; c2++) {
          if (r2 > 0 && heights[r2][c2] > heights[r2 - 1][c2]) {
            heights[r2][c2] = heights[r2 - 1][c2];
          }
          if (c2 > 0 && heights[r2][c2] > heights[r2][c2 - 1]) {
            heights[r2][c2] = heights[r2][c2 - 1];
          }
        }
      }

      var total = sumHeights(heights);
      if (total < g + 2) {
        heights[0][0] = maxH;
        var lift = Math.min(maxH, 2);
        if (heights[0][1] < lift) heights[0][1] = lift;
        if (heights[1][0] < lift) heights[1][0] = lift;
        total = sumHeights(heights);
      }

      var deltas = [-2, -1, 1, 2, 3];
      for (var i = deltas.length - 1; i > 0; i--) {
        var j = rng.nextInt(i + 1);
        var tmp = deltas[i];
        deltas[i] = deltas[j];
        deltas[j] = tmp;
      }

      var opts = [total];
      for (var k = 0; k < deltas.length && opts.length < 4; k++) {
        var cand = total + deltas[k];
        if (cand >= 2 && opts.indexOf(cand) === -1) {
          opts.push(cand);
        }
      }
      while (opts.length < 4) {
        var extra = total + opts.length;
        if (opts.indexOf(extra) === -1) {
          opts.push(extra);
        } else {
          opts.push(total + opts.length + 1);
        }
      }
      opts.sort(function (a, b) { return a - b; });

      rounds.push({
        grid: g,
        maxH: maxH,
        showMs: cfg.showMs,
        heights: heights,
        materials: mats,
        mats: mats.map(function (row) {
          return row.map(function (mIdx) { return MAT_KEYS[mIdx]; });
        }),
        total: total,
        choices: opts
      });
    }

    return rounds;
  }

  var api = {
    ALPHABET: ALPHABET,
    ROUND_COUNT: 3,
    ROUND_CONFIGS: ROUND_CONFIGS,
    hashSeed: hashSeed,
    generateRounds: generateRounds
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (!root || !root.document) {
    return;
  }
  root.NoetrikCubeGenerator = api;

  var LIVE_STORES = false;
  var BASE_IOS = 'https://apps.apple.com/app/id6842422548';
  var BASE_ANDROID = 'https://play.google.com/store/apps/details?id=com.noetrik.app';

  var MATERIALS = {
    terracotta: { top: '#EC967B', left: '#DC7657', right: '#B3573B', hi: 'rgba(255,255,255,0.45)' },
    sage:       { top: '#A7C8B3', left: '#8BB099', right: '#658872', hi: 'rgba(255,255,255,0.45)' },
    limestone:  { top: '#FAF6EC', left: '#E9E0CF', right: '#CCC0AA', hi: 'rgba(255,255,255,0.65)' }
  };

  var scriptEl = document.currentScript || document.querySelector('script[data-lang]');
  var rawLang = scriptEl ? scriptEl.getAttribute('data-lang') : 'auto';
  var LANG = rawLang === 'tr'
    ? 'tr'
    : (rawLang === 'en'
      ? 'en'
      : (/^tr/i.test(((navigator.languages && navigator.languages[0]) || navigator.language || '')) ? 'tr' : 'en'));
  var IS_TR = LANG === 'tr';
  document.documentElement.lang = LANG;

  var COPY = IS_TR ? {
    prompt: 'Kaç küp var?',
    hiddenTitle: 'Süre doldu',
    hiddenSub: 'Kaç küp vardı? Seçimini yap.',
    unitSec: 'sn',
    challengeFmt: function (from, score, sec) {
      return (from || 'Arkadaşın') + ' ' + formatSec(sec) + ' saniyede ' + score + '/3 yaptı. Aynı 3 kule.';
    },
    exactNote: function (ok, total) {
      return ok ? ('Doğru! ' + total + ' küp.') : ('Doğrusu ' + total + ' küptü.');
    },
    win: 'Kazandın!',
    tie: 'Berabere!',
    lose: 'Arkadaşın önde',
    soloTag: '3 tur tamamlandı',
    resultSub: function (score, sec) {
      return score + ' doğru · toplam ' + formatSec(sec) + ' saniye';
    },
    vsSub: function (myScore, mySec, chScore, chSec, from) {
      return 'Sen ' + myScore + '/3 · ' + formatSec(mySec) + ' sn, ' + (from || 'arkadaşın') + ' ' + chScore + '/3 · ' + formatSec(chSec) + ' sn';
    },
    namePlaceholder: 'İsteğe bağlı adın (yalnız linkte görünür)',
    shareBtn: 'Aynı 3 kuleyi arkadaşına gönder',
    replayBtn: 'Yeni 3 kule oyna',
    copied: 'Bağlantı kopyalandı! WhatsApp’ta paylaşabilirsin.',
    copyFailed: 'Bağlantı kopyalanamadı, adresi elle paylaş:',
    shareMsg: function (score, sec, from) {
      var who = from ? (from + ' ') : '';
      return who + formatSec(sec) + ' saniyede ' + score + '/3 yaptı. Aynı 3 kuleyi kaç saniyede çözersin?';
    },
    notifyTitle: 'Rövanş için indir — 26 Ocak’ta yayında',
    notifyDesc: 'Noetrik 26 Ocak’ta App Store ve Google Play’de. Yayınlanınca haber almak istersen rızanı işaretle.',
    iosPreBtn: 'App Store · 26 Ocak’ta',
    androidPreBtn: 'Google Play · 26 Ocak’ta',
    emailPlaceholder: 'E-posta adresin',
    consentLabel: 'Noetrik yayınlandığında tek seferlik haber verme e-postası gönderilmesine izin veriyorum.',
    notifyBtn: 'Çıkınca haber ver',
    notifyInvalidEmail: 'Geçerli bir e-posta adresi gir.',
    liveTitle: 'Rövanş için indir',
    liveDesc: 'Reklamsız, üyeliksiz. Aynı bulmaca, iki kişi, tek kazanan.',
    iosBtn: 'App Store',
    androidBtn: 'Google Play'
  } : {
    prompt: 'How many cubes?',
    hiddenTitle: 'Time’s up',
    hiddenSub: 'How many cubes were there?',
    unitSec: 's',
    challengeFmt: function (from, score, sec) {
      return (from || 'Your friend') + ' scored ' + score + '/3 in ' + formatSec(sec) + 's. Same 3 towers.';
    },
    exactNote: function (ok, total) {
      return ok ? ('Correct! ' + total + ' cubes.') : ('It was ' + total + ' cubes.');
    },
    win: 'You win!',
    tie: 'It’s a tie!',
    lose: 'Friend leads',
    soloTag: '3 rounds complete',
    resultSub: function (score, sec) {
      return score + ' correct · ' + formatSec(sec) + 's total';
    },
    vsSub: function (myScore, mySec, chScore, chSec, from) {
      return 'You ' + myScore + '/3 · ' + formatSec(mySec) + 's, ' + (from || 'your friend') + ' ' + chScore + '/3 · ' + formatSec(chSec) + 's';
    },
    namePlaceholder: 'Optional first name (only in link)',
    shareBtn: 'Send the same 3 towers to a friend',
    replayBtn: 'Play 3 new towers',
    copied: 'Link copied! Share it with a friend.',
    copyFailed: 'Could not copy automatically:',
    shareMsg: function (score, sec, from) {
      var who = from ? (from + ' ') : 'I ';
      return who + 'scored ' + score + '/3 in ' + formatSec(sec) + 's. Can you beat the same 3 towers?';
    },
    notifyTitle: 'Download for rematch — Launching Jan 26',
    notifyDesc: 'Noetrik launches Jan 26 on the App Store and Google Play. Check consent for a single launch email.',
    iosPreBtn: 'App Store · Jan 26',
    androidPreBtn: 'Google Play · Jan 26',
    emailPlaceholder: 'Your email address',
    consentLabel: 'I agree to receive a single email when Noetrik launches.',
    notifyBtn: 'Notify me at launch',
    notifyInvalidEmail: 'Please enter a valid email address.',
    liveTitle: 'Download for rematch',
    liveDesc: 'No ads, no account required. Same puzzle, two people, one winner.',
    iosBtn: 'App Store',
    androidBtn: 'Google Play'
  };

  function formatSec(secNum) {
    var fixed = Number(secNum).toFixed(1);
    return IS_TR ? fixed.replace('.', ',') : fixed;
  }

  function cleanCode(raw) {
    var s = String(raw || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (s.length >= 3 && s.length <= 24) return s;
    return '';
  }

  function cleanName(raw) {
    return String(raw || '').replace(/[<>"'&]/g, '').trim().slice(0, 18);
  }

  function randomCode() {
    var out = '';
    for (var i = 0; i < 6; i++) {
      out += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
    }
    return out;
  }

  // Geometric isometric cube helper aligned with assets/guide-demos.js cubeStack()
  function drawIsoCube(ctx, cx, cy, halfW, halfH, hPx, mat) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx - halfW, cy);
    ctx.closePath();
    ctx.fillStyle = mat.top;
    ctx.fill();
    ctx.strokeStyle = 'rgba(47, 53, 75, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx, cy + halfH + hPx);
    ctx.lineTo(cx - halfW, cy + hPx);
    ctx.closePath();
    ctx.fillStyle = mat.left;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy + halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.lineTo(cx + halfW, cy + hPx);
    ctx.lineTo(cx, cy + halfH + hPx);
    ctx.closePath();
    ctx.fillStyle = mat.right;
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = mat.hi;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - halfW + 1.5, cy);
    ctx.lineTo(cx, cy + halfH - 0.8);
    ctx.lineTo(cx + halfW - 1.5, cy);
    ctx.stroke();
    ctx.restore();
  }

  function renderTower(canvas, round) {
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width));
    var h = Math.max(180, Math.round(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var g = round.grid;
    var maxH = 0;
    for (var rr = 0; rr < g; rr++) {
      for (var cc = 0; cc < g; cc++) {
        if (round.heights[rr][cc] > maxH) maxH = round.heights[rr][cc];
      }
    }

    var halfW = Math.min(w / (g * 2 + 1.8), h / (g * 1.15 + maxH * 0.95 + 1.6));
    halfW = Math.max(22, Math.min(halfW, 46));
    var halfH = halfW * 0.5;
    var cubeH = halfW * 0.88;

    var baseCenterX = w / 2;
    var totalSpanY = (g - 1) * 2 * halfH + 2 * halfH + maxH * cubeH;
    var originY = (h - totalSpanY) / 2 + maxH * cubeH + halfH * 0.7;

    ctx.save();
    ctx.fillStyle = 'rgba(47, 53, 75, 0.10)';
    ctx.beginPath();
    ctx.ellipse(baseCenterX, originY + (g - 1) * halfH + cubeH + halfH * 0.9, halfW * g * 0.95, halfH * g * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(47, 53, 75, 0.10)';
    ctx.lineWidth = 1;
    for (var gr = 0; gr < g; gr++) {
      for (var gc = 0; gc < g; gc++) {
        var bx = baseCenterX + (gc - gr) * halfW;
        var by = originY + (gc + gr) * halfH + cubeH;
        ctx.beginPath();
        ctx.moveTo(bx, by - halfH);
        ctx.lineTo(bx + halfW, by);
        ctx.lineTo(bx, by + halfH);
        ctx.lineTo(bx - halfW, by);
        ctx.closePath();
        ctx.fillStyle = 'rgba(224, 214, 195, 0.45)';
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    for (var sum = 0; sum <= (g - 1) * 2; sum++) {
      for (var r = 0; r < g; r++) {
        var c = sum - r;
        if (c < 0 || c >= g) continue;
        var stackH = round.heights[r][c];
        if (stackH <= 0) continue;
        var baseIdx = round.materials[r][c];
        var cx = baseCenterX + (c - r) * halfW;
        var groundY = originY + (c + r) * halfH;
        for (var z = 0; z < stackH; z++) {
          var matKey = MAT_KEYS[(baseIdx + z) % MAT_KEYS.length];
          drawIsoCube(ctx, cx, groundY - z * cubeH, halfW, halfH, cubeH, MATERIALS[matKey]);
        }
      }
    }
  }

  function parseChallenge() {
    var params = new URLSearchParams(window.location.search || '');
    var rawSeed = params.get('s') || params.get('c') || '';
    if (!rawSeed) {
      var m = window.location.pathname.match(/^\/k\/([A-Za-z0-9_-]{3,24})\/?$/);
      if (m) rawSeed = m[1];
    }
    var seed = cleanCode(rawSeed);
    var scRaw = params.get('sc');
    var tRaw = params.get('t');
    var from = cleanName(params.get('from'));
    var hasScore = scRaw !== null && tRaw !== null && !isNaN(Number(scRaw)) && !isNaN(Number(tRaw));
    var sc = hasScore ? Math.max(0, Math.min(3, Math.round(Number(scRaw)))) : null;
    var sec = hasScore ? Math.max(0.1, Math.min(999, Number(tRaw))) : null;
    return { seed: seed, score: sc, sec: sec, from: from };
  }

  // DOM bindings
  var elChallenge = document.getElementById('challenge-strip');
  var elPlayCard = document.getElementById('play-card');
  var elResultCard = document.getElementById('result-card');
  var elRoundBadge = document.getElementById('round-badge');
  var elTimerBadge = document.getElementById('timer-badge');
  var elPromptTitle = document.getElementById('prompt-title');
  var elProgressFill = document.getElementById('progress-fill');
  var elCanvas = document.getElementById('cube-canvas');
  var elCurtain = document.getElementById('curtain');
  var elCurtainTitle = document.getElementById('curtain-title');
  var elCurtainSub = document.getElementById('curtain-sub');
  var elChoices = document.getElementById('choices');
  var elRevealNote = document.getElementById('reveal-note');

  var elResultOutcome = document.getElementById('result-outcome');
  var elResultScore = document.getElementById('result-score');
  var elResultSub = document.getElementById('result-sub');
  var elNameInput = document.getElementById('player-name');
  var elShareBtn = document.getElementById('share-btn');
  var elReplayBtn = document.getElementById('replay-btn');
  var elShareToast = document.getElementById('share-toast');
  var elNotifyBox = document.getElementById('notify-box');
  var elLiveBox = document.getElementById('live-store-box');

  elPromptTitle.textContent = COPY.prompt;
  elCurtainTitle.textContent = COPY.hiddenTitle;
  elCurtainSub.textContent = COPY.hiddenSub;
  elNameInput.placeholder = COPY.namePlaceholder;
  elShareBtn.textContent = COPY.shareBtn;
  elReplayBtn.textContent = COPY.replayBtn;

  if (LIVE_STORES) {
    elNotifyBox.hidden = true;
    elLiveBox.hidden = false;
    document.getElementById('live-title').textContent = COPY.liveTitle;
    document.getElementById('live-desc').textContent = COPY.liveDesc;
    var iosL = document.getElementById('live-ios');
    var andL = document.getElementById('live-android');
    iosL.textContent = COPY.iosBtn;
    iosL.href = BASE_IOS;
    andL.textContent = COPY.androidBtn;
    andL.href = BASE_ANDROID;
  } else {
    elLiveBox.hidden = true;
    elNotifyBox.hidden = false;
    document.getElementById('notify-title').textContent = COPY.notifyTitle;
    document.getElementById('notify-desc').textContent = COPY.notifyDesc;
    var preRow = document.getElementById('prelaunch-store-row');
    if (preRow) {
      var preIos = document.getElementById('pre-ios');
      var preAnd = document.getElementById('pre-android');
      if (preIos) preIos.textContent = COPY.iosPreBtn;
      if (preAnd) preAnd.textContent = COPY.androidPreBtn;
    }
    var emailEl = document.getElementById('notify-email');
    var consentEl = document.getElementById('notify-consent');
    var notifyBtn = document.getElementById('notify-btn');
    var notifyErr = document.getElementById('notify-err');
    emailEl.placeholder = COPY.emailPlaceholder;
    document.getElementById('notify-consent-label').textContent = COPY.consentLabel;
    notifyBtn.textContent = COPY.notifyBtn;
    consentEl.addEventListener('change', function () {
      notifyBtn.disabled = !consentEl.checked;
      notifyErr.textContent = '';
    });
    notifyBtn.addEventListener('click', function () {
      var addr = String(emailEl.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) {
        notifyErr.textContent = COPY.notifyInvalidEmail;
        emailEl.focus();
        return;
      }
      notifyErr.textContent = '';
      var subject = encodeURIComponent('Noetrik Launch Notify');
      var body = encodeURIComponent(
        'Please notify me once when Noetrik launches on App Store & Google Play.\n\nEmail: ' + addr + '\nLanguage: ' + LANG.toUpperCase()
      );
      window.location.href = 'mailto:info@noetrik.com?subject=' + subject + '&body=' + body;
    });
  }

  var state = {
    seed: '',
    rounds: [],
    idx: 0,
    score: 0,
    totalMs: 0,
    roundStartMs: 0,
    locked: false,
    hidden: false,
    challenge: null,
    rafId: null,
    finished: false,
    finalSec: 0
  };

  function stopLoop() {
    if (state.rafId !== null) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function updateChallengeBanner() {
    if (state.challenge && state.challenge.score !== null && state.challenge.sec !== null) {
      elChallenge.hidden = false;
      elChallenge.textContent = COPY.challengeFmt(state.challenge.from, state.challenge.score, state.challenge.sec);
    } else {
      elChallenge.hidden = true;
    }
  }

  function startGame(seed, challengeObj) {
    stopLoop();
    state.seed = seed;
    state.rounds = generateRounds(seed);
    state.idx = 0;
    state.score = 0;
    state.totalMs = 0;
    state.locked = false;
    state.hidden = false;
    state.finished = false;
    state.challenge = challengeObj || null;

    updateChallengeBanner();
    elPlayCard.hidden = false;
    elResultCard.hidden = true;
    elShareToast.textContent = '';
    showRound();
  }

  function showRound() {
    var r = state.rounds[state.idx];
    state.locked = false;
    state.hidden = false;
    elCurtain.hidden = true;
    elRevealNote.textContent = '';
    elRevealNote.className = 'reveal-note';
    elRoundBadge.textContent = (state.idx + 1) + ' / 3';
    elProgressFill.style.transform = 'scaleX(1)';
    elChoices.innerHTML = '';

    for (var i = 0; i < r.choices.length; i++) {
      (function (val) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = String(val);
        btn.addEventListener('click', function () {
          handleAnswer(val, btn);
        });
        elChoices.appendChild(btn);
      })(r.choices[i]);
    }

    renderTower(elCanvas, r);
    state.roundStartMs = performance.now();
    tick();
  }

  function tick() {
    if (state.finished || state.locked) return;
    var r = state.rounds[state.idx];
    var now = performance.now();
    var elapsed = now - state.roundStartMs;
    var totalElapsedSec = (state.totalMs + elapsed) / 1000;
    elTimerBadge.textContent = formatSec(totalElapsedSec) + ' ' + COPY.unitSec;

    var ratio = Math.max(0, 1 - elapsed / r.showMs);
    elProgressFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';

    if (elapsed >= r.showMs && !state.hidden) {
      state.hidden = true;
      elCurtain.hidden = false;
    }

    state.rafId = requestAnimationFrame(tick);
  }

  function handleAnswer(val, clickedBtn) {
    if (state.locked || state.finished) return;
    state.locked = true;
    stopLoop();

    var r = state.rounds[state.idx];
    var elapsed = Math.max(0, performance.now() - state.roundStartMs);
    state.totalMs += elapsed;
    elCurtain.hidden = true;

    var isCorrect = val === r.total;
    if (isCorrect) state.score += 1;

    var btns = elChoices.querySelectorAll('.choice-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      var num = Number(btns[i].textContent);
      if (num === r.total) {
        btns[i].classList.add('is-correct');
      } else if (btns[i] === clickedBtn && !isCorrect) {
        btns[i].classList.add('is-wrong');
      }
    }

    elRevealNote.textContent = COPY.exactNote(isCorrect, r.total);
    elRevealNote.className = 'reveal-note ' + (isCorrect ? 'good' : 'bad');
    elTimerBadge.textContent = formatSec(state.totalMs / 1000) + ' ' + COPY.unitSec;

    window.setTimeout(function () {
      state.idx += 1;
      if (state.idx >= state.rounds.length) {
        showResult();
      } else {
        showRound();
      }
    }, 420);
  }

  var METRICS_URL = 'https://api.noetrik.com/v1/metrics/event';
  function sendMetric(eventName) {
    try {
      if (typeof fetch !== 'function') return;
      fetch(METRICS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: eventName, platform: 'web' }),
        keepalive: true
      }).catch(function () {});
    } catch (_) {}
  }

  var FIRST_GAME_KEY = 'noetrik_first_game_sent';
  var firstGameSentMem = false;
  function sendFirstGameCompletedOnce() {
    if (firstGameSentMem) return;
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem(FIRST_GAME_KEY) === '1') {
        firstGameSentMem = true;
        return;
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(FIRST_GAME_KEY, '1');
      }
    } catch (_) {}
    firstGameSentMem = true;
    sendMetric('first_game_completed');
  }

  function showResult() {
    state.finished = true;
    stopLoop();
    sendFirstGameCompletedOnce();
    var sec = Math.max(0.1, Math.round((state.totalMs / 1000) * 10) / 10);
    state.finalSec = sec;

    elPlayCard.hidden = true;
    elResultCard.hidden = false;
    elRoundBadge.textContent = '3 / 3';
    elTimerBadge.textContent = formatSec(sec) + ' ' + COPY.unitSec;
    elResultScore.textContent = state.score + '/3 · ' + formatSec(sec) + ' ' + COPY.unitSec;

    var ch = state.challenge;
    if (ch && ch.score !== null && ch.sec !== null) {
      elResultSub.textContent = COPY.vsSub(state.score, sec, ch.score, ch.sec, ch.from);
      if (state.score > ch.score || (state.score === ch.score && sec < ch.sec)) {
        elResultOutcome.textContent = COPY.win;
        elResultOutcome.className = 'result-outcome win';
      } else if (state.score === ch.score && Math.abs(sec - ch.sec) < 0.05) {
        elResultOutcome.textContent = COPY.tie;
        elResultOutcome.className = 'result-outcome';
      } else {
        elResultOutcome.textContent = COPY.lose;
        elResultOutcome.className = 'result-outcome lose';
      }
    } else {
      elResultOutcome.textContent = COPY.soloTag;
      elResultOutcome.className = 'result-outcome';
      elResultSub.textContent = COPY.resultSub(state.score, sec);
    }
  }

  function buildShareUrl() {
    var params = new URLSearchParams();
    params.set('s', state.seed);
    params.set('sc', String(state.score));
    params.set('t', state.finalSec.toFixed(1));
    var from = cleanName(elNameInput.value);
    if (from) params.set('from', from);
    var sharePath = IS_TR ? 'kup' : 'cubes';
    return 'https://noetrik.com/' + sharePath + '/?' + params.toString();
  }

  elShareBtn.addEventListener('click', function () {
    sendMetric('link_created');
    var url = buildShareUrl();
    var from = cleanName(elNameInput.value);
    var text = COPY.shareMsg(state.score, state.finalSec, from);
    if (navigator.share) {
      navigator.share({ title: 'Noetrik', text: text, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + '\n' + url).then(function () {
        elShareToast.textContent = COPY.copied;
      }).catch(function () {
        elShareToast.textContent = COPY.copyFailed + ' ' + url;
      });
    } else {
      elShareToast.textContent = COPY.copyFailed + ' ' + url;
    }
  });

  elReplayBtn.addEventListener('click', function () {
    var nextSeed = randomCode();
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch (_) {}
    startGame(nextSeed, null);
  });

  window.addEventListener('resize', function () {
    if (!state.finished && state.rounds[state.idx]) {
      renderTower(elCanvas, state.rounds[state.idx]);
    }
  });

  var ch = parseChallenge();
  if (ch.seed) {
    sendMetric('link_opened');
  }
  var initialSeed = ch.seed || randomCode();
  startGame(initialSeed, ch.seed ? ch : null);
})(typeof window !== 'undefined' ? window : globalThis);
