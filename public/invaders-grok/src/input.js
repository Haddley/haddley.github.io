/**
 * Keyboard input handler — arrow keys / A-D for move, Space to fire.
 */
class InputHandler {
  constructor() {
    this.keys = Object.create(null);
    this._boundDown = this._onDown.bind(this);
    this._boundUp = this._onUp.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this._boundDown);
    window.addEventListener('keyup', this._boundUp);
  }

  detach() {
    window.removeEventListener('keydown', this._boundDown);
    window.removeEventListener('keyup', this._boundUp);
  }

  _onDown(e) {
    this.keys[e.code] = true;
    // Prevent page scroll on arrows / space
    if (
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'Space'
    ) {
      e.preventDefault();
    }
  }

  _onUp(e) {
    this.keys[e.code] = false;
  }

  isDown(code) {
    return !!this.keys[code];
  }

  get left() {
    return this.isDown('ArrowLeft') || this.isDown('KeyA');
  }

  get right() {
    return this.isDown('ArrowRight') || this.isDown('KeyD');
  }

  get fire() {
    return this.isDown('Space');
  }

  clear() {
    this.keys = Object.create(null);
  }
}

export const input = new InputHandler();
