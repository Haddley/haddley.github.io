/**
 * Base game object. All entities share position, size, and lifecycle.
 */
export class Entity {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.dead = false;
  }

  get left() { return this.x; }
  get right() { return this.x + this.width; }
  get top() { return this.y; }
  get bottom() { return this.y + this.height; }
  get cx() { return this.x + this.width / 2; }
  get cy() { return this.y + this.height / 2; }

  /** @param {number} _deltaTime */
  update(_deltaTime) {}

  /** @param {CanvasRenderingContext2D} _ctx */
  draw(_ctx) {}
}

/** Axis-aligned bounding box overlap test. */
export function overlaps(a, b) {
  return (
    a.left < b.right &&
    a.right > b.left &&
    a.top < b.bottom &&
    a.bottom > b.top
  );
}
