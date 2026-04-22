import { unzlibSync } from 'fflate';

/**
 * Fetches and decodes a pobb.in link into structured build data.
 * Process: fetch raw → base64 decode → zlib inflate → XML parse → extract
 */
export async function parsePobLink(pobUrl) {
  try {
    // Extract the build ID from the URL
    const match = pobUrl.match(/pobb\.in\/([a-zA-Z0-9_-]+)/);
    if (!match) throw new Error('Invalid pobb.in URL. Please use a link like https://pobb.in/XXXX');
    
    const buildId = match[1];
    console.log('Fetching PoB data via internal API for build:', buildId);

    // Use our internal Vercel API route to bypass CORS
    const apiUrl = `/api/pob-fetch?id=${buildId}`;
    const res = await fetch(apiUrl);
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `Server error (HTTP ${res.status}). Please try again.`);
    }

    const rawBase64 = await res.text();
    
    if (!rawBase64 || rawBase64.length < 50) {
      throw new Error('Received invalid or empty data. Is the build private?');
    }

    // Decode: URL-safe Base64 → binary → zlib inflate → UTF-8 XML
    let normalized = rawBase64.trim().replace(/-/g, '+').replace(/_/g, '/');
    
    // Add padding if needed
    while (normalized.length % 4 !== 0) {
      normalized += '=';
    }

    let inflated;
    try {
      const binaryStr = atob(normalized);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      inflated = unzlibSync(bytes);
    } catch (err) {
      console.error('Decoding/Inflation failed:', err);
      throw new Error('Failed to decompress build data. The link might be corrupted or outdated.');
    }

    const xmlStr = new TextDecoder('utf-8').decode(inflated);

    // Parse XML
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlStr, 'text/xml');
    
    // Check for XML parsing errors
    const parseError = xml.querySelector('parsererror');
    if (parseError) {
      throw new Error('Failed to parse build XML. Data structure might have changed.');
    }

    return extractBuildData(xml, buildId);
  } catch (err) {
    console.error('PoB Parser Error:', err);
    throw err;
  }
}

function extractBuildData(xml, buildId) {
  const buildEl = xml.querySelector('Build');
  const treeSpec = xml.querySelector('Tree Spec');
  const itemsEl = xml.querySelector('Items');

  // --- Core Build Info ---
  const build = {
    id: buildId,
    className: buildEl?.getAttribute('className') || 'Unknown',
    ascendancy: buildEl?.getAttribute('ascendClassName') || 'Unknown',
    level: parseInt(buildEl?.getAttribute('level') || '1'),
    bandit: buildEl?.getAttribute('bandit') || 'None',
  };

  // --- Player Stats ---
  const statMap = {};
  xml.querySelectorAll('Build PlayerStat').forEach(el => {
    statMap[el.getAttribute('stat')] = parseFloat(el.getAttribute('value'));
  });

  const stats = {
    dps: formatNumber(statMap['CombinedDPS'] || statMap['TotalDPS'] || 0),
    life: formatNumber(statMap['Life'] || 0),
    es: formatNumber(statMap['EnergyShield'] || 0),
    mana: formatNumber(statMap['ManaUnreserved'] || 0),
    armour: formatNumber(statMap['Armour'] || 0),
    ehp: formatNumber(statMap['TotalEHP'] || 0),
    fireRes: statMap['FireResist'] || 0,
    coldRes: statMap['ColdResist'] || 0,
    lightningRes: statMap['LightningResist'] || 0,
    chaosRes: statMap['ChaosResist'] || 0,
    blockChance: statMap['EffectiveBlockChance'] || 0,
    critChance: statMap['CritChance'] || 0,
    critMulti: statMap['CritMultiplier'] || 1,
    attackSpeed: statMap['Speed'] || 0,
  };

  // --- Passive Tree ---
  const treeUrl = treeSpec?.querySelector('URL')?.textContent?.trim() || null;
  const nodeIds = treeSpec?.getAttribute('nodes')?.split(',') || [];

  // --- Skill Gems (grouped by gear slot) ---
  const skillGroups = [];
  xml.querySelectorAll('Skills SkillSet Skill').forEach(skillEl => {
    const slot = skillEl.getAttribute('slot') || 'Unknown';
    if (!slot || slot === 'Unknown') return;

    const gems = [];
    skillEl.querySelectorAll('Gem').forEach(gemEl => {
      const nameSpec = gemEl.getAttribute('nameSpec');
      const skillId = gemEl.getAttribute('skillId') || '';
      if (!nameSpec) return;
      
      // Definitive attribute detection
      let attr = 'white';
      if (nameSpec.match(/Empower|Determination|Molten|Eviscerate|Volatility|Burning|Brutality|Fire|Melee|Totem|Warcry|Strength|Physical|Blood|Armor|Armour|Shield|Mace|Axe|Strike|Slam|Stance|Guard|Rage|Bleed|Fortify|Shield Charge|Enduring/i)) attr = 'str';
      else if (nameSpec.match(/Enhance|Deadly|Ice|Cold|Bow|Trap|Mine|Arrow|Dexterity|Evasion|Swift|Haste|Projectile|Attack|Poison|Crit|Frenzy|Onslaught|Snipe|Barrage|Grace|Hatred|Plague|Venom|Blade|Whirling|Dash|Blink|Smoke/i)) attr = 'dex';
      else if (nameSpec.match(/Enlighten|Flammability|Automation|Unbound|Ailments|Lightning|Spell|Minion|Aura|Curse|Intelligence|Arcane|Mana|Energy|Wand|Staff|Brand|Golem|Nova|Shock|Blight|Enfeeble|Clarity|Disc|Precision|Herald|Wrath|Zealotry|Malevolence|Discipline/i)) attr = 'int';
      else if (skillId.includes('Support')) attr = 'support';

      gems.push({
        name: nameSpec,
        level: parseInt(gemEl.getAttribute('level') || '1'),
        quality: parseInt(gemEl.getAttribute('quality') || '0'),
        isSupport: skillId.startsWith('Support'),
        enabled: gemEl.getAttribute('enabled') === 'true',
        attr
      });
    });

    if (gems.length > 0) {
      skillGroups.push({ slot, gems });
    }
  });

  // --- Items (equipment) ---
  const slotMap = {};
  itemsEl?.querySelectorAll('ItemSet Slot').forEach(slotEl => {
    const slotName = slotEl.getAttribute('name');
    const itemId = slotEl.getAttribute('itemId');
    if (slotName && itemId) slotMap[itemId] = slotName;
  });

  // Also catch jewels socketed in the tree
  xml.querySelectorAll('Tree Socket').forEach(socketEl => {
    const nodeId = socketEl.getAttribute('nodeId');
    const itemId = socketEl.getAttribute('itemId');
    if (nodeId && itemId) slotMap[itemId] = `Jewel ${nodeId}`;
  });

  const items = [];
  itemsEl?.querySelectorAll('Item').forEach(itemEl => {
    const id = itemEl.getAttribute('id');
    const rawText = itemEl.childNodes[0]?.textContent?.trim() || '';
    const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);

    if (lines.length < 2) return;

    const rarityLine = lines.find(l => l.startsWith('Rarity:'));
    const rarity = rarityLine ? rarityLine.replace('Rarity:', '').trim() : 'Normal';
    
    // Find name and base
    const rarityIdx = lines.indexOf(rarityLine);
    const name = lines[rarityIdx + 1] || 'Unknown';
    const nextLine = lines[rarityIdx + 2] || '';
    const base = (nextLine.includes('Req:') || nextLine.startsWith('---') || nextLine.includes('Item Level:')) ? '' : nextLine;

    // Extract item properties
    const itemLevel = parseInt(lines.find(l => l.startsWith('Item Level:'))?.split(':')[1] || '0');
    const quality = parseInt(lines.find(l => l.startsWith('Quality:'))?.split(':')[1] || '0');
    const corrupted = lines.some(l => l === 'Corrupted');
    
    // Better Mod Extraction Logic
    const metadataKeywords = ['Rarity:', 'Item Level:', 'Quality:', 'LevelReq:', 'Implicits:', '--------', 'Unreleased', 'Unique ID:', 'Sockets:', 'Corrupted', 'Variant:', 'Prefix:', 'Suffix:'];
    
    const modLines = lines.filter(l => {
      const cleanLine = l.replace(/\{[^}]*\}/g, '').trim();
      if (!cleanLine) return false;
      if (metadataKeywords.some(k => cleanLine.startsWith(k))) return false;
      if (cleanLine === name || cleanLine === base) return false;
      return true;
    });

    const anointment = modLines.find(l => l.startsWith('Allocates '));
    const implicitsLine = lines.find(l => l.startsWith('Implicits:'));
    const implicitCount = implicitsLine ? parseInt(implicitsLine.split(':')[1] || '0') : 0;
    
    // Determine category based on slot OR base name (fallback)
    const slot = slotMap[id] || null;
    let category = 'Other';
    if (slot?.includes('Flask') || base.includes('Flask')) category = 'Flask';
    else if (slot?.includes('Jewel') || base.includes('Jewel')) category = 'Jewel';
    else if (slot?.includes('AbyssalJewel')) category = 'Jewel';
    else if (slot?.includes('Tincture') || base.includes('Tincture')) category = 'Tincture';
    else if (slot) category = 'Equipment';

    // Clean raw text for display
    const cleanLines = lines.map(l => l.replace(/\{[^}]*\}/g, '').trim())
      .filter(l => {
        if (!l) return false;
        if (metadataKeywords.some(k => l.startsWith(k))) return false;
        return true;
      });
    
    // Add Name and Base back to the top of cleanRawText
    const cleanRawText = [name, base].filter(Boolean).concat(cleanLines.filter(l => l !== name && l !== base)).join('\n');

    const flaskTypes = ['Life Flask', 'Mana Flask', 'Hybrid Flask', 'Diamond Flask', 'Ruby Flask', 'Sapphire Flask', 'Topaz Flask', 'Granite Flask', 'Quicksilver Flask', 'Jade Flask', 'Quartz Flask', 'Stibnite Flask', 'Sulfur Flask', 'Silver Flask', 'Bismuth Flask', 'Gold Flask', 'Corundum Flask', 'Iron Flask', 'Amethyst Flask'];
    const guessedBase = flaskTypes.find(t => name.includes(t)) || '';
    const finalBase = base || guessedBase || name;

    items.push({
      id,
      slot,
      category,
      name,
      base: finalBase,
      rarity: rarity.toLowerCase(),
      itemLevel,
      quality,
      corrupted,
      anointment,
      implicits: modLines.slice(0, implicitCount),
      explicits: modLines.slice(implicitCount).filter(m => m !== anointment),
      rawText: cleanRawText
    });
  });

  return {
    build,
    stats,
    tree: { url: treeUrl, nodeCount: nodeIds.length },
    skillGroups: deduplicateSkillGroups(skillGroups),
    items: items.filter(i => i.slot), // Only items assigned to a slot
  };
}

function deduplicateSkillGroups(groups) {
  const seen = new Set();
  return groups.filter(g => {
    const key = `${g.slot}::${g.gems.map(gm => gm.name).join(',')}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function formatNumber(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return Math.round(n).toString();
}
