export class KeywordInfoPanel {
  constructor() {
    this.container = document.getElementById('ui-container');
    this.panel = null;
    this.setupListeners();
  }

  setupListeners() {
    window.addEventListener('keyword-hover', (e) => this.show(e.detail.keyword));
    window.addEventListener('keyword-unhover', () => this.hide());
  }

  show(keyword) {
    if (!this.panel) {
      this.panel = document.createElement('div');
      this.panel.className = 'keyword-info glass-panel';
      this.panel.style.cssText = `
        position: absolute;
        bottom: 310px;
        right: 2rem;
        padding: 0;
        width: 360px;
        pointer-events: auto;
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        overflow: hidden;
        border-radius: 20px;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
      `;
      this.container.appendChild(this.panel);
    }

    const opportunityColor = this.getOpportunityColor(keyword.opportunity?.score || 0);
    const difficultyText = keyword.opportunity?.difficulty_top_10 || 'N/A';

    this.panel.innerHTML = `
      <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 1.75rem; color: white; position: relative; overflow: hidden;">
        <div style="position: absolute; top: -20px; right: -20px; width: 100px; height: 100px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
        <h3 style="margin: 0 0 0.5rem 0; font-size: 1.35rem; font-weight: 800; line-height: 1.2; letter-spacing: -0.01em;">${keyword.keyword}</h3>
        <div style="font-size: 0.85rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.8;">Keyword Intelligence</div>
      </div>
      
      <div style="padding: 1.75rem; background: #ffffff;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.75rem;">
          <div>
            <div style="color: #64748b; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">Search Volume</div>
            <div style="font-weight: 800; font-size: 1.4rem; color: #2563eb;">${keyword.search_data?.search_volume?.toLocaleString() || 'N/A'}</div>
          </div>
          <div>
            <div style="color: #64748b; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">Difficulty</div>
            <div style="font-weight: 800; font-size: 1.4rem; color: #d97706; text-transform: capitalize;">${difficultyText}</div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.75rem;">
          <div>
            <div style="color: #64748b; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">Desktop Rank</div>
            <div style="font-weight: 800; font-size: 1.4rem; color: #0f172a;">#${keyword.ranking_data?.desktop?.rank || '---'}</div>
          </div>
          <div>
            <div style="color: #64748b; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">Opportunity</div>
            <div style="font-weight: 800; font-size: 1.4rem; color: ${opportunityColor};">${keyword.opportunity?.score || 0}/10</div>
          </div>
        </div>

        <div style="padding-top: 1.25rem; border-top: 1px solid #f1f5f9;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <span style="color: #64748b; font-size: 0.9rem; font-weight: 600;">Search Intent</span>
            <span style="color: #4338ca; font-weight: 700; font-size: 0.85rem; text-transform: uppercase; background: #eef2ff; padding: 6px 14px; border-radius: 10px; border: 1px solid #e0e7ff;">${keyword.search_intent || 'n/a'}</span>
          </div>
        </div>
      </div>
    `;

    this.panel.style.opacity = '1';
    this.panel.style.transform = 'translateY(0)';
  }

  getOpportunityColor(score) {
    if (score >= 8) return '#059669'; // Deeper Green
    if (score >= 5) return '#d97706'; // Deeper Amber
    return '#dc2626'; // Deeper Red
  }

  hide() {
    if (this.panel) {
      this.panel.style.opacity = '0';
      this.panel.style.transform = 'translateX(30px)';
    }
  }
}
