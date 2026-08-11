import Chart from 'chart.js/auto';
import { TransformationMetrics } from '../types/transformation';

export function renderTransformationRadarCanvas(containerId: string): string {
  return `
    <div style="position: relative; width: 100%; height: 300px; display: flex; align-items: center; justify-content: center;">
      <canvas id="${containerId}"></canvas>
    </div>
  `;
}

export function initializeTransformationRadarChart(
  canvasId: string, 
  metrics: TransformationMetrics | null
): Chart | null {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) return null;

  const scores = metrics || {
    digitalization_score: 50,
    operational_efficiency: 50,
    market_expansion_score: 50,
    financial_health_score: 50,
    esg_sustainability_score: 50
  };

  return new Chart(canvas, {
    type: 'radar',
    data: {
      labels: [
        'Digitalization & Tech',
        'Operational Efficiency',
        'Market Expansion',
        'Financial Health',
        'ESG & Sustainability'
      ],
      datasets: [{
        label: 'Transformation Score',
        data: [
          scores.digitalization_score,
          scores.operational_efficiency,
          scores.market_expansion_score,
          scores.financial_health_score,
          scores.esg_sustainability_score
        ],
        backgroundColor: 'rgba(99, 102, 241, 0.25)',
        borderColor: '#6366f1',
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#ffffff',
        pointHoverBackgroundColor: '#ffffff',
        pointHoverBorderColor: '#6366f1',
        borderWidth: 2
      },
      {
        label: 'National Benchmark Target',
        data: [80, 80, 75, 85, 70],
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderColor: 'rgba(255, 255, 255, 0.25)',
        borderDash: [5, 5],
        borderWidth: 1.5,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: {
            color: 'rgba(255, 255, 255, 0.1)'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          },
          pointLabels: {
            color: '#9ca3af',
            font: {
              size: 11,
              family: 'Inter'
            }
          },
          ticks: {
            color: '#6b7280',
            backdropColor: 'transparent',
            stepSize: 20
          },
          suggestedMin: 0,
          suggestedMax: 100
        }
      },
      plugins: {
        legend: {
          labels: {
            color: '#f9fafb',
            font: {
              family: 'Inter',
              size: 12
            }
          }
        }
      }
    }
  });
}
