import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, suspended, banned
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    fetchUsers();
  }, [filter, searchTerm]);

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

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin?action=users&filter=${filter}&search=${searchTerm}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBanUser = async (userId, reason) => {
    if (!reason || !confirm('Are you sure you want to ban this user?')) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin?action=user-action&id=${userId}&action=ban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason })
      });
      
      if (response.ok) {
        fetchUsers();
        setShowUserDetails(false);
      }
    } catch (error) {
      console.error('Failed to ban user:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnbanUser = async (userId) => {
    if (!confirm('Are you sure you want to unban this user?')) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin?action=user-action&id=${userId}&action=unban`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchUsers();
        setShowUserDetails(false);
      }
    } catch (error) {
      console.error('Failed to unban user:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSuspendUser = async (userId, reason) => {
    if (!reason || !confirm('Are you sure you want to suspend this user?')) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin?action=user-action&id=${userId}&action=suspend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason })
      });
      
      if (response.ok) {
        fetchUsers();
        setShowUserDetails(false);
      }
    } catch (error) {
      console.error('Failed to suspend user:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsuspendUser = async (userId) => {
    if (!confirm('Are you sure you want to unsuspend this user?')) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin?action=user-action&id=${userId}&action=unsuspend`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchUsers();
        setShowUserDetails(false);
      }
    } catch (error) {
      console.error('Failed to unsuspend user:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesFilter = filter === 'all' || user.status === filter;
    const matchesSearch = searchTerm === '' || 
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.ip_address?.includes(searchTerm);
    return matchesFilter && matchesSearch;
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
          <p style={{ color: 'var(--text-dim)' }}>Loading users...</p>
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
            User Management
          </h1>
        </div>
      </header>

      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Filters and Search */}
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div style={{
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <input
                type="text"
                placeholder="Search users by email, username, or IP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  padding: '0.75rem 1rem',
                  color: 'var(--text-main)',
                  fontFamily: 'var(--font-main)',
                  fontSize: '0.9rem'
                }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['all', 'active', 'suspended', 'banned'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: filter === status ? 'rgba(0, 240, 255, 0.1)' : 'transparent',
                    border: filter === status ? '1px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
                    color: filter === status ? 'var(--accent-cyan)' : 'var(--text-dim)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-main)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    textTransform: 'capitalize',
                    borderRadius: '6px'
                  }}
                >
                  {status} ({users.filter(u => u.status === status).length})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Users List */}
        {filteredUsers.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-dim)' }}>
              No users found matching your criteria
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredUsers.map(user => (
              <UserCard
                key={user.id}
                user={user}
                onBan={(reason) => handleBanUser(user.id, reason)}
                onUnban={() => handleUnbanUser(user.id)}
                onSuspend={(reason) => handleSuspendUser(user.id, reason)}
                onUnsuspend={() => handleUnsuspendUser(user.id)}
                onViewDetails={() => {
                  setSelectedUser(user);
                  setShowUserDetails(true);
                }}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        )}

        {/* User Details Modal */}
        {showUserDetails && selectedUser && (
          <UserDetailsModal
            user={selectedUser}
            onClose={() => {
              setShowUserDetails(false);
              setSelectedUser(null);
            }}
            onBan={(reason) => handleBanUser(selectedUser.id, reason)}
            onUnban={() => handleUnbanUser(selectedUser.id)}
            onSuspend={(reason) => handleSuspendUser(selectedUser.id, reason)}
            onUnsuspend={() => handleUnsuspendUser(selectedUser.id)}
            actionLoading={actionLoading}
          />
        )}
      </main>
    </div>
  );
}

function UserCard({ user, onBan, onUnban, onSuspend, onUnsuspend, onViewDetails, actionLoading }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#6BFF6B';
      case 'suspended': return '#FFD700';
      case 'banned': return '#FF6B6B';
      default: return 'var(--text-dim)';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return 'Active';
      case 'suspended': return 'Suspended';
      case 'banned': return 'Banned';
      default: return 'Unknown';
    }
  };

  const approvalRate = user.total_guides > 0 
    ? Math.round((user.approved_guides / user.total_guides) * 100)
    : 0;

  return (
    <div className="glass-panel" style={{
      padding: '1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '1rem'
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <div>
            <h3 style={{
              color: 'var(--text-main)',
              fontSize: '1.1rem',
              fontWeight: 600,
              margin: 0
            }}>
              {user.email || user.username || user.ip_address}
            </h3>
            {user.email && user.username && (
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                @{user.username}
              </span>
            )}
          </div>
          <span style={{
            padding: '0.25rem 0.75rem',
            background: `${getStatusColor(user.status)}22`,
            border: `1px solid ${getStatusColor(user.status)}44`,
            borderRadius: '50px',
            fontSize: '0.8rem',
            color: getStatusColor(user.status),
            fontWeight: 600
          }}>
            {getStatusIcon(user.status)}
          </span>
        </div>
        
        <div style={{
          display: 'flex',
          gap: '2rem',
          fontSize: '0.85rem',
          color: 'var(--text-dim)',
          marginTop: '0.75rem'
        }}>
          <span>Guides: {user.total_guides}</span>
          <span>Approved: {user.approved_guides}</span>
          <span>Rejected: {user.rejected_guides}</span>
          <span>Rate: {approvalRate}%</span>
          <span>Last seen: {user.last_seen ? new Date(user.last_seen).toLocaleDateString() : 'Never'}</span>
        </div>
        
        {user.ip_address && (
          <div style={{
            fontSize: '0.8rem',
            color: 'var(--text-dim)',
            marginTop: '0.5rem'
          }}>
            IP: {user.ip_address}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <button
          onClick={onViewDetails}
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
          View Details
        </button>
        
        {user.status === 'active' && (
          <>
            <button
              onClick={() => onSuspend(prompt('Suspension reason:'))}
              disabled={actionLoading}
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.85rem',
                background: 'rgba(255, 215, 0, 0.1)',
                border: '1px solid rgba(255, 215, 0, 0.3)',
                color: '#FFD700',
                borderRadius: '8px',
                cursor: 'pointer',
                fontFamily: 'var(--font-main)'
              }}
            >
              Suspend
            </button>
            <button
              onClick={() => onBan(prompt('Ban reason:'))}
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
              Ban
            </button>
          </>
        )}
        
        {user.status === 'suspended' && (
          <button
            onClick={onUnsuspend}
            disabled={actionLoading}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.85rem',
              background: 'rgba(107, 255, 107, 0.1)',
              border: '1px solid rgba(107, 255, 107, 0.3)',
              color: '#6BFF6B',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'var(--font-main)'
            }}
          >
            Unsuspend
          </button>
        )}
        
        {user.status === 'banned' && (
          <button
            onClick={onUnban}
            disabled={actionLoading}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.85rem',
              background: 'rgba(107, 255, 107, 0.1)',
              border: '1px solid rgba(107, 255, 107, 0.3)',
              color: '#6BFF6B',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'var(--font-main)'
            }}
          >
            Unban
          </button>
        )}
      </div>
    </div>
  );
}

function UserDetailsModal({ user, onClose, onBan, onUnban, onSuspend, onUnsuspend, actionLoading }) {
  const [notes, setNotes] = useState(user.notes || '');
  const [savingNotes, setSavingNotes] = useState(false);

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      // API call to save notes would go here
      console.log('Saving notes:', notes);
    } catch (error) {
      console.error('Failed to save notes:', error);
    } finally {
      setSavingNotes(false);
    }
  };

  const approvalRate = user.total_guides > 0 
    ? Math.round((user.approved_guides / user.total_guides) * 100)
    : 0;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '2rem'
    }}>
      <div className="glass-panel" style={{
        padding: '2rem',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}>
          <h2 style={{
            color: 'var(--text-main)',
            fontSize: '1.5rem',
            fontWeight: 600,
            margin: 0
          }}>
            User Details
          </h2>
          <button
            onClick={onClose}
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
            Close
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* User Info */}
          <div>
            <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1.1rem', marginBottom: '0.75rem' }}>
              User Information
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <div><strong>Email:</strong> {user.email || 'N/A'}</div>
              <div><strong>Username:</strong> {user.username || 'N/A'}</div>
              <div><strong>IP Address:</strong> {user.ip_address || 'N/A'}</div>
              <div><strong>Status:</strong> <span style={{ color: user.status === 'active' ? '#6BFF6B' : user.status === 'banned' ? '#FF6B6B' : '#FFD700' }}>{user.status}</span></div>
              <div><strong>First Seen:</strong> {user.first_seen ? new Date(user.first_seen).toLocaleString() : 'N/A'}</div>
              <div><strong>Last Seen:</strong> {user.last_seen ? new Date(user.last_seen).toLocaleString() : 'N/A'}</div>
            </div>
          </div>

          {/* Statistics */}
          <div>
            <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1.1rem', marginBottom: '0.75rem' }}>
              Activity Statistics
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <div><strong>Total Guides:</strong> {user.total_guides}</div>
              <div><strong>Approved Guides:</strong> {user.approved_guides}</div>
              <div><strong>Rejected Guides:</strong> {user.rejected_guides}</div>
              <div><strong>Approval Rate:</strong> {approvalRate}%</div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1.1rem', marginBottom: '0.75rem' }}>
              Admin Notes
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this user..."
              style={{
                width: '100%',
                minHeight: '100px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-main)',
                fontSize: '0.9rem',
                resize: 'vertical'
              }}
            />
            <button
              onClick={handleSaveNotes}
              disabled={savingNotes}
              className="future-btn"
              style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}
            >
              {savingNotes ? 'Saving...' : 'Save Notes'}
            </button>
          </div>

          {/* Actions */}
          <div>
            <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1.1rem', marginBottom: '0.75rem' }}>
              Actions
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {user.status === 'active' && (
                <>
                  <button
                    onClick={() => onSuspend(prompt('Suspension reason:'))}
                    disabled={actionLoading}
                    style={{
                      padding: '0.5rem 1rem',
                      fontSize: '0.85rem',
                      background: 'rgba(255, 215, 0, 0.1)',
                      border: '1px solid rgba(255, 215, 0, 0.3)',
                      color: '#FFD700',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-main)'
                    }}
                  >
                    Suspend User
                  </button>
                  <button
                    onClick={() => onBan(prompt('Ban reason:'))}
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
                    Ban User
                  </button>
                </>
              )}
              
              {user.status === 'suspended' && (
                <button
                  onClick={onUnsuspend}
                  disabled={actionLoading}
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.85rem',
                    background: 'rgba(107, 255, 107, 0.1)',
                    border: '1px solid rgba(107, 255, 107, 0.3)',
                    color: '#6BFF6B',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-main)'
                  }}
                >
                  Unsuspend User
                </button>
              )}
              
              {user.status === 'banned' && (
                <button
                  onClick={onUnban}
                  disabled={actionLoading}
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.85rem',
                    background: 'rgba(107, 255, 107, 0.1)',
                    border: '1px solid rgba(107, 255, 107, 0.3)',
                    color: '#6BFF6B',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-main)'
                  }}
                >
                  Unban User
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
