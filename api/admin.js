import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

// Authentication middleware
function withAuth(req, res, callback) {
  const token = req.cookies.admin_token;
  
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    supabase
      .from('admin_users')
      .select('*')
      .eq('id', decoded.id)
      .eq('is_active', true)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          res.setHeader('Set-Cookie', [
            'admin_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
          ]);
          return res.status(401).json({ error: 'Invalid or expired session' });
        }
        
        req.admin = { id: data.id, email: data.email, role: data.role };
        callback();
      })
      .catch(err => {
        console.error('Auth error:', err);
        res.status(500).json({ error: 'Internal server error' });
      });
  } catch (error) {
    res.setHeader('Set-Cookie', [
      'admin_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
    ]);
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export default async function handler(req, res) {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const { action } = req.query;

  switch (action) {
    case 'login':
      return handleLogin(req, res);
    case 'logout':
      return handleLogout(req, res);
    case 'verify-auth':
      return handleVerifyAuth(req, res);
    case 'stats':
      return handleStats(req, res);
    case 'analytics':
      return handleAnalytics(req, res);
    case 'guides':
      return handleGuides(req, res);
    case 'guide-action':
      return handleGuideAction(req, res);
    case 'users':
      return handleUsers(req, res);
    case 'user-action':
      return handleUserAction(req, res);
    case 'profile':
      return handleProfile(req, res);
    case 'change-password':
      return handleChangePassword(req, res);
    case 'change-email':
      return handleChangeEmail(req, res);
    default:
      res.status(400).json({ error: 'Invalid action' });
  }
}

async function handleLogin(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const { data: adminUser, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email.toLowerCase())
      .eq('is_active', true)
      .single();

    if (error || !adminUser) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, adminUser.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: adminUser.id, email: adminUser.email, role: adminUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    await supabase
      .from('admin_users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', adminUser.id);

    await supabase
      .from('audit_logs')
      .insert({
        admin_id: adminUser.id,
        action: 'login',
        resource_type: 'auth',
        ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
        new_values: { success: true }
      });

    res.setHeader('Set-Cookie', [
      `admin_token=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${60 * 60 * 24}`
    ]);

    res.status(200).json({
      success: true,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        role: adminUser.role,
        last_login: adminUser.last_login
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleLogout(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = req.cookies.admin_token;
  
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      
      await supabase
        .from('audit_logs')
        .insert({
          admin_id: decoded.id,
          action: 'logout',
          resource_type: 'auth',
          ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
          new_values: { success: true }
        });
    } catch (error) {
      console.log('Invalid token during logout:', error.message);
    }
  }

  res.setHeader('Set-Cookie', [
    'admin_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
  ]);

  res.status(200).json({ success: true, message: 'Logged out successfully' });
}

async function handleVerifyAuth(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, () => {
    res.status(200).json({
      success: true,
      user: {
        id: req.admin.id,
        email: req.admin.email,
        role: req.admin.role
      }
    });
  });
}

async function handleStats(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    try {
      const { count: totalGuides } = await supabase
        .from('build_guides')
        .select('*', { count: 'exact', head: true });

      const { count: pendingGuides } = await supabase
        .from('build_guides')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      const { data: creators } = await supabase
        .from('build_guides')
        .select('created_by');

      const uniqueCreators = [...new Set(creators?.map(c => c.created_by).filter(Boolean))];
      const totalUsers = uniqueCreators.length;

      const { data: recentActivity } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      const formattedActivity = recentActivity?.map(log => ({
        action: log.action,
        resource: `${log.resource_type}${log.resource_id ? ` #${log.resource_id}` : ''}`,
        timestamp: log.created_at,
        admin: log.admin_id
      })) || [];

      res.status(200).json({
        totalGuides: totalGuides || 0,
        pendingGuides: pendingGuides || 0,
        totalUsers,
        recentActivity: formattedActivity
      });

    } catch (error) {
      console.error('Stats API error:', error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  });
}

async function handleGuides(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    const { filter = 'all' } = req.query;

    try {
      let query = supabase
        .from('build_guides')
        .select('*')
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data: guides, error } = await query;

      if (error) {
        console.error('Database error:', error);
        return res.status(500).json({ error: 'Failed to fetch guides' });
      }

      res.status(200).json(guides || []);

    } catch (error) {
      console.error('Guides API error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
}

async function handleGuideAction(req, res) {
  return withAuth(req, res, async () => {
    const { id, action: guideAction } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'Guide ID is required' });
    }

    try {
      switch (guideAction) {
        case 'approve':
          const { data: approvedData } = await supabase
            .from('build_guides')
            .update({ 
              status: 'approved',
              approved_at: new Date().toISOString(),
              approved_by: req.admin.id
            })
            .eq('id', id)
            .select()
            .single();

          if (!approvedData) {
            return res.status(404).json({ error: 'Guide not found' });
          }

          await supabase
            .from('audit_logs')
            .insert({
              admin_id: req.admin.id,
              action: 'approve_guide',
              resource_type: 'guide',
              resource_id: id,
              new_values: { status: 'approved' },
              ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
            });

          res.status(200).json({ success: true, message: 'Guide approved successfully', guide: approvedData });
          break;

        case 'reject':
          const { data: rejectedData } = await supabase
            .from('build_guides')
            .update({ 
              status: 'rejected',
              rejected_at: new Date().toISOString(),
              rejected_by: req.admin.id
            })
            .eq('id', id)
            .select()
            .single();

          if (!rejectedData) {
            return res.status(404).json({ error: 'Guide not found' });
          }

          await supabase
            .from('audit_logs')
            .insert({
              admin_id: req.admin.id,
              action: 'reject_guide',
              resource_type: 'guide',
              resource_id: id,
              new_values: { status: 'rejected' },
              ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
            });

          res.status(200).json({ success: true, message: 'Guide rejected successfully', guide: rejectedData });
          break;

        case 'delete':
          if (req.method !== 'DELETE') {
            return res.status(405).json({ error: 'Method not allowed' });
          }

          const { data: guideData } = await supabase
            .from('build_guides')
            .select('*')
            .eq('id', id)
            .single();

          if (!guideData) {
            return res.status(404).json({ error: 'Guide not found' });
          }

          const { error: deleteError } = await supabase
            .from('build_guides')
            .delete()
            .eq('id', id);

          if (deleteError) {
            return res.status(500).json({ error: 'Failed to delete guide' });
          }

          await supabase
            .from('audit_logs')
            .insert({
              admin_id: req.admin.id,
              action: 'delete_guide',
              resource_type: 'guide',
              resource_id: id,
              old_values: guideData,
              ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
            });

          res.status(200).json({ success: true, message: 'Guide deleted successfully' });
          break;

        default:
          res.status(400).json({ error: 'Invalid action' });
      }
    } catch (error) {
      console.error('Guide action error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
}

async function handleUsers(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    const { filter = 'all', search = '' } = req.query;

    try {
      let query = supabase
        .from('platform_users')
        .select('*')
        .order('last_seen', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      if (search) {
        query = query.or(`email.ilike.%${search}%,username.ilike.%${search}%,ip_address.ilike.%${search}%`);
      }

      const { data: users, error } = await query;

      if (error) {
        console.error('Database error:', error);
        return res.status(500).json({ error: 'Failed to fetch users' });
      }

      res.status(200).json(users || []);

    } catch (error) {
      console.error('Users API error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
}

async function handleUserAction(req, res) {
  return withAuth(req, res, async () => {
    const { id, action: userAction } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    try {
      switch (userAction) {
        case 'ban':
          const { reason } = req.body;
          if (!reason || reason.trim().length === 0) {
            return res.status(400).json({ error: 'Ban reason is required' });
          }

          const { data: userData } = await supabase
            .from('platform_users')
            .select('*')
            .eq('id', id)
            .single();

          if (!userData) {
            return res.status(404).json({ error: 'User not found' });
          }

          const { data: bannedData } = await supabase
            .from('platform_users')
            .update({ 
              status: 'banned',
              ban_reason: reason.trim(),
              banned_at: new Date().toISOString(),
              banned_by: req.admin.id,
              updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

          await supabase
            .from('build_guides')
            .update({ 
              status: 'rejected',
              rejected_at: new Date().toISOString(),
              rejected_by: req.admin.id
            })
            .eq('platform_user_id', id)
            .eq('status', 'pending');

          await supabase
            .from('audit_logs')
            .insert({
              admin_id: req.admin.id,
              action: 'ban_user',
              resource_type: 'user',
              resource_id: id,
              old_values: { status: userData.status },
              new_values: { status: 'banned', ban_reason: reason.trim() },
              ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
            });

          res.status(200).json({ success: true, message: 'User banned successfully', user: bannedData });
          break;

        case 'unban':
          const { data: unbanUserData } = await supabase
            .from('platform_users')
            .select('*')
            .eq('id', id)
            .single();

          if (!unbanUserData) {
            return res.status(404).json({ error: 'User not found' });
          }

          const { data: unbannedData } = await supabase
            .from('platform_users')
            .update({ 
              status: 'active',
              ban_reason: null,
              banned_at: null,
              banned_by: null,
              updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

          await supabase
            .from('audit_logs')
            .insert({
              admin_id: req.admin.id,
              action: 'unban_user',
              resource_type: 'user',
              resource_id: id,
              old_values: { status: unbanUserData.status, ban_reason: unbanUserData.ban_reason },
              new_values: { status: 'active' },
              ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
            });

          res.status(200).json({ success: true, message: 'User unbanned successfully', user: unbannedData });
          break;

        default:
          res.status(400).json({ error: 'Invalid action' });
      }
    } catch (error) {
      console.error('User action error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
}

async function handleProfile(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    try {
      const { data: adminData, error } = await supabase
        .from('admin_users')
        .select('id, email, role, created_at, last_login, is_active')
        .eq('id', req.admin.id)
        .single();

      if (error || !adminData) {
        return res.status(404).json({ error: 'Admin profile not found' });
      }

      res.status(200).json({
        success: true,
        profile: adminData
      });

    } catch (error) {
      console.error('Profile fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch profile' });
    }
  });
}

async function handleChangePassword(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long' });
    }

    try {
      // Get current admin user with password
      const { data: adminData, error } = await supabase
        .from('admin_users')
        .select('password_hash')
        .eq('id', req.admin.id)
        .single();

      if (error || !adminData) {
        return res.status(404).json({ error: 'Admin user not found' });
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, adminData.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, 10);

      // Update password
      const { error: updateError } = await supabase
        .from('admin_users')
        .update({ 
          password_hash: newPasswordHash,
          updated_at: new Date().toISOString()
        })
        .eq('id', req.admin.id);

      if (updateError) {
        return res.status(500).json({ error: 'Failed to update password' });
      }

      // Log the action
      await supabase
        .from('audit_logs')
        .insert({
          admin_id: req.admin.id,
          action: 'change_password',
          resource_type: 'admin_user',
          resource_id: req.admin.id,
          ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
          new_values: { password_changed: true }
        });

      res.status(200).json({ 
        success: true, 
        message: 'Password changed successfully' 
      });

    } catch (error) {
      console.error('Password change error:', error);
      res.status(500).json({ error: 'Failed to change password' });
    }
  });
}

async function handleChangeEmail(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    const { newEmail, currentPassword } = req.body;

    if (!newEmail || !currentPassword) {
      return res.status(400).json({ error: 'New email and current password are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    try {
      // Check if email already exists
      const { data: existingUser, error: checkError } = await supabase
        .from('admin_users')
        .select('id')
        .eq('email', newEmail.toLowerCase())
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        return res.status(500).json({ error: 'Database error checking email' });
      }

      if (existingUser) {
        return res.status(400).json({ error: 'Email already in use' });
      }

      // Get current admin user with password
      const { data: adminData, error } = await supabase
        .from('admin_users')
        .select('password_hash')
        .eq('id', req.admin.id)
        .single();

      if (error || !adminData) {
        return res.status(404).json({ error: 'Admin user not found' });
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, adminData.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Update email
      const { error: updateError } = await supabase
        .from('admin_users')
        .update({ 
          email: newEmail.toLowerCase(),
          updated_at: new Date().toISOString()
        })
        .eq('id', req.admin.id);

      if (updateError) {
        return res.status(500).json({ error: 'Failed to update email' });
      }

      // Get current email for audit log
      const { data: currentAdmin } = await supabase
        .from('admin_users')
        .select('email')
        .eq('id', req.admin.id)
        .single();

      // Log the action
      await supabase
        .from('audit_logs')
        .insert({
          admin_id: req.admin.id,
          action: 'change_email',
          resource_type: 'admin_user',
          resource_id: req.admin.id,
          old_values: { email: currentAdmin?.email },
          new_values: { email: newEmail.toLowerCase() },
          ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
        });

      res.status(200).json({ 
        success: true, 
        message: 'Email changed successfully',
        newEmail: newEmail.toLowerCase()
      });

    } catch (error) {
      console.error('Email change error:', error);
      res.status(500).json({ error: 'Failed to change email' });
    }
  });
}

async function handleAnalytics(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    const { timeRange = '7d' } = req.query;

    try {
      const now = new Date();
      let startDate;
      
      switch (timeRange) {
        case '7d':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      const [
        { count: totalUsers },
        { count: totalGuides },
        { count: approvedGuides },
        { count: pendingGuides },
        { count: rejectedGuides }
      ] = await Promise.all([
        supabase.from('platform_users').select('*', { count: 'exact', head: true }),
        supabase.from('build_guides').select('*', { count: 'exact', head: true }),
        supabase.from('build_guides').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('build_guides').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('build_guides').select('*', { count: 'exact', head: true }).eq('status', 'rejected')
      ]);

      const approvalRate = totalGuides > 0 ? Math.round((approvedGuides / totalGuides) * 100) : 0;

      const analytics = {
        overview: {
          totalUsers: totalUsers || 0,
          totalGuides: totalGuides || 0,
          approvalRate,
          activeToday: 0,
          userGrowth: 0,
          guideGrowth: 0
        },
        userStats: [],
        guideStats: {
          pending: pendingGuides || 0,
          approved: approvedGuides || 0,
          rejected: rejectedGuides || 0,
          totalViews: 0
        },
        activityLog: [],
        timeSeriesData: []
      };

      res.status(200).json(analytics);

    } catch (error) {
      console.error('Analytics API error:', error);
      res.status(500).json({ error: 'Failed to fetch analytics' });
    }
  });
}
