import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('YOUR_')) {
  console.warn('Supabase credentials not found. Persistent storage will not work until you update .env.local');
}

export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder');

export const saveBuildGuide = async (buildData) => {
  try {
    const { data, error } = await supabase
      .from('build_guides')
      .upsert({
        id: buildData.id,
        name: buildData.name,
        class: buildData.class,
        level: buildData.level,
        stats: buildData.stats,
        items: buildData.items,
        skill_groups: buildData.skillGroups,
        overview: buildData.overview,
        tips: buildData.tips,
        pros: buildData.pros,
        cons: buildData.cons,
      }, { onConflict: 'id' });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error saving build guide:', error);
    return { data: null, error };
  }
};

export const getBuildGuide = async (id) => {
  try {
    const { data, error } = await supabase
      .from('build_guides')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching build guide:', error);
    return { data: null, error };
  }
};

export const deleteBuildGuide = async (id) => {
  try {
    const { data, error } = await supabase
      .from('build_guides')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error deleting build guide:', error);
    return { data: null, error };
  }
};

export const updateBuildGuide = async (id, updates) => {
  try {
    const { data, error } = await supabase
      .from('build_guides')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating build guide:', error);
    return { data: null, error };
  }
};

export const getLatestBuildGuides = async (limit = 5) => {
  try {
    // First try to get approved builds, if none exist, get all builds
    let { data, error } = await supabase
      .from('build_guides')
      .select('id, name, class, created_at, status')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    // If no approved builds, get all builds regardless of status
    if (!data || data.length === 0) {
      console.log('No approved builds found, fetching all builds...');
      const result = await supabase
        .from('build_guides')
        .select('id, name, class, created_at, status')
        .order('created_at', { ascending: false })
        .limit(limit);
      
      data = result.data;
      error = result.error;
      
      if (error) throw error;
      console.log('Found builds:', data);
    }

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching latest build guides:', error);
    return { data: [], error };
  }
};
