import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../types/database';
import { INITIAL_SMES, INITIAL_FOLLOWUPS, INITIAL_TRANSFORMATION_METRICS, INITIAL_GROWTH_CHECKPOINTS } from '../utils/sampleData';
import { SMEProfile, SMERegistrationPayload } from '../types/sme';
import { FollowUpEntry, NewFollowUpPayload } from '../types/followup';
import { TransformationMetrics, DiagnosticAssessmentInput } from '../types/transformation';
import { GrowthCheckpoint, GrowthCheckpointPayload } from '../types/growth';
import { generateUIDCode, calculateTransformationIndex } from '../utils/formatters';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('your-anon-key')
);

export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl!, supabaseAnonKey!)
  : null;

// ==========================================
// LOCAL STORAGE FALLBACK STORE FOR DEMO/OFFLINE
// ==========================================

const LOCAL_STORAGE_KEY_SMES = 'tafe_smes_v1';
const LOCAL_STORAGE_KEY_LOGS = 'tafe_followups_v1';
const LOCAL_STORAGE_KEY_METRICS = 'tafe_metrics_v1';
const LOCAL_STORAGE_KEY_CHECKPOINTS = 'tafe_checkpoints_v1';

function getLocalData<T>(key: string, defaultData: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn(`Error reading ${key} from localStorage:`, e);
  }
  localStorage.setItem(key, JSON.stringify(defaultData));
  return defaultData;
}

function setLocalData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving ${key} to localStorage:`, e);
  }
}

// In-Memory Local Store Handler
export const LocalStore = {
  getSMEs(): SMEProfile[] {
    return getLocalData<SMEProfile[]>(LOCAL_STORAGE_KEY_SMES, INITIAL_SMES);
  },

  saveSME(payload: SMERegistrationPayload): SMEProfile {
    const smes = this.getSMEs();
    const uid = generateUIDCode(payload.business_type);
    const newId = `sme-${Date.now()}`;
    const now = new Date().toISOString();

    const initialScore = payload.digital_maturity_score || Math.floor(40 + Math.random() * 45);

    const newSME: SMEProfile = {
      id: newId,
      uid_code: uid,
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
      created_at: now,
      updated_at: now
    };

    smes.unshift(newSME);
    setLocalData(LOCAL_STORAGE_KEY_SMES, smes);

    // Create baseline transformation metrics for new SME
    this.saveMetrics({
      sme_id: newId,
      digitalization_score: initialScore,
      operational_efficiency: Math.min(100, initialScore + 5),
      market_expansion_score: Math.min(100, initialScore - 5),
      financial_health_score: Math.min(100, initialScore + 2),
      esg_sustainability_score: Math.min(100, initialScore - 10)
    });

    // Create Baseline Growth Checkpoint automatically
    let levelNum: 1 | 2 | 3 | 4 | 5 = 1;
    if (payload.stage === 'Seed') levelNum = 2;
    if (payload.stage === 'Growth') levelNum = 3;
    if (payload.stage === 'Scale-up') levelNum = 4;

    this.addGrowthCheckpoint({
      sme_id: newId,
      interval_mark: 'Baseline',
      assessment_date: now,
      level_number: levelNum,
      stage: payload.stage,
      revenue_annual: payload.revenue_annual,
      employee_count: payload.employee_count,
      customer_count: Math.floor(payload.employee_count * 2.5),
      mrr_arr: Math.round(payload.revenue_annual / 12),
      digital_maturity_score: initialScore,
      progress_notes: `Baseline registration checkpoint recorded upon program onboarding.`,
      challenges_faced: ['Market Access', 'Access to Finance']
    });

    return newSME;
  },

  updateSMEStatus(smeId: string, status: SMEProfile['status'], stage?: SMEProfile['stage']): SMEProfile | null {
    const smes = this.getSMEs();
    const index = smes.findIndex(s => s.id === smeId);
    if (index === -1) return null;

    smes[index].status = status;
    if (stage) smes[index].stage = stage;
    smes[index].updated_at = new Date().toISOString();

    setLocalData(LOCAL_STORAGE_KEY_SMES, smes);
    return smes[index];
  },

  getFollowUps(smeId?: string): FollowUpEntry[] {
    const all = getLocalData<FollowUpEntry[]>(LOCAL_STORAGE_KEY_LOGS, INITIAL_FOLLOWUPS);
    if (smeId) {
      return all.filter(item => item.sme_id === smeId);
    }
    return all;
  },

  addFollowUp(payload: NewFollowUpPayload): FollowUpEntry {
    const logs = getLocalData<FollowUpEntry[]>(LOCAL_STORAGE_KEY_LOGS, INITIAL_FOLLOWUPS);
    const newLog: FollowUpEntry = {
      id: `log-${Date.now()}`,
      sme_id: payload.sme_id,
      officer_name: payload.officer_name,
      interaction_type: payload.interaction_type,
      notes: payload.notes,
      action_items: payload.action_items,
      status: payload.status,
      logged_at: new Date().toISOString()
    };

    logs.unshift(newLog);
    setLocalData(LOCAL_STORAGE_KEY_LOGS, logs);
    return newLog;
  },

  getMetrics(smeId: string): TransformationMetrics | null {
    const all = getLocalData<TransformationMetrics[]>(LOCAL_STORAGE_KEY_METRICS, INITIAL_TRANSFORMATION_METRICS);
    return all.find(m => m.sme_id === smeId) || null;
  },

  saveMetrics(input: DiagnosticAssessmentInput): TransformationMetrics {
    const all = getLocalData<TransformationMetrics[]>(LOCAL_STORAGE_KEY_METRICS, INITIAL_TRANSFORMATION_METRICS);
    const overall = calculateTransformationIndex(input);
    const now = new Date().toISOString();

    const existingIndex = all.findIndex(m => m.sme_id === input.sme_id);
    const updatedMetric: TransformationMetrics = {
      id: existingIndex !== -1 ? all[existingIndex].id : `metric-${Date.now()}`,
      sme_id: input.sme_id,
      digitalization_score: input.digitalization_score,
      operational_efficiency: input.operational_efficiency,
      market_expansion_score: input.market_expansion_score,
      financial_health_score: input.financial_health_score,
      esg_sustainability_score: input.esg_sustainability_score,
      overall_index: overall,
      assessment_date: now
    };

    if (existingIndex !== -1) {
      all[existingIndex] = updatedMetric;
    } else {
      all.unshift(updatedMetric);
    }

    setLocalData(LOCAL_STORAGE_KEY_METRICS, all);

    // Update SME summary score
    const smes = this.getSMEs();
    const smeIdx = smes.findIndex(s => s.id === input.sme_id);
    if (smeIdx !== -1) {
      smes[smeIdx].digital_maturity_score = input.digitalization_score;
      smes[smeIdx].transformation_index = overall;
      smes[smeIdx].updated_at = now;
      setLocalData(LOCAL_STORAGE_KEY_SMES, smes);
    }

    return updatedMetric;
  },

  getGrowthCheckpoints(smeId?: string): GrowthCheckpoint[] {
    const all = getLocalData<GrowthCheckpoint[]>(LOCAL_STORAGE_KEY_CHECKPOINTS, INITIAL_GROWTH_CHECKPOINTS);
    if (smeId) {
      return all
        .filter(item => item.sme_id === smeId)
        .sort((a, b) => new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime());
    }
    return all.sort((a, b) => new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime());
  },

  addGrowthCheckpoint(payload: GrowthCheckpointPayload): GrowthCheckpoint {
    const checkpoints = getLocalData<GrowthCheckpoint[]>(LOCAL_STORAGE_KEY_CHECKPOINTS, INITIAL_GROWTH_CHECKPOINTS);
    const now = payload.assessment_date || new Date().toISOString();

    const newCheckpoint: GrowthCheckpoint = {
      id: `chk-${Date.now()}`,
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
      challenges_faced: payload.challenges_faced,
      created_at: now
    };

    checkpoints.push(newCheckpoint);
    setLocalData(LOCAL_STORAGE_KEY_CHECKPOINTS, checkpoints);

    // Sync latest metrics back to main SME profile
    const smes = this.getSMEs();
    const smeIdx = smes.findIndex(s => s.id === payload.sme_id);
    if (smeIdx !== -1) {
      smes[smeIdx].revenue_annual = payload.revenue_annual;
      smes[smeIdx].employee_count = payload.employee_count;
      if (payload.stage !== 'Mature') {
        smes[smeIdx].stage = payload.stage;
      }
      smes[smeIdx].updated_at = now;
      setLocalData(LOCAL_STORAGE_KEY_SMES, smes);
    }

    return newCheckpoint;
  }
};

