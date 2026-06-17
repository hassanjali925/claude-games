function distSq(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy;
}

function dist(ax, ay, bx, by) {
  return Math.sqrt(distSq(ax, ay, bx, by));
}

function circlesOverlap(ax, ay, ar, bx, by, br) {
  const r = ar + br;
  return distSq(ax, ay, bx, by) < r * r;
}

function normalize(vx, vy) {
  const len = Math.sqrt(vx * vx + vy * vy);
  if (len === 0) return { x: 0, y: 0 };
  return { x: vx / len, y: vy / len };
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(randRange(min, max + 1));
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function spawnEdgePosition(w, h, margin) {
  margin = margin || 30;
  const edge = randInt(0, 3);
  switch (edge) {
    case 0: return { x: randRange(0, w), y: -margin };
    case 1: return { x: randRange(0, w), y: h + margin };
    case 2: return { x: -margin,         y: randRange(0, h) };
    case 3: return { x: w + margin,      y: randRange(0, h) };
  }
}
