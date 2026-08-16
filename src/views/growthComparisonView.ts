import { SMEProfile } from '../types/sme';
import { GrowthCheckpoint, STAGE_LEVEL_MAP } from '../types/growth';
import { buildGrowthComparisonData } from '../services/growthService';
import { renderComparisonChartCanvas } from '../components/growthChart';
import { formatCurrency } from '../utils/formatters';

export function renderGrowthComparisonView(
  allSMEs: SMEProfile[],
  allCheckpoints: GrowthCheckpoint[],
  selectedSMEIds: string[]
): string {
  const comparisonItems = buildGrowthComparisonData(selectedSMEIds, allSMEs, allCheckpoints);

  const smeOptionsHtml = allSMEs.map(sme => {
    const isSelected = selectedSMEIds.includes(sme.id);
    return `
      <option value="${sme.id}" ${isSelected ? 'selected' : ''}>
        ${sme.company_name} (${sme.business_type} • ${sme.stage})
      </option>
    `;
  }).join('');

  // Build matrix table comparison columns
  const matrixHeadersHtml = comparisonItems.map(item => `
    <th style="padding: 0.75rem; text-align: left; background: rgba(15, 23, 42, 0.8); border-bottom: 2px solid var(--accent-primary); min-width: 200px;">
      <div style="font-size: 1rem; color: var(--text-primary); font-weight: 700;">${item.sme.company_name}</div>
      <div style="font-size: 0.75rem; color: var(--accent-secondary); font-weight: 400;">
        ${item.sme.business_type} • ${item.sme.sector}
      </div>
    </th>
  `).join('');

  const currentLevelRowHtml = comparisonItems.map(item => {
    const levelInfo = STAGE_LEVEL_MAP[item.currentLevel] || { name: `Level ${item.currentLevel}` };
    return `
      <td style="padding: 0.75rem; border-bottom: 1px solid var(--border-color);">
        <span class="badge badge-success" style="font-weight: 700;">${levelInfo.name}</span>
        <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.2rem;">Stage: ${item.sme.stage}</div>
      </td>
    `;
  }).join('');

  const baselineRevRowHtml = comparisonItems.map(item => `
    <td style="padding: 0.75rem; border-bottom: 1px solid var(--border-color);">
      <strong>${item.baselineCheckpoint ? formatCurrency(item.baselineCheckpoint.revenue_annual) : 'N/A'}</strong>
      <div style="font-size: 0.75rem; color: var(--text-muted);">${item.baselineCheckpoint ? item.baselineCheckpoint.interval_mark : ''}</div>
    </td>
  `).join('');

  const latestRevRowHtml = comparisonItems.map(item => {
    const growthColor = item.revenueGrowthPercent >= 0 ? '#34d399' : '#f87171';
    const sign = item.revenueGrowthPercent >= 0 ? '+' : '';
    return `
      <td style="padding: 0.75rem; border-bottom: 1px solid var(--border-color);">
        <strong style="color: #34d399; font-size: 1.05rem;">
          ${item.latestCheckpoint ? formatCurrency(item.latestCheckpoint.revenue_annual) : formatCurrency(item.sme.revenue_annual)}
        </strong>
        <div style="font-size: 0.8rem; color: ${growthColor}; font-weight: 700;">
          ${sign}${item.revenueGrowthPercent}% Growth
        </div>
      </td>
    `;
  }).join('');

  const employeeDeltaRowHtml = comparisonItems.map(item => {
    const sign = item.employeeDelta >= 0 ? '+' : '';
    return `
      <td style="padding: 0.75rem; border-bottom: 1px solid var(--border-color);">
        <strong>${item.latestCheckpoint ? item.latestCheckpoint.employee_count : item.sme.employee_count} Staff</strong>
        <div style="font-size: 0.75rem; color: var(--text-muted);">
          Delta: <strong style="color: #34d399;">${sign}${item.employeeDelta}</strong> vs Baseline
        </div>
      </td>
    `;
  }).join('');

  const customerDeltaRowHtml = comparisonItems.map(item => {
    const sign = item.customerDelta >= 0 ? '+' : '';
    return `
      <td style="padding: 0.75rem; border-bottom: 1px solid var(--border-color);">
        <strong>${item.latestCheckpoint ? item.latestCheckpoint.customer_count : 0} Clients</strong>
        <div style="font-size: 0.75rem; color: var(--text-muted);">
          Delta: <strong style="color: #38bdf8;">${sign}${item.customerDelta}</strong>
        </div>
      </td>
    `;
  }).join('');

  const challengesRowHtml = comparisonItems.map(item => {
    const challenges = item.latestCheckpoint?.challenges_faced || [];
    const tags = challenges.length > 0
      ? challenges.map(c => `<span class="action-item-tag" style="background: rgba(239, 68, 68, 0.15); color: #fca5a5; font-size: 0.7rem;">⚠️ ${c}</span>`).join(' ')
      : '<span style="font-size: 0.8rem; color: var(--text-muted);">None reported</span>';

    return `
      <td style="padding: 0.75rem; border-bottom: 1px solid var(--border-color); vertical-align: top;">
        <div class="flex flex-wrap gap-1">
          ${tags}
        </div>
      </td>
    `;
  }).join('');

  return `
    <div class="flex flex-col gap-6">
      <!-- Header Banner -->
      <div class="glass-card" style="padding: 1.5rem 2rem;" class="flex justify-between items-center gap-4 flex-wrap">
        <div>
          <div class="flex items-center gap-2" style="margin-bottom: 0.3rem;">
            <span class="badge badge-info">Comparative Analytics</span>
            <span class="badge badge-neutral">Multi-SME Benchmark</span>
          </div>
          <h1 style="font-size: 1.8rem; margin: 0;">Organization Growth Comparison</h1>
          <p style="color: var(--text-muted); font-size: 0.88rem; margin-top: 0.25rem;">
            Side-by-side trajectory evaluation, revenue velocity, employee headcount scaling, and stage progression.
          </p>
        </div>

        <!-- Multi-Select Picker -->
        <div style="min-width: 300px; flex: 1; max-width: 450px;">
          <label style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">
            SELECT ORGANIZATIONS TO COMPARE (HOLD CTRL/CMD):
          </label>
          <select id="compare-sme-select" multiple size="4" class="form-control" style="height: 100px; font-size: 0.85rem; background: rgba(15, 23, 42, 0.8);">
            ${smeOptionsHtml}
          </select>
        </div>
      </div>

      <!-- Comparative Trajectory Chart Section -->
      <div class="chart-card">
        <div class="chart-card-header">
          <div>
            <h3 style="font-size: 1.1rem; margin: 0;">Multi-Year Trajectory Growth Overlay</h3>
            <div style="font-size: 0.8rem; color: var(--text-muted);">Compare progression across Baseline (0M), 6-Month, 1-Year, 2-Year, and 3-Year marks</div>
          </div>

          <div class="flex items-center gap-2">
            <label style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">Metric:</label>
            <select id="compare-metric-toggle" class="form-control" style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.82rem;">
              <option value="revenue" selected>Annual Revenue ($)</option>
              <option value="employees">Employee Count</option>
              <option value="level">Growth Level (1-5)</option>
            </select>
          </div>
        </div>

        ${renderComparisonChartCanvas('comparisonChartCanvas')}
      </div>

      <!-- Side-by-Side Comparison Matrix Table -->
      <div class="chart-card">
        <div class="chart-card-header" style="margin-bottom: 1rem;">
          <h3 style="font-size: 1.1rem; margin: 0;">Side-by-Side Growth Metrics Matrix</h3>
        </div>

        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; font-size: 0.88rem;">
            <thead>
              <tr>
                <th style="padding: 0.75rem; text-align: left; background: rgba(15, 23, 42, 0.9); border-bottom: 2px solid var(--accent-primary); width: 180px;">
                  Metric / Indicator
                </th>
                ${matrixHeadersHtml}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding: 0.75rem; font-weight: 600; color: var(--text-muted); border-bottom: 1px solid var(--border-color);">Current Level & Stage</td>
                ${currentLevelRowHtml}
              </tr>
              <tr>
                <td style="padding: 0.75rem; font-weight: 600; color: var(--text-muted); border-bottom: 1px solid var(--border-color);">Baseline Revenue</td>
                ${baselineRevRowHtml}
              </tr>
              <tr>
                <td style="padding: 0.75rem; font-weight: 600; color: var(--text-muted); border-bottom: 1px solid var(--border-color);">Latest Revenue (% Growth)</td>
                ${latestRevRowHtml}
              </tr>
              <tr>
                <td style="padding: 0.75rem; font-weight: 600; color: var(--text-muted); border-bottom: 1px solid var(--border-color);">Employee Headcount</td>
                ${employeeDeltaRowHtml}
              </tr>
              <tr>
                <td style="padding: 0.75rem; font-weight: 600; color: var(--text-muted); border-bottom: 1px solid var(--border-color);">Client Base</td>
                ${customerDeltaRowHtml}
              </tr>
              <tr>
                <td style="padding: 0.75rem; font-weight: 600; color: var(--text-muted); border-bottom: 1px solid var(--border-color);">Key Challenges</td>
                ${challengesRowHtml}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}
