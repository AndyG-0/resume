// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all features in proper order
    initNavigation();
    initSkillFilters();
    initExperienceToggle();
    initEarlierExperience();
    initAnimations();
    initScrollEffects();
    initBackToTop();
    initMobileMenu();
    initTypingEffect();
});

// Navigation functionality
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Handle scroll effects on navbar
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - navbar.offsetHeight;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Initialize scroll effects and animations
function initScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observe all elements with animation classes
    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right, .scale-in');
    animatedElements.forEach(el => observer.observe(el));
}

// Initialize animations on page load
function initAnimations() {
    // Add animation classes to sections
    const sections = document.querySelectorAll('section');
    
    sections.forEach((section, index) => {
        // Make hero section visible immediately
        if (index === 0 || section.classList.contains('hero')) {
            // Don't add fade-in to hero, let it be visible
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        } else {
            // Add fade-in to other sections
            section.classList.add('fade-in');
        }
    });
    
    // Add animation classes to other elements
    const skillItems = document.querySelectorAll('.skill-item');
    skillItems.forEach((item) => {
        item.classList.add('fade-in');
    });
    
    const experienceItems = document.querySelectorAll('.experience-item');
    experienceItems.forEach((item) => {
        item.classList.add('slide-in-left');
    });
}

// Skills filter functionality
function initSkillFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    /** @type {NodeListOf<HTMLElement>} */
    const skillCategories = document.querySelectorAll('.skill-category');
    
    if (filterButtons.length === 0) return; // Exit if no filter buttons found
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter skills
            skillCategories.forEach(category => {
                if (filter === 'all' || category.dataset.category === filter) {
                    category.style.display = 'block';
                    setTimeout(() => {
                        category.classList.add('visible');
                    }, 50);
                } else {
                    category.classList.remove('visible');
                    setTimeout(() => {
                        category.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// Experience toggle functionality
function initExperienceToggle() {
    const toggleButtons = document.querySelectorAll('.toggle-details');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const details = this.nextElementSibling;
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            
            if (isExpanded) {
                details.style.maxHeight = '0';
                this.setAttribute('aria-expanded', 'false');
                this.textContent = 'Show Details';
            } else {
                details.style.maxHeight = details.scrollHeight + 'px';
                this.setAttribute('aria-expanded', 'true');
                this.textContent = 'Hide Details';
            }
        });
    });
}

// Show/hide earlier experience
function initEarlierExperience() {
    const button = document.getElementById('showMoreExperience');
    const earlier = document.getElementById('earlierExperience');
    if (!button || !earlier) return;
    
    button.addEventListener('click', function() {
        const isExpanded = earlier.classList.toggle('show');
        this.setAttribute('aria-expanded', String(isExpanded));
        this.innerHTML = isExpanded
            ? '<i class="fas fa-chevron-up"></i> Hide Earlier Experience'
            : '<i class="fas fa-chevron-down"></i> Show Earlier Experience';
    });
}

// Back to top functionality
function initBackToTop() {
    const backToTopBtn = document.createElement('button');
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTopBtn);
    
    // Show/hide based on scroll position
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });
    
    // Scroll to top when clicked
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Mobile menu functionality
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Typing effect for the hero section
function initTypingEffect() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement) return;
    
    const texts = [
        'Software & AI Engineer',
        'Agentic AI & Developer Tooling',
        'Developer Platform Technical Lead',
        'Solution & Program Architect'
    ];
    
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    function typeText() {
        const currentText = texts[textIndex];
        
        if (isDeleting) {
            typingElement.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingElement.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
        }
        
        let typeSpeed = isDeleting ? 50 : 100;
        
        if (!isDeleting && charIndex === currentText.length) {
            typeSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
            typeSpeed = 500;
        }
        
        setTimeout(typeText, typeSpeed);
    }
    
    typeText();
}

// Add styles for back-to-top button
const style = document.createElement('style');
style.textContent = `
    .back-to-top {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: var(--primary-color, #3b82f6);
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 1000;
        font-size: 1.2rem;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .back-to-top.visible {
        opacity: 1;
        visibility: visible;
    }
    
    .back-to-top:hover {
        background: var(--primary-dark, #2563eb);
        transform: translateY(-2px);
    }
`;
document.head.appendChild(style);