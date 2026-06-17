function renderMenu(ctx, blink) {
  // Title
  ctx.fillStyle = '#ffee44';
  ctx.font = 'bold 56px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RETRO', CANVAS_W / 2, 180);
  ctx.fillStyle = '#ff4444';
  ctx.fillText('SHOOTER', CANVAS_W / 2, 248);

  // Subtitle
  ctx.fillStyle = '#888888';
  ctx.font = '16px monospace';
  ctx.fillText('A top-down action game', CANVAS_W / 2, 295);

  // Blinking prompt
  if (blink) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('CLICK OR PRESS ENTER TO START', CANVAS_W / 2, 370);
  }

  // Controls
  ctx.fillStyle = '#555555';
  ctx.font = '13px monospace';
  ctx.fillText('ARROWS / WASD : Move', CANVAS_W / 2, 450);
  ctx.fillText('MOUSE : Aim', CANVAS_W / 2, 472);
  ctx.fillText('CLICK : Shoot', CANVAS_W / 2, 494);
  ctx.fillText('ESC : Pause', CANVAS_W / 2, 516);

  // Decorative enemies
  ctx.save();
  ctx.translate(150, 240);
  drawGrunt(ctx, 0, 0, 0.5, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(CANVAS_W - 150, 220);
  drawCharger(ctx, 0, 0, Math.PI - 0.5, 'PATROL');
  ctx.restore();

  ctx.save();
  ctx.translate(150, 350);
  drawShooter(ctx, 0, 0, 0.8, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(CANVAS_W - 150, 350);
  drawBomber(ctx, 0, 0, false);
  ctx.restore();

  ctx.textAlign = 'left';
}

function renderPaused(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CANVAS_W / 2, CANVAS_H / 2 - 20);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#aaaaaa';
  ctx.fillText('Press ESC to resume', CANVAS_W / 2, CANVAS_H / 2 + 30);
  ctx.textAlign = 'left';
}

function renderLevelComplete(ctx, level, score, config, blink) {
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.fillStyle = '#44ff44';
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WAVE CLEARED!', CANVAS_W / 2, CANVAS_H / 2 - 90);

  ctx.fillStyle = '#ffee44';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('Wave ' + level + ' complete', CANVAS_W / 2, CANVAS_H / 2 - 40);

  ctx.fillStyle = '#ffffff';
  ctx.font = '18px monospace';
  ctx.fillText('Score: ' + score, CANVAS_W / 2, CANVAS_H / 2 + 10);

  const bonusText = 'Wave bonus: +' + ((level) * 100);
  ctx.fillStyle = '#ffee88';
  ctx.fillText(bonusText, CANVAS_W / 2, CANVAS_H / 2 + 40);

  if (blink) {
    ctx.fillStyle = '#aaffaa';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('CLICK OR PRESS ENTER for next wave', CANVAS_W / 2, CANVAS_H / 2 + 90);
  }

  ctx.fillStyle = '#666';
  ctx.font = '14px monospace';
  ctx.fillText('ESC — Main Menu', CANVAS_W / 2, CANVAS_H / 2 + 120);

  ctx.textAlign = 'left';
}

function renderGameOver(ctx, score, blink) {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.fillStyle = '#ff4444';
  ctx.font = 'bold 54px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', CANVAS_W / 2, CANVAS_H / 2 - 80);

  ctx.fillStyle = '#ffffff';
  ctx.font = '22px monospace';
  ctx.fillText('Final Score: ' + score, CANVAS_W / 2, CANVAS_H / 2 - 20);

  if (blink) {
    ctx.fillStyle = '#ff8888';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('CLICK OR PRESS ENTER to play again', CANVAS_W / 2, CANVAS_H / 2 + 50);
  }

  ctx.fillStyle = '#666';
  ctx.font = '14px monospace';
  ctx.fillText('ESC — Main Menu', CANVAS_W / 2, CANVAS_H / 2 + 80);

  ctx.textAlign = 'left';
}
