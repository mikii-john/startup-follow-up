import { SMEProfile } from '../types/sme';
import { FollowUpEntry } from '../types/followup';
import { TransformationMetrics } from '../types/transformation';
import { renderTimeline } from '../components/timeline';
import { renderTransformationRadarCanvas } from '../components/transformationRadar';
import { formatCurrency, formatDate, getMaturityBadgeClass } from '../utils/formatters';

export function renderProfileDetailView(
  sme: SMEProfile,
  logs: FollowUpEntry[],
  metrics: TransformationMetrics | null
): string {
  const typeBadgeClass = sme.business_type === 'Startup' ? 'badge-startup' : 'badge-sme';
  
  let statusBadgeClass = 'badge-neutral';
  if (sme.status === 'Verified') statusBadgeClass = 'badge-info';
  if (sme.status === 'In-Transformation') statusBadgeClass = 'badge-warning';
  if (sme.status === 'Graduated') statusBadgeClass = 'badge-success';

  const maturity = getMaturityBadgeClass(sme.transformation_index);

  const scores = metrics || {
    digitalization_score: sme.digital_maturity_score || 50,
    operational_efficiency: 55,
    market_expansion_score: 50,
    financial_health_score: 60,
    esg_sustainability_score: 45,
    overall_index: sme.transformation_index || 52
  };

  return `
    <div class="flex flex-col gap-6">
      <!-- Back Navigation & Breadcrumb -->
      <div class="flex items-center justify-between">
        <button class="btn btn-secondary btn-sm" id="back-to-directory-btn">
          ← Back to Directory
        </button>
        <div class="flex gap-2">
          <button class="btn btn-outline btn-sm" id="open-status-modal-btn">
            ⚙️ Advance Stage / Update Status
          </button>
          <button class="btn btn-primary btn-sm" id="open-log-modal-btn">
            📝 + Record Officer Follow-Up
          </button>
        </div>
      </div>

      <!-- Main Business Banner -->
      <div class="glass-card" style="padding: 2rem;">
        <div class="flex justify-between items-start gap-4 flex-wrap">
          <div>
            <div class="flex items-center gap-3" style="margin-bottom: 0.5rem;">
              <span class="badge ${typeBadgeClass}">${sme.business_type}</span>
              <span class="badge ${statusBadgeClass}">${sme.status}</span>
              <span class="badge badge-info">${sme.stage} Stage</span>
            </div>

            <h1 style="font-size: 2.2rem; margin-bottom: 0.25rem;">${sme.company_name}</h1>
            <div style="font-size: 0.9rem; color: var(--text-secondary);" class="flex items-center gap-3">
              <span>🆔 UID: <strong style="color: var(--accent-secondary);">${sme.uid_code}</strong></span> • 
              <span>Industrial Sector: <strong>${sme.sector}</strong></span> • 
              <span>📍 Location: <strong>${sme.location}</strong></span>
            </div>
          </div>

          <!-- Overall Score Callout Card -->
          <div style="background: rgba(0,0,0,0.4); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: center; min-width: 220px;">
            <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">TRANSFORMATION INDEX</div>
            <div style="font-family: var(--font-family-heading); font-size: 2.4rem; font-weight: 800;" class="text-gradient">
              ${sme.transformation_index}<span style="font-size: 1.2rem;">/100</span>
            </div>
            <span class="badge ${maturity.colorClass}">${maturity.label}</span>
          </div>
        </div>

        <hr style="border: none; border-top: 1px solid var(--border-color); margin: 1.5rem 0;" />

        <!-- Key Metrics Grid -->
        <div class="grid grid-cols-4 gap-4" style="font-size: 0.88rem;">
          <div>
            <div style="color: var(--text-muted);">Founder / Lead:</div>
            <div style="font-weight: 600;">${sme.founder_name}</div>
          </div>
          <div>
            <div style="color: var(--text-muted);">Email / Contact:</div>
            <div style="font-weight: 600;">${sme.email}</div>
          </div>
          <div>
            <div style="color: var(--text-muted);">Annual Revenue:</div>
            <div style="font-weight: 600; color: #34d399;">${formatCurrency(sme.revenue_annual)}</div>
          </div>
          <div>
            <div style="color: var(--text-muted);">Total Employees:</div>
            <div style="font-weight: 600;">${sme.employee_count} Staff Members</div>
          </div>
        </div>
      </div>

      <!-- Tabs / Split Content Section -->
      <div class="grid grid-cols-2 gap-6">
        <!-- Transformation Radar & Dimension Scores -->
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem;">5-Dimension Diagnostic Radar</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Assessment of core growth pillars vs national benchmark</div>
            </div>
            <button class="btn btn-secondary btn-sm" id="edit-metrics-btn">✏️ Update Scores</button>
          </div>

          ${renderTransformationRadarCanvas('profileRadarCanvas')}

          <div style="border-top: 1px solid var(--border-color); padding-top: 1rem; margin-top: 1rem;">
            <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.5rem;">PILLAR SCORE BREAKDOWN:</div>
            <div class="grid grid-cols-2 gap-2" style="font-size: 0.82rem;">
              <div class="flex justify-between" style="background: rgba(0,0,0,0.2); padding: 0.4rem 0.6rem; border-radius: 4px;">
                <span>Digitalization & Tech:</span>
                <strong>${scores.digitalization_score}/100</strong>
              </div>
              <div class="flex justify-between" style="background: rgba(0,0,0,0.2); padding: 0.4rem 0.6rem; border-radius: 4px;">
                <span>Operational Efficiency:</span>
                <strong>${scores.operational_efficiency}/100</strong>
              </div>
              <div class="flex justify-between" style="background: rgba(0,0,0,0.2); padding: 0.4rem 0.6rem; border-radius: 4px;">
                <span>Market Expansion:</span>
                <strong>${scores.market_expansion_score}/100</strong>
              </div>
              <div class="flex justify-between" style="background: rgba(0,0,0,0.2); padding: 0.4rem 0.6rem; border-radius: 4px;">
                <span>Financial Health:</span>
                <strong>${scores.financial_health_score}/100</strong>
              </div>
              <div class="flex justify-between" style="background: rgba(0,0,0,0.2); padding: 0.4rem 0.6rem; border-radius: 4px; grid-column: span 2;">
                <span>ESG & Sustainability:</span>
                <strong>${scores.esg_sustainability_score}/100</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Officer Follow-up Timeline Feed -->
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem;">Officer Interactions & Intervention Log</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Site visits, advisory calls, and milestone action items</div>
            </div>
            <button class="btn btn-primary btn-sm" id="inline-log-btn">+ Log Interaction</button>
          </div>

          ${renderTimeline(logs)}
        </div>
      </div>
    </div>
  `;
}
