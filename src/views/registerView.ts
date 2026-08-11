export function renderRegisterView(): string {
  return `
    <div class="max-w-4xl" style="max-width: 800px; margin: 0 auto;">
      <div class="glass-card" style="padding: 2.5rem;">
        <div style="margin-bottom: 2rem; text-align: center;">
          <span class="badge badge-startup" style="margin-bottom: 0.5rem;">ONLINE REGISTRATION PORTAL</span>
          <h2 style="font-size: 2rem;" class="text-gradient">Startup & SME Official Registration</h2>
          <p style="color: var(--text-secondary); font-size: 0.95rem; margin-top: 0.25rem;">
            Register your enterprise into the National Transformation & Growth Monitoring Network
          </p>
        </div>

        <form id="sme-registration-form">
          <div class="grid grid-cols-2 gap-4">
            <!-- Company Name -->
            <div class="form-group" style="grid-column: span 2;">
              <label class="form-label">Official Business / Enterprise Name *</label>
              <input type="text" class="form-control" name="company_name" placeholder="e.g. Apex BioTech Solutions Ltd." required />
            </div>

            <!-- Business Type -->
            <div class="form-group">
              <label class="form-label">Classification Category *</label>
              <select class="form-select" name="business_type" required>
                <option value="Startup">Startup (Innovative / Tech-enabled)</option>
                <option value="SME">Small & Medium Enterprise (SME)</option>
              </select>
            </div>

            <!-- Sector -->
            <div class="form-group">
              <label class="form-label">Industry Sector *</label>
              <select class="form-select" name="sector" required>
                <option value="Fintech">Fintech & Digital Payments</option>
                <option value="Agritech">Agritech & Food Security</option>
                <option value="Manufacturing">Advanced Manufacturing</option>
                <option value="E-commerce">E-commerce & Retail Tech</option>
                <option value="CleanTech">CleanTech & Renewable Energy</option>
                <option value="Healthcare">Healthcare & BioTech</option>
                <option value="Logistics">Smart Supply Chain & Logistics</option>
                <option value="EdTech">EdTech & Skill Tech</option>
              </select>
            </div>

            <!-- Growth Stage -->
            <div class="form-group">
              <label class="form-label">Current Development Stage *</label>
              <select class="form-select" name="stage" required>
                <option value="Ideation">Ideation / Prototype Validation</option>
                <option value="Seed">Seed / Early Commercialization</option>
                <option value="Growth">Growth / Scaling Revenue</option>
                <option value="Scale-up">Scale-up / National Expansion</option>
              </select>
            </div>

            <!-- Founder Name -->
            <div class="form-group">
              <label class="form-label">Lead Founder / CEO Name *</label>
              <input type="text" class="form-control" name="founder_name" placeholder="e.g. Dr. Jane Doe" required />
            </div>

            <!-- Email -->
            <div class="form-group">
              <label class="form-label">Official Email Address *</label>
              <input type="email" class="form-control" name="email" placeholder="contact@company.com" required />
            </div>

            <!-- Phone -->
            <div class="form-group">
              <label class="form-label">Phone Contact Number</label>
              <input type="tel" class="form-control" name="phone" placeholder="+1 (555) 000-0000" />
            </div>

            <!-- Location -->
            <div class="form-group" style="grid-column: span 2;">
              <label class="form-label">Primary HQ Location / District *</label>
              <input type="text" class="form-control" name="location" placeholder="e.g. Innovation Technology Park, Block B" required />
            </div>

            <!-- Revenue Annual -->
            <div class="form-group">
              <label class="form-label">Estimated Annual Revenue (USD) *</label>
              <input type="number" class="form-control" name="revenue_annual" placeholder="e.g. 250000" min="0" required />
            </div>

            <!-- Employees -->
            <div class="form-group">
              <label class="form-label">Total Employee Count *</label>
              <input type="number" class="form-control" name="employee_count" placeholder="e.g. 12" min="1" required />
            </div>

            <!-- Digital Maturity Self-Assessment -->
            <div class="form-group" style="grid-column: span 2;">
              <label class="form-label">Self-Assessed Digitalization Level (0 - 100%)</label>
              <input type="range" class="form-control" name="digital_maturity_score" min="10" max="100" value="60" id="digital-range-input" style="accent-color: var(--accent-primary);" />
              <div class="flex justify-between" style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">
                <span>Basic Automation (10%)</span>
                <span id="range-value-label" style="color: var(--accent-secondary); font-weight: 700;">Selected: 60%</span>
                <span>Fully AI & Cloud Digitalized (100%)</span>
              </div>
            </div>
          </div>

          <div style="border-top: 1px solid var(--border-color); padding-top: 1.5rem; margin-top: 1rem;" class="flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" id="cancel-register-btn">Cancel</button>
            <button type="submit" class="btn btn-primary">
              🚀 Submit Enterprise Registration
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}
