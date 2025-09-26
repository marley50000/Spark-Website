// Spark Operations - Main JavaScript
// Premium 3D animations and interactions

class SparkOperations {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.particleCount = 15000;
        this.mouse = { x: 0, y: 0 };
        this.isInitialized = false;
        
        this.init();
    }
    
    init() {
        this.setupParticleSystem();
        this.setupTypedText();
        this.setupScrollAnimations();
        this.setupMetricCounters();
        this.setupDataVisualization();
        this.setupInteractiveElements();
        this.setupServiceCards();
        
        // Initialize after DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.onDOMReady();
            });
        } else {
            this.onDOMReady();
        }
    }
    
    onDOMReady() {
        this.isInitialized = true;
        this.startAnimationLoop();
        this.setupMouseTracking();
        console.log('Spark Operations initialized successfully');
    }
    
    setupParticleSystem() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        
        try {
            // Three.js setup
            this.scene = new THREE.Scene();
            this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            this.renderer = new THREE.WebGLRenderer({ 
                canvas: canvas, 
                alpha: true,
                antialias: true 
            });
            
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.camera.position.z = 50;
            
            // Create particle system
            this.createParticles();
            
            // Handle resize
            window.addEventListener('resize', () => this.onWindowResize());
            
        } catch (error) {
            console.warn('WebGL not supported, falling back to CSS animations');
            this.setupFallbackAnimation();
        }
    }
    
    createParticles() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleCount * 3);
        const colors = new Float32Array(this.particleCount * 3);
        const sizes = new Float32Array(this.particleCount);
        
        const color1 = new THREE.Color(0x00d4ff); // Electric blue
        const color2 = new THREE.Color(0x8b5cf6); // Muted purple
        
        for (let i = 0; i < this.particleCount; i++) {
            // Position
            positions[i * 3] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
            
            // Color
            const mixFactor = Math.random();
            const mixedColor = color1.clone().lerp(color2, mixFactor);
            colors[i * 3] = mixedColor.r;
            colors[i * 3 + 1] = mixedColor.g;
            colors[i * 3 + 2] = mixedColor.b;
            
            // Size
            sizes[i] = Math.random() * 3 + 1;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                mouse: { value: new THREE.Vector2(0, 0) }
            },
            vertexShader: `
                uniform float time;
                uniform vec2 mouse;
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                
                void main() {
                    vColor = color;
                    
                    vec3 pos = position;
                    
                    // Mouse interaction
                    vec2 mouseEffect = (mouse - 0.5) * 2.0;
                    float distance = length(pos.xy - mouseEffect * 50.0);
                    float mouseForce = 1.0 / (distance * 0.1 + 1.0);
                    
                    pos.x += sin(time * 0.5 + position.y * 0.01) * 2.0;
                    pos.y += cos(time * 0.3 + position.x * 0.01) * 2.0;
                    pos.z += sin(time * 0.7 + position.x * 0.01 + position.y * 0.01) * 3.0;
                    
                    // Mouse attraction
                    pos.xy += mouseForce * mouseEffect * 5.0;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float distance = length(gl_PointCoord - vec2(0.5));
                    if (distance > 0.5) discard;
                    
                    float alpha = 1.0 - distance * 2.0;
                    alpha = pow(alpha, 2.0);
                    
                    gl_FragColor = vec4(vColor, alpha * 0.8);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        
        // Add connection lines
        this.createConnectionLines();
    }
    
    createConnectionLines() {
        const lineGeometry = new THREE.BufferGeometry();
        const linePositions = new Float32Array(1000 * 3); // 500 lines * 2 points * 3 coordinates
        const lineColors = new Float32Array(1000 * 3);
        
        let lineIndex = 0;
        const positions = this.particles.geometry.attributes.position.array;
        
        for (let i = 0; i < Math.min(100, this.particleCount); i += 2) {
            for (let j = i + 1; j < Math.min(i + 5, this.particleCount); j++) {
                const dx = positions[i * 3] - positions[j * 3];
                const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
                const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
                const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
                
                if (distance < 30 && lineIndex < 500) {
                    // Line start point
                    linePositions[lineIndex * 6] = positions[i * 3];
                    linePositions[lineIndex * 6 + 1] = positions[i * 3 + 1];
                    linePositions[lineIndex * 6 + 2] = positions[i * 3 + 2];
                    
                    // Line end point
                    linePositions[lineIndex * 6 + 3] = positions[j * 3];
                    linePositions[lineIndex * 6 + 4] = positions[j * 3 + 1];
                    linePositions[lineIndex * 6 + 5] = positions[j * 3 + 2];
                    
                    // Line color
                    const alpha = 1.0 - distance / 30;
                    for (let k = 0; k < 6; k++) {
                        lineColors[lineIndex * 6 + k] = 0.5 * alpha;
                    }
                    
                    lineIndex++;
                }
            }
        }
        
        lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
        lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
        
        const lineMaterial = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        });
        
        this.connections = new THREE.LineSegments(lineGeometry, lineMaterial);
        this.scene.add(this.connections);
    }
    
    setupMouseTracking() {
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            
            if (this.particles && this.particles.material) {
                this.particles.material.uniforms.mouse.value.set(
                    (event.clientX / window.innerWidth),
                    (event.clientY / window.innerHeight)
                );
            }
        });
    }
    
    setupTypedText() {
        const typedElement = document.getElementById('typed-text');
        if (typedElement) {
            new Typed('#typed-text', {
                strings: [
                    'Spark Operations delivers cutting-edge solutions that propel startups into the future',
                    'We transform innovative ideas into market-ready products',
                    'Your trusted partner in digital transformation and growth'
                ],
                typeSpeed: 50,
                backSpeed: 30,
                backDelay: 2000,
                loop: true,
                showCursor: true,
                cursorChar: '|'
            });
        }
    }
    
    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.scroll-reveal').forEach(el => {
            observer.observe(el);
        });
    }
    
    setupMetricCounters() {
        const counters = document.querySelectorAll('.metric-counter');
        const observerOptions = {
            threshold: 0.5
        };
        
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                    entry.target.classList.add('counted');
                    this.animateCounter(entry.target);
                }
            });
        }, observerOptions);
        
        counters.forEach(counter => {
            counterObserver.observe(counter);
        });
    }
    
    animateCounter(element) {
        const target = parseInt(element.getAttribute('data-target'));
        const duration = 2000;
        const start = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(easeOutQuart * target);
            
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.textContent = target;
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    setupDataVisualization() {
        const chartContainer = document.getElementById('main-chart');
        if (!chartContainer) return;
        
        const chart = echarts.init(chartContainer);
        
        // Generate mock data
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const revenueData = months.map(() => Math.floor(Math.random() * 50000) + 100000);
        const growthData = months.map((_, i) => Math.floor(Math.random() * 30) + 10 + i * 2);
        
        const option = {
            backgroundColor: 'transparent',
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(26, 26, 26, 0.9)',
                borderColor: '#00d4ff',
                textStyle: {
                    color: '#ffffff'
                }
            },
            legend: {
                data: ['Revenue', 'Growth Rate'],
                textStyle: {
                    color: '#ffffff'
                },
                top: 10
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: months,
                axisLine: {
                    lineStyle: {
                        color: '#444'
                    }
                },
                axisLabel: {
                    color: '#ffffff'
                }
            },
            yAxis: [
                {
                    type: 'value',
                    name: 'Revenue ($)',
                    position: 'left',
                    axisLine: {
                        lineStyle: {
                            color: '#00d4ff'
                        }
                    },
                    axisLabel: {
                        color: '#ffffff',
                        formatter: '${value}K'
                    },
                    splitLine: {
                        lineStyle: {
                            color: '#333'
                        }
                    }
                },
                {
                    type: 'value',
                    name: 'Growth (%)',
                    position: 'right',
                    axisLine: {
                        lineStyle: {
                            color: '#8b5cf6'
                        }
                    },
                    axisLabel: {
                        color: '#ffffff',
                        formatter: '{value}%'
                    }
                }
            ],
            series: [
                {
                    name: 'Revenue',
                    type: 'bar',
                    data: revenueData,
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#00d4ff' },
                            { offset: 1, color: '#00ffff' }
                        ])
                    },
                    animationDelay: (idx) => idx * 100
                },
                {
                    name: 'Growth Rate',
                    type: 'line',
                    yAxisIndex: 1,
                    data: growthData,
                    lineStyle: {
                        color: '#8b5cf6',
                        width: 3
                    },
                    itemStyle: {
                        color: '#8b5cf6'
                    },
                    symbol: 'circle',
                    symbolSize: 8,
                    animationDelay: (idx) => idx * 50 + 500
                }
            ],
            animationEasing: 'cubicOut',
            animationDuration: 1000
        };
        
        chart.setOption(option);
        
        // Responsive resize
        window.addEventListener('resize', () => {
            chart.resize();
        });
        
        // Animate chart on scroll
        const chartObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    chart.setOption(option);
                }
            });
        }, { threshold: 0.3 });
        
        chartObserver.observe(chartContainer);
    }
    
    setupInteractiveElements() {
        // CTA Buttons
        document.querySelectorAll('.cta-button').forEach(button => {
            button.addEventListener('mouseenter', () => {
                anime({
                    targets: button,
                    scale: 1.05,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });
            
            button.addEventListener('mouseleave', () => {
                anime({
                    targets: button,
                    scale: 1,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });
            
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.createRippleEffect(button, e);
                
                // Add click animation
                anime({
                    targets: button,
                    scale: [1, 0.95, 1],
                    duration: 300,
                    easing: 'easeOutElastic(1, .6)'
                });
            });
        });
        
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                anime({
                    targets: link,
                    translateY: -2,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });
            
            link.addEventListener('mouseleave', () => {
                anime({
                    targets: link,
                    translateY: 0,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });
        });
    }
    
    setupServiceCards() {
        const cards = document.querySelectorAll('.service-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                anime({
                    targets: card,
                    rotateY: 5,
                    rotateX: 5,
                    translateY: -10,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });
            
            card.addEventListener('mouseleave', () => {
                anime({
                    targets: card,
                    rotateY: 0,
                    rotateX: 0,
                    translateY: 0,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });
            
            // Add staggered entrance animation
            anime({
                targets: cards,
                translateY: [50, 0],
                opacity: [0, 1],
                duration: 800,
                delay: anime.stagger(200),
                easing: 'easeOutQuad'
            });
        });
    }
    
    createRippleEffect(element, event) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
            border-radius: 50%;
            transform: scale(0);
            pointer-events: none;
            z-index: 1;
        `;
        
        element.appendChild(ripple);
        
        anime({
            targets: ripple,
            scale: 2,
            opacity: [0.3, 0],
            duration: 600,
            easing: 'easeOutQuad',
            complete: () => {
                ripple.remove();
            }
        });
    }
    
    setupFallbackAnimation() {
        // CSS-based fallback for devices without WebGL
        const heroSection = document.querySelector('.particle-bg');
        if (heroSection) {
            heroSection.style.background = `
                radial-gradient(circle at 20% 50%, rgba(0, 212, 255, 0.3) 0%, transparent 50%),
                radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
                radial-gradient(circle at 40% 80%, rgba(0, 255, 255, 0.2) 0%, transparent 50%),
                #1a1a1a
            `;
            
            // Add animated background
            heroSection.style.animation = 'gradientShift 20s ease-in-out infinite';
        }
        
        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes gradientShift {
                0%, 100% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
            }
        `;
        document.head.appendChild(style);
    }
    
    startAnimationLoop() {
        const animate = (time) => {
            requestAnimationFrame(animate);
            
            if (this.particles && this.particles.material) {
                this.particles.material.uniforms.time.value = time * 0.001;
                
                // Rotate particle system slowly
                this.particles.rotation.y += 0.0005;
                this.particles.rotation.x += 0.0002;
            }
            
            if (this.connections) {
                this.connections.rotation.y += 0.0003;
            }
            
            if (this.renderer && this.scene && this.camera) {
                this.renderer.render(this.scene, this.camera);
            }
        };
        
        animate(0);
    }
    
    onWindowResize() {
        if (this.camera && this.renderer) {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new SparkOperations();
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    // Animate hero elements
    anime.timeline()
        .add({
            targets: '#hero-title',
            translateY: [50, 0],
            opacity: [0, 1],
            duration: 1000,
            easing: 'easeOutQuad'
        })
        .add({
            targets: '.floating-animation',
            translateY: [30, 0],
            opacity: [0, 1],
            duration: 800,
            easing: 'easeOutQuad'
        }, '-=500')
        .add({
            targets: '.cta-button',
            scale: [0.8, 1],
            opacity: [0, 1],
            duration: 600,
            delay: anime.stagger(100),
            easing: 'easeOutBack'
        }, '-=400');
});