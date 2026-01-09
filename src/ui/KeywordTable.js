export class KeywordTable {
    constructor(containerId, onKeywordClick) {
        this.container = document.getElementById(containerId);
        this.onKeywordClick = onKeywordClick;
        this.keywords = [];
        this.wrapper = null;
    }

    render(keywords) {
        this.keywords = keywords;

        if (!this.wrapper) {
            this.wrapper = document.createElement('div');
            this.wrapper.className = 'keyword-table-wrapper glass-panel';
            this.wrapper.style.cssText = `
                position: absolute;
                bottom: 2rem;
                left: 50%;
                transform: translateX(-50%);
                width: calc(100% - 410px);
                max-width: 1200px;
                max-height: 250px;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                pointer-events: auto;
                background: rgba(255, 255, 255, 0.9);
                backdrop-filter: blur(16px);
                box-shadow: 0 20px 50px -12px rgba(0, 0, 0, 0.1);
                border: 1px solid #e2e8f0;
                border-radius: 20px;
                z-index: 5;
            `;
            this.container.appendChild(this.wrapper);
        }

        this.wrapper.innerHTML = `
            <div style="padding: 1rem 1.5rem; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; background: #fff; position: sticky; top: 0; z-index: 2;">
                <h3 style="margin: 0; font-size: 1rem; font-weight: 800; color: #0f172a; display: flex; align-items: center;">
                    <span style="margin-right: 8px;">📊</span> Keyword Performance Table
                </h3>
                <span style="font-size: 0.8rem; color: #64748b; font-weight: 600;">${keywords.length} Keywords found</span>
            </div>
            <div style="overflow-y: auto; flex: 1;">
                <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem; text-align: left;">
                    <thead style="position: sticky; top: 0; background: #f8fafc; z-index: 1;">
                        <tr>
                            <th style="padding: 0.75rem 1.5rem; color: #64748b; font-weight: 700; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.05em;">Keyword</th>
                            <th style="padding: 0.75rem 1.5rem; color: #64748b; font-weight: 700; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.05em; text-align: right;">Volume</th>
                            <th style="padding: 0.75rem 1.5rem; color: #64748b; font-weight: 700; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.05em; text-align: center;">Rank</th>
                            <th style="padding: 0.75rem 1.5rem; color: #64748b; font-weight: 700; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.05em; text-align: center;">Opportunity</th>
                            <th style="padding: 0.75rem 1.5rem; color: #64748b; font-weight: 700; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.05em;">Intent</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${keywords.map((k, i) => `
                            <tr class="keyword-row" data-id="${k.id}" style="border-bottom: 1px solid #f1f5f9; cursor: pointer; transition: all 0.2s;">
                                <td style="padding: 0.85rem 1.5rem; font-weight: 700; color: #1e293b;">${k.keyword}</td>
                                <td style="padding: 0.85rem 1.5rem; text-align: right; font-weight: 600; color: #2563eb;">${k.search_data?.search_volume?.toLocaleString() || '---'}</td>
                                <td style="padding: 0.85rem 1.5rem; text-align: center;">
                                    <span style="background: #f1f5f9; padding: 4px 10px; border-radius: 6px; font-weight: 700;">#${k.ranking_data?.desktop?.rank || '---'}</span>
                                </td>
                                <td style="padding: 0.85rem 1.5rem; text-align: center;">
                                    <div style="width: 40px; height: 40px; border-radius: 50%; border: 3px solid ${this.getOpportunityColor(k.opportunity?.score || 0)}; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.8rem;">
                                        ${k.opportunity?.score || 0}
                                    </div>
                                </td>
                                <td style="padding: 0.85rem 1.5rem;">
                                    <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; background: #eef2ff; color: #4338ca; padding: 4px 10px; border-radius: 8px; border: 1px solid #e0e7ff;">
                                        ${k.search_intent || 'n/a'}
                                    </span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        // Add row listeners
        const rows = this.wrapper.querySelectorAll('.keyword-row');
        rows.forEach(row => {
            row.addEventListener('click', () => {
                const id = row.getAttribute('data-id');
                const keyword = this.keywords.find(k => k.id.toString() === id.toString());
                if (keyword && this.onKeywordClick) {
                    this.onKeywordClick(keyword);
                }
            });

            row.addEventListener('mouseenter', () => {
                row.style.backgroundColor = '#f8fafc';
            });
            row.addEventListener('mouseleave', () => {
                row.style.backgroundColor = 'transparent';
            });
        });
    }

    getOpportunityColor(score) {
        if (score >= 8) return '#10b981';
        if (score >= 5) return '#fbbf24';
        return '#ef4444';
    }

    clear() {
        if (this.wrapper) {
            this.wrapper.remove();
            this.wrapper = null;
        }
    }
}
