import { SMEProfile } from './sme';
import { FollowUpEntry } from './followup';
import { TransformationMetrics } from './transformation';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      smes: {
        Row: SMEProfile;
        Insert: {
          id?: string;
          uid_code: string;
          company_name: string;
          business_type: SMEProfile['business_type'];
          sector: string;
          stage: SMEProfile['stage'];
          status: SMEProfile['status'];
          founder_name: string;
          email: string;
          phone?: string | null;
          location: string;
          revenue_annual: number;
          employee_count: number;
          digital_maturity_score?: number;
          transformation_index?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<SMEProfile>;
        Relationships: [];
      };
      followup_logs: {
        Row: FollowUpEntry;
        Insert: {
          id?: string;
          sme_id: string;
          officer_name: string;
          interaction_type: FollowUpEntry['interaction_type'];
          notes: string;
          action_items?: string[];
          status: FollowUpEntry['status'];
          logged_at?: string;
        };
        Update: Partial<FollowUpEntry>;
        Relationships: [];
      };
      transformation_metrics: {
        Row: TransformationMetrics;
        Insert: {
          id?: string;
          sme_id: string;
          digitalization_score: number;
          operational_efficiency: number;
          market_expansion_score: number;
          financial_health_score: number;
          esg_sustainability_score: number;
          overall_index: number;
          assessment_date?: string;
        };
        Update: Partial<TransformationMetrics>;
        Relationships: [];
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
    CompositeTypes: {};
  };
}
