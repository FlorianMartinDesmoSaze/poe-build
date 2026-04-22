import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  console.log('Email change endpoint called');
  console.log('Method:', req.method);
  console.log('Cookies:', req.cookies);
  console.log('Headers:', req.headers);
  
  try {
    // Basic validation
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const { newEmail, currentPassword } = req.body;
    console.log('Request body:', { newEmail, hasPassword: !!currentPassword });

    if (!newEmail || !currentPassword) {
      return res.status(400).json({ error: 'New email and current password are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Get token from cookies
    const token = req.cookies.admin_token;
    console.log('Token found:', !!token);
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('JWT decoded:', decoded);

    // Get admin user
    const { data: adminData, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', decoded.id)
      .eq('is_active', true)
      .single();

    console.log('Admin data:', adminData);
    console.log('Admin error:', error);

    if (error || !adminData) {
      return res.status(401).json({ error: 'Invalid or expired session', details: error });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, adminData.password_hash);
    console.log('Password valid:', isValidPassword);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Check if email already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('admin_users')
      .select('id')
      .eq('email', newEmail.toLowerCase())
      .single();

    console.log('Email check error:', checkError);
    console.log('Existing user:', existingUser);

    if (checkError && checkError.code !== 'PGRST116') {
      return res.status(500).json({ error: 'Database error checking email', details: checkError });
    }

    if (existingUser) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    // Update email
    const { error: updateError } = await supabase
      .from('admin_users')
      .update({ 
        email: newEmail.toLowerCase(),
        updated_at: new Date().toISOString()
      })
      .eq('id', decoded.id);

    console.log('Update error:', updateError);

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
}
