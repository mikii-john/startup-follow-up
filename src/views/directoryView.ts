import { SMEProfile, SMEFilterCriteria } from '../types/sme';
import { renderSMECard } from '../components/smeCard';
import { filterSMEs } from '../services/smeService';

export function renderDirectoryView(smes: SMEProfile[], criteria: SMEFilterCriteria): string {
  const filtered = filterSMEs(smes, criteria);

  return `
    <div class="flex flex-col gap-6">
      <!-- Header Bar -->
      <div class="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 style="font-size: 1.8rem;">Startups & SMEs Directory</h2>
          <div style="font-size: 0.85rem; color: var(--text-secondary);">
            Showing ${filtered.length} of ${smes.length} registered enterprises
          </div>
        </div>
        <button class="btn btn-primary" id="directory-register-btn">
          ➕ Register New Enterprise
        </button>
      </div>

      <!-- Filter Controls Panel -->
      <div class="glass-card" style="padding: 1.25rem;">
        <div class="grid grid-cols-4 gap-4" style="margin-bottom: 1rem;">
          <!-- Search input -->
          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label">🔍 Search Enterprise / UID / Founder</label>
            <input type="text" class="form-control" id="filter-search" placeholder="Type name, UID code, location..." value="${criteria.searchQuery}" />
          </div>

          <!-- Type filter -->
          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label">Business Type</label>
            <select class="form-select" id="filter-type">
              <option value="All" ${criteria.businessType === 'All' ? 'selected' : ''}>All Types (Startups & SMEs)</option>
              <option value="Startup" ${criteria.businessType === 'Startup' ? 'selected' : ''}>Startups Only</option>
              <option value="SME" ${criteria.businessType === 'SME' ? 'selected' : ''}>SMEs Only</option>
            </select>
          </div>

          <!-- Sector filter -->
          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label">Sector</label>
            <select class="form-select" id="filter-sector">
              <option value="All" ${criteria.sector === 'All' ? 'selected' : ''}>All Sectors</option>
              <option value="Fintech" ${criteria.sector === 'Fintech' ? 'selected' : ''}>Fintech</option>
              <option value="Agritech" ${criteria.sector === 'Agritech' ? 'selected' : ''}>Agritech</option>
              <option value="Manufacturing" ${criteria.sector === 'Manufacturing' ? 'selected' : ''}>Manufacturing</option>
              <option value="E-commerce" ${criteria.sector === 'E-commerce' ? 'selected' : ''}>E-commerce</option>
              <option value="CleanTech" ${criteria.sector === 'CleanTech' ? 'selected' : ''}>CleanTech</option>
              <option value="Healthcare" ${criteria.sector === 'Healthcare' ? 'selected' : ''}>Healthcare</option>
              <option value="Logistics" ${criteria.sector === 'Logistics' ? 'selected' : ''}>Logistics</option>
              <option value="EdTech" ${criteria.sector === 'EdTech' ? 'selected' : ''}>EdTech</option>
            </select>
          </div>

          <!-- Stage filter -->
          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label">Growth Stage</label>
            <select class="form-select" id="filter-stage">
              <option value="All" ${criteria.stage === 'All' ? 'selected' : ''}>All Stages</option>
              <option value="Ideation" ${criteria.stage === 'Ideation' ? 'selected' : ''}>Ideation</option>
              <option value="Seed" ${criteria.stage === 'Seed' ? 'selected' : ''}>Seed</option>
              <option value="Growth" ${criteria.stage === 'Growth' ? 'selected' : ''}>Growth</option>
              <option value="Scale-up" ${criteria.stage === 'Scale-up' ? 'selected' : ''}>Scale-up</option>
            </select>
          </div>
        </div>

        <div class="flex items-center justify-between gap-4 flex-wrap" style="border-top: 1px solid var(--border-color); padding-top: 0.85rem;">
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2" style="font-size: 0.85rem; color: var(--text-secondary);">
              <span>Transformation Status:</span>
              <select class="form-select" id="filter-status" style="width: auto; padding: 0.35rem 0.75rem; font-size: 0.8rem;">
                <option value="All" ${criteria.status === 'All' ? 'selected' : ''}>All Statuses</option>
                <option value="Submitted" ${criteria.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
                <option value="Verified" ${criteria.status === 'Verified' ? 'selected' : ''}>Verified</option>
                <option value="In-Transformation" ${criteria.status === 'In-Transformation' ? 'selected' : ''}>In-Transformation</option>
                <option value="Graduated" ${criteria.status === 'Graduated' ? 'selected' : ''}>Graduated</option>
              </select>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <div style="font-size: 0.85rem; color: var(--text-secondary);">Sort By:</div>
            <select class="form-select" id="filter-sort" style="width: auto; padding: 0.35rem 0.75rem; font-size: 0.8rem;">
              <option value="created_at" ${criteria.sortBy === 'created_at' ? 'selected' : ''}>Date Registered (Newest)</option>
              <option value="transformation_index" ${criteria.sortBy === 'transformation_index' ? 'selected' : ''}>Transformation Index (Highest)</option>
              <option value="revenue_annual" ${criteria.sortBy === 'revenue_annual' ? 'selected' : ''}>Annual Revenue</option>
              <option value="company_name" ${criteria.sortBy === 'company_name' ? 'selected' : ''}>Company Name (A-Z)</option>
            </select>
            <button class="btn btn-secondary btn-sm" id="reset-filters-btn">Reset Filters</button>
          </div>
        </div>
      </div>

      <!-- Business Cards Grid -->
      ${filtered.length > 0
        ? `<div class="grid grid-cols-3 gap-6">${filtered.map(sme => renderSMECard(sme)).join('')}</div>`
        : `
          <div class="glass-card" style="padding: 3rem; text-align: center;">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
            <h3>No Enterprises Matched Your Filter Criteria</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Try clearing your search query or adjusting sector and stage dropdown filters.</p>
            <button class="btn btn-secondary" id="empty-reset-btn">Reset All Filters</button>
          </div>
        `
      }
    </div>
  `;
}
