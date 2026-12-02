
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_URL = new URL('../menu-clouds.glb', import.meta.url).href;
const ATLAS_URL = new URL('../menu-clouds-atlas.webp', import.meta.url).href;

// Sekitar 27% lebih cepat dari putaran sebelumnya.
const RING_SPEED = (Math.PI * 2) / 110;

const vertexShader = /* glsl */ `
uniform float uTime;
uniform vec2 uMouseN;
uniform vec2 uMouseW;
uniform float uPointer;
uniform float uRing;
uniform float uOrbitOffset;
uniform float uRingSpeed;

attribute vec4 aCard;

varying vec2 vUv;
varying float vBreathe;

void main() {
    vUv = uv;

    float ph = aCard.x * 6.28318;
    float depth = aCard.y;

    vec3 p = position;

    // Setiap kartu awan punya tempo berbeda.
    float tempo = 0.70 + 0.60 * fract(aCard.x * 13.37);
    float t = uTime * tempo;

    float speed = mix(-0.35, 1.45, depth)
                * (0.80 + 0.40 * fract(aCard.x * 7.13));

    // Orbit independen setiap awan.
    float ang = (
        uRing * uRingSpeed * speed
        + uOrbitOffset
    ) + sin(uTime * 0.013 * tempo + ph) * 0.06;

    float ca = cos(ang);
    float sa = sin(ang);

    p.xy = mat2(ca, sa, -sa, ca) * p.xy;

    // Ekspansi dan kontraksi halus.
    p.xy *= 1.0 + 0.035 *
        sin(uTime * 0.027 * tempo + ph * 3.0);

    float reach = mix(0.75, 1.25, depth);

    // Arus horizontal.
    p.x += (
        sin(t * 0.10 + ph) * 0.030 +
        sin(t * 0.043 + ph * 2.3) * 0.022 +
        sin(t * 0.017 + ph * 5.1) * 0.012
    ) * reach;

    // Gerakan vertikal.
    p.y += (
        cos(t * 0.071 + ph * 1.7) * 0.024 +
        sin(t * 0.029 + ph * 3.9) * 0.016
    ) * reach;

    // Arus angin bersama.
    float wind = sin(uTime * 0.021) * 0.6
               + sin(uTime * 0.0083 + 1.3) * 0.4;

    p.x += wind * 0.035 * depth;

    // Perubahan volume visual.
    vBreathe = 0.90
             + 0.06 * sin(t * 0.06 + ph * 4.0)
             + 0.04 * sin(t * 0.023 + ph * 7.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);

    // Respons mouse berdasarkan kedalaman.
    mv.xy += uMouseN * mix(0.03, 0.14, depth) * uPointer;

    vec2 away = mv.xy - uMouseW;

    float gust = (
        1.0 - smoothstep(0.0, 0.85, length(away))
    ) * uPointer;

    mv.xy += normalize(away + vec2(0.0001, 0.0))
           * gust * 0.16;

    vBreathe += gust * 0.12;

    gl_Position = projectionMatrix * mv;
}
`;


const fragmentShader = /* glsl */ `
uniform sampler2D uTex;
uniform float uFade;

varying vec2 vUv;
varying float vBreathe;

void main() {
    vec4 c = texture2D(uTex, vUv);

    vec3 originalColor = c.rgb;

    float brightness = dot(
        originalColor,
        vec3(0.299, 0.587, 0.114)
    );

    // Deep bronze shadow
    vec3 shadowTint = vec3(
        1.08,
        0.78,
        0.48
    );

    // Rich amber gold
    vec3 amberTint = vec3(
        1.23,
        1.04,
        0.62
    );

    // Honey gold highlight
    vec3 goldTint = vec3(
        1.34,
        1.19,
        0.78
    );

    float midLight = smoothstep(
        0.12,
        0.62,
        brightness
    );

    float highLight = smoothstep(
        0.48,
        0.88,
        brightness
    );

    vec3 tint = mix(
        shadowTint,
        amberTint,
        midLight
    );

    tint = mix(
        tint,
        goldTint,
        highLight * 0.72
    );

    vec3 amberColor = originalColor * tint;

    // Soft golden illumination
    amberColor += vec3(
        0.035,
        0.024,
        0.006
    ) * highLight;

    // Gold intensity
    c.rgb = mix(
        originalColor,
        amberColor,
        0.72
    );

    float alpha = c.a * vBreathe * uFade;

    if (alpha < 0.004) {
        discard;
    }

    gl_FragColor = vec4(c.rgb, alpha);
}
`;


let activeCleanup = null;

export function initCloudScenes() {
    const container = document.getElementById('heroCloudScene');

    if (!container) {
        console.warn('[NOCTIS] Hero cloud container not found.');
        return;
    }

    if (activeCleanup) {
        activeCleanup();
    }

    let disposed = false;
let animationFrame = 0;
let resizeObserver = null;
let intersectionObserver = null;
let isInViewport = false;

    let atlas = null;
    let maxRadius = 2.8;

    let elapsed = 0;
    let ringRotation = 0;
    let previousTime = 0;

    const cloudLayers = [];

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        22,
        1,
        0.1,
        100
    );

    const mouse = new THREE.Vector2(0, 0);
    const mouseTarget = new THREE.Vector2(0, 0);
    const mouseWorld = new THREE.Vector2(0, 0);

    let pointerEngaged = 0;
    let pointerEngagedTarget = 0;

    let viewHalfWidth = 1;
    let viewHalfHeight = 1;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            premultipliedAlpha: false
        });
    } catch (error) {
        console.error('[NOCTIS] WebGL error:', error);
        container.classList.add('cloud-scene--fallback');
        return;
    }

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.25)
    );

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.domElement.setAttribute('aria-hidden', 'true');

    renderer.domElement.style.cssText = `
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        pointer-events: none;
    `;

    // ==========================================
    // ENIGMA-STYLE AMBER CENTER LIGHT
    // ==========================================

    container.style.background = `
        radial-gradient(
            54% 52% at 52% 44%,
            #e1c19a 0%,
            #c19070 30%,
            #8a4a33 58%,
            #4a2418 82%,
            #2b1a12 100%
        )
    `;

    container.style.overflow = 'hidden';

    container.replaceChildren(renderer.domElement);

    // ==========================================
    // CAMERA
    // ==========================================

    function resize() {
        const rect = container.getBoundingClientRect();

        const width = Math.round(rect.width);
        const height = Math.round(rect.height);

        if (!width || !height) return;

        const aspect = width / height;

        renderer.setSize(width, height, false);

        camera.aspect = aspect;

        const fovRadians = camera.fov * Math.PI / 180;
        const diagonal = Math.hypot(aspect, 1);

        // Framing tetap dekat agar awan besar
        // dan sebagian formasi mencapai tepi layar.
        camera.position.z =
            0.62 * maxRadius /
            (diagonal * Math.tan(fovRadians / 2));

        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();

        viewHalfHeight =
            camera.position.z * Math.tan(fovRadians / 2);

        viewHalfWidth = viewHalfHeight * aspect;

        mouseWorld.set(
            mouse.x * viewHalfWidth,
            mouse.y * viewHalfHeight
        );

        if (reducedMotion && cloudLayers.length) {
            renderer.render(scene, camera);
        }
    }

    // ==========================================
    // MOUSE INTERACTION
    // ==========================================

    function onPointerMove(event) {
        const rect = container.getBoundingClientRect();

        const inside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;

        if (!inside) {
            pointerEngagedTarget = 0;
            return;
        }

        mouseTarget.set(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            -(((event.clientY - rect.top) / rect.height) * 2 - 1)
        );

        pointerEngagedTarget = 1;
    }


    function onWindowBlur() {
        pointerEngagedTarget = 0;
        mouseTarget.set(0, 0);
    }
// Baca gerakan cursor di seluruh halaman
window.addEventListener(
    'pointermove',
    onPointerMove,
    { passive: true }
);

window.addEventListener('blur', onWindowBlur);

    resize();

    if ('ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);
    } else {
        window.addEventListener('resize', resize);
    }

    // Hentikan render awan saat Hero tidak terlihat
if ('IntersectionObserver' in window) {
    intersectionObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            isInViewport = entry.isIntersecting;

            if (isInViewport) {
                startRender();
            } else {
                stopRender();
            }
        }
    }, {
        rootMargin: '120px 0px',
        threshold: 0
    });

    intersectionObserver.observe(container);
} else {
    isInViewport = true;
}

document.addEventListener('visibilitychange', handleVisibilityChange);

    // ==========================================
    // CLEANUP CLOUD LAYERS
    // ==========================================

    function disposeCloudLayers() {
        cloudLayers.forEach((layer) => {
            layer.root.traverse((object) => {
                if (object.isMesh) {
                    object.geometry.dispose();
                }
            });

            scene.remove(layer.root);
            layer.material.dispose();
        });

        cloudLayers.length = 0;
    }

    // ==========================================
    // ANIMATION
    // ==========================================

    function shouldRender() {
    return (
        !disposed &&
        !reducedMotion &&
        isInViewport &&
        !document.hidden
    );
}

function stopRender() {
    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    }
}

function startRender() {
    if (!animationFrame && shouldRender()) {
        previousTime = 0;
        animationFrame = requestAnimationFrame(render);
    }
}

function handleVisibilityChange() {
    if (document.hidden) {
        stopRender();
    } else {
        startRender();
    }
}

function render(timestamp) {
    animationFrame = 0;

    if (!shouldRender()) return;

    animationFrame = requestAnimationFrame(render);

    const delta = previousTime
        ? Math.min((timestamp - previousTime) / 1000, 0.1)
        : 0;

    previousTime = timestamp;

    elapsed += delta;

    ringRotation += RING_SPEED * delta * (
        1 +
        0.35 *
        Math.sin(elapsed * 0.045) *
        Math.cos(elapsed * 0.017)
    );

    mouse.lerp(
        mouseTarget,
        1 - Math.exp(-4.35 * delta)
    );

    pointerEngaged +=
        (pointerEngagedTarget - pointerEngaged)
        * (1 - Math.exp(-3.08 * delta));

    mouseWorld.set(
        mouse.x * viewHalfWidth,
        mouse.y * viewHalfHeight
    );

    for (const layer of cloudLayers) {
        const u = layer.uniforms;

        u.uTime.value = elapsed;
        u.uRing.value = ringRotation;
        u.uPointer.value = pointerEngaged;
    }

    renderer.render(scene, camera);
}

    // ==========================================
    // LOAD ORIGINAL ENIGMA ASSETS
    // ==========================================

    const gltfLoader = new GLTFLoader();
    const textureLoader = new THREE.TextureLoader();

    Promise.all([
        gltfLoader.loadAsync(MODEL_URL),
        textureLoader.loadAsync(ATLAS_URL)
    ]).then(([gltf, loadedAtlas]) => {

        if (disposed) {
            loadedAtlas.dispose();

            gltf.scene.traverse((object) => {
                if (object.isMesh) {
                    object.geometry.dispose();
                }
            });

            return;
        }

        atlas = loadedAtlas;

        atlas.colorSpace = THREE.NoColorSpace;
        atlas.flipY = false;

        atlas.anisotropy =
            renderer.capabilities.getMaxAnisotropy();

        atlas.minFilter = THREE.LinearMipmapLinearFilter;
        atlas.magFilter = THREE.LinearFilter;
        atlas.generateMipmaps = true;
        atlas.needsUpdate = true;

        const layerConfigs = [
            {
                // Lapisan utama
                scale: 1.00,
                orbitOffset: 0,
                ringSpeed: 1.00,
                fade: 1.00,
                rotation: 0,
                z: 0
            },
            {
                // Lapisan luar untuk memenuhi sisi layar
                scale: 1.10,
                orbitOffset: Math.PI * 0.5,
                ringSpeed: 0.84,
                fade: 0.40,
                rotation: 0.08,
                z: -0.10
            },
            {
                // Lapisan dalam untuk mempertebal lingkaran awan
                scale: 0.84,
                orbitOffset: Math.PI,
                ringSpeed: 1.16,
                fade: 0.43,
                rotation: -0.07,
                z: 0.10
            },
            {
                // Tambahan awan untuk mengisi celah formasi
                scale: 0.72,
                orbitOffset: Math.PI * 1.5,
                ringSpeed: 0.92,
                fade: 0.30,
                rotation: 0.12,
                z: 0.16
            }
        ];

        const sourceRoot = gltf.scene;

        // Ukur radius model asli.
        sourceRoot.traverse((object) => {
            if (!object.isMesh) return;

            const position =
                object.geometry.getAttribute('position');

            if (!position) return;

            for (let i = 0; i < position.count; i++) {
                maxRadius = Math.max(
                    maxRadius,
                    Math.hypot(
                        position.getX(i),
                        position.getY(i)
                    )
                );
            }
        });

        // ======================================
        // CREATE FOUR CLOUD LAYERS
        // ======================================

        layerConfigs.forEach((config, index) => {
            const root = sourceRoot.clone(true);

            root.scale.setScalar(config.scale);
            root.rotation.z = config.rotation;
            root.position.z = config.z;

            const layerUniforms = {
                uTex: { value: atlas },
                uFade: { value: config.fade },
                uTime: { value: 0 },
                uMouseN: { value: mouse },
                uMouseW: { value: mouseWorld },
                uPointer: { value: 0 },
                uRing: { value: 0 },
                uOrbitOffset: { value: config.orbitOffset },
                uRingSpeed: { value: config.ringSpeed }
            };

            const material = new THREE.ShaderMaterial({
                uniforms: layerUniforms,
                vertexShader,
                fragmentShader,
                transparent: true,
                depthWrite: false,
                depthTest: false,
                side: THREE.DoubleSide
            });

            root.traverse((object) => {
                if (!object.isMesh) return;

                const geometry = object.geometry.clone();

                const cardAttribute =
                    geometry.getAttribute('color');

                if (!cardAttribute || cardAttribute.itemSize !== 4) {
                    throw new Error(
                        'Cloud card attribute RGBA tidak ditemukan.'
                    );
                }

                geometry.setAttribute(
                    'aCard',
                    cardAttribute.clone()
                );

                geometry.deleteAttribute('color');

                object.geometry = geometry;
                object.material = material;
                object.frustumCulled = false;
                object.renderOrder = index;
            });

            scene.add(root);

            cloudLayers.push({
                root,
                material,
                uniforms: layerUniforms
            });
        });

        // Geometri model sumber tidak diperlukan lagi.
        sourceRoot.traverse((object) => {
            if (object.isMesh) {
                object.geometry.dispose();
            }
        });

        container.classList.remove('cloud-scene--fallback');

        resize();

        console.info(
            '[NOCTIS] Four Enigma-style cloud layers loaded.'
        );

        if (reducedMotion) {
    renderer.render(scene, camera);
} else {
    startRender();
}

    }).catch((error) => {
        if (disposed) return;

        console.error(
            '[NOCTIS] Failed to load cloud assets:',
            error
        );

        disposeCloudLayers();

        atlas?.dispose();
        atlas = null;

        container.classList.add('cloud-scene--fallback');
    });

    // ==========================================
    // FINAL CLEANUP
    // ==========================================

    activeCleanup = () => {
        if (disposed) return;

        disposed = true;

        cancelAnimationFrame(animationFrame);stopRender();

intersectionObserver?.disconnect();

document.removeEventListener(
    'visibilitychange',
    handleVisibilityChange
);

        window.removeEventListener('blur', onWindowBlur);
        window.removeEventListener('resize', resize);

        resizeObserver?.disconnect();

        disposeCloudLayers();

        atlas?.dispose();
        atlas = null;

        renderer.dispose();
        renderer.domElement.remove();

        activeCleanup = null;
    };
}
