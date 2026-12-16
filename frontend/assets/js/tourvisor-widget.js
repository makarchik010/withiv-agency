
        (function() {
            const container = document.getElementById('tourvisor-widget-container');
            const mod = container && container.querySelector('.tv-moduleid-9982416');
            const loader = document.getElementById('tv-loader');
            if (!mod) return;

            let revealed = false;
            let retried = false;

            function isFormTrulyReady() {
                const actionEl = mod.querySelector('[class*="SearchButton"], [class*="TVButton"], button, input[type="submit"]');
                return Boolean(actionEl && mod.offsetHeight > 80);
            }

            function revealWidget() {
                if (revealed) return;
                revealed = true;
                observer.disconnect();
                if (container) {
                    container.classList.remove('min-h-[340px]', 'sm:min-h-[156px]');
                    container.classList.add('min-h-[96px]');
                }
                mod.classList.remove('opacity-0');
                mod.classList.add('opacity-100');
                if (loader) {
                    loader.classList.add('opacity-0', 'pointer-events-none');
                    setTimeout(() => { loader.style.display = 'none'; }, 320);
                }
            }

            const observer = new MutationObserver(() => {
                if (isFormTrulyReady()) {
                    requestAnimationFrame(() => setTimeout(revealWidget, 140));
                }
            });
            observer.observe(mod, { childList: true, subtree: true });

            function injectScript(bustCache) {
                const s = document.createElement('script');
                s.type = 'text/javascript';
                s.async = true;
                s.src = 'https://tourvisor.ru/module/init.js' + (bustCache ? '?r=' + Date.now() : '');
                document.body.appendChild(s);
            }

            injectScript(false);

            setTimeout(() => {
                if (revealed || retried) return;
                if (mod.children.length > 0) {
                    revealWidget();
                    return;
                }
                retried = true;
                injectScript(true);

                setTimeout(() => {
                    if (revealed) return;
                    if (mod.children.length > 0) {
                        revealWidget();
                        return;
                    }
                    observer.disconnect();
                    if (container) {
                        container.classList.remove('min-h-[340px]', 'sm:min-h-[156px]');
                        container.classList.add('min-h-[120px]');
                    }
                    if (loader) {
                        loader.innerHTML = `
                            <div class="text-center py-2 px-3">
                                <p class="text-xs text-brand_dark/75 mb-2.5">Модуль онлайн-поиска временно не ответил (возможно, мешает VPN или блокировщик рекламы).</p>
                                <div class="flex flex-wrap justify-center gap-2">
                                    <button type="button" onclick="location.reload()" class="px-4 py-2 rounded-xl border border-brand_dark/20 text-xs font-bold text-brand_dark hover:bg-brand_bg transition-colors">Обновить страницу</button>
                                    <a href="#request-section" class="nav-scroll px-4 py-2 rounded-xl bg-brand_accent text-white text-xs font-bold hover:bg-brand_dark transition-colors">Подобрать тур через эксперта →</a>
                                </div>
                            </div>
                        `;
                    }
                }, 5000);
            }, 6000);
        })();
    