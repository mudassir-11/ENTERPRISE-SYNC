/* ═══════════════════════════════════════════════════════════
   ENTERPRISE SYNCHRONIZATION — Main Script
   Particle Network, Scroll Animations, Counters, Dept Map
   ═══════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ─── NAVBAR SCROLL BEHAVIOR ────────────────────────────
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('nav-hamburger');
    const navLinks = document.getElementById('nav-links');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Close mobile menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });

    // ─── SMOOTH SCROLL FOR ANCHOR LINKS ────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ─── SCROLL-TRIGGERED ANIMATIONS (Intersection Observer) ─
    const fadeElements = document.querySelectorAll('.fade-in-element');

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, parseInt(delay));
                fadeObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -60px 0px'
    });

    fadeElements.forEach(el => fadeObserver.observe(el));

    // ─── ANIMATED COUNTERS ─────────────────────────────────
    const counters = document.querySelectorAll('.counter');
    let countersAnimated = false;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersAnimated) {
                countersAnimated = true;
                animateCounters();
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    if (counters.length > 0) {
        counterObserver.observe(counters[0].closest('.cost-cards'));
    }

    function animateCounters() {
        counters.forEach((counter, index) => {
            const target = parseInt(counter.dataset.target);
            const suffix = counter.dataset.suffix || '';
            const duration = 2000;
            const startTime = performance.now() + (index * 200);

            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                if (elapsed < 0) {
                    requestAnimationFrame(updateCounter);
                    return;
                }
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.round(eased * target);
                counter.textContent = current + suffix;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                }
            }
            requestAnimationFrame(updateCounter);
        });
    }

    // ─── HERO PARTICLE NETWORK ─────────────────────────────
    const particleCanvas = document.getElementById('particle-canvas');
    if (particleCanvas) {
        const ctx = particleCanvas.getContext('2d');
        let particles = [];
        let mouseX = -1000;
        let mouseY = -1000;
        let animationId;

        function resizeParticleCanvas() {
            particleCanvas.width = particleCanvas.parentElement.offsetWidth;
            particleCanvas.height = particleCanvas.parentElement.offsetHeight;
        }

        resizeParticleCanvas();
        window.addEventListener('resize', resizeParticleCanvas);

        // Track mouse
        particleCanvas.parentElement.addEventListener('mousemove', (e) => {
            const rect = particleCanvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
        });

        particleCanvas.parentElement.addEventListener('mouseleave', () => {
            mouseX = -1000;
            mouseY = -1000;
        });

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * particleCanvas.width;
                this.y = Math.random() * particleCanvas.height;
                this.vx = (Math.random() - 0.5) * 0.4;
                this.vy = (Math.random() - 0.5) * 0.4;
                this.radius = Math.random() * 2 + 0.5;
                this.opacity = Math.random() * 0.5 + 0.2;
                this.golden = Math.random() > 0.6;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Mouse interaction
                const dx = mouseX - this.x;
                const dy = mouseY - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    this.vx -= (dx / dist) * force * 0.02;
                    this.vy -= (dy / dist) * force * 0.02;
                }

                // Boundaries
                if (this.x < 0 || this.x > particleCanvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > particleCanvas.height) this.vy *= -1;

                // Damping
                this.vx *= 0.999;
                this.vy *= 0.999;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                if (this.golden) {
                    ctx.fillStyle = `rgba(212, 168, 67, ${this.opacity})`;
                } else {
                    ctx.fillStyle = `rgba(232, 228, 221, ${this.opacity * 0.4})`;
                }
                ctx.fill();
            }
        }

        // Create particles
        const particleCount = Math.min(80, Math.floor((particleCanvas.width * particleCanvas.height) / 15000));
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        function drawConnections() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 140) {
                        const opacity = (1 - dist / 140) * 0.15;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(212, 168, 67, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            drawConnections();
            animationId = requestAnimationFrame(animateParticles);
        }

        animateParticles();

        // Cleanup when section not visible
        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!animationId) animateParticles();
                } else {
                    cancelAnimationFrame(animationId);
                    animationId = null;
                }
            });
        }, { threshold: 0 });

        heroObserver.observe(particleCanvas.parentElement);
    }

    // ─── DEPARTMENT MAP ────────────────────────────────────
    const deptData = {
        strategy: {
            title: 'STRATEGY',
            items: [
                'Disconnected strategic priorities',
                'Goals misaligned with execution',
                'No feedback loop from operations',
                'Strategy changes without cascade',
                'Competing departmental agendas'
            ]
        },
        sales: {
            title: 'SALES',
            items: [
                'Demand forecasts disconnected from capacity',
                'Promise dates ignore production reality',
                'Revenue targets misaligned with delivery',
                'Customer expectations set without ops input',
                'Incentives that drive unsynchronized behavior'
            ]
        },
        planning: {
            title: 'PLANNING',
            items: [
                'Plans based on outdated information',
                'No real-time visibility into execution',
                'Planning cycles too slow for reality',
                'Disconnected from supply chain constraints',
                'Batch-oriented thinking in flow environments'
            ]
        },
        engineering: {
            title: 'ENGINEERING',
            items: [
                'Design changes without impact assessment',
                'Engineering specs disconnected from mfg capability',
                'Innovation pipeline misaligned with market needs',
                'Technical debt slowing new development',
                'Siloed engineering knowledge'
            ]
        },
        operations: {
            title: 'OPERATIONS',
            items: [
                'Unreliable schedules',
                'Frequent expediting',
                'Capacity mismatch',
                'Information delays',
                'Firefighting culture'
            ]
        },
        'supply-chain': {
            title: 'SUPPLY CHAIN',
            items: [
                'Supplier variability unmanaged',
                'Inventory buffers hiding problems',
                'Lead time uncertainty',
                'Logistics disconnected from production',
                'Cost optimization without flow consideration'
            ]
        },
        quality: {
            title: 'QUALITY',
            items: [
                'Inspection-based rather than built-in quality',
                'Root causes not addressed systemically',
                'Quality data not driving improvement',
                'Standards disconnected from capability',
                'Cost of poor quality hidden in overhead'
            ]
        },
        finance: {
            title: 'FINANCE',
            items: [
                'Cost accounting that hides true costs',
                'Budget cycles misaligned with operations',
                'Investment decisions ignore flow impact',
                'Financial metrics driving local optimization',
                'Reporting that obscures real performance'
            ]
        },
        'it-data': {
            title: 'IT & DATA',
            items: [
                'Systems that don\'t talk to each other',
                'Data silos preventing visibility',
                'Technology investments without process alignment',
                'Information latency slowing decisions',
                'Digital transformation without synchronization'
            ]
        },
        people: {
            title: 'PEOPLE',
            items: [
                'Skills misaligned with needs',
                'Organizational structure blocking flow',
                'Change fatigue from constant firefighting',
                'Incentives driving wrong behaviors',
                'Knowledge trapped in departments'
            ]
        }
    };

    const deptButtons = document.querySelectorAll('.dept-btn');
    const deptDetailTitle = document.getElementById('dept-detail-title');
    const deptDetailList = document.getElementById('dept-detail-list');

    deptButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            deptButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const dept = btn.dataset.dept;
            const data = deptData[dept];

            if (data) {
                deptDetailTitle.textContent = data.title;
                deptDetailList.innerHTML = data.items.map(item => `<li>${item}</li>`).join('');

                // Highlight node on network map
                if (window.highlightDeptNode) {
                    window.highlightDeptNode(dept);
                }
            }
        });
    });

    // ─── NETWORK MAP CANVAS (Screen 02) ────────────────────
    const networkCanvas = document.getElementById('network-map-canvas');
    if (networkCanvas) {
        const nctx = networkCanvas.getContext('2d');
        let networkAnimId;

        const baseDeptNodes = [
            { id: 'strategy', label: 'Strategy', color: '#22C55E', icon: '◆' },
            { id: 'sales', label: 'Sales', color: '#3B82F6', icon: '◆' },
            { id: 'planning', label: 'Planning', color: '#06B6D4', icon: '◆' },
            { id: 'engineering', label: 'Engineering', color: '#F97316', icon: '◆' },
            { id: 'operations', label: 'Operations', color: '#EF4444', icon: '◆' },
            { id: 'supply-chain', label: 'Supply Chain', color: '#14B8A6', icon: '◆' },
            { id: 'quality', label: 'Quality', color: '#A78BFA', icon: '◆' },
            { id: 'finance', label: 'Finance', color: '#F59E0B', icon: '◆' },
            { id: 'it-data', label: 'IT & Data', color: '#6366F1', icon: '◆' },
            { id: 'people', label: 'People', color: '#EC4899', icon: '◆' }
        ];

        // Dynamically arrange nodes in a perfect synchronized circle
        const deptNodes = baseDeptNodes.map((node, i) => {
            const angle = (i / baseDeptNodes.length) * Math.PI * 2 - Math.PI / 2; // Start top
            return {
                ...node,
                x: 0.5 + Math.cos(angle) * 0.35, // 0.15 to 0.85
                y: 0.5 + Math.sin(angle) * 0.35
            };
        });

        // Symmetrical network connections: ring + inner star + cross-links
        const connections = [];
        for (let i = 0; i < deptNodes.length; i++) {
            connections.push([i, (i + 1) % deptNodes.length]); // Ring
            connections.push([i, (i + 3) % deptNodes.length]); // Inner web
            connections.push([i, (i + 5) % deptNodes.length]); // Direct cross-links
        }

        let activeNode = 'strategy';
        let time = 0;
        let pulsePhase = {};
        deptNodes.forEach(n => { pulsePhase[n.id] = Math.random() * Math.PI * 2; });

        window.highlightDeptNode = function (deptId) {
            activeNode = deptId;
        };

        function resizeNetworkCanvas() {
            const parent = networkCanvas.parentElement;
            networkCanvas.width = parent.offsetWidth;
            networkCanvas.height = 400; // Original height
        }

        resizeNetworkCanvas();
        window.addEventListener('resize', resizeNetworkCanvas);

        function drawNetwork() {
            const w = networkCanvas.width;
            const h = networkCanvas.height;
            nctx.clearRect(0, 0, w, h);

            time += 0.015;

            // Draw connections
            connections.forEach(([i, j]) => {
                const a = deptNodes[i];
                const b = deptNodes[j];
                const ax = a.x * w, ay = a.y * h;
                const bx = b.x * w, by = b.y * h;

                const isActive = a.id === activeNode || b.id === activeNode;
                const opacity = isActive ? 0.4 : 0.1;

                nctx.beginPath();
                nctx.strokeStyle = isActive
                    ? `rgba(212, 168, 67, ${opacity})`
                    : `rgba(255, 255, 255, ${opacity})`;
                nctx.lineWidth = isActive ? 1.5 : 0.5;
                nctx.moveTo(ax, ay);
                nctx.lineTo(bx, by);
                nctx.stroke();

                // Animated pulse along active connections
                if (isActive) {
                    const pulsePos = (Math.sin(time * 2) + 1) / 2;
                    const px = ax + (bx - ax) * pulsePos;
                    const py = ay + (by - ay) * pulsePos;
                    nctx.beginPath();
                    nctx.arc(px, py, 3, 0, Math.PI * 2);
                    nctx.fillStyle = 'rgba(212, 168, 67, 0.6)';
                    nctx.fill();
                }
            });

            // Draw nodes
            deptNodes.forEach(node => {
                const nx = node.x * w;
                const ny = node.y * h;
                const isActive = node.id === activeNode;
                const pulse = Math.sin(time * 2 + pulsePhase[node.id]) * 0.3 + 0.7;
                const baseRadius = isActive ? 18 : 12;
                const radius = baseRadius * (isActive ? pulse * 0.3 + 0.85 : 1);

                // Glow
                if (isActive) {
                    const gradient = nctx.createRadialGradient(nx, ny, 0, nx, ny, 40);
                    gradient.addColorStop(0, node.color + '40');
                    gradient.addColorStop(1, 'transparent');
                    nctx.beginPath();
                    nctx.arc(nx, ny, 40, 0, Math.PI * 2);
                    nctx.fillStyle = gradient;
                    nctx.fill();
                }

                // Node circle
                nctx.beginPath();
                nctx.arc(nx, ny, radius, 0, Math.PI * 2);
                nctx.fillStyle = isActive ? node.color : node.color + '60';
                nctx.fill();
                nctx.strokeStyle = node.color;
                nctx.lineWidth = isActive ? 2 : 1;
                nctx.stroke();

                // Inner dot
                nctx.beginPath();
                nctx.arc(nx, ny, 3, 0, Math.PI * 2);
                nctx.fillStyle = isActive ? '#fff' : node.color;
                nctx.fill();

                // Label
                nctx.font = isActive ? 'bold 11px Inter, sans-serif' : '10px Inter, sans-serif';
                nctx.textAlign = 'center';
                nctx.fillStyle = isActive ? '#fff' : 'rgba(255,255,255,0.6)';
                nctx.fillText(node.label.toUpperCase(), nx, ny + radius + 16);
            });

            networkAnimId = requestAnimationFrame(drawNetwork);
        }

        // Start only when visible
        const networkObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!networkAnimId) drawNetwork();
                } else {
                    cancelAnimationFrame(networkAnimId);
                    networkAnimId = null;
                }
            });
        }, { threshold: 0 });

        networkObserver.observe(networkCanvas);
    }

    // ─── SYNCHRONIZED NETWORK (Screen 04) ──────────────────
    const syncCanvas = document.getElementById('sync-network-canvas');
    if (syncCanvas) {
        const sctx = syncCanvas.getContext('2d');
        let syncAnimId;
        let syncTime = 0;

        function resizeSyncCanvas() {
            const parent = syncCanvas.parentElement;
            syncCanvas.width = parent.offsetWidth;
            syncCanvas.height = 450;
        }

        resizeSyncCanvas();
        window.addEventListener('resize', resizeSyncCanvas);

        // Create synchronized node positions in a harmonious circle/pattern
        const syncNodes = [];
        const nodeCount = 10;
        const labels = ['Strategy', 'Sales', 'Planning', 'Engineering', 'Operations',
            'Supply Chain', 'Quality', 'Finance', 'IT & Data', 'People'];
        const nodeColors = ['#22C55E', '#3B82F6', '#06B6D4', '#F97316', '#EF4444',
            '#14B8A6', '#A78BFA', '#F59E0B', '#6366F1', '#EC4899'];

        for (let i = 0; i < nodeCount; i++) {
            const angle = (i / nodeCount) * Math.PI * 2 - Math.PI / 2;
            syncNodes.push({
                x: 0.5 + Math.cos(angle) * 0.35,
                y: 0.5 + Math.sin(angle) * 0.38,
                label: labels[i],
                color: nodeColors[i]
            });
        }

        function drawSyncNetwork() {
            const w = syncCanvas.width;
            const h = syncCanvas.height;
            sctx.clearRect(0, 0, w, h);
            syncTime += 0.01;

            const centerX = w / 2;
            const centerY = h / 2;

            // Draw central glow
            const centralGlow = sctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 120);
            centralGlow.addColorStop(0, 'rgba(212, 168, 67, 0.08)');
            centralGlow.addColorStop(1, 'transparent');
            sctx.beginPath();
            sctx.arc(centerX, centerY, 120, 0, Math.PI * 2);
            sctx.fillStyle = centralGlow;
            sctx.fill();

            // Draw connections — all connected harmoniously
            for (let i = 0; i < syncNodes.length; i++) {
                for (let j = i + 1; j < syncNodes.length; j++) {
                    const a = syncNodes[i];
                    const b = syncNodes[j];
                    const ax = a.x * w, ay = a.y * h;
                    const bx = b.x * w, by = b.y * h;

                    const pulse = Math.sin(syncTime * 1.5 + i * 0.5 + j * 0.3) * 0.5 + 0.5;

                    sctx.beginPath();
                    sctx.strokeStyle = `rgba(212, 168, 67, ${0.05 + pulse * 0.12})`;
                    sctx.lineWidth = 0.5 + pulse * 0.5;
                    sctx.moveTo(ax, ay);
                    sctx.lineTo(bx, by);
                    sctx.stroke();

                    // Flowing pulse
                    const pulsePos = (syncTime * 0.5 + i * 0.1 + j * 0.05) % 1;
                    const px = ax + (bx - ax) * pulsePos;
                    const py = ay + (by - ay) * pulsePos;
                    sctx.beginPath();
                    sctx.arc(px, py, 1.5, 0, Math.PI * 2);
                    sctx.fillStyle = `rgba(245, 195, 66, ${0.3 + pulse * 0.4})`;
                    sctx.fill();
                }
            }

            // ES Logo at center
            sctx.save();
            sctx.translate(centerX, centerY);
            const logoScale = 0.9 + Math.sin(syncTime) * 0.05;
            sctx.scale(logoScale, logoScale);

            // Draw simple ES mark
            const goldGrad = sctx.createLinearGradient(-15, -15, 15, 15);
            goldGrad.addColorStop(0, '#F5C342');
            goldGrad.addColorStop(1, '#B8860B');
            sctx.strokeStyle = goldGrad;
            sctx.lineWidth = 2.5;
            sctx.beginPath();
            sctx.moveTo(-8, -12); sctx.lineTo(0, -18); sctx.lineTo(8, -12);
            sctx.moveTo(-8, -4); sctx.lineTo(0, -10); sctx.lineTo(8, -4);
            sctx.moveTo(-8, 4); sctx.lineTo(0, -2); sctx.lineTo(8, 4);
            sctx.moveTo(-8, 12); sctx.lineTo(0, 6); sctx.lineTo(8, 12);
            sctx.stroke();
            sctx.restore();

            // Draw nodes
            syncNodes.forEach((node, i) => {
                const nx = node.x * w;
                const ny = node.y * h;
                const pulse = Math.sin(syncTime * 2 + i * 0.6) * 0.2 + 0.8;

                // Glow
                const glow = sctx.createRadialGradient(nx, ny, 0, nx, ny, 30);
                glow.addColorStop(0, node.color + '30');
                glow.addColorStop(1, 'transparent');
                sctx.beginPath();
                sctx.arc(nx, ny, 30 * pulse, 0, Math.PI * 2);
                sctx.fillStyle = glow;
                sctx.fill();

                // Node
                sctx.beginPath();
                sctx.arc(nx, ny, 10 + pulse * 3, 0, Math.PI * 2);
                sctx.fillStyle = node.color + '80';
                sctx.fill();
                sctx.strokeStyle = node.color;
                sctx.lineWidth = 1.5;
                sctx.stroke();

                // Inner
                sctx.beginPath();
                sctx.arc(nx, ny, 3, 0, Math.PI * 2);
                sctx.fillStyle = '#fff';
                sctx.fill();

                // Label
                sctx.font = '9px Inter, sans-serif';
                sctx.textAlign = 'center';
                sctx.fillStyle = 'rgba(255,255,255,0.7)';
                sctx.fillText(node.label.toUpperCase(), nx, ny + 24);
            });

            syncAnimId = requestAnimationFrame(drawSyncNetwork);
        }

        const syncObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!syncAnimId) drawSyncNetwork();
                } else {
                    cancelAnimationFrame(syncAnimId);
                    syncAnimId = null;
                }
            });
        }, { threshold: 0 });

        syncObserver.observe(syncCanvas);
    }

    // ─── YES/NO BUTTON INTERACTION ─────────────────────────
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');

    if (btnYes) {
        btnYes.addEventListener('click', () => {
            const target = document.getElementById('screen-04');
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    }
    if (btnNo) {
        btnNo.addEventListener('click', () => {
            const target = document.getElementById('screen-02');
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    }

})();
