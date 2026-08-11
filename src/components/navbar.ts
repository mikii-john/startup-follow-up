import { isSupabaseConfigured } from '../lib/supabase';

export function renderNavbar(activeTab: string): string {
  const dbStatusBadge = isSupabaseConfigured
    ? `<span class="badge badge-success flex items-center gap-2"><span class="pulse-dot"></span> Supabase Connected</span>`
    : `<span class="badge badge-warning flex items-center gap-2" title="Operating with in-memory & LocalStorage database. Configure .env with Supabase keys to connect live DB."><span class="pulse-dot"></span> Supabase (Local Mode)</span>`;

  return `
    <nav class="glass-navbar">
      <div class="max-w-7xl margin-auto flex items-center justify-between" style="max-width: 1440px; margin: 0 auto;">
        <div class="flex items-center gap-3">
          <div style="width: 40px; height: 40px; border-radius: 10px; background: var(--gradient-primary); display: flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-family: var(--font-family-heading); font-size: 1.2rem; box-shadow: var(--shadow-glow);">
            TS
          </div>
          <div>
            <div style="font-family: var(--font-family-heading); font-weight: 800; font-size: 1.15rem; letter-spacing: -0.02em;" class="flex items-center gap-2">
              TransForm <span class="text-gradient">SME & Startups</span>
            </div>
            <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 500;">Registration, Follow-Up & Growth Monitoring</div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button class="glass-tab ${activeTab === 'overview' ? 'active' : ''}" data-nav="overview">
            📊 Analytics & Dashboard
          </button>
          <button class="glass-tab ${activeTab === 'directory' ? 'active' : ''}" data-nav="directory">
            🏢 Startups & SMEs Directory
          </button>
          <button class="glass-tab ${activeTab === 'register' ? 'active' : ''}" data-nav="register">
            ➕ Register Business
          </button>
        </div>

        <div class="flex items-center gap-3">
          ${dbStatusBadge}
        </div>
      </div>
    </nav>
  `;
}
