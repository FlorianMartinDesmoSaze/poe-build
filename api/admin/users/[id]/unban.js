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

  if (!id) {
    return res.status(400).json({ error: 'User ID is required' });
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

    // Update user status to active
    const { data, error } = await supabase
      .from('platform_users')
      .update({ 
        status: 'active',
        ban_reason: null,
        banned_at: null,
        banned_by: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to unban user' });
    }

    if (!data) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Log the unban action
    await supabase
      .from('audit_logs')
      .insert({
        admin_id: req.admin.id,
        action: 'unban_user',
        resource_type: 'user',
        resource_id: id,
        old_values: { 
          status: userData.status,
          ban_reason: userData.ban_reason
        },
        new_values: { 
          status: 'active',
          unbanned_at: new Date().toISOString()
        },
        ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
      });

    res.status(200).json({ 
      success: true, 
      message: 'User unbanned successfully',
      user: data
    });

  } catch (error) {
    console.error('Unban user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default withAdminAuth(handler);
