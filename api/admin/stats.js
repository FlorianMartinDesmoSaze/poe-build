import { withAdminAuth } from '../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  try {
    // Get total guides count
    const { count: totalGuides } = await supabase
      .from('build_guides')
      .select('*', { count: 'exact', head: true });

    // Get pending guides (assuming we add a status field)
    const { count: pendingGuides } = await supabase
      .from('build_guides')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    // Get total users (for now, count unique creators)
    const { data: creators } = await supabase
      .from('build_guides')
      .select('created_by');

    const uniqueCreators = [...new Set(creators?.map(c => c.created_by).filter(Boolean))];
    const totalUsers = uniqueCreators.length;

    // Get recent activity from audit logs
    const { data: recentActivity } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    // Format activity for display
    const formattedActivity = recentActivity?.map(log => ({
      action: log.action,
      resource: `${log.resource_type}${log.resource_id ? ` #${log.resource_id}` : ''}`,
      timestamp: log.created_at,
      admin: log.admin_id
    })) || [];

    res.status(200).json({
      totalGuides: totalGuides || 0,
      pendingGuides: pendingGuides || 0,
      totalUsers,
      recentActivity: formattedActivity
    });

  } catch (error) {
    console.error('Stats API error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
}

export default withAdminAuth(handler);
