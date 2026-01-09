import gsap from 'gsap';

export class CampaignStats {
    constructor(containerId = 'ui-container') {
        this.container = document.getElementById(containerId);
        this.element = this.createPanel();
        this.container.appendChild(this.element);
    }

    createPanel() {
        const panel = document.createElement('div');
        panel.className = 'glass-panel stats-panel';
        panel.style.cssText = `
            position: absolute;
            top: 100px;
            left: 2rem;
            width: 320px;
            padding: 1.5rem;
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
            opacity: 0;
            transform: translateX(-20px);
            pointer-events: none; /* Let clicks pass through until active */
            transition: opacity 0.5s ease, transform 0.5s ease;
        `;
        return panel;
    }

    showLoading() {
        this.element.style.opacity = '1';
        this.element.style.transform = 'translateX(0)';
        this.element.innerHTML = `
            <div style="display: flex; gap: 0.75rem; align-items: center; color: #64748b;">
                <div class="spinner" style="width: 18px; height: 18px; border: 2px solid #cbd5e1; border-top-color: #3b82f6; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                <span style="font-size: 0.9rem; font-weight: 500;">Calculating Campaign Intelligence...</span>
            </div>
        `;
    }

    render(stats) {
        if (!stats) {
            this.element.style.opacity = '0';
            this.element.style.pointerEvents = 'none';
            return;
        }

        this.element.style.pointerEvents = 'auto'; // Enable interaction

        // Format numbers
        const formatNum = (n) => new Intl.NumberFormat('en-US').format(n);

        const html = `
            <div style="margin-bottom: 0.5rem;">
                <h3 style="margin: 0; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 700;">Campaign Intelligence</h3>
                <div style="font-size: 0.8rem; color: #94a3b8; margin-top: 4px;">Based on ${stats.keyword_count} strategic keywords</div>
            </div>

            <div class="stat-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div class="stat-card">
                    <div style="font-size: 0.75rem; color: #64748b; font-weight: 600; margin-bottom: 4px;">Total Search Volume</div>
                    <div class="counter" data-target="${stats.total_volume}" style="font-size: 1.5rem; font-weight: 800; color: #0f172a; line-height: 1;">0</div>
                </div>
                <div class="stat-card">
                    <div style="font-size: 0.75rem; color: #64748b; font-weight: 600; margin-bottom: 4px;">Est. Organic Traffic</div>
                    <div class="counter" data-target="${stats.est_traffic}" style="font-size: 1.5rem; font-weight: 800; color: #10b981; line-height: 1;">0</div>
                </div>
            </div>

            <div>
                <div style="font-size: 0.75rem; color: #64748b; font-weight: 600; margin-bottom: 0.75rem;">Search Intent Distribution</div>
                <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                    ${stats.intent_distribution.map(item => `
                        <div style="display: flex; flex-direction: column; gap: 4px;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.8rem;">
                                <span style="text-transform: capitalize; color: #334155; font-weight: 500;">${item.intent}</span>
                                <span style="color: #64748b;">${item.percent}%</span>
                            </div>
                            <div style="height: 6px; background: #f1f5f9; border-radius: 3px; overflow: hidden;">
                                <div style="height: 100%; width: 0%; background: ${this.getIntentColor(item.intent)}; border-radius: 3px; transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);" class="bar-fill" data-width="${item.percent}%"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        this.element.innerHTML = html;

        // Animate numbers
        const counters = this.element.querySelectorAll('.counter');
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.target);
            gsap.to(counter, {
                innerText: target,
                duration: 1.5,
                snap: { innerText: 1 },
                ease: "power2.out",
                onUpdate: function () {
                    counter.innerText = new Intl.NumberFormat('en-US').format(Math.ceil(this.targets()[0].innerText));
                }
            });
        });

        // Animate bars
        requestAnimationFrame(() => {
            const bars = this.element.querySelectorAll('.bar-fill');
            bars.forEach(bar => {
                bar.style.width = bar.dataset.width;
            });
        });
    }

    getIntentColor(intent) {
        switch (intent) {
            case 'informational': return '#3b82f6'; // Blue
            case 'transactional': return '#10b981'; // Green
            case 'commercial': return '#a855f7'; // Purple
            case 'navigational': return '#f59e0b'; // Amber
            default: return '#cbd5e1';
        }
    }
}
