import { FollowUpEntry } from '../types/followup';
import { formatDateTime } from '../utils/formatters';

export function renderTimeline(logs: FollowUpEntry[]): string {
  if (logs.length === 0) {
    return `
      <div style="text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.9rem;">
        No officer follow-up entries logged yet for this business. Click "+ Log Follow-up" to record an interaction.
      </div>
    `;
  }

  const itemsHtml = logs.map(log => {
    let statusClass = 'badge-neutral';
    if (log.status === 'In-Progress') statusClass = 'badge-warning';
    if (log.status === 'Completed') statusClass = 'badge-success';

    const actionItemsHtml = log.action_items && log.action_items.length > 0
      ? `
        <div style="margin-top: 0.75rem;">
          <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.25rem; font-weight: 600;">ACTION ITEMS:</div>
          <div class="action-items-list">
            ${log.action_items.map(item => `<span class="action-item-tag">✓ ${item}</span>`).join('')}
          </div>
        </div>
      `
      : '';

    return `
      <div class="timeline-item">
        <div class="timeline-marker"></div>
        <div class="timeline-content">
          <div class="timeline-header">
            <div class="flex items-center gap-2">
              <span class="timeline-title">${log.interaction_type}</span>
              <span class="badge ${statusClass}">${log.status}</span>
            </div>
            <span class="timeline-date">🕒 ${formatDateTime(log.logged_at)}</span>
          </div>

          <div style="font-size: 0.8rem; color: var(--accent-secondary); margin-bottom: 0.35rem; font-weight: 500;">
            👤 Conducted by: <strong>${log.officer_name}</strong>
          </div>

          <div class="timeline-notes">
            "${log.notes}"
          </div>

          ${actionItemsHtml}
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
