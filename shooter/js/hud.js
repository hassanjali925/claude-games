function drawHUD(ctx, player, score, level, levelManager) {
  const pad = 16;

  // ── Health bar (top-left) ────────────────────────────────────────────────
  const barW = 160, barH = 14;
  ctx.fillStyle = '#111';
  ctx.fillRect(pad, pad, barW, barH);

  const hpFrac = Math.max(0, player.hp / player.maxHp);
  const hpColor = hpFrac > 0.5 ? '#33cc33' : hpFrac > 0.25 ? '#cccc00' : '#cc2222';
  ctx.fillStyle = hpColor;
  ctx.fillRect(pad, pad, Math.round(barW * hpFrac), barH);

  ctx.strokeStyle = '#555';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, barW, barH);

  ctx.fillStyle = '#fff';
  ctx.font = '10px monospace';
  ctx.fillText('HP', pad + 4, pad + 11);

  // ── Score (top-right) ────────────────────────────────────────────────────
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px monospace';
  const scoreText = 'SCORE: ' + score;
  ctx.fillText(scoreText, CANVAS_W - pad - ctx.measureText(scoreText).width, pad + 13);

  // ── Level + wave progress (top-center) ──────────────────────────────────
  const lvlText = 'WAVE ' + level;
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#ffee88';
  const lvlW = ctx.measureText(lvlText).width;
  ctx.fillText(lvlText, CANVAS_W / 2 - lvlW / 2, pad + 14);

  // Wave progress bar
  if (levelManager) {
    const pbW = 120, pbH = 5;
    const pbX = CANVAS_W / 2 - pbW / 2;
    const pbY = pad + 18;
    ctx.fillStyle = '#333';
    ctx.fillRect(pbX, pbY, pbW, pbH);
    ctx.fillStyle = '#ffee44';
    ctx.fillRect(pbX, pbY, Math.round(pbW * levelManager.getProgress()), pbH);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.strokeRect(pbX, pbY, pbW, pbH);
  }

  // ── Low HP vignette ──────────────────────────────────────────────────────
  if (player.hp / player.maxHp < 0.25) {
    const pulse = 0.2 + Math.abs(Math.sin(performance.now() / 400)) * 0.25;
    const grad = ctx.createRadialGradient(
      CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.2,
      CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.75
    );
    grad.addColorStop(0, 'rgba(180,0,0,0)');
    grad.addColorStop(1, `rgba(180,0,0,${pulse})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
}

function drawCrosshair(ctx, mx, my) {
  const size = 10, gap = 4, r = 7;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  // Horizontal
  ctx.beginPath();
  ctx.moveTo(mx - size - gap, my);
  ctx.lineTo(mx - gap, my);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(mx + gap, my);
  ctx.lineTo(mx + size + gap, my);
  ctx.stroke();
  // Vertical
  ctx.beginPath();
  ctx.moveTo(mx, my - size - gap);
  ctx.lineTo(mx, my - gap);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(mx, my + gap);
  ctx.lineTo(mx, my + size + gap);
  ctx.stroke();
  // Circle
  ctx.beginPath();
  ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.stroke();
}
