export const gemColors = {
  str: '#FF6B6B',
  dex: '#6BFF6B',
  int: '#6B9FFF',
  white: '#FFFFFF',
  support: '#9B88FF'
};

const supportPattern = /\b(?:support|awakened support|superior support|support gem|cast on critical strike|cast when stunned|cast on death|spell echo|faster attacks|faster casting|faster projectiles|increased area of effect|concentrated effect|elemental damage with attacks|physical damage with attacks|melee physical damage|cold to fire|arcane surge|blood magic|spell suppression|void manipulation)\b/i;
const strPattern = /\b(?:mark on hit|cast when damage taken|more duration|less duration|increased duration|reduced duration|spell echo|faster attacks|faster casting|faster projectiles|increased area of effect|concentrated effect|elemental damage with attacks|physical damage with attacks|melee physical damage|cold to fire|blood magic|meat shield|minion life|pulverise|empower|enlighten|determination|precision|strike|smite|sunder|cleave|bash|molten|earthquake|infernal|riposte|slam|mace|axe|sword|fist|power charge|warcry|shield charge|shield crush|fortify|brutality|blood|melee)\b/i;
const dexPattern = /\b(?:bow|arrow|trap|mine|projectile|frenzy|dash|barrage|evasion|poison|snipe|venom|flicker|puncture|pierce|tornado|whirling|blade vortex|bladefall|spell dodge|damage over time)\b/i;
const intPattern = /\b(?:spell|aura|brand|curse|totem|golem|minion|nova|orb|ball|beam|wave|arc|spark|lightning|cold|ice|fire|blight|discharge|storm|vortex|essence|hex|haunt|summon|detonate|ignite|shock|enfeeble|clarity|herald|wrath|discipline|zealotry|malevolence|vulnerability|tempest|ballista|siphon|arcane|channel|rift|conduit|blink)\b/i;
const supportGemIdPattern = /SupportGem|Support/i;

export function inferGemAttr({ nameSpec = '', skillId = '', gemId = '' } = {}) {
  const normalizedName = nameSpec.toString().toLowerCase();
  const normalizedSkillId = skillId.toString().toLowerCase();
  const normalizedGemId = gemId.toString().toLowerCase();

  // Direct string matching for problematic gems
  if (normalizedName.includes('frostblink') || normalizedSkillId.includes('frostblink') || normalizedGemId.includes('frostblink')) {
    return 'int';
  }

  if (strPattern.test(normalizedName) || strPattern.test(normalizedSkillId) || strPattern.test(normalizedGemId)) {
    return 'str';
  }

  if (dexPattern.test(normalizedName) || dexPattern.test(normalizedSkillId) || dexPattern.test(normalizedGemId)) {
    return 'dex';
  }

  if (intPattern.test(normalizedName) || intPattern.test(normalizedSkillId) || intPattern.test(normalizedGemId)) {
    return 'int';
  }

  if (supportPattern.test(normalizedSkillId) || supportPattern.test(normalizedName) || supportGemIdPattern.test(normalizedGemId)) {
    return 'support';
  }

  if (dexPattern.test(normalizedName) || dexPattern.test(normalizedSkillId) || dexPattern.test(normalizedGemId)) {
    return 'dex';
  }

  if (intPattern.test(normalizedName) || intPattern.test(normalizedSkillId) || intPattern.test(normalizedGemId)) {
    return 'int';
  }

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
  
  // Debug logging for special cases
  if (gem?.name?.toLowerCase().includes('frostblink')) {
    console.log('Frostblink fallback: using pattern-based color ->', color);
  }
  if (gem?.name?.toLowerCase().includes('flame golem')) {
    console.log('Flame Golem fallback: using pattern-based color ->', color);
  }

  return color;
}
