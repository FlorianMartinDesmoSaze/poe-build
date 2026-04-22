import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminGuidesPage() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    fetchGuides();
  }, [filter]);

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

  const fetchGuides = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin?action=guides&filter=${filter}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setGuides(data);
      }
    } catch (error) {
      console.error('Failed to fetch guides:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (guideId) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin?action=guide-action&id=${guideId}&action=approve`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchGuides();
      }
    } catch (error) {
      console.error('Failed to approve guide:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (guideId) => {
    if (!confirm('Are you sure you want to reject this guide?')) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin?action=guide-action&id=${guideId}&action=reject`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchGuides();
      }
    } catch (error) {
      console.error('Failed to reject guide:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (guideId) => {
    if (!confirm('Are you sure you want to delete this guide? This action cannot be undone.')) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin?action=guide-action&id=${guideId}&action=delete`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchGuides();
      }
    } catch (error) {
      console.error('Failed to delete guide:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredGuides = guides.filter(guide => {
    if (filter === 'all') return true;
    return guide.status === filter;
  });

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
          <p style={{ color: 'var(--text-dim)' }}>Loading guides...</p>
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
            ← Dashboard
          </button>
          <h1 style={{
            color: 'var(--accent-violet)',
            fontWeight: 600,
            fontSize: '1.5rem',
            margin: 0
          }}>
            Manage Guides
          </h1>
        </div>
      </header>

      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Filter Tabs */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '2rem',
          borderBottom: '1px solid var(--glass-border)',
          paddingBottom: '0'
        }}>
          {['all', 'pending', 'approved', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              style={{
                padding: '0.75rem 1.5rem',
                background: filter === status ? 'rgba(0, 240, 255, 0.1)' : 'transparent',
                border: 'none',
                borderBottom: filter === status ? '2px solid var(--accent-cyan)' : '2px solid transparent',
                color: filter === status ? 'var(--accent-cyan)' : 'var(--text-dim)',
                cursor: 'pointer',
                fontFamily: 'var(--font-main)',
                fontSize: '0.9rem',
                fontWeight: 600,
                textTransform: 'capitalize',
                transition: 'all 0.3s ease'
              }}
            >
              {status} ({guides.filter(g => g.status === status).length})
            </button>
          ))}
        </div>

        {/* Guides List */}
        {filteredGuides.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-dim)' }}>
              No guides found with status: {filter}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredGuides.map(guide => (
              <GuideCard
                key={guide.id}
                guide={guide}
                onApprove={() => handleApprove(guide.id)}
                onReject={() => handleReject(guide.id)}
                onDelete={() => handleDelete(guide.id)}
                onEdit={() => navigate(`/build-guides/${guide.id}?edit=true`)}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function GuideCard({ guide, onApprove, onReject, onDelete, onEdit, actionLoading }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'var(--accent-violet)';
      case 'approved': return '#6BFF6B';
      case 'rejected': return '#FF6B6B';
      default: return 'var(--text-dim)';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'approved': return '✓';
      case 'rejected': return '✗';
      default: return '•';
    }
  };

  return (
    <div className="glass-panel" style={{
      padding: '1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '1rem'
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <h3 style={{
            color: 'var(--text-main)',
            fontSize: '1.2rem',
            fontWeight: 600,
            margin: 0
          }}>
            {guide.name}
          </h3>
          <span style={{
            padding: '0.25rem 0.75rem',
            background: `${getStatusColor(guide.status)}22`,
            border: `1px solid ${getStatusColor(guide.status)}44`,
            borderRadius: '50px',
            fontSize: '0.8rem',
            color: getStatusColor(guide.status),
            fontWeight: 600
          }}>
            {getStatusIcon(guide.status)} {guide.status}
          </span>
        </div>
        
        <p style={{
          color: 'var(--text-dim)',
          margin: '0.5rem 0',
          fontSize: '0.9rem',
          lineHeight: 1.5
        }}>
          {guide.overview || 'No overview provided'}
        </p>
        
        <div style={{
          display: 'flex',
          gap: '1rem',
          fontSize: '0.85rem',
          color: 'var(--text-dim)',
          marginTop: '1rem'
        }}>
          <span>{guide.class} · Level {guide.level}</span>
          <span>Created: {new Date(guide.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
        {guide.status === 'pending' && (
          <>
            <button
              onClick={onApprove}
              disabled={actionLoading}
              className="future-btn"
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.85rem',
                background: 'rgba(107, 255, 107, 0.1)',
                borderColor: 'rgba(107, 255, 107, 0.3)',
                color: '#6BFF6B'
              }}
            >
              Approve
            </button>
            <button
              onClick={onReject}
              disabled={actionLoading}
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.85rem',
                background: 'rgba(255, 107, 107, 0.1)',
                border: '1px solid rgba(255, 107, 107, 0.3)',
                color: '#FF6B6B',
                borderRadius: '8px',
                cursor: 'pointer',
                fontFamily: 'var(--font-main)'
              }}
            >
              Reject
            </button>
          </>
        )}
        
        <button
          onClick={onEdit}
          style={{
            padding: '0.5rem 1rem',
            fontSize: '0.85rem',
            background: 'rgba(0, 240, 255, 0.1)',
            border: '1px solid rgba(0, 240, 255, 0.3)',
            color: 'var(--accent-cyan)',
            borderRadius: '8px',
            cursor: 'pointer',
            fontFamily: 'var(--font-main)'
          }}
        >
          Edit
        </button>
        
        <button
          onClick={onDelete}
          disabled={actionLoading}
          style={{
            padding: '0.5rem 1rem',
            fontSize: '0.85rem',
            background: 'rgba(255, 0, 0, 0.1)',
            border: '1px solid rgba(255, 0, 0, 0.3)',
            color: '#FF6B6B',
            borderRadius: '8px',
            cursor: 'pointer',
            fontFamily: 'var(--font-main)'
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
