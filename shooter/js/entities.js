// ── Bullet ──────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, angle, fromPlayer) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.fromPlayer = fromPlayer;
    this.speed = fromPlayer ? 520 : 220;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
    this.radius = 4;
    this.lifetime = 2.5;
    this.dead = false;
  }

  update(dt, w, h) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.lifetime -= dt;
    if (this.lifetime <= 0 || this.x < -20 || this.x > w + 20 || this.y < -20 || this.y > h + 20) {
      this.dead = true;
    }
  }

  draw(ctx) {
    drawBullet(ctx, this.x, this.y, this.angle, this.fromPlayer);
  }
}

// ── Particle ─────────────────────────────────────────────────────────────────
class Particle {
  constructor(cfg) {
    Object.assign(this, cfg);
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 0.92;
    this.vy *= 0.92;
    this.life -= this.decay * dt;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    const s = this.size;
    ctx.fillRect(Math.round(this.x - s / 2), Math.round(this.y - s / 2), s, s);
    ctx.globalAlpha = 1;
  }
}

// ── Player ───────────────────────────────────────────────────────────────────
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.speed = 190;
    this.hp = 100;
    this.maxHp = 100;
    this.angle = 0;
    this.radius = 14;
    this.shootCooldown = 0;
    this.shootRate = 0.15;
    this.invincibleTimer = 0;
    this.animPhase = 0;
    this.isMoving = false;
    this.muzzleOffset = 34; // distance from center to gun tip
  }

  update(dt, keys, mouse, bullets, muzzleFlash) {
    // Movement
    let mx = 0, my = 0;
    if (keys['ArrowLeft']  || keys['a'] || keys['A']) mx -= 1;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) mx += 1;
    if (keys['ArrowUp']    || keys['w'] || keys['W']) my -= 1;
    if (keys['ArrowDown']  || keys['s'] || keys['S']) my += 1;

    const norm = normalize(mx, my);
    this.vx = norm.x * this.speed;
    this.vy = norm.y * this.speed;
    this.isMoving = mx !== 0 || my !== 0;

    this.x = clamp(this.x + this.vx * dt, this.radius, CANVAS_W - this.radius);
    this.y = clamp(this.y + this.vy * dt, this.radius, CANVAS_H - this.radius);

    // Aim
    this.angle = Math.atan2(mouse.y - this.y, mouse.x - this.x);

    // Walk animation
    if (this.isMoving) this.animPhase += dt * 8;
    else this.animPhase = 0;

    // Shoot
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    if (mouse.down && this.shootCooldown === 0) {
      this.shoot(bullets, muzzleFlash);
    }

    // Invincibility timer
    this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
  }

  shoot(bullets, muzzleFlash) {
    const tx = this.x + Math.cos(this.angle) * this.muzzleOffset;
    const ty = this.y + Math.sin(this.angle) * this.muzzleOffset;
    bullets.push(new Bullet(tx, ty, this.angle, true));
    this.shootCooldown = this.shootRate;
    muzzleFlash.active = true;
    muzzleFlash.timer = 0.08;
    muzzleFlash.x = tx;
    muzzleFlash.y = ty;
    muzzleFlash.angle = this.angle;
  }

  takeDamage(amount, particles) {
    if (this.invincibleTimer > 0) return;
    this.hp -= amount;
    this.invincibleTimer = 0.7;
    if (particles) spawnHitParticles(particles, this.x, this.y);
  }

  draw(ctx) {
    drawPlayer(ctx, this.x, this.y, this.angle, this.animPhase, this.invincibleTimer > 0);
  }
}

// ── Enemy ─────────────────────────────────────────────────────────────────────
class Enemy {
  constructor(x, y, type, config) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.angle = 0;
    this.dead = false;
    this.contactCooldown = 0;
    this.animPhase = 0;

    const speedMult = config.speedMult || 1;
    const hpMult = config.hpMult || 1;

    if (type === 'grunt') {
      this.hp = Math.ceil(2 * hpMult);
      this.maxHp = this.hp;
      this.speed = 80 * speedMult;
      this.radius = 11;
      this.scoreValue = 10;
      this.contactDamage = 10;
    } else if (type === 'charger') {
      this.hp = Math.ceil(5 * hpMult);
      this.maxHp = this.hp;
      this.speed = 55 * speedMult;
      this.chargeSpeed = 230 * speedMult;
      this.radius = 16;
      this.scoreValue = 25;
      this.contactDamage = 10;
      this.chargeState = 'PATROL';
      this.stateTimer = 0;
      this.chargeTargetX = 0;
      this.chargeTargetY = 0;
    } else if (type === 'shooter') {
      this.hp = Math.ceil(3 * hpMult);
      this.maxHp = this.hp;
      this.speed = 65 * speedMult;
      this.radius = 12;
      this.scoreValue = 40;
      this.contactDamage = 5;
      this.shootTimer = randRange(1.0, 2.5);
    } else if (type === 'bomber') {
      this.hp = Math.ceil(2 * hpMult);
      this.maxHp = this.hp;
      this.speed = 75 * speedMult;
      this.radius = 13;
      this.scoreValue = 35;
      this.contactDamage = 10;
      this.primed = false;
      this.exploded = false;
    }
  }

  update(dt, px, py, bullets) {
    this.contactCooldown = Math.max(0, this.contactCooldown - dt);
    const dx = px - this.x, dy = py - this.y;
    this.angle = Math.atan2(dy, dx);

    if (this.type === 'grunt') {
      this.updateGrunt(dt, dx, dy);
    } else if (this.type === 'charger') {
      this.updateCharger(dt, px, py, dx, dy);
    } else if (this.type === 'shooter') {
      this.updateShooter(dt, px, py, dx, dy, bullets);
    } else if (this.type === 'bomber') {
      this.updateBomber(dt, dx, dy);
    }

    this.animPhase += dt * 6;
  }

  updateGrunt(dt, dx, dy) {
    const norm = normalize(dx, dy);
    this.x += norm.x * this.speed * dt;
    this.y += norm.y * this.speed * dt;
  }

  updateCharger(dt, px, py, dx, dy) {
    this.stateTimer -= dt;

    if (this.chargeState === 'PATROL') {
      const norm = normalize(dx, dy);
      this.x += norm.x * this.speed * dt;
      this.y += norm.y * this.speed * dt;
      // Trigger windup when close enough
      if (distSq(this.x, this.y, px, py) < 160 * 160) {
        this.chargeState = 'WINDUP';
        this.stateTimer = 0.55;
      }
    } else if (this.chargeState === 'WINDUP') {
      // Capture target position at end of windup
      if (this.stateTimer <= 0) {
        this.chargeTargetX = px;
        this.chargeTargetY = py;
        const norm = normalize(dx, dy);
        this.chargeVx = norm.x * this.chargeSpeed;
        this.chargeVy = norm.y * this.chargeSpeed;
        this.chargeState = 'CHARGE';
        this.stateTimer = 0.38;
        this.contactDamage = 22;
      }
    } else if (this.chargeState === 'CHARGE') {
      this.x += this.chargeVx * dt;
      this.y += this.chargeVy * dt;
      if (this.stateTimer <= 0) {
        this.chargeState = 'RECOVER';
        this.stateTimer = 0.5;
        this.contactDamage = 10;
      }
    } else if (this.chargeState === 'RECOVER') {
      if (this.stateTimer <= 0) {
        this.chargeState = 'PATROL';
      }
    }
  }

  updateBomber(dt, dx, dy) {
    const dSq = dx * dx + dy * dy;
    const norm = normalize(dx, dy);
    const spd = this.primed ? this.speed * 1.6 : this.speed;
    this.x += norm.x * spd * dt;
    this.y += norm.y * spd * dt;
    if (!this.primed && dSq < 90 * 90) this.primed = true;
    if (this.primed && dSq < 45 * 45) {
      this.exploded = true;
      this.dead = true;
    }
  }

  updateShooter(dt, px, py, dx, dy, bullets) {
    const d = dist(this.x, this.y, px, py);
    const norm = normalize(dx, dy);

    // Maintain distance: strafe at ideal range
    if (d < 140) {
      // Too close — back away
      this.x -= norm.x * this.speed * dt;
      this.y -= norm.y * this.speed * dt;
    } else if (d > 220) {
      // Too far — move closer
      this.x += norm.x * this.speed * 0.7 * dt;
      this.y += norm.y * this.speed * 0.7 * dt;
    } else {
      // Strafe perpendicular
      this.x += (-norm.y) * this.speed * 0.5 * dt;
      this.y += (norm.x) * this.speed * 0.5 * dt;
    }

    // Shoot at player
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      const spreadAngle = this.angle + randRange(-0.08, 0.08);
      bullets.push(new Bullet(this.x, this.y, spreadAngle, false));
      this.shootTimer = randRange(1.8, 2.5);
    }
  }

  takeDamage(amount, bulletAngle, particles) {
    this.hp -= amount;
    if (particles) spawnHitParticles(particles, this.x, this.y);
    if (this.hp <= 0) {
      this.dead = true;
      if (this.type === 'bomber') {
        this.exploded = true;
      } else {
        if (particles) spawnDeathParticles(particles, this.x, this.y, this.type);
      }
    }
  }

  draw(ctx) {
    if (this.type === 'grunt') {
      drawGrunt(ctx, this.x, this.y, this.angle, this.animPhase);
    } else if (this.type === 'charger') {
      drawCharger(ctx, this.x, this.y, this.angle, this.chargeState);
    } else if (this.type === 'shooter') {
      drawShooter(ctx, this.x, this.y, this.angle, this.animPhase);
    } else if (this.type === 'bomber') {
      drawBomber(ctx, this.x, this.y, this.primed);
    }
  }
}
