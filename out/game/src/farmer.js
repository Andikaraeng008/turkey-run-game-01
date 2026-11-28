// farmer.js — the farmer AI: patrol, chase, search, return.
// One job: the farmer's state machine and movement. No drawing here.
import {
  FARMER_SIGHT_PX, FARMER_CATCH_PX, TURKEY_X,
  FARMER_CHASE_LEAD_S, FARMER_CORNER_X, FARMER_CORNER_BOOST,
} from './config.js';

export function createFarmer() {
  return {
    x: 120, y: 0, w: 58, h: 96,
    state: 'patrol', // patrol | chase | search | return
    speed: 0,
    patrolAnchor: 140,
    patrolDir: 1,
    lastSeenX: TURKEY_X,
    searchLeft: 0,
    spotted: false, // true on the frame the farmer first spots the turkey
    walkCycle: 0,
  };
}

// dt in seconds. turkey: turkey object. stageBonus: 0 / 0.2 / 0.4 by stage.
// Returns 'caught' when the farmer grabs the turkey, otherwise null.
export function updateFarmer(f, dt, turkey, stageBonus, audio) {
  const baseSpeed = 235 * (1 + stageBonus);
  const gap = (turkey.x + turkey.w / 2) - (f.x + f.w / 2); // >0: turkey ahead
  const canSee = !turkey.hidden && gap > 0 && gap < FARMER_SIGHT_PX
    && Math.abs(turkey.y - (600 - 96)) < 260;
  f.spotted = false;

  if (f.state === 'patrol') {
    f.speed = baseSpeed * (0.45 + stageBonus * 0.1) * f.patrolDir;
    f.x += f.speed * dt;
    if (f.x > f.patrolAnchor + 130) f.patrolDir = -1;
    if (f.x < f.patrolAnchor - 90) f.patrolDir = 1;
    if (canSee) {
      f.state = 'chase';
      f.spotted = true;
      audio.alarm();
    }
  } else if (f.state === 'chase') {
    // Cornering: run at where the turkey is heading, not where it is,
    // and close the trap faster when it is pinned near the left edge.
    const leadX = turkey.x + (turkey.vx || 0) * FARMER_CHASE_LEAD_S;
    const dir = leadX > f.x + f.w / 2 ? 1 : -1;
    let chaseSpeed = baseSpeed * (1.12 + stageBonus * 0.25);
    if (turkey.x < FARMER_CORNER_X) chaseSpeed *= FARMER_CORNER_BOOST;
    f.speed = chaseSpeed * dir;
    f.x += f.speed * dt;
    f.lastSeenX = turkey.x;
    if (!canSee) {
      // Lost sight: go search where the turkey was last seen.
      f.state = 'search';
      f.searchLeft = 2.2;
    }
  } else if (f.state === 'search') {
    const target = f.lastSeenX - 40;
    const dir = target > f.x ? 1 : -1;
    f.speed = baseSpeed * 0.6 * dir;
    f.x += f.speed * dt;
    f.searchLeft -= dt;
    if (canSee) {
      f.state = 'chase';
      f.spotted = true;
      audio.alarm();
    } else if (f.searchLeft <= 0 || Math.abs(f.x - target) < 12) {
      f.state = 'return';
    }
  } else { // return
    const dir = f.patrolAnchor > f.x ? 1 : -1;
    f.speed = baseSpeed * 0.55 * dir;
    f.x += f.speed * dt;
    if (Math.abs(f.x - f.patrolAnchor) < 10) {
      f.state = 'patrol';
      f.patrolDir = 1;
    }
    if (canSee) {
      f.state = 'chase';
      f.spotted = true;
      audio.alarm();
    }
  }

  // The farmer never runs past the turkey's screen position by much:
  // he catches the turkey instead of overtaking it.
  if (f.x > turkey.x + 40) f.x = turkey.x + 40;
  if (f.x < 20) f.x = 20;

  f.walkCycle += dt * (4 + Math.abs(f.speed) / 40);
  f.y = 600 - f.h;

  if (gap < FARMER_CATCH_PX && !turkey.hidden && turkey.invulnLeft <= 0) {
    return 'caught';
  }
  return null;
}

// After hurting the turkey, the farmer stumbles back so the escape stays fair.
export function farmerKnockback(f) {
  f.x -= 260;
  if (f.x < 20) f.x = 20;
  f.state = 'search';
  f.searchLeft = 1.4;
}
