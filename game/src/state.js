// The game's rules and state, with no drawing and no browser in it: Mira's inventory, the
// three hotspots, the dialogue line, and the little puzzle chain that wins the game:
//   brass key opens the old trunk -> a flint inside
//   flint + stub candle light the brass lantern -> the attic brightens
//   lit lantern lets Mira open the shuttered window -> the Star Map is found, game won.
// state.won, state.lit, state.trunkOpen and the inventory are the whole truth; the renderer
// only paints them.

export const ITEM_KEY = 'key';
export const ITEM_CANDLE = 'candle';
export const ITEM_FLINT = 'flint';
export const ITEM_MAP = 'map';

export const ITEMS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', blurb: 'Grandma’s brass key. It fits the old trunk.' },
  [ITEM_CANDLE]: { id: ITEM_CANDLE, name: 'Stub Candle', blurb: 'A short candle, saved for a dark attic.' },
  [ITEM_FLINT]: { id: ITEM_FLINT, name: 'Flint', blurb: 'A grey flint. It strikes sparks.' },
  [ITEM_MAP]: { id: ITEM_MAP, name: 'Star Map', blurb: 'The map to the Lantern Festival, at last!' },
};

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';

/** The opening dialogue, and what Mira says the first time each thing happens. */
export const LINES = {
  intro: 'Mira: “Grandma’s attic… the trunk is locked, but I brought her brass key.”',
  trunkLocked: 'Mira: “Locked tight. The brass key should fit this old lock.”',
  trunkOpen: 'Mira: “A flint! Grandma always kept one in the trunk. Now I can light the lantern.”',
  trunkEmpty: 'Mira: “Nothing left in the trunk but dust and old letters.”',
  lanternDark: 'Mira: “The lantern is cold. I need a spark — a flint would do it.”',
  lanternLit: 'Mira: “There! Warm light at last. Something glints by the window…”',
  lanternDone: 'Mira: “The lantern burns steady and bright.”',
  windowDark: 'Mira: “Too dark to see the shutters’ latch. I need light first.”',
  windowOpen: 'Mira: “There it is — the Star Map, hidden behind the shutters all along!”',
  win: 'Mira: “The map to the Lantern Festival is mine. Grandma would be proud.”',
};

export function createGame() {
  const state = {
    screen: SCREEN_TITLE,
    // Mira starts with two objects, as the inventory strip shows from the first frame.
    inventory: [ITEM_KEY, ITEM_CANDLE],
    selected: null,
    hover: null,
    dialogue: LINES.intro,
    trunkOpen: false,
    lit: false,
    glow: 0,
    won: false,
    wins: 0,
    moves: 0,
  };

  function has(item) {
    return state.inventory.includes(item);
  }

  function give(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function take(item) {
    const at = state.inventory.indexOf(item);
    if (at >= 0) state.inventory.splice(at, 1);
  }

  /** Use a hotspot. Returns true when something changed, so the caller can play a sound. */
  function useHotspot(id) {
    if (state.screen !== SCREEN_PLAY || state.won) return false;
    state.moves += 1;
    if (id === 'trunk') {
      if (state.trunkOpen) {
        state.dialogue = LINES.trunkEmpty;
        return false;
      }
      if (!has(ITEM_KEY)) {
        state.dialogue = LINES.trunkLocked;
        return false;
      }
      state.trunkOpen = true;
      take(ITEM_KEY);
      give(ITEM_FLINT);
      state.dialogue = LINES.trunkOpen;
      return true;
    }
    if (id === 'lantern') {
      if (state.lit) {
        state.dialogue = LINES.lanternDone;
        return false;
      }
      if (!has(ITEM_FLINT)) {
        state.dialogue = LINES.lanternDark;
        return false;
      }
      state.lit = true;
      state.dialogue = LINES.lanternLit;
      return true;
    }
    if (id === 'window') {
      if (!state.lit) {
        state.dialogue = LINES.windowDark;
        return false;
      }
      state.won = true;
      state.screen = SCREEN_WON;
      state.wins += 1;
      give(ITEM_MAP);
      state.dialogue = LINES.win;
      return true;
    }
    return false;
  }

  function start() {
    state.screen = SCREEN_PLAY;
    state.dialogue = LINES.intro;
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.inventory = [ITEM_KEY, ITEM_CANDLE];
    state.selected = null;
    state.hover = null;
    state.dialogue = LINES.intro;
    state.trunkOpen = false;
    state.lit = false;
    state.glow = 0;
    state.won = false;
    state.moves = 0;
  }

  /** Advance the lantern glow (seconds since the last frame). */
  function step(dt) {
    if (state.lit && state.glow < 1) state.glow = Math.min(1, state.glow + dt / 1.2);
    if (!state.lit && state.glow > 0) state.glow = Math.max(0, state.glow - dt / 1.2);
  }

  return { state, has, give, take, useHotspot, start, reset, step };
}
