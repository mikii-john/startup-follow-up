import { SMEProfile } from '../types/sme';
import { FollowUpEntry } from '../types/followup';
import { TransformationMetrics } from '../types/transformation';

export const INITIAL_SMES: SMEProfile[] = [
  {
    id: 'sme-001',
    uid_code: 'STR-2026-8041',
    company_name: 'Nexus PayTech Solutions',
    business_type: 'Startup',
    sector: 'Fintech',
    stage: 'Seed',
    status: 'In-Transformation',
    founder_name: 'Elena Rostova',
    email: 'elena@nexuspaytech.io',
    phone: '+1 (555) 234-5678',
    location: 'Metro Innovation Hub, Zone A',
    revenue_annual: 450000,
    employee_count: 14,
    digital_maturity_score: 88,
    transformation_index: 82,
    created_at: '2026-01-15T09:30:00Z',
    updated_at: '2026-08-01T14:20:00Z'
  },
  {
    id: 'sme-002',
    uid_code: 'SME-2026-1092',
    company_name: 'GreenYield Agritech Labs',
    business_type: 'SME',
    sector: 'Agritech',
    stage: 'Growth',
    status: 'In-Transformation',
    founder_name: 'David K. Mensah',
    email: 'david@greenyield.org',
    phone: '+1 (555) 876-5432',
    location: 'Central Valley Tech Campus',
    revenue_annual: 1850000,
    employee_count: 42,
    digital_maturity_score: 74,
    transformation_index: 79,
    created_at: '2025-11-20T11:15:00Z',
    updated_at: '2026-07-28T16:45:00Z'
  },
  {
    id: 'sme-003',
    uid_code: 'STR-2026-4401',
    company_name: 'BioPulse Medical Systems',
    business_type: 'Startup',
    sector: 'Healthcare',
    stage: 'Ideation',
    status: 'Submitted',
    founder_name: 'Dr. Marcus Vance',
    email: 'mvance@biopulsemers.com',
    phone: '+1 (555) 345-6789',
    location: 'BioMed Research Park',
    revenue_annual: 85000,
    employee_count: 6,
    digital_maturity_score: 62,
    transformation_index: 54,
    created_at: '2026-07-10T08:00:00Z',
    updated_at: '2026-07-10T08:00:00Z'
  },
  {
    id: 'sme-004',
    uid_code: 'SME-2026-7834',
    company_name: 'Solaris CleanEnergy Systems',
    business_type: 'SME',
    sector: 'CleanTech',
    stage: 'Scale-up',
    status: 'Graduated',
    founder_name: 'Amara Chen',
    email: 'a.chen@solaris-ce.com',
    phone: '+1 (555) 998-1122',
    location: 'EcoIndustrial Park, Tower 4',
    revenue_annual: 6400000,
    employee_count: 110,
    digital_maturity_score: 95,
    transformation_index: 94,
    created_at: '2024-09-01T10:00:00Z',
    updated_at: '2026-06-18T11:30:00Z'
  },
  {
    id: 'sme-005',
    uid_code: 'STR-2026-3021',
    company_name: 'QuickRoute Smart Logistics',
    business_type: 'Startup',
    sector: 'Logistics',
    stage: 'Seed',
    status: 'Verified',
    founder_name: 'Tariq Al-Mansoor',
    email: 'tariq@quickroute.ai',
    phone: '+1 (555) 443-8890',
    location: 'Harbor Gateway Tech Center',
    revenue_annual: 320000,
    employee_count: 11,
    digital_maturity_score: 80,
    transformation_index: 71,
    created_at: '2026-03-04T14:10:00Z',
    updated_at: '2026-08-05T09:12:00Z'
  },
  {
    id: 'sme-006',
    uid_code: 'SME-2026-9912',
    company_name: 'Heritage Artisanal Crafts & Export',
    business_type: 'SME',
    sector: 'Manufacturing',
    stage: 'Growth',
    status: 'In-Transformation',
    founder_name: 'Sophia Rossi',
    email: 'sophia@heritagecrafts.co',
    phone: '+1 (555) 671-2299',
    location: 'Old Town Creative District',
    revenue_annual: 920000,
    employee_count: 28,
    digital_maturity_score: 48,
    transformation_index: 64,
    created_at: '2025-08-12T13:45:00Z',
    updated_at: '2026-08-09T15:30:00Z'
  },
  {
    id: 'sme-007',
    uid_code: 'STR-2026-5120',
    company_name: 'EduSpark Interactive Learning',
    business_type: 'Startup',
    sector: 'EdTech',
    stage: 'Growth',
    status: 'In-Transformation',
    founder_name: 'Jameson Thorne',
    email: 'j.thorne@eduspark.edu',
    phone: '+1 (555) 123-9988',
    location: 'Silicon Heights Suite 300',
    revenue_annual: 1100000,
    employee_count: 22,
    digital_maturity_score: 91,
    transformation_index: 86,
    created_at: '2025-12-01T10:00:00Z',
    updated_at: '2026-08-02T12:00:00Z'
  }
];

export const INITIAL_FOLLOWUPS: FollowUpEntry[] = [
  {
    id: 'log-001',
    sme_id: 'sme-001',
    officer_name: 'Officer Sarah Jenkins',
    interaction_type: 'Site Visit',
    notes: 'Conducted quarterly on-site technical diagnostic. Verified deployment of microservices backend and security protocol compliance.',
    action_items: [
      'Complete ISO 27001 readiness audit',
      'Submit export license application',
      'Integrate real-time transaction API'
    ],
    status: 'In-Progress',
    logged_at: '2026-08-01T14:20:00Z'
  },
  {
    id: 'log-002',
    sme_id: 'sme-002',
    officer_name: 'Mentor Robert Vance',
    interaction_type: 'Advisory Call',
    notes: 'Reviewed IoT sensor deployment across pilot farms. Yield efficiency up by 27%. Discussed scaling supply chain integration.',
    action_items: [
      'Schedule financial forecasting session',
      'Finalize partner distributor contract'
    ],
    status: 'Completed',
    logged_at: '2026-07-28T16:45:00Z'
  },
  {
    id: 'log-003',
    sme_id: 'sme-004',
    officer_name: 'Director Michael Sterling',
    interaction_type: 'Audit',
    notes: 'Final graduation assessment completed. Solaris exceeded all 5 transformation criteria including ESG compliance and international export volume.',
    action_items: [
      'Issue Official Transformation Certificate',
      'Publish case study on National Portal'
    ],
    status: 'Completed',
    logged_at: '2026-06-18T11:30:00Z'
  },
  {
    id: 'log-004',
    sme_id: 'sme-006',
    officer_name: 'Officer Sarah Jenkins',
    interaction_type: 'Workshop',
    notes: 'Enrolled leadership team into E-commerce ERP adoption module. Initiated automated inventory tracking integration.',
    action_items: [
      'Setup Shopify Plus storefront',
      'Train warehousing staff on barcoding'
    ],
    status: 'In-Progress',
    logged_at: '2026-08-09T15:30:00Z'
  }
];

export const INITIAL_TRANSFORMATION_METRICS: TransformationMetrics[] = [
  {
    id: 'metric-001',
    sme_id: 'sme-001',
    digitalization_score: 92,
    operational_efficiency: 84,
    market_expansion_score: 78,
    financial_health_score: 80,
    esg_sustainability_score: 76,
    overall_index: 82,
    assessment_date: '2026-08-01T14:20:00Z'
  },
  {
    id: 'metric-002',
    sme_id: 'sme-002',
    digitalization_score: 76,
    operational_efficiency: 85,
    market_expansion_score: 82,
    financial_health_score: 78,
    esg_sustainability_score: 74,
    overall_index: 79,
    assessment_date: '2026-07-28T16:45:00Z'
  },
  {
    id: 'metric-003',
    sme_id: 'sme-004',
    digitalization_score: 98,
    operational_efficiency: 94,
    market_expansion_score: 92,
    financial_health_score: 96,
    esg_sustainability_score: 90,
    overall_index: 94,
    assessment_date: '2026-06-18T11:30:00Z'
  },
  {
    id: 'metric-004',
    sme_id: 'sme-006',
    digitalization_score: 55,
    operational_efficiency: 68,
    market_expansion_score: 72,
    financial_health_score: 65,
    esg_sustainability_score: 60,
    overall_index: 64,
    assessment_date: '2026-08-09T15:30:00Z'
  }
];
