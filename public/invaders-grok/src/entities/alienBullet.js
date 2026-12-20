import { Entity } from './entity.js';
import {
  ALIEN_BULLET_WIDTH, ALIEN_BULLET_HEIGHT, ALIEN_BULLET_SPEED,
  COLOR_ALIEN_BULLET, CANVAS_HEIGHT,
} from '../constants.js';

/** Alien projectile — travels downward. */
export class AlienBullet extends Entity {
  constructor(x, y) {
    super(x, y, ALIEN_BULLET_WIDTH, ALIEN_BULLET_HEIGHT);
  }

  update(deltaTime) {
    this.y += ALIEN_BULLET_SPEED * deltaTime;
    if (this.y > CANVAS_HEIGHT) {
      this.dead = true;
    }
  }

  draw(ctx) {
    if (this.dead) return;
    // Zigzag alien bolt look
    ctx.fillStyle = COLOR_ALIEN_BULLET;
    const mid = this.x + this.width / 2;
    ctx.beginPath();
    ctx.moveTo(mid, this.y);
    ctx.lineTo(mid + 2, this.y + 4);
    ctx.lineTo(mid - 2, this.y + 8);
    ctx.lineTo(mid + 2, this.y + 12);
    ctx.lineWidth = 2;
    ctx.strokeStyle = COLOR_ALIEN_BULLET;
    ctx.stroke();
    // Fallback solid for visibility
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}
