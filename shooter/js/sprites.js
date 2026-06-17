// Core pixel-art renderer: draws a 2D color-key array as filled rectangles
function drawPixelSprite(ctx, frame, palette, ps, ox, oy) {
  for (let r = 0; r < frame.length; r++) {
    for (let c = 0; c < frame[r].length; c++) {
      const key = frame[r][c];
      const color = palette[key];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(ox + c * ps), Math.round(oy + r * ps), ps, ps);
    }
  }
}

// ── Player sprite (12×10, ps=4, facing RIGHT) ─────────────────────────────
// Center offset: ox=-24, oy=-20. Gun drawn separately.
const PLAYER_BODY = [
  ['_','_','_','H','H','H','H','H','H','_','_','_'],
  ['_','_','H','H','F','F','F','F','H','H','_','_'],
  ['_','H','H','F','F','F','F','F','F','H','H','_'],
  ['_','H','F','F','G','G','G','G','F','F','H','_'],
  ['_','H','F','G','G','G','G','G','G','B','H','_'],
  ['_','H','F','G','G','G','G','G','G','B','H','_'],
  ['_','H','F','F','G','G','G','G','F','F','H','_'],
  ['_','H','H','F','F','F','F','F','F','H','H','_'],
  ['_','_','H','H','F','F','F','F','H','H','_','_'],
  ['_','_','_','H','H','H','H','H','H','_','_','_'],
];

function drawPlayer(ctx, x, y, angle, animPhase, invincible) {
  if (invincible && Math.floor(performance.now() / 80) % 2 === 0) return;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);

  const bob = Math.sin(animPhase) * 2;
  ctx.translate(0, bob);

  // Gun (drawn behind body, extends to the right)
  ctx.fillStyle = '#555555';
  ctx.fillRect(6, -4, 22, 8);
  ctx.fillStyle = '#888888';
  ctx.fillRect(18, -3, 12, 6);
  ctx.fillStyle = PALETTE['Y'];
  ctx.fillRect(26, -2, 8, 4);

  drawPixelSprite(ctx, PLAYER_BODY, PALETTE, 4, -24, -20);
  ctx.restore();
}

// ── Grunt sprite (8×8, ps=3, facing RIGHT) ────────────────────────────────
// Center offset: ox=-12, oy=-12
const GRUNT_BODY = [
  ['_','r','R','R','R','R','r','_'],
  ['r','R','R','R','R','R','R','r'],
  ['R','R','r','R','R','R','R','R'],
  ['R','R','r','R','R','W','W','R'],
  ['R','R','r','R','R','W','W','R'],
  ['R','R','r','R','R','R','R','R'],
  ['r','R','R','R','R','R','R','r'],
  ['_','r','R','R','R','R','r','_'],
];

function drawGrunt(ctx, x, y, angle, animPhase) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  const bob = Math.sin(animPhase * 2) * 1.5;
  ctx.translate(0, bob);
  drawPixelSprite(ctx, GRUNT_BODY, PALETTE, 3, -12, -12);
  ctx.restore();
}

// ── Charger sprite (10×10, ps=4, facing RIGHT) ────────────────────────────
// Center offset: ox=-20, oy=-20
const CHARGER_BODY = [
  ['_','_','o','O','O','O','O','O','o','_'],
  ['_','o','O','O','O','O','O','O','O','o'],
  ['o','O','O','O','O','O','O','O','O','O'],
  ['O','O','O','O','O','O','O','O','O','O'],
  ['O','O','O','O','O','O','O','W','W','O'],
  ['O','O','O','O','O','O','O','W','W','O'],
  ['O','O','O','O','O','O','O','O','O','O'],
  ['o','O','O','O','O','O','O','O','O','O'],
  ['_','o','O','O','O','O','O','O','O','o'],
  ['_','_','o','O','O','O','O','O','o','_'],
];

const CHARGER_BODY_ANGRY = [
  ['_','_','o','O','O','O','O','O','o','_'],
  ['_','o','O','O','O','O','O','O','O','o'],
  ['o','O','O','O','O','O','O','O','O','O'],
  ['O','O','O','O','O','O','O','O','O','O'],
  ['O','O','O','O','O','O','O','E','E','O'],
  ['O','O','O','O','O','O','O','E','E','O'],
  ['O','O','O','O','O','O','O','O','O','O'],
  ['o','O','O','O','O','O','O','O','O','O'],
  ['_','o','O','O','O','O','O','O','O','o'],
  ['_','_','o','O','O','O','O','O','o','_'],
];

function drawCharger(ctx, x, y, angle, chargeState) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  const frame = chargeState === 'WINDUP' ? CHARGER_BODY_ANGRY : CHARGER_BODY;
  drawPixelSprite(ctx, frame, PALETTE, 4, -20, -20);
  // Spikes (point right when angle=0)
  ctx.fillStyle = PALETTE['o'];
  ctx.fillRect(18, -3, 8, 6);
  ctx.restore();
}

// ── Shooter sprite (10×10, ps=3, facing RIGHT) ────────────────────────────
// Center offset: ox=-15, oy=-15
const SHOOTER_BODY = [
  ['_','_','p','P','P','P','P','p','_','_'],
  ['_','p','P','P','P','P','P','P','p','_'],
  ['p','P','P','P','P','P','P','P','P','p'],
  ['P','P','P','P','P','P','P','P','P','P'],
  ['P','P','P','W','P','P','P','P','P','P'],
  ['P','P','P','W','P','P','P','P','P','P'],
  ['P','P','P','P','P','P','P','P','P','P'],
  ['p','P','P','P','P','P','P','P','P','p'],
  ['_','p','P','P','P','P','P','P','p','_'],
  ['_','_','p','P','P','P','P','p','_','_'],
];

function drawShooter(ctx, x, y, angle, animPhase) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  // Gun barrel (pointing right)
  ctx.fillStyle = PALETTE['p'];
  ctx.fillRect(10, -3, 18, 6);
  ctx.fillStyle = PALETTE['C'];
  ctx.fillRect(22, -2, 10, 4);
  drawPixelSprite(ctx, SHOOTER_BODY, PALETTE, 3, -15, -15);
  ctx.restore();
}

// ── Bullet ─────────────────────────────────────────────────────────────────
function drawBullet(ctx, x, y, angle, fromPlayer) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  if (fromPlayer) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -2, 12, 4);
    ctx.fillStyle = PALETTE['Y'];
    ctx.fillRect(-8, -1, 4, 2);
  } else {
    ctx.fillStyle = '#ff8844';
    ctx.fillRect(-6, -2, 12, 4);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(-8, -1, 4, 2);
  }
  ctx.restore();
}

// ── Muzzle flash ───────────────────────────────────────────────────────────
function drawMuzzleFlash(ctx, x, y, angle, intensity) {
  if (intensity <= 0) return;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  ctx.globalAlpha = intensity;
  ctx.fillStyle = '#ffff88';
  ctx.fillRect(0, -5, 10, 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(3, -3, 6, 6);
  ctx.fillStyle = '#ffff88';
  ctx.fillRect(8, -8, 4, 16);
  ctx.fillRect(10, -3, 8, 6);
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ── Background grid ─────────────────────────────────────────────────────────
function drawGrid(ctx, w, h) {
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 40) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 40) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }
}

// ── Bomber sprite (8×8, ps=3, center offset ox=-12, oy=-12) ────────────────
const BOMBER_BODY = [
  ['_','_','B','B','B','B','_','_'],
  ['_','B','B','S','S','B','B','_'],
  ['B','B','S','W','B','B','B','B'],
  ['B','B','S','B','B','B','B','B'],
  ['B','B','B','B','B','B','B','B'],
  ['B','B','B','B','B','B','B','B'],
  ['_','B','B','B','B','B','B','_'],
  ['_','_','B','B','B','B','_','_'],
];
const BOMBER_BODY_PRIMED = [
  ['_','_','B','B','B','B','_','_'],
  ['_','B','B','E','E','B','B','_'],
  ['B','B','E','W','B','B','B','B'],
  ['B','B','E','B','B','B','B','B'],
  ['B','B','B','B','B','B','B','B'],
  ['B','B','B','B','B','E','B','B'],
  ['_','B','B','B','E','B','B','_'],
  ['_','_','B','B','B','B','_','_'],
];

function drawBomber(ctx, x, y, primed) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Fuse sticking up
  ctx.fillStyle = PALETTE['Y'];
  ctx.fillRect(-1, -15, 2, 5);
  if (primed) {
    const sparkOn = Math.floor(performance.now() / 80) % 2 === 0;
    if (sparkOn) {
      ctx.fillStyle = PALETTE['E'];
      ctx.fillRect(-3, -18, 5, 4);
    }
  }

  const flashOn = primed && Math.floor(performance.now() / 100) % 2 === 0;
  drawPixelSprite(ctx, flashOn ? BOMBER_BODY_PRIMED : BOMBER_BODY, PALETTE, 3, -12, -12);
  ctx.restore();
}

// ── Explosion particles ────────────────────────────────────────────────────
function spawnExplosionParticles(particles, x, y) {
  const colors = [PALETTE['Y'], PALETTE['U'], PALETTE['E'], '#ffffff', PALETTE['O']];
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + randRange(-0.3, 0.3);
    const spd = randRange(80, 300);
    particles.push(new Particle({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 1,
      decay: randRange(0.4, 1.0),
      color: pickRandom(colors),
      size: randInt(5, 10),
    }));
  }
}

// ── Death particles spawner ─────────────────────────────────────────────────
function spawnDeathParticles(particles, x, y, type) {
  const colors = {
    grunt:   [PALETTE['R'], PALETTE['r'], '#ff6666'],
    charger: [PALETTE['O'], PALETTE['o'], '#ffaa44'],
    shooter: [PALETTE['P'], PALETTE['p'], '#cc66ff'],
  };
  const cols = colors[type] || [PALETTE['S']];
  const count = type === 'charger' ? 10 : 7;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + randRange(-0.3, 0.3);
    const spd = randRange(60, 160);
    particles.push(new Particle({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 1,
      decay: randRange(0.8, 1.8),
      color: pickRandom(cols),
      size: randInt(3, 6),
    }));
  }
}

function spawnHitParticles(particles, x, y) {
  for (let i = 0; i < 4; i++) {
    const ang = randRange(0, Math.PI * 2);
    const spd = randRange(40, 100);
    particles.push(new Particle({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 1,
      decay: randRange(1.5, 3),
      color: PALETTE['F'],
      size: randInt(2, 4),
    }));
  }
}
