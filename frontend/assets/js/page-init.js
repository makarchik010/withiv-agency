
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
        (function() {
            let allowProgramScroll = false;
            let userInteracted = false;
            let savedScrollY = 0;

            window.__withivAllowScroll = function(ms = 1200) {
                allowProgramScroll = true;
                setTimeout(() => { allowProgramScroll = false; }, ms);
            };

            const origScrollTo = window.scrollTo.bind(window);
            const origScroll = window.scroll.bind(window);

            const markInteracted = () => { userInteracted = true; };
            window.addEventListener('wheel', markInteracted, { passive: true, once: true });
            window.addEventListener('touchstart', markInteracted, { passive: true, once: true });
            window.addEventListener('keydown', (e) => {
                if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space'].includes(e.code)) markInteracted();
            }, { passive: true });

            window.scrollTo = function(xOrOpts, y) {
                const targetY = (typeof xOrOpts === 'object' && xOrOpts !== null) ? xOrOpts.top : y;
                if (!allowProgramScroll && typeof targetY === 'number' && Math.abs(targetY - window.scrollY) > 120) {
                    return;
                }
                return origScrollTo.apply(window, arguments);
            };

            window.scroll = function(xOrOpts, y) {
                const targetY = (typeof xOrOpts === 'object' && xOrOpts !== null) ? xOrOpts.top : y;
                if (!allowProgramScroll && typeof targetY === 'number' && Math.abs(targetY - window.scrollY) > 120) {
                    return;
                }
                return origScroll.apply(window, arguments);
            };

            const origFocus = HTMLElement.prototype.focus;
            HTMLElement.prototype.focus = function(options) {
                return origFocus.call(this, Object.assign({}, options, { preventScroll: true }));
            };

            const origScrollIntoView = Element.prototype.scrollIntoView;
            Element.prototype.scrollIntoView = function() {
                if (!allowProgramScroll) return;
                return origScrollIntoView.apply(this, arguments);
            };

            function forceTopIfFresh() {
                if (!window.location.hash && !userInteracted) {
                    origScrollTo(0, 0);
                    if (document.documentElement) document.documentElement.scrollTop = 0;
                    if (document.body) document.body.scrollTop = 0;
                }
            }

            const startTs = Date.now();
            const topGuard = setInterval(() => {
                if (userInteracted || Date.now() - startTs > 5000) {
                    clearInterval(topGuard);
                    return;
                }
                const docTop = document.documentElement ? document.documentElement.scrollTop : 0;
                const bodyTop = document.body ? document.body.scrollTop : 0;
                if (window.scrollY > 0 || docTop > 0 || bodyTop > 0) {
                    forceTopIfFresh();
                }
            }, 30);

            window.addEventListener('beforeunload', () => {
                if (!window.location.hash) {
                    origScrollTo(0, 0);
                    if (document.documentElement) document.documentElement.scrollTop = 0;
                    if (document.body) document.body.scrollTop = 0;
                }
            });

            window.addEventListener('pageshow', () => {
                forceTopIfFresh();
                setTimeout(forceTopIfFresh, 50);
                setTimeout(forceTopIfFresh, 250);
            });

            window.addEventListener('load', () => {
                forceTopIfFresh();
                setTimeout(forceTopIfFresh, 100);
                setTimeout(forceTopIfFresh, 400);
                setTimeout(forceTopIfFresh, 1000);
            });

            document.addEventListener('pointerdown', (e) => {
                if (e.target.closest('#tourvisor-widget-container, .TVModalContainer, [class*="TV"]')) {
                    savedScrollY = window.scrollY;
                }
            }, true);

            document.addEventListener('click', (e) => {
                const closeBtn = e.target.closest('[class*="TVClose"], [class*="tv-close"], .TVModalClose, [class*="close"]');
                if (closeBtn && e.target.closest('.TVModalContainer, [class*="TVPopup"], [class*="TVModal"], #tourvisor-widget-container')) {
                    const restoreY = savedScrollY || window.scrollY;
                    setTimeout(() => { origScrollTo(0, restoreY); }, 10);
                    setTimeout(() => { origScrollTo(0, restoreY); }, 120);
                }
            }, true);

            window.addEventListener('hashchange', () => {
                if (!window.location.hash || window.location.hash === '#' || window.location.hash.startsWith('#tv')) {
                    history.replaceState(null, '', window.location.pathname + window.location.search);
                }
            });

            if (!window.location.hash) {
                origScrollTo(0, 0);
            }
        })();
    