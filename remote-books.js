(function () {
    const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';
    const CACHE_NAME = 'hadith-raw-v2';
    const MISSING = '[نص هذا الحديث غير متوفر في المصدر]';

    const BOOKS = {
        bukhari:  { ed: 'ara-bukhari',  alt: 'ara-bukhari1',  title: 'صحيح البخاري',  author: 'الإمام البخاري' },
        muslim:   { ed: 'ara-muslim',   alt: 'ara-muslim1',   title: 'صحيح مسلم',     author: 'الإمام مسلم' },
        abudawud: { ed: 'ara-abudawud', alt: 'ara-abudawud1', title: 'سنن أبي داود',  author: 'الإمام أبو داود' },
        tirmidhi: { ed: 'ara-tirmidhi', alt: 'ara-tirmidhi1', title: 'جامع الترمذي',  author: 'الإمام الترمذي' },
        nasai:    { ed: 'ara-nasai',    alt: 'ara-nasai1',    title: 'سنن النسائي',   author: 'الإمام النسائي' },
        ibnmajah: { ed: 'ara-ibnmajah', alt: 'ara-ibnmajah1', title: 'سنن ابن ماجه',  author: 'الإمام ابن ماجه' },
        muwatta:  { ed: 'ara-malik',    alt: 'ara-malik1',    title: 'موطأ مالك',     author: 'الإمام مالك بن أنس' }
    };

    const realFetch = window.fetch.bind(window);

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

    function buildGroups(hadiths, meta) {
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

        if (ranges.length) {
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
                if (buckets[i].length) groups.push({ heading: r.key + '. ' + (r.name || 'القسم ' + r.key), items: buckets[i] });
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
                groups.push({ heading: b + '. ' + (nm || 'القسم ' + b), items: byRef.get(b) });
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
        return groups;
    }

    function convert(main, alt, info) {
        const hadiths = main.hadiths || [];
        const altMap = new Map();
        if (alt && alt.hadiths) {
            alt.hadiths.forEach(function (h) { altMap.set(String(h.hadithnumber), String(h.text || '').trim()); });
        }

        let missing = 0;
        const groups = buildGroups(hadiths, main.metadata || {});
        const chapters = groups.map(function (g) {
            const text = g.items.map(function (h) {
                let t = String(h.text || '').trim();
                if (!t) t = altMap.get(String(h.hadithnumber)) || '';
                if (!t) { t = MISSING; missing++; }
                return h.hadithnumber + ' - ' + t;
            }).join('\n\n');
            return { heading: g.heading, text: text };
        });

        if (!chapters.length) throw new Error('empty book');

        let intro = 'عدد الأحاديث: ' + hadiths.length + '. النص من مشروع hadith-api المفتوح.';
        if (missing) intro += ' تنبيه: ' + missing + ' حديثًا لم يتوفر نصها في المصدر وعُلّمت بوضوح.';

        return { title: info.title, author: info.author, intro: intro, chapters: chapters };
    }

    window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : ((input && input.url) || '');
        const m = url.match(/books\/([a-z_]+)\.json/);
        if (m && BOOKS[m[1]]) {
            const info = BOOKS[m[1]];
            return Promise.all([
                getRaw(info.ed),
                getRaw(info.alt).catch(function () { return null; })
            ]).then(function (res) {
                return new Response(JSON.stringify(convert(res[0], res[1], info)), {
                    status: 200, headers: { 'Content-Type': 'application/json' }
                });
            });
        }
        return realFetch(input, init);
    };
})(); 