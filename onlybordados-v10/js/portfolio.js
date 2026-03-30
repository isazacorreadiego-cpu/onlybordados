(function() {
    'use strict';

    var grid = document.getElementById('portfolioGrid');
    var loadMoreBtn = document.getElementById('loadMoreBtn');
    var loadMoreWrap = document.getElementById('loadMoreWrap');
    var INITIAL_COUNT = 12;
    var currentFilter = 'todos';
    var showingAll = false;
    var allImages = [];

    // ===== FETCH PORTFOLIO DATA =====
    fetch('data/portfolio.json')
        .then(function(res) { return res.json(); })
        .then(function(data) {
            allImages = data;
            renderGrid();
            initLightbox();
        })
        .catch(function(err) {
            console.error('Error loading portfolio data:', err);
        });

    function getFilteredImages() {
        if (currentFilter === 'todos') return allImages;
        return allImages.filter(function(img) { return img.cat === currentFilter; });
    }

    function renderGrid() {
        var filtered = getFilteredImages();
        var toShow = showingAll ? filtered : filtered.slice(0, INITIAL_COUNT);
        grid.innerHTML = '';

        toShow.forEach(function(item, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'portfolio-item';
            btn.dataset.idx = allImages.indexOf(item);
            btn.setAttribute('aria-label', 'Ver bordado: ' + item.title);
            btn.innerHTML =
                '<img src="' + item.src + '" alt="' + item.alt + '" loading="lazy" width="400" height="300">' +
                '<span class="overlay" aria-hidden="true">' +
                    '<span class="overlay-title">' + item.title + '</span>' +
                    '<span class="overlay-sub">' + item.sub + '</span>' +
                '</span>';
            grid.appendChild(btn);
        });

        loadMoreWrap.style.display = (!showingAll && filtered.length > INITIAL_COUNT) ? '' : 'none';
    }

    loadMoreBtn.addEventListener('click', function() {
        showingAll = true;
        renderGrid();
        loadMoreWrap.style.display = 'none';
    });

    // ===== FILTER TABS =====
    var filterContainer = document.querySelector('.filter-tabs');
    filterContainer.addEventListener('click', function(e) {
        var btn = e.target.closest('.filter-tab');
        if (!btn) return;

        currentFilter = btn.dataset.filter;
        showingAll = false;
        filterContainer.querySelectorAll('.filter-tab').forEach(function(t) {
            t.setAttribute('aria-selected', 'false');
            t.setAttribute('tabindex', '-1');
        });
        btn.setAttribute('aria-selected', 'true');
        btn.setAttribute('tabindex', '0');
        renderGrid();
    });

    // Keyboard navigation for tabs
    filterContainer.addEventListener('keydown', function(e) {
        var tabs = Array.from(filterContainer.querySelectorAll('.filter-tab'));
        var currentIdx = tabs.indexOf(document.activeElement);
        if (currentIdx === -1) return;

        var newIdx;
        if (e.key === 'ArrowRight') newIdx = (currentIdx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') newIdx = (currentIdx - 1 + tabs.length) % tabs.length;
        else return;

        e.preventDefault();
        tabs[newIdx].focus();
        tabs[newIdx].click();
    });

    // ===== LIGHTBOX WITH FOCUS TRAP =====
    function initLightbox() {
        var lightbox = document.getElementById('lightbox');
        var lbImg = document.getElementById('lb-img');
        var lbCaption = document.getElementById('lb-caption');
        var lbCounter = document.getElementById('lb-counter');
        var currentLb = 0;
        var currentLbSet = allImages;
        var previousFocus = null;

        function openLightbox(idx) {
            previousFocus = document.activeElement;
            currentLbSet = getFilteredImages();
            var realIdx = parseInt(idx, 10);
            var item = allImages[realIdx];
            currentLb = currentLbSet.indexOf(item);
            if (currentLb === -1) currentLb = 0;
            showLbImage();
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
            lightbox.querySelector('.lb-close').focus();
        }

        function showLbImage() {
            var item = currentLbSet[currentLb];
            if (!item) return;
            // Load full-size image
            lbImg.src = item.full || item.src;
            lbImg.alt = item.alt || item.title;
            lbCaption.textContent = item.title;
            lbCounter.textContent = (currentLb + 1) + ' / ' + currentLbSet.length;
        }

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            if (previousFocus) previousFocus.focus();
        }

        function navLightbox(dir) {
            currentLb = (currentLb + dir + currentLbSet.length) % currentLbSet.length;
            showLbImage();
        }

        // Focus trap
        function trapFocus(e) {
            if (!lightbox.classList.contains('active')) return;
            if (e.key !== 'Tab') return;

            var focusable = lightbox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
            var first = focusable[0];
            var last = focusable[focusable.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === first) {
                    last.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === last) {
                    first.focus();
                    e.preventDefault();
                }
            }
        }

        // Event delegation for grid clicks
        grid.addEventListener('click', function(e) {
            var item = e.target.closest('.portfolio-item');
            if (item) {
                var idx = item.dataset.idx;
                if (idx !== undefined) openLightbox(idx);
            }
        });

        // Lightbox controls
        lightbox.addEventListener('click', function(e) { if (e.target === lightbox) closeLightbox(); });
        lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox);
        lightbox.querySelector('.lb-prev').addEventListener('click', function(e) { e.stopPropagation(); navLightbox(-1); });
        lightbox.querySelector('.lb-next').addEventListener('click', function(e) { e.stopPropagation(); navLightbox(1); });

        document.addEventListener('keydown', function(e) {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') navLightbox(1);
            if (e.key === 'ArrowLeft') navLightbox(-1);
            trapFocus(e);
        });

        // Touch swipe
        var touchStartX = 0;
        lightbox.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        lightbox.addEventListener('touchend', function(e) {
            var diff = e.changedTouches[0].screenX - touchStartX;
            if (Math.abs(diff) > 50) navLightbox(diff > 0 ? -1 : 1);
        }, { passive: true });
    }
})();
