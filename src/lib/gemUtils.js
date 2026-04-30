import gemAttributes from '../data/gemAttributes.json';

export const gemColors = {
  str: '#FF6B6B',
  dex: '#6BFF6B',
  int: '#6B9FFF',
  white: '#FFFFFF',
  support: '#9B88FF'
};

export function inferGemAttr({ nameSpec = '', skillId = '', gemId = '' } = {}) {
  const normalizedName = nameSpec.toString().toLowerCase();
  
  // 1. Exact dictionary lookup from RePoE data
  if (gemAttributes[normalizedName]) {
    return gemAttributes[normalizedName];
  }
  // Try appending ' support' if PoB omitted it
  if (gemAttributes[`${normalizedName} support`]) {
    return gemAttributes[`${normalizedName} support`];
  }
  
  // 2. Stripped lookup (in case of Vaal or Awakened prefixes not strictly matching)
  const strippedName = normalizedName.replace(/^(vaal |awakened |superior |anomalous |divergent |phantasmal )+/i, '').trim();
  if (gemAttributes[strippedName]) {
    return gemAttributes[strippedName];
  }
  if (gemAttributes[`${strippedName} support`]) {
    return gemAttributes[`${strippedName} support`];
  }

  // 3. Fallback check for support gems
  const normalizedSkillId = skillId.toString().toLowerCase();
  const normalizedGemId = gemId.toString().toLowerCase();
  if (normalizedName.includes('support') || normalizedSkillId.includes('support') || normalizedGemId.includes('support')) {
    return 'support';
  }

  // Default fallback
  return 'int';
}

export function getGemColor(gem) {
  // Always dynamically evaluate the attribute based on the latest RePoE data.
  // We ignore gem.attr from the database because it might contain legacy incorrect values
  // (like 'int' for Flame Golem), unless it's explicitly 'white'.
  const effectiveAttr = gem?.attr === 'white' 
    ? 'white'
    : inferGemAttr({
        nameSpec: gem?.name || gem?.nameSpec || '',
        skillId: gem?.skillId || '',
        gemId: gem?.gemId || ''
      });

  const color = gemColors[effectiveAttr] || 'var(--accent-cyan)';
  
  return color;
}
