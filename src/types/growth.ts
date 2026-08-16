import { GrowthStage, SMEProfile } from './sme';

export type CheckpointInterval = 'Baseline' | '6-Month' | '1-Year' | '2-Year' | '3-Year' | 'Custom';

export type GrowthLevel = 1 | 2 | 3 | 4 | 5;

export interface GrowthCheckpoint {
  id: string;
  sme_id: string;
  interval_mark: CheckpointInterval;
  assessment_date: string; // ISO date string
  level_number: GrowthLevel;
  stage: GrowthStage | 'Mature';
  revenue_annual: number;
  employee_count: number;
  customer_count: number;
  mrr_arr?: number;
  digital_maturity_score: number;
  progress_notes: string;
  challenges_faced: string[];
  created_at: string;
}

export interface GrowthCheckpointPayload {
  sme_id: string;
  interval_mark: CheckpointInterval;
  assessment_date?: string;
  level_number: GrowthLevel;
  stage: GrowthStage | 'Mature';
  revenue_annual: number;
  employee_count: number;
  customer_count: number;
  mrr_arr?: number;
  digital_maturity_score?: number;
  progress_notes: string;
  challenges_faced: string[];
}

export type ReminderStatus = 'Overdue' | 'Due Soon' | 'Upcoming';

export interface GrowthReminder {
  sme: SMEProfile;
  target_interval: CheckpointInterval;
  due_date: string; // ISO date string
  days_remaining: number;
  status: ReminderStatus;
  last_checkpoint?: GrowthCheckpoint;
}

export interface GrowthComparisonItem {
  sme: SMEProfile;
  checkpoints: GrowthCheckpoint[];
  latestCheckpoint: GrowthCheckpoint | null;
  baselineCheckpoint: GrowthCheckpoint | null;
  revenueGrowthPercent: number;
  employeeDelta: number;
  customerDelta: number;
  currentLevel: GrowthLevel;
}

export const STAGE_LEVEL_MAP: Record<GrowthLevel, { name: string; stage: GrowthStage | 'Mature'; description: string }> = {
  1: { name: 'Level 1: Ideation & MVP', stage: 'Ideation', description: 'Product conceptualization, initial prototype building, early user validation' },
  2: { name: 'Level 2: Seed & Pilot', stage: 'Seed', description: 'First paying customers, seed capital acquisition, operational launch' },
  3: { name: 'Level 3: Early Growth', stage: 'Growth', description: 'Product-market fit established, repeatable sales, revenue expansion' },
  4: { name: 'Level 4: Scale-up', stage: 'Scale-up', description: 'Rapid market expansion, team scale, structured governance' },
  5: { name: 'Level 5: Mature Enterprise', stage: 'Mature', description: 'Market leadership, sustainable cash flows, internationalization/IPO readiness' }
};
