import React from 'react';

const classColors = {
  Necromancer: 'var(--accent-cyan)',
  Juggernaut: 'var(--accent-white)',
  Deadeye: 'var(--accent-blue)',
  Occultist: 'var(--accent-violet)',
  Default: 'var(--text-main)'
};

function CharacterCard({ character }) {
  const { name, class: className, level, league } = character;
  
  const classColor = classColors[className] || classColors.Default;

  return (
    <div className="glass-panel" style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
      cursor: 'pointer',
      overflow: 'hidden'
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = `0 12px 40px ${classColor}20`;
      e.currentTarget.style.borderColor = `rgba(255, 255, 255, 0.2)`;
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.2)';
      e.currentTarget.style.borderColor = 'var(--glass-border)';
    }}
    >
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, height: '2px',
        background: `linear-gradient(90deg, transparent, ${classColor}, transparent)`,
        opacity: 0.5
      }} />
      
      <h3 style={{ 
        margin: 0, 
        color: 'var(--accent-white)', 
        fontSize: '1.25rem', 
        fontWeight: 600
      }}>
        {name}
      </h3>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.95rem' }}>
        <span style={{ color: classColor }}>{className}</span>
        <span style={{ color: 'var(--text-dim)', fontWeight: 300 }}>Level {level}</span>
      </div>
      <div style={{ 
        marginTop: '0.5rem', 
        fontSize: '0.8rem', 
        color: 'var(--accent-white)', 
        padding: '4px 12px', 
        background: 'rgba(255, 255, 255, 0.1)', 
        borderRadius: '50px',
        width: 'fit-content',
        fontWeight: 400
      }}>
        {league}
      </div>
    </div>
  );
}

export default CharacterCard;
