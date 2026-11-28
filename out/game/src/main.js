// main.js — boot, game loop and state machine for Turkey Run.
// One job: wire the modules together and run the game. No art, no audio synth.
import { CANVAS_W, CANVAS_H, ESCAPE_DISTANCE_M, GROUND_Y, stageFor } from './config.js';
import { createInput, hitButton } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, updateTurkey, hurtTurkey, turkeyHits } from './turkey.js';
import { createFarmer, updateFarmer, farmerKnockback } from './farmer.js';
import { createWorld, updateWorld, hazardRects } from './world.js';
import { createParticles, burst, puff, updateParticles } from './particles.js';
import { drawGame, drawTitle, drawEnd } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export function createGame(seed) {
  return {
    mode: 'title', // title | play | caught | escaped
    seed: seed || 1,
    score: 0,
    lives: 3,
    time: 0,
    shake: 0,
    muted: false,
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(seed || 1),
    particles: createParticles(),
    dustTimer: 0,
    startButton: null,
    restartButton: null,
  };
}

const game = createGame(1);
const input = createInput(canvas);
const audio = createAudio();
let lastNow = performance.now();
let shotMode = false;

// Exposed for debugging and for the screenshot harness.
window.__game = game;

function resetRun() {
  const seed = game.seed;
  const fresh = createGame(seed);
  game.mode = 'play';
  game.score = 0;
  game.lives = 3;
  game.time = 0;
  game.shake = 0;
  game.turkey = fresh.turkey;
  game.farmer = fresh.farmer;
  game.world = fresh.world;
  game.particles = createParticles();
  game.dustTimer = 0;
  audio.gobble();
}

function endRun(kind) {
  game.mode = kind;
  game.turkey.dead = true;
  if (kind === 'caught') audio.caughtJingle();
  else audio.escapeFanfare();
}

function update(dt) {
  if (game.mode === 'title') {
    game.time += dt;
    const click = input.takeClick();
    if (input.wasPressed('enter') || hitButton(click, game.startButton)) {
      audio.unlock();
      resetRun();
    }
    return;
  }
  if (game.mode === 'caught' || game.mode === 'escaped') {
    game.time += dt;
    const click = input.takeClick();
    if (input.wasPressed('enter') || hitButton(click, game.restartButton)) {
      audio.unlock();
      resetRun();
    }
    return;
  }

  // --- play ---
  game.time += dt;
  if (input.wasPressed('mute')) {
    game.muted = audio.toggleMute();
  }
  if (input.wasPressed('enter')) resetRun();

  const stage = stageFor(game.world.distanceM);
  game.world.speed = 260 + stage.id * 22;

  updateTurkey(game.turkey, dt, input, game.world, audio);
  // Dust puffs at the turkey's feet while it runs.
  if (game.turkey.onGround && !game.turkey.hidden) {
    game.dustTimer -= dt;
    if (game.dustTimer <= 0) {
      puff(game.particles, game.turkey.x + game.turkey.w / 2 - 10, GROUND_Y - 2);
      game.dustTimer = 0.14;
    }
  }
  const caught = updateFarmer(game.farmer, dt, game.turkey, stage.farmerBonus, audio);
  if (caught === 'caught') {
    if (hurtTurkey(game.turkey, audio)) {
      game.lives -= 1;
      game.shake = 14;
      burst(game.particles, game.turkey.x + game.turkey.w / 2, game.turkey.y + game.turkey.h / 2, ['#D63A2F', '#8A5A2B', '#FFD23F'], 14, 260);
      farmerKnockback(game.farmer);
      if (game.lives <= 0) { endRun('caught'); return; }
    }
  }

  // Hazard hits: fence, oven heat, swinging knife.
  for (const r of hazardRects(game.world)) {
    if (turkeyHits(game.turkey, r)) {
      if (hurtTurkey(game.turkey, audio)) {
        game.lives -= 1;
        game.shake = 14;
        burst(game.particles, game.turkey.x + game.turkey.w / 2, game.turkey.y + game.turkey.h / 2, ['#D63A2F', '#8A5A2B', '#FFD23F'], 14, 260);
        if (game.lives <= 0) { endRun('caught'); return; }
      }
      break;
    }
  }

  const earned = updateWorld(game.world, dt, stage.id, game.turkey);
  if (earned > 0) {
    game.score += earned;
    burst(game.particles, game.turkey.x + game.turkey.w / 2, game.turkey.y, earned >= 500 ? ['#FFD23F', '#FFF3D6'] : ['#FFD23F', '#E8A33D'], earned >= 500 ? 16 : 10, 220);
    if (earned >= 500) audio.feather();
    else audio.pickup();
  }
  // Distance itself scores slowly: 1 point per 2 metres.
  game.score += Math.floor(game.world.speed * dt / 104);

  if (game.world.distanceM >= ESCAPE_DISTANCE_M) {
    endRun('escaped');
    return;
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 40);
}

function render() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (game.mode === 'title') {
    game.startButton = drawTitle(ctx, game.time);
    drawButtonLabel(ctx, game.startButton, 'START');
  } else if (game.mode === 'caught' || game.mode === 'escaped') {
    game.restartButton = drawEnd(ctx, game, game.mode);
    drawButtonLabel(ctx, game.restartButton, 'RESTART');
  } else {
    drawGame(ctx, game, game.time);
  }
}

// Small filled button drawn over the title / end screens.
function drawButtonLabel(ctx2, rect, label) {
  if (!rect) return;
  ctx2.save();
  ctx2.fillStyle = '#D63A2F';
  ctx2.beginPath();
  ctx2.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx2.fill();
  ctx2.strokeStyle = '#FFF3D6';
  ctx2.lineWidth = 3;
  ctx2.stroke();
  ctx2.fillStyle = '#FFF3D6';
  ctx2.font = 'bold 26px sans-serif';
  ctx2.textAlign = 'center';
  ctx2.textBaseline = 'middle';
  ctx2.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx2.restore();
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  if (!shotMode) update(dt);
  updateParticles(game.particles, dt);
  render();
  input.endFrame();
  requestAnimationFrame(frame);
}

// Deterministic screenshot states freeze the scene: draw the preset once
// and keep re-rendering that same frozen frame, so the screenshot is
// exactly the state shots.js built (no drift, no farmer catch mid-render).
shotMode = applyShot(game);
requestAnimationFrame(frame);
