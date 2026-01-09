import * as THREE from 'three';
import { VISUAL_CONFIG } from '../config/visualization';

export class Environment {
    constructor(scene) {
        this.scene = scene;
        this.addStars();
    }

    addStars() {
        const geometry = new THREE.BufferGeometry();
        const vertices = [];

        // Reduce star count and make them subtle for light mode
        const starCount = 1000;
        for (let i = 0; i < starCount; i++) {
            const x = THREE.MathUtils.randFloatSpread(800);
            const y = THREE.MathUtils.randFloatSpread(800);
            const z = THREE.MathUtils.randFloatSpread(800);
            vertices.push(x, y, z);
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

        const material = new THREE.PointsMaterial({
            color: 0x94a3b8, // Slate stars
            size: 0.15,
            transparent: true,
            opacity: 0.4
        });

        const stars = new THREE.Points(geometry, material);
        this.scene.add(stars);
    }

    addFog() {
        // Fog color matching the light background
        this.scene.fog = new THREE.Fog(
            0xf8fafc,
            VISUAL_CONFIG.environment.fogNear,
            VISUAL_CONFIG.environment.fogFar
        );
    }
}
