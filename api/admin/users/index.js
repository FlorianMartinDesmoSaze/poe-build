import { withAdminAuth } from '../../../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  const { filter = 'all', search = '' } = req.query;

  try {
    let query = supabase
      .from('platform_users')
      .select('*')
      .order('last_seen', { ascending: false });

    // Apply filter if specified
    if (filter !== 'all') {
      query = query.eq('status', filter);
    }

    // Apply search if specified
    if (search) {
      query = query.or(`email.ilike.%${search}%,username.ilike.%${search}%,ip_address.ilike.%${search}%`);
    }

    const { data: users, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to fetch users' });
    }

    res.status(200).json(users || []);

  } catch (error) {
    console.error('Users API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default withAdminAuth(handler);
