export type BusinessType = 'Startup' | 'SME';

export type GrowthStage = 'Ideation' | 'Seed' | 'Growth' | 'Scale-up';

export type TransformationStatus = 'Submitted' | 'Verified' | 'In-Transformation' | 'Graduated';

export type Sector = 
  | 'Fintech' 
  | 'Agritech' 
  | 'Manufacturing' 
  | 'E-commerce' 
  | 'CleanTech' 
  | 'Healthcare'
  | 'Logistics'
  | 'EdTech';

export interface SMEProfile {
  id: string;
  uid_code: string;
  company_name: string;
  business_type: BusinessType;
  sector: Sector | string;
  stage: GrowthStage;
  status: TransformationStatus;
  founder_name: string;
  email: string;
  phone?: string;
  location: string;
  revenue_annual: number;
  employee_count: number;
  digital_maturity_score: number; // 0 - 100
  transformation_index: number; // 0 - 100
  created_at: string;
  updated_at: string;
}

export interface SMERegistrationPayload {
  company_name: string;
  business_type: BusinessType;
  sector: string;
  stage: GrowthStage;
  founder_name: string;
  email: string;
  phone?: string;
  location: string;
  revenue_annual: number;
  employee_count: number;
  digital_maturity_score?: number;
}

export interface SMEFilterCriteria {
  searchQuery: string;
  businessType: BusinessType | 'All';
  sector: string | 'All';
  stage: GrowthStage | 'All';
  status: TransformationStatus | 'All';
  minScore: number;
  sortBy: 'created_at' | 'transformation_index' | 'company_name' | 'revenue_annual';
  sortOrder: 'asc' | 'desc';
}
