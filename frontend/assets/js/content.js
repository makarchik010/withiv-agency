        async function loadTours() {
            const grid = document.getElementById('tours-grid');
            if (!grid) return;

            const cached = localStorage.getItem('withiv_cache_tours');
            if (cached) {
                try {
                    globalTours = JSON.parse(cached);
                    renderFilters(globalTours);
                    renderTours(globalTours);
                } catch (e) {}
            }

            try {
                const data = await fetchWithRetry(`${GAS_API_URL}?action=tours&site=1`);
                const fresh = Array.isArray(data) ? data : [];
                const freshStr = JSON.stringify(fresh);
                if (freshStr !== cached) {
                    localStorage.setItem('withiv_cache_tours', freshStr);
                    globalTours = fresh;
                    renderFilters(globalTours);
                    renderTours(globalTours);
                }
            } catch (err) {
                if (!cached) {
                    grid.innerHTML = '<div class="col-span-full py-12 text-center font-medium text-brand_dark/60 bg-white border border-brand_dark/10 rounded-2xl p-6 type-small">Временно не удалось загрузить предложения.</div>';
                }
            }
        }

        async function loadReviews() {
            const container = document.getElementById('reviews-container');
            if (!container) return;

            const cached = localStorage.getItem('withiv_cache_reviews');
            if (cached) {
                try { renderReviewsHtml(JSON.parse(cached)); } catch (e) {}
            }

            try {
                const reviews = await fetchWithRetry(`${GAS_API_URL}?action=reviews`, 2, 2000);
                const fresh = Array.isArray(reviews) ? reviews : [];
                const freshStr = JSON.stringify(fresh);
                if (freshStr !== cached) {
                    localStorage.setItem('withiv_cache_reviews', freshStr);
                    renderReviewsHtml(fresh);
                }
            } catch (err) {
                if (!cached) {
                    container.innerHTML = '<div class="w-full text-center py-10 text-brand_dark/50 type-small">Временно не удалось загрузить отзывы</div>';
                }
            }
        }

        const modal = document.getElementById('tour-modal');
        const modalBackdrop = document.getElementById('modal-backdrop');
        let modalSavedScrollY = 0;

        window.openModal = function(idx) {
            try {
                const t = globalTours[idx];
                if (!t || !modal || !modalBackdrop) return;
                modalSavedScrollY = window.scrollY;

                const fullImg = optimizeCloudinaryUrl(t['Фото'], 1200);
                const imgEl = document.getElementById('modal-img');
                const bgEl = document.getElementById('modal-img-bg');
                imgEl.src = fullImg;
                imgEl.onerror = function() { this.onerror=null; this.src=FALLBACK_IMAGE; };
                if (bgEl) {
                    bgEl.src = fullImg;
                    bgEl.onerror = function() { this.onerror=null; this.src=FALLBACK_IMAGE; };
                }

                document.getElementById('modal-title-desktop').innerText = t['Название'] || 'Предложение';
                document.getElementById('modal-title-mobile').innerText = t['Название'] || 'Предложение';
                document.getElementById('modal-location').querySelector('span').innerText = t['Локация'] || '';
                document.getElementById('modal-location-mobile').innerText = t['Локация'] || '';

                const detailsBadge = document.getElementById('modal-details-badge');
                const descEl = document.getElementById('modal-desc');

                if (t['Описание'] && t['Детали']) {
                    detailsBadge.innerText = t['Детали'];
                    detailsBadge.style.display = 'block';
                    detailsBadge.classList.remove('hidden');
                    descEl.innerText = String(t['Описание']);
                } else {
                    detailsBadge.style.display = 'none';
                    detailsBadge.classList.add('hidden');
                    descEl.innerText = String(t['Описание'] || t['Детали'] || 'Подробную программу тура уточняйте у менеджера');
                }

                document.getElementById('modal-price').innerText = t['Цена'] || 'По запросу';
                document.getElementById('modal-tour-name').value = t['Название'] || 'Без названия';
                document.getElementById('modal-tour-loc').value = t['Локация'] || '';

                modal.style.display = 'flex';
                modal.classList.remove('hidden');
                modal.classList.add('flex');
                document.body.style.overflow = 'hidden';

                requestAnimationFrame(() => {
                    modalBackdrop.classList.remove('opacity-0');
                    modal.classList.remove('modal-closed');
                    modal.classList.add('modal-open');
                });
            } catch (e) {}
        };

        window.closeModal = function() {
            if (!modal || !modalBackdrop) return;
            modalBackdrop.classList.add('opacity-0');
            modal.classList.remove('modal-open');
            modal.classList.add('modal-closed');

            setTimeout(() => {
                modal.style.display = 'none';
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                document.body.style.overflow = '';
                window.__withivAllowScroll(300);
                window.scrollTo(0, modalSavedScrollY);
            }, 350);
        };

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const privacyEl = document.getElementById('privacy-modal');
                if (privacyEl && privacyEl.style.display !== 'none') {
                    window.closePrivacy();
                } else if (modal && modal.style.display !== 'none') {
                    window.closeModal();
                }
            }
        });
