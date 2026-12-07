// The screenshot scenes behind ?shot=start|play|lit|end. Each one reaches its frame by
// playing the real rules — start is the fresh game, play has opened the trunk, lit has lit
// the lantern, and end has won — so every frame is what a short game really looks like.
import { LINES, SCREEN_PLAY, SCREEN_WON } from './state.js';

/**
 * Set `game` to the named scene (start, play, lit or end; any other name is start) and return
 * the screen to draw.
 */
export function stageShot(name, game) {
  const state = game.state;
  game.reset();
  if (name === 'play') {
    game.start();
    game.useHotspot('trunk');
    state.hover = 'lantern';
    state.selected = 'lantern';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'lit') {
    game.start();
    game.useHotspot('trunk');
    game.useHotspot('lantern');
    state.glow = 1;
    state.hover = 'window';
    state.selected = 'window';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    game.start();
    game.useHotspot('trunk');
    game.useHotspot('lantern');
    game.useHotspot('window');
    state.glow = 1;
    state.dialogue = LINES.win;
    return { screen: SCREEN_WON };
  }
  game.start();
  state.hover = 'trunk';
  state.selected = 'trunk';
  return { screen: SCREEN_PLAY };
}
