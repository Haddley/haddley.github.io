import { Entity } from './entity.js';
import {
  PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED, PLAYER_Y,
  CANVAS_WIDTH, COLOR_PLAYER, INVULNERABLE_DURATION,
} from '../constants.js';
import { drawSprite, PLAYER_SPRITE } from '../sprites.js';
import { input } from '../input.js';
import { Bullet } from './bullet.js';
import { audio } from '../audio.js';

export class Player extends Entity {
  /**
   * @param {import('../engine.js').GameEngine} engine
   */
  constructor(engine) {
    const x = (CANVAS_WIDTH - PLAYER_WIDTH) / 2;
    super(x, PLAYER_Y, PLAYER_WIDTH, PLAYER_HEIGHT);
    this.engine = engine;
    this.invulnerableUntil = 0;
    this.visible = true;
    this._fireLatch = false; // edge-trigger fire so holding space does not spam
  }

  /** Grant post-respawn invulnerability. */
  makeInvulnerable(now = performance.now()) {
    this.invulnerableUntil = now + INVULNERABLE_DURATION;
  }

  get isInvulnerable() {
    return performance.now() < this.invulnerableUntil;
  }

  update(deltaTime) {
    if (this.dead) return;

    // Movement
    if (input.left) {
      this.x -= PLAYER_SPEED * deltaTime;
    }
    if (input.right) {
      this.x += PLAYER_SPEED * deltaTime;
    }
    // Clamp to canvas
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CANVAS_WIDTH) this.x = CANVAS_WIDTH - this.width;

    // Fire — one bullet at a time, edge-triggered
    const wantsFire = input.fire;
    if (wantsFire && !this._fireLatch) {
      this._tryFire();
    }
    this._fireLatch = wantsFire;

    // Blink while invulnerable
    if (this.isInvulnerable) {
      this.visible = Math.floor(performance.now() / 100) % 2 === 0;
    } else {
      this.visible = true;
    }
  }

  _tryFire() {
    // Only one player bullet in flight
    const hasBullet = this.engine.entities.some((e) => e instanceof Bullet && !e.dead);
    if (hasBullet) return;

    const bx = this.cx - 1.5;
    const by = this.y - 12;
    this.engine.spawn(new Bullet(bx, by));
    audio.playShoot();
  }

  draw(ctx) {
    if (this.dead || !this.visible) return;
    drawSprite(ctx, this.x, this.y, this.width, this.height, PLAYER_SPRITE, COLOR_PLAYER);
  }

  /** Reset position after respawn. */
  respawn() {
    this.dead = false;
    this.x = (CANVAS_WIDTH - PLAYER_WIDTH) / 2;
    this.y = PLAYER_Y;
    this.makeInvulnerable();
    this._fireLatch = false;
  }
}
