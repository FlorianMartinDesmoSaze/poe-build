import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

function withAuth(req, res, callback) {
  try {
    const token = req.cookies.admin_token;
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    supabase
      .from('admin_users')
      .select('*')
      .eq('id', decoded.id)
      .eq('is_active', true)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          return res.status(401).json({ error: 'Invalid or expired session', details: error });
        }
        
        req.admin = { id: data.id, email: data.email, role: data.role };
        callback();
      })
      .catch(err => {
        console.error('Auth error:', err);
        res.status(500).json({ error: 'Internal server error', details: err });
      });
  } catch (error) {
    console.error('JWT error:', error);
    res.status(401).json({ error: 'Invalid or expired session', details: error.message });
  }
}

export default async function handler(req, res) {
  if (req.query.action === 'test-auth') {
    return withAuth(req, res, () => {
      res.status(200).json({ 
        message: 'Auth test successful',
        admin: req.admin,
        cookies: req.cookies,
        env_check: {
          SUPABASE_URL: process.env.SUPABASE_URL ? 'SET' : 'NOT SET',
          SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY ? 'SET' : 'NOT SET',
          JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
        }
      });
    });
  }
  
  res.status(200).json({ 
    message: 'Profile test endpoint working',
    method: req.method,
    action: req.query.action,
    cookies: req.cookies
  });
}
