import { GrowthReminder } from '../types/growth';
import { formatDate } from '../utils/formatters';

export function renderGrowthRemindersBanner(reminders: GrowthReminder[]): string {
  if (!reminders || reminders.length === 0) {
    return `
      <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 1rem 1.25rem; border-radius: var(--radius-md);" class="flex items-center gap-3">
        <span style="font-size: 1.5rem;">🎉</span>
        <div>
          <div style="font-weight: 600; color: #34d399; font-size: 0.95rem;">All Assessments Up To Date</div>
          <div style="font-size: 0.82rem; color: var(--text-muted);">No follow-up growth assessments are currently due or overdue for registered startups.</div>
        </div>
      </div>
    `;
  }

  const overdueCount = reminders.filter(r => r.status === 'Overdue').length;
  const dueSoonCount = reminders.filter(r => r.status === 'Due Soon').length;

  const itemsHtml = reminders.slice(0, 4).map(rem => {
    let statusBadge = '<span class="badge badge-warning">Due Soon</span>';
    if (rem.status === 'Overdue') {
      statusBadge = '<span class="badge badge-danger">OVERDUE</span>';
    } else if (rem.status === 'Upcoming') {
      statusBadge = '<span class="badge badge-info">Upcoming</span>';
    }

    let timeText = `${rem.days_remaining} days remaining`;
    if (rem.days_remaining < 0) {
      timeText = `${Math.abs(rem.days_remaining)} days overdue`;
    } else if (rem.days_remaining === 0) {
      timeText = 'Due Today!';
    }

    return `
      <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.75rem 1rem;" class="flex items-center justify-between gap-3 flex-wrap">
        <div class="flex items-center gap-3">
          <div style="font-size: 1.2rem;">⏰</div>
          <div>
            <div class="flex items-center gap-2">
              <strong style="color: var(--text-primary); font-size: 0.95rem;">${rem.sme.company_name}</strong>
              <span class="badge badge-neutral" style="font-size: 0.7rem;">${rem.sme.business_type}</span>
              ${statusBadge}
            </div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">
              Milestone: <strong>${rem.target_interval} Assessment</strong> • Due: <strong>${formatDate(rem.due_date)}</strong> (${timeText})
            </div>
          </div>
        </div>

        <button class="btn btn-primary btn-sm" data-action="assess-sme" data-sme-id="${rem.sme.id}" data-target-interval="${rem.target_interval}">
          📝 Record Assessment
        </button>
      </div>
    `;
  }).join('');

  return `
    <div class="glass-card" style="padding: 1.25rem; border-left: 4px solid #f59e0b;">
      <div class="flex justify-between items-center" style="margin-bottom: 0.85rem;">
        <div class="flex items-center gap-2">
          <h3 style="font-size: 1.1rem; margin: 0;">🔔 Follow-up Assessment Reminders</h3>
          ${overdueCount > 0 ? `<span class="badge badge-danger">${overdueCount} Overdue</span>` : ''}
          ${dueSoonCount > 0 ? `<span class="badge badge-warning">${dueSoonCount} Due Soon</span>` : ''}
        </div>
        <span style="font-size: 0.8rem; color: var(--text-muted);">Automated 6-Month, 1-Year & Multi-Year Checkpoint Scheduler</span>
      </div>

      <div class="flex flex-col gap-2">
        ${itemsHtml}
      </div>
    </div>
  `;
}
