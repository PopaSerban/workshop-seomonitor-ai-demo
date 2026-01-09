# 3D Keyword Planet Visualization 🪐

## Visual Concept

An immersive 3D space visualization where **keywords float as planets** in a cosmic environment. Each planet represents a keyword, with its size determined by search volume. Users navigate through space, hover over keyword planets to see them grow, and discover detailed SEO metrics.

## Core Visual Elements

### The Planets
- **Each keyword = One planet sphere**
- **Planet size** = Search volume (bigger volume = bigger planet)
- **Planet position** = Distributed in 3D space (spiral or sphere pattern)
- **Planet color** = Based on SEO metrics:
  - 🟢 Green: High opportunity, easy to rank
  - 🟡 Yellow: Medium opportunity/difficulty
  - 🔴 Red: Low opportunity or hard to rank
  - 🔵 Blue: Already ranking in top 3
  - 🟣 Purple: Featured in AI overviews

### The Words
- **Keyword text** displayed on/near each planet as 3D labels
- **Font size** scales with planet size
- Text remains readable as camera moves
- Glowing effect for better visibility against space background

### The Space Environment
- **Dark cosmic background** with star field
- **Ambient and point lighting** to illuminate planets
- **Subtle fog/atmosphere** for depth perception
- **Grid or constellation lines** (optional) to group related keywords

## Interaction Design

### Hover Behavior
1. User moves mouse over a planet
2. **Planet smoothly scales up** (1.5x size)
3. **Text becomes more prominent**
4. **Glow effect** appears around the planet
5. **Info panel slides in** from the side showing:
   - 📊 Search volume & trend
   - 📈 Desktop/mobile ranking
   - 🎯 Opportunity score
   - 💡 Difficulty rating
   - 🔍 Search intent
   - 💰 Traffic & conversion data

### Navigation
- **Click + drag** to orbit around the planet cluster
- **Scroll** to zoom in/out
- **Click on planet** to focus camera on it
- **Double-click** to see detailed view

### Search & Filter
- **Search bar** to find specific keywords
- Matching planets **highlight** and pulse
- Non-matching planets **fade out** slightly
- **Filter controls** for volume range, ranking, difficulty

## Technical Implementation

### Technology Stack
```
Three.js       → 3D rendering engine
GSAP           → Smooth animations
Vite           → Build tool (already configured)
SEOmonitor API → Keyword data source
```

### Data Flow
```
1. Fetch campaigns from SEOmonitor API
2. User selects campaign
3. Fetch all keywords for campaign
4. Process data:
   - Calculate planet sizes (normalize volumes)
   - Assign colors based on metrics
   - Position planets in 3D space
5. Render 3D scene with planets
6. Enable interactions (hover, click, zoom)
```

### File Structure
```
workshop-seomonitor-ai-demo/
├── index.html                    # Main HTML entry
├── .env                          # API key (already set)
├── src/
│   ├── main.js                   # Application entry point
│   ├── api/
│   │   └── seomonitor.js         # API client
│   ├── scene/
│   │   ├── SceneManager.js       # Three.js scene setup
│   │   ├── Environment.js        # Space background & lighting
│   │   ├── KeywordPlanet.js      # Individual planet class
│   │   └── PlanetCluster.js      # Planet positioning & management
│   ├── interactions/
│   │   ├── RaycasterManager.js   # Hover/click detection
│   │   └── CameraControls.js     # Camera navigation
│   ├── ui/
│   │   ├── CampaignSelector.js   # Campaign picker
│   │   ├── KeywordInfoPanel.js   # Hover info display
│   │   ├── SearchFilter.js       # Search/filter UI
│   │   ├── Legend.js             # Color/size legend
│   │   └── LoadingOverlay.js     # Loading state
│   ├── utils/
│   │   ├── dataProcessor.js      # Normalize API data
│   │   └── layoutAlgorithm.js    # 3D positioning logic
│   ├── config/
│   │   └── visualization.js      # Constants & settings
│   └── styles/
│       └── main.css              # Professional dark theme
└── package.json                  # Dependencies
```

## Planet Size Calculation

```javascript
// Example logic
const minSize = 0.5;  // Smallest planet radius
const maxSize = 5.0;  // Largest planet radius

// Find min/max volumes in dataset
const minVolume = Math.min(...keywords.map(k => k.search_volume));
const maxVolume = Math.max(...keywords.map(k => k.search_volume));

// Calculate planet radius for each keyword
keywords.forEach(keyword => {
  const normalizedVolume = (keyword.search_volume - minVolume) / (maxVolume - minVolume);
  keyword.planetSize = minSize + (normalizedVolume * (maxSize - minSize));
});
```

## Color Assignment Logic

```javascript
// Based on opportunity score and difficulty
function getPlanetColor(keyword) {
  // Top rankings (1-3) → Blue
  if (keyword.ranking_data.desktop.rank <= 3) return '#00BFFF'; // Blue
  
  // High opportunity + easy → Green
  if (keyword.opportunity.score >= 7 && keyword.opportunity.difficulty_top_10 === 'easy') {
    return '#00FF7F'; // Green
  }
  
  // Low opportunity or hard → Red
  if (keyword.opportunity.score <= 3 || keyword.opportunity.difficulty_top_10 === 'hard') {
    return '#FF6B6B'; // Red
  }
  
  // AI overview featured → Purple
  if (keyword.ai_overview.desktop.my_brand_present) return '#9B59B6'; // Purple
  
  // Medium/default → Yellow
  return '#FFD700'; // Yellow
}
```

## 3D Layout Algorithm

**Fibonacci Sphere** (even distribution):
```javascript
function positionPlanetsOnSphere(keywords, radius = 50) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.5 degrees
  
  keywords.forEach((keyword, i) => {
    const y = 1 - (i / (keywords.length - 1)) * 2; // -1 to 1
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    
    keyword.position = {
      x: Math.cos(theta) * radiusAtY * radius,
      y: y * radius,
      z: Math.sin(theta) * radiusAtY * radius
    };
  });
}
```

## API Integration

### Required Endpoints

1. **Get Campaigns**: `GET /campaigns` (need to verify exact endpoint)
2. **Get Keywords**: `GET /keywords?campaign_id={id}`

### Sample API Call
```javascript
const response = await fetch(
  'https://apigw.seomonitor.com/v3/rank-tracker/v3.0/keywords?campaign_id=12345',
  {
    headers: {
      'Authorization': import.meta.env.VITE_API_KEY
    }
  }
);
const keywords = await response.json();
```

### Required Data Fields
```javascript
{
  keyword_id: 7882029,
  keyword: "victoria secret",           // → Text label on planet
  search_data: {
    search_volume: 90500,               // → Planet size
    year_over_year: 1.49                // → Info panel
  },
  ranking_data: {
    desktop: { rank: 100 },             // → Info panel
    mobile: { rank: 100 }               // → Info panel
  },
  opportunity: {
    score: 8,                           // → Color & info panel
    difficulty_top_10: "hard"           // → Color & info panel
  },
  search_intent: "transactional",       // → Info panel
  ai_overview: {
    desktop: { my_brand_present: false } // → Info panel
  }
}
```

## UI Design Specifications

### Color Palette
```css
/* Dark Space Theme */
--bg-space: #0a0e27;
--bg-panel: rgba(15, 23, 42, 0.8);
--panel-border: rgba(255, 255, 255, 0.1);
--text-primary: #ffffff;
--text-secondary: #94a3b8;
--accent-blue: #3b82f6;
--accent-purple: #8b5cf6;
--glow-effect: rgba(59, 130, 246, 0.5);
```

### Glassmorphism Panels
```css
.info-panel {
  background: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}
```

### Animations
- **Planet hover**: Scale 1.0 → 1.5 over 300ms (ease-out)
- **Panel slide-in**: translateX(400px) → 0 over 400ms (ease-out)
- **Camera focus**: Smooth interpolation over 800ms
- **Search highlight**: Pulse opacity 0.5 → 1.0 (infinite loop)

## Performance Targets

- **Frame rate**: 60 FPS minimum
- **Load time**: < 3 seconds for initial render
- **Max keywords**: Support 500+ planets smoothly
- **Responsive**: Works on desktop, tablet, mobile

## User Experience Flow

1. **Landing**: User sees loading animation → space environment fades in
2. **Campaign Selection**: Modal/dropdown appears → user picks campaign
3. **Data Load**: Loading overlay with progress → planets materialize in space
4. **Exploration**: User orbits camera, hovers planets, reads metrics
5. **Search**: User searches "brand" → matching planets highlight
6. **Focus**: User clicks planet → camera smoothly focuses on it
7. **Details**: Info panel shows full metrics → user makes SEO decisions

## Success Metrics

✅ **Visual Impact**: "Wow" factor on first load  
✅ **Intuitive Navigation**: No tutorial needed  
✅ **Performance**: Smooth 60 FPS with 100+ keywords  
✅ **Data Clarity**: All key metrics visible on hover  
✅ **Professional Aesthetic**: Modern, polished design  

## Next Steps for AI Implementation

1. ✅ **Setup**: Install Three.js, GSAP dependencies
2. ✅ **API**: Create SEOmonitor client, fetch campaigns
3. ✅ **Scene**: Initialize Three.js with space environment
4. ✅ **Planets**: Create keyword planet spheres with text labels
5. ✅ **Layout**: Position planets using Fibonacci sphere
6. ✅ **Interactions**: Implement hover, zoom, camera controls
7. ✅ **UI**: Build info panel, search, legend components
8. ✅ **Polish**: Add animations, optimize performance
9. ✅ **Test**: Verify with real campaign data

---

**Goal**: Create a professional, interactive, and visually stunning 3D keyword visualization that makes SEO data exploration intuitive and engaging.
