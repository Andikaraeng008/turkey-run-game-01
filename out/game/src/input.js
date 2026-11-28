// input.js — keyboard + mouse input for Turkey Run.
// One job: track keys and clicks, expose a clean query API. No game logic.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered keys, consumed once per frame
  let click = null; // {x, y} in canvas pixels, consumed once per frame
  let anyKey = false;

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'jump', KeyH: 'hide', KeyM: 'mute', Enter: 'enter',
  };

  function onKeyDown(e) {
    const action = KEYMAP[e.code];
    if (action) {
      e.preventDefault();
      if (!keys.has(action)) pressed.add(action);
      keys.add(action);
      anyKey = true;
    }
  }
  function onKeyUp(e) {
    const action = KEYMAP[e.code];
    if (action) keys.delete(action);
  }
  function onMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    click = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
    anyKey = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    down(action) { return keys.has(action); },
    wasPressed(action) { return pressed.has(action); },
    takeClick() { const c = click; click = null; return c; },
    takeAnyKey() { const v = anyKey; anyKey = false; return v; },
    // Call at the end of each frame: edge triggers live for exactly one frame.
    endFrame() { pressed.clear(); },
  };
}

// Point-in-rectangle helper for on-canvas buttons.
export function hitButton(click, rect) {
  if (!click || !rect) return false;
  return click.x >= rect.x && click.x <= rect.x + rect.w
    && click.y >= rect.y && click.y <= rect.y + rect.h;
}
