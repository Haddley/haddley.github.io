/** Canvas */
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

/** Alien formation */
export const ALIEN_ROWS = 5;
export const ALIEN_COLS = 10;
export const ALIEN_WIDTH = 36;
export const ALIEN_HEIGHT = 24;
export const ALIEN_GAP_X = 16;
export const ALIEN_GAP_Y = 16;
export const ALIEN_START_X = 80;
export const ALIEN_START_Y = 80;
export const ALIEN_SPEED_X = 1;       // base px per frame-equivalent (scaled by dt)
export const ALIEN_SPEED_Y = 10;      // drop distance on wall hit
export const ALIEN_MAX_SPEED = 8;
export const ALIEN_SHOOT_INTERVAL = 1500; // ms
export const MAX_WAVE_DESCENT = 3;    // rows of extra descent per wave (cap)

/** Score values by type: squid / crab / octopus */
export const ALIEN_SCORES = {
  squid: 30,   // rows 0–1
  crab: 20,    // rows 2–3
  octopus: 10, // row 4
};

/** Player */
export const PLAYER_WIDTH = 42;
export const PLAYER_HEIGHT = 24;
export const PLAYER_SPEED = 0.3; // px per ms
export const PLAYER_Y = CANVAS_HEIGHT - 60;
export const LIVES = 3;
export const RESPAWN_DELAY = 1500;
export const INVULNERABLE_DURATION = 2000;

/** Bullets */
export const BULLET_WIDTH = 3;
export const BULLET_HEIGHT = 12;
export const BULLET_SPEED = 0.5; // px per ms (up)
export const ALIEN_BULLET_SPEED = 0.25; // px per ms (down)
export const ALIEN_BULLET_WIDTH = 4;
export const ALIEN_BULLET_HEIGHT = 12;

/** Shields */
export const SHIELD_COUNT = 4;
export const SHIELD_ROWS = 6;
export const SHIELD_COLS = 12;
export const SHIELD_BLOCK = 6; // px per block
export const SHIELD_Y = CANVAS_HEIGHT - 160;

/** UFO */
export const UFO_WIDTH = 48;
export const UFO_HEIGHT = 21;
export const UFO_SPEED = 0.12; // px per ms
export const UFO_Y = 40;
export const UFO_MIN_INTERVAL = 15000;
export const UFO_MAX_INTERVAL = 25000;
export const UFO_SCORES = [50, 100, 150, 200, 300];

/** Wave */
export const WAVE_TRANSITION_MS = 1500;

/** Ground line — aliens reaching this end the game */
export const GROUND_Y = PLAYER_Y - 10;

/** Colors */
export const COLOR_BG = '#000000';
export const COLOR_PLAYER = '#00FF66';
export const COLOR_ALIEN_SQUID = '#FFFFFF';
export const COLOR_ALIEN_CRAB = '#00FFFF';
export const COLOR_ALIEN_OCTOPUS = '#FF66FF';
export const COLOR_BULLET = '#FFFFFF';
export const COLOR_ALIEN_BULLET = '#FFAA00';
export const COLOR_SHIELD = '#00FF66';
export const COLOR_UFO = '#FF4444';
export const COLOR_EXPLOSION = '#FFFF00';
export const COLOR_HUD = '#FFFFFF';
