import { createClient } from '@supabase/supabase-js';

// Test with anon key for basic read operations
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  try {
    // Test basic database connection with anon key
    const { data, error } = await supabase
      .from('build_guides')
      .select('count')
      .limit(1);

    if (error) {
      return res.status(500).json({ 
        error: 'Database connection failed', 
        details: error.message,
        test_type: 'anon_key_test'
      });
    }

    res.status(200).json({ 
      success: true,
      database_connected_with_anon_key: true,
      test_type: 'anon_key_test',
      message: 'Database works with anon key - need service_role key for admin operations'
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Server error', 
      details: error.message,
      test_type: 'anon_key_test'
    });
  }
}
