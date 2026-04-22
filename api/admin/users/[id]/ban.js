import { withAdminAuth } from '../../../../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;
  const { reason } = req.body;

  if (!id) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  if (!reason || reason.trim().length === 0) {
    return res.status(400).json({ error: 'Ban reason is required' });
  }

  try {
    // Get user data before updating for audit log
    const { data: userData, error: fetchError } = await supabase
      .from('platform_users')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !userData) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user status to banned
    const { data, error } = await supabase
      .from('platform_users')
      .update({ 
        status: 'banned',
        ban_reason: reason.trim(),
        banned_at: new Date().toISOString(),
        banned_by: req.admin.id,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to ban user' });
    }

    if (!data) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Reject all pending guides from this user
    const { error: guidesError } = await supabase
      .from('build_guides')
      .update({ 
        status: 'rejected',
        rejected_at: new Date().toISOString(),
        rejected_by: req.admin.id
      })
      .eq('platform_user_id', id)
      .eq('status', 'pending');

    if (guidesError) {
      console.error('Error rejecting user guides:', guidesError);
      // Don't fail the ban operation, but log the error
    }

    // Log the ban action
    await supabase
      .from('audit_logs')
      .insert({
        admin_id: req.admin.id,
        action: 'ban_user',
        resource_type: 'user',
        resource_id: id,
        old_values: { status: userData.status },
        new_values: { 
          status: 'banned', 
          ban_reason: reason.trim(),
          banned_at: new Date().toISOString()
        },
        ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
      });

    res.status(200).json({ 
      success: true, 
      message: 'User banned successfully',
      user: data
    });

  } catch (error) {
    console.error('Ban user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default withAdminAuth(handler);
