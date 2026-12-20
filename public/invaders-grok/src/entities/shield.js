import { Entity } from './entity.js';
import {
  SHIELD_ROWS, SHIELD_COLS, SHIELD_BLOCK, COLOR_SHIELD,
} from '../constants.js';

/**
 * Destructible shield: 6×12 block grid, each block SHIELD_BLOCK px.
 */
export class Shield extends Entity {
  /**
   * @param {number} x  left of shield
   * @param {number} y  top of shield
   */
  constructor(x, y) {
    const w = SHIELD_COLS * SHIELD_BLOCK;
    const h = SHIELD_ROWS * SHIELD_BLOCK;
    super(x, y, w, h);

    // Boolean grid — true = block present
    this.blocks = [];
    for (let r = 0; r < SHIELD_ROWS; r++) {
      const row = [];
      for (let c = 0; c < SHIELD_COLS; c++) {
        // Carve classic bunker silhouette: cut corners on top, arch underneath
        let present = true;
        // Top corners cut
        if (r === 0 && (c < 2 || c > SHIELD_COLS - 3)) present = false;
        if (r === 1 && (c < 1 || c > SHIELD_COLS - 2)) present = false;
        // Bottom arch (entrance)
        if (r >= SHIELD_ROWS - 2 && c >= 3 && c <= SHIELD_COLS - 4) present = false;
        if (r === SHIELD_ROWS - 3 && c >= 4 && c <= SHIELD_COLS - 5) present = false;
        row.push(present);
      }
      this.blocks.push(row);
    }
  }

  /**
   * Test bullet rect against blocks; erase any hit blocks.
   * @returns {boolean} true if any block was hit (bullet should die)
   */
  hitTest(x, y, w, h) {
    let hit = false;
    const left = Math.floor((x - this.x) / SHIELD_BLOCK);
    const right = Math.floor((x + w - this.x) / SHIELD_BLOCK);
    const top = Math.floor((y - this.y) / SHIELD_BLOCK);
    const bottom = Math.floor((y + h - this.y) / SHIELD_BLOCK);

    for (let r = top; r <= bottom; r++) {
      if (r < 0 || r >= SHIELD_ROWS) continue;
      for (let c = left; c <= right; c++) {
        if (c < 0 || c >= SHIELD_COLS) continue;
        if (this.blocks[r][c]) {
          this.blocks[r][c] = false;
          hit = true;
        }
      }
    }
    return hit;
  }

  /**
   * Erase all blocks covered by a rect (alien descent erosion).
   */
  eraseOverlap(x, y, w, h) {
    const left = Math.floor((x - this.x) / SHIELD_BLOCK);
    const right = Math.floor((x + w - 1 - this.x) / SHIELD_BLOCK);
    const top = Math.floor((y - this.y) / SHIELD_BLOCK);
    const bottom = Math.floor((y + h - 1 - this.y) / SHIELD_BLOCK);

    for (let r = top; r <= bottom; r++) {
      if (r < 0 || r >= SHIELD_ROWS) continue;
      for (let c = left; c <= right; c++) {
        if (c < 0 || c >= SHIELD_COLS) continue;
        this.blocks[r][c] = false;
      }
    }
  }

  update(_deltaTime) {}

  draw(ctx) {
    ctx.fillStyle = COLOR_SHIELD;
    for (let r = 0; r < SHIELD_ROWS; r++) {
      for (let c = 0; c < SHIELD_COLS; c++) {
        if (this.blocks[r][c]) {
          ctx.fillRect(
            this.x + c * SHIELD_BLOCK,
            this.y + r * SHIELD_BLOCK,
            SHIELD_BLOCK,
            SHIELD_BLOCK
          );
        }
      }
    }
  }
}
