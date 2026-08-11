import { SMEProfile } from '../types/sme';
import { formatCurrency, getMaturityBadgeClass } from '../utils/formatters';

export function renderSMECard(sme: SMEProfile): string {
  const typeBadgeClass = sme.business_type === 'Startup' ? 'badge-startup' : 'badge-sme';
  
  let statusBadgeClass = 'badge-neutral';
  if (sme.status === 'Verified') statusBadgeClass = 'badge-info';
  if (sme.status === 'In-Transformation') statusBadgeClass = 'badge-warning';
  if (sme.status === 'Graduated') statusBadgeClass = 'badge-success';

  const maturity = getMaturityBadgeClass(sme.transformation_index);

  return `
    <div class="glass-card" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; cursor: pointer;" data-sme-id="${sme.id}">
      <div>
        <div class="flex items-center justify-between" style="margin-bottom: 0.75rem;">
          <span class="badge ${typeBadgeClass}">${sme.business_type}</span>
          <span class="badge ${statusBadgeClass}">${sme.status}</span>
        </div>

        <div style="font-family: var(--font-family-heading); font-size: 1.15rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.25rem;">
          ${sme.company_name}
        </div>

        <div class="flex items-center gap-2" style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.75rem;">
          <span style="color: var(--accent-secondary); font-weight: 600;">${sme.uid_code}</span> • 
          <span>${sme.sector}</span> • 
          <span>${sme.stage} Stage</span>
        </div>

        <div style="font-size: 0.82rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.4rem; margin-bottom: 1rem;">
          👤 Founder: <strong style="color: var(--text-primary);">${sme.founder_name}</strong>
        </div>

        <!-- Transformation Meter Bar -->
        <div style="background: rgba(0,0,0,0.3); border-radius: var(--radius-sm); padding: 0.75rem; border: 1px solid var(--border-color);">
          <div class="flex items-center justify-between" style="font-size: 0.78rem; margin-bottom: 0.35rem;">
            <span style="color: var(--text-secondary); font-weight: 500;">Transformation Index</span>
            <span style="font-weight: 700; color: var(--accent-secondary); font-size: 0.9rem;">${sme.transformation_index}/100</span>
          </div>
          <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
            <div style="width: ${sme.transformation_index}%; height: 100%; background: var(--gradient-primary); transition: width 0.5s ease;"></div>
          </div>
          <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 0.35rem;" class="flex items-center justify-between">
            <span>Level: ${maturity.label}</span>
            <span>Digital: ${sme.digital_maturity_score}%</span>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between" style="border-top: 1px solid var(--border-color); padding-top: 0.75rem; font-size: 0.8rem; color: var(--text-secondary);">
        <div>
          <span style="color: var(--text-muted);">Annual Rev:</span> <strong style="color: var(--text-primary);">${formatCurrency(sme.revenue_annual)}</strong>
        </div>
        <button class="btn btn-outline btn-sm view-profile-btn" data-sme-id="${sme.id}">
          View Monitoring Dashboard →
        </button>
      </div>
    </div>
  `;
}
