const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;

if (supabaseUrl && supabaseKey) {
    try {
        supabase = createClient(supabaseUrl, supabaseKey);
        console.log('🐯 [SUPABASE] Client initialisé avec succès.');
    } catch (err) {
        console.error('🐯 [SUPABASE] Échec de l\'initialisation :', err.message);
    }
} else {
    console.warn('🐯 [SUPABASE] Missing URL or KEY in .env. Persistence disabled.');
}

const SupabaseService = {
    async recordMission(mission) {
        if (!supabase) return null;
        try {
            const { data, error } = await supabase
                .from('missions')
                .insert([
                    {
                        instruction: mission.instruction,
                        status: mission.status || 'pending',
                        project_path: mission.projectPath,
                        result: mission.result,
                        metadata: mission.metadata || {}
                    }
                ]);
            if (error) throw error;
            return data;
        } catch (err) {
            console.error('🐯 [SUPABASE] Error recording mission:', err.message);
            return null;
        }
    },

    async getMissions(projectPath) {
        if (!supabase) return [];
        try {
            const { data, error } = await supabase
                .from('missions')
                .select('*')
                .eq('project_path', projectPath)
                .order('created_at', { ascending: false });
            if (error) throw error;
            return data;
        } catch (err) {
            console.error('🐯 [SUPABASE] Error fetching missions:', err.message);
            return [];
        }
    }
};

module.exports = SupabaseService;
