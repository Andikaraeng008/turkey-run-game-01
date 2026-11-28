// particles.js — tiny particle bursts and dust for Turkey Run.
// One job: spawn, update and draw particles. No game logic, no input.
export function createParticles() {
  return { list: [] };
}

// A burst of coloured sparks at (x, y): pickups, hits, celebrations.
export function burst(p, x, y, colors, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (speed || 220) * (0.4 + Math.random() * 0.8);
    p.list.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 60,
      life: 0.5 + Math.random() * 0.35,
      maxLife: 0.85,
      size: 3 + Math.random() * 4,
      color: colors[i % colors.length],
      gravity: 500,
    });
  }
}

// A soft dust puff at the turkey's feet while it runs.
export function puff(p, x, y) {
  p.list.push({
    x: x + (Math.random() - 0.5) * 14, y: y - 2,
    vx: -30 - Math.random() * 30, vy: -14 - Math.random() * 20,
    life: 0.45, maxLife: 0.45, size: 5 + Math.random() * 4,
    color: 'rgba(210,180,140,0.7)', gravity: -30,
  });
}

export function updateParticles(p, dt) {
  for (const pt of p.list) {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += pt.gravity * dt;
  }
  p.list = p.list.filter((pt) => pt.life > 0);
}

export function drawParticles(ctx, p) {
  if (!p) return;
  ctx.save();
  for (const pt of p.list) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
