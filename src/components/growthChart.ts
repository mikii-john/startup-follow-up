import Chart from 'chart.js/auto';
import { GrowthCheckpoint, GrowthComparisonItem, CheckpointInterval } from '../types/growth';


let trajectoryChartInstance: Chart | null = null;
let comparisonChartInstance: Chart | null = null;

export function renderGrowthTrajectoryCanvas(canvasId: string = 'growthTrajectoryCanvas'): string {
  return `
    <div style="position: relative; height: 320px; width: 100%;">
      <canvas id="${canvasId}"></canvas>
    </div>
  `;
}

export function initializeGrowthTrajectoryChart(
  canvasId: string,
  checkpoints: GrowthCheckpoint[]
): void {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) return;

  if (trajectoryChartInstance) {
    trajectoryChartInstance.destroy();
    trajectoryChartInstance = null;
  }

  if (!checkpoints || checkpoints.length === 0) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText('No checkpoint data available to display trajectory graph', canvas.width / 2, canvas.height / 2);
    }
    return;
  }

  const sorted = [...checkpoints].sort((a, b) => new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime());
  const labels = sorted.map(c => c.interval_mark);
  const revenues = sorted.map(c => c.revenue_annual);
  const employees = sorted.map(c => c.employee_count);
  const customers = sorted.map(c => c.customer_count);
  const levels = sorted.map(c => c.level_number);

  trajectoryChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          type: 'line',
          label: 'Annual Revenue ($)',
          data: revenues,
          borderColor: '#34d399',
          backgroundColor: 'rgba(52, 211, 153, 0.15)',
          borderWidth: 3,
          tension: 0.3,
          fill: true,
          yAxisID: 'y'
        },
        {
          type: 'bar',
          label: 'Employees Count',
          data: employees,
          backgroundColor: 'rgba(99, 102, 241, 0.7)',
          borderColor: '#6366f1',
          borderWidth: 1,
          borderRadius: 4,
          yAxisID: 'y1'
        },
        {
          type: 'line',
          label: 'Client Count',
          data: customers,
          borderColor: '#38bdf8',
          borderWidth: 2,
          borderDash: [5, 5],
          pointRadius: 4,
          pointBackgroundColor: '#38bdf8',
          yAxisID: 'y1'
        },
        {
          type: 'line',
          label: 'Growth Level (1-5)',
          data: levels,
          borderColor: '#f59e0b',
          borderWidth: 2,
          pointRadius: 6,
          pointStyle: 'rectRot',
          pointBackgroundColor: '#f59e0b',
          yAxisID: 'y2'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: '#94a3b8',
            font: { family: 'Inter, sans-serif', size: 12 }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          titleColor: '#f8fafc',
          bodyColor: '#cbd5e1',
          borderColor: '#334155',
          borderWidth: 1,
          callbacks: {
            label: function (context) {
              let label = context.dataset.label || '';
              if (label) label += ': ';
              if (context.dataset.yAxisID === 'y') {
                label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(context.raw));
              } else {
                label += context.raw;
              }
              return label;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#94a3b8' }
        },
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: {
            color: '#34d399',
            callback: value => '$' + (Number(value) / 1000).toFixed(0) + 'k'
          },
          title: { display: true, text: 'Revenue ($)', color: '#34d399' }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          grid: { drawOnChartArea: false },
          ticks: { color: '#6366f1' },
          title: { display: true, text: 'Employees / Clients', color: '#6366f1' }
        },
        y2: {
          type: 'linear',
          display: false,
          min: 0,
          max: 6
        }
      }
    }
  });
}

export function renderComparisonChartCanvas(canvasId: string = 'comparisonChartCanvas'): string {
  return `
    <div style="position: relative; height: 380px; width: 100%;">
      <canvas id="${canvasId}"></canvas>
    </div>
  `;
}

export function initializeComparisonChart(
  canvasId: string,
  comparisonItems: GrowthComparisonItem[],
  metricType: 'revenue' | 'employees' | 'level' = 'revenue'
): void {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) return;

  if (comparisonChartInstance) {
    comparisonChartInstance.destroy();
    comparisonChartInstance = null;
  }

  if (!comparisonItems || comparisonItems.length === 0) {
    return;
  }

  // Predefined vivid palette for multiple organizations
  const palette = [
    { border: '#6366f1', bg: 'rgba(99, 102, 241, 0.2)' },
    { border: '#34d399', bg: 'rgba(52, 211, 153, 0.2)' },
    { border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.2)' },
    { border: '#ec4899', bg: 'rgba(236, 72, 153, 0.2)' },
    { border: '#38bdf8', bg: 'rgba(56, 189, 248, 0.2)' }
  ];

  const intervals: CheckpointInterval[] = ['Baseline', '6-Month', '1-Year', '2-Year', '3-Year'];

  const datasets = comparisonItems.map((item, idx) => {
    const color = palette[idx % palette.length];
    const dataPoints = intervals.map(interval => {
      const match = item.checkpoints.find(c => c.interval_mark === interval);
      if (!match) return null;
      if (metricType === 'revenue') return match.revenue_annual;
      if (metricType === 'employees') return match.employee_count;
      return match.level_number;
    });

    return {
      label: item.sme.company_name,
      data: dataPoints,
      borderColor: color.border,
      backgroundColor: color.bg,
      borderWidth: 3,
      tension: 0.3,
      spanGaps: true,
      pointRadius: 5,
      pointHoverRadius: 8
    };
  });

  comparisonChartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      labels: intervals,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#94a3b8', font: { family: 'Inter, sans-serif', size: 12 } }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          borderColor: '#334155',
          borderWidth: 1,
          callbacks: {
            label: function (context) {
              let label = context.dataset.label || '';
              if (label) label += ': ';
              if (metricType === 'revenue' && context.raw !== null) {
                label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(context.raw));
              } else if (metricType === 'level' && context.raw !== null) {
                label += `Level ${context.raw}`;
              } else {
                label += context.raw !== null ? context.raw : 'N/A';
              }
              return label;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#94a3b8' }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: {
            color: '#94a3b8',
            callback: value => {
              if (metricType === 'revenue') {
                return '$' + (Number(value) / 1000).toFixed(0) + 'k';
              }
              if (metricType === 'level') {
                return 'L' + value;
              }
              return value;
            }
          }
        }
      }
    }
  });
}
