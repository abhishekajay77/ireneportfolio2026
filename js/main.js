// Main JavaScript File

// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initNavigation();
    initScrollAnimations();
    initThemeSwitcher();
    initFormValidation();
    initLazyLoading();
    initBackToTop();
    initPageTransitions();
    initSmoothScrolling();
    
    // Set current year in footer
    setCurrentYear();
    
    // Initialize tooltips
    initTooltips();
    
    // Initialize modals
    initModals();
    
    // Initialize counters
    initCounters();
    
    // Initialize carousels
    initCarousels();
    
    // Initialize intersection observers for lazy loading
    initIntersectionObservers();
});

// Navigation
function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.classList.toggle('nav-open');
            
            // Update ARIA attributes
            const isExpanded = this.classList.contains('active');
            this.setAttribute('aria-expanded', isExpanded);
            navMenu.setAttribute('aria-hidden', !isExpanded);
        });
    }
    
    // Close mobile menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (navMenu.classList.contains('active')) {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('nav-open');
                navToggle.setAttribute('aria-expanded', 'false');
                navMenu.setAttribute('aria-hidden', 'true');
            }
        });
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', function(event) {
        const isClickInsideNav = navToggle.contains(event.target) || navMenu.contains(event.target);
        
        if (!isClickInsideNav && navMenu.classList.contains('active')) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.classList.remove('nav-open');
            navToggle.setAttribute('aria-expanded', 'false');
            navMenu.setAttribute('aria-hidden', 'true');
        }
    });
    
    // Handle keyboard navigation
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && navMenu.classList.contains('active')) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.classList.remove('nav-open');
            navToggle.setAttribute('aria-expanded', 'false');
            navMenu.setAttribute('aria-hidden', 'true');
        }
    });
    
    // Add active class to current page link
    const currentPage = window.location.pathname.split('/').pop();
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage || (currentPage === '' && linkHref === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Scroll Animations
function initScrollAnimations() {
    // Create Intersection Observer for scroll-triggered animations
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // If element has data-animation attribute, add that class
                const animation = entry.target.dataset.animation;
                if (animation) {
                    entry.target.classList.add(animation);
                }
            }
        });
    }, observerOptions);
    
    // Observe all elements with scroll-trigger class
    const scrollTriggers = document.querySelectorAll('.scroll-trigger');
    scrollTriggers.forEach(element => {
        observer.observe(element);
    });
    
    // Parallax effect
    function updateParallax() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.parallax');
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.speed || 0.5;
            const yPos = -(scrolled * speed);
            element.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });
    }
    
    // Throttle the parallax update for performance
    let ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            window.requestAnimationFrame(function() {
                updateParallax();
                ticking = false;
            });
            ticking = true;
        }
    });
    
    // Initialize parallax on load
    updateParallax();
}

// Theme Switcher
function initThemeSwitcher() {
    const themeToggle = document.getElementById('themeToggle');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Check for saved theme preference or use OS preference
    const currentTheme = localStorage.getItem('theme') || 
        (prefersDarkScheme.matches ? 'dark' : 'light');
    
    // Apply theme
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-theme');
    }
    
    // Toggle theme
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const isDark = document.body.classList.toggle('dark-theme');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            
            // Update toggle button text/icon
            this.innerHTML = isDark ? 
                '<i class="fas fa-sun"></i>' : 
                '<i class="fas fa-moon"></i>';
        });
        
        // Set initial toggle state
        if (document.body.classList.contains('dark-theme')) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
    
    // Listen for OS theme changes
    prefersDarkScheme.addEventListener('change', function(e) {
        if (!localStorage.getItem('theme')) {
            document.body.classList.toggle('dark-theme', e.matches);
        }
    });
}

// Form Validation
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(event) {
            if (!this.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
                
                // Add Bootstrap-like validation styles
                const inputs = this.querySelectorAll('input, textarea, select');
                inputs.forEach(input => {
                    if (!input.checkValidity()) {
                        input.classList.add('invalid');
                        
                        // Create or show error message
                        let errorElement = input.nextElementSibling;
                        if (!errorElement || !errorElement.classList.contains('error-message')) {
                            errorElement = document.createElement('div');
                            errorElement.className = 'error-message';
                            input.parentNode.appendChild(errorElement);
                        }
                        
                        errorElement.textContent = input.validationMessage;
                        errorElement.style.display = 'block';
                    } else {
                        input.classList.remove('invalid');
                        
                        // Hide error message
                        const errorElement = input.nextElementSibling;
                        if (errorElement && errorElement.classList.contains('error-message')) {
                            errorElement.style.display = 'none';
                        }
                    }
                });
                
                // Scroll to first invalid input
                const firstInvalid = this.querySelector('.invalid');
                if (firstInvalid) {
                    firstInvalid.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                }
            }
            
            this.classList.add('was-validated');
        });
        
        // Real-time validation
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                if (this.classList.contains('invalid')) {
                    this.classList.remove('invalid');
                    
                    // Hide error message
                    const errorElement = this.nextElementSibling;
                    if (errorElement && errorElement.classList.contains('error-message')) {
                        errorElement.style.display = 'none';
                    }
                }
            });
            
            // Format phone numbers
            if (input.type === 'tel') {
                input.addEventListener('input', function() {
                    const value = this.value.replace(/\D/g, '');
                    if (value.length <= 10) {
                        this.value = formatPhoneNumber(value);
                    }
                });
            }
        });
    });
}

// Helper function to format phone numbers
function formatPhoneNumber(value) {
    const cleaned = ('' + value).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        return '(' + match[1] + ') ' + match[2] + '-' + match[3];
    }
    return value;
}

// Lazy Loading
function initLazyLoading() {
    // Lazy load images
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver(function(entries, observer) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                    
                    // Add fade-in animation
                    img.onload = function() {
                        img.classList.add('fade-in');
                    };
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for browsers without IntersectionObserver
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        });
    }
    
    // Lazy load background images
    const lazyBackgrounds = document.querySelectorAll('[data-bg]');
    
    if ('IntersectionObserver' in window) {
        const bgObserver = new IntersectionObserver(function(entries, observer) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    element.style.backgroundImage = `url(${element.dataset.bg})`;
                    element.removeAttribute('data-bg');
                    observer.unobserve(element);
                }
            });
        });
        
        lazyBackgrounds.forEach(bg => bgObserver.observe(bg));
    }
}

// Back to Top Button
function initBackToTop() {
    const backToTopButton = document.createElement('button');
    backToTopButton.className = 'back-to-top';
    backToTopButton.innerHTML = '<i class="fas fa-chevron-up"></i>';
    backToTopButton.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTopButton);
    
    // Show/hide button based on scroll position
    function toggleBackToTop() {
        if (window.pageYOffset > 300) {
            backToTopButton.classList.add('visible');
        } else {
            backToTopButton.classList.remove('visible');
        }
    }
    
    // Scroll to top when clicked
    backToTopButton.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Listen for scroll events
    window.addEventListener('scroll', toggleBackToTop);
    toggleBackToTop(); // Initial check
    
    // Add styles for back to top button
    const style = document.createElement('style');
    style.textContent = `
        .back-to-top {
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 50px;
            height: 50px;
            background-color: var(--color-teal);
            color: white;
            border: none;
            border-radius: var(--radius-round);
            cursor: pointer;
            opacity: 0;
            visibility: hidden;
            transform: translateY(20px);
            transition: all var(--transition-medium);
            z-index: var(--z-fixed);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            box-shadow: var(--shadow-medium);
        }
        
        .back-to-top.visible {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
        }
        
        .back-to-top:hover {
            background-color: var(--color-light-sea-green);
            transform: translateY(-5px);
            box-shadow: var(--shadow-elevated);
        }
    `;
    document.head.appendChild(style);
}

// Page Transitions
function initPageTransitions() {
    // Add page transition styles
    const style = document.createElement('style');
    style.textContent = `
        .page-transition {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: var(--color-white);
            z-index: var(--z-modal);
            transform: translateY(100%);
        }
        
        .page-transition.active {
            animation: pageTransitionIn 0.6s ease forwards;
        }
        
        @keyframes pageTransitionIn {
            0% { transform: translateY(100%); }
            50% { transform: translateY(0); }
            100% { transform: translateY(-100%); }
        }
        
        .page-content {
            opacity: 0;
            animation: fadeIn 0.3s ease 0.6s forwards;
        }
    `;
    document.head.appendChild(style);
    
    // Handle page transitions
    const links = document.querySelectorAll('a[href]:not([href^="#"]):not([href^="mailto:"]):not([href^="tel:"])');
    
    links.forEach(link => {
        // Skip external links and links that don't point to our domain
        if (link.hostname !== window.location.hostname) return;
        
        link.addEventListener('click', function(event) {
            // Don't intercept if modifier key is pressed
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            
            const href = this.getAttribute('href');
            
            // Don't intercept if it's the same page
            if (href === window.location.pathname) return;
            
            event.preventDefault();
            
            // Create transition element
            const transition = document.createElement('div');
            transition.className = 'page-transition';
            document.body.appendChild(transition);
            
            // Start transition
            setTimeout(() => {
                transition.classList.add('active');
            }, 10);
            
            // Navigate after transition
            setTimeout(() => {
                window.location.href = href;
            }, 600);
        });
    });
}

// Smooth Scrolling
function initSmoothScrolling() {
    // Add smooth scrolling to anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(event) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                event.preventDefault();
                
                // Calculate offset for fixed header
                const headerHeight = document.querySelector('.main-nav').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Update URL without page jump
                history.pushState(null, null, targetId);
            }
        });
    });
}

// Set Current Year in Footer
function setCurrentYear() {
    const yearElements = document.querySelectorAll('.current-year');
    const currentYear = new Date().getFullYear();
    
    yearElements.forEach(element => {
        element.textContent = currentYear;
    });
}

// Tooltips
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        const tooltipText = element.getAttribute('data-tooltip');
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = tooltipText;
        
        element.appendChild(tooltip);
        
        // Position tooltip
        function positionTooltip() {
            const rect = element.getBoundingClientRect();
            const tooltipRect = tooltip.getBoundingClientRect();
            
            // Default position: top center
            let top = rect.top - tooltipRect.height - 10;
            let left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
            
            // Adjust if tooltip would go off screen
            if (top < 0) {
                top = rect.bottom + 10; // Show below instead
            }
            
            if (left < 0) {
                left = 10;
            } else if (left + tooltipRect.width > window.innerWidth) {
                left = window.innerWidth - tooltipRect.width - 10;
            }
            
            tooltip.style.top = top + 'px';
            tooltip.style.left = left + 'px';
        }
        
        // Show tooltip on hover
        element.addEventListener('mouseenter', function() {
            tooltip.classList.add('visible');
            positionTooltip();
        });
        
        // Hide tooltip
        element.addEventListener('mouseleave', function() {
            tooltip.classList.remove('visible');
        });
        
        // Update position on scroll
        window.addEventListener('scroll', positionTooltip);
        window.addEventListener('resize', positionTooltip);
    });
    
    // Add tooltip styles
    const style = document.createElement('style');
    style.textContent = `
        .tooltip {
            position: fixed;
            background-color: var(--color-charcoal);
            color: var(--color-white);
            padding: 0.5rem 0.75rem;
            border-radius: var(--radius-sm);
            font-size: 0.875rem;
            white-space: nowrap;
            z-index: var(--z-tooltip);
            opacity: 0;
            visibility: hidden;
            transition: opacity var(--transition-fast);
            pointer-events: none;
        }
        
        .tooltip.visible {
            opacity: 1;
            visibility: visible;
        }
        
        .tooltip::before {
            content: '';
            position: absolute;
            top: 100%;
            left: 50%;
            transform: translateX(-50%);
            border: 5px solid transparent;
            border-top-color: var(--color-charcoal);
        }
    `;
    document.head.appendChild(style);
}

// Modals
function initModals() {
    const modalTriggers = document.querySelectorAll('[data-modal]');
    
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            
            if (modal) {
                openModal(modal);
            }
        });
    });
    
    // Close modals when clicking outside or on close button
    document.addEventListener('click', function(event) {
        const modal = document.querySelector('.modal.active');
        
        if (modal) {
            const isCloseButton = event.target.classList.contains('modal-close') ||
                                 event.target.closest('.modal-close');
            const isOutsideModal = !event.target.closest('.modal-content');
            
            if (isCloseButton || isOutsideModal) {
                closeModal(modal);
            }
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            const modal = document.querySelector('.modal.active');
            if (modal) {
                closeModal(modal);
            }
        }
    });
}

function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Focus first focusable element
    const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable) {
        focusable.focus();
    }
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    
    // Return focus to trigger
    const trigger = document.querySelector(`[data-modal="${modal.id}"]`);
    if (trigger) {
        trigger.focus();
    }
}

// Animated Counters
function initCounters() {
    const counterElements = document.querySelectorAll('.counter');
    
    if (counterElements.length > 0) {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-target'));
                    const duration = parseInt(counter.getAttribute('data-duration')) || 2000;
                    
                    animateCounter(counter, target, duration);
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });
        
        counterElements.forEach(counter => observer.observe(counter));
    }
}

function animateCounter(element, target, duration) {
    let start = 0;
    const increment = target / (duration / 16); // 60fps
    
    function updateCounter() {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start).toLocaleString();
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target.toLocaleString();
        }
    }
    
    updateCounter();
}

// Carousels
function initCarousels() {
    const carousels = document.querySelectorAll('.carousel');
    
    carousels.forEach(carousel => {
        const track = carousel.querySelector('.carousel-track');
        const slides = Array.from(track.children);
        const nextButton = carousel.querySelector('.carousel-button-next');
        const prevButton = carousel.querySelector('.carousel-button-prev');
        const dotsNav = carousel.querySelector('.carousel-nav');
        const dots = [];
        
        let slideWidth = slides[0].getBoundingClientRect().width;
        
        // Arrange slides next to each other
        slides.forEach((slide, index) => {
            slide.style.left = slideWidth * index + 'px';
        });
        
        // Create dots
        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot';
            if (index === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
            dot.addEventListener('click', () => goToSlide(index));
            dotsNav.appendChild(dot);
            dots.push(dot);
        });
        
        // Move to slide
        function goToSlide(index) {
            track.style.transform = 'translateX(-' + slideWidth * index + 'px)';
            
            // Update active dot
            dots.forEach(dot => dot.classList.remove('active'));
            dots[index].classList.add('active');
            
            // Update aria-current
            slides.forEach(slide => slide.setAttribute('aria-current', 'false'));
            slides[index].setAttribute('aria-current', 'true');
        }
        
        // Next button
        if (nextButton) {
            nextButton.addEventListener('click', () => {
                const currentSlide = track.querySelector('.slide[aria-current="true"]');
                const currentIndex = slides.indexOf(currentSlide);
                const nextIndex = (currentIndex + 1) % slides.length;
                goToSlide(nextIndex);
            });
        }
        
        // Previous button
        if (prevButton) {
            prevButton.addEventListener('click', () => {
                const currentSlide = track.querySelector('.slide[aria-current="true"]');
                const currentIndex = slides.indexOf(currentSlide);
                const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
                goToSlide(prevIndex);
            });
        }
        
        // Update slide width on resize
        function updateSlideWidth() {
            slideWidth = slides[0].getBoundingClientRect().width;
            track.style.transform = 'translateX(-' + slideWidth * getCurrentSlideIndex() + 'px)';
            
            // Update slide positions
            slides.forEach((slide, index) => {
                slide.style.left = slideWidth * index + 'px';
            });
        }
        
        function getCurrentSlideIndex() {
            const currentSlide = track.querySelector('.slide[aria-current="true"]');
            return slides.indexOf(currentSlide);
        }
        
        window.addEventListener('resize', updateSlideWidth);
        
        // Auto-advance carousel
        let autoAdvance = setInterval(() => {
            if (nextButton) nextButton.click();
        }, 5000);
        
        // Pause auto-advance on hover
        carousel.addEventListener('mouseenter', () => clearInterval(autoAdvance));
        carousel.addEventListener('mouseleave', () => {
            autoAdvance = setInterval(() => {
                if (nextButton) nextButton.click();
            }, 5000);
        });
    });
}

// Intersection Observers for advanced animations
function initIntersectionObservers() {
    // Observe for advanced animations
    const advancedObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add different animations based on data attributes
                const element = entry.target;
                
                if (element.dataset.animate === 'fade-up') {
                    element.style.animation = 'fadeInUp 0.6s ease forwards';
                } else if (element.dataset.animate === 'fade-left') {
                    element.style.animation = 'fadeInLeft 0.6s ease forwards';
                } else if (element.dataset.animate === 'fade-right') {
                    element.style.animation = 'fadeInRight 0.6s ease forwards';
                } else if (element.dataset.animate === 'scale') {
                    element.style.animation = 'scaleIn 0.6s ease forwards';
                }
                
                advancedObserver.unobserve(element);
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observe all elements with data-animate attribute
    const animatedElements = document.querySelectorAll('[data-animate]');
    animatedElements.forEach(element => advancedObserver.observe(element));
    
    // Add scaleIn animation if not defined
    if (!document.querySelector('style[data-scale-in]')) {
        const style = document.createElement('style');
        style.setAttribute('data-scale-in', 'true');
        style.textContent = `
            @keyframes scaleIn {
                from {
                    opacity: 0;
                    transform: scale(0.8);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Performance monitoring
function initPerformanceMonitoring() {
    // Log page load performance
    window.addEventListener('load', function() {
        if (window.performance) {
            const perfData = window.performance.timing;
            const loadTime = perfData.loadEventEnd - perfData.navigationStart;
            const domReadyTime = perfData.domComplete - perfData.domLoading;
            
            console.log(`Page load time: ${loadTime}ms`);
            console.log(`DOM ready time: ${domReadyTime}ms`);
            
            // Send to analytics (if configured)
            if (typeof gtag !== 'undefined') {
                gtag('event', 'timing_complete', {
                    'name': 'page_load',
                    'value': loadTime,
                    'event_category': 'Performance'
                });
            }
        }
    });
}

// Initialize performance monitoring
initPerformanceMonitoring();

// Export functions for use in other modules
window.app = {
    initNavigation,
    initScrollAnimations,
    initThemeSwitcher,
    initFormValidation,
    initLazyLoading,
    initBackToTop,
    initPageTransitions,
    initSmoothScrolling,
    setCurrentYear,
    initTooltips,
    initModals,
    initCounters,
    initCarousels,
    initIntersectionObservers,
    initPerformanceMonitoring
};