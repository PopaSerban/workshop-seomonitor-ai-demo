import './styles/main.css';
import { SEOmonitorAPI } from './api/seomonitor';
import { SceneManager } from './scene/SceneManager';
import { CampaignSelector } from './ui/CampaignSelector';
import { KeywordInfoPanel } from './ui/KeywordInfoPanel';
import { KeywordTable } from './ui/KeywordTable';
import { CampaignStats } from './ui/CampaignStats';

async function init() {
    const apiKey = import.meta.env.VITE_API_KEY;
    if (!apiKey) {
        console.error('Missing API Key in .env');
        return;
    }

    const api = new SEOmonitorAPI(apiKey);
    const canvas = document.getElementById('experience-canvas');
    const sceneManager = new SceneManager(canvas);
    new KeywordInfoPanel();
    const campaignStats = new CampaignStats();

    // Initialize Keyword Table
    const keywordTable = new KeywordTable('ui-container', (keyword) => {
        sceneManager.focusKeyword(keyword);
    });

    const onCampaignSelect = async (campaign) => {
        console.log('Selected campaign:', campaign.website);

        // Clear previous table if any
        keywordTable.clear();

        // Show loading state
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading-state';
        loadingDiv.style.cssText = `
            position: absolute;
            bottom: 2rem;
            left: 50%;
            transform: translateX(-50%);
            padding: 1.25rem 2.5rem;
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(12px);
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            color: #0f172a;
            pointer-events: none;
            display: flex;
            align-items: center;
            gap: 16px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
            font-weight: 600;
        `;
        loadingDiv.innerHTML = `
            <div style="width: 24px; height: 24px; border: 3px solid #e2e8f0; border-top-color: #2563eb; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            <span>Discovering keywords for ${campaign.website}...</span>
        `;
        document.getElementById('ui-container').appendChild(loadingDiv);

        // Fetch stats in parallel with keywords
        campaignStats.showLoading();

        try {
            const [keywords, stats] = await Promise.all([
                api.fetchKeywords(campaign.campaign_id, null, null, null, 50),
                api.fetchAggregateStats(campaign.campaign_id)
            ]);

            console.log(`Loaded ${keywords.length} keywords for visualization`);

            // Update Scene
            sceneManager.setKeywords(keywords);

            // Render UI Components
            keywordTable.render(keywords);
            campaignStats.render(stats);

            // Remove loading state
            loadingDiv.remove();
        } catch (error) {
            console.error('Error loading keywords:', error);
            loadingDiv.innerHTML = '<span style="color: #ef4444;">Failed to load keywords</span>';
            setTimeout(() => loadingDiv.remove(), 3000);
        }
    };

    new CampaignSelector(api, onCampaignSelect);

    console.log('App initialized - SEO Keyword Universe');
}

init();
