import { withAdminAuth } from '../../../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Guide ID is required' });
  }

  try {
    // Update guide status to approved
    const { data, error } = await supabase
      .from('build_guides')
      .update({ 
        status: 'approved',
        approved_at: new Date().toISOString(),
        approved_by: req.admin.id
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to approve guide' });
    }

    if (!data) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    // Log the approval action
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

    res.status(200).json({ 
      success: true, 
      message: 'Guide approved successfully',
      guide: data
    });

  } catch (error) {
    console.error('Approve guide error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default withAdminAuth(handler);
