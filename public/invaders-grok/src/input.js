import audio from './audio.js';

class InputHandler {
  constructor() {
    this.keys = {};
    const unlock = () => audio.resume();
    window.addEventListener('keydown', (e) => {
      unlock();
      this.keys[e.code] = true;
      // Prevent page scroll on arrows / space during play
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    window.addEventListener('click', unlock);
  }

  isPressed(keyCode) {
    return !!this.keys[keyCode];
  }
}

export default new InputHandler();
