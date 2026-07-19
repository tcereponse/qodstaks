import { createClient, SupabaseClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY

let supabase: SupabaseClient | null = null

if (supabaseUrl && supabaseKey) {
    try {
        supabase = createClient(supabaseUrl, supabaseKey)
        console.log('🐯 [SUPABASE] Client initialisé avec succès.')
    } catch (err: any) {
        console.error('🐯 [SUPABASE] Échec de l\'initialisation :', err.message)
    }
} else {
    console.warn('🐯 [SUPABASE] Missing URL or KEY in .env. Persistence disabled.')
}

export interface Mission {
    id?: string;
    instruction: string;
    status: string;
    projectPath: string;
    result?: any;
    metadata?: any;
    created_at?: string;
}

export class SupabaseService {
    /**
     * Enregistre une nouvelle mission ou interaction Tiger.
     */
    static async recordMission(mission: Partial<Mission>) {
        if (!supabase) return null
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
                ])
                .select()

            if (error) throw error
            return data
        } catch (err: any) {
            console.error('🐯 [SUPABASE] Error recording mission:', err.message)
            return null
        }
    }

    /**
     * Récupère l'historique des missions pour un projet.
     */
    static async getMissions(projectPath: string) {
        if (!supabase) return []
        try {
            const { data, error } = await supabase
                .from('missions')
                .select('*')
                .eq('project_path', projectPath)
                .order('created_at', { ascending: false })

            if (error) throw error
            return data || []
        } catch (err: any) {
            console.error('🐯 [SUPABASE] Error fetching missions:', err.message)
            return []
        }
    }
}

export default SupabaseService
