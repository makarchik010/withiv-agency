        // Cookie banner
        (function() {
            if (!localStorage.getItem('withiv_cookies_ok')) {
                const cb = document.getElementById('cookie-banner');
                if (cb) {
                    cb.style.display = 'flex';
                    cb.classList.remove('hidden');
                    cb.classList.add('flex');
                }
            }
        })();
        window.acceptCookies = function() {
            localStorage.setItem('withiv_cookies_ok', '1');
            const cb = document.getElementById('cookie-banner');
            if (cb) {
                cb.style.display = 'none';
                cb.classList.add('hidden');
                cb.classList.remove('flex');
            }
        };

        try {
            const mobileBtn = document.getElementById('mobile-menu-btn');
            const mobileMenu = document.getElementById('mobile-menu');
            const menuIcon = document.getElementById('menu-icon');
            const closeIcon = document.getElementById('close-icon');

            function toggleMenu() {
                const isHidden = mobileMenu.style.display === 'none' || mobileMenu.classList.contains('hidden');
                mobileMenu.style.display = isHidden ? 'flex' : 'none';
                mobileMenu.classList.toggle('hidden', !isHidden);
                mobileMenu.classList.toggle('flex', isHidden);
                menuIcon.style.display = isHidden ? 'none' : 'block';
                closeIcon.style.display = isHidden ? 'block' : 'none';
                menuIcon.classList.toggle('hidden', isHidden);
                closeIcon.classList.toggle('hidden', !isHidden);
                document.body.style.overflow = isHidden ? 'hidden' : '';
            }

            if (mobileBtn) {
                mobileBtn.addEventListener('click', toggleMenu);
                document.querySelectorAll('.mobile-link').forEach(link => {
                    link.addEventListener('click', () => {
                        if (mobileMenu.style.display !== 'none') toggleMenu();
                    });
                });
            }
        } catch (e) {}

        window.scrollReviews = function(offset) {
            const container = document.getElementById('reviews-container');
            if (container) container.scrollBy({ left: offset, behavior: 'smooth' });
        };

        window.openPrivacy = function() {
            const el = document.getElementById('privacy-modal');
            if (!el) return;
            el.style.display = 'flex';
            el.classList.remove('hidden');
            el.classList.add('flex');
            document.body.style.overflow = 'hidden';
        };

        window.closePrivacy = function() {
            const el = document.getElementById('privacy-modal');
            if (!el) return;
            el.style.display = 'none';
            el.classList.add('hidden');
            el.classList.remove('flex');
            const tourModal = document.getElementById('tour-modal');
            if (!tourModal || tourModal.style.display === 'none') {
                document.body.style.overflow = '';
            }
        };

        async function fetchWithRetry(url, maxRetries = 3, delay = 3000) {
            for (let i = 0; i < maxRetries; i++) {
                try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 12000);

                    const cacheBusterUrl = new URL(url);
                    cacheBusterUrl.searchParams.append('_t', new Date().getTime());

                    const response = await fetch(cacheBusterUrl.toString(), {
                        signal: controller.signal
                    });
                    clearTimeout(timeoutId);

                    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                    return await response.json();
                } catch (e) {
                    if (i === maxRetries - 1) throw e;
                    const loadingText = document.getElementById('loading-text');
                    if (loadingText) {
                        loadingText.innerText = `Подключение к базе предложений (${i + 1}/${maxRetries})...`;
                    }
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            }
        }

        function renderFilters(tours) {
            try {
                const tabsContainer = document.getElementById('filter-tabs');
                if (!tabsContainer) return;

                if (!Array.isArray(tours) || tours.length === 0) {
                    tabsContainer.innerHTML = '';
                    return;
                }

                const locationsRaw = tours
                    .filter(t => t && typeof t === 'object' && t['Локация'])
                    .map(t => String(t['Локация']).split(',')[0].trim())
                    .filter(Boolean);

                const uniqueLocations = [...new Set(locationsRaw)];
                if (uniqueLocations.length < 2) {
                    tabsContainer.innerHTML = '';
                    return;
                }

                let html = `<button data-filter="all" class="filter-btn px-4 py-2 bg-brand_dark text-white type-small font-semibold rounded-full whitespace-nowrap transition-colors">Все направления</button>`;
                uniqueLocations.forEach(loc => {
                    html += `<button data-filter="${loc}" class="filter-btn px-4 py-2 border border-brand_dark/20 text-brand_dark type-small font-semibold rounded-full hover:border-brand_dark transition-colors whitespace-nowrap">${loc}</button>`;
                });
                tabsContainer.innerHTML = html;

                document.querySelectorAll('.filter-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        document.querySelectorAll('.filter-btn').forEach(b => {
                            b.classList.remove('bg-brand_dark', 'text-white');
                            b.classList.add('border', 'border-brand_dark/20', 'text-brand_dark');
                        });
                        e.target.classList.add('bg-brand_dark', 'text-white');
                        e.target.classList.remove('border', 'border-brand_dark/20', 'text-brand_dark');

                        const filter = e.target.dataset.filter;
                        if (filter === 'all') {
                            renderTours(globalTours);
                        } else {
                            const filtered = globalTours.filter(t => t && String(t['Локация'] || '').includes(filter));
                            renderTours(filtered);
                        }
                    });
                });
            } catch (e) {}
        }

        function renderTours(list) {
            const grid = document.getElementById('tours-grid');
            if (!grid) return;

            if (!Array.isArray(list) || list.length === 0) {
                grid.innerHTML = '<div class="col-span-full py-12 text-center font-medium text-brand_dark/60 type-small">В данный момент по этому направлению нет предложений.</div>';
                return;
            }

            try {
                grid.innerHTML = list.map((tour) => {
                    if (!tour || typeof tour !== 'object') return '';

                    const realIdx = globalTours.indexOf(tour);
                    const title = tour['Название'] ? String(tour['Название']).replace(/</g, "&lt;") : 'Предложение под запрос';
                    const location = tour['Локация'] ? String(tour['Локация']).replace(/</g, "&lt;") : 'Направление';
                    const price = tour['Цена'] ? String(tour['Цена']).replace(/</g, "&lt;") : 'По запросу';
                    const details = tour['Детали'] ? String(tour['Детали']).replace(/</g, "&lt;") : '';
                    const imgUrl = optimizeCloudinaryUrl(tour['Фото'], 800);

                    return `
                        <article onclick="openModal(${realIdx})" class="cursor-pointer group bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-brand_dark/8 overflow-hidden flex flex-col">
                            <div class="w-full aspect-[4/3] overflow-hidden relative bg-brand_bg/50">
                                <img src="${imgUrl}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" alt="${title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500">
                            </div>
                            <div class="p-6 flex-1 flex flex-col justify-between bg-white border-t border-brand_dark/5">
                                <div>
                                    <span class="inline-block text-[10px] font-bold uppercase tracking-widest text-brand_accent mb-1.5">${location}</span>
                                    <h3 class="type-h3 mb-2 group-hover:text-brand_accent transition-colors line-clamp-2">${title}</h3>
                                    <p class="type-small text-brand_dark/60 mb-4 line-clamp-1 min-h-[1.25rem]">${details || '&nbsp;'}</p>
                                </div>
                                <div class="flex justify-between items-center border-t border-brand_dark/10 pt-4 mt-auto">
                                    <span class="font-bold text-brand_dark tabular">${price}</span>
                                    <span class="type-small font-bold text-brand_accent flex items-center gap-1">Подробнее <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg></span>
                                </div>
                            </div>
                        </article>
                    `;
                }).join('');
            } catch (e) {
                grid.innerHTML = '<div class="col-span-full py-12 text-center text-red-600 type-small">Произошла ошибка при отображении предложений.</div>';
            }
        }

        window.openReviewModal = function(index) {
            const review = window.withivReviews?.[index];
            if (!review) return;
            const modal = document.getElementById('review-modal');
            if (!modal) return;
            document.getElementById('review-modal-name').textContent = review.name || 'Отзыв туриста';
            document.getElementById('review-modal-date').textContent = review.date || '';
            document.getElementById('review-modal-country').textContent = review.country || '';
            document.getElementById('review-modal-text').textContent = review.text || '';
            modal.style.display = 'flex';
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            document.body.style.overflow = 'hidden';
        };

        window.closeReviewModal = function() {
            const modal = document.getElementById('review-modal');
            if (!modal) return;
            modal.style.display = 'none';
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            const tourModal = document.getElementById('tour-modal');
            const privacyModal = document.getElementById('privacy-modal');
            if ((!tourModal || tourModal.style.display === 'none') && (!privacyModal || privacyModal.style.display === 'none')) document.body.style.overflow = '';
        };

        document.addEventListener('keydown', function(event) { if (event.key === 'Escape') window.closeReviewModal(); });

        function renderReviewsHtml(reviews) {
            const container = document.getElementById('reviews-container');
            if (!container) return;

            container.classList.add('items-start');

            if (!Array.isArray(reviews) || reviews.length === 0) {
                container.innerHTML = '<div class="w-full text-center py-12 text-brand_dark/50 type-small">Отзывы скоро появятся...</div>';
                return;
            }

            const getVal = (obj, keys) => {
                for (const k of keys) {
                    if (obj[k] !== undefined && String(obj[k]).trim() !== '') return String(obj[k]).trim();
                }
                const normMap = {};
                Object.keys(obj).forEach(ok => { normMap[ok.trim().toLowerCase()] = obj[ok]; });
                for (const k of keys) {
                    const v = normMap[k.toLowerCase()];
                    if (v !== undefined && String(v).trim() !== '') return String(v).trim();
                }
                return '';
            };

            const orderedReviews = [...reviews].reverse();
            window.withivReviews = orderedReviews.map(r => ({
                text: getVal(r, ['Текст', 'Отзыв', 'Комментарий', 'text']),
                name: getVal(r, ['Имя', 'Клиент', 'Автор', 'name']) || 'Гость',
                country: getVal(r, ['Страна', 'Локация', 'Куда летали', 'Направление', 'Тур', 'country', 'location']),
                date: getVal(r, ['Дата', 'Дата написания', 'Дата отзыва', 'Дата поездки', 'date'])
            }));

            container.innerHTML = orderedReviews.map(r => {
                const text = getVal(r, ['Текст', 'Отзыв', 'Комментарий', 'text']).replace(/</g, "&lt;");
                const name = (getVal(r, ['Имя', 'Клиент', 'Автор', 'name']) || 'Гость').replace(/</g, "&lt;");
                const countryRaw = getVal(r, ['Страна', 'Локация', 'Куда летали', 'Направление', 'Тур', 'country', 'location']).replace(/</g, "&lt;");
                const country = countryRaw ? countryRaw.charAt(0).toUpperCase() + countryRaw.slice(1) : '';
                const reviewDate = getVal(r, ['Дата', 'Дата написания', 'Дата отзыва', 'Дата поездки', 'date']).replace(/</g, "&lt;");
                const isLong = text.length > 280;

                return `
                <article class="basis-full max-w-[820px] mx-auto min-w-0 min-h-[340px] h-auto shrink-0 bg-brand_bg/65 border border-brand_dark/8 p-5 sm:p-6 lg:p-7 rounded-2xl snap-start flex flex-col box-border">
                    <div class="flex items-center justify-between gap-2 mb-4">
                        <div class="flex items-center gap-1 text-brand_accent">
                            ${'<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'.repeat(5)}
                        </div>
                        ${reviewDate ? `<span class="text-xs font-medium text-brand_dark/50 tabular">${reviewDate}</span>` : ''}
                    </div>
                    <p class="min-w-0 break-words [overflow-wrap:anywhere] text-brand_dark/85 text-sm sm:text-[15px] lg:text-base leading-relaxed italic ${isLong ? 'line-clamp-6 mb-3' : 'mb-6'}">«${text}»</p>
                    ${isLong ? `<button type="button" onclick="openReviewModal(${orderedReviews.indexOf(r)})" class="self-start text-xs font-bold text-brand_accent hover:text-brand_dark mb-4 transition-colors">Читать полностью →</button>` : ''}
                    <div class="mt-auto border-t border-brand_dark/10 pt-4 flex items-center justify-between gap-3">
                        <p class="font-bold text-sm md:text-[15px] text-brand_dark">${name}</p>
                        ${country ? `
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-brand_dark/10 text-xs font-semibold text-brand_dark shrink-0">
                            <svg class="w-3.5 h-3.5 text-brand_accent shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                            ${country}
                        </span>` : ''}
                    </div>
                </article>`;
            }).join('');
        }
