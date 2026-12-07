// Boot and the one loop: input is read every frame, the lantern glow eases, and the renderer
// paints what is there. The game moves between three screens: title, play and won.
//
// ?shot=start|play|lit|end stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { createGame, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './state.js';
import { ACTION_CONFIRM, ACTION_CYCLE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const renderer = createRenderer(canvas);

/** A tiny chime, made with WebAudio on the player's own gesture — no sound files. */
let audio = null;
function chime(win) {
  try {
    audio = audio ?? new (window.AudioContext || window.webkitAudioContext)();
    const now = audio.currentTime;
    const notes = win ? [523.25, 659.25, 783.99] : [660, 880];
    notes.forEach((freq, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.4);
      osc.connect(gain).connect(audio.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.45);
    });
  } catch {
    // Sound is a garnish: a browser without audio still plays the game.
  }
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.view, game);
  let last = performance.now();

  function startGame() {
    game.start();
    announce('Playing. Find the Star Map: the trunk, the lantern, the window.');
  }

  function useSelected() {
    const id = input.selectedId() ?? game.state.hover;
    if (!id) return;
    const before = game.state.dialogue;
    const changed = game.useHotspot(id);
    if (changed) chime(game.state.won);
    if (game.state.dialogue !== before) announce(game.state.dialogue);
    if (game.state.won) announce(`You found the Star Map in ${game.state.moves} moves. Press R to play again.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    const actions = input.takeActions();
    const screen = game.state.screen;
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_WON) {
        game.reset();
        startGame();
      } else useSelected();
    }
    if (actions & ACTION_CYCLE && screen === SCREEN_PLAY) {
      input.selectNext();
      const id = input.selectedId();
      if (id) announce(`Selected ${id}. Press Enter to use it.`);
    }
    if (actions & ACTION_RESTART && screen === SCREEN_WON) {
      game.reset();
      startGame();
    }
    game.step(dt);
    renderer.draw(game.state);
  }

  announce('The Lantern Keeper’s Attic. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
