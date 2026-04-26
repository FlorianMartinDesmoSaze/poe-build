import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState({
    overview: {},
    userStats: [],
    guideStats: [],
    activityLog: [],
    timeSeriesData: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d'); // 7d, 30d, 90d
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    fetchAnalytics();
  }, [timeRange]);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/admin?action=verify-auth', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        navigate('/admin/login');
        return;
      }
    } catch (error) {
      navigate('/admin/login');
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin?action=analytics&timeRange=${timeRange}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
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
          <p style={{ color: 'var(--text-dim)' }}>Loading analytics...</p>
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
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={() => navigate('/admin/dashboard')}
            style={{
              background: 'transparent',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-dim)',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'var(--font-main)',
              fontSize: '0.9rem'
            }}
          >
            Dashboard
          </button>
          <h1 style={{
            color: 'var(--accent-violet)',
            fontWeight: 600,
            fontSize: '1.5rem',
            margin: 0
          }}>
            Analytics & Reports
          </h1>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['7d', '30d', '90d'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              style={{
                padding: '0.5rem 1rem',
                background: timeRange === range ? 'rgba(0, 240, 255, 0.1)' : 'transparent',
                border: timeRange === range ? '1px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
                color: timeRange === range ? 'var(--accent-cyan)' : 'var(--text-dim)',
                cursor: 'pointer',
                fontFamily: 'var(--font-main)',
                fontSize: '0.85rem',
                fontWeight: 600,
                borderRadius: '6px'
              }}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </header>

      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Overview Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <OverviewCard
            title="Total Users"
            value={analytics.overview.totalUsers || 0}
            change={analytics.overview.userGrowth || 0}
            color="var(--accent-cyan)"
            icon="users"
          />
          <OverviewCard
            title="Total Guides"
            value={analytics.overview.totalGuides || 0}
            change={analytics.overview.guideGrowth || 0}
            color="var(--accent-violet)"
            icon="guides"
          />
          <OverviewCard
            title="Approval Rate"
            value={`${analytics.overview.approvalRate || 0}%`}
            change={analytics.overview.approvalRateChange || 0}
            color="#6BFF6B"
            icon="approval"
          />
          <OverviewCard
            title="Active Today"
            value={analytics.overview.activeToday || 0}
            change={analytics.overview.activeTodayChange || 0}
            color="#FFD700"
            icon="activity"
          />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Activity Chart */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{
              color: 'var(--text-main)',
              fontSize: '1.3rem',
              fontWeight: 600,
              marginTop: 0,
              marginBottom: '1.5rem'
            }}>
              Activity Overview
            </h2>
            <div style={{
              height: '300px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px'
            }}>
              <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>Chart Placeholder</div>
                <p>Activity trends over time</p>
                <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  (Chart integration would go here)
                </p>
              </div>
            </div>
          </div>

          {/* Top Users */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{
              color: 'var(--text-main)',
              fontSize: '1.3rem',
              fontWeight: 600,
              marginTop: 0,
              marginBottom: '1.5rem'
            }}>
              Top Contributors
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analytics.userStats?.slice(0, 5).map((user, index) => (
                <div key={user.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: 'var(--accent-cyan)',
                      color: 'var(--text-inverse)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 600
                    }}>
                      {index + 1}
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                        {user.email || user.username || 'Anonymous'}
                      </div>
                      <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                        {user.total_guides} guides
                      </div>
                    </div>
                  </div>
                  <div style={{
                    padding: '0.25rem 0.5rem',
                    background: 'rgba(107, 255, 107, 0.1)',
                    border: '1px solid rgba(107, 255, 107, 0.3)',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    color: '#6BFF6B'
                  }}>
                    {user.approval_rate}% approval
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{
            color: 'var(--text-main)',
            fontSize: '1.3rem',
            fontWeight: 600,
            marginTop: 0,
            marginBottom: '1.5rem'
          }}>
            Recent Activity
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {analytics.activityLog?.slice(0, 10).map((activity, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: getActivityColor(activity.action)
                  }} />
                  <div>
                    <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                      {formatActivity(activity.action)}
                    </span>
                    {activity.resource && (
                      <span style={{ color: 'var(--text-dim)', marginLeft: '0.5rem' }}>
                        {activity.resource}
                      </span>
                    )}
                  </div>
                </div>
                <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                  {new Date(activity.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Guide Statistics */}
        <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
          <h2 style={{
            color: 'var(--text-main)',
            fontSize: '1.3rem',
            fontWeight: 600,
            marginTop: 0,
            marginBottom: '1.5rem'
          }}>
            Guide Statistics
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <StatBox
              label="Pending"
              value={analytics.guideStats?.pending || 0}
              color="var(--accent-violet)"
            />
            <StatBox
              label="Approved"
              value={analytics.guideStats?.approved || 0}
              color="#6BFF6B"
            />
            <StatBox
              label="Rejected"
              value={analytics.guideStats?.rejected || 0}
              color="#FF6B6B"
            />
            <StatBox
              label="Total Views"
              value={analytics.guideStats?.totalViews || 0}
              color="var(--accent-cyan)"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function OverviewCard({ title, value, change, color, icon }) {
  const isPositive = change >= 0;
  
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
      <div style={{
        fontSize: '2rem',
        marginBottom: '0.5rem',
        color
      }}>
        {icon === 'users' && 'users'}
        {icon === 'guides' && 'guides'}
        {icon === 'approval' && 'approval'}
        {icon === 'activity' && 'activity'}
      </div>
      <div style={{
        fontSize: '2rem',
        fontWeight: 700,
        color,
        marginBottom: '0.5rem'
      }}>
        {value}
      </div>
      <div style={{
        color: 'var(--text-dim)',
        fontSize: '0.9rem',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        marginBottom: '0.5rem'
      }}>
        {title}
      </div>
      <div style={{
        fontSize: '0.8rem',
        color: isPositive ? '#6BFF6B' : '#FF6B6B',
        fontWeight: 600
      }}>
        {isPositive ? '+' : ''}{change}%
      </div>
    </div>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid var(--glass-border)',
      borderRadius: '12px',
      padding: '1.5rem',
      textAlign: 'center'
    }}>
      <div style={{
        fontSize: '1.5rem',
        fontWeight: 700,
        color,
        marginBottom: '0.5rem'
      }}>
        {value.toLocaleString()}
      </div>
      <div style={{
        color: 'var(--text-dim)',
        fontSize: '0.85rem',
        textTransform: 'uppercase',
        letterSpacing: '1px'
      }}>
        {label}
      </div>
    </div>
  );
}

function formatActivity(action) {
  switch (action) {
    case 'create_guide': return 'Guide Created';
    case 'approve_guide': return 'Guide Approved';
    case 'reject_guide': return 'Guide Rejected';
    case 'delete_guide': return 'Guide Deleted';
    case 'ban_user': return 'User Banned';
    case 'unban_user': return 'User Unbanned';
    case 'suspend_user': return 'User Suspended';
    case 'unsuspend_user': return 'User Unsuspended';
    case 'login': return 'Admin Login';
    default: return action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  }
}

function getActivityColor(action) {
  switch (action) {
    case 'create_guide': return 'var(--accent-cyan)';
    case 'approve_guide': return '#6BFF6B';
    case 'reject_guide': return '#FF6B6B';
    case 'delete_guide': return '#FF6B6B';
    case 'ban_user': return '#FF6B6B';
    case 'unban_user': return '#6BFF6B';
    case 'suspend_user': return '#FFD700';
    case 'unsuspend_user': return '#6BFF6B';
    case 'login': return 'var(--accent-violet)';
    default: return 'var(--text-dim)';
  }
}
