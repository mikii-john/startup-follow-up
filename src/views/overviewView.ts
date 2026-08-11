import Chart from 'chart.js/auto';
import { SMEProfile } from '../types/sme';
import { FollowUpEntry } from '../types/followup';
import { computeSystemAnalytics } from '../services/analyticsService';
import { formatCurrency, formatDate } from '../utils/formatters';

export function renderOverviewView(smes: SMEProfile[], followups: FollowUpEntry[]): string {
  const stats = computeSystemAnalytics(smes);
  const recentLogs = followups.slice(0, 5);

  return `
    <div class="flex flex-col gap-8">
      <!-- Header Banner -->
      <div class="glass-card" style="padding: 2rem; background: radial-gradient(circle at top right, rgba(99,102,241,0.15), rgba(17,24,39,0.9)); border: 1px solid var(--border-color-hover);">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div class="badge badge-info" style="margin-bottom: 0.5rem;">NATIONAL SME & STARTUP MONITORING SYSTEM</div>
            <h1 style="font-size: 2.2rem; margin-bottom: 0.5rem;" class="text-gradient">Transformation & Growth Control Center</h1>
            <p style="color: var(--text-secondary); max-width: 680px; font-size: 0.95rem;">
              Track business registration, monitor transformation maturity indices, assign follow-up interventions, and measure national economic impact across sectors.
            </p>
          </div>
          <div class="flex gap-3">
            <button class="btn btn-primary" id="overview-register-btn">
              ➕ Register New Business
            </button>
            <button class="btn btn-secondary" id="overview-directory-btn">
              🔍 Explore SME Directory
            </button>
          </div>
        </div>
      </div>

      <!-- Executive Key Stat Cards Grid -->
      <div class="grid grid-cols-4 gap-4">
        <div class="stat-card">
          <div class="stat-card-icon" style="background: rgba(99, 102, 241, 0.15); color: #818cf8;">
            🏢
          </div>
          <div class="stat-card-value">${stats.totalRegistered}</div>
          <div class="stat-card-label">Total Registered Businesses</div>
          <div class="stat-card-trend trend-up">
            <span>${stats.startupsCount} Startups</span> • <span>${stats.smesCount} SMEs</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card-icon" style="background: rgba(245, 158, 11, 0.15); color: #fbbf24;">
            ⚡
          </div>
          <div class="stat-card-value">${stats.activeTransformations}</div>
          <div class="stat-card-label">Active Transformation Tracks</div>
          <div class="stat-card-trend trend-up">
            <span>${stats.graduatedCount} Graduated / Transformed</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card-icon" style="background: rgba(6, 182, 212, 0.15); color: #22d3ee;">
            📈
          </div>
          <div class="stat-card-value">${stats.averageTransformationIndex}<span style="font-size: 1.2rem;">/100</span></div>
          <div class="stat-card-label">Avg. Transformation Index</div>
          <div class="stat-card-trend trend-up">
            <span>↑ +12.4% YoY Growth</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card-icon" style="background: rgba(16, 185, 129, 0.15); color: #34d399;">
            💼
          </div>
          <div class="stat-card-value">${formatCurrency(stats.totalCombinedRevenue)}</div>
          <div class="stat-card-label">Combined Annual Revenue</div>
          <div class="stat-card-trend trend-up">
            <span>👥 ${stats.totalJobsCreated} Jobs Supported</span>
          </div>
        </div>
      </div>

      <!-- Charts & Visual Analytics Section -->
      <div class="grid grid-cols-2 gap-6">
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem;">Sectoral Distribution</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Registered businesses by industry sector</div>
            </div>
            <span class="badge badge-neutral">By Sector</span>
          </div>
          <div class="chart-wrapper">
            <canvas id="overviewSectorChart"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <h3 style="font-size: 1.1rem;">Maturity Pipeline Progression</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Distribution across growth stages</div>
            </div>
            <span class="badge badge-neutral">Lifecycle Stages</span>
          </div>
          <div class="chart-wrapper">
            <canvas id="overviewStageChart"></canvas>
          </div>
        </div>
      </div>

      <!-- Recent Interventions & Follow-up Log -->
      <div class="chart-card">
        <div class="chart-card-header">
          <div>
            <h3 style="font-size: 1.1rem;">Recent Officer Interactions & Follow-Ups</h3>
            <div style="font-size: 0.8rem; color: var(--text-muted);">Real-time activity feed from field officers and mentors</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="view-all-logs-btn">View All Logs</button>
        </div>

        <div class="flex flex-col gap-3">
          ${recentLogs.length > 0 ? recentLogs.map(log => {
            const sme = smes.find(s => s.id === log.sme_id);
            return `
              <div class="flex items-center justify-between gap-4" style="background: rgba(31, 41, 61, 0.4); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                <div class="flex items-center gap-3">
                  <div style="width: 40px; height: 40px; border-radius: 8px; background: rgba(99, 102, 241, 0.15); display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                    📝
                  </div>
                  <div>
                    <div style="font-weight: 600; font-size: 0.9rem;" class="flex items-center gap-2">
                      <span>${log.interaction_type}</span> — <span style="color: var(--accent-secondary);">${sme ? sme.company_name : 'SME'}</span>
                    </div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary); line-clamp: 1;">
                      "${log.notes}"
                    </div>
                  </div>
                </div>
                <div class="flex flex-col items-end gap-1">
                  <span class="badge badge-info">${log.status}</span>
                  <span style="font-size: 0.72rem; color: var(--text-muted);">${formatDate(log.logged_at)}</span>
                </div>
              </div>
            `;
          }).join('') : '<div style="color: var(--text-muted); text-align: center; padding: 1.5rem;">No recent officer follow-up entries logged.</div>'}
        </div>
      </div>
    </div>
  `;
}

export function initOverviewCharts(smes: SMEProfile[]): void {
  const stats = computeSystemAnalytics(smes);

  // Sector Pie Chart
  const sectorCanvas = document.getElementById('overviewSectorChart') as HTMLCanvasElement | null;
  if (sectorCanvas) {
    const labels = Object.keys(stats.sectorBreakdown);
    const data = Object.values(stats.sectorBreakdown);

    new Chart(sectorCanvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: [
            '#6366f1',
            '#06b6d4',
            '#10b981',
            '#f59e0b',
            '#f43f5e',
            '#8b5cf6',
            '#ec4899'
          ],
          borderWidth: 2,
          borderColor: '#111827'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: '#f9fafb', font: { family: 'Inter', size: 11 } }
          }
        }
      }
    });
  }

  // Stage Bar Chart
  const stageCanvas = document.getElementById('overviewStageChart') as HTMLCanvasElement | null;
  if (stageCanvas) {
    const labels = ['Ideation', 'Seed', 'Growth', 'Scale-up'];
    const data = labels.map(stage => stats.stageBreakdown[stage] || 0);

    new Chart(stageCanvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Number of Businesses',
          data,
          backgroundColor: 'rgba(6, 182, 212, 0.65)',
          borderColor: '#06b6d4',
          borderWidth: 1.5,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false }, ticks: { color: '#9ca3af' } },
          y: { grid: { color: 'rgba(255, 255, 255, 0.08)' }, ticks: { color: '#9ca3af', stepSize: 1 } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}
