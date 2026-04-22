import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getLatestBuildGuides } from '../services/supabase';

export default function Navbar() {
  const [showDropdown, setShowDropdown] = useState(false);
  const [latestBuilds, setLatestBuilds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestBuilds = async () => {
      try {
        setLoading(true);
        const { data, error } = await getLatestBuildGuides(5);
        
        if (error) {
          console.error('Error fetching latest builds:', error);
          // Fallback to empty array if error
          setLatestBuilds([]);
        } else {
          // Transform data to match expected format
          const transformedBuilds = data.map(build => ({
            id: build.id,
            name: build.name,
            class: build.class,
            path: `/build-guides/${build.id}`
          }));
          setLatestBuilds(transformedBuilds);
        }
      } catch (error) {
        console.error('Error in fetchLatestBuilds:', error);
        setLatestBuilds([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestBuilds();
  }, []);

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
                  minWidth: '280px',
                  maxWidth: '320px',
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
                    Latest Builds
                  </div>
                  {loading ? (
                    <div style={{
                      padding: '1rem',
                      color: 'var(--text-dim)',
                      fontSize: '0.85rem',
                      textAlign: 'center',
                      fontStyle: 'italic'
                    }}>
                      Loading...
                    </div>
                  ) : latestBuilds.length === 0 ? (
                    <div style={{
                      padding: '1rem',
                      color: 'var(--text-dim)',
                      fontSize: '0.85rem',
                      textAlign: 'center'
                    }}>
                      No builds available
                    </div>
                  ) : (
                    latestBuilds.map(build => (
                      <Link 
                        key={build.id} 
                        to={build.path}
                        style={{
                          textDecoration: 'none',
                          color: 'var(--text-main)',
                          padding: '0.85rem 1rem',
                          fontSize: '0.9rem',
                          transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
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
                        title={build.name}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ 
                            color: 'var(--accent-violet)', 
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            {build.class}
                          </span>
                          <span>{build.name}</span>
                        </div>
                      </Link>
                    ))
                  )}
                  {!loading && latestBuilds.length > 0 && (
                    <div style={{
                      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                      padding: '0.5rem'
                    }}>
                      <Link 
                        to="/build-guides"
                        style={{
                          textDecoration: 'none',
                          color: 'var(--accent-cyan)',
                          padding: '0.75rem 1rem',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                          display: 'block',
                          textAlign: 'center',
                          borderRadius: '8px',
                          border: '1px solid rgba(0, 240, 255, 0.2)'
                        }}
                        onMouseOver={(e) => {
                          e.target.style.background = 'rgba(0, 240, 255, 0.1)';
                          e.target.style.borderColor = 'var(--accent-cyan)';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.background = 'transparent';
                          e.target.style.borderColor = 'rgba(0, 240, 255, 0.2)';
                        }}
                      >
                        View All Builds
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>
    </div>
  );
}
