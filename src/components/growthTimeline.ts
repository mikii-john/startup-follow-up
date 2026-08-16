import { GrowthCheckpoint, STAGE_LEVEL_MAP } from '../types/growth';
import { formatCurrency, formatDate } from '../utils/formatters';

export function renderGrowthTimeline(checkpoints: GrowthCheckpoint[]): string {
  if (!checkpoints || checkpoints.length === 0) {
    return `
      <div style="text-align: center; padding: 2.5rem; color: var(--text-muted); background: rgba(0,0,0,0.2); border-radius: var(--radius-md); border: 1px dashed var(--border-color);">
        <div style="font-size: 2rem; margin-bottom: 0.5rem;">📈</div>
        <div style="font-weight: 600; font-size: 0.95rem; margin-bottom: 0.25rem;">No Growth Checkpoints Recorded Yet</div>
        <div style="font-size: 0.82rem; margin-bottom: 1rem;">Record baseline or 6-month progress assessments to start tracking trajectory over time.</div>
      </div>
    `;
  }

  const sorted = [...checkpoints].sort((a, b) => new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime());

  const itemsHtml = sorted.map((chk, idx) => {
    const levelInfo = STAGE_LEVEL_MAP[chk.level_number] || { name: `Level ${chk.level_number}`, stage: chk.stage };
    const prev = idx > 0 ? sorted[idx - 1] : null;

    // Deltas
    let revDeltaHtml = '';
    if (prev) {
      const diff = chk.revenue_annual - prev.revenue_annual;
      const pct = prev.revenue_annual > 0 ? Math.round((diff / prev.revenue_annual) * 100) : 100;
      const sign = diff >= 0 ? '+' : '';
      const color = diff >= 0 ? '#34d399' : '#f87171';
      revDeltaHtml = `<span style="font-size: 0.75rem; color: ${color}; font-weight: 600;">(${sign}${pct}%)</span>`;
    }

    let empDeltaHtml = '';
    if (prev) {
      const diff = chk.employee_count - prev.employee_count;
      const sign = diff >= 0 ? '+' : '';
      const color = diff >= 0 ? '#34d399' : '#f87171';
      empDeltaHtml = `<span style="font-size: 0.75rem; color: ${color}; font-weight: 600;">(${sign}${diff})</span>`;
    }

    let custDeltaHtml = '';
    if (prev) {
      const diff = chk.customer_count - prev.customer_count;
      const sign = diff >= 0 ? '+' : '';
      const color = diff >= 0 ? '#34d399' : '#f87171';
      custDeltaHtml = `<span style="font-size: 0.75rem; color: ${color}; font-weight: 600;">(${sign}${diff})</span>`;
    }

    const challengesTags = chk.challenges_faced && chk.challenges_faced.length > 0
      ? chk.challenges_faced.map(c => `<span class="action-item-tag" style="background: rgba(239, 68, 68, 0.15); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.3);">⚠️ ${c}</span>`).join(' ')
      : '<span style="font-size: 0.8rem; color: var(--text-muted);">None reported</span>';

    return `
      <div class="timeline-item" style="padding-bottom: 1.75rem;">
        <div class="timeline-marker" style="background: var(--accent-primary); border: 2px solid #6366f1; width: 14px; height: 14px;"></div>
        <div class="timeline-content glass-card" style="padding: 1.25rem; border-left: 3px solid var(--accent-primary);">
          <div class="flex justify-between items-start gap-2 flex-wrap" style="margin-bottom: 0.75rem;">
            <div>
              <div class="flex items-center gap-2 flex-wrap" style="margin-bottom: 0.25rem;">
                <span class="badge badge-info" style="font-weight: 700;">${chk.interval_mark} Checkpoint</span>
                <span class="badge badge-success">${levelInfo.name}</span>
                <span class="badge badge-neutral">${chk.stage} Stage</span>
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">
                📅 Evaluated on: <strong>${formatDate(chk.assessment_date)}</strong>
              </div>
            </div>
            <div style="background: rgba(99, 102, 241, 0.15); padding: 0.3rem 0.6rem; border-radius: var(--radius-sm); border: 1px solid rgba(99, 102, 241, 0.3); font-size: 0.8rem; color: #a5b4fc;">
              🎯 Digital Maturity: <strong>${chk.digital_maturity_score}%</strong>
            </div>
          </div>

          <!-- Key Metrics Grid -->
          <div class="grid grid-cols-3 gap-3" style="background: rgba(0,0,0,0.25); padding: 0.75rem; border-radius: var(--radius-sm); margin-bottom: 0.75rem; font-size: 0.85rem;">
            <div>
              <div style="color: var(--text-muted); font-size: 0.75rem;">ANNUAL REVENUE</div>
              <div style="font-weight: 700; color: #34d399; font-size: 1rem;">
                ${formatCurrency(chk.revenue_annual)} ${revDeltaHtml}
              </div>
            </div>
            <div>
              <div style="color: var(--text-muted); font-size: 0.75rem;">EMPLOYEES</div>
              <div style="font-weight: 700; font-size: 1rem;">
                👥 ${chk.employee_count} Staff ${empDeltaHtml}
              </div>
            </div>
            <div>
              <div style="color: var(--text-muted); font-size: 0.75rem;">CLIENTS / CUSTOMERS</div>
              <div style="font-weight: 700; font-size: 1rem;">
                🛒 ${chk.customer_count} Clients ${custDeltaHtml}
              </div>
            </div>
          </div>

          <!-- Progress Notes & Challenges -->
          <div style="margin-bottom: 0.5rem;">
            <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; margin-bottom: 0.25rem;">PROGRESS & ASSESSMENT NOTES:</div>
            <div style="font-size: 0.88rem; color: var(--text-primary); font-style: italic; background: rgba(255,255,255,0.03); padding: 0.6rem; border-radius: 4px;">
              "${chk.progress_notes}"
            </div>
          </div>

          <div>
            <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; margin-bottom: 0.25rem;">KEY CHALLENGES FACED:</div>
            <div class="flex flex-wrap gap-1">
              ${challengesTags}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="timeline">
      ${itemsHtml}
    </div>
  `;
}
