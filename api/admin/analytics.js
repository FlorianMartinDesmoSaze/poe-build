import { withAdminAuth } from '../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  const { timeRange = '7d' } = req.query;

  try {
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (timeRange) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // Overview statistics
    const [
      { count: totalUsers },
      { count: totalGuides },
      { count: approvedGuides },
      { count: pendingGuides },
      { count: rejectedGuides },
      { count: activeToday }
    ] = await Promise.all([
      supabase.from('platform_users').select('*', { count: 'exact', head: true }),
      supabase.from('build_guides').select('*', { count: 'exact', head: true }),
      supabase.from('build_guides').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
      supabase.from('build_guides').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('build_guides').select('*', { count: 'exact', head: true }).eq('status', 'rejected'),
      supabase.from('platform_users').select('*', { count: 'exact', head: true }).gte('last_seen', new Date(now.setHours(0,0,0,0)).toISOString())
    ]);

    // Calculate approval rate
    const approvalRate = totalGuides > 0 ? Math.round((approvedGuides / totalGuides) * 100) : 0;

    // Get previous period data for growth calculations
    const previousStartDate = new Date(startDate.getTime() - (now.getTime() - startDate.getTime()));
    const [
      { count: previousUsers },
      { count: previousGuides }
    ] = await Promise.all([
      supabase.from('platform_users').select('*', { count: 'exact', head: true }).lt('created_at', startDate.toISOString()),
      supabase.from('build_guides').select('*', { count: 'exact', head: true }).lt('created_at', startDate.toISOString())
    ]);

    // Calculate growth percentages
    const userGrowth = previousUsers > 0 ? Math.round(((totalUsers - previousUsers) / previousUsers) * 100) : 0;
    const guideGrowth = previousGuides > 0 ? Math.round(((totalGuides - previousGuides) / previousGuides) * 100) : 0;

    // Top users by guide count
    const { data: topUsers } = await supabase
      .from('platform_users')
      .select('*')
      .gte('total_guides', 1)
      .order('total_guides', { ascending: false })
      .limit(10);

    // Calculate approval rates for top users
    const usersWithRates = topUsers?.map(user => ({
      ...user,
      approval_rate: user.total_guides > 0 ? Math.round((user.approved_guides / user.total_guides) * 100) : 0
    })) || [];

    // Recent activity log
    const { data: recentActivity } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    // Format activity log
    const formattedActivity = recentActivity?.map(log => ({
      action: log.action,
      resource: `${log.resource_type}${log.resource_id ? ` #${log.resource_id}` : ''}`,
      created_at: log.created_at,
      admin: log.admin_id
    })) || [];

    // Time series data for activity chart
    const { data: timeSeriesData } = await supabase
      .from('build_guides')
      .select('created_at, status')
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });

    // Group time series data by day
    const groupedByDay = {};
    timeSeriesData?.forEach(item => {
      const date = new Date(item.created_at).toDateString();
      if (!groupedByDay[date]) {
        groupedByDay[date] = { created: 0, approved: 0, rejected: 0 };
      }
      groupedByDay[date].created++;
      if (item.status === 'approved') groupedByDay[date].approved++;
      if (item.status === 'rejected') groupedByDay[date].rejected++;
    });

    const timeSeries = Object.entries(groupedByDay).map(([date, counts]) => ({
      date,
      ...counts
    }));

    const analytics = {
      overview: {
        totalUsers: totalUsers || 0,
        totalGuides: totalGuides || 0,
        approvalRate,
        activeToday: activeToday || 0,
        userGrowth,
        guideGrowth
      },
      userStats: usersWithRates,
      guideStats: {
        pending: pendingGuides || 0,
        approved: approvedGuides || 0,
        rejected: rejectedGuides || 0,
        totalViews: 0 // Would need to implement view tracking
      },
      activityLog: formattedActivity,
      timeSeriesData: timeSeries
    };

    res.status(200).json(analytics);

  } catch (error) {
    console.error('Analytics API error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}

export default withAdminAuth(handler);
