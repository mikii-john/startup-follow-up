import { SMEProfile } from '../types/sme';
import { SystemAnalyticsSummary } from '../types/transformation';

export function computeSystemAnalytics(smes: SMEProfile[]): SystemAnalyticsSummary {
  const totalRegistered = smes.length;
  let startupsCount = 0;
  let smesCount = 0;
  let activeTransformations = 0;
  let graduatedCount = 0;
  let totalScoreSum = 0;
  let totalCombinedRevenue = 0;
  let totalJobsCreated = 0;

  const sectorBreakdown: Record<string, number> = {};
  const stageBreakdown: Record<string, number> = {};

  smes.forEach(sme => {
    if (sme.business_type === 'Startup') startupsCount++;
    else smesCount++;

    if (sme.status === 'In-Transformation') activeTransformations++;
    if (sme.status === 'Graduated') graduatedCount++;

    totalScoreSum += sme.transformation_index;
    totalCombinedRevenue += sme.revenue_annual;
    totalJobsCreated += sme.employee_count;

    sectorBreakdown[sme.sector] = (sectorBreakdown[sme.sector] || 0) + 1;
    stageBreakdown[sme.stage] = (stageBreakdown[sme.stage] || 0) + 1;
  });

  const averageTransformationIndex = totalRegistered > 0 ? Math.round(totalScoreSum / totalRegistered) : 0;

  return {
    totalRegistered,
    startupsCount,
    smesCount,
    activeTransformations,
    graduatedCount,
    averageTransformationIndex,
    sectorBreakdown,
    stageBreakdown,
    totalCombinedRevenue,
    totalJobsCreated
  };
}
