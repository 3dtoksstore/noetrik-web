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
      const pivotX = w * 0.5;
      const pivotY = h * 0.42;
      const tilt = lerp(-0.18, 0.22, smoothstep(clamp(t * 1.4, 0, 1)));
      // Base pillar
      ctx.fillStyle = p.muted;
      ctx.fillRect(pivotX - 3, pivotY, 6, 46);
      ctx.fillRect(pivotX - 24, pivotY + 44, 48, 5);
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(tilt);
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-76, 0);
      ctx.lineTo(76, 0);
      ctx.stroke();
      drawShape(ctx, 'square', -62, -16, 13, p.sandstone, p.ink);
      drawShape(ctx, 'triangle', 62, -16, 15, p.terracotta, p.ink);
      ctx.restore();
      if (t > 0.65) {
        drawCheck(ctx, pivotX + 70, pivotY + 26, 11, p.sage, 1);
        drawTapRipple(ctx, pivotX + 60, pivotY - 12, (t - 0.65) / 0.35, p.terracotta);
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
      const cy = h * 0.72;
      const r = 64;
      const targetDeg = 120;
      const curDeg = lerp(35, 120, smoothstep(clamp(t * 1.35, 0, 1)));
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, 0);
      ctx.strokeStyle = p.tileStroke;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Target notch
      const ta = Math.PI - (targetDeg * Math.PI) / 180;
      drawShape(ctx, 'circle', cx + Math.cos(ta) * r, cy - Math.sin(ta) * r, 5, p.sage);
      // Sweep needle
      const ca = Math.PI - (curDeg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ca) * (r - 6), cy - Math.sin(ca) * (r - 6));
      ctx.strokeStyle = p.terracotta;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawMono(ctx, Math.round(curDeg) + ' deg', cx, h * 0.2, p.ink, 13);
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
        if (t < 0.45 && lit.includes(i)) fill = p.sandstone;
        if (t < 0.45 && i === trap) fill = p.rose;
        if (t >= 0.55 && lit.includes(i) && t > 0.55 + lit.indexOf(i) * 0.12) fill = p.sage;
        drawTile(ctx, x, y, 34, 34, p, { fill });
      }
      if (t > 0.8) drawCheck(ctx, w * 0.8, h * 0.5, 11, p.sage, 1);
    },

    flashTray(ctx, w, h, t, p) {
      const phase2 = t > 0.45;
      const syms = ['circle', 'square', 'triangle', 'hex'];
      syms.forEach((s, i) => {
        if (i === 3 && !phase2) return;
        const x = w * 0.2 + i * (w * 0.2);
        const y = h * 0.48;
        const isNew = i === 3 && phase2;
        drawTile(ctx, x - 22, y - 22, 44, 44, p, {
          stroke: isNew ? p.sage : p.tileStroke,
          lw: isNew ? 2.5 : 1.5,
        });
        drawShape(ctx, s, x, y, 11, isNew ? p.sage : p.twilight);
      });
      if (t > 0.7) drawTapRipple(ctx, w * 0.8, h * 0.48, (t - 0.7) / 0.3, p.sage);
    },

    pulseOrder(ctx, w, h, t, p) {
      const order = [0, 3, 2, 1];
      const cx = w * 0.5;
      const cy = h * 0.48;
      const step = Math.floor((t * 8) % 4);
      const replay = t >= 0.5;
      for (let i = 0; i < 4; i++) {
        const x = cx - 44 + (i % 2) * 48;
        const y = cy - 42 + Math.floor(i / 2) * 48;
        const active = order[step] === i;
        drawTile(ctx, x, y, 40, 40, p, {
          fill: active ? (replay ? p.sage : p.sandstone) : p.tile,
        });
        if (active) drawMono(ctx, String(step + 1), x + 20, y + 20, '#FFF', 14);
      }
    },

    shellOrbit(ctx, w, h, t, p) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const swap = t > 0.2 && t < 0.75 ? Math.sin(((t - 0.2) / 0.55) * Math.PI) : 0;
      const orbVisible = t < 0.22 || t > 0.78;
      const xs = [cx - 64 + swap * 128, cx, cx + 64 - swap * 128];
      xs.forEach((x, idx) => {
        const y = cy + (idx === 0 ? -Math.sin(swap * Math.PI) * 18 : idx === 2 ? Math.sin(swap * Math.PI) * 18 : 0);
        if (idx === 0 && orbVisible) {
          drawShape(ctx, 'circle', x, y + 18, 7, p.terracotta);
        }
        drawTile(ctx, x - 20, y - 24, 40, 34, p, {
          r: 18,
          fill: idx === 0 && t > 0.8 ? p.sage : p.twilight,
        });
      });
    },

    echoNBack(ctx, w, h, t, p) {
      const seq = ['circle', 'square', 'circle'];
      const slot = Math.floor(t * 3);
      seq.forEach((s, i) => {
        const x = w * 0.26 + i * (w * 0.24);
        const cur = i === slot;
        drawTile(ctx, x - 22, h * 0.28, 44, 44, p, {
          stroke: cur ? p.terracotta : p.tileStroke,
          lw: cur ? 2.5 : 1.5,
        });
        drawShape(ctx, s, x, h * 0.28 + 22, 11, cur ? p.terracotta : p.muted);
      });
      drawTile(ctx, w * 0.36, h * 0.64, w * 0.28, 30, p, {
        fill: t > 0.66 ? p.sage : p.tile,
      });
      drawMono(ctx, '2-BACK MATCH', w * 0.5, h * 0.64 + 15, t > 0.66 ? '#FFF' : p.ink, 11);
    },

    memoryVault(ctx, w, h, t, p) {
      const syms = ['circle', 'triangle', 'circle', 'triangle'];
      for (let i = 0; i < 4; i++) {
        const x = w * 0.16 + i * (w * 0.18);
        const open = (i === 0 && t > 0.25) || (i === 2 && t > 0.55);
        drawTile(ctx, x, h * 0.32, w * 0.14, 54, p, {
          fill: open ? p.card : p.twilight,
          stroke: open && t > 0.7 ? p.sage : p.tileStroke,
        });
        if (open) drawShape(ctx, syms[i], x + w * 0.07, h * 0.32 + 27, 11, p.terracotta);
      }
      if (t > 0.75) drawCheck(ctx, w * 0.5, h * 0.75, 11, p.sage, 1);
    },

    orderVault(ctx, w, h, t, p) {
      const pos = [[0.24, 0.3], [0.68, 0.28], [0.46, 0.58]];
      const masked = t > 0.38;
      const doneCount = t > 0.45 ? Math.floor((t - 0.45) * 6) : 0;
      pos.forEach((pt, i) => {
        const x = w * pt[0];
        const y = h * pt[1];
        const hit = i < doneCount;
        drawTile(ctx, x - 18, y - 18, 36, 36, p, {
          fill: hit ? p.sage : p.tile,
        });
        if (!masked || hit) drawMono(ctx, String(i + 1), x, y, hit ? '#FFF' : p.ink, 15);
      });
    },

    echoChime(ctx, w, h, t, p) {
      const bells = [0, 1, 2];
      const active = Math.floor(t * 6) % 3;
      bells.forEach((b) => {
        const x = w * 0.24 + b * (w * 0.26);
        const bh = 58 - b * 10;
        const lit = b === active;
        drawTile(ctx, x - 20, h * 0.56 - bh / 2, 40, bh, p, {
          fill: lit ? p.sandstone : p.tile,
          stroke: p.sandstone,
        });
        if (lit) {
          ctx.beginPath();
          ctx.arc(x, h * 0.26, 10 + ((t * 6) % 1) * 14, 0, TAU);
          ctx.strokeStyle = p.sandstone;
          ctx.stroke();
        }
      });
    },

    // ---------------- LOGIC (8) ----------------
    oddLogic(ctx, w, h, t, p) {
      const items = [
        ['circle', p.twilight],
        ['circle', p.twilight],
        ['square', p.rose],
        ['circle', p.twilight],
      ];
      items.forEach((it, i) => {
        const x = w * 0.14 + i * (w * 0.2);
        const hit = i === 2 && t > 0.55;
        drawTile(ctx, x, h * 0.34, w * 0.16, 52, p, {
          stroke: hit ? p.sage : p.tileStroke,
          lw: hit ? 2.5 : 1.5,
        });
        drawShape(ctx, it[0], x + w * 0.08, h * 0.34 + 26, 12, it[1]);
      });
      if (t > 0.65) drawTapRipple(ctx, w * 0.62, h * 0.48, (t - 0.65) / 0.35, p.sage);
    },

    switchPath(ctx, w, h, t, p) {
      ctx.strokeStyle = p.muted;
      ctx.lineWidth = 2.5;
      [0.3, 0.5, 0.7].forEach((yp) => {
        ctx.beginPath();
        ctx.moveTo(w * 0.18, h * yp);
        ctx.lineTo(w * 0.82, h * yp);
        ctx.stroke();
      });
      // Bridge cross from lane 0 -> lane 1 -> lane 2
      ctx.beginPath();
      ctx.moveTo(w * 0.38, h * 0.3);
      ctx.lineTo(w * 0.45, h * 0.5);
      ctx.moveTo(w * 0.62, h * 0.5);
      ctx.lineTo(w * 0.7, h * 0.7);
      ctx.strokeStyle = p.terracotta;
      ctx.stroke();
      let px = lerp(w * 0.18, w * 0.82, t);
      let py = h * 0.3;
      if (t > 0.3 && t <= 0.6) py = lerp(h * 0.3, h * 0.5, (t - 0.3) / 0.15);
      if (t > 0.6) py = lerp(h * 0.5, h * 0.7, clamp((t - 0.6) / 0.15, 0, 1));
      drawShape(ctx, 'circle', px, py, 7, p.sage, p.card);
      drawMono(ctx, 'A', w * 0.87, h * 0.3, p.muted, 11);
      drawMono(ctx, 'C', w * 0.87, h * 0.7, p.sage, 12);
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
      drawTile(ctx, w * 0.14, h * 0.22, w * 0.72, 46, p);
      drawMono(ctx, 'ALL SQUARES ARE RED', w * 0.5, h * 0.22 + 23, p.ink, 12);
      const picked = t > 0.55;
      drawTile(ctx, w * 0.2, h * 0.58, w * 0.26, 36, p);
      drawMono(ctx, 'TRUE', w * 0.33, h * 0.58 + 18, p.muted, 12);
      drawTile(ctx, w * 0.54, h * 0.58, w * 0.26, 36, p, {
        fill: picked ? p.sage : p.tile,
      });
      drawMono(ctx, 'FALSE', w * 0.67, h * 0.58 + 18, picked ? '#FFF' : p.ink, 12);
    },

    cipherKey(ctx, w, h, t, p) {
      drawShape(ctx, 'circle', w * 0.24, h * 0.32, 10, p.terracotta);
      drawMono(ctx, '+', w * 0.34, h * 0.32, p.muted, 14);
      drawShape(ctx, 'circle', w * 0.44, h * 0.32, 10, p.terracotta);
      drawMono(ctx, '= 12', w * 0.64, h * 0.32, p.ink, 14);
      drawShape(ctx, 'circle', w * 0.24, h * 0.62, 10, p.terracotta);
      drawMono(ctx, '× 3 =', w * 0.44, h * 0.62, p.muted, 14);
      drawTile(ctx, w * 0.6, h * 0.5, 48, 34, p, { fill: t > 0.6 ? p.sage : p.tile });
      drawMono(ctx, t > 0.6 ? '18' : '?', w * 0.6 + 24, h * 0.5 + 17, t > 0.6 ? '#FFF' : p.terracotta, 15);
    },

    towerSort(ctx, w, h, t, p) {
      const pegs = [w * 0.25, w * 0.5, w * 0.75];
      pegs.forEach((px) => {
        ctx.fillStyle = p.muted;
        ctx.fillRect(px - 2, h * 0.26, 4, 72);
        ctx.fillRect(px - 28, h * 0.68, 56, 4);
      });
      // Fixed base disc on peg 0, moving top disc peg 0 -> peg 2
      drawTile(ctx, pegs[0] - 24, h * 0.56, 48, 14, p, { fill: p.twilight, r: 5 });
      const lift = t < 0.35 ? lerp(0, -40, t / 0.35) : t < 0.7 ? -40 : lerp(-40, 0, (t - 0.7) / 0.3);
      const slideX = t < 0.35 ? pegs[0] : t < 0.7 ? lerp(pegs[0], pegs[2], (t - 0.35) / 0.35) : pegs[2];
      drawTile(ctx, slideX - 18, h * 0.44 + lift, 36, 13, p, { fill: p.terracotta, r: 5 });
      if (t > 0.85) drawCheck(ctx, pegs[2], h * 0.22, 10, p.sage, 1);
    },

    // ---------------- VISUAL (8) ----------------
    cubeStack(ctx, w, h, t, p) {
      const cubes = [
        [0, 1], [1, 1], [0, 0], [1, 0],
      ];
      const highlight = Math.floor(t * 5);
      cubes.forEach((c, idx) => {
        const x = w * 0.38 + c[0] * 32 - c[1] * 14;
        const y = h * 0.48 - c[1] * 26;
        drawTile(ctx, x, y, 30, 30, p, {
          fill: idx < highlight ? p.sandstone : p.tile,
          stroke: p.ink,
          r: 4,
        });
      });
      drawMono(ctx, Math.min(highlight, 4) + ' / 4 CUBES', w * 0.76, h * 0.48, p.sage, 11);
    },

    mirrorSpin(ctx, w, h, t, p) {
      const rot = lerp(0, Math.PI * 0.5, smoothstep(clamp(t * 1.4, 0, 1)));
      const drawL = (cx, cy, ang, color) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.fillStyle = color;
        ctx.fillRect(-14, -18, 10, 36);
        ctx.fillRect(-14, 8, 26, 10);
        ctx.restore();
      };
      drawL(w * 0.28, h * 0.48, 0, p.twilight);
      drawL(w * 0.68, h * 0.48, rot, t > 0.65 ? p.sage : p.terracotta);
      if (t > 0.75) drawCheck(ctx, w * 0.68, h * 0.22, 10, p.sage, 1);
    },

    snapJigsaw(ctx, w, h, t, p) {
      drawTile(ctx, w * 0.2, h * 0.26, 76, 76, p);
      // Missing corner bottom-right
      const fly = smoothstep(clamp((t - 0.3) / 0.45, 0, 1));
      const px = lerp(w * 0.68, w * 0.2 + 38, fly);
      const py = lerp(h * 0.36, h * 0.26 + 38, fly);
      drawTile(ctx, px, py, 36, 36, p, { fill: p.terracotta, stroke: p.card });
      if (t > 0.78) drawCheck(ctx, w * 0.35, h * 0.5, 11, p.sage, 1);
    },

    topDown(ctx, w, h, t, p) {
      // 3D stack left, 2D plan grid right
      drawTile(ctx, w * 0.16, h * 0.46, 30, 30, p, { fill: p.twilight, r: 4 });
      drawTile(ctx, w * 0.25, h * 0.32, 30, 44, p, { fill: p.sandstone, r: 4 });
      drawMono(ctx, '->', w * 0.46, h * 0.48, p.muted, 14);
      const solved = t > 0.55;
      drawTile(ctx, w * 0.58, h * 0.32, 56, 56, p, { stroke: solved ? p.sage : p.tileStroke });
      drawTile(ctx, w * 0.58 + 6, h * 0.32 + 28, 20, 20, p, { fill: p.twilight, r: 3 });
      drawTile(ctx, w * 0.58 + 30, h * 0.32 + 8, 20, 40, p, { fill: p.sandstone, r: 3 });
      if (solved) drawCheck(ctx, w * 0.84, h * 0.48, 10, p.sage, 1);
    },

    cubeNet(ctx, w, h, t, p) {
      const fold = smoothstep(clamp((t - 0.3) / 0.5, 0, 1));
      const cx = w * 0.32;
      const cy = h * 0.46;
      const s = 22;
      drawTile(ctx, cx, cy, s, s, p, { fill: p.twilight, r: 3 });
      drawTile(ctx, cx - s * (1 - fold * 0.4), cy, s, s, p, { fill: p.sandstone, r: 3 });
      drawTile(ctx, cx + s * (1 - fold * 0.4), cy, s, s, p, { fill: p.sage, r: 3 });
      drawTile(ctx, cx, cy - s * (1 - fold * 0.4), s, s, p, { fill: p.terracotta, r: 3 });
      drawTile(ctx, w * 0.72, h * 0.36, 36, 36, p, { fill: t > 0.7 ? p.sage : p.tile, r: 6 });
    },

    origamiPunch(ctx, w, h, t, p) {
      const open = smoothstep(clamp((t - 0.35) / 0.45, 0, 1));
      const cx = w * 0.5;
      const cy = h * 0.48;
      const hw = lerp(24, 52, open);
      const hh = lerp(24, 48, open);
      drawTile(ctx, cx - hw, cy - hh, hw * 2, hh * 2, p, { fill: p.card });
      drawShape(ctx, 'circle', cx - 18, cy - 16, 6, p.terracotta);
      if (open > 0.25) {
        drawShape(ctx, 'circle', cx + 18, cy - 16, 6, p.terracotta);
        drawShape(ctx, 'circle', cx - 18, cy + 16, 6, p.terracotta);
        drawShape(ctx, 'circle', cx + 18, cy + 16, 6, p.terracotta);
      }
    },

    shadowCast(ctx, w, h, t, p) {
      // 3D cone / block -> 2D shadow profile
      drawShape(ctx, 'triangle', w * 0.3, h * 0.46, 24, p.sandstone, p.ink);
      ctx.strokeStyle = p.muted;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(w * 0.4, h * 0.32);
      ctx.lineTo(w * 0.62, h * 0.32);
      ctx.stroke();
      ctx.setLineDash([]);
      drawShape(ctx, 'triangle', w * 0.72, h * 0.46, 22, t > 0.55 ? p.sage : p.twilight);
    },

    orbitTrack(ctx, w, h, t, p) {
      const a1 = t * TAU;
      const a2 = t * TAU + 2.1;
      const a3 = t * TAU + 4.2;
      const showMark = t < 0.25 || t > 0.75;
      const balls = [
        [w * 0.5 + Math.cos(a1) * 58, h * 0.48 + Math.sin(a1 * 2) * 24, true],
        [w * 0.5 + Math.cos(a2) * 58, h * 0.48 + Math.sin(a2) * 30, false],
        [w * 0.5 + Math.cos(a3) * 50, h * 0.48 - Math.sin(a3) * 28, true],
      ];
      balls.forEach((b) => {
        drawShape(ctx, 'circle', b[0], b[1], 11, b[2] && showMark ? p.sage : p.twilight, p.card);
      });
    },

    // ---------------- FOCUS (8) ----------------
    impulseBrake(ctx, w, h, t, p) {
      const isStop = t > 0.42 && t < 0.76;
      const cx = w * 0.5;
      const cy = h * 0.46;
      drawShape(ctx, isStop ? 'hex' : 'circle', cx, cy, 30, isStop ? p.rose : p.sage, p.card);
      drawMono(ctx, isStop ? 'STOP' : 'GO', cx, cy, '#FFF', 13);
      if (!isStop && t > 0.15 && t < 0.35) drawTapRipple(ctx, cx, cy, (t - 0.15) * 5, p.sage);
      drawMono(ctx, isStop ? 'HOLD STILL' : 'TAP NOW', cx, h * 0.82, isStop ? p.rose : p.sage, 10);
    },

    signalFilter(ctx, w, h, t, p) {
      const arrows = ['<', '<', '>', '<', '<'];
      const highlight = t > 0.45;
      arrows.forEach((ar, i) => {
        const x = w * 0.16 + i * (w * 0.17);
        const center = i === 2;
        drawTile(ctx, x - 18, h * 0.34, 36, 44, p, {
          fill: center && highlight ? p.sage : p.tile,
          stroke: center ? p.terracotta : p.tileStroke,
        });
        drawMono(ctx, ar, x, h * 0.34 + 22, center && highlight ? '#FFF' : p.ink, 18);
      });
      if (t > 0.65) drawTapRipple(ctx, w * 0.5, h * 0.48, (t - 0.65) / 0.35, p.sage);
    },

    splitFocus(ctx, w, h, t, p) {
      const ruleColor = t > 0.5 ? p.terracotta : p.twilight;
      drawMono(ctx, t > 0.5 ? 'RULE: RIGHT STREAM' : 'RULE: LEFT STREAM', w * 0.5, h * 0.18, ruleColor, 11);
      drawTile(ctx, w * 0.16, h * 0.36, w * 0.28, 54, p, { stroke: t <= 0.5 ? p.sage : p.tileStroke });
      drawShape(ctx, 'square', w * 0.3, h * 0.5, 12, p.twilight);
      drawTile(ctx, w * 0.56, h * 0.36, w * 0.28, 54, p, { stroke: t > 0.5 ? p.sage : p.tileStroke });
      drawShape(ctx, 'circle', w * 0.7, h * 0.5, 12, p.terracotta);
    },

    innerClock(ctx, w, h, t, p) {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const sec = (t * 6).toFixed(1);
      const faded = t > 0.35 && t < 0.85;
      drawTile(ctx, cx - 58, cy - 30, 116, 60, p, {
        stroke: t > 0.82 ? p.sage : p.tileStroke,
      });
      drawMono(ctx, faded ? '-- . - s' : sec + ' s', cx, cy, faded ? p.muted : p.ink, 18);
      drawMono(ctx, 'TARGET: 5.0 s', cx, h * 0.16, p.terracotta, 11);
      if (t > 0.85) drawCheck(ctx, cx + 74, cy, 10, p.sage, 1);
    },

    chromaStroop(ctx, w, h, t, p) {
      drawMono(ctx, 'TAP INK COLOR', w * 0.5, h * 0.18, p.muted, 10);
      drawLabel(ctx, 'BLUE', w * 0.5, h * 0.44, p.terracotta, 26, '700');
      const hit = t > 0.55;
      drawTile(ctx, w * 0.2, h * 0.66, 66, 28, p, { fill: p.twilight });
      drawTile(ctx, w * 0.58, h * 0.66, 66, 28, p, {
        fill: p.terracotta,
        stroke: hit ? p.sage : p.card,
        lw: hit ? 3 : 1.5,
      });
      if (hit) drawTapRipple(ctx, w * 0.58 + 33, h * 0.66 + 14, (t - 0.55) / 0.45, p.sage);
    },

    crowdScan(ctx, w, h, t, p) {
      const cols = 4;
      const startX = w * 0.5 - 76;
      const startY = h * 0.24;
      for (let i = 0; i < 8; i++) {
        const x = startX + (i % cols) * 40;
        const y = startY + Math.floor(i / cols) * 40;
        const isOdd = i === 5;
        drawTile(ctx, x, y, 32, 32, p, {
          stroke: isOdd && t > 0.5 ? p.sage : p.tileStroke,
          lw: isOdd && t > 0.5 ? 2.5 : 1.3,
        });
        drawShape(ctx, isOdd ? 'triangle' : 'circle', x + 16, y + 16, 8, isOdd ? p.terracotta : p.twilight);
      }
      if (t > 0.65) drawTapRipple(ctx, startX + 56, startY + 56, (t - 0.65) / 0.35, p.sage);
    },

    rhythmGate(ctx, w, h, t, p) {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const r = 46;
      // Outer ring + green safe gate arc
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.strokeStyle = p.tileStroke;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, -0.35, 0.35);
      ctx.strokeStyle = p.sage;
      ctx.lineWidth = 8;
      ctx.stroke();
      // Orbiting orb
      const ang = t * TAU - Math.PI;
      const ox = cx + Math.cos(ang) * r;
      const oy = cy + Math.sin(ang) * r;
      drawShape(ctx, 'circle', ox, oy, 8, p.terracotta, p.card);
      const inGate = Math.abs(Math.sin(ang)) < 0.35 && Math.cos(ang) > 0.85;
      drawTile(ctx, cx - 22, cy - 16, 44, 32, p, { fill: inGate ? p.sage : p.tile });
      drawMono(ctx, inGate ? 'TAP' : 'WAIT', cx, cy, inGate ? '#FFF' : p.muted, 11);
    },

    ruleShift(ctx, w, h, t, p) {
      const shifted = t > 0.52;
      drawMono(ctx, shifted ? 'SHIFT -> BY SHAPE' : 'SORT: BY COLOR', w * 0.5, h * 0.18, shifted ? p.rose : p.twilight, 11);
      drawShape(ctx, 'triangle', w * 0.5, h * 0.42, 16, p.terracotta);
      drawTile(ctx, w * 0.18, h * 0.64, 72, 30, p, {
        stroke: !shifted ? p.sage : p.tileStroke,
        lw: !shifted ? 2.5 : 1.5,
      });
      drawShape(ctx, 'circle', w * 0.18 + 36, h * 0.64 + 15, 7, p.terracotta);
      drawTile(ctx, w * 0.56, h * 0.64, 72, 30, p, {
        stroke: shifted ? p.sage : p.tileStroke,
        lw: shifted ? 2.5 : 1.5,
      });
      drawShape(ctx, 'triangle', w * 0.56 + 36, h * 0.64 + 15, 7, p.twilight);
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
