import { withAdminAuth } from '../../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  const { filter = 'all' } = req.query;

  try {
    let query = supabase
      .from('build_guides')
      .select('*')
      .order('created_at', { ascending: false });

    // Apply filter if specified
    if (filter !== 'all') {
      query = query.eq('status', filter);
    }

    const { data: guides, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to fetch guides' });
    }

    res.status(200).json(guides || []);

  } catch (error) {
    console.error('Guides API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default withAdminAuth(handler);
