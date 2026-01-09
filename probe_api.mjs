// Native fetch is available in Node 18+
const BASE_URL = 'https://apix.seomonitor.com/api/manage';
const SESSION_ID = 'vjhofmatarhdj77s4elrlnm2ht6q7hpj';
const SITE_ID = '301010';

async function probeEndpoint(name, path, method = 'GET') {
    console.log(`\n--- Probing ${name} (${method} ${path}) ---`);
    const url = `${BASE_URL}${path}`;

    // Construct params similar to the working strategy endpoint
    const params = new URLSearchParams({
        session_id: SESSION_ID,
        site_id: SITE_ID,
        start_date: '2025-12-09',
        end_date: '2026-01-09',
        type: 'desktop'
    });

    try {
        const fetchUrl = method === 'GET' ? `${url}?${params}` : url;
        const options = {
            method,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        };

        if (method === 'POST') {
            options.body = params;
        }

        const response = await fetch(fetchUrl, options);
        console.log(`Status: ${response.status} ${response.statusText}`);

        if (response.ok) {
            const data = await response.json();
            const preview = JSON.stringify(data).substring(0, 500);
            console.log('Response Preview:', preview);

            // Check keys if object
            if (typeof data === 'object' && !Array.isArray(data)) {
                console.log('Keys:', Object.keys(data));
            }
        } else {
            console.log('Error:', response.status);
        }
    } catch (error) {
        console.error('Fetch Error:', error.message);
    }
}

async function run() {
    // 1. Check if 'strategy' response has hidden data
    await probeEndpoint('Current Strategy Endpoint', '/keywords-details/strategy', 'POST');

    // 2. Probe for 'forecast'
    await probeEndpoint('Forecast', '/forecast', 'GET');
    await probeEndpoint('Forecast POST', '/forecast', 'POST');
    await probeEndpoint('Forecast Keywords', '/keywords-details/forecast', 'POST');

    // 3. Probe for 'visibility'
    await probeEndpoint('Visibility', '/visibility', 'GET');
    await probeEndpoint('Campaign Visibility', '/campaign/visibility', 'GET');

    // 4. Probe for 'traffic'
    await probeEndpoint('Traffic', '/traffic', 'GET');
}

run();
