(function () {
    const DATA_BASE = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_book/the_9_books/';
    const CACHE_NAME = 'hadith-json-ahmedbaset-v1.2.0';
    const BOOKS = {
        bukhari: { slug: 'bukhari', title: 'صحيح البخاري', author: 'الإمام البخاري' },
        muslim: { slug: 'muslim', title: 'صحيح مسلم', author: 'الإمام مسلم' },
        abudawud: { slug: 'abudawud', title: 'سنن أبي داود', author: 'الإمام أبو داود' },
        tirmidhi: { slug: 'tirmidhi', title: 'جامع الترمذي', author: 'الإمام الترمذي' },
        nasai: { slug: 'nasai', title: 'سنن النسائي', author: 'الإمام النسائي' },
        ibnmajah: { slug: 'ibnmajah', title: 'سنن ابن ماجه', author: 'الإمام ابن ماجه' },
        muwatta: { slug: 'malik', title: 'موطأ مالك', author: 'الإمام مالك بن أنس' }
    };
    const realFetch = window.fetch.bind(window);

    async function getRaw(info) {
        const url = DATA_BASE + info.slug + '.json';
        const cache = await caches.open(CACHE_NAME);
        const saved = await cache.match(url);
        if (saved) return saved.json();

        const response = await realFetch(url);
        if (!response.ok) throw new Error('Hadith data request failed: HTTP ' + response.status);
        const raw = await response.clone().json();
        await cache.put(url, response);
        return raw;
    }

    function convert(raw, info) {
        if (!raw || !raw.metadata || !Array.isArray(raw.chapters) || !Array.isArray(raw.hadiths) ||
            raw.hadiths.length !== raw.metadata.length) {
            throw new Error('Incomplete hadith dataset for ' + info.slug);
        }

        const chapterMap = new Map();
        raw.chapters.forEach(function (chapter, index) {
            if ((chapter.id != null && !Number.isInteger(chapter.id)) || typeof chapter.arabic !== 'string') {
                throw new Error('Invalid chapter data for ' + info.slug);
            }
            const number = chapter.id == null ? index + 1 : chapter.id;
            chapterMap.set(chapter.id, { heading: number + '. ' + chapter.arabic, items: [] });
        });

        let missingText = 0;
        raw.hadiths.forEach(function (hadith) {
            const chapter = chapterMap.get(hadith.chapterId);
            if (!chapter || !Number.isInteger(hadith.idInBook) || typeof hadith.arabic !== 'string') {
                throw new Error('Invalid hadith data for ' + info.slug);
            }
            if (!hadith.arabic) missingText++;
            chapter.items.push({ number: hadith.idInBook, text: hadith.arabic });
        });

        let intro = 'عدد الأحاديث: ' + raw.hadiths.length + '. المصدر: AhmedBaset/hadith-json.';
        if (missingText) intro += ' تنبيه: النص العربي غير متوفر في ملف المصدر لـ ' + missingText + ' حديثًا.';
        return {
            title: info.title,
            author: info.author,
            intro: intro,
            chapters: Array.from(chapterMap.values())
        };
    }

    window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : ((input && input.url) || '');
        const match = url.match(/(?:^|\/)books\/([a-z_]+)\.json/);
        if (!match || !BOOKS[match[1]]) return realFetch(input, init);

        const info = BOOKS[match[1]];
        return getRaw(info).then(function (raw) {
            return new Response(JSON.stringify(convert(raw, info)), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        });
    };
})();
