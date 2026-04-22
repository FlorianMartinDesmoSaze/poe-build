import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get token from cookie
    const token = req.cookies.admin_token;
    
    if (token) {
      try {
        // Verify and decode token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Log the logout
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
        // Token is invalid, but we'll still clear the cookie
        console.log('Invalid token during logout:', error.message);
      }
    }

    // Clear the admin token cookie
    res.setHeader('Set-Cookie', [
      'admin_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
    ]);

    res.status(200).json({ success: true, message: 'Logged out successfully' });

  } catch (error) {
    console.error('Admin logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
