import { supabase, isSupabaseConfigured, LocalStore } from '../lib/supabase';
import { FollowUpEntry, NewFollowUpPayload } from '../types/followup';
import { TransformationMetrics, DiagnosticAssessmentInput } from '../types/transformation';

export async function fetchFollowUpLogs(smeId?: string): Promise<FollowUpEntry[]> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.getFollowUps(smeId);
  }

  try {
    let query = (supabase.from('followup_logs' as any) as any).select('*').order('logged_at', { ascending: false });
    if (smeId) {
      query = query.eq('sme_id', smeId);
    }

    const { data, error } = await query;
    if (error || !data) {
      return LocalStore.getFollowUps(smeId);
    }

    return data as FollowUpEntry[];
  } catch (err) {
    console.error('Error fetching follow up logs:', err);
    return LocalStore.getFollowUps(smeId);
  }
}

export async function addFollowUpLog(payload: NewFollowUpPayload): Promise<FollowUpEntry> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.addFollowUp(payload);
  }

  try {
    const { data, error } = await (supabase.from('followup_logs' as any) as any)
      .insert([{
        sme_id: payload.sme_id,
        officer_name: payload.officer_name,
        interaction_type: payload.interaction_type,
        notes: payload.notes,
        action_items: payload.action_items,
        status: payload.status
      }])
      .select()
      .single();

    if (error || !data) {
      return LocalStore.addFollowUp(payload);
    }

    return data as FollowUpEntry;
  } catch (err) {
    console.error('Error adding follow-up log via Supabase:', err);
    return LocalStore.addFollowUp(payload);
  }
}

export async function fetchTransformationMetrics(smeId: string): Promise<TransformationMetrics | null> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.getMetrics(smeId);
  }

  try {
    const { data, error } = await (supabase.from('transformation_metrics' as any) as any)
      .select('*')
      .eq('sme_id', smeId)
      .single();

    if (error || !data) {
      return LocalStore.getMetrics(smeId);
    }

    return data as TransformationMetrics;
  } catch (err) {
    console.error('Error fetching metrics:', err);
    return LocalStore.getMetrics(smeId);
  }
}

export async function saveTransformationMetrics(input: DiagnosticAssessmentInput): Promise<TransformationMetrics> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.saveMetrics(input);
  }

  try {
    const overall_index = Math.round(
      input.digitalization_score * 0.30 +
      input.operational_efficiency * 0.20 +
      input.market_expansion_score * 0.20 +
      input.financial_health_score * 0.15 +
      input.esg_sustainability_score * 0.15
    );

    const { data, error } = await (supabase.from('transformation_metrics' as any) as any)
      .upsert([{
        sme_id: input.sme_id,
        digitalization_score: input.digitalization_score,
        operational_efficiency: input.operational_efficiency,
        market_expansion_score: input.market_expansion_score,
        financial_health_score: input.financial_health_score,
        esg_sustainability_score: input.esg_sustainability_score,
        overall_index
      }])
      .select()
      .single();

    if (error || !data) {
      return LocalStore.saveMetrics(input);
    }

    // Also update SME profile summary score in DB
    await (supabase.from('smes' as any) as any)
      .update({
        digital_maturity_score: input.digitalization_score,
        transformation_index: overall_index,
        updated_at: new Date().toISOString()
      })
      .eq('id', input.sme_id);

    return data as TransformationMetrics;
  } catch (err) {
    console.error('Error saving metrics via Supabase:', err);
    return LocalStore.saveMetrics(input);
  }
}
