import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  try {
    const token = req.cookies.admin_token;
    
    if (!token) {
      return res.status(401).json({ 
        error: 'No token provided',
        cookies: req.cookies,
        headers: req.headers
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', decoded.id)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      return res.status(401).json({ 
        error: 'Invalid or expired session',
        details: error,
        decoded: decoded
      });
    }

    res.status(200).json({ 
      success: true,
      admin: { id: data.id, email: data.email, role: data.role },
      decoded: decoded,
      env_check: {
        SUPABASE_URL: process.env.SUPABASE_URL ? 'SET' : 'NOT SET',
        SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY ? 'SET' : 'NOT SET',
        JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
      }
    });

  } catch (error) {
    console.error('Auth test error:', error);
    res.status(500).json({ 
      error: 'Auth test failed',
      details: error.message,
      cookies: req.cookies,
      headers: req.headers
    });
  }
}
