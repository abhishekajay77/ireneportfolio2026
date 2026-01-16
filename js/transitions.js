// Advanced Page Transitions and Effects

class PageTransitionManager {
    constructor() {
        this.init();
    }
    
    init() {
        this.setupPageTransitions();
        this.setupLoadingTransitions();
        this.setupSmoothScrolling();
        this.setupViewTransitions();
        this.setupMorphingTransitions();
        this.setup3DTransforms();
    }
    
    setupPageTransitions() {
        // Intercept all internal link clicks
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;
            
            const href = link.getAttribute('href');
            
            // Skip if not an internal link
            if (!href || href.startsWith('#') || href.startsWith('mailto:') || 
                href.startsWith('tel:') || link.target === '_blank') {
                return;
            }
            
            // Skip if same page anchor
            if (href === window.location.pathname || href === window.location.href) {
                return;
            }
            
            // Check if it's a link to our domain
            try {
                const url = new URL(href, window.location.origin);
                if (url.origin !== window.location.origin) return;
                
                e.preventDefault();
                this.transitionToPage(href);
            } catch (error) {
                // Invalid URL, skip
                return;
            }
        });
        
        // Handle browser back/forward
        window.addEventListener('popstate', () => {
            this.handlePopState();
        });
    }
    
    async transitionToPage(url) {
        // Create transition overlay
        const overlay = this.createOverlay();
        
        // Show loading state
        this.showLoadingState();
        
        try {
            // Fetch the new page
            const response = await fetch(url);
            const html = await response.text();
            
            // Parse the new page
            const parser = new DOMParser();
            const newDoc = parser.parseFromString(html, 'text/html');
            
            // Extract content
            const newContent = newDoc.querySelector('.page-content') || newDoc.body;
            
            // Update page title
            document.title = newDoc.title;
            
            // Update content with transition
            await this.updateContentWithTransition(newContent.innerHTML);
            
            // Update URL without reload
            history.pushState(null, '', url);
            
            // Scroll to top
            window.scrollTo(0, 0);
            
            // Initialize new page scripts
            this.reinitializeScripts();
            
        } catch (error) {
            console.error('Page transition failed:', error);
            // Fallback to normal navigation
            window.location.href = url;
        } finally {
            // Remove loading state
            this.hideLoadingState();
            overlay.remove();
        }
    }
    
    createOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'page-transition-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(135deg, 
                var(--color-turquoise),
                var(--color-light-sea-green)
            );
            z-index: 9999;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease;
        `;
        
        document.body.appendChild(overlay);
        
        // Animate in
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
        });
        
        return overlay;
    }
    
    showLoadingState() {
        const loader = document.createElement('div');
        loader.className = 'page-loader';
        loader.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 10000;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
        `;
        
        // Create DNA loading animation
        const dnaLoader = document.createElement('div');
        dnaLoader.className = 'dna-loader';
        dnaLoader.style.cssText = `
            width: 60px;
            height: 60px;
            position: relative;
        `;
        
        // Create DNA strands
        for (let i = 0; i < 8; i++) {
            const strand = document.createElement('div');
            strand.className = 'dna-strand';
            strand.style.cssText = `
                position: absolute;
                width: 2px;
                height: 100%;
                background: var(--color-white);
                left: ${i * 8}px;
                animation: dna-load 1.5s ease-in-out infinite;
                animation-delay: ${i * 0.1}s;
                transform-origin: center;
            `;
            dnaLoader.appendChild(strand);
        }
        
        loader.appendChild(dnaLoader);
        
        // Add loading text
        const text = document.createElement('div');
        text.className = 'loading-text';
        text.textContent = 'Loading...';
        text.style.cssText = `
            color: var(--color-white);
            font-family: var(--font-primary);
            font-weight: 500;
            letter-spacing: 2px;
            text-transform: uppercase;
            font-size: 0.875rem;
        `;
        
        loader.appendChild(text);
        document.body.appendChild(loader);
        
        // Add animation keyframes
        const style = document.createElement('style');
        style.textContent = `
            @keyframes dna-load {
                0%, 100% {
                    transform: scaleY(1);
                    opacity: 0.3;
                }
                50% {
                    transform: scaleY(2);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
        
        this.loader = loader;
    }
    
    hideLoadingState() {
        if (this.loader) {
            this.loader.remove();
        }
    }
    
    async updateContentWithTransition(newContent) {
        const mainContent = document.querySelector('.page-content') || document.querySelector('main');
        if (!mainContent) return;
        
        // Create a temporary container for the new content
        const tempContainer = document.createElement('div');
        tempContainer.innerHTML = newContent;
        
        // Get the actual content element from the new page
        const newMainContent = tempContainer.querySelector('.page-content') || tempContainer.querySelector('main');
        
        if (!newMainContent) return;
        
        // Add exit animation to current content
        mainContent.style.animation = 'fadeOutUp 0.5s ease forwards';
        
        // Wait for exit animation
        await this.waitForAnimation(mainContent);
        
        // Replace content
        mainContent.innerHTML = newMainContent.innerHTML;
        
        // Add enter animation
        mainContent.style.animation = 'fadeInUp 0.5s ease forwards';
        
        // Reset animation after completion
        await this.waitForAnimation(mainContent);
        mainContent.style.animation = '';
    }
    
    waitForAnimation(element) {
        return new Promise(resolve => {
            const onAnimationEnd = () => {
                element.removeEventListener('animationend', onAnimationEnd);
                resolve();
            };
            element.addEventListener('animationend', onAnimationEnd);
        });
    }
    
    handlePopState() {
        // Handle browser back/forward
        window.location.reload();
    }
    
    reinitializeScripts() {
        // Reinitialize components that need it
        if (window.app) {
            window.app.initNavigation();
            window.app.initScrollAnimations();
            window.app.initSmoothScrolling();
        }
        
        // Dispatch custom event for other scripts to reinitialize
        document.dispatchEvent(new CustomEvent('page:loaded'));
    }
    
    setupLoadingTransitions() {
        // Add loading animations to page
        const loadingElements = document.querySelectorAll('[data-loading]');
        
        loadingElements.forEach(element => {
            const loadingType = element.getAttribute('data-loading');
            
            switch(loadingType) {
                case 'fade':
                    element.classList.add('fade-loading');
                    break;
                case 'slide':
                    element.classList.add('slide-loading');
                    break;
                case 'scale':
                    element.classList.add('scale-loading');
                    break;
            }
        });
    }
    
    setupSmoothScrolling() {
        // Enhanced smooth scrolling with momentum
        let isScrolling = false;
        let scrollTimeout;
        
        window.addEventListener('scroll', () => {
            if (!isScrolling) {
                document.body.classList.add('scrolling');
                isScrolling = true;
            }
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                document.body.classList.remove('scrolling');
                isScrolling = false;
            }, 100);
        });
        
        // Smooth scroll to elements
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    
                    // Calculate position with offset for header
                    const headerHeight = document.querySelector('.main-nav').offsetHeight;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                    
                    // Smooth scroll with easing
                    this.smoothScrollTo(targetPosition, 800, 'easeInOutCubic');
                }
            });
        });
    }
    
    smoothScrollTo(to, duration, easing) {
        const start = window.pageYOffset;
        const change = to - start;
        const startTime = performance.now();
        
        // Easing functions
        const easingFunctions = {
            linear: t => t,
            easeInQuad: t => t * t,
            easeOutQuad: t => t * (2 - t),
            easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
            easeInCubic: t => t * t * t,
            easeOutCubic: t => (--t) * t * t + 1,
            easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1
        };
        
        const ease = easingFunctions[easing] || easingFunctions.easeInOutCubic;
        
        function animateScroll(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            window.scrollTo(0, start + change * ease(progress));
            
            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            }
        }
        
        requestAnimationFrame(animateScroll);
    }
    
    setupViewTransitions() {
        // View Transitions API (experimental)
        if (document.startViewTransition) {
            // Enhanced page transitions using View Transitions API
            document.addEventListener('click', async (e) => {
                const anchor = e.target.closest('a');
                if (!anchor) return;
                
                const href = anchor.href;
                if (!href || !href.startsWith(window.location.origin)) return;
                
                e.preventDefault();
                
                // Start view transition
                const transition = document.startViewTransition(() => {
                    window.location.href = href;
                });
                
                try {
                    await transition.ready;
                    
                    // Custom animation during transition
                    document.documentElement.animate(
                        [
                            { opacity: 1 },
                            { opacity: 0.5 },
                            { opacity: 1 }
                        ],
                        {
                            duration: 500,
                            easing: 'ease-in-out'
                        }
                    );
                } catch (error) {
                    // Fallback to normal navigation
                    window.location.href = href;
                }
            });
        }
    }
    
    setupMorphingTransitions() {
        // Morphing transitions between elements
        const morphElements = document.querySelectorAll('[data-morph]');
        
        morphElements.forEach(element => {
            element.addEventListener('click', (e) => {
                const targetId = element.getAttribute('data-morph-target');
                const target = document.getElementById(targetId);
                
                if (target) {
                    e.preventDefault();
                    this.morphElement(element, target);
                }
            });
        });
    }
    
    morphElement(from, to) {
        // Get bounding rectangles
        const fromRect = from.getBoundingClientRect();
        const toRect = to.getBoundingClientRect();
        
        // Create overlay for morphing
        const overlay = document.createElement('div');
        overlay.className = 'morph-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: ${fromRect.top}px;
            left: ${fromRect.left}px;
            width: ${fromRect.width}px;
            height: ${fromRect.height}px;
            background: var(--color-turquoise);
            border-radius: var(--radius-lg);
            z-index: 1000;
            transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        `;
        
        document.body.appendChild(overlay);
        
        // Animate to target position
        requestAnimationFrame(() => {
            overlay.style.top = `${toRect.top}px`;
            overlay.style.left = `${toRect.left}px`;
            overlay.style.width = `${toRect.width}px`;
            overlay.style.height = `${toRect.height}px`;
            overlay.style.opacity = '0';
        });
        
        // Remove overlay after animation
        setTimeout(() => {
            overlay.remove();
            
            // Scroll to target
            to.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Add focus to target
            if (to.tabIndex >= 0) {
                to.focus();
            }
        }, 600);
    }
    
    setup3DTransforms() {
        // 3D transform effects
        const transformElements = document.querySelectorAll('[data-transform-3d]');
        
        transformElements.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                const rect = element.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const xPercent = (x / rect.width - 0.5) * 2;
                const yPercent = (y / rect.height - 0.5) * 2;
                
                element.style.transform = `
                    perspective(1000px)
                    rotateY(${xPercent * 10}deg)
                    rotateX(${-yPercent * 10}deg)
                    translateZ(20px)
                `;
                element.style.transition = 'transform 0.3s ease';
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.transform = '';
                element.style.transition = 'transform 0.6s ease';
            });
        });
    }
}

// Initialize Page Transition Manager
document.addEventListener('DOMContentLoaded', () => {
    window.pageTransitionManager = new PageTransitionManager();
    
    // Add CSS for transitions
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeOutUp {
            from {
                opacity: 1;
                transform: translateY(0);
            }
            to {
                opacity: 0;
                transform: translateY(-20px);
            }
        }
        
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .fade-loading {
            animation: fadeIn 0.6s ease forwards;
        }
        
        .slide-loading {
            animation: slideInLeft 0.6s ease forwards;
        }
        
        .scale-loading {
            animation: scaleIn 0.6s ease forwards;
        }
        
        @keyframes slideInLeft {
            from {
                opacity: 0;
                transform: translateX(-30px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        @keyframes scaleIn {
            from {
                opacity: 0;
                transform: scale(0.9);
            }
            to {
                opacity: 1;
                transform: scale(1);
            }
        }
        
        body.scrolling {
            cursor: grabbing;
        }
        
        ::view-transition-old(root),
        ::view-transition-new(root) {
            animation: none;
            mix-blend-mode: normal;
        }
    `;
    document.head.appendChild(style);
});

// Enhanced scroll-based animations
class ScrollAnimator {
    constructor() {
        this.elements = new Map();
        this.init();
    }
    
    init() {
        this.setupScrollTriggers();
        this.setupParallaxScrolling();
        this.setupScrollProgress();
        this.setupStickySections();
    }
    
    setupScrollTriggers() {
        // Watch for elements entering viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.triggerScrollAnimation(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        // Observe all scroll-trigger elements
        document.querySelectorAll('[data-scroll]').forEach(element => {
            observer.observe(element);
            this.elements.set(element, {
                animated: false,
                animation: element.getAttribute('data-scroll-animation') || 'fade-up'
            });
        });
    }
    
    triggerScrollAnimation(element) {
        const data = this.elements.get(element);
        if (!data || data.animated) return;
        
        data.animated = true;
        
        const animation = data.animation;
        const delay = element.getAttribute('data-scroll-delay') || 0;
        
        setTimeout(() => {
            element.classList.add('scroll-animated', `scroll-${animation}`);
            
            // Remove animation classes after completion
            element.addEventListener('animationend', () => {
                element.classList.remove(`scroll-${animation}`);
            }, { once: true });
        }, delay);
    }
    
    setupParallaxScrolling() {
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const speed = element.getAttribute('data-parallax-speed') || 0.5;
                const yPos = -(scrolled * speed);
                element.style.transform = `translate3d(0, ${yPos}px, 0)`;
            });
        });
    }
    
    setupScrollProgress() {
        // Create scroll progress indicator
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(to right, 
                var(--color-turquoise),
                var(--color-aquamarine),
                var(--color-medium-aquamarine)
            );
            z-index: 10000;
            transition: width 0.1s ease;
        `;
        
        document.body.appendChild(progressBar);
        
        // Update progress on scroll
        window.addEventListener('scroll', () => {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            progressBar.style.width = scrolled + '%';
        });
    }
    
    setupStickySections() {
        const stickyElements = document.querySelectorAll('[data-sticky]');
        
        stickyElements.forEach(element => {
            const offset = parseInt(element.getAttribute('data-sticky-offset')) || 0;
            const originalTop = element.offsetTop;
            
            window.addEventListener('scroll', () => {
                const scrolled = window.pageYOffset;
                
                if (scrolled > originalTop - offset) {
                    element.classList.add('sticky-active');
                    element.style.position = 'fixed';
                    element.style.top = offset + 'px';
                    element.style.zIndex = '1000';
                } else {
                    element.classList.remove('sticky-active');
                    element.style.position = '';
                    element.style.top = '';
                }
            });
        });
    }
}

// Initialize Scroll Animator
document.addEventListener('DOMContentLoaded', () => {
    window.scrollAnimator = new ScrollAnimator();
    
    // Add scroll animation styles
    const style = document.createElement('style');
    style.textContent = `
        .scroll-animated {
            animation-fill-mode: both;
        }
        
        .scroll-fade-up {
            animation: fadeInUp 0.6s ease forwards;
        }
        
        .scroll-fade-left {
            animation: fadeInLeft 0.6s ease forwards;
        }
        
        .scroll-fade-right {
            animation: fadeInRight 0.6s ease forwards;
        }
        
        .scroll-scale {
            animation: scaleIn 0.6s ease forwards;
        }
        
        .scroll-flip {
            animation: flipIn 0.6s ease forwards;
        }
        
        @keyframes flipIn {
            from {
                opacity: 0;
                transform: perspective(400px) rotateY(90deg);
            }
            to {
                opacity: 1;
                transform: perspective(400px) rotateY(0);
            }
        }
        
        .sticky-active {
            box-shadow: var(--shadow-medium);
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
        }
    `;
    document.head.appendChild(style);
});

// Export for use in other scripts
window.PageTransitionManager = PageTransitionManager;
window.ScrollAnimator = ScrollAnimator;