import { Entity } from './entity.js';
import { COLOR_EXPLOSION } from '../constants.js';
import { drawSprite, EXPLOSION_SPRITE } from '../sprites.js';

/** Short-lived explosion sprite. */
export class Explosion extends Entity {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} [w=36]
   * @param {number} [h=24]
   * @param {number} [duration=300] ms
   * @param {string} [color]
   */
  constructor(x, y, w = 36, h = 24, duration = 300, color = COLOR_EXPLOSION) {
    super(x, y, w, h);
    this.duration = duration;
    this.age = 0;
    this.color = color;
  }

  update(deltaTime) {
    this.age += deltaTime;
    if (this.age >= this.duration) {
      this.dead = true;
    }
  }

  draw(ctx) {
    if (this.dead) return;
    // Fade out
    const alpha = 1 - this.age / this.duration;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    drawSprite(ctx, this.x, this.y, this.width, this.height, EXPLOSION_SPRITE, this.color);
    ctx.restore();
  }
}
