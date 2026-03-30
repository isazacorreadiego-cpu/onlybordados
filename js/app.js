(function() {
    'use strict';

    // ===== CINEMATIC SPLASH INTRO =====
    var splash = document.getElementById('splash');
    if (splash) {
        // Splash stays for 3 seconds then fades out
        setTimeout(function() {
            splash.classList.add('done');
            document.body.classList.remove('splash-active');
            // Remove from DOM after transition
            setTimeout(function() {
                splash.remove();
            }, 900);
        }, 3000);
    }

    // Dynamic copyright year
    var yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ===== NAVBAR SCROLL =====
    var navbar = document.getElementById('navbar');
    var ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            requestAnimationFrame(function() {
                navbar.classList.toggle('scrolled', window.scrollY > 60);
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    // ===== BACK TO TOP =====
    var backToTop = document.getElementById('backToTop');
    var backTopTicking = false;
    window.addEventListener('scroll', function() {
        if (!backTopTicking) {
            requestAnimationFrame(function() {
                backToTop.classList.toggle('visible', window.scrollY > 600);
                backTopTicking = false;
            });
            backTopTicking = true;
        }
    }, { passive: true });
    backToTop.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ===== MOBILE MENU =====
    var hamburger = document.getElementById('hamburgerBtn');
    var mobileMenu = document.getElementById('mobileMenu');
    var mobileOverlay = document.getElementById('mobileOverlay');

    function toggleMenu() {
        var isOpen = mobileMenu.classList.toggle('open');
        mobileOverlay.classList.toggle('open', isOpen);
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    }
    hamburger.addEventListener('click', toggleMenu);
    mobileOverlay.addEventListener('click', toggleMenu);

    mobileMenu.querySelectorAll('a').forEach(function(link) {
        link.addEventListener('click', function() {
            if (mobileMenu.classList.contains('open')) toggleMenu();
        });
    });

    // ===== SMOOTH SCROLL =====
    document.querySelectorAll('a[href^="#"]').forEach(function(a) {
        a.addEventListener('click', function(e) {
            var target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ===== FAQ ACCORDION =====
    document.querySelectorAll('.faq-question').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var item = btn.closest('.faq-item');
            var isOpen = item.classList.contains('open');
            // Close all
            document.querySelectorAll('.faq-item').forEach(function(fi) {
                fi.classList.remove('open');
                fi.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            });
            // Toggle clicked
            if (!isOpen) {
                item.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });
})();
