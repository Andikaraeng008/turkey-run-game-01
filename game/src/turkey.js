// turkey.js — the player: a turkey running from Thanksgiving.
// One job: turkey state, movement, jumping, dashing, hiding, damage.
import {
  GROUND_Y, GRAVITY, JUMP_VY, DASH_SPEED, DASH_TIME,
  TURKEY_X, TURKEY_W, TURKEY_H, HIDE_SECONDS, INVULN_SECONDS,
} from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X, y: GROUND_Y - TURKEY_H, w: TURKEY_W, h: TURKEY_H,
    vx: 0, vy: 0, onGround: true, facing: 1,
    hidden: false, hideLeft: 0, nearHay: false,
    invulnLeft: 0, dashLeft: 0, dashedInAir: false,
    shield: false, // acorn shield: blocks one hit, then breaks
    runCycle: 0, dead: false,
  };
}

// dt in seconds. input: {down, wasPressed}. world: {speed, haystacks, audio, onHide}
export function updateTurkey(t, dt, input, world, audio) {
  if (t.dead) return;
  const speed = world.speed;

  // Horizontal movement (WASD / arrows), clamped to the playfield.
  let move = 0;
  if (input.down('left')) move -= 1;
  if (input.down('right')) move += 1;
  t.vx = move * 170;
  t.x += t.vx * dt;
  if (t.x < 60) t.x = 60;
  if (t.x > 1080) t.x = 1080;
  if (move !== 0) t.facing = move;

  // Jump on the ground, air-dash with a second press of Space.
  if (input.wasPressed('jump')) {
    if (t.onGround && !t.hidden) {
      t.vy = JUMP_VY;
      t.onGround = false;
      audio.jump();
    } else if (!t.onGround && !t.dashedInAir && !t.hidden) {
      t.dashLeft = DASH_TIME;
      t.dashedInAir = true;
      audio.dash();
    }
  }
  if (t.dashLeft > 0) {
    t.dashLeft -= dt;
    t.x += DASH_SPEED * dt;
    if (t.x > 1080) t.x = 1080;
  }

  // Gravity and landing.
  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y - t.h) {
    t.y = GROUND_Y - t.h;
    t.vy = 0;
    if (!t.onGround) audio.step();
    t.onGround = true;
    t.dashedInAir = false;
  }

  // Running animation cycle advances with world speed.
  t.runCycle += dt * (6 + speed / 60);

  // Hiding: press H while standing next to a haystack.
  t.nearHay = world.haystacks.some(
    (h) => Math.abs(h.x - (t.x + t.w / 2)) < 90 && t.onGround,
  );
  if (input.wasPressed('hide') && t.nearHay && !t.hidden && t.hideLeft <= 0) {
    t.hidden = true;
    t.hideLeft = HIDE_SECONDS;
    audio.hide();
  }
  if (t.hidden) {
    t.hideLeft -= dt;
    if (t.hideLeft <= 0) { t.hidden = false; t.hideLeft = 0; }
  }
  // Moving or jumping breaks the hiding spot.
  if (t.hidden && (move !== 0 || !t.onGround)) {
    t.hidden = false;
    t.hideLeft = 0;
  }

  if (t.invulnLeft > 0) t.invulnLeft -= dt;
}

export function hurtTurkey(t, audio) {
  if (t.invulnLeft > 0 || t.dead) return false;
  t.invulnLeft = INVULN_SECONDS;
  t.hidden = false;
  audio.hurt();
  return true;
}

// Axis-aligned overlap test against a hazard rect {x, y, w, h}.
export function turkeyHits(t, r) {
  if (t.hidden) return false;
  return t.x < r.x + r.w && t.x + t.w > r.x
    && t.y < r.y + r.h && t.y + t.h > r.y;
}
