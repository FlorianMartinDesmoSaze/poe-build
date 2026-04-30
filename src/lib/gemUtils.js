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
  
  // 2. Stripped lookup (in case of Vaal or Awakened prefixes not strictly matching)
  const strippedName = normalizedName.replace(/^(vaal |awakened |superior |anomalous |divergent |phantasmal )+/i, '').trim();
  if (gemAttributes[strippedName]) {
    return gemAttributes[strippedName];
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
  // Prioritize attribute requirements over gem name patterns
  if (gem?.attr && !['white', 'support'].includes(gem.attr)) {
    // Use the gem's attribute requirement if available
    console.log(`Using gem attribute: ${gem.attr} -> ${gemColors[gem.attr]}`);
    return gemColors[gem.attr];
  }

  // Fallback to name-based patterns only if no attribute is set
  const effectiveAttr = gem?.attr && !['white', 'support'].includes(gem.attr)
    ? gem.attr
    : inferGemAttr({
        nameSpec: gem?.name || gem?.nameSpec || '',
        skillId: gem?.skillId || '',
        gemId: gem?.gemId || ''
      });

  const color = gemColors[effectiveAttr] || 'var(--accent-cyan)';
  
  return color;
}
