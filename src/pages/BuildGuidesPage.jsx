import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, deleteBuildGuide } from '../services/supabase';
import { ALL_TAGS } from '../data/buildTags';

// Color mapping for character ascendancies and classes
const CHARACTER_COLORS = {
  // Ascendancy classes
  'Ascendant': '#FFD700',
  'Chieftain': '#FF6B35',
  'Gladiator': '#FF6B35',
  'Guardian': '#FF6B35',
  'Hierophant': '#FF6B35',
  'Inquisitor': '#FF6B35',
  'Necromancer': '#FF6B35',
  'Occultist': '#FF6B35',
  'Pathfinder': '#FF6B35',
  'Saboteur': '#FF6B35',
  'Slayer': '#FF6B35',
  'Trickster': '#FF6B35',
  
  // Base classes
  'Marauder': '#CC44CC',
  'Ranger': '#6BB5FF',
  'Witch': '#FF6B6B',
  'Duelist': '#FFD700',
  'Templar': '#00F0FF',
  'Shadow': '#FFD700',
  'Scion': '#FFD700'
};

function getCharacterColor(ascendancy, className) {
  // First try ascendancy, then fall back to class
  if (ascendancy && CHARACTER_COLORS[ascendancy]) {
    return CHARACTER_COLORS[ascendancy];
  }
  if (className && CHARACTER_COLORS[className]) {
    return CHARACTER_COLORS[className];
  }
  // Default color for leveling guides or unknown
  return 'var(--accent-violet)';
}

export default function BuildGuidesPage() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadGuides = async () => {
    setLoading(true);
    let allGuides = [];

    // 1. Load from localStorage
    try {
      const local = JSON.parse(localStorage.getItem('poe_guides') || '[]');
      allGuides = [...local];
    } catch (e) { console.error('Local load failed:', e); }

    // 2. Load from Supabase (Latest 20)
    try {
      const { data, error } = await supabase
        .from('build_guides')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (data) {
        const remoteGuides = data.map(d => ({
          id: d.id,
          title: d.name,
          overview: d.overview,
          tags: [], 
          buildData: {
            build: { ascendancy: d.class, className: d.class, level: d.level },
            stats: d.stats
          },
          createdAt: d.created_at
        }));

        const guideMap = new Map();
        allGuides.forEach(g => guideMap.set(g.id, g));
        remoteGuides.forEach(g => {
          if (!guideMap.has(g.id)) guideMap.set(g.id, g);
        });
        allGuides = Array.from(guideMap.values());
      }
    } catch (e) { console.error('Remote load failed:', e); }

    allGuides.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setGuides(allGuides);
    setLoading(false);
  };

  useEffect(() => {
    loadGuides();
  }, []);

  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this guide?')) return;

    try {
      // Delete from Supabase
      await deleteBuildGuide(id);
      
      // Delete from LocalStorage
      const local = JSON.parse(localStorage.getItem('poe_guides') || '[]');
      const filtered = local.filter(g => g.id !== id);
      localStorage.setItem('poe_guides', JSON.stringify(filtered));

      // Refresh list
      loadGuides();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete guide.');
    }
  };


  return (
    <main>
      <div className="glass-panel" style={{ marginTop: '2rem', padding: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ color: 'var(--accent-violet)', fontWeight: 300, fontSize: '2rem', margin: 0 }}>Build Guides</h2>
            <p style={{ color: 'var(--text-dim)', marginTop: '0.5rem', lineHeight: 1.8 }}>
              Curated build patterns with full gear, gems, and passive trees imported from Path of Building.
            </p>
          </div>
          <Link to="/build-guides/create" className="future-btn" style={{ textDecoration: 'none', display: 'inline-block', whiteSpace: 'nowrap' }}>
            + New Guide
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <p style={{ color: 'var(--text-dim)' }}>Loading guides...</p>
          </div>
        ) : guides.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', border: '1px dashed var(--glass-border)', borderRadius: '16px' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📋</div>
            <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>No guides yet. Create your first build guide by importing a PoB link.</p>
            <Link to="/build-guides/create" className="future-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>Create First Guide</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {guides.map(guide => {
              const characterColor = getCharacterColor(guide.buildData?.build?.ascendancy, guide.buildData?.build?.className);
              return (
              <Link key={guide.id} to={`/build-guides/${guide.id}`} style={{ textDecoration: 'none' }}>
                <div className="glass-panel" style={{ height: '100%', cursor: 'pointer', transition: 'all 0.3s ease' }}
                  onMouseOver={e => { 
                    e.currentTarget.style.transform = 'translateY(-4px)'; 
                    e.currentTarget.style.boxShadow = `0 12px 40px ${characterColor}40`; 
                    e.currentTarget.style.borderColor = `${characterColor}80`; 
                  }}
                  onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = 'var(--glass-border)'; }}
                >
                  {/* Top accent line */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, transparent, ${characterColor}, transparent)`, opacity: 0.5 }} />

                  <button 
                    onClick={(e) => handleDelete(e, guide.id)}
                    style={{
                      position: 'absolute',
                      top: '1rem',
                      right: '1rem',
                      background: 'rgba(255,0,0,0.05)',
                      border: '1px solid rgba(255,0,0,0.1)',
                      color: 'rgba(255,107,107,0.5)',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      fontSize: '0.65rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      zIndex: 10
                    }}
                    onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,0,0,0.15)'; e.currentTarget.style.color = '#FF6B6B'; }}
                    onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,0,0,0.05)'; e.currentTarget.style.color = 'rgba(255,107,107,0.5)'; }}
                  >
                    Delete
                  </button>

                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>
                    {guide.buildData?.build?.ascendancy} · {guide.buildData?.build?.className}
                  </div>
                  <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: 'var(--text-main)', lineHeight: 1.3 }}>{guide.title}</h3>

                  {guide.tags.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                      {guide.tags.slice(0, 4).map((tagData, index) => {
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
                                padding: '0.2rem 0.6rem', 
                                background: 'rgba(0,240,255,0.06)', 
                                border: '1px solid rgba(0,240,255,0.15)', 
                                borderRadius: '50px', 
                                fontSize: '0.72rem', 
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
                              padding: '0.2rem 0.6rem', 
                              background: `${tag.color}15`, 
                              border: `1px solid ${tag.color}40`, 
                              borderRadius: '50px', 
                              fontSize: '0.72rem', 
                              color: tag.color,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.2rem'
                            }}
                          >
                            <span>{tag.icon}</span>
                            {tag.label}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {guide.overview && (
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', lineHeight: 1.7, margin: '0 0 1rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {guide.overview}
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
                    <Stat label="DPS" value={guide.buildData?.stats?.dps} color="var(--accent-cyan)" />
                    <Stat label="eHP" value={guide.buildData?.stats?.ehp} color="var(--accent-violet)" />
                    <Stat label="Lv" value={guide.buildData?.build?.level} color="var(--text-main)" />
                  </div>
                </div>
              </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}


function Stat({ label, value, color }) {
  return (
    <div>
      <div style={{ fontSize: '0.65rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</div>
      <div style={{ fontWeight: 700, color, fontSize: '0.95rem' }}>{value}</div>
    </div>
  );
}