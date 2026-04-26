import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import PoETooltip from '../components/PoETooltip';
import { getBuildGuide } from '../services/supabase';
import { ALL_TAGS } from '../data/buildTags';
import { getGemColor } from '../lib/gemUtils.js';

const rarityColors = { 
  normal: '#FFFFFF', magic: '#8888FF', rare: '#FFFF77', unique: '#AF6025', relic: '#E9C83D',
  faded: 'rgba(255,255,255,0.4)',
  gem: '#1AA29B', fire: '#FF6B35', cold: '#6BB5FF', lightning: '#FFD700'
};

function normalizeName(str) {
  if (!str) return '';
  if (str === str.toUpperCase() && str.length > 1) {
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  }
  return str;
}

const iconAliasMap = {
  'Twilight Regalia': 'Vaal Regalia',
  'Cabalist Regalia': 'Vaal Regalia',
  'Destroyer Regalia': 'Vaal Regalia',
  "Lich's Circlet": 'Hubris Circlet',
};

function formatIconName(rawName) {
  if (!rawName) return '';
  let name = normalizeName(rawName);
  name = name.replace(/^(Foulborn|Shiny|Relic|Valdo's|Ancient|Timeless|Transfigured|Anomalous|Divergent|Phantasmal)\s+/i, '');
  name = name.replace(/\s*\(.*\)/g, '').trim();
  return name;
}

function buildIconUrl(name, width = 120) {
  if (!name) return null;
  const fileName = `${name.replace(/\s+/g, '_')}_inventory_icon.png`;
  const encoded = encodeURIComponent(fileName);
  return `https://poewiki.net/wiki/Special:FilePath/${encoded}${width ? `?width=${width}` : ''}`;
}

function getItemIconUrls(item) {
  if (!item) return [];
  const isUniqueLike = item.rarity === 'unique' || item.rarity === 'relic';
  const primaryName = formatIconName((isUniqueLike ? item.name : item.base) || item.base || item.name);
  const baseName = formatIconName(item.base || item.name);
  const candidates = new Set();

  if (primaryName) candidates.add(primaryName);
  if (baseName) candidates.add(baseName);

  if (iconAliasMap[primaryName]) {
    candidates.add(iconAliasMap[primaryName]);
  }
  if (iconAliasMap[baseName]) {
    candidates.add(iconAliasMap[baseName]);
  }

  if (primaryName.includes("'") || primaryName.includes('’')) {
    candidates.add(primaryName.replace(/['’]/g, '’'));
    candidates.add(primaryName.replace(/['’]/g, ''));
  }
  if (baseName.includes("'") || baseName.includes('’')) {
    candidates.add(baseName.replace(/['’]/g, '’'));
    candidates.add(baseName.replace(/['’]/g, ''));
  }

  return [...candidates].flatMap(name => [buildIconUrl(name, 120), buildIconUrl(name, null)]).filter(Boolean);
}

export default function BuildGuideDetailPage() {
  const { id } = useParams();
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tooltip, setTooltip] = useState({ item: null, visible: false, x: 0, y: 0 });
  
  useEffect(() => {
    async function load() {
      setLoading(true);
      // Try local first
      try {
        const localGuides = JSON.parse(localStorage.getItem('poe_guides') || '[]');
        const found = localGuides.find(g => g.id === id);
        if (found) {
          setGuide(found);
          setLoading(false);
          return;
        }
      } catch (e) { console.warn('Local storage error:', e); }

      // Try Supabase
      const { data, error } = await getBuildGuide(id);
      if (error) {
        console.error('Supabase error:', error);
      }
      if (data) {
        // Map Supabase schema back to app schema
        setGuide({
          id: data.id,
          title: data.name,
          overview: data.overview,
          tips: data.tips,
          pros: data.pros || [],
          cons: data.cons || [],
          buildData: {
            build: { ascendancy: data.class, className: data.class, level: data.level },
            stats: data.stats,
            items: data.items,
            skillGroups: data.skill_groups,
            tree: { url: null, nodeCount: 0 } // Tree storage pending
          }
        });
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <main><div className="glass-panel" style={{ padding: '3rem', marginTop: '2rem', textAlign: 'center' }}>Loading build...</div></main>;

  if (!guide) {
    return (
      <main>
        <div className="glass-panel" style={{ padding: '3rem', marginTop: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-dim)' }}>Guide not found.</p>
          <Link to="/build-guides" className="future-btn" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'none' }}>← Back to Guides</Link>
        </div>
      </main>
    );
  }

  const { buildData, title, tags, overview, pros, cons, tips } = guide;
  const { build, stats, skillGroups, items, tree } = buildData;

  const handleMouseMove = (e, item) => {
    setTooltip({ item, visible: true, x: e.clientX, y: e.clientY });
  };

  const hideTooltip = () => setTooltip({ ...tooltip, visible: false });

  // Map items by slot for easy inventory lookup
  const itemMap = {};
  items.forEach(item => { itemMap[item.slot] = item; });

  return (
    <main>
      <PoETooltip {...tooltip} />

      {/* Header */}
      <div className="glass-panel" style={{ marginTop: '2rem', padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.5rem' }}>
              {build.className} · {build.ascendancy}
            </div>
            <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 300, color: 'var(--text-main)', lineHeight: 1.2 }}>{title}</h1>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              {(tags || []).map((tagData, index) => {
                // Handle both old string format and new array format
                let tagId, tag;
                
                if (typeof tagData === 'string') {
                  // Old format: tag is a string like "fire" or "chaos"
                  tagId = tagData.trim();
                  tag = ALL_TAGS[tagId];
                } else if (typeof tagData === 'object' && tagData.id) {
                  // New format: tag is an object with id, label, etc.
                  tagId = tagData.id;
                  tag = ALL_TAGS[tagId];
                } else {
                  // Fallback: try to use as tagId directly
                  tagId = tagData;
                  tag = ALL_TAGS[tagId];
                }
                
                if (!tag) {
                  // Fallback for unknown tags - use cyan styling
                  return (
                    <span 
                      key={tagId || index} 
                      style={{ 
                        padding: '0.25rem 0.75rem', 
                        background: 'rgba(0,240,255,0.08)', 
                        border: '1px solid rgba(0,240,255,0.2)', 
                        borderRadius: '50px', 
                        fontSize: '0.8rem', 
                        color: 'var(--accent-cyan)'
                      }}
                    >
                      {typeof tagData === 'string' ? tagData : (tagData.label || tagData)}
                    </span>
                  );
                }
                
                return (
                  <span 
                    key={tagId} 
                    style={{ 
                      padding: '0.25rem 0.75rem', 
                      background: `${tag.color}15`, 
                      border: `1px solid ${tag.color}40`, 
                      borderRadius: '50px', 
                      fontSize: '0.8rem', 
                      color: tag.color,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <span>{tag.icon}</span>
                    {tag.label}
                  </span>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link to={`/build-guides/create?edit=${id}`} style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', textDecoration: 'none' }}>Edit Guide ✎</Link>
            <a href={guide.pobUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textDecoration: 'none' }}>Open in PoB ↗</a>
            <span style={{ padding: '0.5rem 1.25rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '50px', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
              Lv {build.level}
            </span>
          </div>
        </div>
      </div>

        {/* Main Content Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: '2rem', marginTop: '2rem', alignItems: 'start' }}>
          {/* LEFT: Main content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* Inventory Visualizer */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <SectionTitle>Inventory & Equipment</SectionTitle>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', alignItems: 'center' }}>
                <InventoryGrid 
                  itemMap={itemMap} 
                  onHover={handleMouseMove}
                  onLeave={hideTooltip}
                />

                {/* Flasks & Tinctures */}
                <div style={{ width: '100%', maxWidth: '600px' }}>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1.5rem', textAlign: 'center' }}>Flasks & Tinctures</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                    <FlaskGrid items={(items || []).filter(i => i.category === 'Flask')} onHover={handleMouseMove} onLeave={hideTooltip} />
                    <TinctureGrid items={(items || []).filter(i => i.category === 'Tincture')} onHover={handleMouseMove} onLeave={hideTooltip} />
                  </div>
                </div>

                {/* Jewels */}
                <div style={{ width: '100%', maxWidth: '600px' }}>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1.5rem', textAlign: 'center' }}>Jewels</div>
                  <JewelGrid items={(items || []).filter(i => i.category === 'Jewel')} onHover={handleMouseMove} onLeave={hideTooltip} />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {overview && (
                  <div className="glass-panel" style={{ padding: '1.5rem', overflow: 'hidden' }}>
                    <SectionTitle>Overview</SectionTitle>
                    <p style={{ 
                      color: 'var(--text-dim)', 
                      lineHeight: 1.6, 
                      margin: 0, 
                      fontSize: '0.95rem',
                      overflowWrap: 'anywhere',
                      wordBreak: 'break-word'
                    }}>{overview}</p>
                  </div>
                )}
                {(pros || []).length > 0 && (
                  <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '3px solid #6BFF6B' }}>
                    <SectionTitle>Pros</SectionTitle>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                      {(pros || []).map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                )}
                {(cons || []).length > 0 && (
                  <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '3px solid #FF6B6B' }}>
                    <SectionTitle>Cons</SectionTitle>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                      {(cons || []).map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Skill Links */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <SectionTitle>Skill Links</SectionTitle>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {(skillGroups || []).filter(g => !g.slot.includes('Swap')).map((group, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{group.slot}</span>
                      <span style={{ opacity: 0.5 }}>{(group.gems || []).length}L</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {(group.gems || []).map((gem, j) => (
                        <div key={j} style={{ 
                          display: 'flex', alignItems: 'center', gap: '0.75rem',
                          paddingLeft: gem.isSupport ? '1.5rem' : '0',
                          opacity: gem.enabled ? 1 : 0.5
                        }}>
                          {gem.isSupport && (
                            <div style={{ width: '8px', height: '8px', borderLeft: '1px solid rgba(255,255,255,0.2)', borderBottom: '1px solid rgba(255,255,255,0.2)', marginTop: '-8px' }} />
                          )}
                          <div style={{ 
                            color: getGemColor(gem), 
                            fontWeight: gem.isSupport ? 400 : 700,
                            fontSize: gem.isSupport ? '0.9rem' : '1rem'
                          }}>
                            {gem.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>
                            Lv {gem.level} {gem.quality > 0 && `Q${gem.quality}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips Section */}
            {tips && (
              <div className="glass-panel" style={{ padding: '2rem', maxWidth: '100%', overflow: 'hidden' }}>
                <SectionTitle>Guide Notes</SectionTitle>
                <p style={{ 
                  color: 'var(--text-dim)', 
                  lineHeight: 1.8, 
                  margin: 0, 
                  whiteSpace: 'pre-wrap', 
                  fontSize: '0.95rem',
                  overflowWrap: 'anywhere',
                  wordBreak: 'break-word'
                }}>{tips}</p>
              </div>
            )}
          </div>

          {/* RIGHT: Stats sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'sticky', top: '6rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <SectionTitle>Build Stats</SectionTitle>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[{ label: 'DPS', value: stats.dps, color: 'var(--accent-cyan)' }, { label: 'Life', value: stats.life, color: '#FF6B6B' }, { label: 'Energy Shield', value: stats.es, color: '#88AAFF' }, { label: 'Mana', value: stats.mana, color: '#6B9FFF' }, { label: 'Armour', value: stats.armour, color: '#C0A060' }, { label: 'eHP', value: stats.ehp, color: 'var(--accent-violet)' }].map(s => (
                  <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{s.label}</span>
                    <span style={{ fontWeight: 700, color: s.color }}>{s.value}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--glass-border)' }}>
                {[{ label: 'Fire', v: stats.fireRes, c: '#FF6B35' }, { label: 'Cold', v: stats.coldRes, c: '#6BB5FF' }, { label: 'Lightning', v: stats.lightningRes, c: '#FFD700' }, { label: 'Chaos', v: stats.chaosRes, c: '#CC44CC' }].map(r => (
                  <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{r.label} Res</span>
                    <span style={{ fontWeight: 700, color: r.v >= 75 ? r.c : '#FF6B6B', fontSize: '0.9rem' }}>{r.v}%</span>
                  </div>
                ))}
              </div>
            </div>

            {tree.url && (
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <SectionTitle>Passive Tree</SectionTitle>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '1rem' }}>{tree.nodeCount} nodes allocated</p>
                <a href={tree.url} target="_blank" rel="noopener noreferrer" className="future-btn" style={{ textDecoration: 'none', display: 'block', textAlign: 'center', fontSize: '0.9rem' }}>View Tree ↗</a>
              </div>
            )}
          </div>
        </div>
      </main>
    );
  }

  function InventoryGrid({ itemMap, onHover, onLeave }) {
    const slots = [
      { name: 'Helmet', area: '1 / 3 / 3 / 5' },
      { name: 'Body Armour', area: '3 / 3 / 6 / 5' },
      { name: 'Weapon 1', area: '1 / 1 / 5 / 3' },
      { name: 'Weapon 2', area: '1 / 5 / 5 / 7' },
      { name: 'Gloves', area: '5 / 1 / 7 / 3' },
      { name: 'Boots', area: '5 / 5 / 7 / 7' },
      { name: 'Amulet', area: '6 / 4 / 7 / 5' },
      { name: 'Ring 3', area: '6 / 3 / 7 / 4' },
      { name: 'Belt', area: '7 / 3 / 8 / 5' },
      { name: 'Ring 1', area: '7 / 2 / 8 / 3' },
      { name: 'Ring 2', area: '7 / 5 / 8 / 6' },
    ];

    return (
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(6, 45px)', 
        gridTemplateRows: 'repeat(7, 45px)', 
        gap: '8px',
        width: 'fit-content',
        margin: '0 auto',
        padding: '20px',
        background: 'rgba(0,0,0,0.3)',
        borderRadius: '12px',
        border: '1px solid var(--glass-border)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
      }}>
        {slots.map(slot => (
          <ItemSlot 
            key={slot.name} 
            item={itemMap[slot.name]} 
            slotName={slot.name}
            onHover={onHover}
            onLeave={onLeave}
            gridArea={slot.area}
          />
        ))}
      </div>
    );
  }

  function ItemSlot({ item, slotName, onHover, onLeave, gridArea, width = '100%', height = '100%' }) {
    const color = item ? rarityColors[item.rarity] : 'rgba(255,255,255,0.05)';
    const iconCandidates = getItemIconUrls(item);
    const [iconIndex, setIconIndex] = useState(0);
    const [hasError, setHasError] = useState(false);

    const iconUrl = iconCandidates[iconIndex] || null;

    // Update icon when item changes
    useEffect(() => {
      setIconIndex(0);
      setHasError(false);
    }, [item]);

    const handleIconError = () => {
      if (iconIndex < iconCandidates.length - 1) {
        setIconIndex(iconIndex + 1);
        return;
      }
      setHasError(true);
    };

    return (
      <div 
        style={{ 
          gridArea,
          width,
          height,
          background: 'rgba(0,0,0,0.6)',
          border: `1px solid ${item ? color : 'rgba(255,255,255,0.1)'}`,
          borderRadius: '2px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: item ? 'help' : 'default',
          transition: 'all 0.2s ease',
          boxShadow: item ? `inset 0 0 20px ${color}15, 0 4px 10px rgba(0,0,0,0.3)` : 'none',
          position: 'relative',
          overflow: 'hidden'
        }}
        onMouseMove={item ? (e) => onHover(e, item) : null}
        onMouseLeave={onLeave}
      >
        {item ? (
          <>
            {iconUrl && !hasError ? (
              <img 
                src={iconUrl} 
                alt={item.name} 
                style={{ 
                  maxWidth: '90%', 
                  maxHeight: '90%', 
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 0 8px rgba(0,0,0,0.6))',
                  zIndex: 2
                }}
                onError={handleIconError}
              />
            ) : null}
            <div style={{ 
              display: (iconUrl && !hasError) ? 'none' : 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '4px',
              zIndex: 1
            }}>
              <div style={{ fontSize: '1rem', color, opacity: 0.8 }}>
                {item.rarity === 'unique' ? '★' : '◆'}
              </div>
            </div>
          </>
        ) : (
          <div style={{ 
            fontSize: '0.4rem', 
            color: 'rgba(255,255,255,0.05)', 
            textTransform: 'uppercase', 
            letterSpacing: '1px',
            textAlign: 'center',
            padding: '4px'
          }}>{slotName}</div>
        )}
        
        {/* Hover overlay indicator */}
        {item && (
          <div style={{ 
            position: 'absolute', 
            inset: 0, 
            background: `linear-gradient(135deg, ${color}10, transparent)`,
            pointerEvents: 'none',
            zIndex: 1
          }} />
        )}
      </div>
    );
  }

  function FlaskGrid({ items, onHover, onLeave }) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 45px)', gridTemplateRows: '90px', gap: '8px', margin: '0 auto', width: 'fit-content' }}>
        {Array.from({ length: 5 }).map((_, i) => {
          const item = items.find(it => it.slot === `Flask ${i + 1}`);
          return <ItemSlot key={i} item={item} slotName={`F${i+1}`} onHover={onHover} onLeave={onLeave} />;
        })}
      </div>
    );
  }

  function TinctureGrid({ items, onHover, onLeave }) {
    if (items.length === 0) return null;
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 45px)', gridTemplateRows: '90px', gap: '8px', margin: '0 auto', width: 'fit-content' }}>
        {items.map((item, i) => (
          <ItemSlot key={i} item={item} slotName="T" onHover={onHover} onLeave={onLeave} />
        ))}
      </div>
    );
  }

  function JewelGrid({ items, onHover, onLeave }) {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
        {items.map((item, i) => (
          <div key={i} style={{ width: '45px', height: '45px' }}>
            <ItemSlot item={item} slotName="J" onHover={onHover} onLeave={onLeave} />
          </div>
        ))}
      </div>
    );
  }

  function SectionTitle({ children }) {
    return <h3 style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '2px', marginTop: 0, marginBottom: '1.25rem' }}>{children}</h3>;
  }
