(function () {
  const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';
  const BOOKS = {
    bukhari:  { ed: 'ara-bukhari',  title: 'صحيح البخاري',  author: 'الإمام البخاري' },
    muslim:   { ed: 'ara-muslim',   title: 'صحيح مسلم',     author: 'الإمام مسلم' },
    abudawud: { ed: 'ara-abudawud', title: 'سنن أبي داود',  author: 'الإمام أبو داود' },
    tirmidhi: { ed: 'ara-tirmidhi', title: 'جامع الترمذي',  author: 'الإمام الترمذي' },
    nasai:    { ed: 'ara-nasai',    title: 'سنن النسائي',   author: 'الإمام النسائي' },
    ibnmajah: { ed: 'ara-ibnmajah', title: 'سنن ابن ماجه',  author: 'الإمام ابن ماجه' },
    muwatta:  { ed: 'ara-malik',    title: 'موطأ مالك',     author: 'الإمام مالك بن أنس' }
  };
  const realFetch = window.fetch.bind(window);

  async function getRaw(ed) {
    const urls = [BASE + ed + '.min.json', BASE + ed + '.json'];
    let err = new Error('fetch failed');
    for (const u of urls) {
      try {
        const r = await realFetch(u);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } catch (e) { err = e; }
    }
    throw err;
  }

  function convert(raw, info) {
    const sections = (raw.metadata && raw.metadata.section) || {};
    const groups = new Map();
    (raw.hadiths || []).forEach(function (h) {
      const b = (h.reference && h.reference.book != null) ? h.reference.book : 0;
      if (!groups.has(b)) groups.set(b, []);
      groups.get(b).push(h);
    });
    const chapters = Array.from(groups.keys()).sort(function (a, b) { return a - b; })
      .map(function (b) {
        const name = sections[b] || sections[String(b)] || '';
        const heading = (b === 0 && !name) ? 'متفرقات' : (b + '. ' + (name || 'القسم ' + b));
        const text = groups.get(b).map(function (h) {
          const num = h.hadithnumber != null ? h.hadithnumber : h.arabicnumber;
          return num + ' - ' + String(h.text || '').trim();
        }).join('\n\n');
        return { heading: heading, text: text };
      });
    if (!chapters.length) throw new Error('empty book');
    return {
      title: info.title,
      author: info.author,
      intro: 'النص من مشروع hadith-api المفتوح، ويُحفظ على جهازك بعد أول تحميل.',
      chapters: chapters
    };
  }

  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : ((input && input.url) || '');
    const m = url.match(/books\/([a-z_]+)\.json/);
    if (m && BOOKS[m[1]]) {
      const info = BOOKS[m[1]];
      return getRaw(info.ed).then(function (raw) {
        return new Response(JSON.stringify(convert(raw, info)), {
          status: 200, headers: { 'Content-Type': 'application/json' }
        });
      });
    }
    return realFetch(input, init);
  };
})();