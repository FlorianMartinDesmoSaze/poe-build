import { withAdminAuth } from '../../../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  const { id } = req.query;
  const { action } = req.query; // approve, reject, delete

  if (!id) {
    return res.status(400).json({ error: 'Guide ID is required' });
  }

  try {
    switch (action) {
      case 'approve':
        return await handleApprove(req, res, id);
      case 'reject':
        return await handleReject(req, res, id);
      case 'delete':
        return await handleDelete(req, res, id);
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error) {
    console.error('Guide action error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleApprove(req, res, id) {
  const { data } = await supabase
    .from('build_guides')
    .update({ 
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by: req.admin.id
    })
    .eq('id', id)
    .select()
    .single();

  if (!data) {
    return res.status(404).json({ error: 'Guide not found' });
  }

  await supabase
    .from('audit_logs')
    .insert({
      admin_id: req.admin.id,
      action: 'approve_guide',
      resource_type: 'guide',
      resource_id: id,
      new_values: { status: 'approved' },
      ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

  res.status(200).json({ success: true, message: 'Guide approved successfully', guide: data });
}

async function handleReject(req, res, id) {
  const { data } = await supabase
    .from('build_guides')
    .update({ 
      status: 'rejected',
      rejected_at: new Date().toISOString(),
      rejected_by: req.admin.id
    })
    .eq('id', id)
    .select()
    .single();

  if (!data) {
    return res.status(404).json({ error: 'Guide not found' });
  }

  await supabase
    .from('audit_logs')
    .insert({
      admin_id: req.admin.id,
      action: 'reject_guide',
      resource_type: 'guide',
      resource_id: id,
      new_values: { status: 'rejected' },
      ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

  res.status(200).json({ success: true, message: 'Guide rejected successfully', guide: data });
}

async function handleDelete(req, res, id) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { data: guideData } = await supabase
    .from('build_guides')
    .select('*')
    .eq('id', id)
    .single();

  if (!guideData) {
    return res.status(404).json({ error: 'Guide not found' });
  }

  const { error } = await supabase
    .from('build_guides')
    .delete()
    .eq('id', id);

  if (error) {
    return res.status(500).json({ error: 'Failed to delete guide' });
  }

  await supabase
    .from('audit_logs')
    .insert({
      admin_id: req.admin.id,
      action: 'delete_guide',
      resource_type: 'guide',
      resource_id: id,
      old_values: guideData,
      ip_address: req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

  res.status(200).json({ success: true, message: 'Guide deleted successfully' });
}

export default withAdminAuth(handler);
