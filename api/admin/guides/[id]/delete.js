import { withAdminAuth } from '../../../middleware/admin-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
  // Only allow DELETE requests
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Guide ID is required' });
  }

  try {
    // First get the guide data for audit log
    const { data: guideData, error: fetchError } = await supabase
      .from('build_guides')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !guideData) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    // Delete the guide
    const { error: deleteError } = await supabase
      .from('build_guides')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Database error:', deleteError);
      return res.status(500).json({ error: 'Failed to delete guide' });
    }

    // Log the deletion action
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

    res.status(200).json({ 
      success: true, 
      message: 'Guide deleted successfully'
    });

  } catch (error) {
    console.error('Delete guide error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default withAdminAuth(handler);
