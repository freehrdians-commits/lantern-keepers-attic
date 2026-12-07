// Drawing only: the game's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop colour.
// Everything is painted with canvas shapes — the attic, Mira, the hotspots, the dialogue box
// and the inventory strip — so the game needs no image files and no network request.
import { DIALOGUE, FIELD, FONT, INVENTORY, PALETTE, SCENE, UI_FONT } from './config.js';
import { ITEMS, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './state.js';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font ?? FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font ?? FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function wrap(value, maxWidth, size, font) {
    context.font = `${size}px ${font ?? FONT}`;
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line === '' ? word : `${line} ${word}`;
      if (context.measureText(next).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  // ---- the painted attic ----

  function drawRoom(state) {
    // Walls, slanted roof beams and floorboards.
    context.fillStyle = PALETTE.wall;
    context.fillRect(0, 0, FIELD.width, SCENE.table.y + 100);
    context.fillStyle = PALETTE.wallDark;
    context.fillRect(0, 0, FIELD.width, 26);
    context.fillStyle = PALETTE.beam;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(180, 0);
    context.lineTo(60, 300);
    context.lineTo(0, 300);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(FIELD.width, 0);
    context.lineTo(FIELD.width - 180, 0);
    context.lineTo(FIELD.width - 60, 300);
    context.lineTo(FIELD.width, 300);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, SCENE.table.y + 100, FIELD.width, FIELD.height - SCENE.table.y - 100);
    context.fillStyle = PALETTE.floorDark;
    for (let y = SCENE.table.y + 128; y < FIELD.height; y += 28) context.fillRect(0, y, FIELD.width, 3);
    // A round braided rug under the table.
    context.fillStyle = PALETTE.rug;
    context.beginPath();
    context.ellipse(640, 600, 330, 42, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.rugTrim;
    context.lineWidth = 4;
    context.beginPath();
    context.ellipse(640, 600, 300, 34, 0, 0, Math.PI * 2);
    context.stroke();
    // Cobwebs in the corners and dust motes drifting in the dark.
    context.strokeStyle = 'rgba(240, 230, 210, 0.35)';
    context.lineWidth = 1.5;
    for (const [cx, cy] of [[40, 40], [1240, 40]]) {
      for (let i = 0; i < 4; i += 1) {
        context.beginPath();
        context.moveTo(cx, cy);
        context.lineTo(cx + (cx < 640 ? 70 : -70) * Math.cos(i * 0.5), cy + 70 * Math.sin(i * 0.5));
        context.stroke();
      }
    }
    context.fillStyle = 'rgba(255, 240, 200, 0.5)';
    const motes = [[300, 200], [520, 150], [760, 240], [980, 180], [420, 320], [1080, 300]];
    for (const [mx, my] of motes) {
      context.beginPath();
      context.arc(mx, my, 2, 0, Math.PI * 2);
      context.fill();
    }
    // A faded portrait of Grandma on the wall.
    context.fillStyle = '#8a6a3f';
    context.fillRect(700, 90, 110, 140);
    context.fillStyle = '#d9b98a';
    context.fillRect(708, 98, 94, 124);
    context.fillStyle = '#5a4632';
    context.beginPath();
    context.arc(755, 150, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#7a5a8a';
    context.fillRect(725, 172, 60, 50);
    text('Grandma', 755, 250, 15, PALETTE.muted, 'center', UI_FONT);
  }

  function drawTrunk(state) {
    const spot = SCENE.hotspots[0];
    const open = state.trunkOpen;
    context.fillStyle = PALETTE.trunk;
    roundRect(spot.x, spot.y + (open ? 26 : 0), spot.w, spot.h - (open ? 26 : 0), 10);
    context.fill();
    // Lid: closed it caps the chest; open it leans back.
    context.fillStyle = '#6e4522';
    if (open) {
      context.save();
      context.translate(spot.x + 8, spot.y + 26);
      context.rotate(-0.5);
      roundRect(0, -44, spot.w - 16, 44, 10);
      context.fill();
      context.restore();
      // Inside: a grey flint glinting on old letters.
      context.fillStyle = '#3a2a1a';
      context.fillRect(spot.x + 16, spot.y + 30, spot.w - 32, 40);
      context.fillStyle = '#9aa0a8';
      context.beginPath();
      context.moveTo(spot.x + 100, spot.y + 44);
      context.lineTo(spot.x + 128, spot.y + 34);
      context.lineTo(spot.x + 142, spot.y + 56);
      context.lineTo(spot.x + 112, spot.y + 64);
      context.closePath();
      context.fill();
    } else {
      roundRect(spot.x, spot.y - 34, spot.w, 52, 12);
      context.fill();
    }
    context.fillStyle = PALETTE.trunkTrim;
    context.fillRect(spot.x + 8, spot.y + 52, spot.w - 16, 6);
    context.fillRect(spot.x + 8, spot.y + 118, spot.w - 16, 6);
    // Brass lock (or its empty hasp once opened).
    context.fillStyle = PALETTE.brass;
    if (open) {
      context.fillRect(spot.x + spot.w / 2 - 8, spot.y + 30, 16, 12);
    } else {
      roundRect(spot.x + spot.w / 2 - 14, spot.y + 6, 28, 34, 6);
      context.fill();
      context.fillStyle = '#241a12';
      context.beginPath();
      context.arc(spot.x + spot.w / 2, spot.y + 26, 5, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawTableAndLantern(state) {
    const table = SCENE.table;
    const spot = SCENE.hotspots[1];
    context.fillStyle = '#4a2e1a';
    context.fillRect(table.x, table.y, table.w, 14);
    context.fillRect(table.x + 10, table.y + 14, 12, table.h - 14);
    context.fillRect(table.x + table.w - 22, table.y + 14, 12, table.h - 14);
    // The brass lantern, glowing once lit.
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + 70;
    if (state.lit) {
      const glow = context.createRadialGradient(cx, cy, 10, cx, cy, 260 * state.glow + 40);
      glow.addColorStop(0, `rgba(255, 190, 90, ${0.55 * state.glow})`);
      glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(cx - 34, spot.y + 108, 68, 10);
    context.fillStyle = PALETTE.brass;
    context.fillRect(cx - 30, spot.y + 22, 60, 88);
    context.fillStyle = state.lit ? PALETTE.glass : '#5a4a30';
    context.fillRect(cx - 22, spot.y + 32, 44, 66);
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(cx - 30, spot.y + 12, 60, 12);
    context.beginPath();
    context.arc(cx, spot.y + 12, 14, Math.PI, 0);
    context.fill();
    if (state.lit) {
      context.fillStyle = PALETTE.flame;
      context.beginPath();
      context.ellipse(cx, spot.y + 62, 9, 18, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = PALETTE.flameCore;
      context.beginPath();
      context.ellipse(cx, spot.y + 66, 4, 9, 0, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawWindow(state) {
    const spot = SCENE.hotspots[2];
    const open = state.won;
    // Night sky, moon and stars behind the shutters.
    context.fillStyle = PALETTE.night;
    context.fillRect(spot.x, spot.y, spot.w, spot.h);
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(spot.x + 190, spot.y + 56, 30, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.star;
    const stars = [[40, 40], [90, 90], [130, 30], [180, 120], [60, 150], [220, 60], [150, 170]];
    for (const [sx, sy] of stars) {
      context.beginPath();
      context.arc(spot.x + sx, spot.y + sy, 2.5, 0, Math.PI * 2);
      context.fill();
    }
    if (open) {
      // The Star Map, pinned where the shutters hid it.
      context.fillStyle = '#f2e3b8';
      context.save();
      context.translate(spot.x + 130, spot.y + 110);
      context.rotate(-0.06);
      context.fillRect(-70, -52, 140, 104);
      context.strokeStyle = '#8a6a3f';
      context.lineWidth = 2;
      context.strokeRect(-70, -52, 140, 104);
      context.strokeStyle = '#3f6fb5';
      context.beginPath();
      context.moveTo(-50, 30);
      context.quadraticCurveTo(0, -40, 50, -20);
      context.stroke();
      context.fillStyle = '#c0392b';
      context.beginPath();
      context.arc(50, -20, 6, 0, Math.PI * 2);
      context.fill();
      context.restore();
      text('STAR MAP', spot.x + 130, spot.y + 196, 15, PALETTE.muted, 'center', UI_FONT);
    }
    // Shutters: closed they cover the window; open they fold to the sides.
    context.fillStyle = '#5d3a1e';
    if (open) {
      context.fillRect(spot.x - 34, spot.y - 6, 34, spot.h + 12);
      context.fillRect(spot.x + spot.w, spot.y - 6, 34, spot.h + 12);
    } else {
      context.fillRect(spot.x, spot.y, spot.w / 2 - 3, spot.h);
      context.fillRect(spot.x + spot.w / 2 + 3, spot.y, spot.w / 2 - 3, spot.h);
      context.fillStyle = '#4a2e1a';
      for (let y = spot.y + 24; y < spot.y + spot.h; y += 26) {
        context.fillRect(spot.x + 8, y, spot.w / 2 - 19, 4);
        context.fillRect(spot.x + spot.w / 2 + 11, y, spot.w / 2 - 19, 4);
      }
      context.fillStyle = PALETTE.brass;
      context.beginPath();
      context.arc(spot.x + spot.w / 2, spot.y + spot.h / 2, 8, 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = PALETTE.beam;
    context.lineWidth = 8;
    context.strokeRect(spot.x, spot.y, spot.w, spot.h);
  }

  // ---- Mira, the lantern keeper ----

  function drawMira(state) {
    const { x, y } = SCENE.mira;
    const bob = state.screen === SCREEN_PLAY ? Math.sin(Date.now() / 600) * 2 : 0;
    // Shadow.
    context.fillStyle = 'rgba(0, 0, 0, 0.35)';
    context.beginPath();
    context.ellipse(x + 40, y + 168, 46, 10, 0, 0, Math.PI * 2);
    context.fill();
    // Long coat.
    context.fillStyle = PALETTE.miraCoat;
    context.beginPath();
    context.moveTo(x + 12, y + 78);
    context.lineTo(x + 68, y + 78);
    context.lineTo(x + 82, y + 168);
    context.lineTo(x - 2, y + 168);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.brass;
    context.fillRect(x + 36, y + 78, 8, 90);
    // Head and hair.
    context.fillStyle = PALETTE.miraSkin;
    context.beginPath();
    context.arc(x + 40, y + 46 + bob, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.miraHair;
    context.beginPath();
    context.arc(x + 40, y + 40 + bob, 27, Math.PI, 0);
    context.fill();
    context.fillRect(x + 13, y + 38 + bob, 10, 46);
    context.fillRect(x + 57, y + 38 + bob, 10, 46);
    // Eyes and a small smile.
    context.fillStyle = '#241a12';
    context.beginPath();
    context.arc(x + 30, y + 48 + bob, 2.5, 0, Math.PI * 2);
    context.arc(x + 50, y + 48 + bob, 2.5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#8a4a3a';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x + 40, y + 58 + bob, 7, 0.2, Math.PI - 0.2);
    context.stroke();
    // A little lantern in her hand, unlit until the brass one burns.
    context.fillStyle = state.lit ? PALETTE.flame : '#8a7a5a';
    context.beginPath();
    context.arc(x + 88, y + 110 + bob, 7, 0, Math.PI * 2);
    context.fill();
    text('Mira', x + 40, y + 196, 16, PALETTE.text, 'center', UI_FONT);
  }

  // ---- hotspots, dialogue and inventory ----

  function drawHotspots(state) {
    for (const spot of SCENE.hotspots) {
      const active = state.hover === spot.id || state.selected === spot.id;
      const done = (spot.id === 'trunk' && state.trunkOpen) || (spot.id === 'lantern' && state.lit) || (spot.id === 'window' && state.won);
      context.strokeStyle = active ? PALETTE.highlight : done ? 'rgba(255, 215, 106, 0.45)' : 'rgba(255, 215, 106, 0.75)';
      context.lineWidth = active ? 4 : 2.5;
      context.setLineDash(active ? [] : [10, 7]);
      roundRect(spot.x - 8, spot.y - 8, spot.w + 16, spot.h + 16, 12);
      context.stroke();
      context.setLineDash([]);
      // Label chip above the hotspot.
      const label = `${spot.key}. ${spot.name}${done ? ' ✓' : ''}`;
      context.font = `600 17px ${UI_FONT}`;
      const w = context.measureText(label).width + 22;
      const lx = spot.x + spot.w / 2 - w / 2;
      const ly = spot.y - 38;
      context.fillStyle = 'rgba(20, 14, 10, 0.85)';
      roundRect(lx, ly, w, 28, 14);
      context.fill();
      context.strokeStyle = PALETTE.highlight;
      context.lineWidth = 1.5;
      roundRect(lx, ly, w, 28, 14);
      context.stroke();
      text(label, lx + w / 2, ly + 20, 17, PALETTE.highlight, 'center', UI_FONT);
    }
  }

  function drawDialogue(state) {
    context.fillStyle = PALETTE.panel;
    roundRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 10);
    context.stroke();
    const lines = wrap(state.dialogue, DIALOGUE.w - 40, 20, FONT);
    lines.slice(0, 2).forEach((line, i) => text(line, DIALOGUE.x + 20, DIALOGUE.y + 28 + i * 24, 20, PALETTE.text, 'left', FONT));
    text('Click a hotspot, or press 1 / 2 / 3 then Enter', DIALOGUE.x + DIALOGUE.w - 20, DIALOGUE.y + DIALOGUE.h - 10, 13, PALETTE.muted, 'right', UI_FONT);
  }

  function drawItemIcon(item, x, y, size) {
    const cx = x + size / 2;
    const cy = y + size / 2;
    if (item === 'key') {
      context.strokeStyle = PALETTE.brass;
      context.lineWidth = 4;
      context.beginPath();
      context.arc(cx - 6, cy - 4, 9, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(cx + 2, cy + 3);
      context.lineTo(cx + 14, cy + 14);
      context.stroke();
      context.beginPath();
      context.moveTo(cx + 9, cy + 9);
      context.lineTo(cx + 9, cy + 16);
      context.moveTo(cx + 14, cy + 13);
      context.lineTo(cx + 14, cy + 19);
      context.stroke();
    } else if (item === 'candle') {
      context.fillStyle = '#f2ead8';
      context.fillRect(cx - 5, cy - 12, 10, 26);
      context.fillStyle = PALETTE.flame;
      context.beginPath();
      context.ellipse(cx, cy - 16, 3.5, 6, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = PALETTE.brass;
      context.fillRect(cx - 8, cy + 14, 16, 5);
    } else if (item === 'flint') {
      context.fillStyle = '#9aa0a8';
      context.beginPath();
      context.moveTo(cx - 12, cy + 6);
      context.lineTo(cx - 2, cy - 12);
      context.lineTo(cx + 12, cy - 6);
      context.lineTo(cx + 6, cy + 12);
      context.closePath();
      context.fill();
      context.fillStyle = 'rgba(255,255,255,0.5)';
      context.beginPath();
      context.moveTo(cx - 6, cy - 2);
      context.lineTo(cx, cy - 8);
      context.lineTo(cx + 4, cy - 2);
      context.closePath();
      context.fill();
    } else if (item === 'map') {
      context.fillStyle = '#f2e3b8';
      context.save();
      context.translate(cx, cy);
      context.rotate(-0.15);
      context.fillRect(-14, -10, 28, 20);
      context.strokeStyle = '#3f6fb5';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-10, 6);
      context.quadraticCurveTo(0, -8, 10, -4);
      context.stroke();
      context.fillStyle = '#c0392b';
      context.beginPath();
      context.arc(10, -4, 2.5, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function drawInventory(state) {
    context.fillStyle = PALETTE.panel;
    roundRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 10);
    context.stroke();
    text('Inventory', INVENTORY.x + 18, INVENTORY.y + 38, 18, PALETTE.text, 'left', UI_FONT);
    state.inventory.forEach((item, i) => {
      const sx = INVENTORY.x + 130 + i * (INVENTORY.slot + INVENTORY.gap);
      const sy = INVENTORY.y + 4;
      const isSelected = state.selected === item;
      context.fillStyle = isSelected ? 'rgba(255, 215, 106, 0.25)' : 'rgba(255, 255, 255, 0.07)';
      roundRect(sx, sy, INVENTORY.slot, INVENTORY.slot - 4, 8);
      context.fill();
      context.strokeStyle = isSelected ? PALETTE.highlight : 'rgba(255, 215, 106, 0.4)';
      context.lineWidth = isSelected ? 2.5 : 1.5;
      roundRect(sx, sy, INVENTORY.slot, INVENTORY.slot - 4, 8);
      context.stroke();
      drawItemIcon(item, sx + 9, sy, INVENTORY.slot - 22);
      text(ITEMS[item].name, sx + INVENTORY.slot / 2, sy + INVENTORY.slot - 7, 10, PALETTE.muted, 'center', UI_FONT);
    });
    const hint = state.won ? 'The Star Map is yours!' : state.lit ? 'The window shutters wait…' : state.trunkOpen ? 'Light the lantern with the flint.' : 'The old trunk is locked.';
    text(hint, INVENTORY.x + INVENTORY.w - 18, INVENTORY.y + 38, 15, PALETTE.muted, 'right', UI_FONT);
  }

  // ---- screens ----

  function drawTitle(state) {
    drawScene(state);
    context.fillStyle = 'rgba(10, 7, 14, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('THE LANTERN', 640, 220, 64, PALETTE.win, 'center', FONT);
    text('KEEPER’S ATTIC', 640, 292, 64, PALETTE.win, 'center', FONT);
    text('A point-and-click adventure in one room', 640, 340, 22, PALETTE.text, 'center', UI_FONT);
    const lines = wrap('Mira has come home to her grandmother’s attic to find the Star Map — the map to the Lantern Festival. The trunk is locked, the lantern is cold, and the window shutters are shut. Click what glows, or press 1, 2, 3.', 720, 18, UI_FONT);
    lines.forEach((line, i) => text(line, 640, 396 + i * 26, 18, PALETTE.muted, 'center', UI_FONT));
    context.fillStyle = PALETTE.brass;
    roundRect(500, 500, 280, 56, 28);
    context.fill();
    text('Click or press Enter to begin', 640, 536, 20, '#241a12', 'center', UI_FONT);
    text(`Maps found: ${state.wins}`, 640, 600, 15, PALETTE.muted, 'center', UI_FONT);
  }

  function drawWon(state) {
    drawScene(state);
    context.fillStyle = 'rgba(10, 7, 14, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('✦ THE STAR MAP IS YOURS ✦', 640, 250, 44, PALETTE.win, 'center', FONT);
    text('Mira found the map behind the shutters — the Lantern Festival awaits!', 640, 300, 20, PALETTE.text, 'center', UI_FONT);
    text(`Solved in ${state.moves} moves. Press R to play again.`, 640, 340, 18, PALETTE.muted, 'center', UI_FONT);
    context.fillStyle = PALETTE.brass;
    roundRect(500, 380, 280, 56, 28);
    context.fill();
    text('Play again (R)', 640, 416, 20, '#241a12', 'center', UI_FONT);
  }

  function drawScene(state) {
    drawRoom(state);
    drawTrunk(state);
    drawTableAndLantern(state);
    drawWindow(state);
    drawMira(state);
    if (state.screen === SCREEN_PLAY || state.screen === SCREEN_WON) drawHotspots(state);
    drawDialogue(state);
    drawInventory(state);
  }

  function draw(state) {
    resize();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    else if (state.screen === SCREEN_WON) drawWon(state);
    else drawScene(state);
  }

  return { draw, view };
}
