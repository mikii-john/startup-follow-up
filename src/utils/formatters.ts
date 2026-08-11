export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

export function formatDateTime(dateString: string): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function generateUIDCode(type: 'Startup' | 'SME'): string {
  const prefix = type === 'Startup' ? 'STR' : 'SME';
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${randomNum}`;
}

export function calculateTransformationIndex(scores: {
  digitalization_score: number;
  operational_efficiency: number;
  market_expansion_score: number;
  financial_health_score: number;
  esg_sustainability_score: number;
}): number {
  const {
    digitalization_score,
    operational_efficiency,
    market_expansion_score,
    financial_health_score,
    esg_sustainability_score
  } = scores;

  // Weighted average: Digital (30%), Operational (20%), Market (20%), Financial (15%), ESG (15%)
  const weighted =
    digitalization_score * 0.30 +
    operational_efficiency * 0.20 +
    market_expansion_score * 0.20 +
    financial_health_score * 0.15 +
    esg_sustainability_score * 0.15;

  return Math.round(weighted);
}

export function getMaturityBadgeClass(score: number): { label: string; colorClass: string } {
  if (score >= 85) return { label: 'Leader / Transformed', colorClass: 'badge-success' };
  if (score >= 70) return { label: 'Advanced Transformation', colorClass: 'badge-info' };
  if (score >= 50) return { label: 'Developing Digitalization', colorClass: 'badge-warning' };
  return { label: 'Baseline / Initial Stage', colorClass: 'badge-neutral' };
}
