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

        window.toggleReviewText = function(btn) {
            const p = btn.previousElementSibling;
            const card = btn.closest('[data-review-card]');
            if (!p || !card) return;

            const footer = btn.nextElementSibling;
            const expanded = btn.getAttribute('aria-expanded') !== 'true';
            const lineHeight = parseFloat(getComputedStyle(p).lineHeight) || 24;
            p.style.maxHeight = expanded ? 'none' : String(lineHeight * 10) + 'px';
            p.style.overflow = expanded ? 'visible' : 'hidden';
            card.style.height = expanded ? 'auto' : '380px';
            card.style.overflow = expanded ? 'visible' : 'hidden';
            if (footer) footer.style.marginTop = expanded ? '24px' : '0';
            btn.innerText = expanded ? 'Свернуть' : 'Читать полностью';
            btn.setAttribute('aria-expanded', String(expanded));
        };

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

            const escapeHtml = value => String(value)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");

            const stripOuterQuotes = value => String(value).trim().replace(/^(?:[«“”„"']\s*)+|(?:\s*[»“”„"'])+$/g, '').trim();

            container.innerHTML = orderedReviews.map(r => {
                const text = escapeHtml(stripOuterQuotes(getVal(r, ['Текст', 'Отзыв', 'Комментарий', 'text'])));
                const name = escapeHtml(getVal(r, ['Имя', 'Клиент', 'Автор', 'name']) || 'Гость');
                const countryRaw = escapeHtml(getVal(r, ['Страна', 'Локация', 'Куда летали', 'Направление', 'Тур', 'country', 'location']));
                const country = countryRaw ? countryRaw.charAt(0).toUpperCase() + countryRaw.slice(1) : '';
                const reviewDate = escapeHtml(getVal(r, ['Дата', 'Дата написания', 'Дата отзыва', 'Дата поездки', 'date']));
                return `
                <div data-review-card class="w-80 md:w-[420px] shrink-0 bg-brand_bg/65 border border-brand_dark/8 p-7 md:p-8 rounded-2xl snap-center flex flex-col" style="height:380px;overflow:hidden">
                    <div class="flex items-center justify-between gap-2 mb-4">
                        <div class="flex items-center gap-1 text-brand_accent">
                            ${'<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'.repeat(5)}
                        </div>
                        ${reviewDate ? `<span class="text-xs font-medium text-brand_dark/50 tabular">${reviewDate}</span>` : ''}
                    </div>
                    <p class="text-brand_dark/85 text-[15px] md:text-base leading-relaxed italic mb-3 whitespace-normal break-words" style="overflow:hidden">«${text}»</p>
                    <button type="button" aria-expanded="false" onclick="toggleReviewText(this)" class="hidden self-start mt-auto mb-4 text-xs font-bold text-brand_accent hover:text-brand_dark transition-colors">Читать полностью</button>
                    <div class="mt-auto border-t border-brand_dark/10 pt-4 flex items-center justify-between gap-3">
                        <p class="font-bold text-sm md:text-[15px] text-brand_dark">${name}</p>
                        ${country ? `
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-brand_dark/10 text-xs font-semibold text-brand_dark shrink-0">
                            <svg class="w-3.5 h-3.5 text-brand_accent shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                            ${country}
                        </span>` : ''}
                    </div>
                </div>`;
            }).join('');

            // Показываем раскрытие только если текст действительно обрезан визуально.
            requestAnimationFrame(() => {
                container.querySelectorAll('[data-review-card]').forEach(card => {
                    const paragraph = card.querySelector('p');
                    const button = paragraph && paragraph.nextElementSibling;
                    const footer = button && button.nextElementSibling;
                    if (!paragraph || !button || !footer) return;

                    const lineHeight = parseFloat(getComputedStyle(paragraph).lineHeight) || 24;
                    paragraph.style.maxHeight = String(lineHeight * 10) + 'px';
                    paragraph.style.overflow = 'hidden';
                    const isClipped = paragraph.scrollHeight > paragraph.clientHeight + 1;
                    button.classList.toggle('hidden', !isClipped);
                    button.style.marginTop = isClipped ? 'auto' : '0';
                    footer.style.marginTop = isClipped ? '0' : 'auto';
                });
            });
        }
