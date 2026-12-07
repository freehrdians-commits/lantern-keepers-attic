// Mouse and keyboard input for a point-and-click game. Hovering a hotspot highlights it;
// clicking one uses it. Keys 1/2/3 select a hotspot and Enter uses it, Tab cycles through
// them, and R restarts after a win. One-shot presses are queued as bit flags and taken once
// by the loop, so a press between two frames is never lost and never counted twice.
import { SCENE } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_CYCLE = 4;

const CONFIRM = new Set(['Space', 'Enter']);
const CYCLE = new Set(['Tab']);
const RESTART = new Set(['KeyR']);

/** Convert a pointer event's client position into playfield coordinates. */
export function toField(event, canvas, view) {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const px = (event.clientX - rect.left) * ratio;
  const py = (event.clientY - rect.top) * ratio;
  return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
}

export function hotspotAt(point) {
  for (const spot of SCENE.hotspots) {
    if (point.x >= spot.x - 8 && point.x <= spot.x + spot.w + 8 && point.y >= spot.y - 8 && point.y <= spot.y + spot.h + 8) return spot.id;
  }
  return null;
}

export function createInput(canvas, view, game) {
  let actions = 0;
  let selectedIndex = -1;

  function selectHotspot(index) {
    const spots = SCENE.hotspots;
    selectedIndex = ((index % spots.length) + spots.length) % spots.length;
    game.state.selected = spots[selectedIndex].id;
  }

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (CYCLE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CYCLE;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      selectHotspot(Number(event.code.slice(-1)) - 1);
    } else return;
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    game.state.hover = null;
  });

  canvas.addEventListener('pointermove', (event) => {
    game.state.hover = hotspotAt(toField(event, canvas, view));
    canvas.style.cursor = game.state.hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (event) => {
    const id = hotspotAt(toField(event, canvas, view));
    if (id) {
      game.state.selected = id;
      selectedIndex = SCENE.hotspots.findIndex((s) => s.id === id);
      actions |= ACTION_CONFIRM;
    } else {
      actions |= ACTION_CONFIRM;
    }
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    selectNext() {
      selectHotspot(selectedIndex + 1);
    },
    selectedId() {
      return selectedIndex < 0 ? null : SCENE.hotspots[selectedIndex].id;
    },
  };
}
