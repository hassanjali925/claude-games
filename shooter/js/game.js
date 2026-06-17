class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.state = 'MENU';
    this.level = 1;
    this.score = 0;
    this.extraMult = 1;
    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.levelManager = null;
    this.shakeAmount = 0;
    this.muzzleFlash = { active: false, timer: 0, x: 0, y: 0, angle: 0 };
    this.keys = {};
    this.mouse = { x: CANVAS_W / 2, y: CANVAS_H / 2, down: false };
    this.lastTime = 0;
    this.blinkTimer = 0;
    this.blinkOn = true;
  }

  init() {
    this._bindInputs();
    requestAnimationFrame(ts => this._loop(ts));
  }

  _bindInputs() {
    window.addEventListener('keydown', e => {
      this.keys[e.key] = true;

      if (e.key === 'Escape') {
        if (this.state === 'PLAYING') this.state = 'PAUSED';
        else if (this.state === 'PAUSED') this.state = 'PLAYING';
        else if (this.state === 'LEVEL_COMPLETE') this.state = 'MENU';
        else if (this.state === 'GAME_OVER') this.state = 'MENU';
      }

      if (e.key === 'Enter') {
        if (this.state === 'MENU') this._startGame();
        else if (this.state === 'LEVEL_COMPLETE') this._nextLevel();
        else if (this.state === 'GAME_OVER') this._startGame();
      }

      // Prevent arrow key scrolling
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', e => { this.keys[e.key] = false; });

    this.canvas.addEventListener('mousemove', e => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = this.canvas.width / rect.width;
      const sy = this.canvas.height / rect.height;
      this.mouse.x = (e.clientX - rect.left) * sx;
      this.mouse.y = (e.clientY - rect.top) * sy;
    });

    this.canvas.addEventListener('mousedown', e => {
      this.mouse.down = true;
      if (this.state === 'MENU') this._startGame();
      else if (this.state === 'LEVEL_COMPLETE') this._nextLevel();
      else if (this.state === 'GAME_OVER') this._startGame();
    });

    this.canvas.addEventListener('mouseup', () => { this.mouse.down = false; });
  }

  _startGame() {
    this.level = 1;
    this.score = 0;
    this.extraMult = 1;
    this._startLevel();
    this.state = 'PLAYING';
  }

  _startLevel() {
    const cfg = LEVELS[Math.min(this.level - 1, LEVELS.length - 1)];
    this.player = new Player(CANVAS_W / 2, CANVAS_H / 2);
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.shakeAmount = 0;
    this.levelManager = new LevelManager(cfg, this.extraMult);
  }

  _nextLevel() {
    this.score += this.levelManager.getBonusPoints(this.level);
    this.level++;
    if (this.level > LEVELS.length) {
      this.extraMult += 0.25;
    }
    this._startLevel();
    this.state = 'PLAYING';
  }

  _loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;
    this._update(dt);
    this._render();
    requestAnimationFrame(ts => this._loop(ts));
  }

  _update(dt) {
    // Blink timer for menu/overlay prompts
    this.blinkTimer += dt;
    if (this.blinkTimer > 0.55) { this.blinkTimer = 0; this.blinkOn = !this.blinkOn; }

    if (this.state === 'PLAYING') this._updatePlaying(dt);
  }

  _updatePlaying(dt) {
    this.shakeAmount *= 0.86;

    this.player.update(dt, this.keys, this.mouse, this.bullets, this.muzzleFlash);

    for (const e of this.enemies) {
      e.update(dt, this.player.x, this.player.y, this.bullets);
    }

    for (const b of this.bullets) b.update(dt, CANVAS_W, CANVAS_H);
    for (const p of this.particles) p.update(dt);

    this._checkCollisions();

    this.enemies   = this.enemies.filter(e => !e.dead);
    this.bullets   = this.bullets.filter(b => !b.dead);
    this.particles = this.particles.filter(p => p.life > 0);

    this.levelManager.update(dt, this.enemies, this);

    if (this.player.hp <= 0) {
      this.state = 'GAME_OVER';
      return;
    }

    if (this.levelManager.isComplete()) {
      this.state = 'LEVEL_COMPLETE';
    }

    if (this.muzzleFlash.active) {
      this.muzzleFlash.timer -= dt;
      if (this.muzzleFlash.timer <= 0) this.muzzleFlash.active = false;
    }
  }

  _checkCollisions() {
    // Player bullets vs enemies
    for (const b of this.bullets) {
      if (!b.fromPlayer || b.dead) continue;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (circlesOverlap(b.x, b.y, b.radius, e.x, e.y, e.radius)) {
          e.takeDamage(1, b.angle, this.particles);
          b.dead = true;
          if (e.dead) {
            this.score += e.scoreValue;
            this.levelManager.enemiesKilled++;
          }
          break;
        }
      }
    }

    // Enemy bullets vs player
    for (const b of this.bullets) {
      if (b.fromPlayer || b.dead) continue;
      if (circlesOverlap(b.x, b.y, b.radius, this.player.x, this.player.y, this.player.radius)) {
        this.player.takeDamage(12, this.particles);
        b.dead = true;
        this.shakeAmount = 7;
      }
    }

    // Enemy contact vs player
    for (const e of this.enemies) {
      if (e.dead || e.contactCooldown > 0) continue;
      if (circlesOverlap(e.x, e.y, e.radius, this.player.x, this.player.y, this.player.radius)) {
        const dmg = e.contactDamage || 10;
        this.player.takeDamage(dmg, this.particles);
        this.shakeAmount = dmg > 15 ? 14 : 7;
        e.contactCooldown = 1.0;
      }
    }

    // Bomber explosions
    for (const e of this.enemies) {
      if (e.type !== 'bomber' || !e.exploded) continue;
      spawnExplosionParticles(this.particles, e.x, e.y);
      if (circlesOverlap(e.x, e.y, 85, this.player.x, this.player.y, this.player.radius)) {
        this.player.takeDamage(45, this.particles);
      }
      this.shakeAmount = 18;
    }
  }

  _getBgColor() {
    const idx = Math.min(this.level - 1, LEVELS.length - 1);
    return LEVELS[idx].bgColor;
  }

  _render() {
    const ctx = this.ctx;
    ctx.save();

    // Screen shake
    if (this.shakeAmount > 0.5) {
      ctx.translate(
        randRange(-this.shakeAmount, this.shakeAmount),
        randRange(-this.shakeAmount, this.shakeAmount)
      );
    }

    // Background
    ctx.fillStyle = this.state === 'MENU' ? '#080810' : this._getBgColor();
    ctx.fillRect(-20, -20, CANVAS_W + 40, CANVAS_H + 40);

    if (this.state === 'MENU') {
      drawGrid(ctx, CANVAS_W, CANVAS_H);
      renderMenu(ctx, this.blinkOn);
    } else {
      drawGrid(ctx, CANVAS_W, CANVAS_H);

      // Entities
      for (const p of this.particles) p.draw(ctx);
      for (const e of this.enemies) e.draw(ctx);
      if (this.player) this.player.draw(ctx);
      for (const b of this.bullets) b.draw(ctx);

      // Muzzle flash
      if (this.muzzleFlash.active) {
        const intensity = this.muzzleFlash.timer / 0.08;
        drawMuzzleFlash(ctx, this.muzzleFlash.x, this.muzzleFlash.y, this.muzzleFlash.angle, intensity);
      }

      // HUD
      if (this.player) drawHUD(ctx, this.player, this.score, this.level, this.levelManager);

      // Overlays
      if (this.state === 'PAUSED')         renderPaused(ctx);
      if (this.state === 'LEVEL_COMPLETE')  renderLevelComplete(ctx, this.level, this.score, null, this.blinkOn);
      if (this.state === 'GAME_OVER')       renderGameOver(ctx, this.score, this.blinkOn);
    }

    // Crosshair always on top
    drawCrosshair(ctx, this.mouse.x, this.mouse.y);

    ctx.restore();
  }
}

window.addEventListener('load', () => {
  const game = new Game();
  game.init();
});
