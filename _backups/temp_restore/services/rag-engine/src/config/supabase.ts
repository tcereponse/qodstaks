/**
 * Configuration et clients Supabase
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Client Supabase Master (Multi-tenant)
 * Gère users, tenants, user_tenant_roles
 */
export const supabaseMaster: SupabaseClient = createClient(
    env.masterSupabaseUrl,
    env.masterSupabaseKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    }
);

/**
 * Interface pour la configuration d'un tenant
 */
export interface TenantConfig {
    id: string;
    name: string;
    artisanDbUrl: string;
    artisanDbKey: string;
    settings: {
        ragConfig?: {
            temperature?: number;
            maxChunks?: number;
        };
        defaultMargin?: number;
        language?: string;
    };
}

/**
 * Cache des clients Supabase Artisan par tenant
 */
const artisanClientsCache = new Map<string, SupabaseClient>();

/**
 * Récupère la configuration d'un tenant depuis Master DB
 */
export async function getTenantConfig(tenantId: string): Promise<TenantConfig | null> {
    const { data, error } = await supabaseMaster
        .from('tenants')
        .select('*')
        .eq('id', tenantId)
        .single();

    if (error || !data) {
        console.error(`Failed to fetch tenant config: ${tenantId}`, error);
        return null;
    }

    return {
        id: data.id,
        name: data.name,
        artisanDbUrl: data.artisan_db_url,
        artisanDbKey: data.artisan_db_key,
        settings: data.settings || {},
    };
}

/**
 * Récupère ou crée un client Supabase Artisan pour un tenant
 */
export async function getArtisanClient(tenantId: string): Promise<SupabaseClient | null> {
    // Vérifier le cache
    if (artisanClientsCache.has(tenantId)) {
        return artisanClientsCache.get(tenantId)!;
    }

    // Récupérer config tenant
    const config = await getTenantConfig(tenantId);
    if (!config) {
        return null;
    }

    // Créer client
    const client = createClient(config.artisanDbUrl, config.artisanDbKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });

    // Mettre en cache
    artisanClientsCache.set(tenantId, client);

    return client;
}

/**
 * Applique le tenant_id au contexte RLS Supabase
 */
export async function setTenantContext(
    client: SupabaseClient,
    tenantId: string
): Promise<void> {
    await client.rpc('set_config', {
        setting: 'app.tenant_id',
        value: tenantId,
    });
}
