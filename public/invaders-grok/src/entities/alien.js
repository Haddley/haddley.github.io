import { Entity } from './entity.js';
import {
  ALIEN_WIDTH, ALIEN_HEIGHT,
  COLOR_ALIEN_SQUID, COLOR_ALIEN_CRAB, COLOR_ALIEN_OCTOPUS,
  ALIEN_SCORES,
} from '../constants.js';
import { drawSprite, ALIEN_A, ALIEN_B, ALIEN_C } from '../sprites.js';

/**
 * Alien entity. Movement is engine-managed; update() is a no-op.
 */
export class Alien extends Entity {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} row  0 = top
   * @param {number} col
   */
  constructor(x, y, row, col) {
    super(x, y, ALIEN_WIDTH, ALIEN_HEIGHT);
    this.row = row;
    this.col = col;

    // Type by row: 0–1 squid, 2–3 crab, 4 octopus
    if (row <= 1) {
      this.type = 'squid';
      this.frames = ALIEN_A;
      this.color = COLOR_ALIEN_SQUID;
      this.scoreValue = ALIEN_SCORES.squid;
    } else if (row <= 3) {
      this.type = 'crab';
      this.frames = ALIEN_B;
      this.color = COLOR_ALIEN_CRAB;
      this.scoreValue = ALIEN_SCORES.crab;
    } else {
      this.type = 'octopus';
      this.frames = ALIEN_C;
      this.color = COLOR_ALIEN_OCTOPUS;
      this.scoreValue = ALIEN_SCORES.octopus;
    }
  }

  /** Engine moves aliens as a group — entity update is intentionally empty. */
  update(_deltaTime) {}

  draw(ctx) {
    if (this.dead) return;
    const frame = Math.floor(Date.now() / 500) % 2;
    drawSprite(ctx, this.x, this.y, this.width, this.height, this.frames[frame], this.color);
  }
}
