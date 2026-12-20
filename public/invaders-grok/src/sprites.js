/**
 * Pixel-art sprites as arrays of strings.
 * 'X' = filled pixel, ' ' = empty.
 * Each cell is drawn as a 3×3 rectangle.
 */

const PX = 3;

/** Squid — top two rows (type A) */
export const ALIEN_A = [
  // frame 0
  [
    '    XX    ',
    '   XXXX   ',
    '  XXXXXX  ',
    ' XX XX XX ',
    'XXXXXXXXXX',
    'X XXXXXX X',
    'X X    X X',
    '   XX XX  ',
  ],
  // frame 1
  [
    '    XX    ',
    '   XXXX   ',
    '  XXXXXX  ',
    ' XX XX XX ',
    'XXXXXXXXXX',
    '  X XXXX X',
    '  X    X  ',
    ' X      X ',
  ],
];

/** Crab — middle two rows (type B) */
export const ALIEN_B = [
  [
    '  X    X  ',
    '   X  X   ',
    '  XXXXXX  ',
    ' XX XX XX ',
    'XXXXXXXXXX',
    'X XXXXXX X',
    'X X    X X',
    '  XX  XX  ',
  ],
  [
    '  X    X  ',
    ' X X  X X ',
    ' X XXXX X ',
    ' XXXXXXXX ',
    'XXXXXXXXXX',
    '  XXXXXX  ',
    '  X    X  ',
    ' X      X ',
  ],
];

/** Octopus — bottom row (type C) */
export const ALIEN_C = [
  [
    '   XXXX   ',
    ' XXXXXXXX ',
    'XXXXXXXXXX',
    'XXX XX XXX',
    'XXXXXXXXXX',
    '  XX  XX  ',
    ' XX XX XX ',
    'XX      XX',
  ],
  [
    '   XXXX   ',
    ' XXXXXXXX ',
    'XXXXXXXXXX',
    'XXX XX XXX',
    'XXXXXXXXXX',
    '  XX  XX  ',
    ' XX    XX ',
    '  XX  XX  ',
  ],
];

/** Player cannon */
export const PLAYER_SPRITE = [
  '      X      ',
  '     XXX     ',
  '     XXX     ',
  ' XXXXXXXXXXX ',
  'XXXXXXXXXXXXX',
  'XXXXXXXXXXXXX',
  'XXXXXXXXXXXXX',
];

/** UFO / mystery ship */
export const UFO_SPRITE = [
  '     XXXXXX     ',
  '   XXXXXXXXXX   ',
  '  XXXXXXXXXXXX  ',
  ' XX XX XX XX XX ',
  'XXXXXXXXXXXXXXXX',
  '  XXX  XX  XXX  ',
  '   X        X   ',
];

/** Small explosion (alien) */
export const EXPLOSION_SPRITE = [
  '  X  X  X  ',
  ' X X X X X ',
  '  XXXXXXX  ',
  ' XX X X XX ',
  '  XXXXXXX  ',
  ' X X X X X ',
  '  X  X  X  ',
];

/**
 * Draw a sprite centered in the given bounding box.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x  entity left
 * @param {number} y  entity top
 * @param {number} w  entity width
 * @param {number} h  entity height
 * @param {string[]} pixels  rows of 'X' / ' '
 * @param {string} color
 */
export function drawSprite(ctx, x, y, w, h, pixels, color) {
  const rows = pixels.length;
  const cols = pixels[0].length;
  const spriteW = cols * PX;
  const spriteH = rows * PX;
  const ox = x + (w - spriteW) / 2;
  const oy = y + (h - spriteH) / 2;

  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    const row = pixels[r];
    for (let c = 0; c < cols; c++) {
      if (row[c] === 'X') {
        ctx.fillRect(ox + c * PX, oy + r * PX, PX, PX);
      }
    }
  }
}
