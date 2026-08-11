export interface TransformationMetrics {
  id: string;
  sme_id: string;
  digitalization_score: number; // 0-100
  operational_efficiency: number; // 0-100
  market_expansion_score: number; // 0-100
  financial_health_score: number; // 0-100
  esg_sustainability_score: number; // 0-100
  overall_index: number; // calculated 0-100
  assessment_date: string;
}

export interface DiagnosticAssessmentInput {
  sme_id: string;
  digitalization_score: number;
  operational_efficiency: number;
  market_expansion_score: number;
  financial_health_score: number;
  esg_sustainability_score: number;
}

export interface SystemAnalyticsSummary {
  totalRegistered: number;
  startupsCount: number;
  smesCount: number;
  activeTransformations: number;
  graduatedCount: number;
  averageTransformationIndex: number;
  sectorBreakdown: Record<string, number>;
  stageBreakdown: Record<string, number>;
  totalCombinedRevenue: number;
  totalJobsCreated: number;
}
