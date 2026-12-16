
    (function() {
      const TRACK_URL = 'https://script.google.com/macros/s/AKfycbyfm98Wbr_Mwar3n8924oXOSQ1ZwVMg2jB_Ik1d_kULMANbzj332Odu2D9R6w0b4ts/exec';

      let vid = localStorage.getItem('withiv_vid');
      let isNew = '0';
      if (!vid) {
        vid = 'v_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem('withiv_vid', vid);
        isNew = '1';
      }

      function detectSource() {
        const params = new URLSearchParams(window.location.search);
        const utm = params.get('utm_source');
        if (utm) return 'UTM: ' + utm;

        const ref = (document.referrer || '').toLowerCase();
        if (!ref) return 'Прямой заход';
        if (ref.includes('yandex.')) return 'Яндекс Поиск';
        if (ref.includes('google.')) return 'Google Поиск';
        if (ref.includes('t.me') || ref.includes('telegram')) return 'Telegram';
        if (ref.includes('max.ru')) return 'MAX';
        if (ref.includes('vk.com')) return 'ВКонтакте';
        try { return new URL(document.referrer).hostname; } catch (e) { return 'Переход по ссылке'; }
      }

      const device = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Мобильный' : 'ПК';
      const source = detectSource();

      function sendEvent(eventName, pagePath, detailsText) {
        const u = new URL(TRACK_URL);
        u.searchParams.set('action', 'track');
        u.searchParams.set('event', eventName);
        u.searchParams.set('visitorId', vid);
        u.searchParams.set('isNew', isNew);
        u.searchParams.set('page', pagePath || window.location.pathname);
        u.searchParams.set('source', source);
        u.searchParams.set('device', device);
        u.searchParams.set('details', detailsText || '');
        u.searchParams.set('_t', String(Date.now()));

        fetch(u.toString(), { mode: 'no-cors', keepalive: true }).catch(() => {});
      }

      if (!sessionStorage.getItem('withiv_pv_sent')) {
        sessionStorage.setItem('withiv_pv_sent', '1');
        sendEvent('page_view', '/', `Открытие сайта (${device})`);
      }

      let lastActionTs = 0;
      document.addEventListener('click', function(e) {
        const now = Date.now();
        if (now - lastActionTs < 10000) return;

        if (e.target.closest('#tourvisor-widget-container')) {
          lastActionTs = now;
          sendEvent('tour_use', '/#tourvisor-search', 'Поиск / выбор параметров в Tourvisor');
          return;
        }

        const link = e.target.closest('a[href*="t.me"], a[href*="max.ru"], a[href*="wa.me"], a[href^="tel:"]');
        if (link) {
          lastActionTs = now;
          sendEvent('tour_use', '/#contacts', 'Клик по контакту: ' + (link.innerText.trim() || link.href));
        }
      }, true);
    })();
    