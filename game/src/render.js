// render.js — all canvas drawing for Turkey Run.
// One job: turn game state into pictures. No logic, no input, no sound.
import { CANVAS_W, CANVAS_H, GROUND_Y, MAX_LIVES, stageFor } from './config.js';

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
  ctx.restore();
}

// --- Farmer art: straw hat, red shirt, blue overalls, angry brows. ---
export function drawFarmer(ctx, f, time) {
  const cx = f.x + f.w / 2;
  const ground = 600;
  const step = Math.sin(f.walkCycle * 2) * 5;
  ctx.save();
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

function drawBackground(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(1, stage.sky);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);
  // Sun.
  ctx.fillStyle = '#FFE9A8';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  // Rolling hills / barn wall / kitchen tiles by stage.
  ctx.fillStyle = stage.accent;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.ellipse(220, GROUND_Y, 420, 90, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(900, GROUND_Y, 520, 110, 0, Math.PI, 0);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (stage.id === 2) {
    // Barn beams.
    ctx.fillStyle = '#5E3617';
    for (let x = 40; x < CANVAS_W; x += 220) ctx.fillRect(x, 0, 26, GROUND_Y);
    ctx.fillRect(0, 120, CANVAS_W, 18);
  }
  if (stage.id === 3) {
    // Kitchen checker tiles on the wall.
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#E8DCC0' : '#C9B48A';
        ctx.fillRect(x * 80, 200 + y * 80, 80, 80);
      }
    }
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 14);
  // Scattered autumn leaves.
  ctx.fillStyle = '#D97B29';
  for (let i = 0; i < 12; i++) {
    const lx = ((i * 173 + time * 12) % 1300) - 10;
    const ly = GROUND_Y + 34 + ((i * 37) % 70);
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawObstacles(ctx, world) {
  for (const o of world.obstacles) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#6B4423';
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
      ctx.fillStyle = '#8A5A2B';
      ctx.fillRect(o.x - 4, o.y + 8, o.w + 8, 9);
      ctx.fillRect(o.x - 4, o.y + o.h / 2, o.w + 8, 9);
    } else if (o.kind === 'oven') {
      ctx.fillStyle = '#3A3A3A';
      roundRect(ctx, o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#FF7A2F';
      ctx.fillRect(o.x + 12, o.y + 12, o.w - 24, 26);
      ctx.fillStyle = '#FFD23F';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('HOT!', o.x + o.w / 2 - 18, o.y + 31);
      ctx.fillStyle = '#E8E0C8';
      ctx.fillRect(o.x + 12, o.y + 46, o.w - 24, 4);
    } else if (o.kind === 'knife') {
      const pivotX = o.x + 13;
      const pivotY = o.y;
      const tipX = pivotX + Math.sin(o.angle) * 150;
      const tipY = pivotY + Math.cos(o.angle) * 150;
      ctx.strokeStyle = '#5A3A28';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY - 60);
      ctx.lineTo(pivotX, pivotY);
      ctx.stroke();
      ctx.strokeStyle = '#C0C8D0';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.fillStyle = '#5A3A28';
      ctx.fillRect(pivotX - 14, pivotY - 8, 28, 14);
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
      ctx.ellipse(p.x + 18, p.y + 18, 12, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B8862E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x + 10, p.y + 8); ctx.lineTo(p.x + 26, p.y + 8);
      ctx.moveTo(p.x + 10, p.y + 18); ctx.lineTo(p.x + 26, p.y + 18);
      ctx.moveTo(p.x + 10, p.y + 28); ctx.lineTo(p.x + 26, p.y + 28);
      ctx.stroke();
      ctx.fillStyle = '#2F6B2F';
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 38, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Golden feather, glowing.
      ctx.save();
      ctx.shadowColor = '#FFD23F';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#FFD23F';
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 18, 10, 24, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#FFF3D6';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('+500', p.x - 2, p.y + 52);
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
  ctx.fillText(`${Math.floor(game.world.distanceM)} m`, 300, 41);
  ctx.fillText(stage.label, 470, 41);
  ctx.fillText(`${Math.floor(game.time)}s`, 830, 41);
  for (let i = 0; i < MAX_LIVES; i++) {
    drawHeart(ctx, 960 + i * 34, 40, 26, i < game.lives);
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
  ctx.fillStyle = '#FFE9A8';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2F6B2F';
  ctx.beginPath();
  ctx.ellipse(640, 640, 700, 90, 0, Math.PI, 0);
  ctx.fill();
  // Big hero turkey, centred under the subtitle.
  ctx.save();
  ctx.translate(640, 600);
  ctx.scale(2.4, 2.4);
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
  ctx.fillText('Grab corn (+100) and golden feathers (+500). Hide in the haystacks!', CANVAS_W / 2, 270);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Press ENTER or click START', CANVAS_W / 2, 330);
  }
  ctx.font = '17px sans-serif';
  ctx.fillText('WASD / Arrows move  •  SPACE jump / air-dash  •  H hide in hay  •  M mute', CANVAS_W / 2, 380);
  ctx.fillText('Outrun the farmer through the Farmyard, the Barn and the Kitchen —', CANVAS_W / 2, 410);
  ctx.fillText('reach the forest at 1400 m and you are free!', CANVAS_W / 2, 436);
  ctx.textAlign = 'left';
  ctx.restore();
  return { x: CANVAS_W / 2 - 130, y: 620, w: 260, h: 56 };
}

export function drawEnd(ctx, game, kind) {
  ctx.save();
  ctx.fillStyle = kind === 'escaped' ? 'rgba(20, 60, 25, 0.82)' : 'rgba(60, 18, 10, 0.82)';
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
  drawObstacles(ctx, game.world);
  drawFarmer(ctx, game.farmer, time);
  drawTurkey(ctx, game.turkey, time);
  ctx.restore();
  drawHUD(ctx, game);
}
