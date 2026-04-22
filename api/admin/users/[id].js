import { withAdminAuth } from '../../../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  const { id } = req.query;
  const { action } = req.query; // ban, unban, suspend, unsuspend

  if (!id) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    switch (action) {
      case 'ban':
        return await handleBan(req, res, id);
      case 'unban':
        return await handleUnban(req, res, id);
      case 'suspend':
        return await handleSuspend(req, res, id);
      case 'unsuspend':
        return await handleUnsuspend(req, res, id);
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error) {
    console.error('User action error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleBan(req, res, id) {
  const { reason } = req.body;
  
  if (!reason || reason.trim().length === 0) {
    return res.status(400).json({ error: 'Ban reason is required' });
  }

  const { data: userData } = await supabase
    .from('platform_users')
    .select('*')
    .eq('id', id)
    .single();

  if (!userData) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { data } = await supabase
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

  // Reject all pending guides from this user
  await supabase
    .from('build_guides')
    .update({ 
      status: 'rejected',
      rejected_at: new Date().toISOString(),
      rejected_by: req.admin.id
    })
    .eq('platform_user_id', id)
    .eq('status', 'pending');

  // Log the action
  await supabase
    .from('audit_logs')
    .insert({
      admin_id: req.admin.id,
      action: 'ban_user',
      resource_type: 'user',
      resource_id: id,
      old_values: { status: userData.status },
      new_values: { status: 'banned', ban_reason: reason.trim() },
      ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

  res.status(200).json({ success: true, message: 'User banned successfully', user: data });
}

async function handleUnban(req, res, id) {
  const { data: userData } = await supabase
    .from('platform_users')
    .select('*')
    .eq('id', id)
    .single();

  if (!userData) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { data } = await supabase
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

  await supabase
    .from('audit_logs')
    .insert({
      admin_id: req.admin.id,
      action: 'unban_user',
      resource_type: 'user',
      resource_id: id,
      old_values: { status: userData.status, ban_reason: userData.ban_reason },
      new_values: { status: 'active' },
      ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

  res.status(200).json({ success: true, message: 'User unbanned successfully', user: data });
}

async function handleSuspend(req, res, id) {
  const { reason } = req.body;
  
  if (!reason || reason.trim().length === 0) {
    return res.status(400).json({ error: 'Suspension reason is required' });
  }

  const { data: userData } = await supabase
    .from('platform_users')
    .select('*')
    .eq('id', id)
    .single();

  if (!userData) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { data } = await supabase
    .from('platform_users')
    .update({ 
      status: 'suspended',
      ban_reason: reason.trim(),
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  await supabase
    .from('audit_logs')
    .insert({
      admin_id: req.admin.id,
      action: 'suspend_user',
      resource_type: 'user',
      resource_id: id,
      old_values: { status: userData.status },
      new_values: { status: 'suspended', suspension_reason: reason.trim() },
      ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

  res.status(200).json({ success: true, message: 'User suspended successfully', user: data });
}

async function handleUnsuspend(req, res, id) {
  const { data: userData } = await supabase
    .from('platform_users')
    .select('*')
    .eq('id', id)
    .single();

  if (!userData) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { data } = await supabase
    .from('platform_users')
    .update({ 
      status: 'active',
      ban_reason: null,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  await supabase
    .from('audit_logs')
    .insert({
      admin_id: req.admin.id,
      action: 'unsuspend_user',
      resource_type: 'user',
      resource_id: id,
      old_values: { status: userData.status, suspension_reason: userData.ban_reason },
      new_values: { status: 'active' },
      ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

  res.status(200).json({ success: true, message: 'User unsuspended successfully', user: data });
}

export default withAdminAuth(handler);
