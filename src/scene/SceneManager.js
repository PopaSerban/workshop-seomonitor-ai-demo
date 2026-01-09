import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Environment } from './Environment';
import { KeywordPlanet } from './KeywordPlanet';
import { RaycasterManager } from '../interactions/RaycasterManager';

export class SceneManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = new THREE.Scene();

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.setupRenderer();
        this.setupCamera();
        this.setupLights();
        this.setupControls();

        this.environment = new Environment(this.scene);
        this.raycasterManager = new RaycasterManager(this.scene, this.camera, this.canvas);
        this.planet = null;

        this.onResize();
        window.addEventListener('resize', () => this.onResize());

        this.animate();
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0xf8fafc, 1);
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(75, this.width / this.height, 0.1, 1000);
        // Camera at Y=0
        this.camera.position.set(0, 0, 35);
        this.scene.add(this.camera);
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
        this.scene.add(ambientLight);

        // Main Sunlight for strong highlights
        const mainLight = new THREE.DirectionalLight(0xffffff, 1.4);
        mainLight.position.set(30, 40, 30);
        this.scene.add(mainLight);

        // Accent Point Light for specular "sparkle"
        const sunLight = new THREE.PointLight(0xffffff, 200, 150);
        sunLight.position.set(20, 30, 40);
        this.scene.add(sunLight);

        const subLight = new THREE.DirectionalLight(0xffffff, 0.4);
        subLight.position.set(-20, -10, -20);
        this.scene.add(subLight);
    }

    setupControls() {
        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.rotateSpeed = 0.5;
        this.controls.enablePan = false;
        // Looking at a point BELOW the planet moves the planet UP on the screen
        this.controls.target.set(0, -9, 0);
    }

    onResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(this.width, this.height);
    }

    setKeywords(keywords) {
        if (this.planet) {
            this.scene.remove(this.planet.group);
        }
        this.planet = new KeywordPlanet(this.scene, keywords);
    }

    focusKeyword(keyword) {
        if (this.planet) {
            this.planet.focusKeyword(keyword);
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.controls.update();
        this.raycasterManager.update();
        if (this.planet) this.planet.update();

        this.renderer.render(this.scene, this.camera);
    }
}
