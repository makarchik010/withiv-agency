        function isValidContact(val) {
            const str = String(val || '').trim();
            const digits = str.replace(/\D/g, '');
            const isPhone = digits.length >= 10 && digits.length <= 15;
            const isTg = /^@[a-zA-Z0-9_]{4,32}$/.test(str) || /(?:t\.me|telegram\.me)\/[a-zA-Z0-9_]{4,32}/i.test(str);
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(str);
            return isPhone || isTg || isEmail;
        }

        function canSubmitLead() {
            const last = Number(localStorage.getItem('withiv_last_submit') || 0);
            return (Date.now() - last) > 45000;
        }

        // 1. Заявка из карточки «Интересные предложения» («Хочу сюда») — мгновенный отклик
        const modalForm = document.getElementById('modal-form');
        if (modalForm) {
            modalForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const hp = e.target.querySelector('input[name="website_hp"]');
                if (hp && hp.value) return;

                const btn = e.target.querySelector('button[type="submit"]');
                if (!btn || btn.disabled) return;

                const origText = btn.innerText;
                const clientName = document.getElementById('modal-client-name').value.trim();
                const clientContact = document.getElementById('modal-contact').value.trim();

                if (!isValidContact(clientContact)) {
                    const inputEl = document.getElementById('modal-contact');
                    inputEl.focus();
                    inputEl.classList.add('border-red-500', 'ring-2', 'ring-red-200');
                    btn.innerText = 'Укажите телефон (от 10 цифр) или @telegram';
                    setTimeout(() => {
                        inputEl.classList.remove('border-red-500', 'ring-2', 'ring-red-200');
                        btn.innerText = origText;
                    }, 3000);
                    return;
                }

                if (!canSubmitLead()) {
                    btn.innerText = 'Заявка уже отправлена (подождите 45 сек)';
                    return;
                }

                const tourTitle = document.getElementById('modal-tour-name').value;
                const tourLoc = document.getElementById('modal-tour-loc').value;
                const tourPrice = document.getElementById('modal-price').innerText;

                const commentLines = [
                    'Тип: Заявка по подборке сайта («Хочу сюда»)',
                    `Тур: ${tourTitle}`,
                    tourLoc ? `Направление: ${tourLoc}` : '',
                    `Стоимость: ${tourPrice}`
                ].filter(Boolean).join('\n');

                localStorage.setItem('withiv_last_submit', String(Date.now()));
                btn.disabled = true;
                btn.innerText = 'Отправлено!';
                btn.classList.remove('bg-brand_dark', 'bg-red-600');
                btn.classList.add('bg-emerald-600');

                fetch(GAS_API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    keepalive: true,
                    body: JSON.stringify({
                        action: 'lead',
                        name: clientName,
                        contact: clientContact,
                        comment: commentLines
                    })
                }).catch(() => {});

                setTimeout(() => {
                    window.closeModal();
                    setTimeout(() => {
                        btn.innerText = origText;
                        btn.classList.remove('bg-emerald-600');
                        btn.classList.add('bg-brand_dark');
                        btn.disabled = false;
                        e.target.reset();
                    }, 400);
                }, 900);
            });
        }

        // 2. Заявка с формы консультации («Доверить подбор эксперту») — мгновенный отклик
        const simpleForm = document.getElementById('simple-request-form');
        if (simpleForm) {
            const submitBtn = document.getElementById('req-submit-btn');
            const successEl = document.getElementById('req-success');
            const errorEl = document.getElementById('req-error');
            const againBtn = document.getElementById('req-again-btn');

            // Повторная заявка доступна только после явного действия пользователя.
            if (againBtn) {
                againBtn.addEventListener('click', () => {
                    localStorage.removeItem('withiv_last_submit');
                    simpleForm.reset();
                    simpleForm.style.display = '';
                    simpleForm.classList.remove('hidden');
                    if (successEl) {
                        successEl.style.display = 'none';
                        successEl.classList.add('hidden');
                    }
                    if (errorEl) {
                        errorEl.textContent = '';
                        errorEl.style.display = 'none';
                        errorEl.classList.add('hidden');
                    }
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerText = 'Отправить запрос';
                    }
                    document.getElementById('req-name')?.focus();
                });
            }

            simpleForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const hp = e.target.querySelector('input[name="website_hp"]');
                if (hp && hp.value) return;

                if (!submitBtn || submitBtn.disabled) return;

                const origText = submitBtn.innerText;
                const name = document.getElementById('req-name').value.trim();
                const contact = document.getElementById('req-contact').value.trim();

                if (errorEl) {
                    errorEl.textContent = '';
                    errorEl.style.display = 'none';
                    errorEl.classList.add('hidden');
                }

                if (!isValidContact(contact)) {
                    const inputEl = document.getElementById('req-contact');
                    inputEl.focus();
                    inputEl.classList.add('border-red-500', 'ring-2', 'ring-red-200');
                    submitBtn.innerText = 'Укажите телефон (от 10 цифр) или @telegram';
                    setTimeout(() => {
                        inputEl.classList.remove('border-red-500', 'ring-2', 'ring-red-200');
                        if (!submitBtn.disabled) submitBtn.innerText = origText;
                    }, 3000);
                    return;
                }

                if (!canSubmitLead()) {
                    if (errorEl) {
                        errorEl.textContent = 'Заявка уже отправлялась недавно. Если нужен ещё один запрос, воспользуйтесь кнопкой повторной отправки после подтверждения.';
                        errorEl.style.display = 'block';
                        errorEl.classList.remove('hidden');
                    }
                    return;
                }

                const notes = document.getElementById('req-notes').value.trim();
                const commentLines = [
                    'Тип: Запрос на консультацию / подбор тура',
                    notes ? `Пожелания туриста:\n${notes}` : 'Пожелания туриста: не указаны'
                ].join('\n');

                submitBtn.disabled = true;
                submitBtn.innerText = 'Отправляем…';

                try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 15000);
                    let response;
                    try {
                        response = await fetch(GAS_API_URL, {
                            method: 'POST',
                            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                            body: JSON.stringify({
                                action: 'lead',
                                name: name,
                                contact: contact,
                                comment: commentLines
                            }),
                            signal: controller.signal
                        });
                    } finally {
                        clearTimeout(timeoutId);
                    }

                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}`);
                    }

                    localStorage.setItem('withiv_last_submit', String(Date.now()));
                    simpleForm.style.display = 'none';
                    simpleForm.classList.add('hidden');
                    if (successEl) {
                        successEl.style.display = 'block';
                        successEl.classList.remove('hidden');
                    }
                } catch (error) {
                    submitBtn.disabled = false;
                    submitBtn.innerText = origText;
                    if (errorEl) {
                        errorEl.textContent = error.name === 'AbortError'
                            ? 'Сервер не ответил вовремя. Не отправляйте заявку повторно сразу: сначала проверьте, не связался ли с вами менеджер.'
                            : 'Не удалось подтвердить отправку заявки. Проверьте соединение и при необходимости свяжитесь с менеджером по телефону +7 (912) 741-54-13.';
                        errorEl.style.display = 'block';
                        errorEl.classList.remove('hidden');
                    }
                }
            });
        }
