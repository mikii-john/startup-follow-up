import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../types/database';
import { INITIAL_SMES, INITIAL_FOLLOWUPS, INITIAL_TRANSFORMATION_METRICS } from '../utils/sampleData';
import { SMEProfile, SMERegistrationPayload } from '../types/sme';
import { FollowUpEntry, NewFollowUpPayload } from '../types/followup';
import { TransformationMetrics, DiagnosticAssessmentInput } from '../types/transformation';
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
  }
};
