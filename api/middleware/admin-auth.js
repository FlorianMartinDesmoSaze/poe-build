import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

export async function withAdminAuth(handler) {
  return async function(req, res) {
    // Get token from cookie
    const token = req.cookies.admin_token;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      // Verify and decode token
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Verify user is still active in database
      const { data: adminUser, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('id', decoded.id)
        .eq('is_active', true)
        .single();

      if (error || !adminUser) {
        // Clear invalid token
        res.setHeader('Set-Cookie', [
          'admin_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
        ]);
        return res.status(401).json({ error: 'Invalid or expired session' });
      }

      // Attach user info to request
      req.admin = {
        id: adminUser.id,
        email: adminUser.email,
        role: adminUser.role
      };

      // Continue to the actual handler
      return await handler(req, res);

    } catch (error) {
      console.error('Auth middleware error:', error);
      
      // Clear invalid token
      res.setHeader('Set-Cookie', [
        'admin_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
      ]);
      
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
  };
}

export function requireRole(requiredRole) {
  return function(handler) {
    return async function(req, res) {
      if (!req.admin) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Role hierarchy: super_admin > admin > moderator
      const roleHierarchy = {
        'moderator': 1,
        'admin': 2,
        'super_admin': 3
      };

      const userRoleLevel = roleHierarchy[req.admin.role] || 0;
      const requiredRoleLevel = roleHierarchy[requiredRole] || 0;

      if (userRoleLevel < requiredRoleLevel) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      return await handler(req, res);
    };
  };
}
