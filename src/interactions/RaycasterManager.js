import * as THREE from 'three';
import gsap from 'gsap';

export class RaycasterManager {
    constructor(scene, camera, canvas) {
        this.scene = scene;
        this.camera = camera;
        this.canvas = canvas;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredObject = null;

        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }

    update() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);

        const validIntersects = intersects.filter(i => i.object.userData.keyword);

        if (validIntersects.length > 0) {
            const intersected = validIntersects[0].object;

            if (this.hoveredObject !== intersected) {
                this.onPointerOut();
                this.hoveredObject = intersected;
                this.onPointerOver(intersected);
            }
        } else {
            this.onPointerOut();
        }
    }

    onPointerOver(object) {
        gsap.to(object.scale, {
            x: object.scale.x * 1.5,
            y: object.scale.y * 1.5,
            z: object.scale.z * 1.5,
            duration: 0.3,
            ease: 'power2.out'
        });

        // Dispatch custom event for UI updates
        const event = new CustomEvent('keyword-hover', {
            detail: { keyword: object.userData.keyword, position: this.mouse }
        });
        window.dispatchEvent(event);
    }

    onPointerOut() {
        if (this.hoveredObject) {
            const originalScale = this.hoveredObject.scale.clone().divideScalar(1.5);
            gsap.to(this.hoveredObject.scale, {
                x: originalScale.x,
                y: originalScale.y,
                z: originalScale.z,
                duration: 0.3,
                ease: 'power2.out'
            });
            this.hoveredObject = null;

            window.dispatchEvent(new CustomEvent('keyword-unhover'));
        }
    }
}
