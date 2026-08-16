import { SMEProfile } from '../types/sme';
import { FollowUpEntry } from '../types/followup';
import { TransformationMetrics } from '../types/transformation';
import { GrowthCheckpoint, STAGE_LEVEL_MAP } from '../types/growth';
import { renderTimeline } from '../components/timeline';
import { renderTransformationRadarCanvas } from '../components/transformationRadar';
import { renderGrowthTimeline } from '../components/growthTimeline';
import { renderGrowthTrajectoryCanvas } from '../components/growthChart';
import { formatCurrency, getMaturityBadgeClass } from '../utils/formatters';

export function renderProfileDetailView(
  sme: SMEProfile,
  logs: FollowUpEntry[],
  metrics: TransformationMetrics | null,
  checkpoints: GrowthCheckpoint[] = []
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

  // Find latest level
  const latestCheckpoint = checkpoints.length > 0
    ? [...checkpoints].sort((a, b) => new Date(b.assessment_date).getTime() - new Date(a.assessment_date).getTime())[0]
    : null;
  const currentLevelNum = latestCheckpoint ? latestCheckpoint.level_number : 1;
  const levelMeta = STAGE_LEVEL_MAP[currentLevelNum] || STAGE_LEVEL_MAP[1];

  // Stepper steps
  const stepperSteps = [
    { mark: 'Baseline', label: 'Baseline (0M)' },
    { mark: '6-Month', label: '6-Month Mark' },
    { mark: '1-Year', label: '1-Year Mark' },
    { mark: '2-Year', label: '2-Year Mark' },
    { mark: '3-Year', label: '3-Year Mark' }
  ];

  const stepperHtml = stepperSteps.map(step => {
    const recorded = checkpoints.find(c => c.interval_mark === step.mark);
    const isCompleted = Boolean(recorded);
    const activeClass = isCompleted ? 'border-indigo-500 text-indigo-400' : 'opacity-40';

    return `
      <div style="flex: 1; text-align: center; background: ${isCompleted ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.02)'}; border: 1px solid ${isCompleted ? '#6366f1' : 'var(--border-color)'}; padding: 0.6rem 0.5rem; border-radius: var(--radius-sm); ${activeClass}">
        <div style="font-size: 0.75rem; font-weight: 700; color: ${isCompleted ? '#a5b4fc' : 'var(--text-muted)'}; margin-bottom: 0.15rem;">
          ${isCompleted ? '✓ ' : ''}${step.label}
        </div>
        <div style="font-size: 0.7rem; color: var(--text-muted);">
          ${recorded ? `L${recorded.level_number} • ${recorded.stage}` : 'Pending'}
        </div>
      </div>
    `;
  }).join('<div style="color: var(--border-color); display: flex; align-items: center;">→</div>');

  return `
    <div class="flex flex-col gap-6">
      <!-- Back Navigation & Action Bar -->
      <div class="flex items-center justify-between flex-wrap gap-2">
        <button class="btn btn-secondary btn-sm" id="back-to-directory-btn">
          ← Back to Directory
        </button>
        <div class="flex gap-2 flex-wrap">
          <button class="btn btn-primary btn-sm" id="open-growth-modal-btn" style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);">
            📈 + Record Growth Checkpoint
          </button>
          <button class="btn btn-outline btn-sm" id="open-status-modal-btn">
            ⚙️ Advance Stage / Status
          </button>
          <button class="btn btn-secondary btn-sm" id="open-log-modal-btn">
            📝 + Log Officer Interaction
          </button>
        </div>
      </div>

      <!-- Main Business Profile Header Banner -->
      <div class="glass-card" style="padding: 2rem;">
        <div class="flex justify-between items-start gap-4 flex-wrap">
          <div>
            <div class="flex items-center gap-3" style="margin-bottom: 0.5rem;">
              <span class="badge ${typeBadgeClass}">${sme.business_type}</span>
              <span class="badge ${statusBadgeClass}">${sme.status}</span>
              <span class="badge badge-success" style="font-weight: 700;">${levelMeta.name}</span>
            </div>

            <h1 style="font-size: 2.2rem; margin-bottom: 0.25rem;">${sme.company_name}</h1>
            <div style="font-size: 0.9rem; color: var(--text-secondary);" class="flex items-center gap-3 flex-wrap">
              <span>🆔 UID: <strong style="color: var(--accent-secondary);">${sme.uid_code}</strong></span> • 
              <span>Sector: <strong>${sme.sector}</strong></span> • 
              <span>📍 Location: <strong>${sme.location}</strong></span>
            </div>
          </div>

          <!-- Transformation Score Banner -->
          <div style="background: rgba(0,0,0,0.4); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: center; min-width: 220px;">
            <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">TRANSFORMATION INDEX</div>
            <div style="font-family: var(--font-family-heading); font-size: 2.4rem; font-weight: 800;" class="text-gradient">
              ${sme.transformation_index}<span style="font-size: 1.2rem;">/100</span>
            </div>
            <span class="badge ${maturity.colorClass}">${maturity.label}</span>
          </div>
        </div>

        <hr style="border: none; border-top: 1px solid var(--border-color); margin: 1.25rem 0;" />

        <!-- Milestone Progression Stepper -->
        <div style="margin-bottom: 1rem;">
          <div style="font-size: 0.78rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.5rem;">
            GROWTH ASSESSMENT MILESTONE PROGRESSION:
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            ${stepperHtml}
          </div>
        </div>

        <!-- Key Metrics Row -->
        <div class="grid grid-cols-4 gap-4" style="font-size: 0.88rem; background: rgba(0,0,0,0.25); padding: 1rem; border-radius: var(--radius-sm);">
          <div>
            <div style="color: var(--text-muted); font-size: 0.78rem;">FOUNDER / LEAD</div>
            <div style="font-weight: 600;">${sme.founder_name}</div>
          </div>
          <div>
            <div style="color: var(--text-muted); font-size: 0.78rem;">CONTACT EMAIL</div>
            <div style="font-weight: 600;">${sme.email}</div>
          </div>
          <div>
            <div style="color: var(--text-muted); font-size: 0.78rem;">LATEST ANNUAL REVENUE</div>
            <div style="font-weight: 700; color: #34d399;">${formatCurrency(sme.revenue_annual)}</div>
          </div>
          <div>
            <div style="color: var(--text-muted); font-size: 0.78rem;">EMPLOYEE COUNT</div>
            <div style="font-weight: 700;">${sme.employee_count} Members</div>
          </div>
        </div>
      </div>

      <!-- Growth Trajectory Chart & Checkpoint Timeline -->
      <div class="grid grid-cols-2 gap-6">
        <!-- Visual Growth Trajectory Chart -->
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem; margin: 0;">Growth Trajectory Over Time</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Multi-interval progression (Revenue, Employees, Clients, Level)</div>
            </div>
            <button class="btn btn-primary btn-sm" id="inline-growth-modal-btn">+ Record Checkpoint</button>
          </div>

          ${renderGrowthTrajectoryCanvas('profileGrowthChartCanvas')}
        </div>

        <!-- Growth Checkpoints Progression Feed -->
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem; margin: 0;">Recorded Growth Checkpoints</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Baseline, 6-Month, 1-Year, 2-Year & 3-Year evaluations</div>
            </div>
          </div>

          ${renderGrowthTimeline(checkpoints)}
        </div>
      </div>

      <!-- Diagnostic Radar & Interaction Logs Grid -->
      <div class="grid grid-cols-2 gap-6">
        <!-- Transformation Diagnostic Radar -->
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem; margin: 0;">5-Dimension Diagnostic Radar</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Diagnostic pillar scores vs national SME benchmark</div>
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

        <!-- Officer Interaction Log -->
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem; margin: 0;">Officer Interactions & Log</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Site visits, advisory sessions, and milestone action items</div>
            </div>
            <button class="btn btn-secondary btn-sm" id="inline-log-btn">+ Log Interaction</button>
          </div>

          ${renderTimeline(logs)}
        </div>
      </div>
    </div>
  `;
}
