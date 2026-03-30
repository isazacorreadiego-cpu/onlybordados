(function() {
    'use strict';

    // ===== SCROLL ANIMATIONS =====
    var animElements = document.querySelectorAll('.fade-up, .fade-right, .fade-left, .zoom-in');
    var animObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                animObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    animElements.forEach(function(el) { animObserver.observe(el); });

    // ===== COUNTER ANIMATION =====
    var counters = document.querySelectorAll('.counter-value');
    var counterObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                var el = entry.target;
                var target = parseInt(el.dataset.target, 10);
                if (!target) return;
                var start = performance.now();
                var duration = 2000;
                function animate(now) {
                    var progress = Math.min((now - start) / duration, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.floor(eased * target);
                    if (progress < 1) requestAnimationFrame(animate);
                    else el.textContent = target;
                }
                requestAnimationFrame(animate);
                counterObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(function(c) { counterObserver.observe(c); });
})();
