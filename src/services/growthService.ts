import { supabase, isSupabaseConfigured, LocalStore } from '../lib/supabase';
import { SMEProfile } from '../types/sme';
import {
  GrowthCheckpoint,
  GrowthCheckpointPayload,
  GrowthReminder,
  GrowthComparisonItem,
  CheckpointInterval,
  GrowthLevel
} from '../types/growth';

export async function fetchGrowthCheckpoints(smeId?: string): Promise<GrowthCheckpoint[]> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.getGrowthCheckpoints(smeId);
  }

  try {
    let query = (supabase.from('growth_checkpoints' as any) as any)
      .select('*')
      .order('assessment_date', { ascending: true });

    if (smeId) {
      query = query.eq('sme_id', smeId);
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return LocalStore.getGrowthCheckpoints(smeId);
    }

    return data as GrowthCheckpoint[];
  } catch (err) {
    console.error('Error fetching growth checkpoints from Supabase:', err);
    return LocalStore.getGrowthCheckpoints(smeId);
  }
}

export async function recordGrowthCheckpoint(payload: GrowthCheckpointPayload): Promise<GrowthCheckpoint> {
  if (!isSupabaseConfigured || !supabase) {
    return LocalStore.addGrowthCheckpoint(payload);
  }

  try {
    const now = payload.assessment_date || new Date().toISOString();
    const { data, error } = await (supabase.from('growth_checkpoints' as any) as any)
      .insert([{
        sme_id: payload.sme_id,
        interval_mark: payload.interval_mark,
        assessment_date: now,
        level_number: payload.level_number,
        stage: payload.stage,
        revenue_annual: payload.revenue_annual,
        employee_count: payload.employee_count,
        customer_count: payload.customer_count,
        mrr_arr: payload.mrr_arr || Math.round(payload.revenue_annual / 12),
        digital_maturity_score: payload.digital_maturity_score || 50,
        progress_notes: payload.progress_notes,
        challenges_faced: payload.challenges_faced
      }])
      .select()
      .single();

    if (error || !data) {
      console.warn('Supabase growth checkpoint insert failed, falling back to LocalStore:', error);
      return LocalStore.addGrowthCheckpoint(payload);
    }

    // Also update SME record stage and revenue
    await (supabase.from('smes' as any) as any)
      .update({
        revenue_annual: payload.revenue_annual,
        employee_count: payload.employee_count,
        stage: payload.stage !== 'Mature' ? payload.stage : 'Scale-up',
        updated_at: now
      })
      .eq('id', payload.sme_id);

    return data as GrowthCheckpoint;
  } catch (err) {
    console.error('Error recording growth checkpoint:', err);
    return LocalStore.addGrowthCheckpoint(payload);
  }
}

export function calculateGrowthReminders(
  smes: SMEProfile[],
  checkpoints: GrowthCheckpoint[]
): GrowthReminder[] {
  const reminders: GrowthReminder[] = [];
  const now = new Date();

  smes.forEach(sme => {
    const smeCheckpoints = checkpoints
      .filter(c => c.sme_id === sme.id)
      .sort((a, b) => new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime());

    const regDate = new Date(sme.created_at);

    // Target intervals and their expected offset in months from registration
    const intervals: { mark: CheckpointInterval; monthOffset: number }[] = [
      { mark: '6-Month', monthOffset: 6 },
      { mark: '1-Year', monthOffset: 12 },
      { mark: '2-Year', monthOffset: 24 },
      { mark: '3-Year', monthOffset: 36 }
    ];

    for (const target of intervals) {
      const alreadyHasCheckpoint = smeCheckpoints.some(c => c.interval_mark === target.mark);
      if (alreadyHasCheckpoint) continue;

      const dueDate = new Date(regDate);
      dueDate.setMonth(dueDate.getMonth() + target.monthOffset);

      const diffTime = dueDate.getTime() - now.getTime();
      const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let status: 'Overdue' | 'Due Soon' | 'Upcoming' = 'Upcoming';
      if (daysRemaining < 0) {
        status = 'Overdue';
      } else if (daysRemaining <= 30) {
        status = 'Due Soon';
      }

      // Only list overdue, due soon, or the earliest upcoming reminder
      if (status === 'Overdue' || status === 'Due Soon' || daysRemaining <= 60) {
        const lastCheckpoint = smeCheckpoints[smeCheckpoints.length - 1];
        reminders.push({
          sme,
          target_interval: target.mark,
          due_date: dueDate.toISOString(),
          days_remaining: daysRemaining,
          status,
          last_checkpoint: lastCheckpoint
        });
        break; // Only present the next logical milestone for this SME
      }
    }
  });

  return reminders.sort((a, b) => a.days_remaining - b.days_remaining);
}

export function buildGrowthComparisonData(
  selectedSMEIds: string[],
  allSMEs: SMEProfile[],
  allCheckpoints: GrowthCheckpoint[]
): GrowthComparisonItem[] {
  return selectedSMEIds.map(smeId => {
    const sme = allSMEs.find(s => s.id === smeId)!;
    const checkpoints = allCheckpoints
      .filter(c => c.sme_id === smeId)
      .sort((a, b) => new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime());

    const baselineCheckpoint = checkpoints.length > 0 ? checkpoints[0] : null;
    const latestCheckpoint = checkpoints.length > 0 ? checkpoints[checkpoints.length - 1] : null;

    let revenueGrowthPercent = 0;
    let employeeDelta = 0;
    let customerDelta = 0;
    let currentLevel: GrowthLevel = 1;

    if (baselineCheckpoint && latestCheckpoint) {
      if (baselineCheckpoint.revenue_annual > 0) {
        revenueGrowthPercent = Math.round(
          ((latestCheckpoint.revenue_annual - baselineCheckpoint.revenue_annual) / baselineCheckpoint.revenue_annual) * 100
        );
      } else if (latestCheckpoint.revenue_annual > 0) {
        revenueGrowthPercent = 100;
      }

      employeeDelta = latestCheckpoint.employee_count - baselineCheckpoint.employee_count;
      customerDelta = latestCheckpoint.customer_count - baselineCheckpoint.customer_count;
      currentLevel = latestCheckpoint.level_number;
    } else if (sme) {
      if (sme.stage === 'Seed') currentLevel = 2;
      if (sme.stage === 'Growth') currentLevel = 3;
      if (sme.stage === 'Scale-up') currentLevel = 4;
      if (sme.status === 'Graduated') currentLevel = 5;
    }

    return {
      sme,
      checkpoints,
      latestCheckpoint,
      baselineCheckpoint,
      revenueGrowthPercent,
      employeeDelta,
      customerDelta,
      currentLevel
    };
  });
}
