// ==========================================================================
// Initialization & Smooth Scroll (Lenis)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lenis
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    initCustomCursor();
    initCanvasBackground();
    initNavbar();
    initMagneticButtons();
    initCarousels();
    initAnimations();
    initCustomDropdown();
    initContactForm();
});

// ==========================================================================
// Custom Cursor
// ==========================================================================
function initCustomCursor() {
    const cursor = document.querySelector('.cursor-glow');
    
    // Check if it's a touch device; if so, hide the custom cursor
    if (window.matchMedia("(pointer: coarse)").matches) {
        cursor.style.display = 'none';
        document.body.style.cursor = 'auto'; // Reset body cursor
        return;
    }

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Futuristic 3D Parallax Tilt for Hero Content
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            const deltaX = (mouseX - centerX) / centerX;
            const deltaY = (mouseY - centerY) / centerY;
            
            gsap.to(heroContent, {
                rotationY: deltaX * 12, // Subtle tilt
                rotationX: -deltaY * 12,
                transformPerspective: 1000,
                duration: 1.5,
                ease: "power2.out"
            });
        }
    });

    // Request animation frame for smooth cursor follow
    const render = () => {
        const x = cursor.getBoundingClientRect().left + cursor.offsetWidth / 2;
        const y = cursor.getBoundingClientRect().top + cursor.offsetHeight / 2;
        
        // Linear interpolation for smooth trailing
        cursor.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
        requestAnimationFrame(render);
    };
    
    // Instead of simple transform, we set absolute left/top with logic to prevent layout shift.
    // Wait, the CSS uses fixed positioning, so we adjust raw transform:
    cursor.style.transform = `translate(-50%, -50%)`; // initial
    
    gsap.to({}, 0.016, {
        repeat: -1,
        onRepeat: () => {
            gsap.set(cursor, {
                x: mouseX,
                y: mouseY
            });
        }
    });

    // Hover effects on links/buttons
    const interactiveElements = document.querySelectorAll('a, button, .portfolio-item, .team-card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });
}

// ==========================================================================
// Abstract Canvas Background
// ==========================================================================
function initCanvasBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];
    
    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }
    
    window.addEventListener('resize', resize);
    resize();
    
    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.color = `rgba(0, 212, 255, ${Math.random() * 0.15})`;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x > width) this.x = 0;
            if (this.x < 0) this.x = width;
            if (this.y > height) this.y = 0;
            if (this.y < 0) this.y = height;
        }
        
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    for (let i = 0; i < 100; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        // Draw deep gradient background
        let gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, height);
        gradient.addColorStop(0, '#0a101b');
        gradient.addColorStop(1, '#05070a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // Add faint glowing floating orbs
        ctx.fillStyle = 'rgba(0, 212, 255, 0.03)';
        ctx.beginPath();
        ctx.arc(Math.sin(Date.now() / 5000) * 200 + width / 4, Math.cos(Date.now() / 4000) * 200 + height / 4, 300, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(Math.cos(Date.now() / 6000) * 300 + width * 0.75, Math.sin(Date.now() / 5000) * 300 + height * 0.75, 400, 0, Math.PI * 2);
        ctx.fill();

        // Subtle gold reflection
        ctx.fillStyle = 'rgba(212, 175, 55, 0.02)';
        ctx.beginPath();
        ctx.arc(Math.sin(Date.now() / 7000) * 200 + width * 0.5, Math.cos(Date.now() / 6000) * 100 + height * 0.8, 400, 0, Math.PI * 2);
        ctx.fill();

        // Subtle fire reflection
        ctx.fillStyle = 'rgba(255, 90, 0, 0.015)';
        ctx.beginPath();
        ctx.arc(Math.cos(Date.now() / 4500) * 150 + width * 0.2, Math.sin(Date.now() / 5500) * 250 + height * 0.6, 350, 0, Math.PI * 2);
        ctx.fill();

        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// ==========================================================================
// Navbar Logic
// ==========================================================================
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const closeBtn = document.querySelector('.close-menu');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    mobileBtn.addEventListener('click', () => {
        mobileNav.classList.add('open');
    });

    closeBtn.addEventListener('click', () => {
        mobileNav.classList.remove('open');
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileNav.classList.remove('open');
        });
    });
}

// ==========================================================================
// Magnetic Buttons
// ==========================================================================
function initMagneticButtons() {
    const magnets = document.querySelectorAll('.magnetic-btn');
    
    if (window.matchMedia("(pointer: coarse)").matches) return; // Skip for touch
    
    magnets.forEach((magnet) => {
        magnet.addEventListener('mousemove', function(e) {
            const position = magnet.getBoundingClientRect();
            const x = e.clientX - position.left - position.width / 2;
            const y = e.clientY - position.top - position.height / 2;
            
            gsap.to(magnet, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.5,
                ease: "power3.out"
            });
        });
        
        magnet.addEventListener('mouseleave', function() {
            gsap.to(magnet, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: "power3.out"
            });
        });
    });
}

// ==========================================================================
// Carousels (Team & Testimonials)
// ==========================================================================
function initCarousels() {
    // Team Carousel
    const teamTrack = document.querySelector('.team-track');
    const teamCards = document.querySelectorAll('.team-card');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    if (teamTrack && teamCards.length > 0) {
        let currentIndex = 0;
        
        function updateTeamCarousel() {
            const cardWidth = teamCards[0].offsetWidth;
            const gap = 32; // 2rem
            const containerWidth = document.querySelector('.team-carousel').offsetWidth;
            
            // Calculate translation to center the current card
            const offset = (containerWidth / 2) - (cardWidth / 2) - (currentIndex * (cardWidth + gap));
            
            teamTrack.style.transform = `translateX(${offset}px)`;
            
            teamCards.forEach((card, index) => {
                if (index === currentIndex) {
                    card.classList.add('center-card');
                    card.style.opacity = '1';
                } else {
                    card.classList.remove('center-card');
                    card.style.opacity = '0.5';
                }
            });
        }
        
        nextBtn.addEventListener('click', () => {
            if (currentIndex < teamCards.length - 1) {
                currentIndex++;
                updateTeamCarousel();
            }
        });
        
        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateTeamCarousel();
            }
        });
        
        window.addEventListener('resize', updateTeamCarousel);
        // Initial call after small delay for rendering constraints
        setTimeout(updateTeamCarousel, 100); 
    }
    
    // Testimonial Carousel
    const track = document.querySelector('.testimonial-track');
    const slides = document.querySelectorAll('.testimonial-card');
    const dotsContainer = document.querySelector('.testimonial-dots');
    
    if (track && slides.length > 0) {
        let currentSlide = 0;
        
        // Create dots
        slides.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        });
        
        const dots = document.querySelectorAll('.dot');
        
        function goToSlide(n) {
            currentSlide = n;
            track.style.transform = `translateX(-${currentSlide * 100}%)`;
            
            dots.forEach(dot => dot.classList.remove('active'));
            dots[currentSlide].classList.add('active');
        }
        
        // Auto play
        setInterval(() => {
            let next = (currentSlide + 1) % slides.length;
            goToSlide(next);
        }, 5000);
    }
    
    // Portfolio Arrows
    const portfolioShowcase = document.querySelector('.portfolio-showcase');
    const portPrev = document.querySelector('.prev-pf');
    const portNext = document.querySelector('.next-pf');
    
    if (portfolioShowcase && portPrev && portNext) {
        portNext.addEventListener('click', () => {
            portfolioShowcase.scrollBy({ left: 400, behavior: 'smooth' });
        });
        portPrev.addEventListener('click', () => {
            portfolioShowcase.scrollBy({ left: -400, behavior: 'smooth' });
        });
    }
}

// ==========================================================================
// GSAP Animations
// ==========================================================================
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero Animations
    const tl = gsap.timeline({ delay: 0.2 });
    const word1 = document.querySelector('.hero-title .word-1');
    const word2 = document.querySelector('.hero-title .word-2');
    const word3 = document.querySelector('.hero-title .word-3');
    const word4 = document.querySelector('.hero-title .word-4');

    if (word1 && word2 && word3 && word4) {
        gsap.set('.hero-title', { y: 0, opacity: 1 }); // ensure container is visible
        
        tl.fromTo(word1, { x: -300, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, ease: "power4.out" })
          .fromTo(word2, { x: 300, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, ease: "power4.out" }, "-=0.5")
          .fromTo(word3, { x: -300, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, ease: "power4.out" }, "-=0.5")
          .fromTo(word4, { x: 300, opacity: 0 }, { 
              x: 0, 
              opacity: 1, 
              duration: 1.5, 
              ease: "power4.out",
              onComplete: () => {
                  document.querySelector('.hero-title').classList.add('glow-pulse');
                  document.querySelectorAll('.hero-title .word').forEach(w => w.classList.add('ready-hover'));
                  gsap.to('.light-streak', {
                      left: '200%',
                      opacity: 1,
                      duration: 1.5,
                      ease: "power2.inOut"
                  });
              }
          }, "-=0.5")
          .to('.hero-subtext', {
              y: 0,
              opacity: 1,
              duration: 1,
              ease: "power3.out"
          }, "-=1.0")
          .fromTo('.hero .cta-btn', {
              y: 20,
              opacity: 0
          }, {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out"
          }, "-=0.8");
    } else {
        tl.to('.hero-title', {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "power4.out",
            delay: 0.2
        })
        .to('.hero-subtext', {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out"
        }, "-=0.8")
        .fromTo('.hero .cta-btn', {
            y: 20,
            opacity: 0
        }, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out"
        }, "-=0.6");
    }

    // Scroll block reveals
    const reveals = document.querySelectorAll('.block-reveal');
    reveals.forEach((el) => {
        gsap.fromTo(el, {
            y: 60,
            opacity: 0,
            scale: 0.98
        }, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: "power2.out"
        });
    });

    // Number Counters (Stats)
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        
        ScrollTrigger.create({
            trigger: stat,
            start: "top 80%",
            onEnter: () => {
                gsap.to(stat, {
                    innerHTML: target,
                    duration: 2,
                    ease: "power2.out",
                    snap: { innerHTML: 1 },
                    onUpdate: function() {
                        stat.innerHTML = Math.round(stat.innerHTML);
                    }
                });
            },
            once: true
        });
    });
    
    // Services Glass Cards Anti-Gravity
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach((card, index) => {
        gsap.to(card, {
            y: "-=15",
            duration: 2 + Math.random(),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: index * 0.2
        });
    });
}

// ==========================================================================
// Custom Dropdown Logic
// ==========================================================================
function initCustomDropdown() {
    const trigger = document.querySelector('.custom-select-trigger');
    const optionsPanel = document.querySelector('.custom-select-options');
    const options = document.querySelectorAll('.custom-option');
    const realSelect = document.getElementById('service');
    const triggerText = document.querySelector('.trigger-text');
    
    if (!trigger || !optionsPanel || !realSelect) return;

    // Toggle Dropdown
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        optionsPanel.classList.toggle('open');
    });

    // Select Option
    options.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            const value = option.getAttribute('data-value');
            const text = option.textContent;
            
            // Update Real Select
            realSelect.value = value;
            
            // Update Custom Trigger UI
            triggerText.textContent = text;
            triggerText.style.color = 'var(--text-white)';
            
            // Update Active State
            options.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');

            // Close Dropdown
            optionsPanel.classList.remove('open');
            
            // Trigger change event if needed by other logic
            realSelect.dispatchEvent(new Event('change'));
        });
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (!trigger.contains(e.target) && !optionsPanel.contains(e.target)) {
            optionsPanel.classList.remove('open');
        }
    });
}

// ==========================================================================
// Contact Form Submission
// ==========================================================================
function initContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent page reload
        
        const submitBtn = form.querySelector('.submit-btn');
        if (submitBtn) {
            // Change text and add tick icon, keep the glow div
            submitBtn.innerHTML = 'Sent Successfully <i class="fa-solid fa-check" style="margin-left: 8px;"></i><div class="btn-glow"></div>';
            
            // Disable button to prevent multiple submissions
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.8';
            submitBtn.style.cursor = 'default';
        }
    });
}
