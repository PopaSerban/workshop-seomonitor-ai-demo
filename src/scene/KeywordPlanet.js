import * as THREE from 'three';
import gsap from 'gsap';
import { VISUAL_CONFIG } from '../config/visualization';

export class KeywordPlanet {
    constructor(scene, keywords) {
        this.scene = scene;
        this.keywords = keywords;
        this.group = new THREE.Group();
        // Set rotation order to YXZ to ensure we "spin" around Y before tilting X
        this.group.rotation.order = 'YXZ';
        this.scene.add(this.group);

        this.labels = [];
        this.isFocusing = false; // Flag to pause auto-rotation

        this.createAtmosphere(); // Add glow first (behind)
        this.createCore();
        this.createKeywords();
    }

    createCore() {
        // Vibrant Earth-like planet with blue oceans and green landmasses
        const geometry = new THREE.SphereGeometry(VISUAL_CONFIG.planetRadius, 64, 64);
        const material = new THREE.MeshStandardMaterial({
            color: 0x3b82f6, // Bright blue oceans
            roughness: 0.1, // Much glossier
            metalness: 0.5, // Subtle metallic sheen
            emissive: 0x1e40af,
            emissiveIntensity: 0.2
        });
        this.sphere = new THREE.Mesh(geometry, material);
        this.group.add(this.sphere);

        // Add landmass layer (bright green continents)
        const landGeom = new THREE.SphereGeometry(VISUAL_CONFIG.planetRadius * 1.002, 64, 64);
        const landMat = new THREE.MeshStandardMaterial({
            color: 0x10b981, // Emerald green landmass
            transparent: true,
            opacity: 0.9,
            roughness: 0.2, // Glossier land
            metalness: 0.2
        });
        this.landMass = new THREE.Mesh(landGeom, landMat);
        this.group.add(this.landMass);

        // Add cloud layer (crisp white atmosphere)
        const cloudGeom = new THREE.SphereGeometry(VISUAL_CONFIG.planetRadius * 1.015, 64, 64);
        const cloudMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.3,
            roughness: 0.2
        });
        this.clouds = new THREE.Mesh(cloudGeom, cloudMat);
        this.group.add(this.clouds);

        // Subtle Atmosphere glow
        const glowGeometry = new THREE.SphereGeometry(VISUAL_CONFIG.planetRadius * 1.15, 64, 64);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xbfdbfe, // Light blue glow
            transparent: true,
            opacity: 0.2,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.group.add(glow);
    }

    createAtmosphere() {
        // Large atmospheric glow behind the planet
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const context = canvas.getContext('2d');

        const gradient = context.createRadialGradient(256, 256, 0, 256, 256, 256);
        gradient.addColorStop(0, 'rgba(37, 99, 235, 0.15)');
        gradient.addColorStop(0.5, 'rgba(124, 58, 237, 0.08)');
        gradient.addColorStop(0.8, 'rgba(37, 99, 235, 0.02)');
        gradient.addColorStop(1, 'transparent');

        context.fillStyle = gradient;
        context.fillRect(0, 0, 512, 512);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            blending: THREE.AdditiveBlending
        });

        const glow = new THREE.Sprite(material);
        glow.scale.set(60, 60, 1);
        glow.position.set(0, 0, -2); // Behind the planet
        this.group.add(glow);
    }

    createKeywords() {
        const stalkHeight = 2.4; // Distance from planet surface to label
        const planetRadius = VISUAL_CONFIG.planetRadius;
        const totalRadius = planetRadius + stalkHeight;

        const count = this.keywords.length;
        if (count === 0) return;

        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        this.keywords.forEach((keyword, i) => {
            // Fibonacci sphere distribution
            const y = 1 - (i / (count - 1)) * 2;
            const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
            const theta = goldenAngle * i;

            const dir = new THREE.Vector3(
                Math.cos(theta) * radiusAtY,
                y,
                Math.sin(theta) * radiusAtY
            ).normalize();

            // Positions for stalk and label
            const basePos = dir.clone().multiplyScalar(planetRadius);
            const tipPos = dir.clone().multiplyScalar(totalRadius);

            // Add the geometric anchor (stalk)
            this.addStalk(basePos, tipPos, this.getPlanetColor(keyword));

            // Add the interaction label at the tip
            this.addKeywordLabel(keyword, tipPos);
        });
    }

    addStalk(basePos, tipPos, colorHex) {
        const distance = basePos.distanceTo(tipPos);
        // Create a sharp pyramid/cone stalk
        const geometry = new THREE.ConeGeometry(0.12, distance, 4);
        const material = new THREE.MeshStandardMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.5,
            roughness: 0.2,
            metalness: 0.3
        });

        const stalk = new THREE.Mesh(geometry, material);

        // Midpoint positioning
        const midPoint = new THREE.Vector3().addVectors(basePos, tipPos).multiplyScalar(0.5);
        stalk.position.copy(midPoint);

        // Align with radial direction
        const direction = basePos.clone().normalize();
        stalk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);

        this.group.add(stalk);
    }

    addKeywordLabel(keyword, position) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        const padding = 24;
        const pillHeight = 70;
        const fontSize = 42;

        context.font = `Bold ${fontSize}px Inter`;
        const textMetrics = context.measureText(keyword.keyword);
        const textWidth = textMetrics.width;

        // Dynamically calculate canvas dimensions based on text
        // Allow room for the dot indicator (30px) and padding
        const pillWidth = textWidth + 120; // 120px extra for dot + spacing
        canvas.width = pillWidth + 40; // Extra bleed for shadows
        canvas.height = pillHeight + 40;

        const semanticColor = this.getPlanetColor(keyword);

        // Draw pill background
        context.shadowColor = 'rgba(0,0,0,0.1)';
        context.shadowBlur = 10;
        context.fillStyle = 'rgba(255, 255, 255, 0.95)';

        const pillX = (canvas.width - pillWidth) / 2;
        const pillY = (canvas.height - pillHeight) / 2;

        context.beginPath();
        // Use half-height for perfect semi-circle ends
        context.roundRect(pillX, pillY, pillWidth, pillHeight, pillHeight / 2);
        context.fill();

        // Tooltip dot indicator
        context.fillStyle = semanticColor;
        context.beginPath();
        context.arc(pillX + pillHeight / 2, canvas.height / 2, 8, 0, Math.PI * 2);
        context.fill();

        // Keyword text
        context.shadowBlur = 0;
        context.fillStyle = '#0f172a';
        context.font = `Bold ${fontSize}px Inter`;
        context.textAlign = 'left';
        context.textBaseline = 'middle';
        context.fillText(keyword.keyword, pillX + pillHeight / 2 + 30, canvas.height / 2 + 2);

        const texture = new THREE.CanvasTexture(canvas);
        texture.anisotropy = 16;
        const material = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthTest: true,
            sizeAttenuation: true
        });

        const sprite = new THREE.Sprite(material);
        sprite.position.copy(position);

        const scaleBase = this.getLabelScale(keyword);
        // Maintain aspect ratio based on canvas dimensions
        const aspectRatio = canvas.width / canvas.height;
        sprite.scale.set(scaleBase * aspectRatio, scaleBase, 1);

        sprite.userData = { keyword };
        this.group.add(sprite);
        this.labels.push(sprite);
    }

    getPlanetColor(keyword) {
        const { ranking_data, opportunity, ai_overview } = keyword;

        if (ranking_data?.desktop?.rank <= 3) return VISUAL_CONFIG.colors.blue;
        if (opportunity?.score >= 7 && opportunity?.difficulty_top_10 === 'easy') return VISUAL_CONFIG.colors.green;
        if (opportunity?.score <= 3 || opportunity?.difficulty_top_10 === 'hard') return VISUAL_CONFIG.colors.red;
        if (ai_overview?.desktop?.my_brand_present) return VISUAL_CONFIG.colors.purple;

        return VISUAL_CONFIG.colors.yellow;
    }

    getLabelScale(keyword) {
        // Basic normalization for demo
        const volumes = this.keywords.map(k => k.search_data?.search_volume || 0);
        const minVol = Math.min(...volumes);
        const maxVol = Math.max(...volumes);

        const vol = keyword.search_data?.search_volume || 0;
        const normalized = (vol - minVol) / (maxVol - minVol || 1);

        return VISUAL_CONFIG.label.minSize + (normalized * (VISUAL_CONFIG.label.maxSize - VISUAL_CONFIG.label.minSize));
    }

    update(time) {
        // Subtle auto-rotation of the planet
        if (this.group && !this.isFocusing) {
            this.group.rotation.y += 0.001;
        }

        // Rotate clouds slightly faster for dynamic effect
        if (this.clouds) {
            this.clouds.rotation.y += 0.0015;
            this.clouds.rotation.x = Math.sin(Date.now() * 0.0001) * 0.05;
        }

        // Subtle landmass rotation (slower than clouds)
        if (this.landMass) {
            this.landMass.rotation.y += 0.0008;
        }
    }

    focusKeyword(keyword) {
        const sprite = this.labels.find(s => s.userData.keyword.id === keyword.id);
        if (!sprite) return;

        console.log(`Focusing on keyword: ${keyword.keyword}`);
        this.isFocusing = true;

        // Get the position of the sprite relative to the planet's center
        const targetPos = sprite.position.clone();
        const dist = targetPos.length();

        // Calculate the spherical angles for the target position
        const targetPhi = Math.atan2(targetPos.x, targetPos.z);
        const targetTheta = Math.asin(targetPos.y / dist);

        // Smoothly rotate the planet group so the target faces the camera
        gsap.to(this.group.rotation, {
            y: -targetPhi,
            x: targetTheta,
            duration: 1.5,
            ease: "expo.out"
        });

        // Highlight the selected keyword
        this.labels.forEach(l => {
            const isSelected = l === sprite;
            const baseScale = this.getLabelScale(l.userData.keyword);

            // Re-calculate the actual aspect ratio from the canvas to prevent stretching
            const canvas = l.material.map.image;
            const aspectRatio = canvas.width / canvas.height;

            gsap.to(l.scale, {
                x: (isSelected ? 1.5 : 1.0) * baseScale * aspectRatio,
                y: (isSelected ? 1.5 : 1.0) * baseScale,
                duration: 0.6,
                ease: "back.out(2)"
            });

            gsap.to(l.material, {
                opacity: isSelected ? 1 : 0.2, // Deeper dimming for better focus contrast
                duration: 0.6
            });

            l.renderOrder = isSelected ? 100 : 0;
            // Ensurefocused labels are always on top and ignore "fog" effects by being fully opaque
            l.material.depthTest = !isSelected;
        });
    }
}
