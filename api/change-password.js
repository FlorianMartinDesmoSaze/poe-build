import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getCookieToken, getEnv } from '../src/lib/apiUtils.js';

const supabase = createClient(
  getEnv('SUPABASE_URL'),
  getEnv('SUPABASE_SERVICE_KEY')
);

export default async function handler(req, res) {
  try {
    // Basic validation
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const { currentPassword, newPassword } = req.body;
    console.log('Password change request:', { hasCurrentPassword: !!currentPassword, hasNewPassword: !!newPassword });

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long' });
    }

    // Get token from cookies
    const token = getCookieToken(req);
    console.log('Token found:', !!token);
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify JWT
    const decoded = jwt.verify(token, getEnv('JWT_SECRET'));
    console.log('JWT decoded:', decoded);

    // Get current admin user with password
    const { data: adminData, error } = await supabase
      .from('admin_users')
      .select('password_hash')
      .eq('id', decoded.id)
      .single();

    console.log('Admin data error:', error);
    console.log('Admin data found:', !!adminData);

    if (error || !adminData) {
      return res.status(404).json({ error: 'Admin user not found', details: error });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, adminData.password_hash);
    console.log('Password valid:', isValidPassword);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    console.log('New password hashed');

    // Update password (without updated_at)
    const { error: updateError } = await supabase
      .from('admin_users')
      .update({ 
        password_hash: newPasswordHash
      })
      .eq('id', decoded.id);

    console.log('Update error:', updateError);

    if (updateError) {
      return res.status(500).json({ error: 'Failed to update password', details: updateError });
    }

    res.status(200).json({ 
      success: true, 
      message: 'Password changed successfully' 
    });

  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: 'Failed to change password', details: error.message });
  }
}
