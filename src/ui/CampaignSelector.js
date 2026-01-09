export class CampaignSelector {
  constructor(api, onSelect) {
    this.api = api;
    this.onSelect = onSelect;
    this.container = document.getElementById('ui-container');
    this.currentCampaign = null;
    this.render();
  }

  async render() {
    const selector = document.createElement('div');
    selector.className = 'campaign-selector glass-panel';
    selector.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      padding: 3rem;
      pointer-events: auto;
      text-align: center;
      min-width: 440px;
      max-width: 520px;
      border-radius: 20px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
    `;

    selector.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <div style="width: 72px; height: 72px; margin: 0 auto 1.5rem; background: linear-gradient(135deg, #eff6ff, #dbeafe); border-radius: 20px; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.1);">
          🌍
        </div>
        <h2 style="margin: 0 0 0.75rem 0; font-size: 1.85rem; font-weight: 800; color: #0f172a; letter-spacing: -0.025em;">Keyword Universe</h2>
        <p style="margin: 0; color: #64748b; font-size: 1rem; line-height: 1.5;">Select an SEO campaign to launch your <br/>interactive 3D planetary visualization.</p>
      </div>
      <div id="campaign-list" style="margin: 1.5rem 0; max-height: 420px; overflow-y: auto; padding: 4px;">
        <div style="display: flex; align-items: center; justify-content: center; padding: 3rem; color: #94a3b8;">
          <div style="animation: spin 1s linear infinite; width: 28px; height: 28px; border: 3px solid #e2e8f0; border-top-color: #2563eb; border-radius: 50%; margin-right: 16px;"></div>
          Loading campaigns...
        </div>
      </div>
    `;

    this.container.appendChild(selector);
    this.selectorElement = selector;

    const campaigns = await this.api.fetchCampaigns();
    const list = selector.querySelector('#campaign-list');

    if (campaigns.length === 0) {
      list.innerHTML = '<p style="color: #ef4444; padding: 2rem; font-weight: 500;">No campaigns found or API error.</p>';
      return;
    }

    list.innerHTML = '';
    campaigns.forEach((campaign, index) => {
      const btn = document.createElement('button');
      btn.className = 'campaign-btn';
      btn.innerHTML = `
        <div style="flex: 1; text-align: left;">
          <div style="font-weight: 700; font-size: 1.1rem; color: #1e293b; margin-bottom: 4px;">${campaign.website}</div>
          <div style="font-size: 0.9rem; color: #64748b; font-weight: 500;">${campaign.keywords || '---'} keywords</div>
        </div>
        <div class="arrow-indicator" style="background: #f1f5f9; width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #2563eb; font-weight: 800; transition: all 0.2s;">
          →
        </div>
      `;
      btn.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 1.15rem 1.5rem;
        margin-bottom: 1rem;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 20px;
        color: #1e293b;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.08}s both;
      `;
      btn.onmouseover = () => {
        btn.style.borderColor = '#2563eb';
        btn.style.boxShadow = '0 10px 15px -3px rgba(37, 99, 235, 0.1), 0 4px 6px -2px rgba(37, 99, 235, 0.05)';
        btn.style.transform = 'translateY(-2px)';
        const arrow = btn.querySelector('.arrow-indicator');
        if (arrow) {
          arrow.style.backgroundColor = '#2563eb';
          arrow.style.color = '#ffffff';
        }
      };
      btn.onmouseout = () => {
        btn.style.borderColor = '#e2e8f0';
        btn.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
        btn.style.transform = 'translateY(0)';
        const arrow = btn.querySelector('.arrow-indicator');
        if (arrow) {
          arrow.style.backgroundColor = '#f1f5f9';
          arrow.style.color = '#2563eb';
        }
      };
      btn.onclick = () => {
        this.currentCampaign = campaign;
        this.selectorElement.style.opacity = '0';
        this.selectorElement.style.transform = 'translate(-50%, -50%) scale(0.95)';
        setTimeout(() => {
          this.selectorElement.style.display = 'none';
          this.showChangeCampaignButton();
          this.onSelect(campaign);
        }, 400);
      };
      list.appendChild(btn);
    });

    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(15px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  showChangeCampaignButton() {
    if (this.changeCampaignBtn) return;

    this.changeCampaignBtn = document.createElement('button');
    this.changeCampaignBtn.innerHTML = '<span style="margin-right:8px">🌏</span> Change Campaign';
    this.changeCampaignBtn.style.cssText = `
      position: absolute;
      top: 2rem;
      left: 2rem;
      padding: 0.85rem 1.75rem;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      color: #0f172a;
      cursor: pointer;
      font-size: 0.95rem;
      font-weight: 700;
      pointer-events: auto;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      display: flex;
      align-items: center;
    `;
    this.changeCampaignBtn.onmouseover = () => {
      this.changeCampaignBtn.style.transform = 'translateY(-2px)';
      this.changeCampaignBtn.style.borderColor = '#2563eb';
      this.changeCampaignBtn.style.boxShadow = '0 10px 15px -3px rgba(37, 99, 235, 0.1), 0 4px 6px -2px rgba(37, 99, 235, 0.05)';
    };
    this.changeCampaignBtn.onmouseout = () => {
      this.changeCampaignBtn.style.transform = 'translateY(0)';
      this.changeCampaignBtn.style.borderColor = '#e2e8f0';
      this.changeCampaignBtn.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
    };
    this.changeCampaignBtn.onclick = () => {
      this.selectorElement.style.display = 'block';
      this.selectorElement.style.opacity = '0';
      this.selectorElement.style.transform = 'translate(-50%, -50%) scale(0.95)';
      setTimeout(() => {
        this.selectorElement.style.opacity = '1';
        this.selectorElement.style.transform = 'translate(-50%, -50%) scale(1)';
      }, 10);
    };

    this.container.appendChild(this.changeCampaignBtn);
  }
}
