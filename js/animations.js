// Advanced Animation System

class AnimationManager {
    constructor() {
        this.animations = new Map();
        this.observer = null;
        this.init();
    }
    
    init() {
        this.setupIntersectionObserver();
        this.setupScrollAnimations();
        this.setupParallaxEffects();
        this.setupHoverAnimations();
        this.setupLoadingAnimations();
    }
    
    setupIntersectionObserver() {
        const options = {
            root: null,
            rootMargin: '0px 0px -100px 0px',
            threshold: 0.1
        };
        
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.handleIntersection(entry.target);
                    this.observer.unobserve(entry.target);
                }
            });
        }, options);
        
        // Observe all elements with data-animation attribute
        document.querySelectorAll('[data-animation]').forEach(element => {
            this.observer.observe(element);
        });
    }
    
    handleIntersection(element) {
        const animationType = element.getAttribute('data-animation');
        const delay = element.getAttribute('data-delay') || 0;
        const duration = element.getAttribute('data-duration') || '0.6s';
        
        // Apply animation
        setTimeout(() => {
            element.classList.add('animate-in');
            element.style.animationDuration = duration;
            
            // Remove animation class after it completes
            const animationEndHandler = () => {
                element.classList.remove('animate-in');
                element.removeEventListener('animationend', animationEndHandler);
            };
            
            element.addEventListener('animationend', animationEndHandler);
            
            // Trigger custom animation
            this.triggerAnimation(animationType, element);
        }, delay);
    }
    
    triggerAnimation(type, element) {
        switch(type) {
            case 'fade-up':
                this.fadeUp(element);
                break;
            case 'fade-left':
                this.fadeLeft(element);
                break;
            case 'fade-right':
                this.fadeRight(element);
                break;
            case 'scale':
                this.scaleIn(element);
                break;
            case 'stagger':
                this.staggerChildren(element);
                break;
            case 'typewriter':
                this.typewriter(element);
                break;
            case 'particles':
                this.createParticles(element);
                break;
            case 'wave':
                this.waveEffect(element);
                break;
            case 'morph':
                this.morphEffect(element);
                break;
        }
    }
    
    fadeUp(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    }
    
    fadeLeft(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateX(-30px)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateX(0)';
        });
    }
    
    fadeRight(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateX(30px)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateX(0)';
        });
    }
    
    scaleIn(element) {
        element.style.opacity = '0';
        element.style.transform = 'scale(0.8)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
        });
    }
    
    staggerChildren(element) {
        const children = element.children;
        Array.from(children).forEach((child, index) => {
            child.style.opacity = '0';
            child.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                child.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                child.style.opacity = '1';
                child.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }
    
    typewriter(element) {
        const text = element.textContent;
        element.textContent = '';
        element.style.width = '0';
        element.style.whiteSpace = 'nowrap';
        element.style.overflow = 'hidden';
        
        let i = 0;
        const speed = 50; // milliseconds per character
        
        function typeWriter() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                element.style.width = ((i + 1) / text.length * 100) + '%';
                i++;
                setTimeout(typeWriter, speed);
            } else {
                element.style.whiteSpace = 'normal';
                element.style.overflow = 'visible';
                element.style.width = 'auto';
            }
        }
        
        typeWriter();
    }
    
    createParticles(element) {
        const colors = ['#40e0d0', '#7fffd4', '#66cdaa', '#20b2aa', '#008080'];
        const particleCount = 50;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random properties
            const size = Math.random() * 10 + 5;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const duration = Math.random() * 3 + 2;
            const delay = Math.random() * 2;
            
            particle.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background-color: ${color};
                border-radius: 50%;
                left: ${x}%;
                top: ${y}%;
                opacity: ${Math.random() * 0.5 + 0.3};
                animation: particleFloat ${duration}s ease-in-out ${delay}s infinite;
                pointer-events: none;
            `;
            
            element.appendChild(particle);
        }
    }
    
    waveEffect(element) {
        if (element.tagName === 'BUTTON' || element.tagName === 'A') {
            element.addEventListener('click', function(e) {
                const x = e.clientX - this.getBoundingClientRect().left;
                const y = e.clientY - this.getBoundingClientRect().top;
                
                const ripple = document.createElement('span');
                ripple.className = 'ripple-effect';
                ripple.style.cssText = `
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.7);
                    transform: scale(0);
                    animation: ripple-animation 0.6s linear;
                    width: 100px;
                    height: 100px;
                    margin-left: -50px;
                    margin-top: -50px;
                    left: ${x}px;
                    top: ${y}px;
                    pointer-events: none;
                `;
                
                this.appendChild(ripple);
                
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        }
    }
    
    morphEffect(element) {
        element.style.borderRadius = '60% 40% 30% 70% / 60% 30% 70% 40%';
        element.style.animation = 'morph 8s ease-in-out infinite';
    }
    
    setupScrollAnimations() {
        // Advanced scroll animations
        const advancedElements = document.querySelectorAll('[data-scroll-animation]');
        
        const scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const animation = entry.target.getAttribute('data-scroll-animation');
                    this.applyScrollAnimation(entry.target, animation);
                }
            });
        }, {
            threshold: 0.5,
            rootMargin: '0px 0px -100px 0px'
        });
        
        advancedElements.forEach(element => {
            scrollObserver.observe(element);
        });
    }
    
    applyScrollAnimation(element, animation) {
        switch(animation) {
            case 'parallax':
                this.applyParallax(element);
                break;
            case 'stagger-children':
                this.staggerScrollChildren(element);
                break;
            case 'progress-bar':
                this.animateProgressBar(element);
                break;
            case 'counter':
                this.animateCounter(element);
                break;
        }
    }
    
    applyParallax(element) {
        const speed = element.getAttribute('data-parallax-speed') || 0.5;
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * speed;
            element.style.transform = `translate3d(0, ${rate}px, 0)`;
        });
    }
    
    staggerScrollChildren(element) {
        const children = element.children;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    Array.from(children).forEach((child, index) => {
                        setTimeout(() => {
                            child.classList.add('animate-in');
                        }, index * 100);
                    });
                    observer.unobserve(element);
                }
            });
        }, { threshold: 0.3 });
        
        observer.observe(element);
    }
    
    animateProgressBar(element) {
        const value = element.getAttribute('data-value') || 100;
        const bar = element.querySelector('.progress-fill');
        
        if (bar) {
            setTimeout(() => {
                bar.style.width = value + '%';
                bar.style.transition = 'width 1.5s ease-out';
            }, 300);
        }
    }
    
    animateCounter(element) {
        const target = parseInt(element.getAttribute('data-target')) || 0;
        const duration = parseInt(element.getAttribute('data-duration')) || 2000;
        let start = 0;
        const increment = target / (duration / 16);
        
        function update() {
            start += increment;
            if (start < target) {
                element.textContent = Math.floor(start).toLocaleString();
                requestAnimationFrame(update);
            } else {
                element.textContent = target.toLocaleString();
            }
        }
        
        update();
    }
    
    setupParallaxEffects() {
        // Initialize parallax on specific elements
        const parallaxElements = document.querySelectorAll('.parallax-layer');
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const depth = element.getAttribute('data-depth') || 0.5;
                const movement = -(scrolled * depth);
                element.style.transform = `translate3d(0, ${movement}px, 0)`;
            });
        });
    }
    
    setupHoverAnimations() {
        // Advanced hover effects
        const hoverElements = document.querySelectorAll('[data-hover-effect]');
        
        hoverElements.forEach(element => {
            const effect = element.getAttribute('data-hover-effect');
            
            element.addEventListener('mouseenter', () => {
                this.applyHoverEffect(element, effect, 'enter');
            });
            
            element.addEventListener('mouseleave', () => {
                this.applyHoverEffect(element, effect, 'leave');
            });
        });
    }
    
    applyHoverEffect(element, effect, state) {
        switch(effect) {
            case 'lift':
                if (state === 'enter') {
                    element.style.transform = 'translateY(-10px)';
                    element.style.boxShadow = '0 20px 40px rgba(0,0,0,0.1)';
                } else {
                    element.style.transform = 'translateY(0)';
                    element.style.boxShadow = '';
                }
                break;
                
            case 'glow':
                if (state === 'enter') {
                    element.style.boxShadow = '0 0 20px rgba(127, 255, 212, 0.5)';
                } else {
                    element.style.boxShadow = '';
                }
                break;
                
            case 'rotate':
                if (state === 'enter') {
                    element.style.transform = 'rotate(5deg)';
                } else {
                    element.style.transform = 'rotate(0)';
                }
                break;
                
            case 'scale':
                if (state === 'enter') {
                    element.style.transform = 'scale(1.05)';
                } else {
                    element.style.transform = 'scale(1)';
                }
                break;
        }
    }
    
    setupLoadingAnimations() {
        // Create loading animations
        this.createLoadingBars();
        this.createSpinners();
        this.createSkeletonScreens();
    }
    
    createLoadingBars() {
        const loadingContainers = document.querySelectorAll('.loading-bar-container');
        
        loadingContainers.forEach(container => {
            const bar = document.createElement('div');
            bar.className = 'loading-bar';
            bar.style.cssText = `
                width: 100%;
                height: 3px;
                background: linear-gradient(to right, 
                    var(--color-turquoise),
                    var(--color-aquamarine),
                    var(--color-medium-aquamarine)
                );
                background-size: 200% 100%;
                animation: loading 2s ease-in-out infinite;
            `;
            
            container.appendChild(bar);
        });
    }
    
    createSpinners() {
        const spinnerContainers = document.querySelectorAll('.spinner-container');
        
        spinnerContainers.forEach(container => {
            const spinner = document.createElement('div');
            spinner.className = 'spinner';
            spinner.style.cssText = `
                width: 40px;
                height: 40px;
                border: 3px solid var(--color-light-gray);
                border-top-color: var(--color-teal);
                border-radius: 50%;
                animation: spin 1s linear infinite;
            `;
            
            container.appendChild(spinner);
        });
    }
    
    createSkeletonScreens() {
        const skeletonElements = document.querySelectorAll('.skeleton');
        
        skeletonElements.forEach(element => {
            element.style.cssText = `
                background: linear-gradient(90deg, 
                    var(--color-light-gray) 25%, 
                    var(--color-white) 50%, 
                    var(--color-light-gray) 75%
                );
                background-size: 200% 100%;
                animation: loading 1.5s infinite;
            `;
        });
    }
}

// Initialize Animation Manager
document.addEventListener('DOMContentLoaded', () => {
    window.animationManager = new AnimationManager();
    
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes particleFloat {
            0%, 100% { transform: translate(0, 0) rotate(0deg); }
            25% { transform: translate(20px, -20px) rotate(90deg); }
            50% { transform: translate(0, -40px) rotate(180deg); }
            75% { transform: translate(-20px, -20px) rotate(270deg); }
        }
        
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        @keyframes morph {
            0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
            50% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
        }
        
        @keyframes loading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        .animate-in {
            animation-timing-function: ease;
            animation-fill-mode: both;
        }
    `;
    document.head.appendChild(style);
});

// DNA Helix Animation Controller
class DNAAnimationController {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, this.canvas.width / this.canvas.height, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
        
        this.dnaGroup = new THREE.Group();
        this.isAnimating = true;
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.init();
        this.animate();
    }
    
    init() {
        // Setup renderer
        this.renderer.setSize(this.canvas.width, this.canvas.height);
        this.renderer.setClearColor(0x000000, 0);
        
        // Setup camera
        this.camera.position.z = 5;
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        this.scene.add(directionalLight);
        
        // Create DNA helix
        this.createDNAHelix();
        
        // Add to scene
        this.scene.add(this.dnaGroup);
        
        // Mouse interaction
        this.setupMouseInteraction();
        
        // Window resize handler
        window.addEventListener('resize', this.onWindowResize.bind(this));
    }
    
    createDNAHelix() {
        const colors = [0x40e0d0, 0x7fffd4, 0x66cdaa, 0x20b2aa, 0x008080];
        
        // Parameters
        const radius = 1;
        const segments = 100;
        const turns = 3;
        const basePairs = 20;
        
        // Create backbone strands
        const backboneGeometry = new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, -3, 0),
                new THREE.Vector3(0, 3, 0)
            ]),
            segments,
            0.1,
            8,
            false
        );
        
        const backboneMaterial1 = new THREE.MeshPhongMaterial({ 
            color: colors[0],
            shininess: 100 
        });
        
        const backboneMaterial2 = new THREE.MeshPhongMaterial({ 
            color: colors[2],
            shininess: 100 
        });
        
        const backbone1 = new THREE.Mesh(backboneGeometry, backboneMaterial1);
        const backbone2 = new THREE.Mesh(backboneGeometry, backboneMaterial2);
        
        backbone1.position.x = -radius;
        backbone2.position.x = radius;
        
        this.dnaGroup.add(backbone1, backbone2);
        
        // Create base pairs
        for (let i = 0; i < basePairs; i++) {
            const height = -2.5 + (i / basePairs) * 5;
            const angle = (i / basePairs) * Math.PI * 2 * turns;
            
            const x1 = radius * Math.cos(angle);
            const z1 = radius * Math.sin(angle);
            const x2 = radius * Math.cos(angle + Math.PI);
            const z2 = radius * Math.sin(angle + Math.PI);
            
            // Base pair connector
            const baseGeometry = new THREE.CylinderGeometry(0.05, 0.05, radius * 2, 8);
            const baseMaterial = new THREE.MeshPhongMaterial({ 
                color: colors[4],
                transparent: true,
                opacity: 0.8 
            });
            
            const base = new THREE.Mesh(baseGeometry, baseMaterial);
            base.position.set((x1 + x2) / 2, height, (z1 + z2) / 2);
            base.lookAt(new THREE.Vector3(0, height, 0));
            base.rotation.z = Math.PI / 2;
            
            this.dnaGroup.add(base);
            
            // Nucleotides
            const nucleotideGeometry = new THREE.SphereGeometry(0.1, 16, 16);
            const nucleotideMaterial1 = new THREE.MeshPhongMaterial({ color: colors[1] });
            const nucleotideMaterial2 = new THREE.MeshPhongMaterial({ color: colors[3] });
            
            const nucleotide1 = new THREE.Mesh(nucleotideGeometry, nucleotideMaterial1);
            const nucleotide2 = new THREE.Mesh(nucleotideGeometry, nucleotideMaterial2);
            
            nucleotide1.position.set(x1, height, z1);
            nucleotide2.position.set(x2, height, z2);
            
            this.dnaGroup.add(nucleotide1, nucleotide2);
        }
    }
    
    setupMouseInteraction() {
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };
        
        this.canvas.addEventListener('mousedown', (e) => {
            isDragging = true;
            previousMousePosition = {
                x: e.clientX,
                y: e.clientY
            };
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (isDragging) {
                const deltaX = e.clientX - previousMousePosition.x;
                const deltaY = e.clientY - previousMousePosition.y;
                
                this.dnaGroup.rotation.y += deltaX * 0.01;
                this.dnaGroup.rotation.x += deltaY * 0.01;
                
                previousMousePosition = {
                    x: e.clientX,
                    y: e.clientY
                };
            }
        });
        
        this.canvas.addEventListener('mouseup', () => {
            isDragging = false;
        });
        
        this.canvas.addEventListener('mouseleave', () => {
            isDragging = false;
        });
    }
    
    onWindowResize() {
        this.camera.aspect = this.canvas.width / this.canvas.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.canvas.width, this.canvas.height);
    }
    
    animate() {
        requestAnimationFrame(this.animate.bind(this));
        
        if (this.isAnimating) {
            this.dnaGroup.rotation.y += 0.005;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    toggleAnimation() {
        this.isAnimating = !this.isAnimating;
    }
    
    resetView() {
        this.dnaGroup.rotation.x = 0;
        this.dnaGroup.rotation.y = 0;
        this.dnaGroup.rotation.z = 0;
    }
}

// Initialize DNA animation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('dnaCanvas')) {
        window.dnaAnimation = new DNAAnimationController('dnaCanvas');
    }
});

// Particle System for background effects
class ParticleSystem {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.options = {
            particleCount: 100,
            particleColor: '#40e0d0',
            lineColor: 'rgba(127, 255, 212, 0.2)',
            lineDistance: 100,
            ...options
        };
        
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        // Setup canvas
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.container.style.position = 'relative';
        this.container.appendChild(this.canvas);
        
        this.resizeCanvas();
        window.addEventListener('resize', this.resizeCanvas.bind(this));
        
        // Create particles
        this.createParticles();
        
        // Start animation
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = this.container.offsetWidth;
        this.canvas.height = this.container.offsetHeight;
    }
    
    createParticles() {
        this.particles = [];
        
        for (let i = 0; i < this.options.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 3 + 1,
                speedX: Math.random() * 0.5 - 0.25,
                speedY: Math.random() * 0.5 - 0.25,
                color: this.options.particleColor
            });
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw particles
        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            // Bounce off walls
            if (particle.x < 0 || particle.x > this.canvas.width) particle.speedX = -particle.speedX;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.speedY = -particle.speedY;
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.fill();
            
            // Draw connections
            this.particles.forEach(otherParticle => {
                const dx = particle.x - otherParticle.x;
                const dy = particle.y - otherParticle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.options.lineDistance) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(otherParticle.x, otherParticle.y);
                    this.ctx.strokeStyle = this.options.lineColor;
                    this.ctx.lineWidth = 1 - (distance / this.options.lineDistance);
                    this.ctx.stroke();
                }
            });
        });
        
        this.animationId = requestAnimationFrame(this.animate.bind(this));
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.canvas.remove();
    }
}

// Initialize particle systems
document.addEventListener('DOMContentLoaded', () => {
    // Initialize particle systems on elements with data-particle attribute
    document.querySelectorAll('[data-particle]').forEach(element => {
        const id = element.id || `particle-${Math.random().toString(36).substr(2, 9)}`;
        element.id = id;
        
        const options = JSON.parse(element.getAttribute('data-particle-options') || '{}');
        new ParticleSystem(id, options);
    });
});

// Export for use in other scripts
window.AnimationManager = AnimationManager;
window.ParticleSystem = ParticleSystem;
window.DNAAnimationController = DNAAnimationController;