export const BUILD_TAGS = {
  // Damage Types
  damage: {
    fire: { label: 'Fire', color: '#FF6B6B', icon: '🔥' },
    cold: { label: 'Cold', color: '#6B9FFF', icon: '❄️' },
    lightning: { label: 'Lightning', color: '#FFD93D', icon: '⚡' },
    chaos: { label: 'Chaos', color: '#9B59B6', icon: '🌀' },
    elemental: { label: 'Elemental', color: '#E74C3C', icon: '🌟' },
    physical: { label: 'Physical', color: '#95A5A6', icon: '⚔️' },
    holy: { label: 'Holy', color: '#F39C12', icon: '✨' }
  },

  // Attack/Spell Types
  type: {
    attack: { label: 'Attack', color: '#E67E22', icon: '🗡️' },
    spell: { label: 'Spell', color: '#3498DB', icon: '📖' },
    melee: { label: 'Melee', color: '#C0392B', icon: '⚔️' },
    range: { label: 'Ranged', color: '#27AE60', icon: '🏹' },
    minion: { label: 'Minion', color: '#8E44AD', icon: '👾' },
    totem: { label: 'Totem', color: '#16A085', icon: '🗿' },
    trap: { label: 'Trap', color: '#D35400', icon: '🕳️' },
    mine: { label: 'Mine', color: '#7F8C8D', icon: '💣' },
    brand: { label: 'Brand', color: '#E74C3C', icon: '🔮' }
  },

  // Damage Mechanics
  mechanics: {
    bleed: { label: 'Bleed', color: '#C0392B', icon: '🩸' },
    poison: { label: 'Poison', color: '#27AE60', icon: '☠️' },
    ignite: { label: 'Ignite', color: '#E67E22', icon: '🔥' },
    ailments: { label: 'Ailments', color: '#E74C3C', icon: '🌟' },
    DoT: { label: 'DoT', color: '#9B59B6', icon: '⏳' },
    crit: { label: 'Critical', color: '#F39C12', icon: '💥' },
    'non-crit': { label: 'Non-Crit', color: '#3498DB', icon: '🛡️' }
  },

  // Defense Types
  defense: {
    life: { label: 'Life', color: '#E74C3C', icon: '❤️' },
    CI: { label: 'CI', color: '#3498DB', icon: '🧊' },
    MoM: { label: 'MoM', color: '#3498DB', icon: '🧠' },
    armour: { label: 'Armour', color: '#95A5A6', icon: '🛡️' },
    evasion: { label: 'Evasion', color: '#27AE60', icon: '💨' },
    'energy-shield': { label: 'Energy Shield', color: '#3498DB', icon: '🔮' },
    block: { label: 'Block', color: '#F39C12', icon: '🛡️' },
    'spell-block': { label: 'Spell Block', color: '#9B59B6', icon: '🔮' }
  },

  // Build Archetypes
  archetype: {
    cyclone: { label: 'Cyclone', color: '#E74C3C', icon: '🌪️' },
    'righteous-fire': { label: 'Righteous Fire', color: '#E67E22', icon: '🔥' },
    boneshatter: { label: 'Boneshatter', color: '#95A5A6', icon: '💀' },
    spark: { label: 'Spark', color: '#3498DB', icon: '⚡' },
    'ball-lightning': { label: 'Ball Lightning', color: '#F39C12', icon: '⚡' },
    'ice-shot': { label: 'Ice Shot', color: '#6B9FFF', icon: '🏹' },
    'tornado-shot': { label: 'Tornado Shot', color: '#27AE60', icon: '🌪️' },
    summoner: { label: 'Summoner', color: '#8E44AD', icon: '👾' },
    totem: { label: 'Totem', color: '#16A085', icon: '🗿' },
    trapper: { label: 'Trapper', color: '#D35400', icon: '🕳️' }
  },

  // Difficulty/Cost
  difficulty: {
    'league-starter': { label: 'League Starter', color: '#27AE60', icon: '🚀' },
    beginner: { label: 'Beginner', color: '#2ECC71', icon: '🌱' },
    intermediate: { label: 'Intermediate', color: '#F39C12', icon: '📈' },
    advanced: { label: 'Advanced', color: '#E74C3C', icon: '🎯' },
    budget: { label: 'Budget', color: '#2ECC71', icon: '💰' },
    'mid-tier': { label: 'Mid-Tier', color: '#F39C12', icon: '💎' },
    expensive: { label: 'Expensive', color: '#E74C3C', icon: '👑' },
    endgame: { label: 'Endgame', color: '#9B59B6', icon: '🏆' }
  },

  // Content Types
  content: {
    mapping: { label: 'Mapping', color: '#3498DB', icon: '🗺️' },
    bossing: { label: 'Bossing', color: '#E74C3C', icon: '👹' },
    delve: { label: 'Delve', color: '#95A5A6', icon: '⛏️' },
    blight: { label: 'Blight', color: '#27AE60', icon: '🌿' },
    heist: { label: 'Heist', color: '#D35400', icon: '💼' },
    ritual: { label: 'Ritual', color: '#9B59B6', icon: '🎭' },
    pvp: { label: 'PvP', color: '#E74C3C', icon: '⚔️' },
    'speed-farm': { label: 'Speed Farm', color: '#F39C12', icon: '⚡' }
  },

  // Unique Mechanics
  special: {
    ascendance: { label: 'Ascendance', color: '#E74C3C', icon: '🌟' },
    'low-life': { label: 'Low Life', color: '#E74C3C', icon: '❤️' },
    zerphi: { label: 'Zerphi', color: '#3498DB', icon: '🧪' },
    indigon: { label: 'Indigon', color: '#9B59B6', icon: '🔮' },
    'corrupted-blood': { label: 'Corrupted Blood', color: '#C0392B', icon: '🩸' },
    'phys-to-lightning': { label: 'Phys to Lightning', color: '#F39C12', icon: '⚡' }
  }
};

// Flatten all tags for easier access
export const ALL_TAGS = Object.entries(BUILD_TAGS).reduce((acc, [category, tags]) => {
  Object.entries(tags).forEach(([key, value]) => {
    acc[key] = { ...value, category };
  });
  return acc;
}, {});

// Get all tags as array for rendering
export const TAG_OPTIONS = Object.entries(ALL_TAGS).map(([key, value]) => ({
  id: key,
  ...value
}));
