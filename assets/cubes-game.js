(function () {
  'use strict';

  var LIVE_STORES = false;
  var BASE_IOS = 'https://apps.apple.com/app/id6842422548';
  var BASE_ANDROID = 'https://play.google.com/store/apps/details?id=com.noetrik.app';
  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  var ROUND_CONFIGS = [
    { grid: 2, maxH: 2, showMs: 3000 },
    { grid: 2, maxH: 3, showMs: 2600 },
    { grid: 3, maxH: 2, showMs: 2200 },
    { grid: 3, maxH: 3, showMs: 1800 },
    { grid: 3, maxH: 3, showMs: 1500 }
  ];

  var MATERIALS = {
    terracotta: { top: '#EC967B', left: '#DC7657', right: '#B3573B', hi: 'rgba(255,255,255,0.45)' },
    sage:       { top: '#A7C8B3', left: '#8BB099', right: '#658872', hi: 'rgba(255,255,255,0.45)' },
    limestone:  { top: '#FAF6EC', left: '#E9E0CF', right: '#CCC0AA', hi: 'rgba(255,255,255,0.65)' }
  };
  var MAT_KEYS = ['terracotta', 'sage', 'limestone'];

  var scriptEl = document.currentScript || document.querySelector('script[data-lang]');
  var LANG = (scriptEl && scriptEl.getAttribute('data-lang')) === 'tr' ? 'tr' : 'en';
  var IS_TR = LANG === 'tr';

  var COPY = IS_TR ? {
    prompt: 'Kaç küp var?',
    hiddenTitle: 'Süre doldu',
    hiddenSub: 'Kaç küp vardı? Seçimini yap.',
    unitSec: 'sn',
    challengeFmt: function (from, score, sec) {
      return (from || 'Arkadaşın') + ' ' + formatSec(sec) + ' saniyede ' + score + '/5 yaptı. Aynı 5 kule.';
    },
    exactNote: function (ok, total) {
      return ok ? ('Doğru! ' + total + ' küp.') : ('Doğrusu ' + total + ' küptü.');
    },
    win: 'Kazandın!',
    tie: 'Berabere!',
    lose: 'Arkadaşın önde',
    soloTag: '5 tur tamamlandı',
    resultSub: function (score, sec) {
      return score + ' doğru · toplam ' + formatSec(sec) + ' saniye';
    },
    vsSub: function (myScore, mySec, chScore, chSec, from) {
      return (from || 'Arkadaşın') + ': ' + chScore + '/5 · ' + formatSec(chSec) + ' sn  |  Sen: ' + myScore + '/5 · ' + formatSec(mySec) + ' sn';
    },
    namePlaceholder: 'İsteğe bağlı adın (yalnız linkte görünür)',
    shareBtn: 'Aynı kuleleri arkadaşına gönder',
    replayBtn: 'Yeni 5 kule oyna',
    copied: 'Bağlantı kopyalandı! WhatsApp’ta paylaşabilirsin.',
    copyFailed: 'Bağlantı kopyalanamadı, adresi elle paylaş:',
    shareMsg: function (score, sec, from) {
      var who = from ? (from + ' ') : '';
      return who + formatSec(sec) + ' saniyede ' + score + '/5 yaptı. Aynı 5 kuleyi kaç saniyede çözersin?';
    },
    notifyTitle: 'Uygulama çıkınca haber ver',
    notifyDesc: 'App Store ve Google Play sürümü çok yakında açılıyor. Haber almak istersen rızanı işaretle.',
    emailPlaceholder: 'E-posta adresin',
    consentLabel: 'Noetrik yayınlandığında tek seferlik haber verme e-postası gönderilmesine izin veriyorum.',
    notifyBtn: 'Çıkınca haber ver',
    notifyInvalidEmail: 'Geçerli bir e-posta adresi gir.',
    liveTitle: 'Noetrik uygulamasında 40 oyun ve canlı düello',
    liveDesc: 'Reklamsız, üyeliksiz. Aynı bulmacayı iki kişi aynı anda çöz.',
    iosBtn: 'App Store',
    androidBtn: 'Google Play',
    otherLangPath: '../cubes/',
    homePath: '../index.html'
  } : {
    prompt: 'How many cubes?',
    hiddenTitle: 'Time’s up',
    hiddenSub: 'How many cubes were there?',
    unitSec: 's',
    challengeFmt: function (from, score, sec) {
      return (from || 'Your friend') + ' scored ' + score + '/5 in ' + formatSec(sec) + 's. Same 5 towers.';
    },
    exactNote: function (ok, total) {
      return ok ? ('Correct! ' + total + ' cubes.') : ('It was ' + total + ' cubes.');
    },
    win: 'You win!',
    tie: 'It’s a tie!',
    lose: 'Friend leads',
    soloTag: '5 rounds complete',
    resultSub: function (score, sec) {
      return score + ' correct · ' + formatSec(sec) + 's total';
    },
    vsSub: function (myScore, mySec, chScore, chSec, from) {
      return (from || 'Friend') + ': ' + chScore + '/5 · ' + formatSec(chSec) + 's  |  You: ' + myScore + '/5 · ' + formatSec(mySec) + 's';
    },
    namePlaceholder: 'Optional first name (only in link)',
    shareBtn: 'Send the same 5 towers to a friend',
    replayBtn: 'Play 5 new towers',
    copied: 'Link copied! Share it with a friend.',
    copyFailed: 'Could not copy automatically:',
    shareMsg: function (score, sec, from) {
      var who = from ? (from + ' ') : 'I ';
      return who + 'scored ' + score + '/5 in ' + formatSec(sec) + 's. Can you beat the same 5 towers?';
    },
    notifyTitle: 'Notify me on launch',
    notifyDesc: 'Coming soon to the App Store and Google Play. Check consent to open an opt-in email.',
    emailPlaceholder: 'Your email address',
    consentLabel: 'I agree to receive a single email when Noetrik launches.',
    notifyBtn: 'Notify me at launch',
    notifyInvalidEmail: 'Please enter a valid email address.',
    liveTitle: '40 games & live 1v1 duels in the app',
    liveDesc: 'No ads, no account required. Same puzzle, two people, one winner.',
    iosBtn: 'App Store',
    androidBtn: 'Google Play',
    otherLangPath: '../kup/',
    homePath: '../index.html'
  };

  function formatSec(secNum) {
    var fixed = Number(secNum).toFixed(1);
    return IS_TR ? fixed.replace('.', ',') : fixed;
  }

  function cleanCode(raw) {
    var s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.length >= 4 && s.length <= 12) return s;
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

  function hashSeed(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(rng, max) {
    return Math.floor(rng() * max);
  }

  function shuffle(rng, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = randInt(rng, i + 1);
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildRounds(code) {
    var rng = mulberry32(hashSeed('NOETRIK-CUBES-' + code));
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
          var h = minBase + randInt(rng, maxH - minBase + 1);
          heights[r].push(h);
          mats[r].push(MAT_KEYS[(r + c + randInt(rng, 3)) % MAT_KEYS.length]);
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
        heights[0][1] = Math.max(heights[0][1], Math.min(maxH, 2));
        heights[1][0] = Math.max(heights[1][0], Math.min(maxH, 2));
        if (g >= 3) {
          heights[0][2] = Math.max(heights[0][2], Math.min(heights[0][1], 1));
        }
        total = sumHeights(heights);
      }

      var optionSet = [total];
      var offsets = shuffle(rng, [-3, -2, -1, 1, 2, 3, 4]);
      for (var k = 0; k < offsets.length && optionSet.length < 4; k++) {
        var cand = total + offsets[k];
        if (cand >= 2 && optionSet.indexOf(cand) === -1) {
          optionSet.push(cand);
        }
      }
      var extra = 1;
      while (optionSet.length < 4) {
        var fallback = total + optionSet.length + extra;
        if (optionSet.indexOf(fallback) === -1) optionSet.push(fallback);
        extra++;
      }
      optionSet.sort(function (a, b) { return a - b; });

      rounds.push({
        grid: g,
        maxH: maxH,
        showMs: cfg.showMs,
        heights: heights,
        mats: mats,
        total: total,
        options: optionSet
      });
    }
    return rounds;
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

  function drawIsoCube(ctx, cx, cy, halfW, halfH, hPx, mat) {
    // Top face
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx - halfW, cy);
    ctx.closePath();
    ctx.fillStyle = mat.top;
    ctx.fill();

    // Left face
    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx, cy + halfH + hPx);
    ctx.lineTo(cx - halfW, cy + hPx);
    ctx.closePath();
    ctx.fillStyle = mat.left;
    ctx.fill();

    // Right face
    ctx.beginPath();
    ctx.moveTo(cx + halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx, cy + halfH + hPx);
    ctx.lineTo(cx + halfW, cy + hPx);
    ctx.closePath();
    ctx.fillStyle = mat.right;
    ctx.fill();

    // Crisp ceramic outline
    ctx.strokeStyle = 'rgba(47, 53, 75, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.lineTo(cx + halfW, cy + hPx);
    ctx.lineTo(cx, cy + halfH + hPx);
    ctx.lineTo(cx - halfW, cy + hPx);
    ctx.lineTo(cx - halfW, cy);
    ctx.closePath();
    ctx.stroke();

    // Subtle specular highlight on front-top bevel
    ctx.strokeStyle = mat.hi;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - halfW + 1.5, cy);
    ctx.lineTo(cx, cy + halfH - 0.8);
    ctx.lineTo(cx + halfW - 1.5, cy);
    ctx.stroke();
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

    // Ground shadow ellipse
    ctx.save();
    ctx.fillStyle = 'rgba(47, 53, 75, 0.10)';
    ctx.beginPath();
    ctx.ellipse(baseCenterX, originY + (g - 1) * halfH + cubeH + halfH * 0.9, halfW * g * 0.95, halfH * g * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Base ceramic plate outline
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

    // Back-to-front painter's order
    for (var r = 0; r < g; r++) {
      for (var c = 0; c < g; c++) {
        var stackH = round.heights[r][c];
        if (stackH <= 0) continue;
        var mat = MATERIALS[round.mats[r][c]] || MATERIALS.limestone;
        var cx = baseCenterX + (c - r) * halfW;
        var groundY = originY + (c + r) * halfH;
        for (var z = 0; z < stackH; z++) {
          drawIsoCube(ctx, cx, groundY - z * cubeH, halfW, halfH, cubeH, mat);
        }
      }
    }
  }

  function parseChallenge() {
    var params = new URLSearchParams(window.location.search || '');
    var seed = cleanCode(params.get('s') || params.get('c'));
    var scRaw = params.get('sc');
    var tRaw = params.get('t');
    var from = cleanName(params.get('from'));
    var hasScore = scRaw !== null && tRaw !== null && !isNaN(Number(scRaw)) && !isNaN(Number(tRaw));
    var sc = hasScore ? Math.max(0, Math.min(5, Math.round(Number(scRaw)))) : null;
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

  // Set static localized labels
  elPromptTitle.textContent = COPY.prompt;
  elCurtainTitle.textContent = COPY.hiddenTitle;
  elCurtainSub.textContent = COPY.hiddenSub;
  elNameInput.placeholder = COPY.namePlaceholder;
  elShareBtn.textContent = COPY.shareBtn;
  elReplayBtn.textContent = COPY.replayBtn;

  // Store vs Pre-launch block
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
    finished: false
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
    state.rounds = buildRounds(seed);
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
    elRoundBadge.textContent = (state.idx + 1) + ' / 5';
    elProgressFill.style.transform = 'scaleX(1)';
    elChoices.innerHTML = '';

    for (var i = 0; i < r.options.length; i++) {
      (function (val) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = String(val);
        btn.addEventListener('click', function () {
          handleAnswer(val, btn);
        });
        elChoices.appendChild(btn);
      })(r.options[i]);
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

  function showResult() {
    state.finished = true;
    stopLoop();
    var sec = Math.max(0.1, Math.round((state.totalMs / 1000) * 10) / 10);
    state.finalSec = sec;

    elPlayCard.hidden = true;
    elResultCard.hidden = false;
    elRoundBadge.textContent = '5 / 5';
    elTimerBadge.textContent = formatSec(sec) + ' ' + COPY.unitSec;
    elResultScore.textContent = state.score + '/5 · ' + formatSec(sec) + ' ' + COPY.unitSec;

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
    var basePath = IS_TR ? 'https://noetrik.com/kup/' : 'https://noetrik.com/cubes/';
    var params = new URLSearchParams();
    params.set('s', state.seed);
    params.set('sc', String(state.score));
    params.set('t', state.finalSec.toFixed(1));
    var from = cleanName(elNameInput.value);
    if (from) params.set('from', from);
    return basePath + '?' + params.toString();
  }

  elShareBtn.addEventListener('click', function () {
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
      var cleanUrl = window.location.pathname;
      window.history.replaceState(null, '', cleanUrl);
    } catch (_) {}
    startGame(nextSeed, null);
  });

  window.addEventListener('resize', function () {
    if (!state.finished && state.rounds[state.idx]) {
      renderTower(elCanvas, state.rounds[state.idx]);
    }
  });

  // Boot immediately on Round 1
  var ch = parseChallenge();
  var initialSeed = ch.seed || randomCode();
  startGame(initialSeed, ch.seed ? ch : null);
})();
