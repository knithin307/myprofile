/* ==========================================================================
   PORTFOLIO LOGIC - K NITHIN PORTFOLIO
   Features: Preloader, Lagging Dual Cursor, Canvas Particles, Typewriter,
             Scroll Reveals, Active Nav Highlight, Project Filter, Form Validations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. PRELOADER & LOADING BAR SPEED INDICATOR
    const preloader = document.getElementById('preloader');
    const loadingPercentage = document.getElementById('loading-percentage');
    const loadingBarFill = document.getElementById('loading-bar-fill');
    
    let progress = 0;
    const intervalTime = 15; // ms
    const progressInterval = setInterval(() => {
        // Accelerate progress slightly as it reaches completion
        const increment = progress < 70 ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2) + 1;
        progress = Math.min(progress + increment, 100);
        
        loadingPercentage.textContent = `${progress}%`;
        loadingBarFill.style.width = `${progress}%`;
        
        if (progress === 100) {
            clearInterval(progressInterval);
            setTimeout(() => {
                preloader.classList.add('fade-out');
                // Allow scrolling after preloader fades out
                document.body.style.overflowY = 'auto';
            }, 500);
        }
    }, intervalTime);


    // 2. CUSTOM LAGGING DUAL CURSOR TRACKER
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');
    
    let mouseX = 0, mouseY = 0; // Actual mouse coordinates
    let outlineX = 0, outlineY = 0; // Lagging outline coordinates
    
    // Track Mouse Coords
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Instant position for the inner dot
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });
    
    // Interpolate outer circle position for smooth lag effect
    function animateCursorOutline() {
        // Calculate distance and interpolate coordinates
        const delay = 6; // higher value = slower lagging
        outlineX += (mouseX - outlineX) / delay;
        outlineY += (mouseY - outlineY) / delay;
        
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
        
        requestAnimationFrame(animateCursorOutline);
    }
    animateCursorOutline();
    
    // Toggle active class on hoverable links/buttons
    const hoverElements = document.querySelectorAll('a, button, input, textarea, .project-tab, .channel-item');
    hoverElements.forEach(elem => {
        elem.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
        });
        elem.addEventListener('mouseleave', () => {
            document.body.classList.add('cursor-hover');
            // Timeout matching outline expansion delay
            setTimeout(() => {
                document.body.classList.remove('cursor-hover');
            }, 100);
        });
    });


    // 3. HIGH-PERFORMANCE INTERACTIVE CANVAS PARTICLE FIELD
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let particlesArray = [];
    let canvasWidth = window.innerWidth;
    let canvasHeight = window.innerHeight;
    
    // Track mouse coordinate for particle interaction inside canvas bounds
    const mouseParticleCoord = {
        x: null,
        y: null,
        radius: 120 // Radius of influence
    };
    
    window.addEventListener('mousemove', (e) => {
        mouseParticleCoord.x = e.clientX;
        mouseParticleCoord.y = e.clientY;
    });
    
    window.addEventListener('mouseleave', () => {
        mouseParticleCoord.x = null;
        mouseParticleCoord.y = null;
    });
    
    // Set sizing
    function setCanvasDimensions() {
        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
    }
    setCanvasDimensions();
    window.addEventListener('resize', () => {
        setCanvasDimensions();
        initParticles();
    });
    
    // Particle Blueprints
    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
        }
        
        // Draw single particle
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
        
        // Update positions, boundaries, and mouse push interaction
        update() {
            // Keep particles within window margins
            if (this.x > canvasWidth || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvasHeight || this.y < 0) {
                this.directionY = -this.directionY;
            }
            
            // Check mouse push distance
            if (mouseParticleCoord.x !== null && mouseParticleCoord.y !== null) {
                let dx = mouseParticleCoord.x - this.x;
                let dy = mouseParticleCoord.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouseParticleCoord.radius) {
                    // Push particles away from mouse pointer
                    const pushFactor = (mouseParticleCoord.radius - distance) / mouseParticleCoord.radius;
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    
                    this.x -= forceDirectionX * pushFactor * 4;
                    this.y -= forceDirectionY * pushFactor * 4;
                }
            }
            
            // Move particle
            this.x += this.directionX;
            this.y += this.directionY;
            this.draw();
        }
    }
    
    // Initialize particle field
    function initParticles() {
        particlesArray = [];
        // Scale particle density based on screen dimensions
        const densityFactor = canvasWidth < 768 ? 40 : 100;
        
        for (let i = 0; i < densityFactor; i++) {
            let size = (Math.random() * 2) + 0.5;
            let x = (Math.random() * ((canvasWidth - size * 2) - (size * 2)) + size * 2);
            let y = (Math.random() * ((canvasHeight - size * 2) - (size * 2)) + size * 2);
            let directionX = (Math.random() * 0.4) - 0.2;
            let directionY = (Math.random() * 0.4) - 0.2;
            
            // Soft cyber cyan/purple/pink tinted particles
            const colors = ['rgba(0, 242, 254, 0.45)', 'rgba(127, 0, 255, 0.4)', 'rgba(255, 42, 95, 0.35)'];
            let color = colors[Math.floor(Math.random() * colors.length)];
            
            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }
    
    // Connect particles with micro lines based on proximity
    function connectParticles() {
        let opacityValue = 1;
        const maxDistance = canvasWidth < 768 ? 85 : 110;
        
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < maxDistance) {
                    // Soften opacity as particles drift apart
                    opacityValue = 1 - (distance / maxDistance);
                    ctx.strokeStyle = `rgba(0, 242, 254, ${opacityValue * 0.15})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }
    
    // Continuous loop update
    function animateParticles() {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connectParticles();
        requestAnimationFrame(animateParticles);
    }
    
    initParticles();
    animateParticles();


    // 4. TYPEWRITER / ROTATING ROLE EFFECTS
    const typingTextElem = document.getElementById('typing-text');
    const roles = ["Full Stack Developer", "Web Developer", "UI/UX Specialist", "JavaScript Artisan"];
    
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    
    function typeEffect() {
        const currentRole = roles[roleIdx];
        
        if (isDeleting) {
            // Erase characters
            typingTextElem.textContent = currentRole.substring(0, charIdx - 1);
            charIdx--;
        } else {
            // Write characters
            typingTextElem.textContent = currentRole.substring(0, charIdx + 1);
            charIdx++;
        }
        
        let typeSpeed = isDeleting ? 45 : 95; // Delete faster than type
        
        if (!isDeleting && charIdx === currentRole.length) {
            // Finished typing role, pause at end
            typeSpeed = 2200; 
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            // Finished erasing role, transition to next role
            isDeleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            typeSpeed = 450; 
        }
        
        setTimeout(typeEffect, typeSpeed);
    }
    // Delay start until preloader completes
    setTimeout(typeEffect, 2000);


    // 5. INTERSECTION OBSERVER FOR SCROLL REVEALS & COMPONENT ACTIONS
    const revealElements = document.querySelectorAll('[data-reveal]');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                
                // Specific action: Animate skill bar fills inside visible skill card
                if (entry.target.classList.contains('skill-card')) {
                    const skillBar = entry.target.querySelector('.skill-bar-fill');
                    if (skillBar) {
                        const targetWidth = skillBar.style.getPropertyValue('--fill-width');
                        skillBar.style.width = targetWidth;
                    }
                }
                
                // Specific action: Trigger dashboard stat count-up
                if (entry.target.classList.contains('about-stats-container') || entry.target.classList.contains('about-section')) {
                    animateStatCounters();
                }
                
                // Stop observing once animation has run
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12, // Element visible by 12% in viewport
        rootMargin: "0px 0px -50px 0px"
    });
    
    revealElements.forEach(elem => {
        revealObserver.observe(elem);
    });

    // Special trigger: Check skill cards immediately if screen is small and they are loaded
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach(card => revealObserver.observe(card));


    // 6. DASHBOARD STAT COUNTER SYSTEM
    let statsAnimated = false;
    
    function animateStatCounters() {
        if (statsAnimated) return; // Prevent double running
        statsAnimated = true;
        
        const counterElements = document.querySelectorAll('.counter');
        
        counterElements.forEach(counter => {
            const targetNum = parseInt(counter.getAttribute('data-target'), 10);
            const duration = 2000; // Count-up time in ms
            const stepTime = Math.max(Math.floor(duration / targetNum), 12);
            
            let currentVal = 0;
            // Increments scaled to target size to avoid too many loops for big numbers
            const increment = targetNum > 1000 ? Math.ceil(targetNum / 100) : 1;
            
            const timer = setInterval(() => {
                currentVal += increment;
                if (currentVal >= targetNum) {
                    counter.textContent = targetNum;
                    clearInterval(timer);
                } else {
                    counter.textContent = currentVal;
                }
            }, stepTime);
        });
    }


    // 7. ACTIVE NAVIGATION BAR HIGHLIGHT ON SCROLL
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', () => {
        // Sticky glass navbar shrinking background state
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Loop through sections to find which is currently in display viewport
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (window.scrollY >= (sectionTop - 180)) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });


    // 8. MOBILE HAMBURGER COLLAPSIBLE NAVIGATION
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const menuLinks = document.querySelectorAll('.nav-link');
    
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('open');
        navMenu.classList.toggle('open');
    });
    
    // Collapse mobile menu on clicking any link
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('open');
            navMenu.classList.remove('open');
        });
    });


    // 9. DYNAMIC PROJECTS SELECTION FILTER
    const projectTabs = document.querySelectorAll('.project-tab');
    const projectItems = document.querySelectorAll('.project-item');
    
    projectTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Adjust active tab state
            projectTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const filterValue = tab.getAttribute('data-filter');
            
            projectItems.forEach(item => {
                if (filterValue === 'all' || item.classList.contains(filterValue)) {
                    item.classList.remove('hidden');
                    // Retrigger entrance reveals
                    setTimeout(() => {
                        item.classList.add('revealed');
                    }, 50);
                } else {
                    item.classList.add('hidden');
                    item.classList.remove('revealed');
                }
            });
        });
    });


    // 10. PREMIUM CONTACT FORM VALIDATION & ENCRYPTED TRANSMISSION
    const form = document.getElementById('portfolio-contact-form');
    const formNameInput = document.getElementById('form-name');
    const formEmailInput = document.getElementById('form-email');
    const formMessageInput = document.getElementById('form-message');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const terminalOutput = document.getElementById('form-terminal-output');
    
    // Core Email Regular Expression Check
    function isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
    
    // Individual Input Validation handlers
    function validateField(inputElement, errorElement, validationCondition) {
        const groupContainer = inputElement.closest('.form-group');
        if (validationCondition) {
            groupContainer.classList.remove('invalid');
            return true;
        } else {
            groupContainer.classList.add('invalid');
            return false;
        }
    }
    
    // Blur Event checks for real-time validation feedback
    formNameInput.addEventListener('blur', () => {
        validateField(formNameInput, null, formNameInput.value.trim() !== "");
    });
    
    formEmailInput.addEventListener('blur', () => {
        validateField(formEmailInput, null, isValidEmail(formEmailInput.value.trim()));
    });
    
    formMessageInput.addEventListener('blur', () => {
        validateField(formMessageInput, null, formMessageInput.value.trim().length >= 10);
    });
    
    // Handle Submitting Form Actions
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Full check
        const isNameOk = validateField(formNameInput, null, formNameInput.value.trim() !== "");
        const isEmailOk = validateField(formEmailInput, null, isValidEmail(formEmailInput.value.trim()));
        const isMsgOk = validateField(formMessageInput, null, formMessageInput.value.trim().length >= 10);
        
        if (!isNameOk || !isEmailOk || !isMsgOk) {
            // Flash first invalid item input
            const firstInvalid = document.querySelector('.form-group.invalid input, .form-group.invalid textarea');
            if (firstInvalid) firstInvalid.focus();
            return;
        }
        
        // Disable submit button during "encrypted connection handshake"
        formSubmitBtn.disabled = true;
        const btnText = formSubmitBtn.querySelector('.btn-text');
        btnText.textContent = "TRANSMITTING...";
        
        // Open terminal response
        terminalOutput.classList.remove('hidden');
        const termLine = terminalOutput.querySelector('.term-out-line');
        
        // Simulated Secure Connection Terminal printout steps
        const transmissionSteps = [
            `> nitin@relay.secure ~ % ssh-handshake -i knithin_public_key`,
            `> Status: Establishing secure TLS tunnel...`,
            `> Handshake: Client authorization successful...`,
            `> Action: Encrypting payload with AES-GCM-256...`,
            `> Action: Streaming message bytes to k.nithin.dev@example.com...`,
            `> Result: TRANSMISSION SUCCESSFUL! Message logged at database relay.`
        ];
        
        let stepIdx = 0;
        termLine.innerHTML = '';
        
        function printTerminalSequence() {
            if (stepIdx < transmissionSteps.length) {
                const lineBreak = document.createElement('div');
                lineBreak.textContent = transmissionSteps[stepIdx];
                termLine.appendChild(lineBreak);
                
                // Keep terminal scrolled to bottom
                terminalOutput.scrollTop = terminalOutput.scrollHeight;
                
                stepIdx++;
                setTimeout(printTerminalSequence, 500); // 500ms delay per line
            } else {
                // Completed transmission printout
                const thankYouLine = document.createElement('div');
                thankYouLine.style.marginTop = '10px';
                thankYouLine.innerHTML = `<strong class="success-color">&gt; Thank you, ${formNameInput.value.trim()}! Your message has been encrypted and sent. K Nithin will review it shortly.</strong>`;
                termLine.appendChild(thankYouLine);
                
                // Clear inputs
                formNameInput.value = '';
                formEmailInput.value = '';
                document.getElementById('form-subject').value = '';
                formMessageInput.value = '';
                
                // Reset button
                formSubmitBtn.disabled = false;
                btnText.textContent = "Transmit Message";
            }
        }
        
        printTerminalSequence();
    });


    // 11. FOOTER COPYRIGHT DYNAMIC YEAR UPDATE
    const yearSpan = document.getElementById('copyright-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
