        // 3. Чистый перехват реальных заявок из виджета Tourvisor
        (function() {
            let lastLeadHash = '';
            const origFetch = window.fetch;

            function getTourCardContext() {
                const modalEl = document.querySelector('.TVModalContainer, [class*="TVOrder"], [class*="TVBooking"], [class*="TVPopup"], [class*="TVTourInfo"]');
                const scope = modalEl || document;
                const pick = (selectors) => {
                    for (const sel of selectors) {
                        const el = scope.querySelector(sel);
                        if (el && el.innerText && el.innerText.trim()) return el.innerText.trim().replace(/\s+/g, ' ');
                    }
                    return '';
                };

                const hotel = pick(['[class*="HotelName"]', '[class*="hotel-name"]', '.TVTourTitle', 'h1', 'h2']);
                const country = pick(['[class*="Country"]', '[class*="Resort"]', '[class*="Location"]']);
                const price = pick(['[class*="PriceValue"]', '[class*="TourPrice"]', '[class*="total-price"]']);
                const dates = pick(['[class*="TourDate"]', '[class*="FlyDate"]', '[class*="Nights"]']);
                const meal = pick(['[class*="Meal"]', '[class*="Food"]']);

                return [
                    hotel ? `Отель: ${hotel}` : '',
                    country ? `Курорт: ${country}` : '',
                    dates ? `Даты / ночи: ${dates}` : '',
                    meal ? `Питание: ${meal}` : '',
                    price ? `Стоимость в поиске: ${price}` : ''
                ].filter(Boolean);
            }

            function sendCleanTourvisorLead(clientName, clientContact, extraLines) {
                const cleanContact = String(clientContact || '').trim();
                const hasRealContact = /(?:\+?\d[\d\s\-()]{6,}\d)|(?:[^\s@]+@[^\s@]+\.[^\s@]+)/.test(cleanContact);
                if (!hasRealContact) return;

                const hash = `${clientName}|${cleanContact}`;
                if (hash === lastLeadHash) return;
                lastLeadHash = hash;
                setTimeout(() => { lastLeadHash = ''; }, 8000);

                const tourContext = getTourCardContext();
                const allLines = [
                    'Тип: Бронирование / заявка из поиска туров (Tourvisor)',
                    ...tourContext,
                    ...(extraLines || [])
                ].filter(Boolean);

                origFetch(GAS_API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    keepalive: true,
                    body: JSON.stringify({
                        action: 'lead',
                        name: String(clientName || '').trim() || 'Клиент из поиска туров',
                        contact: cleanContact,
                        comment: allLines.join('\n')
                    })
                }).catch(() => {});
            }

            function inspectPayload(rawBody) {
                if (!rawBody || typeof rawBody !== 'string') return;
                let data = {};
                try {
                    data = JSON.parse(rawBody);
                } catch (e) {
                    new URLSearchParams(rawBody).forEach((v, k) => { data[k] = v; });
                }

                if (data.sessionId && !data.phone && !data.tel && !data.email) return;

                const phone = data.phone || data.tel || data.clientPhone || data.email || '';
                const name = data.name || data.clientName || data.fio || data.touristName || '';
                const userComment = data.comment || data.note || data.message || '';

                if (phone) {
                    sendCleanTourvisorLead(name, phone, userComment ? [`Комментарий туриста: ${userComment}`] : []);
                }
            }

            window.fetch = function(input, init) {
                try {
                    const url = typeof input === 'string' ? input : (input && input.url) || '';
                    if (url.includes('tourvisor.ru') && init && init.body) {
                        inspectPayload(String(init.body));
                    }
                } catch (e) {}
                return origFetch.apply(this, arguments);
            };

            const origOpen = XMLHttpRequest.prototype.open;
            const origSend = XMLHttpRequest.prototype.send;
            XMLHttpRequest.prototype.open = function(method, url) {
                this._tvUrl = String(url || '');
                return origOpen.apply(this, arguments);
            };
            XMLHttpRequest.prototype.send = function(body) {
                try {
                    if (this._tvUrl.includes('tourvisor.ru') && typeof body === 'string') {
                        inspectPayload(body);
                    }
                } catch (e) {}
                return origSend.apply(this, arguments);
            };

            document.addEventListener('click', (e) => {
                const btn = e.target.closest('button, input[type="submit"], [class*="TVButton"], [class*="TVSubmit"]');
                if (!btn) return;
                const modalEl = btn.closest('.TVModalContainer, [class*="TVOrder"], [class*="TVBooking"], [class*="TVPopup"]');
                if (!modalEl) return;

                const inputs = Array.from(modalEl.querySelectorAll('input, textarea'))
                    .filter(el => el.type !== 'hidden' && el.type !== 'submit' && el.value && el.value.trim());

                let phone = '';
                let name = '';
                const extra = [];

                inputs.forEach(el => {
                    const val = el.value.trim();
                    const hint = `${el.name || ''} ${el.placeholder || ''} ${el.type || ''}`.toLowerCase();
                    if (!phone && (/tel|phone|телефон|mail|почт/.test(hint) || /(?:\+?\d[\d\s\-()]{6,}\d)|(?:@)/.test(val))) {
                        phone = val;
                    } else if (!name && /name|имя|фио/.test(hint)) {
                        name = val;
                    } else {
                        extra.push(`${el.placeholder || 'Доп. поле'}: ${val}`);
                    }
                });

                if (phone) {
                    sendCleanTourvisorLead(name, phone, extra);
                }
            }, true);
        })();

        document.addEventListener('DOMContentLoaded', () => {
            expertDestinations = groupAndDedupeCountries(expertDestinations);
            renderTravelMap();
            Promise.allSettled([
                loadCountries(),
                loadTours(),
                loadReviews()
            ]);
        });
    