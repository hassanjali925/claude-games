# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Git workflow

After completing any meaningful unit of work, commit the changes and push to the GitHub remote so progress is never lost:

```bash
git add <specific files>
git commit -m "short, descriptive present-tense message"
git push
```

Commit messages should describe *what changed and why* in plain English. Commit at logical checkpoints — after a feature works, a bug is fixed, or a self-contained refactor is done — not at the end of a session.

## Running the games

Both games are plain HTML — open them directly in a browser, no build step or server needed:

- **Tic-tac-toe:** open `tictactoe.html`
- **Retro Shooter:** open `shooter/index.html`

## Project structure

```
tictactoe.html          # Self-contained game (HTML + CSS + JS in one file)
shooter/
  index.html            # Entry point; sets script load order
  css/style.css
  js/
    constants.js        # CANVAS_W/H, PALETTE color map, LEVELS config array
    utils.js            # Pure math helpers (dist, clamp, normalize, etc.)
    sprites.js          # Pixel-art renderer + all draw* functions + particle spawners
    entities.js         # Bullet, Particle, Player, Enemy classes
    level.js            # LevelManager class (spawning, wave completion)
    hud.js              # drawHUD, drawCrosshair, render*Overlay functions
    menu.js             # renderMenu, renderPaused, renderLevelComplete, renderGameOver
    game.js             # Game class — main loop, input, collision, state machine
```

## Shooter architecture

### Script load order (index.html)
`constants.js → utils.js → sprites.js → entities.js → level.js → hud.js → menu.js → game.js`

All files share a single global scope — there are no modules. New files must be added to `index.html` in dependency order.

### Game state machine (`Game` class)
States: `MENU → PLAYING ↔ PAUSED → LEVEL_COMPLETE → PLAYING` (or `GAME_OVER → MENU`). The `_update` and `_render` methods branch on `this.state`.

### Pixel-art sprite system (`sprites.js`)
Sprites are 2D arrays of single-character keys (e.g. `'R'`, `'G'`, `'_'`). `drawPixelSprite(ctx, frame, PALETTE, pixelSize, offsetX, offsetY)` maps each key through `PALETTE` in `constants.js` and draws filled rectangles. `'_'` is transparent. All entity draw functions (`drawPlayer`, `drawGrunt`, `drawCharger`, `drawShooter`) rotate the canvas to face the entity's angle before drawing.

### Adding a new enemy type
1. Add stats to the `Enemy` constructor in `entities.js` (new `else if` branch for the type string)
2. Add `update<Type>` and `draw<Type>` methods / functions
3. Add the sprite frame array and draw function in `sprites.js`
4. Add a color to `PALETTE` in `constants.js` if needed
5. Reference the type string in the `enemyTypes` arrays inside `LEVELS` in `constants.js`

### Adding a new wave/level
Add an entry to the `LEVELS` array in `constants.js`. After all 5 waves are beaten, `extraMult` grows by 0.25 each loop, scaling enemy speed and HP via `LevelManager`.
