import { supabase, isSupabaseConfigured, LocalStore } from '../lib/supabase';
import { SMEProfile, SMERegistrationPayload, SMEFilterCriteria } from '../types/sme';

export async function fetchAllSMEs(): Promise<SMEProfile[]> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.getSMEs();
  }

  try {
    const { data, error } = await (supabase.from('smes' as any) as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) {
      console.warn('Supabase fetch failed, falling back to LocalStore:', error);
      return LocalStore.getSMEs();
    }

    return data as SMEProfile[];
  } catch (err) {
    console.error('Error fetching SMEs from Supabase:', err);
    return LocalStore.getSMEs();
  }
}

export async function fetchSMEById(id: string): Promise<SMEProfile | null> {
  if (!isSupabaseConfigured || !supabase) {
    const all = LocalStore.getSMEs();
    return all.find(s => s.id === id) || null;
  }

  try {
    const { data, error } = await (supabase.from('smes' as any) as any)
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      const all = LocalStore.getSMEs();
      return all.find(s => s.id === id) || null;
    }

    return data as SMEProfile;
  } catch (err) {
    console.error('Error fetching single SME:', err);
    const all = LocalStore.getSMEs();
    return all.find(s => s.id === id) || null;
  }
}

export async function registerNewSME(payload: SMERegistrationPayload): Promise<SMEProfile> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.saveSME(payload);
  }

  try {
    const prefix = payload.business_type === 'Startup' ? 'STR' : 'SME';
    const uid_code = `${prefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const initialScore = payload.digital_maturity_score || Math.floor(45 + Math.random() * 40);

    const { data, error } = await (supabase.from('smes' as any) as any)
      .insert([{
        company_name: payload.company_name,
        business_type: payload.business_type,
        sector: payload.sector,
        stage: payload.stage,
        status: 'Submitted',
        founder_name: payload.founder_name,
        email: payload.email,
        phone: payload.phone || '',
        location: payload.location,
        revenue_annual: payload.revenue_annual,
        employee_count: payload.employee_count,
        digital_maturity_score: initialScore,
        transformation_index: initialScore,
        uid_code
      }])
      .select()
      .single();

    if (error || !data) {
      console.warn('Supabase insert failed, using LocalStore:', error);
      return LocalStore.saveSME(payload);
    }

    return data as SMEProfile;
  } catch (err) {
    console.error('Error registering SME via Supabase:', err);
    return LocalStore.saveSME(payload);
  }
}

export async function updateSMEStatusAndStage(
  smeId: string,
  status: SMEProfile['status'],
  stage?: SMEProfile['stage']
): Promise<SMEProfile | null> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.updateSMEStatus(smeId, status, stage);
  }

  try {
    const updatePayload: Partial<SMEProfile> = {
      status,
      updated_at: new Date().toISOString()
    };
    if (stage) updatePayload.stage = stage;

    const { data, error } = await (supabase.from('smes' as any) as any)
      .update(updatePayload)
      .eq('id', smeId)
      .select()
      .single();

    if (error || !data) {
      return LocalStore.updateSMEStatus(smeId, status, stage);
    }

    return data as SMEProfile;
  } catch (err) {
    console.error('Error updating SME status via Supabase:', err);
    return LocalStore.updateSMEStatus(smeId, status, stage);
  }
}

export function filterSMEs(smes: SMEProfile[], criteria: SMEFilterCriteria): SMEProfile[] {
  return smes.filter(sme => {
    // Search query matching
    if (criteria.searchQuery.trim() !== '') {
      const q = criteria.searchQuery.toLowerCase();
      const match =
        sme.company_name.toLowerCase().includes(q) ||
        sme.uid_code.toLowerCase().includes(q) ||
        sme.founder_name.toLowerCase().includes(q) ||
        sme.sector.toLowerCase().includes(q) ||
        sme.location.toLowerCase().includes(q);
      if (!match) return false;
    }

    // Type filter
    if (criteria.businessType !== 'All' && sme.business_type !== criteria.businessType) {
      return false;
    }

    // Sector filter
    if (criteria.sector !== 'All' && sme.sector !== criteria.sector) {
      return false;
    }

    // Stage filter
    if (criteria.stage !== 'All' && sme.stage !== criteria.stage) {
      return false;
    }

    // Status filter
    if (criteria.status !== 'All' && sme.status !== criteria.status) {
      return false;
    }

    // Min Score
    if (sme.transformation_index < criteria.minScore) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    let comparison = 0;
    if (criteria.sortBy === 'created_at') {
      comparison = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else if (criteria.sortBy === 'transformation_index') {
      comparison = b.transformation_index - a.transformation_index;
    } else if (criteria.sortBy === 'revenue_annual') {
      comparison = b.revenue_annual - a.revenue_annual;
    } else if (criteria.sortBy === 'company_name') {
      comparison = a.company_name.localeCompare(b.company_name);
    }

    return criteria.sortOrder === 'asc' ? comparison * -1 : comparison;
  });
}
