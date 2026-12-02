
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_URL = new URL('../hero-clouds.glb', import.meta.url).href;
const BACK_URL = new URL('../footer-clouds-back.webp', import.meta.url).href;
const FRONT_URL = new URL('../footer-clouds-front.webp', import.meta.url).href;

const vertexShader = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;
uniform float uReveal;
uniform float uParallax;
uniform float uMotion;

varying vec2 vUv;

float hash(vec2 p) {
    return fract(
        sin(dot(p, vec2(127.1, 311.7))) * 43758.5453
    );
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
    );
}

void main() {
    vUv = uv;

    vec3 p = position;
    float m = uMotion;

    // Cloud reveal.
    float reveal = clamp(uReveal, 0.0, 1.0);
    p.y -= (1.0 - reveal) * 0.30;

    // Natural ambient cloud movement.
    float drift = noise(p.xy * 0.7 + uTime * 0.10) - 0.5;

    p.z += drift * 0.10 * m * reveal;

    p.x +=
        sin(p.y * 1.4 + uTime * 0.22)
        * 0.025 * m * reveal;

    // Cursor parallax.
    vec2 mouseOffset =
        uMouse * uParallax * m * reveal;

    p.xy += mouseOffset;

    // Gentle cloud reshaping following the cursor.
    p.xy += vec2(
        sin(p.y * 2.5 + uTime * 0.4),
        cos(p.x * 2.5 + uTime * 0.4)
    ) * length(uMouse) * 0.04 * m * reveal;

    gl_Position =
        projectionMatrix *
        modelViewMatrix *
        vec4(p, 1.0);
}
`;

const fragmentShader = /* glsl */ `
uniform sampler2D uTex;
uniform float uReveal;
uniform vec2 uTexel;

varying vec2 vUv;

void main() {
    vec4 c = texture2D(uTex, vUv);

    // Smooth the cloud silhouette.
    vec2 o = uTexel * 1.5;

    vec4 blur =
          texture2D(uTex, vUv + vec2( o.x,       o.y * 0.5))
        + texture2D(uTex, vUv + vec2(-o.x * 0.5,  o.y))
        + texture2D(uTex, vUv + vec2(-o.x,      -o.y * 0.5))
        + texture2D(uTex, vUv + vec2( o.x * 0.5,-o.y));

    c = mix(c, blur * 0.25, 0.45);

    // Feather the texture edges.
    float fx =
        smoothstep(0.0, 0.05, vUv.x) *
        smoothstep(0.0, 0.05, 1.0 - vUv.x);

    float fy =
        smoothstep(0.0, 0.05, vUv.y) *
        smoothstep(0.0, 0.05, 1.0 - vUv.y);

    // Premultiplied alpha.
    c *= fx * fy * clamp(uReveal, 0.0, 1.0);

    if (c.a < 0.004) discard;

    gl_FragColor = c;
}
`;

let activeCleanup = null;

export function initFooterClouds() {
    const container = document.getElementById('footerCloudScene');
    const footer = container?.closest('.og-footer-section');

    if (!container || !footer) {
        console.warn('[NOCTIS] Footer cloud container not found.');
        return;
    }

    // Clean up previous instance.
    if (activeCleanup) {
        activeCleanup();
    }

    let disposed = false;
    let visible = false;
    let raf = 0;

    let resizeObserver = null;
    let intersectionObserver = null;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    // ======================================
    // WEBGL CANVAS
    // ======================================

    const canvas = document.createElement('canvas');

    canvas.className = 'footer-clouds-webgl';
    canvas.setAttribute('aria-hidden', 'true');

    Object.assign(canvas.style, {
        position: 'absolute',
        inset: '0',
        width: '100%',
        height: '100%',
        opacity: '0',
        pointerEvents: 'none',
        transition: 'opacity .8s ease'
    });

    container.appendChild(canvas);

    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true
        });
    } catch (error) {
        canvas.remove();

        console.error(
            '[NOCTIS] Footer WebGL unavailable:',
            error
        );

        return;
    }

    // Performance optimization.
    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.25)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();

    let modelWidth = 2.675;
    let modelHeight = 2;
    let textureAspect = 1200 / 553;

    const camera = new THREE.OrthographicCamera(
        -modelWidth / 2,
        modelWidth / 2,
        modelHeight / 2,
        -modelHeight / 2,
        -10,
        10
    );

    camera.position.z = 4;

    const targetMouse = new THREE.Vector2(0, 0);
    const layers = [];

    let geometry = null;

    let revealTarget = 0;
    let widthCache = 0;
    let heightCache = 0;

    const clock = new THREE.Clock();

    // ======================================
    // TEXTURE LOADER
    // ======================================

    async function loadTexture(url) {
        const texture = await new THREE.TextureLoader().loadAsync(url);

        // Preserve the existing custom shader texture color handling.
        texture.colorSpace = THREE.NoColorSpace;
        texture.flipY = false;
        texture.premultiplyAlpha = true;

        // Limit anisotropy to reduce GPU workload.
        texture.anisotropy = Math.min(
            renderer.capabilities.getMaxAnisotropy(),
            4
        );

        texture.needsUpdate = true;

        return texture;
    }

    // ======================================
    // RESPONSIVE RESIZE
    // ======================================

    function resize() {
        if (disposed) return;

        const rect = container.getBoundingClientRect();

        const width = Math.round(rect.width);
        const height = Math.round(rect.height);

        if (!width || !height) return;

        if (
            width === widthCache &&
            height === heightCache
        ) return;

        widthCache = width;
        heightCache = height;

        renderer.setSize(width, height, false);

        const aspect = width / height;

        camera.left = -aspect;
        camera.right = aspect;
        camera.top = 1;
        camera.bottom = -1;

        camera.updateProjectionMatrix();

        const isMobile = width < 782;

        const imageWidth =
            2 * aspect * (isMobile ? 1.95 : 1);

        const imageHeight =
            imageWidth / textureAspect;

        layers.forEach((layer) => {
            const scaleX =
                imageWidth / modelWidth * layer.scale;

            const scaleY =
                imageHeight / modelHeight * layer.scale;

            layer.mesh.scale.set(
                scaleX,
                scaleY,
                1
            );

            layer.mesh.position.y =
                imageHeight * layer.scale / 2
                - 1
                - imageHeight * layer.drop;
        });

        if (reducedMotion && layers.length) {
            renderer.render(scene, camera);
        }
    }

    // ======================================
    // MOUSE & TOUCH INTERACTION
    // ======================================

    function updateTargetFromClient(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const mouseX =
            (clientX - rect.left) /
            rect.width * 2 - 1;

        const mouseY =
            -(
                (clientY - rect.top) /
                rect.height * 2 - 1
            );

        targetMouse.set(
            THREE.MathUtils.clamp(mouseX, -1, 1) * (modelWidth / 2),
            THREE.MathUtils.clamp(mouseY, -1, 1) * (modelHeight / 2)
        );
    }

    function handlePointerMove(event) {
        updateTargetFromClient(event.clientX, event.clientY);
    }

    function handleTouchMove(event) {
        const touch = event.touches && event.touches[0];

        if (!touch) return;

        updateTargetFromClient(
            touch.clientX,
            touch.clientY
        );
    }

    function handlePointerLeave() {
        targetMouse.set(0, 0);
    }

    // ======================================
    // ANIMATION LOOP
    // ======================================

    function stopAnimation() {
        if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
    }

    function shouldAnimate() {
        return (
            !disposed &&
            visible &&
            !document.hidden &&
            !reducedMotion
        );
    }

    function startAnimation() {
        if (!raf && shouldAnimate()) {
            raf = requestAnimationFrame(animate);
        }
    }

    function handleVisibilityChange() {
        if (document.hidden) {
            stopAnimation();
        } else {
            startAnimation();
        }
    }

    function animate() {
        raf = 0;

        if (!shouldAnimate()) return;

        // Limit delta to prevent jumps after a long frame.
        const delta = Math.min(clock.getDelta(), 0.05);
        const time = clock.elapsedTime;

        layers.forEach((layer) => {
            const u = layer.uniforms;

            u.uTime.value = time;

            // Frame-rate independent mouse movement.
            const mouseEase = 1 - Math.exp(-5 * delta);

            u.uMouse.value.lerp(
                targetMouse,
                mouseEase
            );

            // Smooth cloud reveal.
            const revealEase = 1 - Math.exp(-4 * delta);

            u.uReveal.value +=
                (revealTarget - u.uReveal.value) * revealEase;
        });

        renderer.render(scene, camera);

        raf = requestAnimationFrame(animate);
    }

    // ======================================
    // CLEANUP
    // ======================================

    function cleanup() {
        if (disposed) return;

        disposed = true;

        // Stop rendering.
        stopAnimation();

        // Disconnect observers.
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();

        // Remove document listener.
        document.removeEventListener(
            'visibilitychange',
            handleVisibilityChange
        );

        // Remove footer pointer listeners.
        footer.removeEventListener('pointerdown', handlePointerMove);
        footer.removeEventListener('pointermove', handlePointerMove);
        footer.removeEventListener('pointerup', handlePointerLeave);
        footer.removeEventListener('pointercancel', handlePointerLeave);
        footer.removeEventListener('pointerleave', handlePointerLeave);

        // Remove footer touch listeners.
        footer.removeEventListener('touchstart', handleTouchMove);
        footer.removeEventListener('touchmove', handleTouchMove);
        footer.removeEventListener('touchend', handlePointerLeave);
        footer.removeEventListener('touchcancel', handlePointerLeave);

        // Remove resize fallback listener.
        window.removeEventListener('resize', resize);

        // Dispose materials.
        layers.forEach((layer) => {
            scene.remove(layer.mesh);
            layer.material.dispose();
        });

        // Dispose geometry.
        geometry?.dispose();

        // Dispose textures.
        layers.forEach((layer) => {
            layer.uniforms.uTex.value.dispose();
        });

        // Dispose WebGL renderer.
        renderer.dispose();

        canvas.remove();

        if (activeCleanup === cleanup) {
            activeCleanup = null;
        }
    }

    // ======================================
    // INITIALIZATION
    // ======================================

    async function initialize() {
        try {
            const gltfLoader = new GLTFLoader();

            const [gltf, backTexture, frontTexture] =
                await Promise.all([
                    gltfLoader.loadAsync(MODEL_URL),
                    loadTexture(BACK_URL),
                    loadTexture(FRONT_URL)
                ]);

            if (disposed) {
                backTexture.dispose();
                frontTexture.dispose();
                return;
            }

            // Get the dense cloud mesh.
            gltf.scene.traverse((child) => {
                if (child.isMesh && !geometry) {
                    geometry = child.geometry;
                }
            });

            if (!geometry) {
                throw new Error(
                    'Cloud geometry not found in hero-clouds.glb'
                );
            }

            geometry.computeBoundingBox();

            const bounds = geometry.boundingBox;

            modelWidth =
                bounds.max.x - bounds.min.x;

            modelHeight =
                bounds.max.y - bounds.min.y;

            textureAspect =
                frontTexture.image.width /
                frontTexture.image.height;

            // ==================================
            // ENIGMA LAYER CONFIGURATION
            // ==================================

            const configurations = [
                {
                    texture: backTexture,
                    z: -0.4,
                    parallax: 0.05,
                    scale: 1.06,
                    drop: 0
                },

                {
                    texture: frontTexture,
                    z: 0,
                    parallax: 0.1,
                    scale: 1,
                    drop: 0.07
                }
            ];

            configurations.forEach((config) => {
                const uniforms = {
                    uTex: {
                        value: config.texture
                    },

                    uTime: {
                        value: 0
                    },

                    uMouse: {
                        value: new THREE.Vector2(0, 0)
                    },

                    uReveal: {
                        value: 0
                    },

                    uParallax: {
                        value: config.parallax
                    },

                    uMotion: {
                        value: reducedMotion ? 0 : 1
                    },

                    uTexel: {
                        value: new THREE.Vector2(
                            1 / config.texture.image.width,
                            1 / config.texture.image.height
                        )
                    }
                };

                const material = new THREE.ShaderMaterial({
                    uniforms,
                    vertexShader,
                    fragmentShader,

                    transparent: true,
                    depthWrite: false,
                    premultipliedAlpha: true
                });

                const mesh = new THREE.Mesh(
                    geometry,
                    material
                );

                mesh.position.z = config.z;

                scene.add(mesh);

                layers.push({
                    mesh,
                    material,
                    uniforms,

                    scale: config.scale,
                    drop: config.drop
                });
            });

            // Initial responsive sizing.
            resize();

            // ==================================
            // RESIZE OBSERVER
            // ==================================

            if ('ResizeObserver' in window) {
                resizeObserver = new ResizeObserver(resize);
                resizeObserver.observe(container);
            } else {
                window.addEventListener(
                    'resize',
                    resize,
                    { passive: true }
                );
            }

            // ==================================
            // MOUSE & TOUCH LISTENERS
            // ==================================

            footer.addEventListener(
                'pointerdown',
                handlePointerMove,
                { passive: true }
            );

            footer.addEventListener(
                'pointermove',
                handlePointerMove,
                { passive: true }
            );

            footer.addEventListener(
                'pointerup',
                handlePointerLeave,
                { passive: true }
            );

            footer.addEventListener(
                'pointercancel',
                handlePointerLeave,
                { passive: true }
            );

            footer.addEventListener(
                'pointerleave',
                handlePointerLeave,
                { passive: true }
            );

            footer.addEventListener(
                'touchstart',
                handleTouchMove,
                { passive: true }
            );

            footer.addEventListener(
                'touchmove',
                handleTouchMove,
                { passive: true }
            );

            footer.addEventListener(
                'touchend',
                handlePointerLeave,
                { passive: true }
            );

            footer.addEventListener(
                'touchcancel',
                handlePointerLeave,
                { passive: true }
            );

            // ==================================
            // INTERSECTION OBSERVER
            // ==================================

            if ('IntersectionObserver' in window) {
                intersectionObserver =
                    new IntersectionObserver(
                        (entries) => {
                            entries.forEach((entry) => {
                                visible = entry.isIntersecting;

                                if (visible) {
                                    revealTarget = 1;
                                    startAnimation();
                                } else {
                                    stopAnimation();
                                }
                            });
                        },
                        {
                            threshold: 0,
                            rootMargin: '100% 0px'
                        }
                    );

                intersectionObserver.observe(container);

            } else {
                // Fallback for older browsers.
                visible = true;
                revealTarget = 1;
            }

            // Pause/resume when browser tab visibility changes.
            document.addEventListener(
                'visibilitychange',
                handleVisibilityChange
            );

            // Fade in canvas.
            requestAnimationFrame(() => {
                if (!disposed) {
                    canvas.style.opacity = '1';
                }
            });

            // ==================================
            // REDUCED MOTION
            // ==================================

            if (reducedMotion) {
                layers.forEach((layer) => {
                    layer.uniforms.uReveal.value = 1;
                });

                renderer.render(scene, camera);

            } else {
                startAnimation();
            }

            console.info(
                '[NOCTIS] Enigma-style footer clouds initialized.'
            );

        } catch (error) {
            console.error(
                '[NOCTIS] Footer cloud initialization failed:',
                error
            );

            cleanup();
        }
    }

    // Register cleanup before asynchronous initialization.
    activeCleanup = cleanup;

    initialize();
}
