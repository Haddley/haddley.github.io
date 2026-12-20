import { Entity } from './entity.js';
import {
  UFO_WIDTH, UFO_HEIGHT, UFO_SPEED, UFO_Y, UFO_SCORES,
  CANVAS_WIDTH, COLOR_UFO,
} from '../constants.js';
import { drawSprite, UFO_SPRITE } from '../sprites.js';
import { audio } from '../audio.js';

/**
 * Mystery UFO — flies across the top once, then dies off-screen.
 */
export class Ufo extends Entity {
  /**
   * @param {1|-1} direction  1 = left→right, -1 = right→left
   */
  constructor(direction = 1) {
    const x = direction === 1 ? -UFO_WIDTH : CANVAS_WIDTH;
    super(x, UFO_Y, UFO_WIDTH, UFO_HEIGHT);
    this.direction = direction;
    this.scoreValue = UFO_SCORES[Math.floor(Math.random() * UFO_SCORES.length)];
    audio.startUfo();
  }

  update(deltaTime) {
    this.x += UFO_SPEED * this.direction * deltaTime;
    if (this.direction === 1 && this.x > CANVAS_WIDTH) {
      this.dead = true;
      audio.stopUfo();
    } else if (this.direction === -1 && this.x + this.width < 0) {
      this.dead = true;
      audio.stopUfo();
    }
  }

  draw(ctx) {
    if (this.dead) return;
    drawSprite(ctx, this.x, this.y, this.width, this.height, UFO_SPRITE, COLOR_UFO);
  }

  /** Called when shot — stop loop sound. */
  destroy() {
    this.dead = true;
    audio.stopUfo();
  }
}
