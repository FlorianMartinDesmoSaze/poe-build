import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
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
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(req, res, async () => {
    try {
      const { newEmail, currentPassword } = req.body;

      if (!newEmail || !currentPassword) {
        return res.status(400).json({ error: 'New email and current password are required' });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newEmail)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }

      // Check if email already exists
      const { data: existingUser, error: checkError } = await supabase
        .from('admin_users')
        .select('id')
        .eq('email', newEmail.toLowerCase())
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        return res.status(500).json({ error: 'Database error checking email', details: checkError });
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
        return res.status(404).json({ error: 'Admin user not found', details: error });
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
        return res.status(500).json({ error: 'Failed to update email', details: updateError });
      }

      res.status(200).json({ 
        success: true, 
        message: 'Email changed successfully',
        newEmail: newEmail.toLowerCase()
      });

    } catch (error) {
      console.error('Email change error:', error);
      res.status(500).json({ error: 'Failed to change email', details: error.message });
    }
  });
}
