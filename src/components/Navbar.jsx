import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const latestBuilds = [
  { id: 1, name: "Boneshatter Juggernaut", path: "/build-guides/boneshatter" },
  { id: 2, name: "Lightning Arrow Deadeye", path: "/build-guides/lightning-arrow" },
  { id: 3, name: "SRS Necromancer", path: "/build-guides/srs" }
];

export default function Navbar() {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <div style={{ padding: '2rem 2rem 0', display: 'flex', justifyContent: 'center' }}>
      <header style={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '50px',
        padding: '0.75rem 2rem',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        position: 'sticky',
        top: '2rem',
        zIndex: 100,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        maxWidth: '1200px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
      }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h1 style={{ 
            margin: 0, 
            color: 'var(--accent-white)', 
            fontSize: '1.25rem', 
            fontWeight: 700,
            letterSpacing: '1px'
          }}>
            DesmoSaze<span style={{ color: 'var(--accent-cyan)' }}>Builds</span>
          </h1>
        </Link>
        <nav style={{ display: 'flex', gap: '2.5rem', color: 'var(--text-dim)', alignItems: 'center', fontSize: '0.95rem', fontWeight: 600 }}>
          <Link to="/build-guides/create" style={{ 
            textDecoration: 'none', 
            color: 'inherit', 
            transition: 'color 0.3s ease'
          }}
          onMouseOver={(e) => e.target.style.color = 'var(--accent-violet)'}
          onMouseOut={(e) => e.target.style.color = 'var(--text-dim)'}
          >
            Create Guide
          </Link>
          
          <div 
            style={{ position: 'relative' }}
            onMouseEnter={() => setShowDropdown(true)}
            onMouseLeave={() => setShowDropdown(false)}
          >
            <Link 
              to="/build-guides" 
              style={{ 
                textDecoration: 'none', 
                color: 'inherit',
                padding: '1rem 0',
                transition: 'color 0.3s ease'
              }}
              onMouseOver={(e) => e.target.style.color = 'var(--accent-cyan)'}
              onMouseOut={(e) => e.target.style.color = 'var(--text-dim)'}
            >
              Build Guides
            </Link>

            {showDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: '50%',
                transform: 'translateX(-50%)',
                paddingTop: '1.25rem',
                zIndex: 101,
              }}>
                <div style={{
                  background: 'rgba(3, 5, 20, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '16px',
                  minWidth: '240px',
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    padding: '1rem', 
                    fontSize: '0.75rem', 
                    color: 'var(--text-dim)', 
                    textTransform: 'uppercase', 
                    letterSpacing: '1px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    fontWeight: 400
                  }}>
                    Curated Patterns
                  </div>
                  {latestBuilds.map(build => (
                    <Link 
                      key={build.id} 
                      to={build.path}
                      style={{
                        textDecoration: 'none',
                        color: 'var(--text-main)',
                        padding: '0.85rem 1rem',
                        fontSize: '0.9rem',
                        transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                        display: 'block'
                      }}
                      onMouseOver={(e) => {
                        e.target.style.background = 'rgba(0, 240, 255, 0.05)';
                        e.target.style.paddingLeft = '1.25rem';
                        e.target.style.color = 'var(--accent-cyan)';
                      }}
                      onMouseOut={(e) => {
                        e.target.style.background = 'transparent';
                        e.target.style.paddingLeft = '1rem';
                        e.target.style.color = 'var(--text-main)';
                      }}
                    >
                      {build.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>
    </div>
  );
}
