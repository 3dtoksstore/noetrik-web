/* Noetrik 44 Live Canvas Animations (4 Core Systems + All 40 Cognitive Mechanics) */
(function () {
  'use strict';

  const TAU = Math.PI * 2;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    const c = clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  }

  function getPalette() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark
      ? {
          bg: '#21273A',
          card: '#1B2030',
          tile: '#2D354C',
          tileStroke: 'rgba(242,239,234,0.18)',
          ink: '#F2EFEA',
          muted: '#A7B1C9',
          terracotta: '#E07D5E',
          sage: '#8BB099',
          twilight: '#9FB0DC',
          sandstone: '#DEB87D',
          rose: '#DF8D97',
          grid: 'rgba(242,239,234,0.06)',
        }
      : {
          bg: '#EFE8DC',
          card: '#FFFDF9',
          tile: '#FFFFFF',
          tileStroke: 'rgba(31,36,50,0.16)',
          ink: '#1F2432',
          muted: '#586075',
          terracotta: '#D66B4B',
          sage: '#5E8B6E',
          twilight: '#464E6B',
          sandstone: '#B88746',
          rose: '#B95D68',
          grid: 'rgba(31,36,50,0.06)',
        };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawTile(ctx, x, y, w, h, p, opts) {
    const o = opts || {};
    roundRect(ctx, x, y, w, h, o.r || 9);
    ctx.fillStyle = o.fill || p.tile;
    ctx.fill();
    ctx.lineWidth = o.lw || 1.5;
    ctx.strokeStyle = o.stroke || p.tileStroke;
    ctx.stroke();
  }

  function drawTapRipple(ctx, x, y, progress, color) {
    if (progress <= 0 || progress >= 1) return;
    const radius = 6 + progress * 24;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 1 - progress;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, TAU);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.85 * (1 - progress * 0.5);
    ctx.fill();
    ctx.restore();
  }

  function drawCheck(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.42, y + r * 0.02);
    ctx.lineTo(x - r * 0.1, y + r * 0.34);
    ctx.lineTo(x + r * 0.44, y - r * 0.32);
    ctx.stroke();
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, color, size, weight, align) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = (weight || '700') + ' ' + (size || 13) + 'px SpaceGrotesk, sans-serif';
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawMono(ctx, text, x, y, color, size, align) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = '700 ' + (size || 12) + 'px JetBrainsMono, monospace';
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawShape(ctx, type, cx, cy, r, fill, stroke) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke || fill;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (type === 'circle') {
      ctx.arc(cx, cy, r, 0, TAU);
    } else if (type === 'square') {
      ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
    } else if (type === 'triangle') {
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.92, cy + r * 0.78);
      ctx.lineTo(cx - r * 0.92, cy + r * 0.78);
      ctx.closePath();
    } else if (type === 'diamond') {
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.88, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.88, cy);
      ctx.closePath();
    } else {
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 - Math.PI / 6;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // 4 CORE SYSTEM ANIMATIONS + ALL 40 GAME MECHANICS
  // =========================================================================
  const RENDERERS = {
    // 1. Cognitive Monument cm3
    sys_monument(ctx, w, h, t, p) {
      const cols = [
        { k: 'Gq', c: p.sandstone, v: 0.72 },
        { k: 'Gwm', c: p.twilight, v: 0.84 },
        { k: 'Gf', c: p.sage, v: 0.78 },
        { k: 'Gv', c: p.terracotta, v: 0.91 },
        { k: 'Gs', c: p.rose, v: 0.67 },
      ];
      const baseX = w * 0.14;
      const stepX = (w * 0.56) / 5;
      const baseY = h * 0.78;
      cols.forEach((col, i) => {
        const pulse = Math.sin(t * TAU + i * 0.7) * 4;
        const bh = col.v * (h * 0.48) + pulse;
        const x = baseX + i * stepX;
        drawTile(ctx, x, baseY - bh, stepX * 0.68, bh, p, { fill: col.c, stroke: p.card, r: 7 });
        drawMono(ctx, col.k, x + stepX * 0.34, baseY + 14, p.muted, 11);
      });
      const vol = Math.round(1240 + Math.sin(t * TAU) * 18);
      drawTile(ctx, w * 0.73, h * 0.22, w * 0.22, h * 0.46, p, { r: 12 });
      drawMono(ctx, vol + '', w * 0.84, h * 0.4, p.terracotta, 16);
      drawMono(ctx, 'cm3', w * 0.84, h * 0.54, p.muted, 11);
    },

    // 2. Adaptive ELO 78-88%
    sys_elo(ctx, w, h, t, p) {
      const gx = w * 0.12;
      const gy = h * 0.18;
      const gw = w * 0.76;
      const gh = h * 0.56;
      // Target 78-88% zone band
      ctx.fillStyle = p.sage;
      ctx.globalAlpha = 0.18;
      ctx.fillRect(gx, gy + gh * 0.24, gw, gh * 0.28);
      ctx.globalAlpha = 1;
      drawMono(ctx, '78–88% FLOW', gx + gw * 0.74, gy + gh * 0.16, p.sage, 10);
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const px = gx + u * gw;
        const wave = Math.sin((u * 3 - t * 2) * Math.PI) * 0.11;
        const py = gy + gh * (0.38 + wave - u * 0.08);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = p.terracotta;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      const dotU = (t * 0.8 + 0.15) % 0.85 + 0.08;
      const dotX = gx + dotU * gw;
      const dotY = gy + gh * (0.38 + Math.sin((dotU * 3 - t * 2) * Math.PI) * 0.11 - dotU * 0.08);
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, TAU);
      ctx.fillStyle = p.ink;
      ctx.fill();
      drawMono(ctx, 'ELO +18', dotX, dotY - 16, p.terracotta, 10);
    },

    // 3. 64 BPM Acoustics & Rest Stone
    sys_acoustics(ctx, w, h, t, p) {
      const cx = w * 0.34;
      const cy = h * 0.48;
      const beat = (t * 2) % 1;
      for (let i = 0; i < 3; i++) {
        const rPhase = (beat + i * 0.33) % 1;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 18 + rPhase * 42, 0, TAU);
        ctx.strokeStyle = p.twilight;
        ctx.globalAlpha = (1 - rPhase) * 0.65;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      drawShape(ctx, 'circle', cx, cy, 16 + Math.sin(t * TAU * 2) * 2, p.twilight, p.card);
      drawMono(ctx, '64 BPM', cx, cy, '#FFF', 9);
      // Rest Stone card
      drawTile(ctx, w * 0.58, h * 0.24, w * 0.32, h * 0.48, p, { r: 12, stroke: p.sandstone });
      drawShape(ctx, 'hex', w * 0.74, h * 0.42, 16, p.sandstone, p.card);
      drawMono(ctx, 'REST STONE', w * 0.74, h * 0.63, p.sandstone, 10);
    },

    // 4. Local-First NOETRIK1 + Family 6-Seat
    sys_family(ctx, w, h, t, p) {
      const seats = 6;
      const cx = w * 0.3;
      const cy = h * 0.48;
      for (let i = 0; i < seats; i++) {
        const a = (i * TAU) / seats + t * TAU * 0.15;
        const sx = cx + Math.cos(a) * 44;
        const sy = cy + Math.sin(a) * 34;
        drawShape(ctx, 'circle', sx, sy, 10, i === 0 ? p.terracotta : p.sage, p.card);
        drawMono(ctx, String(i + 1), sx, sy, '#FFF', 9);
      }
      drawMono(ctx, '6 SEATS', cx, cy, p.ink, 10);
      drawTile(ctx, w * 0.56, h * 0.27, w * 0.36, h * 0.42, p, { r: 11, stroke: p.sage });
      drawMono(ctx, 'NOETRIK1:', w * 0.74, h * 0.42, p.sage, 12);
      drawMono(ctx, 'LOCAL + OFFLINE', w * 0.74, h * 0.56, p.muted, 9);
    },

    // ---------------- CALCULATE (8) ----------------
    weightBalance(ctx, w, h, t, p) {
      drawMono(ctx, 'HEAVIEST', w * 0.5, h * 0.12, p.terracotta, 11);
      const drawScale = (cx, cy, ang, lShape, lCol, rShape, rCol) => {
        ctx.fillStyle = p.muted;
        ctx.fillRect(cx - 2, cy, 4, 22);
        ctx.fillRect(cx - 14, cy + 21, 28, 3);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.strokeStyle = p.ink;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-40, 0);
        ctx.lineTo(40, 0);
        ctx.stroke();
        drawShape(ctx, lShape, -31, -11, 8.5, lCol, p.ink);
        drawShape(ctx, rShape, 31, -11, 8.5, rCol, p.ink);
        ctx.restore();
      };
      const tilt1 = lerp(0, -0.18, smoothstep(clamp(t * 2.4, 0, 1)));
      const tilt2 = lerp(0, -0.2, smoothstep(clamp((t - 0.22) * 2.4, 0, 1)));
      // Scale 1: Terracotta Circle > Twilight Triangle
      drawScale(w * 0.28, h * 0.40, tilt1, 'circle', p.terracotta, 'triangle', p.twilight);
      // Scale 2: Sage Square > Terracotta Circle -> Sage Square is heaviest
      drawScale(w * 0.72, h * 0.40, tilt2, 'square', p.sage, 'circle', p.terracotta);
      const win = t > 0.65;
      const choices = [
        [w * 0.30, 'circle', p.terracotta, false],
        [w * 0.50, 'square', p.sage, true],
        [w * 0.70, 'triangle', p.twilight, false],
      ];
      choices.forEach(([cx, sh, col, isWin]) => {
        drawTile(ctx, cx - 18, h * 0.72, 36, 26, p, {
          fill: isWin && win ? p.sage : p.tile,
          stroke: isWin && win ? p.sage : p.tileStroke,
          lw: isWin && win ? 2.2 : 1.3,
        });
        drawShape(ctx, sh, cx, h * 0.72 + 13, 7, isWin && win ? '#FFF' : col, isWin && win ? '#FFF' : col);
      });
      if (win) {
        drawCheck(ctx, w * 0.50 + 22, h * 0.72, 9, p.sage, 1);
        drawTapRipple(ctx, w * 0.50, h * 0.72 + 13, (t - 0.65) / 0.35, p.sage);
      }
    },

    missingSign(ctx, w, h, t, p) {
      const y = h * 0.35;
      drawTile(ctx, w * 0.16, y - 22, 44, 44, p);
      drawMono(ctx, '12', w * 0.16 + 22, y, p.ink, 17);
      const chosen = t > 0.55;
      drawTile(ctx, w * 0.36, y - 22, 44, 44, p, {
        fill: chosen ? p.terracotta : p.tile,
        stroke: p.terracotta,
      });
      drawMono(ctx, chosen ? '×' : '?', w * 0.36 + 22, y, chosen ? '#FFF' : p.terracotta, 19);
      drawTile(ctx, w * 0.56, y - 22, 44, 44, p);
      drawMono(ctx, '3', w * 0.56 + 22, y, p.ink, 17);
      drawMono(ctx, '= 36', w * 0.78, y, p.sage, 18);
      const ops = ['+', '−', '×', '÷'];
      ops.forEach((op, i) => {
        const ox = w * 0.2 + i * (w * 0.17);
        const active = i === 2 && t > 0.45;
        drawTile(ctx, ox, h * 0.64, 42, 32, p, {
          fill: active ? p.sage : p.tile,
          stroke: active ? p.sage : p.tileStroke,
        });
        drawMono(ctx, op, ox + 21, h * 0.64 + 16, active ? '#FFF' : p.ink, 15);
      });
      if (t > 0.5 && t < 0.85) drawTapRipple(ctx, w * 0.54 + 21, h * 0.64 + 16, (t - 0.5) / 0.35, p.sage);
    },

    sumPop(ctx, w, h, t, p) {
      drawMono(ctx, 'TARGET = 15', w * 0.5, h * 0.18, p.terracotta, 14);
      const nums = [4, 7, 9, 8, 2, 5];
      const pick = [1, 3];
      nums.forEach((n, i) => {
        const x = w * 0.13 + (i % 3) * (w * 0.27);
        const y = h * 0.33 + Math.floor(i / 3) * 48;
        const lit = (i === pick[0] && t > 0.3) || (i === pick[1] && t > 0.62);
        drawTile(ctx, x, y, w * 0.21, 38, p, {
          fill: lit ? p.sage : p.tile,
          stroke: lit ? p.sage : p.tileStroke,
        });
        drawMono(ctx, String(n), x + w * 0.105, y + 19, lit ? '#FFF' : p.ink, 16);
      });
      if (t > 0.72) drawCheck(ctx, w * 0.85, h * 0.18, 11, p.sage, 1);
    },

    scaleClash(ctx, w, h, t, p) {
      const winner = t > 0.5;
      drawTile(ctx, w * 0.1, h * 0.28, w * 0.32, 68, p, {
        stroke: winner ? p.sage : p.tileStroke,
        lw: winner ? 2.5 : 1.5,
      });
      drawMono(ctx, '7 × 6', w * 0.26, h * 0.44, p.ink, 17);
      drawTile(ctx, w * 0.58, h * 0.28, w * 0.32, 68, p);
      drawMono(ctx, '9 × 4', w * 0.74, h * 0.44, p.ink, 17);
      drawTile(ctx, w * 0.45, h * 0.37, w * 0.1, 34, p, {
        fill: winner ? p.sage : p.tile,
      });
      drawMono(ctx, winner ? '>' : '?', w * 0.5, h * 0.45, winner ? '#FFF' : p.terracotta, 16);
      if (winner) drawTapRipple(ctx, w * 0.26, h * 0.45, (t - 0.5) * 2, p.sage);
    },

    stoneLadder(ctx, w, h, t, p) {
      const vals = [3, 9, 14, 21];
      const pos = [2, 0, 3, 1];
      const step = Math.floor(t * 4.5);
      vals.forEach((v, idx) => {
        const slot = pos[idx];
        const x = w * 0.12 + slot * (w * 0.2);
        const y = h * 0.38;
        const done = idx < step;
        drawTile(ctx, x, y, w * 0.16, 52, p, {
          fill: done ? p.sage : p.tile,
          stroke: done ? p.sage : p.terracotta,
        });
        drawMono(ctx, String(v), x + w * 0.08, y + 26, done ? '#FFF' : p.ink, 16);
      });
      drawMono(ctx, 'ASCENDING', w * 0.5, h * 0.2, p.muted, 11);
    },

    clayRatio(ctx, w, h, t, p) {
      const flashed = t < 0.35;
      drawTile(ctx, w * 0.12, h * 0.26, w * 0.33, 82, p);
      drawTile(ctx, w * 0.55, h * 0.26, w * 0.33, 82, p, {
        stroke: !flashed && t > 0.6 ? p.sage : p.tileStroke,
        lw: !flashed && t > 0.6 ? 2.5 : 1.5,
      });
      const leftDots = [[0.2, 0.42], [0.3, 0.52], [0.24, 0.62], [0.34, 0.4]];
      const rightDots = [[0.62, 0.38], [0.72, 0.42], [0.66, 0.54], [0.77, 0.55], [0.64, 0.64], [0.75, 0.34]];
      if (flashed || t > 0.65) {
        leftDots.forEach((d) => drawShape(ctx, 'circle', w * d[0], h * d[1], 6, p.terracotta));
        rightDots.forEach((d) => drawShape(ctx, 'circle', w * d[0], h * d[1], 6, p.sage));
      } else {
        drawMono(ctx, '?', w * 0.285, h * 0.49, p.muted, 18);
        drawMono(ctx, '?', w * 0.715, h * 0.49, p.muted, 18);
      }
      if (t > 0.65) drawCheck(ctx, w * 0.85, h * 0.28, 10, p.sage, 1);
    },

    mentalChain(ctx, w, h, t, p) {
      const stages = ['8', '+ 7', '× 2', '30'];
      const cur = Math.floor(t * 4) % 4;
      stages.forEach((s, i) => {
        const x = w * 0.08 + i * (w * 0.22);
        const y = h * 0.38;
        const active = i <= cur;
        drawTile(ctx, x, y, w * 0.18, 46, p, {
          fill: i === 3 && active ? p.sage : active ? p.terracotta : p.tile,
        });
        drawMono(ctx, s, x + w * 0.09, y + 23, active ? '#FFF' : p.ink, 14);
      });
    },

    angleSense(ctx, w, h, t, p) {
      const cx = w * 0.5;
      const cy = h * 0.56;
      const r = 46;
      const locked = t > 0.66;
      const curDeg = lerp(35, 135, smoothstep(clamp(t * 1.4, 0, 1)));
      // Full 360 dial with 0 deg at 12 o'clock clockwise
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.strokeStyle = p.tileStroke;
      ctx.lineWidth = 4;
      ctx.stroke();
      // 12 o'clock zero reference tick
      ctx.beginPath();
      ctx.moveTo(cx, cy - r - 5);
      ctx.lineTo(cx, cy - r + 5);
      ctx.strokeStyle = p.muted;
      ctx.lineWidth = 2;
      ctx.stroke();
      const startRad = -Math.PI / 2;
      const curRad = startRad + (curDeg * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startRad, curRad);
      ctx.strokeStyle = locked ? p.sage : p.terracotta;
      ctx.lineWidth = 5;
      ctx.stroke();
      const hx = cx + Math.cos(curRad) * r;
      const hy = cy + Math.sin(curRad) * r;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(hx, hy);
      ctx.strokeStyle = locked ? p.sage : p.terracotta;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawShape(ctx, 'circle', hx, hy, 5.5, locked ? p.sage : p.terracotta, '#FFF');
      drawMono(ctx, 'TARGET: 135 deg', cx, h * 0.14, p.terracotta, 12);
      if (locked) {
        drawCheck(ctx, cx + r + 18, cy, 10, p.sage, 1);
      }
    },

    // ---------------- MEMORY (8) ----------------
    sparkGrid(ctx, w, h, t, p) {
      const cols = 3;
      const startX = w * 0.5 - 57;
      const startY = h * 0.2;
      const lit = [1, 4, 8];
      const trap = 3;
      for (let i = 0; i < 9; i++) {
        const x = startX + (i % cols) * 40;
        const y = startY + Math.floor(i / cols) * 40;
        let fill = p.tile;
        if (t < 0.45 && lit.includes(i)) fill = p.sage;
        if (t < 0.45 && i === trap) fill = p.rose;
        if (t >= 0.55 && lit.includes(i) && t > 0.55 + lit.indexOf(i) * 0.12) fill = p.sage;
        drawTile(ctx, x, y, 34, 34, p, { fill });
        if (fill === p.sage || fill === p.rose) {
          drawShape(ctx, 'circle', x + 17, y + 17, 3.8, '#FFF', '#FFF');
        }
      }
      if (t > 0.8) drawCheck(ctx, w * 0.8, h * 0.5, 11, p.sage, 1);
    },

    flashTray(ctx, w, h, t, p) {
      const curtain = t >= 0.35 && t < 0.52;
      const phase2 = t >= 0.52;
      if (curtain) {
        drawTile(ctx, w * 0.16, h * 0.24, w * 0.68, h * 0.52, p, { fill: p.twilight, r: 14 });
        drawMono(ctx, 'SHUFFLING +1...', w * 0.5, h * 0.5, '#FFF', 12);
        return;
      }
      const items = phase2
        ? [['square', p.sage, 0.20], ['circle', p.twilight, 0.40], ['hex', p.terracotta, 0.60], ['triangle', p.sandstone, 0.80]]
        : [['circle', p.twilight, 0.25], ['square', p.sage, 0.50], ['triangle', p.sandstone, 0.75]];
      items.forEach(([sh, col, xp], i) => {
        const x = w * xp;
        const y = h * 0.48;
        const isNew = phase2 && i === 2 && t > 0.72;
        drawTile(ctx, x - 20, y - 20, 40, 40, p, {
          stroke: isNew ? p.sage : p.tileStroke,
          lw: isNew ? 2.5 : 1.5,
        });
        drawShape(ctx, sh, x, y, 10, col);
      });
      if (t > 0.72) drawTapRipple(ctx, w * 0.60, h * 0.48, (t - 0.72) / 0.28, p.sage);
    },

    pulseOrder(ctx, w, h, t, p) {
      const seq = [1, 5, 6];
      const cx = w * 0.5;
      const cy = h * 0.5;
      const showPhase = t < 0.45;
      const blank = t >= 0.45 && t < 0.55;
      const showIdx = showPhase ? Math.min(2, Math.floor((t / 0.45) * 3)) : -1;
      const replayIdx = t >= 0.55 ? Math.min(2, Math.floor(((t - 0.55) / 0.45) * 3)) : -1;
      for (let i = 0; i < 9; i++) {
        const x = cx - 54 + (i % 3) * 38;
        const y = cy - 52 + Math.floor(i / 3) * 38;
        const ord = seq.indexOf(i);
        const lit = (showPhase && ord === showIdx) || (!showPhase && !blank && ord >= 0 && ord <= replayIdx);
        drawTile(ctx, x, y, 32, 32, p, {
          fill: lit ? p.sage : p.tile,
        });
        if (lit) drawShape(ctx, 'circle', x + 16, y + 16, 4, '#FFF', '#FFF');
        if (!showPhase && !blank && ord === replayIdx) {
          drawTapRipple(ctx, x + 16, y + 16, ((t - 0.55) * 6.5) % 1, p.sage);
        }
      }
      if (t > 0.88) drawCheck(ctx, cx + 68, cy - 36, 10, p.sage, 1);
    },

    shellOrbit(ctx, w, h, t, p) {
      const cx = w * 0.5;
      const cy = h * 0.54;
      const lift = t < 0.22 ? Math.sin((t / 0.22) * Math.PI) * 18 : (t > 0.78 ? smoothstep((t - 0.78) / 0.22) * 18 : 0);
      const swap = t < 0.24 ? 0 : (t > 0.72 ? 1 : smoothstep((t - 0.24) / 0.48));
      const arc = Math.sin(swap * Math.PI) * 16;
      const domes = [
        [lerp(cx - 60, cx + 60, swap), cy - arc, true],
        [cx, cy, false],
        [lerp(cx + 60, cx - 60, swap), cy + arc, false],
      ];
      domes.forEach(([x, y, isTarget]) => {
        if (isTarget && (t < 0.22 || t > 0.78)) {
          drawShape(ctx, 'circle', x, y + 12, 7, p.terracotta);
        }
        const dy = isTarget ? y - lift : y;
        drawTile(ctx, x - 20, dy - 22, 40, 32, p, {
          r: 18,
          fill: isTarget && t > 0.82 ? p.sage : p.twilight,
        });
      });
      if (t > 0.82) drawTapRipple(ctx, cx + 60, cy, (t - 0.82) / 0.18, p.sage);
    },

    echoNBack(ctx, w, h, t, p) {
      // Previous memory slot faded left + single active center card + NEXT / MATCH / DIFF controls
      drawTile(ctx, w * 0.20, h * 0.22, 44, 44, p, { stroke: p.tileStroke });
      drawShape(ctx, 'circle', w * 0.20 + 22, h * 0.22 + 22, 9, p.muted);
      drawMono(ctx, 't-2', w * 0.20 + 22, h * 0.55, p.muted, 9);

      const linked = t > 0.35;
      drawTile(ctx, w * 0.48, h * 0.18, 56, 52, p, {
        stroke: linked ? p.sage : p.terracotta,
        lw: 2.2,
      });
      drawShape(ctx, 'circle', w * 0.48 + 28, h * 0.18 + 26, 12, linked ? p.sage : p.terracotta);
      drawMono(ctx, 'NOW', w * 0.48 + 28, h * 0.57, p.ink, 9);

      const hit = t > 0.64;
      drawTile(ctx, w * 0.26, h * 0.68, w * 0.22, 28, p, { fill: hit ? p.sage : p.tile });
      drawMono(ctx, 'MATCH', w * 0.37, h * 0.68 + 14, hit ? '#FFF' : p.ink, 11);
      drawTile(ctx, w * 0.54, h * 0.68, w * 0.22, 28, p);
      drawMono(ctx, 'DIFF', w * 0.65, h * 0.68 + 14, p.muted, 11);
      if (hit) drawTapRipple(ctx, w * 0.37, h * 0.68 + 14, (t - 0.64) / 0.36, p.sage);
    },

    memoryVault(ctx, w, h, t, p) {
      const syms = ['circle', 'triangle', 'circle', 'triangle'];
      const preview = t < 0.28;
      for (let i = 0; i < 4; i++) {
        const x = w * 0.16 + i * (w * 0.18);
        const open = preview || (i === 0 && t > 0.45) || (i === 2 && t > 0.68);
        const matched = !preview && (i === 0 || i === 2) && t > 0.72;
        drawTile(ctx, x, h * 0.30, w * 0.14, 52, p, {
          fill: open ? p.card : p.twilight,
          stroke: matched ? p.sage : p.tileStroke,
          lw: matched ? 2.2 : 1.3,
        });
        if (open) {
          drawShape(ctx, syms[i], x + w * 0.07, h * 0.30 + 26, 10, i % 2 === 0 ? p.terracotta : p.twilight);
        }
      }
      if (t > 0.74) drawCheck(ctx, w * 0.5, h * 0.76, 11, p.sage, 1);
    },

    orderVault(ctx, w, h, t, p) {
      const pos = [[0.24, 0.32], [0.68, 0.28], [0.46, 0.62]];
      // Numbers stay visible until 1 is tapped at t=0.40, then 2 and 3 mask!
      const tapped1 = t >= 0.40;
      const doneCount = t >= 0.40 ? Math.min(3, 1 + Math.floor(((t - 0.40) / 0.55) * 3)) : 0;
      pos.forEach((pt, i) => {
        const x = w * pt[0];
        const y = h * pt[1];
        const hit = i < doneCount;
        const hidden = tapped1 && !hit;
        drawTile(ctx, x - 18, y - 18, 36, 36, p, {
          fill: hit ? p.sage : (hidden ? p.twilight : p.tile),
        });
        if (!hidden) drawMono(ctx, String(i + 1), x, y, hit ? '#FFF' : p.ink, 15);
      });
      if (t > 0.88) drawCheck(ctx, w * 0.80, h * 0.62, 10, p.sage, 1);
    },

    echoChime(ctx, w, h, t, p) {
      // 2x2 grid of equal circular colored chimes; listen phase then replay phase
      const chimes = [
        [w * 0.38, h * 0.34, p.terracotta],
        [w * 0.62, h * 0.34, p.sage],
        [w * 0.38, h * 0.68, p.twilight],
        [w * 0.62, h * 0.68, p.sandstone],
      ];
      const seq = [0, 3, 1];
      const replay = t >= 0.52;
      const step = replay ? Math.min(2, Math.floor(((t - 0.52) / 0.48) * 3)) : Math.min(2, Math.floor((t / 0.46) * 3));
      const blank = t >= 0.46 && t < 0.52;
      chimes.forEach(([cx, cy, col], i) => {
        const lit = !blank && seq[step] === i;
        drawShape(ctx, 'circle', cx, cy, 18, lit ? col : p.tile, lit ? '#FFF' : col);
        if (lit) {
          ctx.beginPath();
          ctx.arc(cx, cy, 24, 0, TAU);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.stroke();
          if (replay) drawTapRipple(ctx, cx, cy, ((t - 0.52) * 6.2) % 1, col);
        }
      });
    },

    // ---------------- LOGIC (8) ----------------
    oddLogic(ctx, w, h, t, p) {
      // Single differing dimension: shape differs while color stays twilight on all 4
      const items = [
        ['circle', p.twilight],
        ['circle', p.twilight],
        ['triangle', p.twilight],
        ['circle', p.twilight],
      ];
      items.forEach((it, i) => {
        const x = w * 0.14 + i * (w * 0.2);
        const hit = i === 2 && t > 0.55;
        drawTile(ctx, x, h * 0.34, w * 0.16, 52, p, {
          stroke: hit ? p.sage : p.tileStroke,
          lw: hit ? 2.5 : 1.5,
        });
        drawShape(ctx, it[0], x + w * 0.08, h * 0.34 + 26, 12, hit ? p.sage : it[1]);
      });
      if (t > 0.65) drawTapRipple(ctx, w * 0.62, h * 0.48, (t - 0.65) / 0.35, p.sage);
    },

    switchPath(ctx, w, h, t, p) {
      // Vertical lanes A, B, C top-to-bottom with strictly horizontal bridges
      const lanes = [w * 0.28, w * 0.50, w * 0.72];
      const topY = h * 0.18;
      const botY = h * 0.76;
      const b1Y = lerp(topY, botY, 0.34);
      const b2Y = lerp(topY, botY, 0.68);
      ctx.strokeStyle = p.muted;
      ctx.lineWidth = 2.5;
      lanes.forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, topY);
        ctx.lineTo(lx, botY);
        ctx.stroke();
      });
      ctx.strokeStyle = p.sage;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(lanes[0], b1Y);
      ctx.lineTo(lanes[1], b1Y);
      ctx.moveTo(lanes[1], b2Y);
      ctx.lineTo(lanes[2], b2Y);
      ctx.stroke();

      // Orb path synced to vertical segments + horizontal bridges (exits at C)
      let px = lanes[0];
      let py = topY;
      if (t < 0.26) {
        py = lerp(topY, b1Y, t / 0.26);
      } else if (t < 0.40) {
        px = lerp(lanes[0], lanes[1], (t - 0.26) / 0.14);
        py = b1Y;
      } else if (t < 0.62) {
        px = lanes[1];
        py = lerp(b1Y, b2Y, (t - 0.40) / 0.22);
      } else if (t < 0.76) {
        px = lerp(lanes[1], lanes[2], (t - 0.62) / 0.14);
        py = b2Y;
      } else {
        px = lanes[2];
        py = lerp(b2Y, botY, (t - 0.76) / 0.24);
      }
      drawShape(ctx, 'circle', px, py, 7, p.terracotta, p.card);
      ['A', 'B', 'C'].forEach((lbl, idx) => {
        const win = idx === 2 && t > 0.78;
        drawMono(ctx, lbl, lanes[idx], h * 0.88, win ? p.sage : p.muted, win ? 13 : 11);
      });
      if (t > 0.82) drawTapRipple(ctx, lanes[2], h * 0.88, (t - 0.82) / 0.18, p.sage);
    },

    patternMatrix(ctx, w, h, t, p) {
      const startX = w * 0.5 - 57;
      const startY = h * 0.18;
      const shapes = ['circle', 'square', 'triangle', 'square', 'triangle', 'circle', 'triangle', 'circle', 'square'];
      for (let i = 0; i < 9; i++) {
        const x = startX + (i % 3) * 40;
        const y = startY + Math.floor(i / 3) * 40;
        const solved = i === 8 && t > 0.6;
        drawTile(ctx, x, y, 34, 34, p, {
          stroke: solved ? p.sage : p.tileStroke,
          lw: solved ? 2 : 1.3,
        });
        if (i < 8 || solved) {
          drawShape(ctx, shapes[i], x + 17, y + 17, 9, i === 8 ? p.sage : p.twilight);
        } else {
          drawMono(ctx, '?', x + 17, y + 17, p.terracotta, 14);
        }
      }
    },

    monumentBridge(ctx, w, h, t, p) {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const rot = lerp(0, Math.PI / 2, smoothstep(clamp((t - 0.25) / 0.45, 0, 1)));
      // Left and right pipes
      ctx.strokeStyle = p.twilight;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, cy);
      ctx.lineTo(cx - 26, cy);
      ctx.moveTo(cx + 26, cy);
      ctx.lineTo(w * 0.84, cy);
      ctx.stroke();
      // Rotating bridge tile
      drawTile(ctx, cx - 24, cy - 24, 48, 48, p);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = t > 0.68 ? p.sage : p.terracotta;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();
      if (t > 0.72) drawCheck(ctx, w * 0.84, cy - 22, 10, p.sage, 1);
    },

    sequenceVault(ctx, w, h, t, p) {
      const seq = ['2', '6', '12', '20', t > 0.6 ? '30' : '?'];
      seq.forEach((v, i) => {
        const x = w * 0.08 + i * (w * 0.175);
        const solved = i === 4 && t > 0.6;
        drawTile(ctx, x, h * 0.36, w * 0.14, 44, p, {
          fill: solved ? p.sage : p.tile,
        });
        drawMono(ctx, v, x + w * 0.07, h * 0.36 + 22, solved ? '#FFF' : p.ink, 14);
      });
      drawMono(ctx, '+4   +6   +8   +10', w * 0.5, h * 0.2, p.terracotta, 11);
    },

    truthGate(ctx, w, h, t, p) {
      // Transitive shape relational premises: Tri > Cir · Cir = Dia -> Claim: Tri > Dia ?
      drawTile(ctx, w * 0.14, h * 0.14, w * 0.72, 28, p);
      drawShape(ctx, 'triangle', w * 0.25, h * 0.14 + 14, 7, p.terracotta);
      drawMono(ctx, '>', w * 0.33, h * 0.14 + 14, p.ink, 13);
      drawShape(ctx, 'circle', w * 0.41, h * 0.14 + 14, 6.5, p.twilight);
      drawMono(ctx, '·', w * 0.50, h * 0.14 + 14, p.muted, 14);
      drawShape(ctx, 'circle', w * 0.59, h * 0.14 + 14, 6.5, p.twilight);
      drawMono(ctx, '=', w * 0.67, h * 0.14 + 14, p.ink, 13);
      drawShape(ctx, 'diamond', w * 0.75, h * 0.14 + 14, 7, p.sage);

      drawTile(ctx, w * 0.24, h * 0.40, w * 0.52, 26, p, { stroke: p.terracotta });
      drawShape(ctx, 'triangle', w * 0.37, h * 0.40 + 13, 6.5, p.terracotta);
      drawMono(ctx, '>', w * 0.47, h * 0.40 + 13, p.terracotta, 13);
      drawShape(ctx, 'diamond', w * 0.57, h * 0.40 + 13, 6.5, p.sage);
      drawMono(ctx, '?', w * 0.67, h * 0.40 + 13, p.muted, 13);

      const picked = t > 0.55;
      drawTile(ctx, w * 0.2, h * 0.66, w * 0.26, 28, p, {
        fill: picked ? p.sage : p.tile,
      });
      drawMono(ctx, 'TRUE', w * 0.33, h * 0.66 + 14, picked ? '#FFF' : p.ink, 11);
      drawTile(ctx, w * 0.54, h * 0.66, w * 0.26, 28, p);
      drawMono(ctx, 'FALSE', w * 0.67, h * 0.66 + 14, p.muted, 11);
      if (picked) drawTapRipple(ctx, w * 0.33, h * 0.66 + 14, (t - 0.55) / 0.45, p.sage);
    },

    cipherKey(ctx, w, h, t, p) {
      // Addition-only symbolic equations (no literal LHS multiplier)
      drawShape(ctx, 'circle', w * 0.24, h * 0.28, 9, p.terracotta);
      drawMono(ctx, '+', w * 0.34, h * 0.28, p.muted, 14);
      drawShape(ctx, 'circle', w * 0.44, h * 0.28, 9, p.terracotta);
      drawMono(ctx, '= 12', w * 0.64, h * 0.28, p.ink, 14);

      drawShape(ctx, 'circle', w * 0.24, h * 0.58, 9, p.terracotta);
      drawMono(ctx, '+', w * 0.34, h * 0.58, p.muted, 14);
      drawShape(ctx, 'triangle', w * 0.44, h * 0.58, 9, p.twilight);
      drawMono(ctx, '= 17', w * 0.64, h * 0.58, p.ink, 14);

      drawShape(ctx, 'triangle', w * 0.34, h * 0.84, 8, p.twilight);
      drawMono(ctx, '=', w * 0.44, h * 0.84, p.muted, 14);
      drawTile(ctx, w * 0.52, h * 0.73, 44, 24, p, { fill: t > 0.6 ? p.sage : p.tile });
      drawMono(ctx, t > 0.6 ? '11' : '?', w * 0.52 + 22, h * 0.73 + 12, t > 0.6 ? '#FFF' : p.terracotta, 13);
    },

    towerSort(ctx, w, h, t, p) {
      // Tower of London: 3 pegs of unequal capacity (3, 2, 1), equal spherical beads, TARGET card
      const pegs = [w * 0.22, w * 0.44, w * 0.66];
      const tops = [h * 0.24, h * 0.38, h * 0.52];
      pegs.forEach((px, i) => {
        ctx.fillStyle = p.muted;
        ctx.fillRect(px - 2, tops[i], 4, h * 0.78 - tops[i]);
      });
      ctx.fillStyle = p.muted;
      ctx.fillRect(w * 0.12, h * 0.78, w * 0.64, 4);

      // TARGET card top-right
      drawTile(ctx, w * 0.76, h * 0.18, 50, 38, p);
      drawMono(ctx, 'TARGET', w * 0.76 + 25, h * 0.14, p.muted, 8);
      drawShape(ctx, 'circle', w * 0.76 + 14, h * 0.18 + 26, 4.5, p.sage);
      drawShape(ctx, 'circle', w * 0.76 + 38, h * 0.18 + 26, 4.5, p.terracotta);

      // Fixed sage bead on peg 0 bottom
      drawShape(ctx, 'circle', pegs[0], h * 0.78 - 11, 10, p.sage, '#FFF');
      // Moving terracotta bead from peg 0 -> peg 2 in 1 optimal move
      const mv = t < 0.25 ? 0 : (t > 0.72 ? 1 : smoothstep((t - 0.25) / 0.47));
      const bx = lerp(pegs[0], pegs[2], mv);
      const by = lerp(h * 0.78 - 32, h * 0.78 - 11, mv) - Math.sin(mv * Math.PI) * 42;
      drawShape(ctx, 'circle', bx, by, 10, p.terracotta, '#FFF');
      if (t > 0.76) drawCheck(ctx, pegs[2], h * 0.36, 10, p.sage, 1);
    },

    // ---------------- VISUAL (8) ----------------
    cubeStack(ctx, w, h, t, p) {
      // True 3D isometric stack: back-left col height 2 (includes hidden base), front-left 1, front-right 1
      const drawIso = (cx, cy, topC, leftC, rightC, hi) => {
        const dx = 16;
        const dy = 8;
        const vh = 16;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy - dy);
        ctx.lineTo(cx + dx, cy);
        ctx.lineTo(cx, cy + dy);
        ctx.lineTo(cx - dx, cy);
        ctx.closePath();
        ctx.fillStyle = hi ? p.sage : topC;
        ctx.fill();
        ctx.strokeStyle = p.card;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - dx, cy);
        ctx.lineTo(cx, cy + dy);
        ctx.lineTo(cx, cy + dy + vh);
        ctx.lineTo(cx - dx, cy + vh);
        ctx.closePath();
        ctx.fillStyle = hi ? p.sage : leftC;
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx, cy + dy);
        ctx.lineTo(cx + dx, cy);
        ctx.lineTo(cx + dx, cy + vh);
        ctx.lineTo(cx, cy + dy + vh);
        ctx.closePath();
        ctx.fillStyle = hi ? p.sage : rightC;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      const count = Math.min(4, Math.floor(t * 5));
      const ox = w * 0.34;
      const oy = h * 0.46;
      drawIso(ox, oy, p.sandstone, p.sandstone, p.twilight, count >= 1);
      drawIso(ox, oy - 16, p.sandstone, p.terracotta, p.twilight, count >= 2);
      drawIso(ox - 16, oy + 8, p.sandstone, p.twilight, p.terracotta, count >= 3);
      drawIso(ox + 16, oy + 8, p.sandstone, p.twilight, p.terracotta, count >= 4);
      drawMono(ctx, count + ' / 4 CUBES', w * 0.74, h * 0.50, p.sage, 12);
    },

    mirrorSpin(ctx, w, h, t, p) {
      const rot = lerp(0, Math.PI * 0.5, smoothstep(clamp(t * 1.4, 0, 1)));
      const drawL = (cx, cy, ang, color, flipX) => {
        ctx.save();
        ctx.translate(cx, cy);
        if (flipX) ctx.scale(-1, 1);
        ctx.rotate(ang);
        ctx.fillStyle = color;
        ctx.fillRect(-11, -16, 8, 30);
        ctx.fillRect(-11, 6, 22, 8);
        ctx.restore();
      };
      drawL(w * 0.22, h * 0.48, 0, p.twilight, false);
      drawL(w * 0.55, h * 0.34, rot, t > 0.65 ? p.sage : p.terracotta, false);
      drawL(w * 0.55, h * 0.72, rot, p.muted, true);
      drawMono(ctx, 'MIRROR ×', w * 0.78, h * 0.72, p.rose, 10);
      if (t > 0.72) drawCheck(ctx, w * 0.78, h * 0.34, 10, p.sage, 1);
    },

    snapJigsaw(ctx, w, h, t, p) {
      // 3x3 mosaic with centered cutout and rotating band/dot tile sliding into the center
      const ox = w * 0.20;
      const oy = h * 0.20;
      const s = 72;
      drawTile(ctx, ox, oy, s, s, p);
      // Horizontal and vertical L-band entering center
      ctx.fillStyle = p.twilight;
      ctx.fillRect(ox + 28, oy + 4, 14, 22);
      ctx.fillRect(ox + 46, oy + 29, 22, 14);
      // Center hole
      drawTile(ctx, ox + 24, oy + 24, 24, 24, p, { fill: p.card, stroke: p.terracotta });
      const fly = smoothstep(clamp((t - 0.3) / 0.45, 0, 1));
      const px = lerp(w * 0.68, ox + 24, fly);
      const py = lerp(h * 0.36, oy + 24, fly);
      drawTile(ctx, px, py, 24, 24, p, { fill: p.tile, stroke: t > 0.78 ? p.sage : p.terracotta });
      ctx.fillStyle = t > 0.78 ? p.sage : p.twilight;
      ctx.fillRect(px + 4, py + 5, 16, 14);
      if (t > 0.78) drawCheck(ctx, w * 0.78, h * 0.52, 10, p.sage, 1);
    },

    topDown(ctx, w, h, t, p) {
      // Left: tall 3-block vs 1-block column elevation -> Right: equal square tiles in 2D top-down plan
      drawTile(ctx, w * 0.16, h * 0.52, 24, 24, p, { fill: p.twilight, r: 4 });
      drawTile(ctx, w * 0.26, h * 0.22, 24, 54, p, { fill: p.sandstone, r: 4 });
      drawMono(ctx, '->', w * 0.46, h * 0.48, p.muted, 14);
      const solved = t > 0.55;
      drawTile(ctx, w * 0.56, h * 0.28, 60, 40, p, { stroke: solved ? p.sage : p.tileStroke });
      drawTile(ctx, w * 0.56 + 6, h * 0.28 + 8, 22, 22, p, { fill: p.twilight, r: 4 });
      drawTile(ctx, w * 0.56 + 32, h * 0.28 + 8, 22, 22, p, { fill: p.sandstone, r: 4 });
      drawShape(ctx, 'triangle', w * 0.56 + 30, h * 0.28 + 46, 5, p.terracotta);
      if (solved) drawCheck(ctx, w * 0.86, h * 0.48, 10, p.sage, 1);
    },

    cubeNet(ctx, w, h, t, p) {
      // Complete 6-square '+' net with symbols -> 3D isometric 3-face cube
      const net = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]];
      const ox = w * 0.18;
      const oy = h * 0.16;
      const cs = 17;
      net.forEach(([gx, gy]) => {
        const isF = gx === 1 && gy === 1;
        const isR = gx === 2 && gy === 1;
        const isT = gx === 1 && gy === 0;
        drawTile(ctx, ox + gx * cs, oy + gy * cs, cs - 2, cs - 2, p, {
          fill: isF ? p.terracotta : isR ? p.sage : isT ? p.twilight : p.tile,
          r: 3,
        });
      });
      drawMono(ctx, '->', w * 0.48, h * 0.48, p.muted, 14);
      const cx = w * 0.72;
      const cy = h * 0.48;
      const dx = 22;
      const dy = 11;
      const vh = 22;
      const poly = (pts, fill) => {
        ctx.beginPath();
        pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = t > 0.7 ? p.sage : p.card;
        ctx.stroke();
      };
      poly([[cx, cy - dy - vh * 0.5], [cx + dx, cy - vh * 0.5], [cx, cy + dy - vh * 0.5], [cx - dx, cy - vh * 0.5]], p.twilight);
      poly([[cx - dx, cy - vh * 0.5], [cx, cy + dy - vh * 0.5], [cx, cy + dy + vh * 0.5], [cx - dx, cy + vh * 0.5]], p.terracotta);
      poly([[cx, cy + dy - vh * 0.5], [cx + dx, cy - vh * 0.5], [cx + dx, cy + vh * 0.5], [cx, cy + dy + vh * 0.5]], p.sage);
      if (t > 0.7) drawCheck(ctx, w * 0.88, h * 0.24, 10, p.sage, 1);
    },

    origamiPunch(ctx, w, h, t, p) {
      const open = smoothstep(clamp((t - 0.35) / 0.45, 0, 1));
      const cx = w * 0.5;
      const cy = h * 0.48;
      const hw = lerp(22, 48, open);
      const hh = lerp(22, 44, open);
      drawTile(ctx, cx - hw, cy - hh, hw * 2, hh * 2, p, { fill: p.card });
      ctx.strokeStyle = p.muted;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      if (open > 0.15) {
        ctx.moveTo(cx, cy - hh);
        ctx.lineTo(cx, cy + hh);
        ctx.moveTo(cx - hw, cy);
        ctx.lineTo(cx + hw, cy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const dx = lerp(9, 28, open);
      const dy = lerp(9, 24, open);
      drawShape(ctx, 'circle', cx - dx, cy - dy, 5, p.terracotta);
      if (open > 0.30) {
        drawShape(ctx, 'circle', cx + dx, cy - dy, 5, p.sage);
        drawShape(ctx, 'circle', cx - dx, cy + dy, 5, p.sage);
        drawShape(ctx, 'circle', cx + dx, cy + dy, 5, p.sage);
      }
    },

    shadowCast(ctx, w, h, t, p) {
      // Isometric block stack on left + horizontal beam -> 3x3 height silhouette grid on right
      const drawCol = (bx, by, ch) => {
        for (let z = 0; z < ch; z++) {
          drawTile(ctx, bx - 7, by - z * 11 - 9, 14, 11, p, { fill: p.sandstone, stroke: p.ink, r: 2 });
        }
      };
      drawCol(w * 0.22, h * 0.68, 3);
      drawCol(w * 0.30, h * 0.72, 1);
      drawCol(w * 0.38, h * 0.68, 2);
      drawMono(ctx, '->', w * 0.52, h * 0.50, p.terracotta, 14);
      const solved = t > 0.55;
      const hs = [3, 1, 2];
      drawTile(ctx, w * 0.62, h * 0.26, 56, 56, p, { stroke: solved ? p.sage : p.tileStroke });
      for (let c = 0; c < 3; c++) {
        for (let r = 0; r < 3; r++) {
          const on = (3 - r) <= hs[c];
          drawTile(ctx, w * 0.62 + 6 + c * 15, h * 0.26 + 6 + r * 15, 13, 13, p, {
            fill: on ? (solved ? p.sage : p.twilight) : p.card,
            r: 3,
          });
        }
      }
    },

    orbitTrack(ctx, w, h, t, p) {
      // Targets freeze during initial highlight (t < 0.25) and final pick (t > 0.75)
      const motionT = t < 0.25 ? 0 : (t > 0.75 ? 1 : (t - 0.25) / 0.50);
      const a1 = motionT * TAU;
      const a2 = motionT * TAU + 2.1;
      const a3 = motionT * TAU + 4.2;
      const showMark = t < 0.25 || t > 0.75;
      const balls = [
        [w * 0.5 + Math.cos(a1) * 56, h * 0.48 + Math.sin(a1 * 2) * 22, true],
        [w * 0.5 + Math.cos(a2) * 56, h * 0.48 + Math.sin(a2) * 28, false],
        [w * 0.5 + Math.cos(a3) * 48, h * 0.48 - Math.sin(a3) * 26, true],
      ];
      balls.forEach((b) => {
        drawShape(ctx, 'circle', b[0], b[1], 11, b[2] && showMark ? (t > 0.75 ? p.sage : p.terracotta) : p.twilight, p.card);
      });
    },

    // ---------------- FOCUS (8) ----------------
    impulseBrake(ctx, w, h, t, p) {
      // Sync: TAP circle first (t < 0.52), WAIT arch hold second (t >= 0.52)
      const isWait = t >= 0.52;
      const cx = w * 0.5;
      const cy = h * 0.46;
      if (isWait) {
        drawTile(ctx, cx - 24, cy - 28, 48, 54, p, { fill: p.rose, r: 22 });
        drawMono(ctx, 'WAIT', cx, cy, '#FFF', 13);
        drawMono(ctx, 'HOLD STILL', cx, h * 0.84, p.rose, 10);
      } else {
        drawShape(ctx, 'circle', cx, cy, 28, p.sage, p.card);
        drawMono(ctx, 'TAP', cx, cy, '#FFF', 13);
        if (t > 0.16 && t < 0.46) drawTapRipple(ctx, cx, cy, (t - 0.16) / 0.30, p.sage);
        drawMono(ctx, 'TAP NOW', cx, h * 0.84, p.sage, 10);
      }
    },

    signalFilter(ctx, w, h, t, p) {
      const arrows = ['<', '<', '>', '<', '<'];
      const highlight = t > 0.45;
      arrows.forEach((ar, i) => {
        const x = w * 0.16 + i * (w * 0.17);
        const center = i === 2;
        drawTile(ctx, x - 16, h * 0.22, 32, 38, p, {
          stroke: center ? p.terracotta : p.tileStroke,
        });
        drawMono(ctx, ar, x, h * 0.22 + 19, center ? p.terracotta : p.muted, 16);
      });
      drawTile(ctx, w * 0.24, h * 0.64, 62, 28, p);
      drawMono(ctx, 'LEFT', w * 0.24 + 31, h * 0.64 + 14, p.muted, 11);
      drawTile(ctx, w * 0.56, h * 0.64, 62, 28, p, { fill: highlight ? p.sage : p.tile });
      drawMono(ctx, 'RIGHT', w * 0.56 + 31, h * 0.64 + 14, highlight ? '#FFF' : p.ink, 11);
      if (t > 0.60) drawTapRipple(ctx, w * 0.56 + 31, h * 0.64 + 14, (t - 0.60) / 0.40, p.sage);
    },

    splitFocus(ctx, w, h, t, p) {
      // Cycles between NUMBER (LARGER) and COLOR (TERRACOTTA) rule with 2 numbered stones
      const colorMode = t >= 0.52;
      drawMono(ctx, colorMode ? 'RULE: TERRACOTTA STONE' : 'RULE: LARGER NUMBER', w * 0.5, h * 0.18, colorMode ? p.terracotta : p.twilight, 11);
      const winLeft = colorMode && t > 0.68;
      const winRight = !colorMode && t > 0.22;
      drawTile(ctx, w * 0.18, h * 0.38, w * 0.26, 48, p, { fill: p.terracotta, stroke: winLeft ? '#FFF' : p.terracotta, lw: winLeft ? 3 : 1, r: 22 });
      drawMono(ctx, '48', w * 0.31, h * 0.38 + 24, '#FFF', 16);
      drawTile(ctx, w * 0.56, h * 0.38, w * 0.26, 48, p, { fill: p.sage, stroke: winRight ? '#FFF' : p.sage, lw: winRight ? 3 : 1, r: 22 });
      drawMono(ctx, '72', w * 0.69, h * 0.38 + 24, '#FFF', 16);
      if (winRight) drawTapRipple(ctx, w * 0.69, h * 0.38 + 24, (t - 0.22) / 0.30, p.sage);
      if (winLeft) drawTapRipple(ctx, w * 0.31, h * 0.38 + 24, (t - 0.68) / 0.32, p.terracotta);
    },

    innerClock(ctx, w, h, t, p) {
      const cx = w * 0.36;
      const cy = h * 0.52;
      const curSec = Math.min(5.0, t * 6.8).toFixed(2);
      const faded = t >= 0.24 && t < 0.72;
      const stopped = t >= 0.72;
      drawMono(ctx, 'TARGET: 5.0 s', w * 0.5, h * 0.16, p.terracotta, 11);
      drawTile(ctx, cx - 50, cy - 26, 100, 52, p, {
        fill: faded ? p.twilight : p.card,
        stroke: stopped ? p.sage : p.tileStroke,
      });
      drawMono(ctx, stopped ? '5.00 s' : (faded ? '? . ??' : curSec + ' s'), cx, cy, faded ? '#FFF' : (stopped ? p.sage : p.ink), 16);
      drawTile(ctx, w * 0.64, cy - 18, 66, 36, p, { fill: stopped ? p.sage : p.terracotta });
      drawMono(ctx, 'STOP', w * 0.64 + 33, cy, '#FFF', 11);
      if (stopped) {
        drawTapRipple(ctx, w * 0.64 + 33, cy, (t - 0.72) / 0.28, p.sage);
        drawCheck(ctx, w * 0.88, cy - 22, 9, p.sage, 1);
      }
    },

    chromaStroop(ctx, w, h, t, p) {
      drawMono(ctx, 'TAP INK COLOR', w * 0.5, h * 0.16, p.muted, 10);
      drawLabel(ctx, 'NAVY', w * 0.5, h * 0.42, p.terracotta, 24, '700');
      const hit = t > 0.55;
      drawTile(ctx, w * 0.18, h * 0.64, 72, 28, p, { fill: p.twilight });
      drawMono(ctx, 'NAVY', w * 0.18 + 36, h * 0.64 + 14, '#FFF', 10);
      drawTile(ctx, w * 0.56, h * 0.64, 72, 28, p, {
        fill: p.terracotta,
        stroke: hit ? p.sage : p.card,
        lw: hit ? 3 : 1.5,
      });
      drawMono(ctx, 'CORAL', w * 0.56 + 36, h * 0.64 + 14, '#FFF', 10);
      if (hit) drawTapRipple(ctx, w * 0.56 + 36, h * 0.64 + 14, (t - 0.55) / 0.45, p.sage);
    },

    crowdScan(ctx, w, h, t, p) {
      const cols = 4;
      const startX = w * 0.5 - 76;
      const startY = h * 0.24;
      for (let i = 0; i < 8; i++) {
        const x = startX + (i % cols) * 40;
        const y = startY + Math.floor(i / cols) * 40;
        const isOdd = i === 5;
        const solved = isOdd && t > 0.58;
        drawTile(ctx, x, y, 32, 32, p, {
          fill: solved ? p.sage : p.tile,
          stroke: solved ? p.sage : p.tileStroke,
        });
        drawMono(ctx, isOdd ? '◄' : '►', x + 16, y + 16, solved ? '#FFF' : p.ink, 13);
      }
      if (t > 0.58) drawTapRipple(ctx, startX + 56, startY + 56, (t - 0.58) / 0.42, p.sage);
    },

    rhythmGate(ctx, w, h, t, p) {
      // Open ~223 deg top horseshoe arc with ping-pong orb + green gate tap
      const cx = w * 0.5;
      const cy = h * 0.58;
      const r = 46;
      const startA = 0.88 * Math.PI;
      const endA = 2.12 * Math.PI;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startA, endA);
      ctx.strokeStyle = p.tileStroke;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 1.38 * Math.PI, 1.62 * Math.PI);
      ctx.strokeStyle = p.sage;
      ctx.lineWidth = 8;
      ctx.stroke();
      const ping = t < 0.5 ? t * 2 : 2 - t * 2;
      const ang = lerp(startA, endA, ping);
      const ox = cx + Math.cos(ang) * r;
      const oy = cy + Math.sin(ang) * r;
      drawShape(ctx, 'circle', ox, oy, 8, p.terracotta, p.card);
      const inGate = ang >= 1.38 * Math.PI && ang <= 1.62 * Math.PI;
      drawTile(ctx, cx - 22, cy - 16, 44, 32, p, { fill: inGate ? p.sage : p.tile });
      drawMono(ctx, inGate ? 'TAP' : 'WAIT', cx, cy, inGate ? '#FFF' : p.muted, 11);
      if (inGate) drawTapRipple(ctx, cx, cy, 0.5, p.sage);
    },

    ruleShift(ctx, w, h, t, p) {
      // WCST: 4 top reference cards + 1 bottom stimulus card; hidden rule revealed only on error
      const refs = [['circle', p.terracotta], ['triangle', p.sage], ['square', p.twilight], ['diamond', p.sandstone]];
      const shiftedErr = t >= 0.35 && t < 0.60;
      const adapted = t >= 0.62;
      refs.forEach(([sh, col], i) => {
        const rx = w * (0.20 + i * 0.20);
        const hi = (!shiftedErr && !adapted && i === 0) || (adapted && i === 2);
        const err = shiftedErr && i === 0;
        drawTile(ctx, rx - 18, h * 0.16, 36, 30, p, {
          stroke: hi ? p.sage : (err ? p.rose : p.tileStroke),
          lw: hi || err ? 2.2 : 1.3,
        });
        drawShape(ctx, sh, rx, h * 0.16 + 15, 7, col);
      });
      if (shiftedErr) {
        drawMono(ctx, 'RULE SHIFTED!', w * 0.5, h * 0.50, p.rose, 11);
      }
      drawTile(ctx, w * 0.41, h * 0.62, 52, 34, p);
      drawShape(ctx, 'square', w * 0.50, h * 0.62 + 17, 9, p.terracotta);
      if (adapted) drawTapRipple(ctx, w * 0.60, h * 0.16 + 15, (t - 0.62) / 0.38, p.sage);
    },
  };

  function setupCanvases() {
    const wraps = Array.from(document.querySelectorAll('.guide-canvas-wrap[data-demo]'));
    if (!wraps.length) return;

    const instances = new Map();
    let activeCount = 0;

    wraps.forEach((wrap) => {
      const demoId = wrap.getAttribute('data-demo');
      const canvas = wrap.querySelector('canvas');
      const playBtn = wrap.querySelector('.canvas-play-btn');
      const phasePill = wrap.querySelector('.canvas-phase-pill');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const state = {
        wrap,
        canvas,
        ctx,
        demoId,
        playBtn,
        phasePill,
        visible: false,
        paused: false,
        t: 0.15,
        stepOverride: null,
        lastTs: 0,
      };
      instances.set(wrap, state);

      if (playBtn) {
        playBtn.addEventListener('click', () => {
          state.paused = !state.paused;
          state.stepOverride = null;
          playBtn.textContent = state.paused ? playBtn.dataset.play || 'PLAY' : playBtn.dataset.pause || 'PAUSE';
        });
      }

      // Link clickable 1-2-3 step pills inside parent card
      const card = wrap.closest('.guide-game-card');
      if (card) {
        const stepBtns = card.querySelectorAll('.guide-step-btn[data-step]');
        stepBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-step') || 0);
            stepBtns.forEach((b) => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            state.t = idx === 0 ? 0.14 : idx === 1 ? 0.48 : 0.82;
            state.paused = false;
            if (playBtn) playBtn.textContent = playBtn.dataset.pause || 'PAUSE';
            drawFrame(state);
          });
        });
      }
    });

    function drawFrame(state) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = state.wrap.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (state.canvas.width !== targetW || state.canvas.height !== targetH) {
        state.canvas.width = targetW;
        state.canvas.height = targetH;
      }
      const p = getPalette();
      const ctx = state.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, rect.width, rect.height);
      const fn = RENDERERS[state.demoId] || RENDERERS.sys_monument;
      fn(ctx, rect.width, rect.height, state.t, p);
      ctx.restore();

      if (state.phasePill) {
        const phase = state.t < 0.34 ? '01' : state.t < 0.68 ? '02' : '03';
        state.phasePill.textContent = (state.phasePill.dataset.prefix || 'STEP') + ' ' + phase;
      }
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            const st = instances.get(en.target);
            if (!st) return;
            st.visible = en.isIntersecting;
            if (en.isIntersecting) drawFrame(st);
          });
        },
        { rootMargin: '120px 0px' }
      );
      instances.forEach((st, wrap) => io.observe(wrap));
    } else {
      instances.forEach((st) => {
        st.visible = true;
      });
    }

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        setTimeout(() => {
          instances.forEach((st) => {
            if (st.visible) drawFrame(st);
          });
        }, 20);
      });
    }

    function tick(ts) {
      instances.forEach((st) => {
        if (!st.visible) return;
        if (!st.paused) {
          const dt = st.lastTs ? Math.min((ts - st.lastTs) / 1000, 0.08) : 0.016;
          st.t = (st.t + dt * 0.28) % 1;
          drawFrame(st);
        }
        st.lastTs = ts;
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function setupFilters() {
    const filterBtns = Array.from(document.querySelectorAll('.guide-filter-btn[data-filter]'));
    const cards = Array.from(document.querySelectorAll('.guide-game-card[data-cat]'));
    const searchInput = document.getElementById('guide-search');
    const countLabel = document.getElementById('guide-visible-count');
    const emptyEl = document.getElementById('guide-empty');
    if (!filterBtns.length || !cards.length) return;

    let currentCat = 'all';

    function applyFilter() {
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let shown = 0;
      cards.forEach((card) => {
        const cat = card.getAttribute('data-cat');
        const text = (card.textContent || '').toLowerCase();
        const catMatch = currentCat === 'all' || cat === currentCat;
        const qMatch = !q || text.indexOf(q) !== -1;
        const ok = catMatch && qMatch;
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (countLabel) countLabel.textContent = shown + ' / ' + cards.length;
      if (emptyEl) emptyEl.hidden = shown > 0;
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentCat = btn.getAttribute('data-filter') || 'all';
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }
    applyFilter();
  }

  function init() {
    setupCanvases();
    setupFilters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
