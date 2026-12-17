
        const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyfm98Wbr_Mwar3n8924oXOSQ1ZwVMg2jB_Ik1d_kULMANbzj332Odu2D9R6w0b4ts/exec';
        const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop';
        let globalTours = [];

        // Плавная навигация по якорным ссылкам с разрешением скролла
        document.querySelectorAll('a.nav-scroll').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href && href.startsWith('#') && href.length > 1) {
                    const target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        window.__withivAllowScroll(1200);
                        const top = target.getBoundingClientRect().top + window.scrollY - 64;
                        window.scrollTo({ top, behavior: 'smooth' });
                    }
                }
            });
        });

        // Перевод logo.jpg в чистый прозрачный PNG без белого фона (изумруд визитки #19392E)
        (function() {
            function keyOutLogoBackground(img) {
                if (!img || !img.naturalWidth || img.dataset.keyed === '1') return;
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth;
                    canvas.height = img.naturalHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);

                    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const d = imgData.data;

                    for (let i = 0; i < d.length; i += 4) {
                        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                        if (lum >= 242) {
                            d[i + 3] = 0;
                        } else {
                            const alpha = Math.min(255, Math.round(((242 - lum) / 185) * 255));
                            d[i] = 25;
                            d[i + 1] = 57;
                            d[i + 2] = 46;
                            d[i + 3] = alpha;
                        }
                    }

                    ctx.putImageData(imgData, 0, 0);
                    const cleanUrl = canvas.toDataURL('image/png');
                    document.querySelectorAll('.withiv-logo').forEach(el => {
                        el.dataset.keyed = '1';
                        el.src = cleanUrl;
                        el.classList.add('logo-ready');
                    });
                } catch (e) {
                    document.querySelectorAll('.withiv-logo').forEach(el => el.classList.add('logo-ready'));
                }
            }

            const firstLogo = document.querySelector('.withiv-logo');
            if (firstLogo) {
                if (firstLogo.complete && firstLogo.naturalWidth > 0) {
                    keyOutLogoBackground(firstLogo);
                } else {
                    firstLogo.addEventListener('load', () => keyOutLogoBackground(firstLogo));
                }
            }
        })();

        // Сохранение исходных пропорций без обрезки текста и лиц
        function optimizeCloudinaryUrl(url, width = 900) {
            if (!url || !String(url).startsWith('http')) return FALLBACK_IMAGE;
            if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
                return url.replace(/\/upload\/(?:[^/]+\/)?/, `/upload/c_limit,f_auto,q_auto,w_${width}/`);
            }
            return url;
        }

        const COUNTRY_COORDS_FALLBACK = {
            'абхазия': [608, 138],
            'австралия': [868, 332],
            'австрия': [536, 124],
            'азербайджан': [626, 138],
            'албания': [554, 138],
            'армения': [618, 140],
            'бахрейн': [638, 174],
            'белоруссия': [562, 104],
            'болгария': [568, 134],
            'бразилия': [356, 278],
            'великобритания': [488, 110],
            'венгрия': [548, 122],
            'вьетнам': [802, 222],
            'германия': [522, 112],
            'греция и крит': [566, 144],
            'греция': [566, 144],
            'грузия': [614, 136],
            'доминикана': [298, 192],
            'египет': [584, 184],
            'израиль': [594, 164],
            'индия': [718, 196],
            'индонезия': [820, 273],
            'испания': [484, 146],
            'испания, барселона': [496, 140],
            'испания, тенерифе': [454, 171],
            'италия': [532, 136],
            'казахстан': [678, 116],
            'катар': [644, 178],
            'кипр': [590, 156],
            'китай': [825, 162],
            'китай, хайнань': [808, 198],
            'китай, шанхай': [842, 166],
            'корея': [874, 146],
            'куба': [279, 189],
            'маврикий': [656, 296],
            'малайзия': [788, 238],
            'мальдивы': [704, 238],
            'марокко': [476, 164],
            'мексика': [254, 192],
            'оаэ': [658, 183],
            'оман': [656, 192],
            'португалия': [472, 144],
            'россия': [650, 92],
            'россия, алтай': [736, 108],
            'россия, байкал': [794, 104],
            'россия, дагестан': [620, 132],
            'россия, камчатка': [941, 100],
            'россия, крым': [584, 132],
            'россия, сахалин': [896, 119],
            'россия, сочи': [604, 134],
            'россия, эльбрус': [612, 134],
            'сейшелы': [654, 254],
            'сербия': [554, 130],
            'сингапур': [788, 246],
            'сша': [198, 142],
            'таиланд': [785, 222],
            'танзания': [596, 262],
            'тунис': [524, 160],
            'турция': [598, 146],
            'турция, анталия': [585, 138],
            'турция, стамбул': [580, 138],
            'узбекистан': [674, 136],
            'филиппины': [840, 218],
            'франция': [502, 126],
            'хорватия': [542, 128],
            'черногория': [550, 134],
            'чехия': [534, 118],
            'швейцария': [518, 124],
            'шри-ланка': [728, 230],
            'япония': [888, 146]
        };

        function resolveCoords(rawCoords, countryName) {
            const str = String(rawCoords || '').trim();
            if (str.includes(';')) {
                const parts = str.split(';').map(Number).filter(n => !isNaN(n) && n > 0);
                if (parts.length >= 2 && parts[0] <= 1000 && parts[1] <= 470) {
                    return [parts[0], parts[1]];
                }
            }
            const nameKey = String(countryName || '').trim().toLowerCase();
            if (COUNTRY_COORDS_FALLBACK[nameKey]) {
                return COUNTRY_COORDS_FALLBACK[nameKey];
            }
            const partsFallback = str.split(/[,\s]+/).map(Number).filter(n => !isNaN(n) && n > 0);
            if (partsFallback.length >= 2 && partsFallback[0] <= 1000 && partsFallback[1] <= 470) {
                return [partsFallback[0], partsFallback[1]];
            }
            const baseKey = nameKey.split(',')[0].trim();
            if (COUNTRY_COORDS_FALLBACK[baseKey]) {
                return COUNTRY_COORDS_FALLBACK[baseKey];
            }
            return [560, 140];
        }

        let expertDestinations = [
            { flag: '🇸🇬', name: 'Сингапур', tag: 'Город будущего', x: 788, y: 246, cost: '', impression: 'Побывала на панорамной площадке с видом на Marina Bay Sands и в футуристическом саду светящихся деревьев', image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇮🇩', name: 'Индонезия', tag: 'Джунгли и водопады', x: 820, y: 273, cost: '', impression: 'Испытала адреналин на качелях над джунглями, побывала у водопадов Бали и сплавлялась по горной реке', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇰🇷', name: 'Корея', tag: 'Традиции и мегаполисы', x: 874, y: 146, cost: '', impression: 'Открыла для себя Южную Корею — от древних буддийских храмов до динамичных современных кварталов', image: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇨🇳', name: 'Китай, Шанхай', tag: 'Огни мегаполиса', x: 842, y: 166, cost: '', impression: 'Вечерняя прогулка по набережной Вайтань с видом на футуристические небоскрёбы Пудуна и телебашню «Жемчужина Востока»', image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇨🇳', name: 'Китай, Хайнань', tag: 'Тропический остров', x: 808, y: 198, cost: '', impression: 'Прогулка по стеклянным мостам над тропическими джунглями и пляжный отдых на острове Хайнань', image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇹🇷', name: 'Турция', tag: 'Бухты и всё включено', x: 598, y: 146, cost: '', impression: 'Лично проверяла живописные бухты с яхтами и отели разных категорий — от семейных курортов до премиального отдыха', image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇹🇷', name: 'Турция, Стамбул', tag: 'Город двух континентов', x: 580, y: 138, cost: '', impression: 'Атмосферные улочки у Галатской башни, восточные базары и прогулки вдоль Босфора', image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇲🇻', name: 'Мальдивы', tag: 'Океан и релакс', x: 704, y: 238, cost: '', impression: 'Плавала с гигантскими скатами-мантами и отдыхала на уединённых виллах среди тропической зелени', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇵🇭', name: 'Филиппины', tag: 'Дикая природа', x: 840, y: 218, cost: '', impression: 'Плавала с китовыми акулами и прошла каньонинг по бирюзовым горным рекам', image: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇧🇾', name: 'Белоруссия', tag: 'Масштаб и природа', x: 562, y: 104, cost: '', impression: 'Увидела легендарные карьерные самосвалы БЕЛАЗ вживую, ухоженную природу и оздоровительные курорты', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇧🇭', name: 'Бахрейн', tag: 'Островной Восток', x: 638, y: 174, cost: '', impression: 'Исследовала древнюю крепость Калат-аль-Бахрейн и уютные курорты Персидского залива', image: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇶🇦', name: 'Катар', tag: 'Восточный колорит', x: 644, y: 178, cost: '', impression: 'Знакомство с традициями соколиной охоты, стильными отелями Дохи и чистым заливом', image: 'https://images.unsplash.com/photo-1548013146-72479768bada?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇦🇪', name: 'ОАЭ', tag: 'Архитектура будущего', x: 658, y: 183, cost: '', impression: 'Поднялась на Бурдж-Халифу — самый высокий небоскрёб мира, и лично знаю городские и пляжные отели ОАЭ', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇹🇭', name: 'Таиланд', tag: 'Тропики и джунгли', x: 785, y: 222, cost: '', impression: 'Сплав на бамбуковом плоту по лесной реке и подбор лучших пляжных островов Таиланда', image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇨🇺', name: 'Куба', tag: 'Ритмы Карибов', x: 279, y: 189, cost: '', impression: 'Прогулки по колониальной Гаване, живая музыка и танцы с местными жителями', image: 'https://images.unsplash.com/photo-1500759285222-a95626b934cb?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇲🇽', name: 'Мексика', tag: 'История и океан', x: 254, y: 192, cost: '', impression: 'Прикоснулась к истории цивилизации майя в Чичен-Ице — одном из семи новых чудес света', image: 'https://images.unsplash.com/photo-1518638150340-f706e86654de?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇷🇺', name: 'Россия, Камчатка', tag: 'Край вулканов', x: 941, y: 100, cost: '', impression: 'Побывала у легендарной стелы «Здесь начинается Россия» и наблюдала за медведями в дикой природе', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇷🇺', name: 'Россия, Сахалин', tag: 'Дальний Восток', x: 896, y: 119, cost: '', impression: 'Свежайшие морепродукты на берегу Тихого океана и старинные японские железнодорожные мосты', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇷🇺', name: 'Россия, Эльбрус', tag: 'Высота и горы', x: 612, y: 134, cost: '', impression: 'Подъём на канатной дороге к заснеженным склонам Эльбруса и панорамы Главного Кавказского хребта', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇷🇺', name: 'Россия, Дагестан', tag: 'Каспий и горы', x: 620, y: 132, cost: '', impression: 'Увидела легендарный экраноплан «Лунь» на берегу Каспийского моря, Сулакский каньон и древний Дербент', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇷🇺', name: 'Россия, Крым', tag: 'Чёрное море', x: 584, y: 132, cost: '', impression: 'Набережная Севастополя, Памятник затопленным кораблям и живописные бухты крымского побережья', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇨🇾', name: 'Кипр', tag: 'Пляжи и история', x: 590, y: 156, cost: '', impression: 'Живописное побережье, античные легенды и комфортные семейные курорты Средиземноморья', image: 'https://images.unsplash.com/photo-1580541631950-7282082b533a?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇪🇬', name: 'Египет', tag: 'Пирамиды и Красное море', x: 584, y: 184, cost: '', impression: 'Величественные пирамиды Гизы и лучшие отели Красного моря с живыми коралловыми рифами', image: 'https://images.unsplash.com/photo-1539768942893-daf53e448371?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇨🇿', name: 'Чехия', tag: 'Европейская классика', x: 534, y: 118, cost: '', impression: 'Атмосферные площади Праги, современное искусство и неспешные прогулки по историческому центру', image: 'https://images.unsplash.com/photo-1541849546-216549ae216d?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇪🇸', name: 'Испания, Тенерифе', tag: 'Вулканы и Атлантика', x: 454, y: 171, cost: '', impression: 'Хвойные леса на склонах вулкана Тейде, океанские пляжи и мягкий климат Канарских островов', image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇪🇸', name: 'Испания, Барселона', tag: 'Архитектура Гауди', x: 496, y: 140, cost: '', impression: 'Величественный собор Саграда Фамилия, солнечные бульвары и средиземноморский ритм Барселоны', image: 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇦🇿', name: 'Азербайджан', tag: 'Огни Баку', x: 626, y: 138, cost: '', impression: 'Футуристические Пламенные башни, колоритный Старый город Ичери-Шехер и кавказское гостеприимство', image: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?q=80&w=1000&auto=format&fit=crop' },
            { flag: '🇬🇷', name: 'Греция и Крит', tag: 'Гастрономия и острова', x: 566, y: 144, cost: '', impression: 'Открывала страну через её гастрономические традиции и островной отдых', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1000&auto=format&fit=crop' }
        ];

        let activeDestIndex = 0;

        function groupAndDedupeCountries(list) {
            const uniqueByName = new Map();
            list.forEach(item => {
                const key = String(item.name || '').trim().toLowerCase();
                if (!key) return;
                const existing = uniqueByName.get(key);
                if (!existing) {
                    uniqueByName.set(key, item);
                } else {
                    const existingPersonal = String(existing.image || '').includes('cloudinary.com');
                    const currentPersonal = String(item.image || '').includes('cloudinary.com');
                    if (currentPersonal && !existingPersonal) {
                        uniqueByName.set(key, item);
                    }
                }
            });

            const groups = new Map();
            Array.from(uniqueByName.values()).forEach(item => {
                const base = String(item.name || '').split(',')[0].trim().toLowerCase();
                if (!groups.has(base)) groups.set(base, []);
                groups.get(base).push(item);
            });
            return Array.from(groups.values()).flat();
        }

        function mapSheetCountriesToState(rows) {
            if (!Array.isArray(rows) || rows.length === 0) return null;
            const mapped = rows.map(r => {
                const name = String(r['Страна'] || 'Направление').trim();
                const [x, y] = resolveCoords(r['Координаты'], name);
                const key = name.toLowerCase();
                const baseKey = name.split(',')[0].trim().toLowerCase();
                const previous = expertDestinations.find(d => String(d.name || '').trim().toLowerCase() === key)
                    || expertDestinations.find(d => String(d.name || '').split(',')[0].trim().toLowerCase() === baseKey);
                return {
                    flag: String(r['Флаг'] || previous?.flag || '🌍').trim(),
                    name,
                    tag: String(r['Тег'] || previous?.tag || 'Личный маршрут').trim(),
                    // Empty spreadsheet cells must not erase Anastasia's existing descriptions/photos.
                    impression: String(r['Впечатление'] || previous?.impression || '').trim(),
                    cost: String(r['Стоимость'] || previous?.cost || '').trim(),
                    image: String(r['Фото'] || previous?.image || FALLBACK_IMAGE).trim(),
                    x,
                    y
                };
            });
            return groupAndDedupeCountries(mapped);
        }

        function formatFlag(flagStr, sizeClass = 'w-4 h-3') {
            const str = String(flagStr || '').trim();
            const cps = Array.from(str).map(ch => ch.codePointAt(0));
            if (cps.length === 2 && cps.every(cp => cp >= 0x1F1E6 && cp <= 0x1F1FF)) {
                const code = cps.map(cp => String.fromCharCode(cp - 0x1F1E6 + 97)).join('');
                return `<img src="https://flagcdn.com/${code}.svg" alt="${str}" loading="lazy" onerror="this.replaceWith(document.createTextNode('${str}'))" class="inline-block ${sizeClass} object-cover rounded-[2px] shadow-2xs shrink-0">`;
            }
            return str;
        }

        function renderTravelMap() {
            const pinsLayer = document.getElementById('map-pins-layer');
            const chipsContainer = document.getElementById('map-chips-container');
            if (!pinsLayer || !chipsContainer || !expertDestinations.length) return;

            if (activeDestIndex >= expertDestinations.length) activeDestIndex = 0;

            pinsLayer.innerHTML = expertDestinations.map((d, idx) => {
                const isActive = idx === activeDestIndex;
                return `
                    <g class="cursor-pointer" onclick="selectDestination(${idx})">
                        <circle cx="${d.x}" cy="${d.y}" r="16" fill="transparent"></circle>
                        ${isActive ? `<circle cx="${d.x}" cy="${d.y}" r="13" fill="#C5A059" class="pin-pulse"></circle>` : ''}
                        <circle cx="${d.x}" cy="${d.y}" r="${isActive ? 7.5 : 5}"
                                fill="${isActive ? '#19392E' : '#C5A059'}"
                                stroke="#FFFFFF" stroke-width="2"></circle>
                    </g>
                `;
            }).join('');

            // Build destination chips only when the data changes. Replacing innerHTML
            // on every selection recreates all flag images and can make the wrapped
            // chip rows visibly flicker/reflow on mobile.
            if (chipsContainer.children.length !== expertDestinations.length) {
                chipsContainer.innerHTML = expertDestinations.map((d, idx) => `
                    <button type="button" data-destination-index="${idx}"
                        onclick="selectDestination(${idx})"
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                        ${formatFlag(d.flag, 'w-4 h-3')}<span>${String(d.name).replace(/</g, '&lt;')}</span>
                    </button>
                `).join('');
            }

            Array.from(chipsContainer.children).forEach((button, idx) => {
                const isActive = idx === activeDestIndex;
                button.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                        ? 'bg-brand_dark text-white shadow-sm'
                        : 'bg-brand_bg/75 text-brand_dark/80 hover:bg-brand_sky/60'
                }`;
                button.setAttribute('aria-pressed', String(isActive));
            });

            const current = expertDestinations[activeDestIndex];
            const smartImg = optimizeCloudinaryUrl(current.image, 900);
            const photoEl = document.getElementById('exp-photo');
            const bgEl = document.getElementById('exp-photo-bg');
            if (photoEl) {
                photoEl.src = smartImg;
                photoEl.onerror = function() { this.onerror = null; this.src = FALLBACK_IMAGE; };
            }
            if (bgEl) {
                bgEl.src = smartImg;
                bgEl.onerror = function() { this.onerror = null; this.src = FALLBACK_IMAGE; };
            }

            document.getElementById('exp-tag').innerText = current.tag;
            const titleEl = document.getElementById('exp-title');
            titleEl.className = 'type-h3 text-brand_dark flex items-center gap-2';
            titleEl.innerHTML = `${formatFlag(current.flag, 'w-6 h-4')}<span>${String(current.name).replace(/</g, '&lt;')}</span>`;
            document.getElementById('exp-counter').innerText = `${activeDestIndex + 1} / ${expertDestinations.length}`;
            document.getElementById('exp-impression').innerText = `«${current.impression}»`;

            const costBadge = document.getElementById('exp-cost-badge');
            if (costBadge) {
                if (current.cost) {
                    costBadge.innerText = `Бюджет: ${current.cost}`;
                    costBadge.style.display = 'inline-flex';
                    costBadge.classList.remove('hidden');
                } else {
                    costBadge.style.display = 'none';
                    costBadge.classList.add('hidden');
                }
            }
        }

        async function loadCountries() {
            const cached = localStorage.getItem('withiv_cache_countries');
            if (cached) {
                try {
                    const parsed = mapSheetCountriesToState(JSON.parse(cached));
                    if (parsed) {
                        expertDestinations = parsed;
                        renderTravelMap();
                    }
                } catch (e) {}
            }

            try {
                const data = await fetchWithRetry(`${GAS_API_URL}?action=countries`, 2, 2000);
                if (Array.isArray(data) && data.length > 0) {
                    const freshStr = JSON.stringify(data);
                    if (freshStr !== cached) {
                        localStorage.setItem('withiv_cache_countries', freshStr);
                        const mapped = mapSheetCountriesToState(data);
                        if (mapped) {
                            expertDestinations = mapped;
                            renderTravelMap();
                        }
                    }
                }
            } catch (e) {}
        }

        window.selectDestination = function(idx) {
            activeDestIndex = idx;
            renderTravelMap();
        };

        window.stepDestination = function(delta) {
            activeDestIndex = (activeDestIndex + delta + expertDestinations.length) % expertDestinations.length;
            renderTravelMap();
        };

        window.requestSelectedDestination = function() {
            const current = expertDestinations[activeDestIndex];
            const notesEl = document.getElementById('req-notes');
            const sectionEl = document.getElementById('request-section');
            if (notesEl) {
                notesEl.value = `Интересует направление: ${current.name}. Подскажите, пожалуйста, актуальные варианты.`;
            }
            if (sectionEl) {
                window.__withivAllowScroll(1200);
                const top = sectionEl.getBoundingClientRect().top + window.scrollY - 64;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        };
