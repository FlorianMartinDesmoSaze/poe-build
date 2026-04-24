import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboardPage() {
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState({
    totalGuides: 0,
    pendingGuides: 0,
    totalUsers: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    fetchStats();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/admin?action=verify-auth', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        navigate('/admin/login');
        return;
      }
      
      const data = await response.json();
      setAdmin(data.user);
    } catch (error) {
      navigate('/admin/login');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin?action=stats', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin-logout', {
        method: 'POST',
        credentials: 'include'
      });
      navigate('/admin/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-deep)'
      }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <p style={{ color: 'var(--text-dim)' }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-deep)',
      fontFamily: 'var(--font-main)'
    }}>
      {/* Admin Header */}
      <header style={{
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        padding: '2rem 2rem',
        marginTop: '1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <h1 style={{
            color: 'var(--accent-violet)',
            fontWeight: 600,
            fontSize: '1.5rem',
            margin: 0
          }}>
            Admin Dashboard
          </h1>
          <span style={{
            padding: '0.25rem 0.75rem',
            background: 'rgba(0, 240, 255, 0.1)',
            border: '1px solid rgba(0, 240, 255, 0.3)',
            borderRadius: '50px',
            fontSize: '0.8rem',
            color: 'var(--accent-cyan)'
          }}>
            {admin?.role}
          </span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={() => navigate('/admin/profile')}
            className="glass-panel"
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '0.9rem',
              fontWeight: 500,
              color: 'var(--accent-violet)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              position: 'relative'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-violet)';
              e.currentTarget.style.background = 'var(--accent-violet)11';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(138,43,226,0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'var(--glass-border)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.boxShadow = '';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Profile
          </button>
          <button
            onClick={handleLogout}
            className="glass-panel"
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '0.9rem',
              fontWeight: 500,
              color: '#FF6B6B',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              position: 'relative'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = '#FF6B6B';
              e.currentTarget.style.background = '#FF6B6B11';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(255,107,107,0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'var(--glass-border)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.boxShadow = '';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <StatCard
            title="Total Guides"
            value={stats.totalGuides}
            color="var(--accent-cyan)"
            icon="📋"
          />
          <StatCard
            title="Pending Approval"
            value={stats.pendingGuides}
            color="var(--accent-violet)"
            icon="⏳"
          />
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            color="#6BFF6B"
            icon="👥"
          />
          <StatCard
            title="Recent Activity"
            value={stats.recentActivity.length}
            color="#FFD700"
            icon="📈"
          />
        </div>

        {/* Quick Actions */}
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h2 style={{
            color: 'var(--text-main)',
            fontSize: '1.5rem',
            fontWeight: 600,
            marginTop: 0,
            marginBottom: '1.5rem'
          }}>
            Quick Actions
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <AdminButton
              title="Manage Guides"
              description="Approve, edit, or delete build guides"
              color="var(--accent-cyan)"
              onClick={() => navigate('/admin/guides')}
            />
            <AdminButton
              title="User Management"
              description="View and manage user accounts"
              color="var(--accent-violet)"
              onClick={() => navigate('/admin/users')}
            />
            <AdminButton
              title="Analytics"
              description="View usage statistics and reports"
              color="#6BFF6B"
              onClick={() => navigate('/admin/analytics')}
            />
            <AdminButton
              title="Settings"
              description="Configure admin settings"
              color="#FFD700"
              onClick={() => navigate('/admin/settings')}
            />
          </div>
        </div>

        {/* Recent Activity */}
        {stats.recentActivity.length > 0 && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{
              color: 'var(--text-main)',
              fontSize: '1.5rem',
              fontWeight: 600,
              marginTop: 0,
              marginBottom: '1.5rem'
            }}>
              Recent Activity
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.recentActivity.slice(0, 10).map((activity, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px'
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                      {activity.action}
                    </span>
                    {activity.resource && (
                      <span style={{ color: 'var(--text-dim)', marginLeft: '0.5rem' }}>
                        - {activity.resource}
                      </span>
                    )}
                  </div>
                  <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                    {new Date(activity.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ title, value, color, icon }) {
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
      <div style={{
        fontSize: '2rem',
        marginBottom: '0.5rem'
      }}>
        {icon}
      </div>
      <div style={{
        fontSize: '2rem',
        fontWeight: 700,
        color,
        marginBottom: '0.5rem'
      }}>
        {value.toLocaleString()}
      </div>
      <div style={{
        color: 'var(--text-dim)',
        fontSize: '0.9rem',
        textTransform: 'uppercase',
        letterSpacing: '1px'
      }}>
        {title}
      </div>
    </div>
  );
}

function AdminButton({ title, description, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className="glass-panel"
      style={{
        width: '100%',
        textAlign: 'left',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid var(--glass-border)',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        position: 'relative'
      }}
      onMouseOver={(e) => {
        const element = e.currentTarget;
        if (color.startsWith('var(')) {
          // Handle CSS variables with direct values
          if (color === 'var(--accent-cyan)') {
            element.style.borderColor = '#00F0FF';
            element.style.background = 'rgba(0, 240, 255, 0.07)';
            element.style.boxShadow = '0 12px 40px rgba(0, 240, 255, 0.08)';
          } else if (color === 'var(--accent-violet)') {
            element.style.borderColor = '#8A2BE2';
            element.style.background = 'rgba(138, 43, 226, 0.07)';
            element.style.boxShadow = '0 12px 40px rgba(138, 43, 226, 0.08)';
          }
        } else {
          // Handle hex colors
          const r = parseInt(color.slice(1, 3), 16);
          const g = parseInt(color.slice(3, 5), 16);
          const b = parseInt(color.slice(5, 7), 16);
          element.style.borderColor = color;
          element.style.background = `rgba(${r}, ${g}, ${b}, 0.07)`;
          element.style.boxShadow = `0 12px 40px rgba(${r}, ${g}, ${b}, 0.08)`;
        }
        element.style.transform = 'translateY(-2px)';
      }}
      onMouseOut={(e) => {
        const element = e.currentTarget;
        element.style.borderColor = 'var(--glass-border)';
        element.style.background = 'rgba(255, 255, 255, 0.05)';
        element.style.boxShadow = '';
        element.style.transform = 'translateY(0)';
      }}
    >
      <div style={{
        fontSize: '1.1rem',
        fontWeight: 600,
        color,
        background: 'transparent',
        border: 'none',
        padding: 0,
        margin: 0
      }}>
        {title}
      </div>
      <div style={{
        fontSize: '0.85rem',
        color: 'var(--text-dim)',
        lineHeight: 1.4,
        background: 'transparent',
        border: 'none',
        padding: 0,
        margin: 0
      }}>
        {description}
      </div>
    </button>
  );
}
