import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check if admin user exists
    const { data: existingAdmin, error: checkError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', 'admin@desmosaze.com')
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      return res.status(500).json({ error: 'Database error', details: checkError });
    }

    let result;
    
    if (existingAdmin) {
      // Update existing admin with new password
      const passwordHash = await bcrypt.hash('admin123', 10);
      
      const { data, error } = await supabase
        .from('admin_users')
        .update({ 
          password_hash: passwordHash,
          is_active: true,
          updated_at: new Date().toISOString()
        })
        .eq('email', 'admin@desmosaze.com')
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: 'Failed to update admin', details: error });
      }
      
      result = { action: 'updated', admin: data };
    } else {
      // Create new admin user
      const passwordHash = await bcrypt.hash('admin123', 10);
      
      const { data, error } = await supabase
        .from('admin_users')
        .insert({
          email: 'admin@desmosaze.com',
          password_hash: passwordHash,
          role: 'super_admin',
          is_active: true
        })
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: 'Failed to create admin', details: error });
      }
      
      result = { action: 'created', admin: data };
    }

    res.status(200).json({ 
      success: true, 
      message: `Admin user ${result.action} successfully`,
      admin: {
        email: result.admin.email,
        role: result.admin.role,
        is_active: result.admin.is_active
      }
    });

  } catch (error) {
    console.error('Setup admin error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
}
