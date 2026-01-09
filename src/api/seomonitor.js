export class SEOmonitorAPI {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseUrl = 'https://apigw.seomonitor.com/v3/rank-tracker/v3.0';
        // Note: The real working endpoint uses a different base URL structure
        this.strategyBaseUrl = 'https://apix.seomonitor.com/api/manage/keywords-details';
    }

    async fetchCampaigns() {
        try {
            console.log('Fetching campaigns from getCampaignNames API...');

            // Parameters provided by user
            const ownerId = '19527';
            const workspace = '50736';
            const sessionId = '64slij1mgnbrrfl7squ09e5eb846glca';

            const dummyCampaigns = [
                { campaign_id: 12345, website: 'vsecret.com', keywords: 150 },
                { campaign_id: 67890, website: 'nike.com', keywords: 240 },
                { campaign_id: 11223, website: 'apple.com', keywords: 80 }
            ];

            // Using GET as requested by the user
            const url = `https://apix.seomonitor.com/api/getCampaignNames?owner_id=${ownerId}&workspace=${workspace}&session_id=${sessionId}`;

            const response = await fetch(url, {
                method: 'GET'
            });

            if (!response.ok) {
                console.warn(`Campaigns API returned ${response.status}, using dummy data`);
                return dummyCampaigns;
            }

            const data = await response.json();

            if (data.campaign_names && data.campaign_names.length > 0) {
                console.log(`Loaded ${data.campaign_names.length} campaigns`);
                // Map the new response id/name to campaign_id/website for app compatibility
                return data.campaign_names.map(c => ({
                    campaign_id: c.id,
                    website: c.name,
                    keywords: Math.floor(Math.random() * 500) // Placeholder for keyword count
                }));
            }

            console.log('No campaigns in response, using dummy data');
            return dummyCampaigns;
        } catch (error) {
            console.error('Error fetching campaigns:', error.message);
            return [
                { campaign_id: 12345, website: 'vsecret.com', keywords: 150 },
                { campaign_id: 67890, website: 'nike.com', keywords: 240 },
                { campaign_id: 11223, website: 'apple.com', keywords: 80 }
            ];
        }
    }

    async fetchKeywords(campaignId, sessionId = null, siteId = null, keywordIds = null, limit = 50) {
        try {
            console.log(`Loading keywords for campaign ${campaignId} via strategy endpoint...`);

            // Call the strategy endpoint (it has test credentials inside if none provided)
            const keywords = await this.fetchKeywordsStrategy(campaignId, sessionId, siteId, keywordIds, limit);

            // If we still don't have keywords, use dummy data
            if (!keywords || keywords.length === 0) {
                return this.getDummyKeywords(limit);
            }

            return keywords;
        } catch (error) {
            console.error('Error in fetchKeywords (using strategy endpoint):', error);
            // Fallback to dummy data on error
            return this.getDummyKeywords(limit);
        }
    }

    async fetchKeywordsStrategy(campaignId, sessionId, siteId, keywordIds = null, limit = 50) {
        try {
            // User provided specific credentials for testing
            const testSessionId = 'vjhofmatarhdj77s4elrlnm2ht6q7hpj';
            const testSiteId = '301010';
            const testStartDate = '2025-12-09';
            const testEndDate = '2026-01-09';
            const testKeywordIds = [17077090, 17077012, 17077018, 17077085, 17077089, 17077107, 17077044, 17077040, 17077047, 17077108];

            console.log('Fetching keywords via strategy endpoint...', { campaignId, limit });

            // Build form data using user's specific parameters
            const formData = new URLSearchParams();
            formData.append('session_id', sessionId || testSessionId);
            formData.append('site_id', siteId || testSiteId);
            formData.append('start_date', testStartDate);
            formData.append('end_date', testEndDate);
            formData.append('type', 'desktop');
            formData.append('order_by', 'opportunity');
            formData.append('order_direction', 'desc');

            // Use provided keyword IDs or the test set
            const idsToUse = keywordIds || testKeywordIds;
            if (idsToUse && Array.isArray(idsToUse)) {
                formData.append('keywords_sites_ids', JSON.stringify(idsToUse));
                console.log(`Using ${idsToUse.length} keyword IDs for strategy`);
            }

            const response = await fetch(`${this.strategyBaseUrl}/strategy`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: formData
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Strategy API error:', response.status, errorText);
                throw new Error(`Strategy API failed: ${response.status}`);
            }

            const data = await response.json();
            console.log(`Received ${data.length} keywords from strategy endpoint`);

            // Map the strategy response to our internal format based on the user's example
            const mappedKeywords = data.map(item => ({
                id: item.id || item.keyword_id,
                keyword: item.keyword || item.keyword_name,
                search_data: {
                    search_volume: parseInt(item.search_volume) || 0,
                    year_over_year: parseFloat(item.yoy) || 0
                },
                ranking_data: {
                    desktop: {
                        rank: parseInt(item.latest_rank) || item.rank || 100
                    },
                    mobile: {
                        rank: parseInt(item.latest_rank_mobile) || item.rank_mobile || 100
                    }
                },
                opportunity: {
                    score: parseInt(item.opportunity?.desktop) || 5,
                    difficulty_top_10: item.difficulty?.text?.toLowerCase() || 'medium'
                },
                search_intent: item.intents?.find(i => i.name === 'main')?.value || 'informational',
                ai_overview: item.aio || {},
                ctr: item.ctr?.value || 0
            }));

            // Return limited number of keywords
            return mappedKeywords.slice(0, limit);
        } catch (error) {
            console.error('Error with strategy endpoint:', error);
            throw error;
        }
    }

    async fetchAggregateStats(campaignId, sessionId = null, siteId = null) {
        try {
            console.log(`Calculating aggregate stats for campaign ${campaignId}...`);
            // Fetch a larger dataset for statistical accuracy (300 keywords)
            const keywords = await this.fetchKeywords(campaignId, sessionId, siteId, null, 300);

            if (!keywords || keywords.length === 0) return null;

            // 1. Total Search Volume
            const totalVolume = keywords.reduce((sum, k) => sum + (k.search_data?.search_volume || 0), 0);

            // 2. Estimated Traffic (Share of Voice)
            // Simple CTR model based on rank
            const getCtr = (rank) => {
                if (rank === 1) return 0.35;
                if (rank === 2) return 0.20;
                if (rank === 3) return 0.15;
                if (rank <= 5) return 0.08;
                if (rank <= 10) return 0.03;
                return 0.005; // > 10
            };

            const estTraffic = keywords.reduce((sum, k) => {
                const rank = k.ranking_data?.desktop?.rank || 100;
                const vol = k.search_data?.search_volume || 0;
                return sum + (vol * getCtr(rank));
            }, 0);

            // 3. Intent Distribution
            const intents = {};
            keywords.forEach(k => {
                const intent = k.search_intent || 'unknown';
                intents[intent] = (intents[intent] || 0) + 1;
            });

            // Normalize to percentages
            const totalCount = keywords.length;
            const intentDist = Object.entries(intents).map(([key, count]) => ({
                intent: key,
                count: count,
                percent: Math.round((count / totalCount) * 100)
            })).sort((a, b) => b.count - a.count);

            return {
                total_volume: totalVolume,
                est_traffic: Math.round(estTraffic),
                intent_distribution: intentDist,
                keyword_count: totalCount
            };
        } catch (error) {
            console.error('Error calculating aggregate stats:', error);
            return null;
        }
    }

    getDummyKeywords(limit = 50) {
        const dummyKeywords = [
            { keyword: "victoria secret", search_data: { search_volume: 90500 }, ranking_data: { desktop: { rank: 5 } }, opportunity: { score: 8, difficulty_top_10: "easy" }, search_intent: "transactional" },
            { keyword: "pink bras", search_data: { search_volume: 45000 }, ranking_data: { desktop: { rank: 12 } }, opportunity: { score: 9, difficulty_top_10: "easy" }, search_intent: "informational" },
            { keyword: "lingerie", search_data: { search_volume: 120000 }, ranking_data: { desktop: { rank: 45 } }, opportunity: { score: 4, difficulty_top_10: "hard" }, search_intent: "transactional" },
            { keyword: "summer collection", search_data: { search_volume: 67000 }, ranking_data: { desktop: { rank: 2 } }, opportunity: { score: 6, difficulty_top_10: "medium" }, search_intent: "navigational" },
            { keyword: "best sports bra", search_data: { search_volume: 32000 }, ranking_data: { desktop: { rank: 8 } }, opportunity: { score: 7, difficulty_top_10: "easy" }, search_intent: "commercial" }
        ];

        // Return limited random keywords
        const baseWords = ["marketing", "seo", "rank", "google", "search", "traffic", "organic", "content", "link", "backlink", "meta", "data", "analytics"];
        const result = Array.from({ length: limit }).map((_, i) => {
            if (i < dummyKeywords.length) return dummyKeywords[i];
            return {
                keyword: `${baseWords[i % baseWords.length]} ${i}`,
                search_data: { search_volume: Math.floor(Math.random() * 100000) },
                ranking_data: { desktop: { rank: Math.floor(Math.random() * 100) + 1 } },
                opportunity: { score: Math.floor(Math.random() * 10) + 1, difficulty_top_10: i % 3 === 0 ? "easy" : "hard" },
                search_intent: "transactional"
            };
        });

        console.log(`Generated ${result.length} dummy keywords`);
        return result;
    }
}
