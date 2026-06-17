const CANVAS_W = 800;
const CANVAS_H = 600;

const PALETTE = {
  '_': null,
  'W': '#ffffff',
  'B': '#111111',
  'S': '#888888',
  'F': '#f4a460',
  'H': '#3a2800',
  'G': '#3d8b3d',
  'K': '#1f4f1f',
  'Y': '#ffee00',
  'U': '#cc8800',
  'R': '#dd3333',
  'r': '#991111',
  'O': '#dd7700',
  'o': '#994400',
  'P': '#9933cc',
  'p': '#661188',
  'E': '#ff4444',
  'C': '#44aaff',
  'N': '#222244',
};

// Weights: pick type randomly from array (repeated entries = higher weight)
const LEVELS = [
  {
    level: 1,
    totalEnemies: 8,
    spawnInterval: 3.0,
    maxSimultaneous: 3,
    enemyTypes: ['grunt'],
    speedMult: 1.0,
    hpMult: 1.0,
    bgColor: '#080810',
    message: 'WAVE 1',
    subMessage: "They're coming!"
  },
  {
    level: 2,
    totalEnemies: 14,
    spawnInterval: 2.5,
    maxSimultaneous: 4,
    enemyTypes: ['grunt', 'grunt', 'charger'],
    speedMult: 1.15,
    hpMult: 1.2,
    bgColor: '#081008',
    message: 'WAVE 2',
    subMessage: 'Faster and tougher!'
  },
  {
    level: 3,
    totalEnemies: 20,
    spawnInterval: 2.0,
    maxSimultaneous: 6,
    enemyTypes: ['grunt', 'charger', 'shooter'],
    speedMult: 1.3,
    hpMult: 1.4,
    bgColor: '#100808',
    message: 'WAVE 3',
    subMessage: 'They shoot back!'
  },
  {
    level: 4,
    totalEnemies: 30,
    spawnInterval: 1.5,
    maxSimultaneous: 8,
    enemyTypes: ['grunt', 'charger', 'charger', 'shooter', 'bomber'],
    speedMult: 1.5,
    hpMult: 1.7,
    bgColor: '#100c08',
    message: 'WAVE 4',
    subMessage: 'Bombers incoming!'
  },
  {
    level: 5,
    totalEnemies: 40,
    spawnInterval: 1.2,
    maxSimultaneous: 10,
    enemyTypes: ['grunt', 'charger', 'shooter', 'shooter', 'bomber', 'bomber'],
    speedMult: 1.8,
    hpMult: 2.0,
    bgColor: '#0c0810',
    message: 'FINAL WAVE',
    subMessage: 'Survive!'
  }
];
