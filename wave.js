/* ═══════════════════════════════════════════════════════════
   ENTERPRISE SYNCHRONIZATION — 3D Electrical Energy Field
   
   A glowing particle network with electrical arcs between 
   nodes — representing the electromagnetic field of 
   organizational energy. Dispersed particles transform 
   into synchronized, aligned flow on scroll.
   
   Uses Three.js with custom shader materials.
   ═══════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ─── HERO ENERGY FIELD ─────────────────────────────────
    initHeroEnergyField();

    // ─── FULL FLOW FIELD INTERLUDE ─────────────────────────
    initFlowFieldInterlude();

    /* ═══════════════════════════════════════════════════════
       HERO ENERGY FIELD — Transformation of Energy
       Chaotic blue lines (left) → Central Monolith → Aligned gold lines (right)
       ═══════════════════════════════════════════════════════ */
    function initHeroEnergyField() {
        const container = document.getElementById('wave-container');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        // Center the camera to perfectly align the Torus in the middle of the page
        const camera = new THREE.PerspectiveCamera(50, container.offsetWidth / container.offsetHeight, 0.1, 1000);
        camera.position.set(0, 0, 10);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.offsetWidth, container.offsetHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        // Procedural Glow Texture for particles
        const glowCanvas = document.createElement('canvas');
        glowCanvas.width = 64;
        glowCanvas.height = 64;
        const gctx = glowCanvas.getContext('2d');
        const gradient = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.5, 'rgba(128, 128, 128, 0.2)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        gctx.fillStyle = gradient;
        gctx.fillRect(0, 0, 64, 64);
        const glowTex = new THREE.CanvasTexture(glowCanvas);

        // ─── LEFT SIDE: CHAOTIC BLUE ENERGY ──────────────────
        const STRAND_COUNT = 100;
        const POINTS_PER_STRAND = 40;
        
        const leftGeo = new THREE.BufferGeometry();
        const leftPositions = new Float32Array(STRAND_COUNT * POINTS_PER_STRAND * 3);
        const leftColors = new Float32Array(STRAND_COUNT * POINTS_PER_STRAND * 3);
        
        const leftParams = [];
        const colorGold1 = new THREE.Color(0xD4A843);
        const colorGold2 = new THREE.Color(0xF5C342);
        const colorGold3 = new THREE.Color(0xFFE8A0);

        for (let i = 0; i < STRAND_COUNT; i++) {
            leftParams.push({
                y: (Math.random() - 0.5) * 30, // Extremely wide initial spread
                z: (Math.random() - 0.5) * 15,
                speed: Math.random() * 0.4 + 0.15, // Halved speed for calmness
                phase: Math.random() * Math.PI * 2,
                chaosScale: Math.random() * 4.0 + 2.0, // High amplitude, large waves
                color: Math.random() > 0.8 ? colorGold3 : (Math.random() > 0.4 ? colorGold2 : colorGold1)
            });

            for (let j = 0; j < POINTS_PER_STRAND; j++) {
                const idx = (i * POINTS_PER_STRAND + j) * 3;
                const c = leftParams[i].color;
                // Fade in from left, bright at center (t=1)
                const t = j / (POINTS_PER_STRAND - 1);
                // Use a smoothstep-like fade
                const alpha = t < 0.2 ? (t / 0.2) : (t > 0.9 ? (1 - t) / 0.1 : 1.0); 
                leftColors[idx] = c.r * alpha;
                leftColors[idx + 1] = c.g * alpha;
                leftColors[idx + 2] = c.b * alpha;
            }
        }
        leftGeo.setAttribute('position', new THREE.BufferAttribute(leftPositions, 3));
        leftGeo.setAttribute('color', new THREE.BufferAttribute(leftColors, 3));

        const leftMat = new THREE.LineBasicMaterial({
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            opacity: 0.6
        });
        
        // Draw strands individually so they don't connect to each other
        const leftLines = [];
        for (let i = 0; i < STRAND_COUNT; i++) {
            const geo = new THREE.BufferGeometry();
            const pos = new Float32Array(POINTS_PER_STRAND * 3);
            const col = new Float32Array(POINTS_PER_STRAND * 3);
            for(let j=0; j<POINTS_PER_STRAND; j++){
                const srcIdx = (i * POINTS_PER_STRAND + j) * 3;
                col[j*3] = leftColors[srcIdx];
                col[j*3+1] = leftColors[srcIdx+1];
                col[j*3+2] = leftColors[srcIdx+2];
            }
            geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
            const line = new THREE.Line(geo, leftMat);
            line.frustumCulled = false; // Prevent clipping when lines stretch beyond initial bounds
            leftLines.push({ geo: geo, params: leftParams[i] });
            scene.add(line);
        }

        // ─── RIGHT SIDE: 5 GOLDEN ARROWS ─────────────
        const RIGHT_STRAND_COUNT = 5; 
        const rightParams = [];
        const rightArrowGroup = new THREE.Group();
        
        // 5 distinct vertical positions for the arrows (scaled down slightly)
        const arrowYPositions = [1.6, 0.8, 0, -0.8, -1.6];

        for (let i = 0; i < RIGHT_STRAND_COUNT; i++) {
            rightParams.push({
                y: arrowYPositions[i],
                z: 0,
                color: colorGold2
            });
        }

        const rightMat = new THREE.LineBasicMaterial({
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            linewidth: 3,
            opacity: 1.0
        });

        const rightLines = [];
        for (let i = 0; i < RIGHT_STRAND_COUNT; i++) {
            const geo = new THREE.BufferGeometry();
            const pos = new Float32Array(POINTS_PER_STRAND * 3);
            const col = new Float32Array(POINTS_PER_STRAND * 3);
            const c = rightParams[i].color;
            for(let j=0; j<POINTS_PER_STRAND; j++){
                const t = j / (POINTS_PER_STRAND - 1);
                // Bright at center (t=0), fade out to right (t=1)
                const alpha = t < 0.1 ? (t / 0.1) : (t > 0.6 ? (1 - t) / 0.4 : 1.0);
                col[j*3] = c.r * alpha;
                col[j*3+1] = c.g * alpha;
                col[j*3+2] = c.b * alpha;
            }
            geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
            const line = new THREE.Line(geo, rightMat);
            line.frustumCulled = false; // Prevent clipping
            rightLines.push({ geo: geo, params: rightParams[i] });
            rightArrowGroup.add(line);
        }
        scene.add(rightArrowGroup);

        // ─── CENTRAL SYNCHRONIZER (GOLDEN TORUS) ──────────────────
        const monolithGroup = new THREE.Group();
        monolithGroup.position.set(0, 0, 0); // perfectly centered

        // 3D Golden Ring (Torus) - slightly smaller
        const torusGeo = new THREE.TorusGeometry(2.2, 0.35, 16, 64);
        torusGeo.rotateY(Math.PI / 4); // Angled slightly so we see inside it
        
        const torusMat = new THREE.MeshBasicMaterial({ 
            color: 0xF5C342, 
            transparent: true, 
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const torusMesh = new THREE.Mesh(torusGeo, torusMat);
        monolithGroup.add(torusMesh);

        // Bright core glow filling the torus
        const coreGlowMat = new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xF5C342, // Deeper gold, even less white
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            opacity: 0.5 // Even less intense
        });
        const coreGlow = new THREE.Sprite(coreGlowMat);
        coreGlow.scale.set(3.5, 3.5, 1); // Even smaller
        monolithGroup.add(coreGlow);

        scene.add(monolithGroup);

        // ─── FLOWING PARTICLES ─────────────────────────────────
        const PARTICLE_COUNT = 150;
        
        // Left particles
        const leftParticleGeo = new THREE.BufferGeometry();
        const leftParticlePositions = new Float32Array(PARTICLE_COUNT * 3);
        const leftParticleColors = new Float32Array(PARTICLE_COUNT * 3);
        const leftParticleData = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            leftParticleData.push({
                progress: Math.random(),
                strand: Math.floor(Math.random() * STRAND_COUNT),
                speed: 0.001 + Math.random() * 0.0015, // Halved speed
                baseColor: new THREE.Color(0xF5C342) // Deeper gold
            });
        }
        leftParticleGeo.setAttribute('position', new THREE.BufferAttribute(leftParticlePositions, 3));
        leftParticleGeo.setAttribute('color', new THREE.BufferAttribute(leftParticleColors, 3));

        const leftParticleMat = new THREE.PointsMaterial({
            map: glowTex,
            size: 1.0, // Even smaller particles
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const leftParticleSystem = new THREE.Points(leftParticleGeo, leftParticleMat);
        scene.add(leftParticleSystem);

        // Right particles
        const rightParticleGeo = new THREE.BufferGeometry();
        const rightParticlePos = new Float32Array(PARTICLE_COUNT * 3);
        const rightParticleColors = new Float32Array(PARTICLE_COUNT * 3);
        const rightParticleData = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            rightParticleData.push({
                progress: Math.random(),
                strand: Math.floor(Math.random() * RIGHT_STRAND_COUNT),
                speed: 0.0015 + Math.random() * 0.001, // Halved speed
                baseColor: new THREE.Color(0xF5C342) // Deeper gold
            });
        }
        rightParticleGeo.setAttribute('position', new THREE.BufferAttribute(rightParticlePos, 3));
        rightParticleGeo.setAttribute('color', new THREE.BufferAttribute(rightParticleColors, 3));

        const rightParticleMat = new THREE.PointsMaterial({
            map: glowTex,
            size: 0.6, // Even smaller particles
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const rightParticleSystem = new THREE.Points(rightParticleGeo, rightParticleMat);
        scene.add(rightParticleSystem);


        // ─── ANIMATION LOOP ────────────────────────────────────
        let heroTime = 0;
        let heroAnimId;
        let mouseX = 0, mouseY = 0;
        let targetRotX = 0, targetRotY = 0;

        container.addEventListener('mousemove', (e) => {
            const rect = container.getBoundingClientRect();
            mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            mouseY = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
        });

        function animateHeroField() {
            heroTime += 0.0025; // Much slower overall animation (calming)

            // 1. Update Left Strands (Chaotic)
            leftLines.forEach((strand, i) => {
                const pos = strand.geo.attributes.position.array;
                const p = strand.params;
                for (let j = 0; j < POINTS_PER_STRAND; j++) {
                    const t = j / (POINTS_PER_STRAND - 1); // 0 (far left) to 1 (center)
                    const x = -25 + t * 26.5; // Start at -25 (offscreen), end at 1.5
                    
                    // Chaos decreases as it approaches the center (t=1)
                    const chaos = Math.pow(1 - t, 2.5) * p.chaosScale; 
                    
                    const ny = Math.sin(x * 1.5 + heroTime * p.speed * 2 + p.phase) * chaos;
                    const nz = Math.cos(x * 2.0 + heroTime * p.speed + p.phase * 1.5) * chaos;

                    pos[j*3] = x;
                    pos[j*3+1] = p.y * Math.pow(1 - t, 2.0) + ny; // Converge to y=0
                    pos[j*3+2] = p.z * (1 - t) + nz;             // Converge to z=0
                }
                strand.geo.attributes.position.needsUpdate = true;
            });

            // 2. Update Right Strands (Synchronized / Linear)
            rightLines.forEach((strand, i) => {
                const pos = strand.geo.attributes.position.array;
                const p = strand.params;
                for (let j = 0; j < POINTS_PER_STRAND; j++) {
                    const t = j / (POINTS_PER_STRAND - 1); // 0 (center) to 1 (far right)
                    const x = 1.5 + t * 7.5; // Start at 1.5, end at 9.0 (visible on screen)
                    
                    pos[j*3] = x;
                    pos[j*3+1] = p.y; 
                    pos[j*3+2] = p.z; 
                }
                strand.geo.attributes.position.needsUpdate = true;
            });

            // 3. Update Traveling Particles
            const lpp = leftParticleGeo.attributes.position.array;
            const lpc = leftParticleGeo.attributes.color.array;
            leftParticleData.forEach((pd, i) => {
                pd.progress += pd.speed;
                if(pd.progress > 1) {
                    pd.progress = 0;
                    pd.strand = Math.floor(Math.random() * STRAND_COUNT);
                }
                // Interpolate along the strand
                const strandPos = leftLines[pd.strand].geo.attributes.position.array;
                const exactIdx = pd.progress * (POINTS_PER_STRAND - 1);
                const idx1 = Math.floor(exactIdx);
                const idx2 = Math.min(idx1 + 1, POINTS_PER_STRAND - 1);
                const frac = exactIdx - idx1;
                
                lpp[i*3] = strandPos[idx1*3] + (strandPos[idx2*3] - strandPos[idx1*3]) * frac;
                lpp[i*3+1] = strandPos[idx1*3+1] + (strandPos[idx2*3+1] - strandPos[idx1*3+1]) * frac;
                lpp[i*3+2] = strandPos[idx1*3+2] + (strandPos[idx2*3+2] - strandPos[idx1*3+2]) * frac;

                // Fade particles at edges (smoothstep)
                const alpha = pd.progress < 0.2 ? (pd.progress / 0.2) : (pd.progress > 0.9 ? (1 - pd.progress) / 0.1 : 1.0);
                lpc[i*3] = pd.baseColor.r * alpha;
                lpc[i*3+1] = pd.baseColor.g * alpha;
                lpc[i*3+2] = pd.baseColor.b * alpha;
            });
            leftParticleGeo.attributes.position.needsUpdate = true;
            leftParticleGeo.attributes.color.needsUpdate = true;

            const rpp = rightParticleGeo.attributes.position.array;
            const rpc = rightParticleGeo.attributes.color.array;
            rightParticleData.forEach((pd, i) => {
                pd.progress += pd.speed;
                if(pd.progress > 1) {
                    pd.progress = 0;
                    pd.strand = Math.floor(Math.random() * RIGHT_STRAND_COUNT);
                }
                const strandPos = rightLines[pd.strand].geo.attributes.position.array;
                const exactIdx = pd.progress * (POINTS_PER_STRAND - 1);
                const idx1 = Math.floor(exactIdx);
                const idx2 = Math.min(idx1 + 1, POINTS_PER_STRAND - 1);
                const frac = exactIdx - idx1;
                
                rpp[i*3] = strandPos[idx1*3] + (strandPos[idx2*3] - strandPos[idx1*3]) * frac;
                rpp[i*3+1] = strandPos[idx1*3+1] + (strandPos[idx2*3+1] - strandPos[idx1*3+1]) * frac;
                rpp[i*3+2] = strandPos[idx1*3+2] + (strandPos[idx2*3+2] - strandPos[idx1*3+2]) * frac;

                // Fade particles at edges
                const alpha = pd.progress < 0.1 ? (pd.progress / 0.1) : (pd.progress > 0.6 ? (1 - pd.progress) / 0.4 : 1.0);
                rpc[i*3] = pd.baseColor.r * alpha;
                rpc[i*3+1] = pd.baseColor.g * alpha;
                rpc[i*3+2] = pd.baseColor.b * alpha;
            });
            rightParticleGeo.attributes.position.needsUpdate = true;
            rightParticleGeo.attributes.color.needsUpdate = true;

            // 4. Monolith Breathing and Interaction
            coreGlow.material.opacity = 0.5 + Math.sin(heroTime * 2.0) * 0.15;
            
            // Mouse Parallax
            targetRotX = mouseY * 0.1;
            targetRotY = mouseX * 0.15;
            scene.rotation.x += (targetRotX - scene.rotation.x) * 0.05;
            scene.rotation.y += (targetRotY - scene.rotation.y) * 0.05;

            // Slight camera drift
            camera.position.x = Math.sin(heroTime * 0.3) * 0.5;
            camera.position.y = Math.cos(heroTime * 0.2) * 0.3;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
            heroAnimId = requestAnimationFrame(animateHeroField);
        }

        // Observe visibility
        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!heroAnimId) animateHeroField();
                } else {
                    cancelAnimationFrame(heroAnimId);
                    heroAnimId = null;
                }
            });
        }, { threshold: 0 });

        heroObserver.observe(container);

        window.addEventListener('resize', () => {
            camera.aspect = container.offsetWidth / container.offsetHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.offsetWidth, container.offsetHeight);
        });
    }

    /* ═══════════════════════════════════════════════════════
       FLOW FIELD INTERLUDE — Full-screen transformation
       Dispersed electrical energy → Synchronized flow
       ═══════════════════════════════════════════════════════ */
    function initFlowFieldInterlude() {
        const canvas = document.getElementById('flow-field-canvas');
        if (!canvas || typeof THREE === 'undefined') return;

        const container = canvas.parentElement;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(60, container.offsetWidth / container.offsetHeight, 0.1, 1000);
        camera.position.set(0, 0, 7);

        const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
        renderer.setSize(container.offsetWidth, container.offsetHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x0a0a0a, 1);

        // Glow texture
        const glowCanvas2 = document.createElement('canvas');
        glowCanvas2.width = 64;
        glowCanvas2.height = 64;
        const gctx2 = glowCanvas2.getContext('2d');
        const grad2 = gctx2.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad2.addColorStop(0, 'rgba(245, 195, 66, 1)');
        grad2.addColorStop(0.2, 'rgba(212, 168, 67, 0.7)');
        grad2.addColorStop(0.5, 'rgba(212, 168, 67, 0.2)');
        grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        gctx2.fillStyle = grad2;
        gctx2.fillRect(0, 0, 64, 64);
        const glowTex2 = new THREE.CanvasTexture(glowCanvas2);

        // ─── ENERGY PARTICLES ──────────────────────────────
        const PARTICLE_COUNT = 2000;
        const positions = new Float32Array(PARTICLE_COUNT * 3);
        const colors = new Float32Array(PARTICLE_COUNT * 3);
        const sizes = new Float32Array(PARTICLE_COUNT);
        const velocities = [];
        const phases = new Float32Array(PARTICLE_COUNT);

        const goldColor = new THREE.Color(0xD4A843);
        const amberColor = new THREE.Color(0xF5C342);
        const brightColor = new THREE.Color(0xFFE8A0);

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 16;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

            velocities.push(new THREE.Vector3(
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.01
            ));

            phases[i] = Math.random() * Math.PI * 2;
            sizes[i] = Math.random() * 4 + 1;

            const t = Math.random();
            const c = t > 0.85 ? brightColor : (t > 0.4 ? goldColor : amberColor);
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const particleMat = new THREE.PointsMaterial({
            map: glowTex2,
            size: 0.08,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        // ─── ELECTRICAL CONNECTION LINES ───────────────────
        // Dynamic lines that form between nearby particles
        const MAX_LINES = 200;
        const linePositions = new Float32Array(MAX_LINES * 6); // 2 points * 3 coords
        const lineColors = new Float32Array(MAX_LINES * 6);
        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
        lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

        const lineMat = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.25,
            blending: THREE.AdditiveBlending
        });

        const linesMesh = new THREE.LineSegments(lineGeo, lineMat);
        scene.add(linesMesh);

        // ─── Central energy core ───────────────────────────
        const coreMat = new THREE.SpriteMaterial({
            map: glowTex2,
            transparent: true,
            blending: THREE.AdditiveBlending,
            opacity: 0.4,
            color: 0xD4A843
        });
        const coreSprite = new THREE.Sprite(coreMat);
        coreSprite.scale.set(3, 3, 1);
        scene.add(coreSprite);

        // ─── TIME-DRIVEN SYNC ────────────────────────────
        let syncProgress = 0;
        let flowStartTime = Date.now();

        function updateSyncTime() {
            const elapsed = Date.now() - flowStartTime;
            if (elapsed > 3000) {
                // Transition over 3 seconds
                const progress = (elapsed - 3000) / 3000;
                syncProgress = Math.max(0, Math.min(1, progress));
            }
        }

        let flowTime = 0;
        let flowAnimId;

        function animateFlowField() {
            updateSyncTime();
            flowTime += 0.008;

            const pos = particles.geometry.attributes.position.array;

            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const idx = i * 3;
                const px = pos[idx];
                const py = pos[idx + 1];
                const pz = pos[idx + 2];
                const phase = phases[i];
                const vel = velocities[i];

                // Chaotic random movement
                const chaosDx = Math.sin(flowTime * 1.5 + phase) * 0.01 + (Math.random() - 0.5) * 0.005;
                const chaosDy = Math.cos(flowTime * 1.2 + phase * 1.3) * 0.008 + (Math.random() - 0.5) * 0.004;
                const chaosDz = Math.sin(flowTime * 0.8 + phase * 0.7) * 0.006;

                // Synchronized: converge into flowing wave streams
                const streamY = Math.sin(px * 0.3 + flowTime) * 1.5;
                const streamZ = Math.cos(px * 0.5 + flowTime * 0.8) * 0.5;
                const syncDx = 0.02;
                const syncDy = (streamY - py) * 0.008;
                const syncDz = (streamZ - pz) * 0.006;

                // Blend
                const dx = chaosDx * (1 - syncProgress) + syncDx * syncProgress;
                const dy = chaosDy * (1 - syncProgress) + syncDy * syncProgress;
                const dz = chaosDz * (1 - syncProgress) + syncDz * syncProgress;

                pos[idx] += dx;
                pos[idx + 1] += dy;
                pos[idx + 2] += dz;

                // Wrap
                if (pos[idx] > 8) pos[idx] = -8;
                if (pos[idx] < -8) pos[idx] = 8;
                if (pos[idx + 1] > 5) pos[idx + 1] = -5;
                if (pos[idx + 1] < -5) pos[idx + 1] = 5;
                if (pos[idx + 2] > 4) pos[idx + 2] = -4;
                if (pos[idx + 2] < -4) pos[idx + 2] = 4;
            }
            particles.geometry.attributes.position.needsUpdate = true;

            // Update dynamic connection lines
            let lineIdx = 0;
            const lp = linesMesh.geometry.attributes.position.array;
            const lc = linesMesh.geometry.attributes.color.array;
            const connectionDist = 1.2 + syncProgress * 0.5;

            // Only check a subset each frame for performance
            const sampleSize = Math.min(300, PARTICLE_COUNT);
            for (let i = 0; i < sampleSize && lineIdx < MAX_LINES; i++) {
                const ai = (i * 7 + Math.floor(flowTime * 10)) % PARTICLE_COUNT;
                const ax = pos[ai * 3], ay = pos[ai * 3 + 1], az = pos[ai * 3 + 2];

                for (let j = i + 1; j < sampleSize && lineIdx < MAX_LINES; j++) {
                    const bi = (j * 7 + Math.floor(flowTime * 10)) % PARTICLE_COUNT;
                    const bx = pos[bi * 3], by = pos[bi * 3 + 1], bz = pos[bi * 3 + 2];

                    const dx = ax - bx, dy = ay - by, dz = az - bz;
                    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

                    if (dist < connectionDist) {
                        const opacity = (1 - dist / connectionDist);
                        const li = lineIdx * 6;
                        lp[li] = ax; lp[li + 1] = ay; lp[li + 2] = az;
                        lp[li + 3] = bx; lp[li + 4] = by; lp[li + 5] = bz;
                        lc[li] = 0.83 * opacity; lc[li + 1] = 0.66 * opacity; lc[li + 2] = 0.26 * opacity;
                        lc[li + 3] = 0.83 * opacity; lc[li + 4] = 0.66 * opacity; lc[li + 5] = 0.26 * opacity;
                        lineIdx++;
                    }
                }
            }

            // Zero out unused lines
            for (let i = lineIdx; i < MAX_LINES; i++) {
                const li = i * 6;
                lp[li] = lp[li + 1] = lp[li + 2] = 0;
                lp[li + 3] = lp[li + 4] = lp[li + 5] = 0;
            }
            linesMesh.geometry.attributes.position.needsUpdate = true;
            linesMesh.geometry.attributes.color.needsUpdate = true;

            // Core glow pulses
            const coreScale = 2 + Math.sin(flowTime * 0.5) * 0.5 + syncProgress * 2;
            coreSprite.scale.set(coreScale, coreScale, 1);
            coreSprite.material.opacity = 0.2 + syncProgress * 0.3;

            // Camera
            camera.position.x = Math.sin(flowTime * 0.1) * 0.5;
            camera.position.y = Math.sin(flowTime * 0.15) * 0.3;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
            flowAnimId = requestAnimationFrame(animateFlowField);
        }

        const flowObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!flowAnimId) animateFlowField();
                } else {
                    cancelAnimationFrame(flowAnimId);
                    flowAnimId = null;
                }
            });
        }, { threshold: 0 });

        flowObserver.observe(container);

        window.addEventListener('resize', () => {
            camera.aspect = container.offsetWidth / container.offsetHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.offsetWidth, container.offsetHeight);
        });
    }

})();
