// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, floorY: 560 };

// Layout of the painted attic scene, in playfield pixels.
export const SCENE = {
  // The three clickable hotspots: name, rect, and the keyboard key that selects them.
  hotspots: [
    { id: 'trunk', name: 'Old Trunk', key: '1', x: 120, y: 400, w: 230, h: 160 },
    { id: 'lantern', name: 'Brass Lantern', key: '2', x: 590, y: 330, w: 110, h: 130 },
    { id: 'window', name: 'Shuttered Window', key: '3', x: 900, y: 130, w: 260, h: 220 },
  ],
  // Where Mira, the lantern keeper, stands.
  mira: { x: 470, y: 300 },
  // The table the lantern sits on.
  table: { x: 560, y: 460, w: 170, h: 100 },
};

// The dialogue box and the inventory strip along the bottom of the screen.
export const DIALOGUE = { x: 60, y: 576, w: 1160, h: 64 };
export const INVENTORY = { x: 60, y: 648, w: 1160, h: 60, slot: 56, gap: 12 };

export const PALETTE = {
  backdrop: '#14101c',
  wall: '#4a3428',
  wallDark: '#3a281e',
  beam: '#2e1f16',
  floor: '#6b4a2f',
  floorDark: '#5a3d26',
  rug: '#7a2e3a',
  rugTrim: '#c9a227',
  trunk: '#5d3a1e',
  trunkTrim: '#c9a227',
  brass: '#d9a441',
  brassDark: '#9c7426',
  glass: '#ffe9a8',
  flame: '#ffb347',
  flameCore: '#fff3c4',
  night: '#1c2340',
  star: '#fff6c9',
  moon: '#f4ead0',
  miraCoat: '#3f6fb5',
  miraHair: '#2b1d12',
  miraSkin: '#f2c9a0',
  panel: '#241a12',
  panelEdge: '#c9a227',
  text: '#f5ead2',
  muted: '#b8a888',
  highlight: '#ffd76a',
  win: '#ffe9a8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** How long, in seconds, the lantern's glow takes to fade in once it is lit. */
export const GLOW_TIME = 1.2;

/** Where the win is kept between visits (this browser only). */
export const BEST_KEY = 'lantern-attic.wins';
