// render.js — all canvas drawing for Turkey Run.
// One job: turn game state into pictures. No logic, no input, no sound.
import { CANVAS_W, CANVAS_H, GROUND_Y, MAX_LIVES, stageFor } from './config.js';
import { drawParticles } from './particles.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, s, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 16, s / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -5, -10, 0, -4);
  ctx.bezierCurveTo(5, -10, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? '#D63A2F' : '#5A3A28';
  ctx.fill();
  ctx.strokeStyle = '#FFF3D6';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

// --- Turkey art: brown body, fanned tail, red wattle, orange beak. ---
export function drawTurkey(ctx, t, time) {
  ctx.save();
  if (t.invulnLeft > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  const cx = t.x + t.w / 2;
  const cy = t.y + t.h / 2;
  const legSwing = t.onGround ? Math.sin(t.runCycle * 2) * 7 : 4;

  if (t.hidden) {
    // Only a tail tip and a "shhh" bubble peek out of the haystack.
    ctx.fillStyle = '#8A5A2B';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3D6';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('shhh!', cx + 26, cy - 26);
    ctx.restore();
    return;
  }

  // Legs.
  ctx.strokeStyle = '#E8862E';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 20); ctx.lineTo(cx - 12 + legSwing, cy + 30);
  ctx.moveTo(cx + 8, cy + 20); ctx.lineTo(cx + 12 - legSwing, cy + 30);
  ctx.stroke();

  // Tail feathers fanned behind.
  const tailColors = ['#B4552D', '#D97B29', '#E8A33D', '#8A5A2B', '#C96A2B'];
  for (let i = 0; i < 5; i++) {
    const a = (-0.9 + i * 0.45) * t.facing;
    ctx.save();
    ctx.translate(cx - 14 * t.facing, cy - 2);
    ctx.rotate(a * 0.7);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-22 * t.facing, -8, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#7A4A21';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9C5A2A';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 8, 19, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#5E3617';
  ctx.beginPath();
  ctx.ellipse(cx - 2, cy + 6, 13, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Head + beak + wattle.
  const hx = cx + 20 * t.facing;
  const hy = cy - 20;
  ctx.fillStyle = '#8A5A2B';
  ctx.beginPath();
  ctx.arc(hx, hy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8862E';
  ctx.beginPath();
  ctx.moveTo(hx + 8 * t.facing, hy - 2);
  ctx.lineTo(hx + 22 * t.facing, hy + 2);
  ctx.lineTo(hx + 8 * t.facing, hy + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#D63A2F';
  ctx.beginPath();
  ctx.ellipse(hx + 4 * t.facing, hy + 9, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1A1A1A';
  ctx.beginPath();
  ctx.arc(hx + 4 * t.facing, hy - 3, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Acorn shield: a golden ring around the turkey.
  if (t.shield) {
    ctx.strokeStyle = 'rgba(255,210,63,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,243,214,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// --- Farmer art: straw hat, red shirt, blue overalls, angry brows. ---
export function drawFarmer(ctx, f, time, groundY = 600) {
  const cx = f.x + f.w / 2;
  const ground = groundY;
  const step = Math.sin(f.walkCycle * 2) * 5;
  ctx.save();
  // Motion streaks trailing behind him while he chases.
  if (f.state === 'chase') {
    ctx.strokeStyle = 'rgba(255,243,214,0.7)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ly = ground - 46 - i * 20;
      const len = 26 + Math.sin(time * 10 + i * 2.1) * 9;
      ctx.beginPath();
      ctx.moveTo(cx - 34 - len, ly);
      ctx.lineTo(cx - 30, ly);
      ctx.stroke();
    }
  }
  // Legs.
  ctx.strokeStyle = '#2E4A6B';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 8, ground - 44); ctx.lineTo(cx - 12 + step, ground);
  ctx.moveTo(cx + 8, ground - 44); ctx.lineTo(cx + 12 - step, ground);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#2E4A6B';
  roundRect(ctx, cx - 18, ground - 62, 36, 26, 6);
  ctx.fill();
  // Red shirt + arms reaching forward.
  ctx.fillStyle = '#B03A2E';
  roundRect(ctx, cx - 20, ground - 88, 40, 30, 8);
  ctx.fill();
  ctx.strokeStyle = '#B03A2E';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx + 14, ground - 80); ctx.lineTo(cx + 34, ground - 66);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#E8B88A';
  ctx.beginPath();
  ctx.arc(cx, ground - 98, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#D9A441';
  ctx.beginPath();
  ctx.ellipse(cx, ground - 108, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, ground - 112, 13, 8, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes + moustache.
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 8, ground - 106); ctx.lineTo(cx - 2, ground - 103);
  ctx.moveTo(cx + 8, ground - 106); ctx.lineTo(cx + 2, ground - 103);
  ctx.stroke();
  ctx.fillStyle = '#5A3A28';
  ctx.beginPath();
  ctx.ellipse(cx + 2, ground - 90, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // "!" bubble when chasing.
  if (f.state === 'chase') {
    ctx.fillStyle = '#D63A2F';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('!', cx + 22, ground - 118);
  } else if (f.state === 'search') {
    ctx.fillStyle = '#FFF3D6';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('?', cx + 22, ground - 118);
  }
  ctx.restore();
}

// --- Shared scenery helpers ---

function drawClouds(ctx, time, n, yBase) {
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  for (let i = 0; i < n; i++) {
    const cx = ((i * 431 + time * 9) % 1500) - 110;
    const cy = yBase + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 64, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy - 12, 44, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36, cy - 6, 38, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTree(ctx, x, groundY, s) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(s, s);
  ctx.fillStyle = '#5E3617';
  ctx.fillRect(-8, -90, 16, 90);
  ctx.fillStyle = '#2F6B2F';
  ctx.beginPath(); ctx.arc(0, -110, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3E7A3E';
  ctx.beginPath(); ctx.arc(-26, -88, 34, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(28, -92, 36, 0, Math.PI * 2); ctx.fill();
  // A few autumn apples.
  ctx.fillStyle = '#D63A2F';
  ctx.beginPath(); ctx.arc(-18, -96, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(22, -118, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = '#D9A441';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#B8862E';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * (w / 4), y + 6);
    ctx.lineTo(x + 16 + i * (w / 4), y + h - 6);
    ctx.stroke();
  }
}

function drawPumpkin(ctx, x, groundY, s) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(s, s);
  ctx.fillStyle = '#D97B29';
  ctx.beginPath();
  ctx.ellipse(0, -18, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8862E';
  ctx.beginPath();
  ctx.ellipse(-12, -18, 12, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(12, -18, 12, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stem.
  ctx.strokeStyle = '#2F6B2F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -38); ctx.lineTo(4, -48);
  ctx.stroke();
  // Jack-o'-lantern grin.
  ctx.fillStyle = '#3A2410';
  ctx.beginPath(); ctx.moveTo(-12, -22); ctx.lineTo(-6, -16); ctx.lineTo(-12, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, -22); ctx.lineTo(6, -16); ctx.lineTo(12, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// A red apple with stem and leaf, centred at (x, y).
function drawAppleAt(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#D63A2F';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(-5, -5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5A3A28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -14); ctx.lineTo(2, -21);
  ctx.stroke();
  ctx.fillStyle = '#2F6B2F';
  ctx.beginPath();
  ctx.ellipse(8, -18, 7, 4, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A real oven: door, flickering fire window, chimney with steam, floor glow.
export function drawOvenAt(ctx, x, y, w, h, time) {
  // Chimney + steam puffs rising from it.
  ctx.fillStyle = '#2E2E2E';
  ctx.fillRect(x + w - 34, y - 26, 22, 28);
  for (let i = 0; i < 3; i++) {
    const ph = (time * 0.5 + i / 3) % 1;
    const sy = y - 30 - ph * 56;
    const sx = x + w - 23 + Math.sin(time * 2 + i * 2.1) * 6;
    ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - ph)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 7 + ph * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fire glow spilling on the floor in front.
  const glow = ctx.createRadialGradient(x + w / 2, y + h, 8, x + w / 2, y + h, 90);
  glow.addColorStop(0, 'rgba(255,122,47,0.5)');
  glow.addColorStop(1, 'rgba(255,122,47,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 4, 90, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#3A3A3A';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#4A4A4A';
  roundRect(ctx, x, y, w, 12, 6);
  ctx.fill();
  // Door.
  ctx.fillStyle = '#222222';
  roundRect(ctx, x + 10, y + 14, w - 20, h - 24, 6);
  ctx.fill();
  // Fire window in the door, flickering.
  const flick = 0.85 + Math.sin(time * 9) * 0.08 + Math.sin(time * 23) * 0.05;
  const winH = Math.max(18, h * 0.28);
  const fire = ctx.createLinearGradient(x + 14, y + 16, x + 14, y + 16 + winH);
  fire.addColorStop(0, '#FFD23F');
  fire.addColorStop(1, '#FF7A2F');
  ctx.globalAlpha = flick;
  ctx.fillStyle = fire;
  roundRect(ctx, x + 16, y + 16, w - 32, winH, 5);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Door handle + HOT! sign, below the fire window.
  ctx.fillStyle = '#FFD23F';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, y + h - 22);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#C0C8D0';
  ctx.fillRect(x + w / 2 - 18, y + h - 16, 36, 5);
}

// A proper carving knife: wooden handle with rivets, tapered silver blade
// with a bright cutting edge and a glint. Drawn hanging from (pivotX, pivotY),
// blade pointing down the rotated axis, ~152 long.
export function drawKnifeBlade(ctx, pivotX, pivotY, angle, scale = 1) {
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // Peg it hangs from.
  ctx.fillStyle = '#5A3A28';
  ctx.beginPath();
  ctx.arc(0, -62, 7, 0, Math.PI * 2);
  ctx.fill();
  // Wooden handle.
  ctx.fillStyle = '#6B4423';
  roundRect(ctx, -11, -58, 22, 52, 7);
  ctx.fill();
  ctx.fillStyle = '#8A5A2B';
  ctx.fillRect(-11, -58, 22, 8);
  // Rivets.
  ctx.fillStyle = '#FFD23F';
  ctx.beginPath(); ctx.arc(0, -44, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -22, 2.5, 0, Math.PI * 2); ctx.fill();
  // Blade: wide at the handle, tapering to a sharp tip.
  const grad = ctx.createLinearGradient(-13, 0, 13, 0);
  grad.addColorStop(0, '#9AA4B0');
  grad.addColorStop(0.5, '#E8EDF2');
  grad.addColorStop(1, '#8A94A0');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-13, -6);
  ctx.lineTo(13, -6);
  ctx.lineTo(4, 138);
  ctx.lineTo(0, 152);
  ctx.lineTo(-6, 132);
  ctx.closePath();
  ctx.fill();
  // Bright cutting edge.
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(3, 136);
  ctx.stroke();
  // Glint near the tip.
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, 108); ctx.lineTo(5, 118); ctx.lineTo(0, 128); ctx.lineTo(-5, 118);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBackground(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(1, stage.sky);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

  if (stage.id === 1) {
    // Farmyard: sun, clouds, distant barn, fence line, trees.
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    drawClouds(ctx, time, 3, 80);
    // Distant barn silhouette.
    ctx.fillStyle = '#7A3B2E';
    ctx.fillRect(70, 430, 220, 170);
    ctx.beginPath();
    ctx.moveTo(50, 432); ctx.lineTo(180, 350); ctx.lineTo(310, 432); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#E8E0C8';
    ctx.fillRect(70, 430, 220, 10);
    ctx.fillStyle = '#3A2410';
    ctx.fillRect(160, 500, 40, 100);
    // Fence line across the field.
    ctx.fillStyle = '#6B4423';
    for (let x = 340; x < 1280; x += 90) ctx.fillRect(x, 520, 8, 80);
    ctx.fillStyle = '#8A5A2B';
    ctx.fillRect(340, 540, 940, 8);
    ctx.fillRect(340, 570, 940, 8);
    // Trees.
    drawTree(ctx, 990, 600, 1.0);
    drawTree(ctx, 1180, 600, 1.25);
    // Far rolling hills.
    ctx.fillStyle = stage.accent;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(220, GROUND_Y, 420, 90, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(900, GROUND_Y, 520, 110, 0, Math.PI, 0);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (stage.id === 2) {
    // Barn interior: planked wall, beams, round window, hanging corn,
    // hay bales, ladder, wall lantern.
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    for (let y = 44; y < GROUND_Y; y += 44) ctx.fillRect(0, y, CANVAS_W, 3);
    // Beams.
    ctx.fillStyle = '#5E3617';
    for (let x = 40; x < CANVAS_W; x += 220) ctx.fillRect(x, 0, 20, GROUND_Y);
    ctx.fillRect(0, 120, CANVAS_W, 16);
    // Round window with warm light, top right.
    const wg = ctx.createRadialGradient(1080, 110, 8, 1080, 110, 80);
    wg.addColorStop(0, 'rgba(255,233,168,0.9)');
    wg.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.arc(1080, 110, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath(); ctx.arc(1080, 110, 54, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5E3617';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(1080, 110, 54, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1026, 110); ctx.lineTo(1134, 110);
    ctx.moveTo(1080, 56); ctx.lineTo(1080, 164);
    ctx.stroke();
    // Hanging corn cobs.
    for (const hx of [300, 640, 980]) {
      ctx.strokeStyle = '#B8862E';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(hx, 136); ctx.lineTo(hx, 200); ctx.stroke();
      ctx.fillStyle = '#FFD23F';
      ctx.beginPath(); ctx.ellipse(hx, 222, 13, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2F6B2F';
      ctx.beginPath(); ctx.ellipse(hx, 244, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Hay bales stacked at the left.
    drawHayBale(ctx, 36, GROUND_Y - 64, 120, 64);
    drawHayBale(ctx, 66, GROUND_Y - 118, 100, 56);
    // Ladder leaning on the wall.
    ctx.strokeStyle = '#6B4423';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(880, GROUND_Y); ctx.lineTo(920, 380);
    ctx.moveTo(920, GROUND_Y); ctx.lineTo(960, 380);
    ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const ly = GROUND_Y - 40 - i * 44;
      const t = (GROUND_Y - ly) / 220;
      ctx.beginPath();
      ctx.moveTo(880 + t * 40, ly);
      ctx.lineTo(920 + t * 40, ly);
      ctx.stroke();
    }
    // Wall lantern with warm glow.
    const lg = ctx.createRadialGradient(500, 170, 4, 500, 170, 70);
    lg.addColorStop(0, 'rgba(255,210,63,0.85)');
    lg.addColorStop(1, 'rgba(255,210,63,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(500, 170, 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3A3A3A';
    roundRect(ctx, 488, 150, 24, 40, 5);
    ctx.fill();
    ctx.fillStyle = '#FFD23F';
    ctx.beginPath(); ctx.arc(500, 170, 8, 0, Math.PI * 2); ctx.fill();
  } else if (stage.id === 3) {
    // Kitchen: checker tiles, window, rail with pans, shelf with jars.
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#E8DCC0' : '#C9B48A';
        ctx.fillRect(x * 80, 200 + y * 80, 80, 80);
      }
    }
    // Window with blue sky, top left.
    ctx.fillStyle = '#7FB3D5';
    ctx.fillRect(110, 60, 170, 120);
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath(); ctx.arc(230, 100, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5E3617';
    ctx.lineWidth = 8;
    ctx.strokeRect(110, 60, 170, 120);
    ctx.beginPath();
    ctx.moveTo(195, 60); ctx.lineTo(195, 180);
    ctx.moveTo(110, 120); ctx.lineTo(280, 120);
    ctx.stroke();
    // Rail with hanging pans, top right.
    ctx.fillStyle = '#3A3A3A';
    ctx.fillRect(760, 70, 420, 8);
    for (const px of [820, 940, 1060]) {
      ctx.strokeStyle = '#3A3A3A';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px, 78); ctx.lineTo(px, 104); ctx.stroke();
      ctx.fillStyle = '#2E2E2E';
      ctx.beginPath(); ctx.arc(px, 132, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#555555';
      ctx.beginPath(); ctx.arc(px, 132, 22, 0, Math.PI * 2); ctx.fill();
    }
    // Shelf with jars.
    ctx.fillStyle = '#6B4423';
    ctx.fillRect(420, 190, 260, 10);
    const jarColors = ['#D63A2F', '#FFD23F', '#2F6B2F'];
    jarColors.forEach((c, i) => {
      ctx.fillStyle = c;
      roundRect(ctx, 440 + i * 80, 140, 44, 50, 6);
      ctx.fill();
      ctx.fillStyle = '#3A3A3A';
      ctx.fillRect(440 + i * 80, 132, 44, 10);
    });
  } else {
    // Garden (orchard): late-afternoon green, apple trees, pumpkin patch.
    drawClouds(ctx, time, 2, 70);
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.arc(1100, 120, 46, 0, Math.PI * 2);
    ctx.fill();
    // Apple trees along the back.
    drawTree(ctx, 140, 600, 1.15);
    drawTree(ctx, 760, 600, 0.85);
    drawTree(ctx, 1160, 600, 1.3);
    // Pumpkin patch in the middle ground.
    drawPumpkin(ctx, 300, GROUND_Y - 10, 1.0);
    drawPumpkin(ctx, 420, GROUND_Y - 10, 0.8);
    drawPumpkin(ctx, 900, GROUND_Y - 10, 1.1);
    drawPumpkin(ctx, 1010, GROUND_Y - 10, 0.85);
    // Wooden fence across the garden.
    ctx.fillStyle = '#6B4423';
    for (let x = 60; x < 1280; x += 110) ctx.fillRect(x, 510, 8, 90);
    ctx.fillStyle = '#8A5A2B';
    ctx.fillRect(60, 530, 1220, 8);
    ctx.fillRect(60, 560, 1220, 8);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 14);
  if (stage.id === 1) {
    // Grass tufts + tiny flowers.
    ctx.fillStyle = '#2F6B2F';
    for (let i = 0; i < 26; i++) {
      const gx = (i * 97 + 30) % 1280;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 96);
      ctx.lineTo(gx + 4, GROUND_Y + 76);
      ctx.lineTo(gx + 8, GROUND_Y + 96);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#FFD23F';
    for (let i = 0; i < 6; i++) {
      const fx = (i * 211 + 120) % 1280;
      ctx.beginPath(); ctx.arc(fx, GROUND_Y + 60, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.id === 2) {
    // Straw strokes on the barn floor.
    ctx.strokeStyle = '#D9A441';
    ctx.lineWidth = 2;
    for (let i = 0; i < 30; i++) {
      const sx = (i * 131 + 50) % 1280;
      const sy = GROUND_Y + 30 + ((i * 53) % 80);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 16, sy + 3);
      ctx.stroke();
    }
  } else if (stage.id === 3) {
    // Kitchen floorboards.
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let y = GROUND_Y + 34; y < CANVAS_H; y += 34) ctx.fillRect(0, y, CANVAS_W, 3);
  } else {
    // Garden ground: grass tufts + a pumpkin row along the bottom.
    ctx.fillStyle = '#2F6B2F';
    for (let i = 0; i < 20; i++) {
      const gx = (i * 139 + 40) % 1280;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 100);
      ctx.lineTo(gx + 4, GROUND_Y + 80);
      ctx.lineTo(gx + 8, GROUND_Y + 100);
      ctx.closePath();
      ctx.fill();
    }
    drawPumpkin(ctx, 220, GROUND_Y + 96, 0.9);
    drawPumpkin(ctx, 1060, GROUND_Y + 100, 1.0);
  }
  // Scattered autumn leaves (farmyard + barn).
  if (stage.id !== 3) {
    ctx.fillStyle = '#D97B29';
    for (let i = 0; i < 12; i++) {
      const lx = ((i * 173 + time * 12) % 1300) - 10;
      const ly = GROUND_Y + 34 + ((i * 37) % 70);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 4, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawObstacles(ctx, world, time) {
  for (const o of world.obstacles) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#6B4423';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + 4, o.y - 8); ctx.lineTo(o.x + 8, o.y);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.beginPath();
      ctx.moveTo(o.x + o.w - 8, o.y); ctx.lineTo(o.x + o.w - 4, o.y - 8); ctx.lineTo(o.x + o.w, o.y);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
      ctx.fillStyle = '#8A5A2B';
      ctx.fillRect(o.x - 4, o.y + 8, o.w + 8, 9);
      ctx.fillRect(o.x - 4, o.y + o.h / 2, o.w + 8, 9);
    } else if (o.kind === 'oven') {
      drawOvenAt(ctx, o.x, o.y, o.w, o.h, time);
    } else if (o.kind === 'knife') {
      const pivotX = o.x + 13;
      const pivotY = o.y;
      // Ground shadow under the swinging blade.
      const tipX = pivotX + Math.sin(o.angle) * 150;
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(tipX, GROUND_Y + 8, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      drawKnifeBlade(ctx, pivotX, pivotY, o.angle, 1);
    } else if (o.kind === 'dropknife') {
      if (o.state === 'warn') {
        // Flashing telegraph: dashed guide, "!" and a red ground marker.
        if (Math.floor(time * 8) % 2 === 0) {
          ctx.fillStyle = 'rgba(214,58,47,0.85)';
          ctx.beginPath();
          ctx.ellipse(o.x, GROUND_Y + 6, 30, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = 'bold 40px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', o.x, GROUND_Y - 120);
          ctx.textAlign = 'left';
          ctx.strokeStyle = 'rgba(214,58,47,0.6)';
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 10]);
          ctx.beginPath();
          ctx.moveTo(o.x, 0);
          ctx.lineTo(o.x, GROUND_Y - 140);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (o.state === 'fall') {
        drawKnifeBlade(ctx, o.x, o.y, 0, 1);
      } else {
        // Stuck in the ground, slightly tilted, with cracks.
        drawKnifeBlade(ctx, o.x, o.y, 0.12, 1);
        ctx.strokeStyle = '#3A2410';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(o.x - 26, GROUND_Y + 2); ctx.lineTo(o.x - 8, GROUND_Y + 10);
        ctx.moveTo(o.x + 10, GROUND_Y + 2); ctx.lineTo(o.x + 28, GROUND_Y + 9);
        ctx.stroke();
      }
    } else if (o.kind === 'apple') {
      if (o.state === 'warn') {
        // Flashing telegraph: red "!" + dashed guide + ground marker.
        if (Math.floor(time * 8) % 2 === 0) {
          ctx.fillStyle = 'rgba(214,58,47,0.85)';
          ctx.beginPath();
          ctx.ellipse(o.x, GROUND_Y + 6, 26, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = 'bold 36px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', o.x, GROUND_Y - 110);
          ctx.textAlign = 'left';
          ctx.strokeStyle = 'rgba(214,58,47,0.6)';
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 10]);
          ctx.beginPath();
          ctx.moveTo(o.x, 0);
          ctx.lineTo(o.x, GROUND_Y - 130);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (o.state === 'fall') {
        drawAppleAt(ctx, o.x, o.y + 15, 1);
      } else {
        // Bruised apple sitting on the ground.
        drawAppleAt(ctx, o.x, o.y + 15, 1);
        ctx.fillStyle = 'rgba(58,36,16,0.7)';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✕', o.x, o.y + 22);
        ctx.textAlign = 'left';
      }
    }
  }
  for (const h of world.haystacks) {
    ctx.fillStyle = '#D9A441';
    ctx.beginPath();
    ctx.moveTo(h.x, h.y + h.h);
    ctx.quadraticCurveTo(h.x + h.w / 2, h.y - 26, h.x + h.w, h.y + h.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#B8862E';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(h.x + 16 + i * 18, h.y + h.h - 8);
      ctx.lineTo(h.x + 22 + i * 18, h.y + 22);
      ctx.stroke();
    }
  }
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (p.kind === 'corn') {
      ctx.fillStyle = '#FFD23F';
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 18, 15, 22, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B8862E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x + 8, p.y + 8); ctx.lineTo(p.x + 28, p.y + 8);
      ctx.moveTo(p.x + 8, p.y + 18); ctx.lineTo(p.x + 28, p.y + 18);
      ctx.moveTo(p.x + 8, p.y + 28); ctx.lineTo(p.x + 28, p.y + 28);
      ctx.stroke();
      ctx.fillStyle = '#2F6B2F';
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 42, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'feather') {
      // Golden feather, glowing.
      ctx.save();
      ctx.shadowColor = '#FFD23F';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#FFD23F';
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 18, 11, 26, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#FFF3D6';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('+500', p.x - 2, p.y + 52);
    } else {
      // Acorn: a shield pickup, glowing gold.
      ctx.save();
      ctx.shadowColor = '#FFD23F';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#C89B5A';
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 18, 12, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6B4423';
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 8, 12, 7, 0, Math.PI, 0);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#FFF3D6';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('SHIELD', p.x - 6, p.y + 52);
    }
  }
}

export function drawHUD(ctx, game) {
  const stage = stageFor(game.world.distanceM);
  ctx.save();
  ctx.fillStyle = 'rgba(30, 18, 8, 0.72)';
  roundRect(ctx, 12, 12, CANVAS_W - 24, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#FFF3D6';
  ctx.font = 'bold 24px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${game.score}`, 28, 41);
  if (game.world.combo >= 2) {
    ctx.fillStyle = '#FFD23F';
    ctx.fillText(`COMBO x${game.world.combo}`, 28 + ctx.measureText(`SCORE ${game.score}`).width + 18, 41);
    ctx.fillStyle = '#FFF3D6';
  }
  ctx.fillText(`${Math.floor(game.world.distanceM)} m`, 360, 41);
  ctx.fillText(stage.label, 510, 41);
  ctx.fillText(`${Math.floor(game.time)}s`, 830, 41);
  for (let i = 0; i < MAX_LIVES; i++) {
    drawHeart(ctx, 960 + i * 34, 40, 26, i < game.lives);
  }
  // Acorn shield indicator: a gold "S" badge after the hearts.
  if (game.turkey.shield) {
    ctx.fillStyle = '#FFD23F';
    ctx.beginPath();
    ctx.arc(1052, 40, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3A2410';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('S', 1052, 41);
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px sans-serif';
  }
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#FFD23F';
  ctx.fillText(game.muted ? 'M: SOUND OFF' : 'M: SOUND ON', 1080, 41);
  ctx.textBaseline = 'alphabetic';
  // Hide meter.
  if (game.turkey.nearHay || game.turkey.hidden) {
    const frac = game.turkey.hidden ? game.turkey.hideLeft / 3.5 : 1;
    ctx.fillStyle = 'rgba(30,18,8,0.72)';
    roundRect(ctx, 12, 78, 240, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#2F6B2F';
    roundRect(ctx, 18, 84, 228 * frac, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#FFF3D6';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(game.turkey.hidden ? 'HIDING...' : 'Press H to HIDE in hay!', 24, 98);
  }
  // Spotted warning banner.
  if (game.farmer.state === 'chase') {
    ctx.fillStyle = '#D63A2F';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#FFF3D6';
    ctx.lineWidth = 5;
    ctx.strokeText('SPOTTED! RUN!', CANVAS_W / 2, 130);
    ctx.fillText('SPOTTED! RUN!', CANVAS_W / 2, 130);
    ctx.textAlign = 'left';
  }
  // Controls hint at the bottom.
  ctx.fillStyle = 'rgba(30,18,8,0.55)';
  ctx.fillRect(0, CANVAS_H - 26, CANVAS_W, 26);
  ctx.fillStyle = '#FFF3D6';
  ctx.font = '15px sans-serif';
  ctx.fillText('WASD / Arrows: move    SPACE: jump / dash    H: hide in hay    M: mute    ENTER: restart', 16, CANVAS_H - 8);
  ctx.restore();
}

function drawButton(ctx, rect, label) {
  ctx.save();
  ctx.fillStyle = '#D63A2F';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#FFF3D6';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#FFF3D6';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

export function drawTitle(ctx, time) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#F2A65A');
  g.addColorStop(1, '#8A5A2B');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Sun + clouds kept to the edges so they never cross the title text.
  ctx.fillStyle = '#FFE9A8';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  for (const [ccx, ccy] of [[150, 66], [1180, 220]]) {
    ctx.beginPath();
    ctx.ellipse(ccx, ccy, 64, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(ccx + 34, ccy - 12, 44, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(ccx - 36, ccy - 6, 38, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Farm scene: barn silhouette, fence, tree.
  ctx.fillStyle = '#7A3B2E';
  ctx.fillRect(60, 440, 200, 160);
  ctx.beginPath();
  ctx.moveTo(44, 442); ctx.lineTo(160, 366); ctx.lineTo(276, 442); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E8E0C8';
  ctx.fillRect(60, 440, 200, 10);
  ctx.fillStyle = '#3A2410';
  ctx.fillRect(140, 510, 40, 90);
  ctx.fillStyle = '#6B4423';
  for (let x = 300; x < 1000; x += 90) ctx.fillRect(x, 560, 8, 40);
  ctx.fillStyle = '#8A5A2B';
  ctx.fillRect(300, 575, 700, 7);
  ctx.fillRect(300, 592, 700, 7);
  drawTree(ctx, 980, 600, 1.1);
  // Green hill.
  ctx.fillStyle = '#2F6B2F';
  ctx.beginPath();
  ctx.ellipse(640, 640, 700, 90, 0, Math.PI, 0);
  ctx.fill();
  // The farmer lurks by the barn, the oven waits at the right edge.
  drawFarmer(ctx, { x: 210, y: 0, w: 58, h: 96, state: 'patrol', walkCycle: time * 2 }, time);
  drawOvenAt(ctx, 1120, 526, 120, 74, time);
  // Big hero turkey.
  ctx.save();
  ctx.translate(640, 592);
  ctx.scale(2.55, 2.55);
  drawTurkey(ctx, { x: -32, y: -58, w: 64, h: 58, facing: 1, runCycle: time * 3, onGround: true, invulnLeft: 0, hidden: false }, time);
  ctx.restore();
  ctx.fillStyle = '#FFF3D6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px sans-serif';
  ctx.strokeStyle = '#5A3A28';
  ctx.lineWidth = 8;
  ctx.strokeText('TURKEY RUN', CANVAS_W / 2, 130);
  ctx.fillText('TURKEY RUN', CANVAS_W / 2, 130);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillStyle = '#FFD23F';
  ctx.fillText('Escape Thanksgiving!', CANVAS_W / 2, 185);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#FFF3D6';
  ctx.fillText('The farmer is coming. Dodge the oven and the carving knife.', CANVAS_W / 2, 240);
  ctx.fillText('Chain corn for COMBO x5, feathers +500, acorns shield you!', CANVAS_W / 2, 270);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Press ENTER or click START', CANVAS_W / 2, 330);
  }
  ctx.font = '17px sans-serif';
  ctx.fillText('WASD / Arrows move  •  SPACE jump / air-dash  •  H hide in hay  •  M mute', CANVAS_W / 2, 380);
  ctx.fillText('Outrun the farmer through the Farmyard, Barn, Kitchen and Garden —', CANVAS_W / 2, 410);
  ctx.fillText('reach the forest at 1400 m and you are free!', CANVAS_W / 2, 436);
  ctx.textAlign = 'left';
  ctx.restore();
  return { x: CANVAS_W / 2 - 130, y: 620, w: 260, h: 56 };
}

// --- End-screen scenes: real art behind the text, dimmed so it stays readable. ---

function drawForestScene(ctx, time) {
  // Dusk sky.
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#2E4A6B');
  g.addColorStop(0.55, '#B4552D');
  g.addColorStop(1, '#2F4A1E');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Low sun.
  ctx.fillStyle = 'rgba(255,210,63,0.25)';
  ctx.beginPath(); ctx.arc(1020, 300, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFD23F';
  ctx.beginPath(); ctx.arc(1020, 300, 46, 0, Math.PI * 2); ctx.fill();
  // Far tree line silhouettes.
  ctx.fillStyle = '#1E3A1E';
  for (let x = -20; x < CANVAS_W; x += 90) {
    const h = 180 + ((x * 37) % 80);
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.lineTo(x + 45, 600 - h);
    ctx.lineTo(x + 90, 600);
    ctx.closePath();
    ctx.fill();
  }
  // Near trees left and right.
  drawTree(ctx, 120, 640, 1.6);
  drawTree(ctx, 1180, 640, 1.8);
  // Ground.
  ctx.fillStyle = '#2F4A1E';
  ctx.fillRect(0, 600, CANVAS_W, 120);
  ctx.fillStyle = '#3E5A2A';
  ctx.fillRect(0, 600, CANVAS_W, 12);
  // Falling leaves.
  for (let i = 0; i < 24; i++) {
    const lx = ((i * 173 + time * 30) % 1400) - 60;
    const ly = ((i * 97 + time * 55) % 620) + 10;
    ctx.fillStyle = i % 3 === 0 ? '#FFD23F' : (i % 3 === 1 ? '#D97B29' : '#E8A33D');
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7, 4, 0.5 + Math.sin(time * 2 + i) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Golden feathers drifting.
  for (let i = 0; i < 5; i++) {
    const fx = 300 + i * 170 + Math.sin(time * 0.7 + i * 2) * 24;
    const fy = 420 + Math.sin(time * 1.1 + i) * 26;
    ctx.save();
    ctx.shadowColor = '#FFD23F';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#FFD23F';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 9, 20, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // The hero turkey, free at last, standing on a log.
  ctx.fillStyle = '#5E3617';
  roundRect(ctx, 150, 628, 220, 22, 10);
  ctx.fill();
  ctx.save();
  ctx.translate(260, 628);
  ctx.scale(1.9, 1.9);
  drawTurkey(ctx, { x: -32, y: -58, w: 64, h: 58, facing: 1, runCycle: time * 2, onGround: true, invulnLeft: 0, hidden: false }, time);
  ctx.restore();
}

function drawKitchenCaughtScene(ctx, time) {
  // Dark warm kitchen wall.
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#5A2A1A');
  g.addColorStop(1, '#3A1A10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Checker tile band.
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 16; x++) {
      ctx.fillStyle = (x + y) % 2 ? 'rgba(232,220,192,0.16)' : 'rgba(201,180,138,0.16)';
      ctx.fillRect(x * 80, 300 + y * 80, 80, 80);
    }
  }
  // Table across the bottom.
  ctx.fillStyle = '#6B4423';
  ctx.fillRect(0, 600, CANVAS_W, 120);
  ctx.fillStyle = '#8A5A2B';
  ctx.fillRect(0, 600, CANVAS_W, 10);
  // Big oven on the right, fire glowing, steam rising.
  drawOvenAt(ctx, 950, 470, 220, 130, time);
  // The carving knife, BIG, lying diagonally across the table.
  drawKnifeBlade(ctx, 700, 630, 1.35, 1.35);
  // Plates on the table.
  ctx.fillStyle = '#E8E0C8';
  ctx.beginPath(); ctx.ellipse(520, 655, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(610, 668, 40, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#D63A2F';
  ctx.beginPath(); ctx.arc(520, 652, 10, 0, Math.PI * 2); ctx.fill();
  // The farmer, holding the turkey upside down over the oven.
  ctx.save();
  const fcx = 260 + 29;
  ctx.translate(fcx, 600);
  ctx.scale(1.5, 1.5);
  ctx.translate(-fcx, -600);
  drawFarmer(ctx, { x: 260, y: 0, w: 58, h: 96, state: 'chase', walkCycle: time }, time);
  ctx.restore();
  ctx.save();
  ctx.translate(340, 540);
  ctx.rotate(Math.PI);
  ctx.scale(1.3, 1.3);
  drawTurkey(ctx, { x: -32, y: -29, w: 64, h: 58, facing: 1, runCycle: 0, onGround: true, invulnLeft: 0, hidden: false }, time);
  ctx.restore();
}

export function drawEnd(ctx, game, kind) {
  ctx.save();
  if (kind === 'escaped') drawForestScene(ctx, game.time);
  else drawKitchenCaughtScene(ctx, game.time);
  // Dim the scene so the text stays readable.
  ctx.fillStyle = 'rgba(20, 16, 8, 0.42)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFF3D6';
  ctx.font = 'bold 64px sans-serif';
  if (kind === 'escaped') {
    ctx.fillText('YOU ESCAPED!', CANVAS_W / 2, 190);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#FFD23F';
    ctx.fillText('You made it to the forest!', CANVAS_W / 2, 250);
  } else {
    ctx.fillText('CAUGHT!', CANVAS_W / 2, 190);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#FFD23F';
    ctx.fillText('Dinner is served... almost.', CANVAS_W / 2, 250);
  }
  ctx.font = '28px sans-serif';
  ctx.fillStyle = '#FFF3D6';
  ctx.fillText(`Final score: ${game.score}    Distance: ${Math.floor(game.world.distanceM)} m`, CANVAS_W / 2, 320);
  ctx.fillText(`Stage reached: ${stageFor(game.world.distanceM).name}`, CANVAS_W / 2, 362);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press ENTER or click RESTART to run again', CANVAS_W / 2, 420);
  ctx.textAlign = 'left';
  ctx.restore();
  return { x: CANVAS_W / 2 - 130, y: 470, w: 260, h: 56 };
}

export function drawGame(ctx, game, time) {
  ctx.save();
  if (game.shake > 0) {
    const s = game.shake;
    ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
  }
  const stage = stageFor(game.world.distanceM);
  drawBackground(ctx, stage, time);
  drawObstacles(ctx, game.world, time);
  // Farmer, drawn 1.3x around his feet so he reads at a glance.
  ctx.save();
  const fcx = game.farmer.x + game.farmer.w / 2;
  ctx.translate(fcx, 600);
  ctx.scale(1.3, 1.3);
  ctx.translate(-fcx, -600);
  drawFarmer(ctx, game.farmer, time);
  ctx.restore();
  // Turkey, drawn 1.35x around its feet.
  ctx.save();
  const tcx = game.turkey.x + game.turkey.w / 2;
  const tfeet = game.turkey.y + game.turkey.h;
  ctx.translate(tcx, tfeet);
  ctx.scale(1.35, 1.35);
  ctx.translate(-tcx, -tfeet);
  drawTurkey(ctx, game.turkey, time);
  ctx.restore();
  drawParticles(ctx, game.particles);
  // Stage-intro card, fading as its timer runs out.
  if (game.banner) {
    const a = Math.max(0, Math.min(1, game.banner.t));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFF3D6';
    ctx.font = 'bold 56px sans-serif';
    ctx.strokeStyle = '#5A3A28';
    ctx.lineWidth = 8;
    ctx.strokeText(game.banner.label, CANVAS_W / 2, 250);
    ctx.fillText(game.banner.label, CANVAS_W / 2, 250);
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#FFD23F';
    ctx.fillText(game.banner.sub, CANVAS_W / 2, 300);
    ctx.textAlign = 'left';
    ctx.restore();
  }
  ctx.restore();
  drawHUD(ctx, game);
}
