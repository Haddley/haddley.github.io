import {
  CANVAS_WIDTH, CANVAS_HEIGHT,
  ALIEN_ROWS, ALIEN_COLS, ALIEN_WIDTH, ALIEN_HEIGHT,
  ALIEN_GAP_X, ALIEN_GAP_Y, ALIEN_START_X, ALIEN_START_Y,
  ALIEN_SPEED_X, ALIEN_SPEED_Y, ALIEN_MAX_SPEED,
  ALIEN_SHOOT_INTERVAL, MAX_WAVE_DESCENT,
  LIVES, RESPAWN_DELAY, SHIELD_COUNT, SHIELD_Y, SHIELD_COLS, SHIELD_BLOCK,
  UFO_MIN_INTERVAL, UFO_MAX_INTERVAL,
  WAVE_TRANSITION_MS, GROUND_Y, PLAYER_Y, PLAYER_HEIGHT,
  COLOR_BG, COLOR_HUD, COLOR_PLAYER, COLOR_EXPLOSION,
} from './constants.js';
import { audio } from './audio.js';
import { input } from './input.js';
import { Entity, overlaps } from './entities/entity.js';
import { Player } from './entities/player.js';
import { Alien } from './entities/alien.js';
import { Bullet } from './entities/bullet.js';
import { AlienBullet } from './entities/alienBullet.js';
import { Explosion } from './entities/explosion.js';
import { Shield } from './entities/shield.js';
import { Ufo } from './entities/ufo.js';

const HI_SCORE_KEY = 'invaders-grok-hiscore';

export class GameEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    /** @type {Entity[]} */
    this.entities = [];
    /** @type {Player|null} */
    this.player = null;

    this.state = 'START'; // START | PLAYING | WAVE_TRANSITION | GAMEOVER
    this.score = 0;
    this.hiScore = this._loadHiScore();
    this.lives = LIVES;
    this.wave = 1;
    this.waveYOffset = 0;

    this.alienDirection = 1; // 1 right, -1 left
    this.alienShootTimer = 0;
    this.totalAliens = ALIEN_ROWS * ALIEN_COLS;
    this.aliveAliens = 0;

    this.ufoTimer = this._randomUfoInterval();
    this.marchTimer = 0;

    this.waveTransitionTimer = 0;
    this.respawnTimer = 0;
    this.pendingRespawn = false;

    this.lastTime = 0;
    this._raf = 0;
    this._newHiScore = false;

    // DOM overlays
    this.overlay = document.getElementById('overlay');
    this.overlayTitle = document.getElementById('overlay-title');
    this.overlayMsg = document.getElementById('overlay-msg');
    this.btnStart = document.getElementById('btn-start');
    this.btnRestart = document.getElementById('btn-restart');
    this.hudScore = document.getElementById('hud-score');
    this.hudHi = document.getElementById('hud-hi');
    this.hudWave = document.getElementById('hud-wave');
    this.hudLives = document.getElementById('hud-lives');

    this._bindUi();
  }

  _bindUi() {
    const unlock = () => audio.unlock();
    window.addEventListener('keydown', unlock, { once: false });
    window.addEventListener('click', unlock, { once: false });

    this.btnStart.addEventListener('click', () => {
      audio.unlock();
      this.start();
    });
    this.btnRestart.addEventListener('click', () => {
      audio.unlock();
      this.restart();
    });
  }

  _loadHiScore() {
    try {
      return parseInt(localStorage.getItem(HI_SCORE_KEY) || '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  _saveHiScore() {
    try {
      localStorage.setItem(HI_SCORE_KEY, String(this.hiScore));
    } catch { /* ignore */ }
  }

  _randomUfoInterval() {
    return UFO_MIN_INTERVAL + Math.random() * (UFO_MAX_INTERVAL - UFO_MIN_INTERVAL);
  }

  /** Spawn an entity into the live list. */
  spawn(entity) {
    this.entities.push(entity);
    return entity;
  }

  // ── Lifecycle ──────────────────────────────────────────────

  init() {
    input.attach();
    this._showStartOverlay();
    this._updateHud();
    this.lastTime = performance.now();
    this._raf = requestAnimationFrame((t) => this.mainLoop(t));
  }

  start() {
    this.score = 0;
    this.lives = LIVES;
    this.wave = 1;
    this.waveYOffset = 0;
    this._newHiScore = false;
    this.entities = [];
    this.alienDirection = 1;
    this.alienShootTimer = 0;
    this.ufoTimer = this._randomUfoInterval();
    this.marchTimer = 0;
    this.pendingRespawn = false;
    this.respawnTimer = 0;

    this.player = new Player(this);
    this.spawn(this.player);
    this._spawnShields();
    this._spawnAliens();
    this._hideOverlay();
    this.state = 'PLAYING';
    this._updateHud();
  }

  restart() {
    audio.stopUfo();
    this.start();
  }

  endGame() {
    this.state = 'GAMEOVER';
    audio.stopUfo();
    if (this.score > this.hiScore) {
      this.hiScore = this.score;
      this._saveHiScore();
      this._newHiScore = true;
    }
    this._updateHud();
    this._showGameOverOverlay();
  }

  // ── Spawning ───────────────────────────────────────────────

  _spawnAliens() {
    const rowHeight = ALIEN_HEIGHT + ALIEN_GAP_Y;
    const startY = ALIEN_START_Y + this.waveYOffset * rowHeight;

    for (let row = 0; row < ALIEN_ROWS; row++) {
      for (let col = 0; col < ALIEN_COLS; col++) {
        const x = ALIEN_START_X + col * (ALIEN_WIDTH + ALIEN_GAP_X);
        const y = startY + row * rowHeight;
        this.spawn(new Alien(x, y, row, col));
      }
    }
    this.totalAliens = ALIEN_ROWS * ALIEN_COLS;
    this.aliveAliens = this.totalAliens;
    this.alienDirection = 1;
    this.alienShootTimer = 0;
  }

  _spawnShields() {
    const shieldW = SHIELD_COLS * SHIELD_BLOCK;
    const totalSpan = CANVAS_WIDTH - 80;
    const gap = (totalSpan - SHIELD_COUNT * shieldW) / (SHIELD_COUNT - 1);
    const startX = 40;

    for (let i = 0; i < SHIELD_COUNT; i++) {
      const x = startX + i * (shieldW + gap);
      this.spawn(new Shield(x, SHIELD_Y));
    }
  }

  _startNextWave() {
    // Remove aliens, bullets, UFOs, explosions — keep shields + player
    this.entities = this.entities.filter(
      (e) => e instanceof Player || e instanceof Shield
    );
    // Ensure player is alive and centered-ish
    if (this.player && this.player.dead) {
      this.player.respawn();
    }
    this.wave += 1;
    this.waveYOffset = Math.min(this.wave - 1, MAX_WAVE_DESCENT);
    this.ufoTimer = this._randomUfoInterval();
    this.alienShootTimer = 0;
    this.marchTimer = 0;
    audio.stopUfo();
    this._spawnAliens();
    this.state = 'PLAYING';
    this._hideOverlay();
    this._updateHud();
  }

  // ── Main loop ──────────────────────────────────────────────

  mainLoop(timestamp) {
    const deltaTime = Math.min(timestamp - this.lastTime, 50); // clamp large hitch
    this.lastTime = timestamp;

    if (this.state === 'PLAYING') {
      this.update(deltaTime);
      this.draw();
    } else if (this.state === 'WAVE_TRANSITION') {
      this.waveTransitionTimer -= deltaTime;
      this.draw();
      this._drawWaveOverlay();
      if (this.waveTransitionTimer <= 0) {
        this._startNextWave();
      }
    } else if (this.state === 'START' || this.state === 'GAMEOVER') {
      // Idle — keep rAF alive; canvas may show last frame or blank
      this.draw();
    }

    this._raf = requestAnimationFrame((t) => this.mainLoop(t));
  }

  // ── Update ─────────────────────────────────────────────────

  update(deltaTime) {
    // Respawn countdown
    if (this.pendingRespawn) {
      this.respawnTimer -= deltaTime;
      if (this.respawnTimer <= 0) {
        this.pendingRespawn = false;
        if (this.lives > 0) {
          this.player.respawn();
          if (!this.entities.includes(this.player)) {
            this.spawn(this.player);
          }
        }
      }
    }

    // Entity updates
    for (const e of this.entities) {
      if (!e.dead) e.update(deltaTime);
    }

    // Alien swarm movement (engine-managed)
    this._updateAlienMovement(deltaTime);

    // Alien shooting
    this._updateAlienShooting(deltaTime);

    // UFO spawn timer
    this._updateUfo(deltaTime);

    // March sound tempo
    this._updateMarch(deltaTime);

    // Collisions
    this.checkCollisions();

    // Cull dead
    this.entities = this.entities.filter((e) => !e.dead);

    // Game conditions
    this.checkGameConditions();

    this._updateHud();
  }

  _updateAlienMovement(deltaTime) {
    const aliens = this.entities.filter((e) => e instanceof Alien && !e.dead);
    this.aliveAliens = aliens.length;
    if (aliens.length === 0) return;

    // Speed scales with how many remain: BASE * sqrt(total/alive), capped.
    // ALIEN_SPEED_X is tuned as ~px per 16.67 ms frame; scale by dt for stability.
    const frameScale = deltaTime / 16.667;
    const speed =
      Math.min(
        ALIEN_MAX_SPEED,
        ALIEN_SPEED_X * Math.sqrt(this.totalAliens / aliens.length)
      ) * frameScale;

    // Would any alien hit a wall this step?
    let hitWall = false;
    for (const a of aliens) {
      const nextX = a.x + speed * this.alienDirection;
      if (nextX < 10 || nextX + a.width > CANVAS_WIDTH - 10) {
        hitWall = true;
        break;
      }
    }

    if (hitWall) {
      for (const a of aliens) {
        a.y += ALIEN_SPEED_Y;
      }
      this.alienDirection *= -1;
    } else {
      for (const a of aliens) {
        a.x += speed * this.alienDirection;
      }
    }
  }

  _updateAlienShooting(deltaTime) {
    this.alienShootTimer += deltaTime;
    if (this.alienShootTimer < ALIEN_SHOOT_INTERVAL) return;
    this.alienShootTimer = 0;

    const aliens = this.entities.filter((e) => e instanceof Alien && !e.dead);
    if (aliens.length === 0) return;

    // Prefer bottom-most alien in a random column
    const cols = new Map();
    for (const a of aliens) {
      const existing = cols.get(a.col);
      if (!existing || a.y > existing.y) cols.set(a.col, a);
    }
    const bottoms = [...cols.values()];
    const shooter = bottoms[Math.floor(Math.random() * bottoms.length)];
    this.spawn(new AlienBullet(shooter.cx - 2, shooter.bottom));
  }

  _updateUfo(deltaTime) {
    const hasUfo = this.entities.some((e) => e instanceof Ufo && !e.dead);
    if (hasUfo) return;

    this.ufoTimer -= deltaTime;
    if (this.ufoTimer <= 0) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      this.spawn(new Ufo(dir));
      this.ufoTimer = this._randomUfoInterval();
    }
  }

  _updateMarch(deltaTime) {
    const alive = this.aliveAliens;
    if (alive <= 0) return;
    const interval = Math.max(100, 800 * (alive / this.totalAliens));
    this.marchTimer += deltaTime;
    if (this.marchTimer >= interval) {
      this.marchTimer = 0;
      audio.playMarch();
    }
  }

  // ── Collisions ─────────────────────────────────────────────

  checkCollisions() {
    const bullets = this.entities.filter((e) => e instanceof Bullet && !e.dead);
    const alienBullets = this.entities.filter((e) => e instanceof AlienBullet && !e.dead);
    const aliens = this.entities.filter((e) => e instanceof Alien && !e.dead);
    const shields = this.entities.filter((e) => e instanceof Shield && !e.dead);
    const ufos = this.entities.filter((e) => e instanceof Ufo && !e.dead);

    // Player bullet vs alien
    for (const b of bullets) {
      for (const a of aliens) {
        if (b.dead || a.dead) continue;
        if (overlaps(b, a)) {
          b.dead = true;
          a.dead = true;
          this.score += a.scoreValue;
          this.spawn(new Explosion(a.x, a.y, a.width, a.height));
          audio.playAlienDeath();
        }
      }
    }

    // Player bullet vs UFO
    for (const b of bullets) {
      for (const u of ufos) {
        if (b.dead || u.dead) continue;
        if (overlaps(b, u)) {
          b.dead = true;
          u.destroy();
          this.score += u.scoreValue;
          this.spawn(new Explosion(u.x, u.y, u.width, u.height, 400, COLOR_EXPLOSION));
          audio.playUfoDeath();
        }
      }
    }

    // Player bullet vs shield
    for (const b of bullets) {
      if (b.dead) continue;
      for (const s of shields) {
        if (s.hitTest(b.x, b.y, b.width, b.height)) {
          b.dead = true;
          break;
        }
      }
    }

    // Alien bullet vs shield
    for (const b of alienBullets) {
      if (b.dead) continue;
      for (const s of shields) {
        if (s.hitTest(b.x, b.y, b.width, b.height)) {
          b.dead = true;
          break;
        }
      }
    }

    // Alien bullet vs player
    if (this.player && !this.player.dead && !this.player.isInvulnerable && !this.pendingRespawn) {
      for (const b of alienBullets) {
        if (b.dead) continue;
        if (overlaps(b, this.player)) {
          b.dead = true;
          this._killPlayer();
          break;
        }
      }
    }

    // Alien descent erosion of shields
    for (const a of aliens) {
      for (const s of shields) {
        if (overlaps(a, s)) {
          s.eraseOverlap(a.x, a.y, a.width, a.height);
        }
      }
    }
  }

  _killPlayer() {
    if (!this.player || this.player.dead) return;
    this.player.dead = true;
    this.spawn(
      new Explosion(
        this.player.x, this.player.y,
        this.player.width, this.player.height,
        600, COLOR_PLAYER
      )
    );
    audio.playPlayerDeath();
    this.lives -= 1;
    this._updateHud();

    if (this.lives <= 0) {
      // Brief pause then game over handled next frame via checkGameConditions
      this.pendingRespawn = false;
    } else {
      this.pendingRespawn = true;
      this.respawnTimer = RESPAWN_DELAY;
    }
  }

  // ── Game conditions ────────────────────────────────────────

  checkGameConditions() {
    // Aliens reached ground
    const aliens = this.entities.filter((e) => e instanceof Alien && !e.dead);
    for (const a of aliens) {
      if (a.bottom >= GROUND_Y) {
        this.endGame();
        return;
      }
    }

    // Out of lives
    if (this.lives <= 0 && this.player && this.player.dead && !this.pendingRespawn) {
      this.endGame();
      return;
    }

    // Wave cleared
    if (aliens.length === 0 && this.state === 'PLAYING') {
      for (const e of this.entities) {
        if (e instanceof AlienBullet) e.dead = true;
        if (e instanceof Ufo && !e.dead) e.destroy();
      }
      audio.stopUfo();
      this.state = 'WAVE_TRANSITION';
      this.waveTransitionTimer = WAVE_TRANSITION_MS;
      this._showWaveOverlay(this.wave + 1);
    }
  }

  // ── Draw ───────────────────────────────────────────────────

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = COLOR_BG;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle scanline / starfield feel — a few static stars
    ctx.fillStyle = '#222';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 97 + 13) % CANVAS_WIDTH;
      const sy = (i * 53 + 29) % (CANVAS_HEIGHT - 80);
      ctx.fillRect(sx, sy + 30, 2, 2);
    }

    for (const e of this.entities) {
      if (!e.dead) e.draw(ctx);
    }

    // Ground line
    ctx.strokeStyle = COLOR_PLAYER;
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Drawn just below the cannon, so the cannon stands on the line
    const lineY = PLAYER_Y + PLAYER_HEIGHT + 1;
    ctx.moveTo(0, lineY);
    ctx.lineTo(CANVAS_WIDTH, lineY);
    ctx.stroke();
  }

  _drawWaveOverlay() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = COLOR_HUD;
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`WAVE ${this.wave + 1}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  }

  // ── HUD / overlays ─────────────────────────────────────────

  _updateHud() {
    if (this.hudScore) this.hudScore.textContent = String(this.score).padStart(5, '0');
    if (this.hudHi) this.hudHi.textContent = String(this.hiScore).padStart(5, '0');
    if (this.hudWave) this.hudWave.textContent = String(this.wave);
    if (this.hudLives) this.hudLives.textContent = String(Math.max(0, this.lives));
  }

  _showStartOverlay() {
    this.overlay.classList.remove('hidden');
    this.overlayTitle.textContent = 'SPACE INVADERS';
    this.overlayMsg.textContent = 'Arrow keys / A D to move · Space to fire';
    this.btnStart.classList.remove('hidden');
    this.btnRestart.classList.add('hidden');
  }

  _showGameOverOverlay() {
    this.overlay.classList.remove('hidden');
    this.overlayTitle.textContent = 'GAME OVER';
    let msg = `Score ${String(this.score).padStart(5, '0')}`;
    if (this._newHiScore) msg += '  ·  NEW HI-SCORE!';
    this.overlayMsg.textContent = msg;
    this.btnStart.classList.add('hidden');
    this.btnRestart.classList.remove('hidden');
  }

  _showWaveOverlay(_n) {
    // Canvas-drawn during WAVE_TRANSITION; hide DOM overlay
    this._hideOverlay();
  }

  _hideOverlay() {
    this.overlay.classList.add('hidden');
  }
}

// ── Boot ─────────────────────────────────────────────────────
const canvas = document.getElementById('game');
const engine = new GameEngine(canvas);
engine.init();
