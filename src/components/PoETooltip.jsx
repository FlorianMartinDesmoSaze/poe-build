import React from 'react';

const rarityColors = {
  unique: '#AF6025',
  rare: '#FFFF77',
  magic: '#8888FF',
  normal: '#FFFFFF',
  gem: '#1AA29B',
  currency: '#AA9E7F',
};

const modColors = {
  implicit: '#8888FF',
  explicit: '#8888FF',
  crafted: '#B8DAFF',
  fractured: '#A29160',
  enchant: '#B8DAFF',
};

export default function PoETooltip({ item, visible, x, y }) {
  if (!item || !visible) return null;

  const color = rarityColors[item.rarity] || rarityColors.normal;

  return (
    <div style={{
      position: 'fixed',
      left: x + 15,
      top: y + 15,
      zIndex: 1000,
      pointerEvents: 'none',
      width: '340px',
      backgroundColor: 'rgba(0, 0, 0, 0.98)',
      border: `1px solid ${color}`,
      borderRadius: '2px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.8), inset 0 0 60px rgba(255,255,255,0.03)',
      fontFamily: 'var(--font-main)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        padding: '0.75rem',
        textAlign: 'center',
        background: `linear-gradient(180deg, rgba(255,255,255,0.05) 0%, transparent 100%)`,
        borderBottom: `1px solid ${color}44`,
      }}>
        <div style={{ color, fontWeight: 700, fontSize: '1.1rem', letterSpacing: '0.5px', textShadow: '0 0 10px rgba(0,0,0,0.5)' }}>{item.name.toUpperCase()}</div>
        {item.base && item.base !== item.name && (
          <div style={{ color, fontSize: '0.9rem', marginTop: '0.2rem' }}>{item.base}</div>
        )}
      </div>

      <div style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {/* Properties */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
          {item.quality > 0 && <div style={{ color: '#8888FF' }}>Quality: +{item.quality}%</div>}
          {item.itemLevel > 0 && <div>Item Level: {item.itemLevel}</div>}
        </div>

        {/* Divider */}
        {(item.quality > 0 || item.itemLevel > 0) && <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 1rem' }} />}

        {/* Implicits */}
        {item.implicits && item.implicits.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            {item.implicits.map((mod, i) => (
              <div key={i} style={{ color: modColors.implicit, fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.4 }}>{mod}</div>
            ))}
            <div style={{ height: '1px', background: `${color}33`, margin: '0.5rem 2rem' }} />
          </div>
        )}

        {/* Anointment */}
        {item.anointment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginBottom: '0.5rem' }}>
            <div style={{ color: '#6BFF6B', fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.4 }}>{item.anointment}</div>
            <div style={{ height: '1px', background: `${color}33`, margin: '0.5rem 2rem' }} />
          </div>
        )}

        {/* Explicits */}
        {item.explicits && item.explicits.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {item.explicits.map((mod, i) => {
              let modColor = modColors.explicit;
              if (mod.includes('{crafted}')) modColor = modColors.crafted;
              if (mod.includes('{fractured}')) modColor = modColors.fractured;
              
              const cleanMod = mod.replace(/\{.*\}/g, '').trim();
              if (!cleanMod) return null;
              
              return (
                <div key={i} style={{ color: modColor, fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.4 }}>{cleanMod}</div>
              );
            })}
          </div>
        )}

        {/* Statuses */}
        {item.corrupted && (
          <div style={{ color: '#FF0000', fontSize: '0.9rem', textAlign: 'center', fontWeight: 700, marginTop: '0.5rem' }}>
            CORRUPTED
          </div>
        )}
      </div>

      {/* Footer Influences */}
      {item.influences && item.influences.length > 0 && (
        <div style={{
          padding: '0.4rem',
          fontSize: '0.7rem',
          color: 'rgba(255,255,255,0.4)',
          textAlign: 'center',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          background: 'rgba(255,255,255,0.02)'
        }}>
          {item.influences.join(' · ')}
        </div>
      )}
    </div>
  );
}
