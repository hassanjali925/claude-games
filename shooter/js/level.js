class LevelManager {
  constructor(config, extraMult) {
    this.config = config;
    this.extraMult = extraMult || 1;
    this.enemiesSpawned = 0;
    this.enemiesKilled = 0;
    this.spawnTimer = 1.5; // short delay before first spawn
    this._complete = false;
  }

  update(dt, enemies, game) {
    if (this._complete) return;

    this.spawnTimer -= dt;

    const remaining = this.config.totalEnemies - this.enemiesSpawned;
    const onScreen = enemies.length;

    if (
      this.spawnTimer <= 0 &&
      remaining > 0 &&
      onScreen < this.config.maxSimultaneous
    ) {
      const pos = spawnEdgePosition(CANVAS_W, CANVAS_H);
      const type = pickRandom(this.config.enemyTypes);
      enemies.push(new Enemy(pos.x, pos.y, type, {
        speedMult: this.config.speedMult * this.extraMult,
        hpMult: this.config.hpMult * this.extraMult,
      }));
      this.enemiesSpawned++;
      this.spawnTimer = this.config.spawnInterval;
    }

    // Completed: all enemies spawned AND all killed
    if (this.enemiesSpawned >= this.config.totalEnemies && enemies.length === 0) {
      this._complete = true;
    }
  }

  isComplete() {
    return this._complete;
  }

  getBonusPoints(level) {
    return (level || 1) * 100;
  }

  getProgress() {
    return this.enemiesKilled / this.config.totalEnemies;
  }
}
