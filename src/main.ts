import { renderNavbar } from './components/navbar';
import { renderOverviewView, initOverviewCharts } from './views/overviewView';
import { renderDirectoryView } from './views/directoryView';
import { renderProfileDetailView } from './views/profileDetailView';
import { renderRegisterView } from './views/registerView';
import { initializeTransformationRadarChart } from './components/transformationRadar';

import { fetchAllSMEs, registerNewSME, updateSMEStatusAndStage } from './services/smeService';
import { fetchFollowUpLogs, addFollowUpLog, fetchTransformationMetrics, saveTransformationMetrics } from './services/followupService';
import { SMEProfile, SMEFilterCriteria, SMERegistrationPayload } from './types/sme';
import { FollowUpEntry } from './types/followup';
import { TransformationMetrics } from './types/transformation';

// App Global State
type NavTab = 'overview' | 'directory' | 'profile' | 'register';

let currentNav: NavTab = 'overview';
let selectedSMEId: string | null = null;

let smesList: SMEProfile[] = [];
let followupsList: FollowUpEntry[] = [];
let activeProfileMetrics: TransformationMetrics | null = null;

let filterCriteria: SMEFilterCriteria = {
  searchQuery: '',
  businessType: 'All',
  sector: 'All',
  stage: 'All',
  status: 'All',
  minScore: 0,
  sortBy: 'created_at',
  sortOrder: 'desc'
};

// DOM Container Elements
const navbarContainer = document.getElementById('navbar-container') as HTMLDivElement;
const viewContainer = document.getElementById('view-container') as HTMLDivElement;

// Modal Elements
const followupModal = document.getElementById('followup-modal') as HTMLDivElement;
const metricsModal = document.getElementById('metrics-modal') as HTMLDivElement;
const statusModal = document.getElementById('status-modal') as HTMLDivElement;

// Initialize Application
async function initApp() {
  await refreshData();
  renderApp();
}

async function refreshData() {
  smesList = await fetchAllSMEs();
  followupsList = await fetchFollowUpLogs();
}

// Render Master View & Router
async function renderApp() {
  navbarContainer.innerHTML = renderNavbar(currentNav);
  bindNavbarEvents();

  if (currentNav === 'overview') {
    viewContainer.innerHTML = renderOverviewView(smesList, followupsList);
    initOverviewCharts(smesList);
    bindOverviewEvents();
  } else if (currentNav === 'directory') {
    viewContainer.innerHTML = renderDirectoryView(smesList, filterCriteria);
    bindDirectoryEvents();
  } else if (currentNav === 'profile' && selectedSMEId) {
    const sme = smesList.find(s => s.id === selectedSMEId);
    if (sme) {
      const smeLogs = followupsList.filter(l => l.sme_id === selectedSMEId);
      activeProfileMetrics = await fetchTransformationMetrics(selectedSMEId);
      viewContainer.innerHTML = renderProfileDetailView(sme, smeLogs, activeProfileMetrics);
      initializeTransformationRadarChart('profileRadarCanvas', activeProfileMetrics);
      bindProfileEvents(sme);
    } else {
      currentNav = 'directory';
      renderApp();
    }
  } else if (currentNav === 'register') {
    viewContainer.innerHTML = renderRegisterView();
    bindRegisterEvents();
  }
}

// ----------------------------------------------------
// EVENT HANDLERS & NAVIGATION BINDINGS
// ----------------------------------------------------

function bindNavbarEvents() {
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = (e.currentTarget as HTMLElement).getAttribute('data-nav') as NavTab;
      if (target) {
        currentNav = target;
        renderApp();
      }
    });
  });
}

function bindOverviewEvents() {
  document.getElementById('overview-register-btn')?.addEventListener('click', () => {
    currentNav = 'register';
    renderApp();
  });

  document.getElementById('overview-directory-btn')?.addEventListener('click', () => {
    currentNav = 'directory';
    renderApp();
  });

  document.getElementById('view-all-logs-btn')?.addEventListener('click', () => {
    currentNav = 'directory';
    renderApp();
  });
}

function bindDirectoryEvents() {
  document.getElementById('directory-register-btn')?.addEventListener('click', () => {
    currentNav = 'register';
    renderApp();
  });

  // Filter input listeners
  const searchInput = document.getElementById('filter-search') as HTMLInputElement;
  searchInput?.addEventListener('input', (e) => {
    filterCriteria.searchQuery = (e.target as HTMLInputElement).value;
    renderApp();
  });

  document.getElementById('filter-type')?.addEventListener('change', (e) => {
    filterCriteria.businessType = (e.target as HTMLSelectElement).value as any;
    renderApp();
  });

  document.getElementById('filter-sector')?.addEventListener('change', (e) => {
    filterCriteria.sector = (e.target as HTMLSelectElement).value;
    renderApp();
  });

  document.getElementById('filter-stage')?.addEventListener('change', (e) => {
    filterCriteria.stage = (e.target as HTMLSelectElement).value as any;
    renderApp();
  });

  document.getElementById('filter-status')?.addEventListener('change', (e) => {
    filterCriteria.status = (e.target as HTMLSelectElement).value as any;
    renderApp();
  });

  document.getElementById('filter-sort')?.addEventListener('change', (e) => {
    filterCriteria.sortBy = (e.target as HTMLSelectElement).value as any;
    renderApp();
  });

  const resetAction = () => {
    filterCriteria = {
      searchQuery: '',
      businessType: 'All',
      sector: 'All',
      stage: 'All',
      status: 'All',
      minScore: 0,
      sortBy: 'created_at',
      sortOrder: 'desc'
    };
    renderApp();
  };

  document.getElementById('reset-filters-btn')?.addEventListener('click', resetAction);
  document.getElementById('empty-reset-btn')?.addEventListener('click', resetAction);

  // Card view profile buttons
  document.querySelectorAll('[data-sme-id]').forEach(card => {
    card.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLElement).getAttribute('data-sme-id');
      if (id) {
        selectedSMEId = id;
        currentNav = 'profile';
        renderApp();
      }
    });
  });
}

function bindProfileEvents(sme: SMEProfile) {
  document.getElementById('back-to-directory-btn')?.addEventListener('click', () => {
    currentNav = 'directory';
    renderApp();
  });

  // Open Log Modal
  const openLogModal = () => {
    (document.getElementById('modal-sme-id') as HTMLInputElement).value = sme.id;
    followupModal.classList.add('active');
  };

  document.getElementById('open-log-modal-btn')?.addEventListener('click', openLogModal);
  document.getElementById('inline-log-btn')?.addEventListener('click', openLogModal);

  // Open Status Modal
  document.getElementById('open-status-modal-btn')?.addEventListener('click', () => {
    (document.getElementById('status-sme-id') as HTMLInputElement).value = sme.id;
    (document.getElementById('select-status') as HTMLSelectElement).value = sme.status;
    (document.getElementById('select-stage') as HTMLSelectElement).value = sme.stage;
    statusModal.classList.add('active');
  });

  // Open Metrics Modal
  document.getElementById('edit-metrics-btn')?.addEventListener('click', () => {
    (document.getElementById('metrics-sme-id') as HTMLInputElement).value = sme.id;
    const scores = activeProfileMetrics || {
      digitalization_score: sme.digital_maturity_score || 50,
      operational_efficiency: 55,
      market_expansion_score: 50,
      financial_health_score: 60,
      esg_sustainability_score: 45
    };

    setSlider('range-digital', 'val-digital', scores.digitalization_score);
    setSlider('range-ops', 'val-ops', scores.operational_efficiency);
    setSlider('range-market', 'val-market', scores.market_expansion_score);
    setSlider('range-financial', 'val-financial', scores.financial_health_score);
    setSlider('range-esg', 'val-esg', scores.esg_sustainability_score);

    metricsModal.classList.add('active');
  });
}

function setSlider(rangeId: string, valId: string, value: number) {
  const range = document.getElementById(rangeId) as HTMLInputElement;
  const label = document.getElementById(valId) as HTMLElement;
  if (range && label) {
    range.value = value.toString();
    label.innerText = `${value}%`;
  }
}

function bindRegisterEvents() {
  const digitalRange = document.getElementById('digital-range-input') as HTMLInputElement;
  const rangeValLabel = document.getElementById('range-value-label') as HTMLElement;

  digitalRange?.addEventListener('input', (e) => {
    if (rangeValLabel) {
      rangeValLabel.innerText = `Selected: ${(e.target as HTMLInputElement).value}%`;
    }
  });

  document.getElementById('cancel-register-btn')?.addEventListener('click', () => {
    currentNav = 'directory';
    renderApp();
  });

  const form = document.getElementById('sme-registration-form') as HTMLFormElement;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);

    const payload: SMERegistrationPayload = {
      company_name: formData.get('company_name') as string,
      business_type: formData.get('business_type') as any,
      sector: formData.get('sector') as string,
      stage: formData.get('stage') as any,
      founder_name: formData.get('founder_name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      location: formData.get('location') as string,
      revenue_annual: Number(formData.get('revenue_annual')),
      employee_count: Number(formData.get('employee_count')),
      digital_maturity_score: Number(formData.get('digital_maturity_score'))
    };

    const newSME = await registerNewSME(payload);
    await refreshData();
    selectedSMEId = newSME.id;
    currentNav = 'profile';
    renderApp();
  });
}

// ----------------------------------------------------
// MODAL DIALOG EVENT LISTENERS & FORMS SUBMIT
// ----------------------------------------------------

// Close buttons
document.getElementById('close-followup-modal')?.addEventListener('click', () => followupModal.classList.remove('active'));
document.getElementById('cancel-followup-btn')?.addEventListener('click', () => followupModal.classList.remove('active'));

document.getElementById('close-metrics-modal')?.addEventListener('click', () => metricsModal.classList.remove('active'));
document.getElementById('cancel-metrics-btn')?.addEventListener('click', () => metricsModal.classList.remove('active'));

document.getElementById('close-status-modal')?.addEventListener('click', () => statusModal.classList.remove('active'));
document.getElementById('cancel-status-btn')?.addEventListener('click', () => statusModal.classList.remove('active'));

// Followup Form Submit
document.getElementById('followup-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const smeId = (document.getElementById('modal-sme-id') as HTMLInputElement).value;
  const officerName = (document.getElementById('modal-officer-name') as HTMLInputElement).value;
  const interactionType = (document.getElementById('modal-interaction-type') as HTMLSelectElement).value as any;
  const status = (document.getElementById('modal-action-status') as HTMLSelectElement).value as any;
  const notes = (document.getElementById('modal-notes') as HTMLTextAreaElement).value;
  const actionItemsRaw = (document.getElementById('modal-action-items') as HTMLInputElement).value;

  const action_items = actionItemsRaw ? actionItemsRaw.split(',').map(s => s.trim()).filter(Boolean) : [];

  await addFollowUpLog({
    sme_id: smeId,
    officer_name: officerName,
    interaction_type: interactionType,
    notes,
    action_items,
    status
  });

  followupModal.classList.remove('active');
  await refreshData();
  renderApp();
});

// Slider updates inside Metrics modal
['digital', 'ops', 'market', 'financial', 'esg'].forEach(key => {
  const range = document.getElementById(`range-${key}`) as HTMLInputElement;
  const val = document.getElementById(`val-${key}`) as HTMLElement;
  range?.addEventListener('input', () => {
    if (val) val.innerText = `${range.value}%`;
  });
});

// Metrics Form Submit
document.getElementById('metrics-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const smeId = (document.getElementById('metrics-sme-id') as HTMLInputElement).value;

  const input = {
    sme_id: smeId,
    digitalization_score: Number((document.getElementById('range-digital') as HTMLInputElement).value),
    operational_efficiency: Number((document.getElementById('range-ops') as HTMLInputElement).value),
    market_expansion_score: Number((document.getElementById('range-market') as HTMLInputElement).value),
    financial_health_score: Number((document.getElementById('range-financial') as HTMLInputElement).value),
    esg_sustainability_score: Number((document.getElementById('range-esg') as HTMLInputElement).value)
  };

  await saveTransformationMetrics(input);
  metricsModal.classList.remove('active');
  await refreshData();
  renderApp();
});

// Status Form Submit
document.getElementById('status-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const smeId = (document.getElementById('status-sme-id') as HTMLInputElement).value;
  const status = (document.getElementById('select-status') as HTMLSelectElement).value as any;
  const stage = (document.getElementById('select-stage') as HTMLSelectElement).value as any;

  await updateSMEStatusAndStage(smeId, status, stage);
  statusModal.classList.remove('active');
  await refreshData();
  renderApp();
});

// Kickoff
initApp();
