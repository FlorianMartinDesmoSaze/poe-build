import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { parsePobLink } from '../services/pobParser';
import { saveBuildGuide, getBuildGuide } from '../services/supabase';
import { BUILD_TAGS, TAG_OPTIONS } from '../data/buildTags';

const rarityColor = { normal: 'var(--text-main)', magic: '#88AAFF', rare: '#FFD700', unique: '#AF6025' };

function Field({ label, required, children }) {
  const s = { width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '0.85rem 1.25rem', color: 'var(--text-main)', fontFamily: 'var(--font-main)', fontSize: '0.95rem', outline: 'none', resize: 'vertical', boxSizing: 'border-box' };
  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>
        {label}{required && <span style={{ color: 'var(--accent-cyan)', marginLeft: '0.25rem' }}>*</span>}
      </label>
      {children.type === 'input' ? <input {...children.props} style={s} /> : <textarea {...children.props} style={s} />}
    </div>
  );
}

function StepIndicator({ step }) {
  return (
    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}>
      {['Import PoB', 'Review Data', 'Write Guide'].map((label, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: step > i + 1 ? 'var(--accent-cyan)' : step === i + 1 ? 'rgba(0,240,255,0.1)' : 'rgba(255,255,255,0.05)', border: `1px solid ${step >= i + 1 ? 'var(--accent-cyan)' : 'var(--glass-border)'}`, fontSize: '0.8rem', fontWeight: 700, color: step > i + 1 ? 'var(--text-inverse)' : step === i + 1 ? 'var(--accent-cyan)' : 'var(--text-dim)' }}>
            {step > i + 1 ? '✓' : i + 1}
          </div>
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: step === i + 1 ? 'var(--text-main)' : 'var(--text-dim)' }}>{label}</span>
          {i < 2 && <span style={{ color: 'var(--glass-border)', marginLeft: '0.5rem' }}>—</span>}
        </div>
      ))}
    </div>
  );
}

const gemColors = {
  str: '#FF6B6B',
  dex: '#6BFF6B',
  int: '#6B9FFF',
  white: '#FFFFFF',
  support: '#9B88FF'
};

function getGemColor(gem) {
  if (gem.attr === 'str') return gemColors.str;
  if (gem.attr === 'dex') return gemColors.dex;
  if (gem.attr === 'int') return gemColors.int;
  if (gem.attr === 'white') return gemColors.white;
  if (gem.attr === 'support') return gemColors.support;
  return 'var(--accent-cyan)';
}

function TagSelector({ selectedTags, setSelectedTags }) {
  const [showAll, setShowAll] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const toggleTag = (tagId) => {
    setSelectedTags(prev => 
      prev.includes(tagId) 
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const filteredTags = TAG_OPTIONS.filter(tag => 
    tag.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group tags by category
  const groupedTags = Object.entries(BUILD_TAGS).map(([category, tags]) => {
    const categoryTags = Object.entries(tags)
      .filter(([key]) => filteredTags.some(tag => tag.id === key))
      .map(([key, value]) => ({ id: key, ...value }));
    
    return {
      category,
      tags: categoryTags
    };
  }).filter(group => group.tags.length > 0);

  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>
        Tags <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem', marginLeft: '0.5rem' }}>(Select all that apply)</span>
      </label>
      
      {/* Search */}
      <input
        type="text"
        placeholder="Search tags..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        style={{
          width: '100%',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid var(--glass-border)',
          borderRadius: '12px',
          padding: '0.75rem 1rem',
          color: 'var(--text-main)',
          fontFamily: 'var(--font-main)',
          fontSize: '0.9rem',
          outline: 'none',
          marginBottom: '1rem',
          boxSizing: 'border-box'
        }}
        onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
        onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
      />

      {/* Selected Tags */}
      {selectedTags.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>Selected:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {selectedTags.map(tagId => {
              const tag = TAG_OPTIONS.find(t => t.id === tagId);
              return (
                <div
                  key={tagId}
                  style={{
                    padding: '0.2rem 0.6rem',
                    background: `${tag.color}15`,
                    border: `1px solid ${tag.color}40`,
                    borderRadius: '50px',
                    fontSize: '0.72rem',
                    color: tag.color,
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onClick={() => toggleTag(tagId)}
                  onMouseOver={e => {
                    e.target.style.background = `${tag.color}25`;
                    e.target.style.borderColor = `${tag.color}60`;
                  }}
                  onMouseOut={e => {
                    e.target.style.background = `${tag.color}15`;
                    e.target.style.borderColor = `${tag.color}40`;
                  }}
                >
                  <span>{tag.icon}</span>
                  {tag.label}
                  <span style={{ marginLeft: '0.2rem', opacity: 0.7 }}>×</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tag Categories */}
      <div style={{ 
        maxHeight: '400px',
        overflowY: 'auto',
        paddingRight: '0.5rem'
      }}>
        {groupedTags.map(({ category, tags }) => (
          <div key={category} style={{ marginBottom: '1.5rem' }}>
            <div style={{
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--accent-cyan)',
              marginBottom: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              borderBottom: '1px solid rgba(0, 240, 255, 0.2)',
              paddingBottom: '0.5rem'
            }}>
              {category}
            </div>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', 
              gap: '0.5rem'
            }}>
              {tags.map(tag => (
                <div
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  style={{
                    background: selectedTags.includes(tag.id) 
                      ? tag.color 
                      : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${selectedTags.includes(tag.id) ? tag.color : 'var(--glass-border)'}`,
                    borderRadius: '8px',
                    padding: '0.6rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    color: selectedTags.includes(tag.id) ? 'white' : 'var(--text-main)',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                  onMouseOver={e => {
                    if (!selectedTags.includes(tag.id)) {
                      e.target.style.background = 'rgba(255,255,255,0.1)';
                      e.target.style.borderColor = tag.color;
                    }
                  }}
                  onMouseOut={e => {
                    if (!selectedTags.includes(tag.id)) {
                      e.target.style.background = 'rgba(255,255,255,0.05)';
                      e.target.style.borderColor = 'var(--glass-border)';
                    }
                  }}
                >
                  <span>{tag.icon}</span>
                  {tag.label}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CreateGuidePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const editId = new URLSearchParams(location.search).get('edit');

  const [step, setStep] = useState(1);
  const [pobUrl, setPobUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [buildData, setBuildData] = useState(null);
  const [title, setTitle] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [overview, setOverview] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [tips, setTips] = useState('');

  useEffect(() => {
    if (editId) {
      async function loadEditData() {
        setLoading(true);
        let guide = null;
        try {
          const local = JSON.parse(localStorage.getItem('poe_guides') || '[]');
          guide = local.find(g => g.id === editId);
        } catch (e) {}

        if (!guide) {
          const { data } = await getBuildGuide(editId);
          if (data) {
            guide = {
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
                skillGroups: data.skill_groups
              }
            };
          }
        }

        if (guide) {
          setBuildData(guide.buildData);
          setTitle(guide.title);
          setTags(guide.tags?.join(', ') || '');
          setOverview(guide.overview);
          setPros(guide.pros?.join('\n') || '');
          setCons(guide.cons?.join('\n') || '');
          setTips(guide.tips);
          setPobUrl(guide.pobUrl || '');
          setStep(3);
        }
        setLoading(false);
      }
      loadEditData();
    }
  }, [editId]);

  const handleImport = async () => {
    if (!pobUrl.trim()) return;
    setLoading(true); setError(null);
    try {
      const data = await parsePobLink(pobUrl.trim());
      setBuildData(data);
      setTitle(`${data.build.ascendancy} ${data.build.className} — Lv ${data.build.level}`);
      setStep(2);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      const guideId = editId || `guide_${Date.now()}`;
      const guide = { 
        id: guideId, 
        title, 
        tags: selectedTags, 
        overview, 
        pros: pros.split('\n').filter(Boolean), 
        cons: cons.split('\n').filter(Boolean), 
        tips, 
        buildData, 
        pobUrl, 
        createdAt: new Date().toISOString() 
      };
      
      // Attempt to save to Supabase
      const { error: sbError } = await saveBuildGuide({
        id: guide.id,
        name: guide.title,
        class: buildData.build.ascendancy || buildData.build.className,
        level: buildData.build.level,
        stats: buildData.stats,
        items: buildData.items,
        skillGroups: buildData.skillGroups,
        overview: guide.overview,
        tips: guide.tips,
        pros: guide.pros,
        cons: guide.cons
      });

      if (sbError) {
        console.warn('Supabase save failed, falling back to localStorage:', sbError);
      }

      // Always save to localStorage as a fallback/local copy
      const existing = JSON.parse(localStorage.getItem('poe_guides') || '[]');
      localStorage.setItem('poe_guides', JSON.stringify([...existing, guide]));
      
      navigate(`/build-guides/${guide.id}`);
    } catch (e) {
      console.error('Save failed:', e);
      setError('Failed to save guide. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const backBtn = (target) => (
    <button onClick={() => setStep(target)} style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: 'var(--text-dim)', padding: '0.75rem 1.5rem', borderRadius: '50px', cursor: 'pointer', fontFamily: 'var(--font-main)', fontSize: '0.95rem' }}>← Back</button>
  );

  return (
    <main>
      <StepIndicator step={step} />

      {/* STEP 1: Import */}
      {step === 1 && (
        <div className="glass-panel" style={{ padding: '3rem' }}>
          <h2 style={{ color: 'var(--accent-cyan)', fontWeight: 300, fontSize: '2rem', marginBottom: '0.5rem' }}>Import from Path of Building</h2>
          <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem', lineHeight: 1.8 }}>Paste a <strong style={{ color: 'var(--text-main)' }}>pobb.in</strong> link to automatically import stats, gear, gems, and passive tree.</p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <input type="text" placeholder="https://pobb.in/XXXXXXXX" value={pobUrl} onChange={e => setPobUrl(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleImport()} style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '0.85rem 1.25rem', color: 'var(--text-main)', fontFamily: 'var(--font-main)', fontSize: '1rem', outline: 'none' }} onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'} onBlur={e => e.target.style.borderColor = 'var(--glass-border)'} />
            <button className="future-btn" onClick={handleImport} disabled={loading}>{loading ? 'Importing...' : 'Import Build'}</button>
          </div>
          {error && <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(255,0,0,0.05)', border: '1px solid rgba(255,0,0,0.2)', borderRadius: '12px', color: '#FF6B6B' }}>⚠ {error}</div>}
        </div>
      )}

      {/* STEP 2: Review */}
      {step === 2 && buildData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ color: 'var(--accent-cyan)', fontWeight: 300, fontSize: '2rem', margin: 0 }}>{buildData.build.ascendancy} {buildData.build.className}</h2>
              <p style={{ color: 'var(--text-dim)', margin: '0.5rem 0 0' }}>Level {buildData.build.level} · Bandit: {buildData.build.bandit}</p>
            </div>
            <button className="future-btn" onClick={() => setStep(3)}>Continue →</button>
          </div>

          {/* Stats */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '2px', marginTop: 0, marginBottom: '1.5rem' }}>Statistics</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '1rem' }}>
              {[{ label: 'DPS', value: buildData.stats.dps, color: 'var(--accent-cyan)' }, { label: 'Life', value: buildData.stats.life, color: '#FF6B6B' }, { label: 'Energy Shield', value: buildData.stats.es, color: '#88AAFF' }, { label: 'Mana', value: buildData.stats.mana, color: '#6B9FFF' }, { label: 'Armour', value: buildData.stats.armour, color: '#C0A060' }, { label: 'eHP', value: buildData.stats.ehp, color: 'var(--accent-violet)' }].map(s => (
                <div key={s.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '1rem', border: '1px solid var(--glass-border)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.25rem' }}>{s.label}</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem' }}>
              {[{ label: 'Fire', v: buildData.stats.fireRes, c: '#FF6B35' }, { label: 'Cold', v: buildData.stats.coldRes, c: '#6BB5FF' }, { label: 'Lightning', v: buildData.stats.lightningRes, c: '#FFD700' }, { label: 'Chaos', v: buildData.stats.chaosRes, c: '#CC44CC' }].map(r => (
                <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{r.label}</span>
                  <span style={{ fontWeight: 700, color: r.v >= 75 ? r.c : '#FF6B6B' }}>{r.v}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Skill Gems */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '2px', marginTop: 0, marginBottom: '1.5rem' }}>Skill Links</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {buildData.skillGroups.filter(g => !g.slot.includes('Swap')).map((group, i) => (
                <div key={i}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>{group.slot}</div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {group.gems.map((gem, j) => (
                      <div key={j} style={{ 
                        padding: '0.35rem 0.75rem', 
                        borderRadius: '4px', 
                        fontSize: '0.85rem', 
                        fontWeight: 600, 
                        background: 'rgba(0,0,0,0.3)',
                        border: `1px solid ${getGemColor(gem)}44`,
                        color: getGemColor(gem)
                      }}>
                        {gem.name} <span style={{ opacity: 0.6, fontSize: '0.75rem' }}>L{gem.level}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gear */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '2px', marginTop: 0, marginBottom: '1.5rem' }}>Equipment</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
              {buildData.items.map((item, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '1rem', borderLeft: `3px solid ${rarityColor[item.rarity] || 'var(--glass-border)'}` }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>{item.slot}</div>
                  <div style={{ fontWeight: 700, color: rarityColor[item.rarity] || 'var(--text-main)', margin: '0.25rem 0', fontSize: '0.95rem' }}>{item.name}</div>
                  {item.base && item.base !== item.name && <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{item.base}</div>}
                  {item.anointment && <div style={{ fontSize: '0.75rem', color: '#6BFF6B', marginTop: '4px' }}>{item.anointment}</div>}
                </div>
              ))}
            </div>
          </div>

          {buildData.tree.url && (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '2px', marginTop: 0, marginBottom: '1rem' }}>Passive Tree — {buildData.tree.nodeCount} nodes</h3>
              <a href={buildData.tree.url} target="_blank" rel="noopener noreferrer" className="future-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>View Passive Tree ↗</a>
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem' }}>{backBtn(1)}<button className="future-btn" onClick={() => setStep(3)}>Write Guide →</button></div>
        </div>
      )}

      {/* STEP 3: Write */}
      {step === 3 && buildData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel" style={{ padding: '3rem' }}>
            <h2 style={{ color: 'var(--accent-violet)', fontWeight: 300, fontSize: '2rem', marginBottom: '2rem' }}>Write Your Guide</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <Field label="Guide Title" required><input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. CI Eviscerate Elementalist — Endgame" /></Field>
              <TagSelector selectedTags={selectedTags} setSelectedTags={setSelectedTags} />
              <Field label="Overview"><textarea rows={4} value={overview} onChange={e => setOverview(e.target.value)} placeholder="Describe the build and who it's suited for..." /></Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <Field label="Pros (one per line)"><textarea rows={5} value={pros} onChange={e => setPros(e.target.value)} placeholder={"Very tanky\nHigh DPS ceiling"} /></Field>
                <Field label="Cons (one per line)"><textarea rows={5} value={cons} onChange={e => setCons(e.target.value)} placeholder={"Expensive to min-max\nSlow start"} /></Field>
              </div>
              <Field label="Tips & Notes"><textarea rows={5} value={tips} onChange={e => setTips(e.target.value)} placeholder="Playstyle tips, leveling advice..." /></Field>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>{backBtn(2)}<button className="future-btn" onClick={handleSave} disabled={!title}>Publish Guide ✓</button></div>
        </div>
      )}
    </main>
  );
}
