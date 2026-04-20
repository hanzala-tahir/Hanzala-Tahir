/**
 * HANZALA - Portfolio Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // ---- Loader ----
  const loader = document.getElementById('loader');
  
  // Hide loader after minimum time or when window is fully loaded
  const hideLoader = () => {
    loader.classList.add('hidden');
    // Trigger initial reveal animations once loader is gone
    setTimeout(revealElements, 100);
  };

  // Ensure loader shows for at least 1.5s for premium feel, then wait for load
  const minLoadTime = new Promise(resolve => setTimeout(resolve, 1500));
  const windowLoad = new Promise(resolve => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve);
  });

  Promise.all([minLoadTime, windowLoad]).then(hideLoader);

  // ---- Custom Cursor ----
  const cursor = document.getElementById('cursor');
  
  if (cursor && window.innerWidth > 768) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;
    
    // Lerp speed (lower is more drag/larger gap)
    const speed = 0.2;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const animateCursor = () => {
      cursorX += (mouseX - cursorX) * speed;
      cursorY += (mouseY - cursorY) * speed;
      
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      
      requestAnimationFrame(animateCursor);
    };
    
    animateCursor();

    // Hover effect on interactive elements
    const hoverElements = document.querySelectorAll('a, button, .project-card, .service-card, input, textarea');
    
    hoverElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovering');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovering');
      });
    });
  }

  // ---- Services Accordion ----
  const accordionItems = document.querySelectorAll('.accordion-item');
  const serviceImages = document.querySelectorAll('.service-img');

  if (accordionItems.length > 0) {
    accordionItems.forEach(item => {
      const header = item.querySelector('.accordion-header');
      
      // Change image on hover
      item.addEventListener('mouseenter', () => {
        const index = item.getAttribute('data-index');
        serviceImages.forEach(img => img.classList.remove('active'));
        const targetImage = document.querySelector(`.service-img[data-index="${index}"]`);
        if (targetImage) targetImage.classList.add('active');
      });

      header.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        const index = item.getAttribute('data-index');
        
        // Close all items
        accordionItems.forEach(i => {
          i.classList.remove('active');
          const body = i.querySelector('.accordion-body');
          if (body) body.style.maxHeight = null;
        });
        
        // Open clicked item if it wasn't already open
        if (!isActive) {
          item.classList.add('active');
          const body = item.querySelector('.accordion-body');
          if (body) body.style.maxHeight = body.scrollHeight + "px";
        }
        
        // Image switching is handled by mouseenter, but we ensure the clicked one stays active
        serviceImages.forEach(img => img.classList.remove('active'));
        const targetImage = document.querySelector(`.service-img[data-index="${index}"]`);
        if (targetImage) targetImage.classList.add('active');
      });
    });
  }

  // ---- Number Counter Animation ----
  const animateNumbers = () => {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
      const target = +stat.getAttribute('data-count');
      const duration = 2000; // 2 seconds
      const steps = 60; // 60 frames per second
      const stepValue = target / (duration / (1000 / steps));
      let current = 0;
      
      const updateNumber = setInterval(() => {
        current += stepValue;
        if (current >= target) {
          stat.innerText = target;
          clearInterval(updateNumber);
        } else {
          stat.innerText = Math.ceil(current);
        }
      }, 1000 / steps);
    });
  };

  // Only run number animation once stat section is in view
  let animated = false;
  const statSection = document.querySelector('.hero-stats');

  // ---- Navigation ----
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navMobileDrawer = document.getElementById('nav-mobile-drawer');
  const navCompact = document.getElementById('nav-compact');
  const navItems = document.querySelectorAll('.nav-link[data-nav], .nav-mobile-link[data-nav]');

  // Scroll direction tracking
  let lastScrollY = 0;
  let scrollDirection = 'up'; // 'up' or 'down'
  let ticking = false;
  const SCROLL_THRESHOLD = 50; // min scroll from top before direction matters
  const DIRECTION_DELTA = 5;   // min px delta to register as direction change

  // Mobile menu toggle
  if (navToggle && navMobileDrawer) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMobileDrawer.classList.toggle('open');
    });
  }

  // Compact state click — scroll to contact section
  if (navCompact) {
    navCompact.addEventListener('click', () => {
      const contactSection = document.querySelector('#contact');
      if (contactSection) {
        // Adding +40 perfectly frames the title right beneath the floating pill
        const targetTop = contactSection.offsetTop + 40;
        smoothScrollTo(targetTop, 900);
      }
    });
  }

  // Active link switching on scroll
  const sections = document.querySelectorAll('section');
  
  const updateActiveLink = () => {
    let current = '';
    const scrollPos = window.scrollY;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollPos >= (sectionTop - sectionHeight / 3)) {
        current = section.getAttribute('id');
      }
    });

    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href').substring(1) === current) {
        item.classList.add('active');
      }
    });
  };

  // ---- Custom Spring Scroll Animation ----
  // Easing: custom bezier that mimics Framer Motion spring feel
  const easeOutExpo = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

  let scrollAnimationId = null;

  const smoothScrollTo = (targetY, duration = 900) => {
    // Cancel any existing scroll animation
    if (scrollAnimationId) {
      cancelAnimationFrame(scrollAnimationId);
      scrollAnimationId = null;
    }

    const startY = window.scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();

    // Disable CSS scroll-behavior during JS animation
    document.documentElement.style.scrollBehavior = 'auto';

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutExpo(progress);

      window.scrollTo(0, startY + distance * easedProgress);

      if (progress < 1) {
        scrollAnimationId = requestAnimationFrame(step);
      } else {
        scrollAnimationId = null;
        // Re-enable CSS scroll-behavior after animation
        document.documentElement.style.scrollBehavior = '';
      }
    };

    scrollAnimationId = requestAnimationFrame(step);
  };

  // Smooth scroll and close menu on click
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const targetId = item.getAttribute('href');
      if(targetId.startsWith('#')) {
          e.preventDefault();
          const targetSection = document.querySelector(targetId);
          if (targetSection) {
            // Close mobile drawer
            if (navMobileDrawer && navMobileDrawer.classList.contains('open')) {
              navToggle.classList.remove('active');
              navMobileDrawer.classList.remove('open');
            }
            
            // Custom spring scroll to section
            const targetTop = targetSection.offsetTop - 80;
            smoothScrollTo(targetTop, 900);
          }
      }
    });
  });

  // ---- Intercept ALL anchor links for spring scroll ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    // Skip nav items (already handled above) to avoid double binding
    if (anchor.hasAttribute('data-nav')) return;

    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#' || targetId.length <= 1) return;

      e.preventDefault();
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        const targetTop = targetEl.offsetTop - 80;
        smoothScrollTo(targetTop, 900);
      }
    });
  });

  // ---- Reveal Animations on Scroll ----
  // CACHE all DOM refs once — avoids re-querying on every scroll frame
  const allRevealEls = document.querySelectorAll('.reveal-up, .reveal-left');
  const cachedProcessSection = document.getElementById('process');
  const cachedTimelineContainer = document.querySelector('.nexus-timeline');
  const cachedTimelineLine = document.getElementById('nexus-timeline-line');
  const cachedSteps = document.querySelectorAll('.nexus-step');
  const cachedStepDots = document.querySelectorAll('.nexus-step-dot');
  const cachedProcessCtaWrap = document.getElementById('process-cta-wrap');
  const cachedStickyWords = document.querySelectorAll('.sticky-word');

  // Track which reveal elements are still pending (remove from set once revealed)
  let pendingReveals = Array.from(allRevealEls);

  const revealElements = () => {
    const windowHeight = window.innerHeight;
    const revealThreshold = 100;

    // Only loop over elements that haven't been revealed yet
    if (pendingReveals.length > 0) {
      pendingReveals = pendingReveals.filter(el => {
        const elementTop = el.getBoundingClientRect().top;
        if (elementTop < windowHeight - revealThreshold) {
          const delay = el.getAttribute('data-delay') || 0;
          setTimeout(() => {
            el.classList.add('revealed');
          }, delay * 100);
          return false; // remove from pending
        }
        return true; // keep in pending
      });
    }

    // Run stats animation if visible
    if (statSection && !animated) {
      const statTop = statSection.getBoundingClientRect().top;
      if (statTop < windowHeight - revealThreshold) {
        animateNumbers();
        animated = true;
      }
    }

    // Process Section Animation (Nexus Style)
    if (cachedTimelineContainer && cachedTimelineLine) {
        const containerRect = cachedTimelineContainer.getBoundingClientRect();
        const startTrigger = windowHeight * 0.5;
        let scrollProgress = 0;
        
        if (containerRect.top <= startTrigger) {
           const scrolled = startTrigger - containerRect.top;
           scrollProgress = (scrolled / containerRect.height) * 100;
           scrollProgress = Math.max(0, Math.min(100, scrollProgress));
           cachedTimelineLine.style.height = `${scrollProgress}%`;
        } else {
           cachedTimelineLine.style.height = '0%';
        }
        
        // Step Dots styling — scale up and fill when step crosses trigger
        cachedSteps.forEach((step, index) => {
            const stepRect = step.getBoundingClientRect();
            if (stepRect.top <= startTrigger + 20) {
                if (cachedStepDots[index]) cachedStepDots[index].classList.add('active');
            } else {
                if (cachedStepDots[index]) cachedStepDots[index].classList.remove('active');
            }
        });

        // Show CTA buttons when Week 5 (index 3) is reached
        if (cachedProcessCtaWrap) {
            const week5Step = cachedSteps[3];
            if (week5Step) {
                const stepRect = week5Step.getBoundingClientRect();
                if (stepRect.top <= startTrigger + 20) {
                    cachedProcessCtaWrap.classList.add('active');
                } else {
                    cachedProcessCtaWrap.classList.remove('active');
                }
            }
        }

        // Animate Words sequentially based on scroll progress
        if (cachedStickyWords.length) {
            // Scale so that all words light up by ~65-70% scroll progress (around Week 5)
            const finishProgress = 70;
            const wordStep = finishProgress / cachedStickyWords.length;
            cachedStickyWords.forEach((word, index) => {
                // Offset the trigger slightly so the first word isn't active at 0%
                const triggerPoint = (index + 0.25) * wordStep;
                if (scrollProgress > triggerPoint) {
                    word.classList.add('active');
                } else {
                    word.classList.remove('active');
                }
            });
        }
    }
  };

  // Combine core scroll bindings into a highly-performant singular rAF loop
  const handleScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const delta = currentScrollY - lastScrollY;

        // Determine scroll direction with a minimum delta threshold
        if (currentScrollY <= SCROLL_THRESHOLD) {
          // At the top — always show full navbar
          navbar.classList.remove('scrolled');
        } else if (delta > DIRECTION_DELTA) {
          // Scrolling DOWN — show compact "Available for work"
          scrollDirection = 'down';
          navbar.classList.add('scrolled');
        } else if (delta < -DIRECTION_DELTA) {
          // Scrolling UP — show full navbar
          scrollDirection = 'up';
          navbar.classList.remove('scrolled');
        }

        lastScrollY = currentScrollY;

        updateActiveLink();
        revealElements();
        
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  // ---- Testimonial Slider ----
  // Manual JS slider removed in favor of pure CSS infinite marquee animation.


  // ---- Project Modal Logic ----
  // Define project data object mapped to index based on their view button id
  const projectData = {
    "1": {
        title: "Luxe Store",
        desc: "A premium e-commerce platform designed to provide an immersive shopping experience. Features include smooth animations, advanced product filtering, high-conversion checkout flow, and a fully custom dark-mode UI. Built for speed and SEO rankings.",
        category: "E-Commerce",
        services: "Web Dev, UI/UX, SEO",
        year: "2025",
        tags: ["React", "Next.js", "Stripe", "Framer Motion"],
        image: "project-ecommerce.png"
    },
    "2": {
        title: "DataFlow Dashboard",
        desc: "A sophisticated SaaS dashboard interface designed for a fintech application. It translates complex financial streams into intuitive, easy-to-read visualizations. Features a responsive grid, real-time data integration designs, and component-based widget architecture.",
        category: "SaaS / Fintech",
        services: "UI/UX, Frontend",
        year: "2025",
        tags: ["React", "Tailwind", "D3.js", "Dashboard"],
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80"
    },
    "3": {
        title: "Daddy Zinger",
        desc: "I spearheaded the complete UI/UX design and frontend development for Daddy Zinger, a popular fast-food cafe in Bahawalpur. The website delivers a mouth-watering digital experience built for speed, responsive menus, and seamless Whatsapp ordering integration.",
        category: "Food & Beverage",
        services: "UI/UX, Full Development",
        year: "2024",
        tags: ["React", "UI/UX", "Ordering Flow"],
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&q=80",
        link: "https://daddyzinger.netlify.app/"
    },
    "4": {
        title: "PulseGym Fitness",
        desc: "A modern web application for a fitness tracking startup. The interface focuses on motivating the user with bold colors, dynamic progress charts, and an intuitive workout planning calendar interface.",
        category: "Health & Fitness",
        services: "UI/UX, Web Dev",
        year: "2024",
        tags: ["React native", "Firebase", "UX Strategy"],
        image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80"
    },
    "5": {
        title: "Horizon Estates",
        desc: "A premium real estate listing platform showcasing luxury properties. Implemented highly optimized virtual tour integrations and structured data SEO features to ensure properties rank highly on search engines.",
        category: "Real Estate",
        services: "Web Dev, Technical SEO",
        year: "2024",
        tags: ["Next.js", "Mapbox", "Schema.org"],
        image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80"
    },
    "6": {
        title: "Vertex Agency",
        desc: "A bold, award-winning portfolio site for a creative agency. Features complex WebGL scroll interactions, custom cursors, and an unconventional layout grid that breaks the mold while maintaining perfect accessibility.",
        category: "Agency Portfolio",
        services: "Creative Dev, UI/UX",
        year: "2023",
        tags: ["Three.js", "GSAP", "Typography"],
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80"
    }
  };

  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const viewBtns = document.querySelectorAll('.project-view-btn');

  // Modal elements
  const mImg = document.getElementById('modal-img');
  const mTitle = document.getElementById('modal-title');
  const mDesc = document.getElementById('modal-desc');
  const mCat = document.getElementById('modal-category');
  const mServ = document.getElementById('modal-services');
  const mYear = document.getElementById('modal-year');
  const mTags = document.getElementById('modal-tags');

  const openModal = (id) => {
    const data = projectData[id];
    if(!data) return;

    // Populate data
    mImg.src = data.image;
    mImg.alt = data.title;
    mTitle.innerText = data.title;
    mDesc.innerText = data.desc;
    mCat.innerText = data.category;
    mServ.innerText = data.services;
    mYear.innerText = data.year;
    
    // Populate tags
    mTags.innerHTML = '';
    data.tags.forEach(tag => {
        const span = document.createElement('span');
        span.innerText = tag;
        mTags.appendChild(span);
    });

    // Populate live link if exists
    const mLink = document.getElementById('modal-link');
    if (mLink) {
        if (data.link) {
            mLink.href = data.link;
            mLink.style.display = 'inline-flex';
        } else {
            mLink.style.display = 'none';
        }
    }

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  };

  const closeModal = () => {
    modal.classList.remove('active');
    // Set timeout to wait for animation
    setTimeout(() => {
        document.body.style.overflow = '';
    }, 400); 
  };

  viewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent card click if we had it
        const id = btn.getAttribute('data-project');
        openModal(id);
    });
  });

  if (modalClose) {
      modalClose.addEventListener('click', closeModal);
  }

  // Close when clicking outside of modal content
  if(modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-backdrop')) {
            closeModal();
        }
      });
  }
  
  // Close on Escape key
  document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
          closeModal();
      }
  });


  // ---- Contact Form Handling ----
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<span>Sending...</span>';
      submitBtn.style.opacity = '0.7';
      submitBtn.disabled = true;

      // Simulate form submission
      setTimeout(() => {
        submitBtn.innerHTML = '<span>Message Sent! ✓</span>';
        submitBtn.style.background = '#22c55e';
        submitBtn.style.opacity = '1';
        
        form.reset();

        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
        }, 3000);
      }, 1500);
    });
  }
  // ---- Day/Night Theme Toggle ----
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const root = document.documentElement;

  // Check for saved theme preference or default to dark
  const savedTheme = localStorage.getItem('theme') || 'dark';
  root.setAttribute('data-theme', savedTheme);
  if (themeLabel) {
    themeLabel.textContent = savedTheme === 'light' ? 'Light Mode' : 'Dark Mode';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = root.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      // Apply transition class globally before switching theme
      root.classList.add('theme-transitioning');
      
      root.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      
      if (themeLabel) {
        themeLabel.textContent = newTheme === 'light' ? 'Light Mode' : 'Dark Mode';
      }
      
      // Remove the transition class after the animation completes
      setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 300);
    });
  }

});
