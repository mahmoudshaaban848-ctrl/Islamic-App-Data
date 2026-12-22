(function () {
    const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';
    const CACHE_NAME = 'hadith-raw-v2';
    const MISSING = '[نص هذا الحديث غير متوفر في المصدر]';

    const BUKHARI_NAMES = [
        'كتاب بدء الوحى', 'كتاب الإيمان', 'كتاب العلم', 'كتاب الوضوء', 'كتاب الغسل',
        'كتاب الحيض', 'كتاب التيمم', 'كتاب الصلاة', 'كتاب مواقيت الصلاة', 'كتاب الأذان',
        'كتاب الجمعة', 'كتاب صلاة الخوف', 'كتاب العيدين', 'كتاب الوتر', 'كتاب الاستسقاء',
        'كتاب الكسوف', 'كتاب سجود القرآن', 'كتاب التقصير', 'كتاب التهجد',
        'كتاب فضل الصلاة فى مسجد مكة والمدينة', 'كتاب العمل فى الصلاة', 'كتاب السهو',
        'كتاب الجنائز', 'كتاب الزكاة', 'كتاب الحج', 'كتاب العمرة', 'كتاب المحصر',
        'كتاب جزاء الصيد', 'كتاب فضائل المدينة', 'كتاب الصوم', 'كتاب صلاة التراويح',
        'كتاب فضل ليلة القدر', 'كتاب الاعتكاف', 'كتاب البيوع', 'كتاب السلم', 'كتاب الشفعة',
        'كتاب الإجارة', 'كتاب الحوالات', 'كتاب الكفالة', 'كتاب الوكالة', 'كتاب المزارعة',
        'كتاب المساقاة', 'كتاب فى الاستقراض', 'كتاب الخصومات', 'كتاب فى اللقطة',
        'كتاب المظالم', 'كتاب الشركة', 'كتاب الرهن', 'كتاب العتق', 'كتاب المكاتب',
        'كتاب الهبة وفضلها والتحريض عليها', 'كتاب الشهادات', 'كتاب الصلح', 'كتاب الشروط',
        'كتاب الوصايا', 'كتاب الجهاد والسير', 'كتاب فرض الخمس', 'كتاب الجزية والموادعة',
        'كتاب بدء الخلق', 'كتاب أحاديث الأنبياء', 'كتاب المناقب', 'كتاب فضائل أصحاب النبى ﷺ',
        'كتاب مناقب الأنصار', 'كتاب المغازى', 'كتاب التفسير', 'كتاب فضائل القرآن',
        'كتاب النكاح', 'كتاب الطلاق', 'كتاب النفقات', 'كتاب الأطعمة', 'كتاب العقيقة',
        'كتاب الذبائح والصيد', 'كتاب الأضاحي', 'كتاب الأشربة', 'كتاب المرضى', 'كتاب الطب',
        'كتاب اللباس', 'كتاب الأدب', 'كتاب الاستئذان', 'كتاب الدعوات', 'كتاب الرقاق',
        'كتاب القدر', 'كتاب الأيمان والنذور', 'كتاب كفارات الأيمان', 'كتاب الفرائض',
        'كتاب الحدود', 'كتاب الديات', 'كتاب استتابة المرتدين والمعاندين وقتالهم',
        'كتاب الإكراه', 'كتاب الحيل', 'كتاب التعبير', 'كتاب الفتن', 'كتاب الأحكام',
        'كتاب التمنى', 'كتاب أخبار الآحاد', 'كتاب الاعتصام بالكتاب والسنة', 'كتاب التوحيد'
    ];

    const MUSLIM_NAMES = [
        'المقدمة', 'كتاب الإيمان', 'كتاب الطهارة', 'كتاب الحيض', 'كتاب الصلاة',
        'كتاب المساجد ومواضع الصلاة', 'كتاب صلاة المسافرين وقصرها', 'كتاب الجمعة',
        'كتاب صلاة العيدين', 'كتاب الاستسقاء', 'كتاب الكسوف', 'كتاب الجنائز', 'كتاب الزكاة',
        'كتاب الصيام', 'كتاب الاعتكاف', 'كتاب الحج', 'كتاب النكاح', 'كتاب الرضاع',
        'كتاب الطلاق', 'كتاب اللعان', 'كتاب العتق', 'كتاب البيوع', 'كتاب المساقاة',
        'كتاب الفرائض', 'كتاب الهبات', 'كتاب الوصية', 'كتاب النذر', 'كتاب الأيمان',
        'كتاب القسامة والمحاربين والقصاص والديات', 'كتاب الحدود', 'كتاب الأقضية',
        'كتاب اللقطة', 'كتاب الجهاد والسير', 'كتاب الإمارة',
        'كتاب الصيد والذبائح وما يؤكل من الحيوان', 'كتاب الأضاحي', 'كتاب الأشربة',
        'كتاب اللباس والزينة', 'كتاب الآداب', 'كتاب السلام', 'كتاب الألفاظ من الأدب وغيرها',
        'كتاب الشعر', 'كتاب الرؤيا', 'كتاب الفضائل', 'كتاب فضائل الصحابة',
        'كتاب البر والصلة والآداب', 'كتاب القدر', 'كتاب العلم',
        'كتاب الذكر والدعاء والتوبة والاستغفار', 'كتاب الرقاق', 'كتاب التوبة',
        'كتاب صفات المنافقين وأحكامهم', 'كتاب صفة القيامة والجنة والنار',
        'كتاب الجنة وصفة نعيمها وأهلها', 'كتاب الفتن وأشراط الساعة',
        'كتاب الزهد والرقائق', 'كتاب التفسير'
    ];

    const BOOKS = {
        bukhari:  { ed: 'ara-bukhari',  alt: 'ara-bukhari1',  title: 'صحيح البخاري',  author: 'الإمام البخاري', names: BUKHARI_NAMES, base: 1, b2: ['bukhari'] },
        muslim:   { ed: 'ara-muslim',   alt: 'ara-muslim1',   title: 'صحيح مسلم',     author: 'الإمام مسلم', names: MUSLIM_NAMES, base: 0, strict: true, b2: ['muslim'] },
        abudawud: { ed: 'ara-abudawud', alt: 'ara-abudawud1', title: 'سنن أبي داود',  author: 'الإمام أبو داود', b2: ['abudawud'] },
        tirmidhi: { ed: 'ara-tirmidhi', alt: 'ara-tirmidhi1', title: 'جامع الترمذي',  author: 'الإمام الترمذي', b2: ['tirmidhi'] },
        nasai:    { ed: 'ara-nasai',    alt: 'ara-nasai1',    title: 'سنن النسائي',   author: 'الإمام النسائي', b2: ['nasai'] },
        ibnmajah: { ed: 'ara-ibnmajah', alt: 'ara-ibnmajah1', title: 'سنن ابن ماجه',  author: 'الإمام ابن ماجه', b2: ['ibnmajah'] },
        muwatta:  { ed: 'ara-malik',    alt: 'ara-malik1',    title: 'موطأ مالك',     author: 'الإمام مالك بن أنس', b2: ['malik', 'muwatta'] }
    };

    const realFetch = window.fetch.bind(window);

    // ===== ملء الأحاديث الناقصة من مصدر ثانٍ (hadith-json) =====
    const B2_BASE = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/by_book/the_9_books/';
    const FILL_PREFIX = 'islamic_fill_v1_';

    // مسح النسخ القديمة المحفوظة مرة واحدة عند تحديث هذا الملف
    try {
        if (localStorage.getItem('rb_version') !== '6') {
            Object.keys(localStorage).forEach(function (k) {
                if (k.indexOf('islamic_library_book_') === 0 || k.indexOf(FILL_PREFIX) === 0) localStorage.removeItem(k);
            });
            localStorage.setItem('rb_version', '6');
        }
    } catch (e) {}

    function norm(s) {
        return String(s || '')
            .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
            .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
            .replace(/[^\u0621-\u064A\s]/g, ' ')
            .replace(/\s+/g, ' ').trim();
    }
    function keyOf(s) { return norm(s).slice(0, 100); }

    function missingRuns(items) {
        const runs = [];
        let i = 0;
        while (i < items.length) {
            if (!items[i].t) {
                let j = i;
                while (j + 1 < items.length && !items[j + 1].t) j++;
                runs.push([i, j]);
                i = j + 1;
            } else i++;
        }
        return runs;
    }

    function getHadithsOf(raw) {
        if (Array.isArray(raw)) return raw;
        if (raw && Array.isArray(raw.hadiths)) return raw.hadiths;
        if (raw && raw.data && Array.isArray(raw.data.hadiths)) return raw.data.hadiths;
        return null;
    }

    // يطابق حديثًا بالمصدر الثاني: تطابق تام فريد، وإلا تشابه كلمات عالٍ وفريد
    function makeMatcher(bHadiths) {
        const full = new Map(), index = new Map();
        const sets = bHadiths.map(function (h, i) {
            const t = norm(h && h.arabic);
            if (t) full.set(t, full.has(t) ? -1 : i);
            const set = new Set(t ? t.split(' ') : []);
            set.forEach(function (w) {
                if (!index.has(w)) index.set(w, []);
                index.get(w).push(i);
            });
            return set;
        });
        return function (text) {
            const t = norm(text);
            const exact = full.get(t);
            if (exact >= 0) return exact;
            const words = Array.from(new Set(t.split(' ')));
            if (words.length < 8) return -1; // النص القصير لا يُعتمد عليه
            const cands = new Set();
            words.filter(function (w) { return index.has(w); })
                .sort(function (x, y) { return index.get(x).length - index.get(y).length; })
                .slice(0, 6)
                .forEach(function (w) { index.get(w).forEach(function (i) { cands.add(i); }); });
            let best = -1, bestScore = 0, second = 0;
            cands.forEach(function (i) {
                let common = 0;
                words.forEach(function (w) { if (sets[i].has(w)) common++; });
                const score = common / (words.length + sets[i].size - common);
                if (score > bestScore) { second = bestScore; bestScore = score; best = i; }
                else if (score > second) second = score;
            });
            return (bestScore >= 0.85 && bestScore - second >= 0.05) ? best : -1;
        };
    }

    // أقرب حديث موثوق قبل الفجوة أو بعدها (حتى 5 أحاديث)
    function findAnchor(items, match, from, step) {
        for (let n = 0, i = from; n < 5 && i >= 0 && i < items.length; n++, i += step) {
            if (!items[i].t) continue;
            const j = match(items[i].t);
            if (j >= 0) return { i: i, j: j };
        }
        return null;
    }

    function fillFromSecond(items, bHadiths) {
        const match = makeMatcher(bHadiths);
        const filled = {};
        let count = 0;
        missingRuns(items).forEach(function (r) {
            const s = r[0], e = r[1];
            const before = findAnchor(items, match, s - 1, -1);
            const after = findAnchor(items, match, e + 1, 1);
            // يُشترط مرجعان يتفقان على الموضع نفسه، وإلا تُترك الفجوة كما هي
            if (!before || !after || after.j - before.j !== after.i - before.i) return;
            for (let k = s; k <= e; k++) {
                const h = bHadiths[before.j + (k - before.i)];
                const txt = String((h && h.arabic) || '').trim();
                if (!txt) continue;
                filled[items[k].n] = txt;
                count++;
            }
        });
        return { filled: filled, count: count };
    }

    function readFill(key) {
        try { return JSON.parse(localStorage.getItem(FILL_PREFIX + key)) || null; } catch (e) { return null; }
    }
    function writeFill(key, obj) {
        try { localStorage.setItem(FILL_PREFIX + key, JSON.stringify(obj)); } catch (e) {}
    }

    async function loadSecond(info) {
        const slugs = info.b2 || [];
        for (const slug of slugs) {
            try {
                const r = await realFetch(B2_BASE + slug + '.json');
                if (!r.ok) continue;
                const raw = await r.json();
                const arr = getHadithsOf(raw);
                if (arr && arr.length) return arr;
            } catch (e) {}
        }
        return null;
    }

    // يرجع خريطة: رقم الحديث -> النص المكتمل من المصدر الثاني
    async function getFill(bookKey, info, hadiths, altMap) {
        const items = hadiths.map(function (h) {
            const own = String(h.text || '').trim() || altMap.get(String(h.hadithnumber)) || '';
            return { n: String(h.hadithnumber), t: own };
        });
        if (!missingRuns(items).length) return { map: new Map(), count: 0, note: '' };

        let saved = readFill(bookKey);
        if (!saved) {
            const bHadiths = await loadSecond(info);
            if (!bHadiths) return { map: new Map(), count: 0, note: ' تعذّر جلب المصدر الثاني لإكمال الناقص.' };
            const res = fillFromSecond(items, bHadiths);
            saved = { filled: res.filled, count: res.count };
            writeFill(bookKey, saved);
        }
        const map = new Map(Object.keys(saved.filled || {}).map(function (n) { return [n, saved.filled[n]]; }));
        return { map: map, count: saved.count || map.size, note: '' };
    }

    async function getRaw(ed) {
        const urls = [BASE + ed + '.min.json', BASE + ed + '.json'];
        let cache = null;
        try { cache = await caches.open(CACHE_NAME); } catch (e) {}
        if (cache) {
            for (const u of urls) {
                const hit = await cache.match(u);
                if (hit) return hit.json();
            }
        }
        let lastErr = new Error('fetch failed');
        for (const u of urls) {
            try {
                const r = await realFetch(u);
                if (!r.ok) throw new Error('HTTP ' + r.status);
                if (cache) { try { await cache.put(u, r.clone()); } catch (e) {} }
                return await r.json();
            } catch (e) { lastErr = e; }
        }
        throw lastErr;
    }

    function nameFor(info, key, fallback, allow) {
        if (allow && info.names) {
            const base = info.base == null ? 1 : info.base;
            const i = Number(key) - base;
            if (info.names[i]) return info.names[i];
        }
        return fallback || ('القسم ' + key);
    }

    function buildGroups(hadiths, meta, info) {
        const names = meta.section || {};
        const details = meta.section_details || {};
        const ranges = Object.keys(details).map(function (k) {
            const d = details[k] || {};
            return { key: k, first: Number(d.hadithnumber_first), last: Number(d.hadithnumber_last), name: String(names[k] || '').trim() };
        }).filter(function (r) {
            return isFinite(r.first) && isFinite(r.last) && r.last >= r.first && !(r.first === 0 && r.last === 0);
        }).sort(function (a, b) { return a.first - b.first; });

        const groups = [];
        const extra = [];
        let note = '';

        if (ranges.length) {
            const allow = !info.strict || (info.names && info.names.length === ranges.length);
            if (info.strict && !allow) {
                note = ' ملاحظة: لم تُطبَّق أسماء الأبواب لأن عدد الأبواب في المصدر (' + ranges.length + ') يختلف عن القائمة (' + (info.names ? info.names.length : 0) + ').';
            }
            const buckets = ranges.map(function () { return []; });
            hadiths.forEach(function (h) {
                const n = Number(h.hadithnumber);
                let placed = false;
                for (let i = 0; i < ranges.length; i++) {
                    if (n >= ranges[i].first && n <= ranges[i].last) { buckets[i].push(h); placed = true; break; }
                }
                if (!placed) extra.push(h);
            });
            ranges.forEach(function (r, i) {
                if (buckets[i].length) groups.push({ heading: r.key + '. ' + nameFor(info, r.key, r.name, allow), items: buckets[i] });
            });
        } else {
            const byRef = new Map();
            hadiths.forEach(function (h) {
                const b = h.reference && h.reference.book;
                if (b == null) { extra.push(h); return; }
                if (!byRef.has(b)) byRef.set(b, []);
                byRef.get(b).push(h);
            });
            Array.from(byRef.keys()).sort(function (a, b) { return a - b; }).forEach(function (b) {
                const nm = String(names[b] || '').trim();
                groups.push({ heading: b + '. ' + nameFor(info, b, nm, !info.strict), items: byRef.get(b) });
            });
        }

        if (!groups.length && extra.length) {
            for (let i = 0; i < extra.length; i += 100) {
                const part = extra.slice(i, i + 100);
                groups.push({ heading: 'الأحاديث ' + part[0].hadithnumber + ' - ' + part[part.length - 1].hadithnumber, items: part });
            }
        } else if (extra.length) {
            groups.push({ heading: 'أحاديث أخرى', items: extra });
        }
        return { groups: groups, note: note };
    }

    function convert(main, alt, info, fill) {
        const hadiths = main.hadiths || [];
        const altMap = new Map();
        if (alt && alt.hadiths) {
            alt.hadiths.forEach(function (h) { altMap.set(String(h.hadithnumber), String(h.text || '').trim()); });
        }

        let missing = 0;
        const built = buildGroups(hadiths, main.metadata || {}, info);
        const chapters = built.groups.map(function (g) {
            const text = g.items.map(function (h) {
                let t = String(h.text || '').trim();
                if (!t) t = altMap.get(String(h.hadithnumber)) || '';
                if (!t && fill && fill.map.has(String(h.hadithnumber))) t = fill.map.get(String(h.hadithnumber));
                if (!t) { t = MISSING; missing++; }
                return h.hadithnumber + ' - ' + t;
            }).join('\n\n');
            return { heading: g.heading, text: text };
        });

        if (!chapters.length) throw new Error('empty book');

        let intro = 'عدد الأحاديث: ' + hadiths.length + '. النص من مشروع hadith-api المفتوح.';
        if (fill && fill.count) intro += ' اكتمل نص ' + fill.count + ' حديثًا من مصدر ثانٍ (hadith-json) بعد التحقق من موضعها.';
        if (missing) intro += ' تنبيه: ' + missing + ' حديثًا لم يتوفر نصها وعُلّمت بوضوح.';
        if (fill && fill.note) intro += fill.note;
        intro += built.note;

        return { title: info.title, author: info.author, intro: intro, chapters: chapters };
    }

    window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : ((input && input.url) || '');
        const m = url.match(/(?:^|\/)books\/([a-z_]+)\.json/);
        if (m && BOOKS[m[1]]) {
            const key = m[1];
            const info = BOOKS[key];
            return Promise.all([
                getRaw(info.ed),
                getRaw(info.alt).catch(function () { return null; })
            ]).then(async function (res) {
                const altMap = new Map();
                if (res[1] && res[1].hadiths) {
                    res[1].hadiths.forEach(function (h) { altMap.set(String(h.hadithnumber), String(h.text || '').trim()); });
                }
                let fill = null;
                try { fill = await getFill(key, info, res[0].hadiths || [], altMap); } catch (e) { fill = null; }
                return new Response(JSON.stringify(convert(res[0], res[1], info, fill)), {
                    status: 200, headers: { 'Content-Type': 'application/json' }
                });
            });
        }
        return realFetch(input, init);
    };
})();
