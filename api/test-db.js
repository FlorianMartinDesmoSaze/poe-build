import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  try {
    // Test basic database connection
    const { data, error } = await supabase
      .from('admin_users')
      .select('count')
      .limit(1);

    if (error) {
      return res.status(500).json({ 
        error: 'Database connection failed', 
        details: error.message,
        env_check: {
          SUPABASE_URL: process.env.SUPABASE_URL ? 'SET' : 'NOT SET',
          SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY ? 'SET' : 'NOT SET',
          JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
        }
      });
    }

    // Check if admin user exists
    const { data: adminData, error: adminError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', 'admin@desmosaze.com')
      .single();

    res.status(200).json({ 
      success: true,
      database_connected: true,
      admin_user_exists: adminData ? true : false,
      admin_details: adminData ? {
        email: adminData.email,
        role: adminData.role,
        is_active: adminData.is_active
      } : null,
      env_check: {
        SUPABASE_URL: process.env.SUPABASE_URL ? 'SET' : 'NOT SET',
        SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY ? 'SET' : 'NOT SET',
        JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
      }
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Server error', 
      details: error.message,
      env_check: {
        SUPABASE_URL: process.env.SUPABASE_URL ? 'SET' : 'NOT SET',
        SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY ? 'SET' : 'NOT SET',
        JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
      }
    });
  }
}
