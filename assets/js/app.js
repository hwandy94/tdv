(async function initBibleReaderApp() {
  const manifestRes = await fetch('data/manifest.json');
  if (!manifestRes.ok) {
    document.body.innerHTML = '<div style="padding:2rem;text-align:center;font-family:sans-serif;">無法載入 data/manifest.json。若在本地預覽，請啟動本地伺服器（例如 <code>python3 -m http.server 8000</code>）後開啟。</div>';
    return;
  }
  const MANIFEST = await manifestRes.json();
  const chaptersData = new Array(MANIFEST.totalChapters);
  const bookMetaByName = new Map();
  const bookMetaBySlug = new Map();
  const bookMetaByShortCode = new Map();
  const bookFetchPromises = new Map();

  function getBookShortCode(slug) {
    return String(slug || '').replace(/^\d+-/, '').toLowerCase();
  }

  for (const b of MANIFEST.books) {
    bookMetaByName.set(b.book, b);
    bookMetaBySlug.set(b.slug.toLowerCase(), b);
    bookMetaByShortCode.set(getBookShortCode(b.slug), b);
    for (const ch of b.chapters) {
      chaptersData[ch.chIdx] = { book: b.book, chapter: ch.chapter, title: ch.title, subtitle: ch.subtitle, _stub: true, _bookFile: b.file, _bookSlug: b.slug, _startIdx: b.startIdx };
    }
  }
  async function ensureBookLoaded(bookName) {
    const meta = bookMetaByName.get(bookName);
    if (!meta) return;
    if (chaptersData[meta.startIdx] && !chaptersData[meta.startIdx]._stub) return;
    if (!bookFetchPromises.has(bookName)) {
      bookFetchPromises.set(bookName, fetch(meta.file).then(r => { if (!r.ok) throw new Error('Failed to load ' + meta.file); return r.json(); }).then(payload => {
        payload.chapters.forEach((chObj, offset) => { chObj._stub = false; chObj._bookFile = meta.file; chObj._bookSlug = meta.slug; chaptersData[meta.startIdx + offset] = chObj; });
      }));
    }
    await bookFetchPromises.get(bookName);
  }
  async function ensureChapterLoaded(chIdx) {
    const item = chaptersData[chIdx];
    if (!item) return null;
    if (item._stub) await ensureBookLoaded(item.book);
    return chaptersData[chIdx];
  }
  async function loadAllBooks() {
    const names = MANIFEST.books.map(b => b.book);
    for (let i = 0; i < names.length; i += 10) await Promise.all(names.slice(i, i + 10).map(ensureBookLoaded));
  }

  function updateChapterContribLinks(ch) {
    const cfg = window.BIBLE_REPO_CONFIG;
    if (!cfg || !ch) return;
    const editEl = document.getElementById('editChapterGhLink');
    const issueEl = document.getElementById('reportChapterGhLink');
    if (editEl && ch._bookFile) editEl.href = cfg.editUrl(ch._bookFile);
    if (issueEl) {
      issueEl.href = cfg.issueUrl(
        `[譯文／註釋建議] ${ch.book} 第 ${ch.chapter} 章`,
        `書卷：${ch.book}\n章節：第 ${ch.chapter} 章\n檔案：${ch._bookFile || ''}\n\n請描述建議修改的經節或原文註釋內容：`
      );
    }
  }
  function updateNoteContribLinks(ch, note) {
    const cfg = window.BIBLE_REPO_CONFIG;
    if (!cfg || !ch || !note) return;
    const editEl = document.getElementById('editNoteGhLink');
    const issueEl = document.getElementById('reportNoteGhLink');
    if (editEl && ch._bookFile) editEl.href = cfg.editUrl(ch._bookFile);
    if (issueEl) {
      issueEl.href = cfg.issueUrl(
        `[註釋修訂] ${ch.book} ${note.verse} — ${note.title}`,
        `書卷：${ch.book}\n經節：${note.verse}\n註釋標題：${note.title}\n註釋 ID：${note.id}\n檔案：${ch._bookFile || ''}\n\n請描述建議修改的內容與原典依據：`
      );
    }
  }


    const BOOK_META = {
      '創世記': { abbr: '創', total: 50 },
      '出埃及記': { abbr: '出', total: 40 },
      '利未記': { abbr: '利', total: 27 },
      '民數記': { abbr: '民', total: 36 },
      '申命記': { abbr: '申', total: 34 },
      '約書亞記': { abbr: '書', total: 24 },
      '士師記': { abbr: '士', total: 21 },
      '路得記': { abbr: '得', total: 4 },
      '撒母耳記上': { abbr: '撒上', total: 31 },
      '撒母耳記下': { abbr: '撒下', total: 24 },
      '列王紀上': { abbr: '王上', total: 22 },
      '列王紀下': { abbr: '王下', total: 25 },
      '歷代志上': { abbr: '代上', total: 29 },
      '歷代志下': { abbr: '代下', total: 36 },
      '以斯拉記': { abbr: '拉', total: 10 },
      '尼希米記': { abbr: '尼', total: 13 },
      '以斯帖記': { abbr: '斯', total: 10 },
      '約伯記': { abbr: '伯', total: 42 },
      '詩篇': { abbr: '詩', total: 150 },
      '箴言': { abbr: '箴', total: 31 },
      '傳道書': { abbr: '傳', total: 12 },
      '雅歌': { abbr: '歌', total: 8 },
      '以賽亞書': { abbr: '賽', total: 66 },
      '耶利米書': { abbr: '耶', total: 52 },
      '耶利米哀歌': { abbr: '哀', total: 5 },
      '以西結書': { abbr: '結', total: 48 },
      '但以理書': { abbr: '但', total: 12 },
      '何西阿書': { abbr: '何', total: 14 },
      '約珥書': { abbr: '珥', total: 3 },
      '阿摩司書': { abbr: '摩', total: 9 },
      '俄巴底亞書': { abbr: '俄', total: 1 },
      '約拿書': { abbr: '拿', total: 4 },
      '彌迦書': { abbr: '彌', total: 7 },
      '那鴻書': { abbr: '鴻', total: 3 },
      '哈巴谷書': { abbr: '哈', total: 3 },
      '西番雅書': { abbr: '番', total: 3 },
      '哈該書': { abbr: '該', total: 2 },
      '撒迦利亞書': { abbr: '亞', total: 14 },
      '瑪拉基書': { abbr: '瑪', total: 4 },
      '馬太福音': { abbr: '太', total: 28 },
      '馬可福音': { abbr: '可', total: 16 },
      '路加福音': { abbr: '路', total: 24 },
      '約翰福音': { abbr: '約', total: 21 },
      '使徒行傳': { abbr: '徒', total: 28 },
      '羅馬書': { abbr: '羅', total: 16 },
      '哥林多前書': { abbr: '林前', total: 16 },
      '哥林多後書': { abbr: '林後', total: 13 },
      '加拉太書': { abbr: '加', total: 6 },
      '以弗所書': { abbr: '弗', total: 6 },
      '腓立比書': { abbr: '腓', total: 4 },
      '歌羅西書': { abbr: '西', total: 4 },
      '帖撒羅尼迦前書': { abbr: '帖前', total: 5 },
      '帖撒羅尼迦後書': { abbr: '帖後', total: 3 },
      '提摩太前書': { abbr: '提前', total: 6 },
      '提摩太後書': { abbr: '提後', total: 4 },
      '提多書': { abbr: '多', total: 3 },
      '腓利門書': { abbr: '門', total: 1 },
      '希伯來書': { abbr: '來', total: 13 },
      '雅各書': { abbr: '雅', total: 5 },
      '彼得前書': { abbr: '彼前', total: 5 },
      '彼得後書': { abbr: '彼後', total: 3 },
      '約翰一書': { abbr: '約壹', total: 5 },
      '約翰二書': { abbr: '約貳', total: 1 },
      '約翰三書': { abbr: '約參', total: 1 },
      '猶大書': { abbr: '猶', total: 1 },
      '啟示錄': { abbr: '啟', total: 22 }
    };

    const BOOK_SECTIONS = [
      { label: '舊約・摩西五經', testament: 'ot', books: ['創世記','出埃及記','利未記','民數記','申命記'] },
      { label: '舊約・歷史書', testament: 'ot', books: ['約書亞記','士師記','路得記','撒母耳記上','撒母耳記下','列王紀上','列王紀下','歷代志上','歷代志下','以斯拉記','尼希米記','以斯帖記'] },
      { label: '舊約・詩歌與智慧書', testament: 'ot', books: ['約伯記','詩篇','箴言','傳道書','雅歌'] },
      { label: '舊約・大先知書', testament: 'ot', books: ['以賽亞書','耶利米書','耶利米哀歌','以西結書','但以理書'] },
      { label: '舊約・小先知書', testament: 'ot', books: ['何西阿書','約珥書','阿摩司書','俄巴底亞書','約拿書','彌迦書','那鴻書','哈巴谷書','西番雅書','哈該書','撒迦利亞書','瑪拉基書'] },
      { label: '新約・福音書與使徒行傳', testament: 'nt', books: ['馬太福音','馬可福音','路加福音','約翰福音','使徒行傳'] },
      { label: '新約・保羅書信', testament: 'nt', books: ['羅馬書','哥林多前書','哥林多後書','加拉太書','以弗所書','腓立比書','歌羅西書','帖撒羅尼迦前書','帖撒羅尼迦後書','提摩太前書','提摩太後書','提多書','腓利門書'] },
      { label: '新約・普通書信與啟示錄', testament: 'nt', books: ['希伯來書','雅各書','彼得前書','彼得後書','約翰一書','約翰二書','約翰三書','猶大書','啟示錄'] }
    ];

    

    const BOOK_URL_ALIASES = {
      genesis: '01-gen',
      exodus: '02-exo', exod: '02-exo',
      leviticus: '03-lev',
      numbers: '04-num',
      deuteronomy: '05-deu', deut: '05-deu',
      joshua: '06-jos', josh: '06-jos',
      judges: '07-jdg', judg: '07-jdg',
      ruth: '08-rut',
      '1sam': '09-1sa', '1samuel': '09-1sa',
      '2sam': '10-2sa', '2samuel': '10-2sa',
      '1kgs': '11-1ki', '1kings': '11-1ki',
      '2kgs': '12-2ki', '2kings': '12-2ki',
      '1chr': '13-1ch', '1chronicles': '13-1ch',
      '2chr': '14-2ch', '2chronicles': '14-2ch',
      ezra: '15-ezr',
      nehemiah: '16-neh',
      esther: '17-est', esth: '17-est',
      psalm: '19-psa', psalms: '19-psa', ps: '19-psa',
      proverbs: '20-pro', prov: '20-pro',
      ecclesiastes: '21-ecc', eccl: '21-ecc', qoh: '21-ecc',
      song: '22-sng', sos: '22-sng', cant: '22-sng',
      isaiah: '23-isa',
      jeremiah: '24-jer',
      lamentations: '25-lam',
      ezekiel: '26-ezk', ezek: '26-ezk',
      daniel: '27-dan',
      hosea: '28-hos',
      joel: '29-jol',
      amos: '30-amo',
      obadiah: '31-oba', obad: '31-oba',
      jonah: '32-jon',
      micah: '33-mic',
      nahum: '34-nam', nah: '34-nam',
      habakkuk: '35-hab',
      zephaniah: '36-zep', zeph: '36-zep',
      haggai: '37-hag',
      zechariah: '38-zec', zech: '38-zec',
      malachi: '39-mal',
      matthew: '40-mat', matt: '40-mat', mt: '40-mat',
      mark: '41-mrk', mk: '41-mrk',
      luke: '42-luk', lk: '42-luk',
      john: '43-jhn', jn: '43-jhn',
      acts: '44-act',
      romans: '45-rom',
      '1cor': '46-1co', '1corinthians': '46-1co',
      '2cor': '47-2co', '2corinthians': '47-2co',
      galatians: '48-gal',
      ephesians: '49-eph',
      philippians: '50-php', phil: '50-php',
      colossians: '51-col',
      '1thes': '52-1th', '1thess': '52-1th', '1thessalonians': '52-1th',
      '2thes': '53-2th', '2thess': '53-2th', '2thessalonians': '53-2th',
      '1tim': '54-1ti', '1timothy': '54-1ti',
      '2tim': '55-2ti', '2timothy': '55-2ti',
      titus: '56-tit',
      philemon: '57-phm', phlm: '57-phm',
      hebrews: '58-heb',
      james: '59-jas', jam: '59-jas',
      '1pet': '60-1pe', '1peter': '60-1pe',
      '2pet': '61-2pe', '2peter': '61-2pe',
      '1john': '62-1jn',
      '2john': '63-2jn',
      '3john': '64-3jn',
      jude: '65-jud',
      revelation: '66-rev'
    };

    const bookMetaByZhAbbr = new Map();
    for (const [bName, meta] of Object.entries(BOOK_META)) {
      const bm = bookMetaByName.get(bName);
      if (bm && meta.abbr) bookMetaByZhAbbr.set(meta.abbr, bm);
    }

    function resolveBookMeta(rawToken) {
      const token = String(rawToken || '').trim();
      if (!token) return null;
      const lower = token.toLowerCase();
      if (bookMetaBySlug.has(lower)) return bookMetaBySlug.get(lower);
      if (bookMetaByShortCode.has(lower)) return bookMetaByShortCode.get(lower);
      if (BOOK_URL_ALIASES[lower]) return bookMetaBySlug.get(BOOK_URL_ALIASES[lower]) || null;
      if (bookMetaByName.has(token)) return bookMetaByName.get(token);
      if (bookMetaByZhAbbr.has(token)) return bookMetaByZhAbbr.get(token);
      return null;
    }

    function parseHashDeepLink(rawHash) {
      let clean = String(rawHash || '').replace(/^#/, '').trim();
      if (!clean) return null;
      try { clean = decodeURIComponent(clean).trim(); } catch (e) {}
      if (!clean) return null;

      // Exact book only (e.g. #rom, #45-rom, #2jn, #約翰福音) -> chapter 1
      const directBook = resolveBookMeta(clean);
      if (directBook) {
        return { chIdx: directBook.startIdx, verse: null, source: 'hash' };
      }

      // Full slug + chapter (+ optional verse), e.g. #45-rom-8 or #43-jhn-3:16 or #43-jhn-3-16
      let m = clean.match(/^(\d{1,2}-[a-z0-9]+)[-_\s/]+(\d+)(?:[:.\-_](\d+))?$/i);
      if (!m) {
        // Short code / alias / Chinese book + chapter (+ optional verse), e.g. #rom-8, #jhn-3:16, #psalm-23, #約-3:16
        m = clean.match(/^([1-3]?[a-z]+|[\u4e00-\u9fff]+)[-_\s/]*(\d+)(?:[:.\-_](\d+))?$/i);
      }
      if (!m) return null;

      const bookMeta = resolveBookMeta(m[1]);
      if (!bookMeta) return null;
      const chNum = parseInt(m[2], 10);
      if (!Number.isInteger(chNum) || chNum < 1 || chNum > bookMeta.chapterCount) return null;
      const vNum = m[3] ? parseInt(m[3], 10) : null;
      return {
        chIdx: bookMeta.startIdx + (chNum - 1),
        verse: Number.isInteger(vNum) && vNum > 0 ? vNum : null,
        source: 'hash'
      };
    }

    function parseQueryDeepLink(rawSearch) {
      const params = new URLSearchParams(rawSearch || '');
      const bParam = params.get('b') || params.get('book');
      if (!bParam) return null;
      const bookMeta = resolveBookMeta(bParam);
      if (!bookMeta) return null;
      const cParam = params.get('c') || params.get('chapter');
      const chNum = cParam ? parseInt(cParam, 10) : 1;
      if (!Number.isInteger(chNum) || chNum < 1 || chNum > bookMeta.chapterCount) return null;
      const vParam = params.get('v') || params.get('verse');
      const vNum = vParam ? parseInt(vParam, 10) : null;
      return {
        chIdx: bookMeta.startIdx + (chNum - 1),
        verse: Number.isInteger(vNum) && vNum > 0 ? vNum : null,
        source: 'query'
      };
    }

    function parseDeepLinkFromLocation() {
      return parseHashDeepLink(window.location.hash) || parseQueryDeepLink(window.location.search);
    }

    function buildShareUrl(ch, verseNum = null) {
      const cfg = window.BIBLE_REPO_CONFIG;
      const shortCode = getBookShortCode(ch && ch._bookSlug);
      if (cfg && typeof cfg.shareUrl === 'function') {
        return cfg.shareUrl(shortCode, ch ? ch.chapter : null, verseNum);
      }
      const base = 'https://hwandy94.github.io/tdv/';
      if (!shortCode || !ch) return base;
      return `${base}#${shortCode}-${ch.chapter}${verseNum ? ':' + verseNum : ''}`;
    }

    function buildHistoryUrl(ch, verseNum = null) {
      const shortCode = getBookShortCode(ch && ch._bookSlug);
      const params = new URLSearchParams(window.location.search);
      ['b', 'c', 'v', 'book', 'chapter', 'verse'].forEach(k => params.delete(k));
      const qs = params.toString();
      const hash = shortCode && ch ? `#${shortCode}-${ch.chapter}${verseNum ? ':' + verseNum : ''}` : '';
      return `${window.location.pathname}${qs ? '?' + qs : ''}${hash}`;
    }

    function syncUrlForChapter(ch, historyMode = 'push', verseNum = null) {
      if (!ch || historyMode === 'none' || !window.history) return;
      try {
        const targetUrl = buildHistoryUrl(ch, verseNum);
        const currentRel = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        const histState = { chapterIdx: state.chapterIdx, verse: verseNum || null };
        if (historyMode === 'replace') {
          window.history.replaceState(histState, '', targetUrl);
        } else if (historyMode === 'push' && targetUrl !== currentRel) {
          window.history.pushState(histState, '', targetUrl);
        }
      } catch (e) {}
    }

    function updateDocumentMeta(ch) {
      if (!ch) return;
      document.title = `${ch.book} 第 ${ch.chapter} 章 — TDV 台灣原典直譯本（Taiwanese Direct Version）`;
      const notesCount = Array.isArray(ch.notes) ? ch.notes.length : 0;
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) {
        descMeta.setAttribute(
          'content',
          `${ch.book}第${ch.chapter}章（${ch.subtitle || ch.title}）— TDV 台灣原典直譯本，直接從古希伯來文／希臘文譯成現代台灣繁體中文，本章附 ${notesCount} 則互動式原文與文化註釋。`
        );
      }
      const canonicalEl = document.querySelector('link[rel="canonical"]');
      const cfg = window.BIBLE_REPO_CONFIG;
      if (canonicalEl && cfg) {
        const params = new URLSearchParams(window.location.search);
        const hasQueryDeepLink = params.has('b') || params.has('book');
        canonicalEl.setAttribute(
          'href',
          hasQueryDeepLink && ch._bookSlug && typeof cfg.canonicalChapterUrl === 'function'
            ? cfg.canonicalChapterUrl(ch._bookSlug, ch.chapter)
            : cfg.siteUrl
        );
      }
    }

    function focusVerseInView(vNum) {
      if (!vNum) return;
      requestAnimationFrame(() => {
        const el = document.getElementById('verse-' + vNum);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.remove('verse-flash');
          void el.offsetWidth;
          el.classList.add('verse-flash');
        }
      });
    }

    function isRtlScript(str) {
      return /[\u0590-\u05FF]/.test(str || '');
    }

    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }

    function getBookTestament(bookName) {
      for (const sec of BOOK_SECTIONS) {
        if (sec.books.includes(bookName)) return sec.testament;
      }
      return 'ot';
    }

    function getBooksSummary() {
      const map = new Map();
      chaptersData.forEach((ch, idx) => {
        if (!map.has(ch.book)) {
          map.set(ch.book, {
            name: ch.book,
            abbr: (BOOK_META[ch.book] && BOOK_META[ch.book].abbr) || ch.book.slice(0, 1),
            total: (BOOK_META[ch.book] && BOOK_META[ch.book].total) || null,
            testament: getBookTestament(ch.book),
            firstIdx: idx,
            indices: []
          });
        }
        map.get(ch.book).indices.push(idx);
      });
      return Array.from(map.values());
    }

    const booksSummary = getBooksSummary();
    const bookSummaryMap = new Map(booksSummary.map(b => [b.name, b]));

    const SCRIBAL_CHAPTERS = [
      {
        book: '出埃及記', chapter: 15, range: '1–19', name: '海之歌',
        badge: '海牆磚砌', hebrew: 'אריח על גבי לבנה',
        desc: '三欄與兩欄交錯砌磚，象徵紅海左右立起如牆的波濤'
      },
      {
        book: '民數記', chapter: 6, range: '24–26', name: '亞倫祭司三重祝福',
        badge: '三階漸增', hebrew: 'ברכת כהנים',
        desc: '呼應希伯來原文 3、5、7 詞金字塔結構，三行置中展開',
        focusSec: 'n6-s3', focusVerse: 24
      },
      {
        book: '民數記', chapter: 10, range: '35–36', name: '約櫃之歌',
        badge: '倒置努恩', hebrew: 'נו״ן הפוכה',
        desc: '前後以倒置希伯來字母 ׆ 括起，標誌為獨立聖禮段落',
        focusVerse: 35
      },
      {
        book: '申命記', chapter: 32, range: '1–43', name: '摩西之歌',
        badge: '雙柱對仗', hebrew: 'אריח על גבי אריח',
        desc: '左右雙柱平行對仗抄寫，象徵天與地作為兩位見證人'
      },
      {
        book: '約書亞記', chapter: 12, range: '9–24', name: '三十一王全名錄',
        badge: '君王名錄', hebrew: 'אריח על גבי אריח',
        desc: '左側列迦南諸王、右側垂直對齊「一位」，呈現三十一王',
        focusSec: 's12-2', focusVerse: 9
      },
      {
        book: '士師記', chapter: 5, range: '1–31', name: '底波拉之歌',
        badge: '凱歌磚砌', hebrew: 'אריח על גבי לבנה',
        desc: '依馬所拉古卷規範，與〈海之歌〉同採交錯磚砌體抄寫'
      },
      {
        book: '撒母耳記下', chapter: 22, range: '5–51', name: '大衛之歌',
        badge: '雙柱對仗', hebrew: 'אריח על גבי אריח',
        desc: '採平行雙柱詩體抄寫，展現大衛凱旋頌歌的對仗節奏',
        focusSec: '2s22-2', focusVerse: 5
      },
      {
        book: '以斯帖記', chapter: 9, range: '7–9', name: '哈曼十子名錄',
        badge: '十子名錄', hebrew: 'עשרת בני המן',
        desc: '十子直列成行並對齊「與（וְאֵת）」，傳統於普珥節一口氣誦讀',
        focusVerse: 7
      },
      {
        book: '詩篇', chapter: 119, range: '1–176', name: '二十二字母離合大詩',
        badge: '八節離合詩', hebrew: 'א–ת · תהלים קיט',
        desc: '全篇依 22 希伯來字母分為 22 組，每組 8 節以同字母起首'
      },
      {
        book: '詩篇', chapter: 136, range: '1–26', name: '大哈利路亞',
        badge: '對唱輪頌', hebrew: 'הלל הגדול',
        desc: '聖殿禮儀雙欄應答：左領唱神蹟，右齊聲回應慈愛存到永遠'
      },
      {
        book: '箴言', chapter: 31, range: '10–31', name: '才德女子離合頌',
        badge: '字母離合詩', hebrew: 'אקרוסטיכון אלפביתי',
        desc: '第 10–31 節依序以希伯來 22 字母 א–ת 起首頌讚才德婦女',
        focusSec: 'sec-31-2', focusVerse: 10
      },
      {
        book: '傳道書', chapter: 3, range: '2–8', name: '時間之詩',
        badge: '雙欄對仗', hebrew: 'לכל זמן',
        desc: '十四組生命正反對偶句（28 個時機）以左右雙欄平行對照'
      },
      {
        book: '耶利米哀歌', chapter: 1, range: '1–22', name: '字母離合哀歌（一）',
        badge: '字母離合詩', hebrew: 'אקרוסטיכון אלפביתי',
        desc: '全章 22 節依序以希伯來 22 字母起首，哀悼荒涼的耶路撒冷'
      },
      {
        book: '耶利米哀歌', chapter: 2, range: '1–22', name: '字母離合哀歌（二）',
        badge: '字母離合詩', hebrew: 'אקרוסטיכון אלפביתי',
        desc: '依古卷傳統 פ 列於 ע 之前，22 字母依序吟唱神怒臨城'
      },
      {
        book: '耶利米哀歌', chapter: 3, range: '1–66', name: '三重字母離合哀歌',
        badge: '三重離合詩', hebrew: 'אקרוסטיכון אלפביתי',
        desc: '每連續 3 節共用同一希伯來字母起首（פ 先於 ע），極致哀嘆與盼望'
      },
      {
        book: '耶利米哀歌', chapter: 4, range: '1–22', name: '字母離合哀歌（四）',
        badge: '字母離合詩', hebrew: 'אקרוסטיכון אלפביתי',
        desc: '依古卷傳統 פ 列於 ע 之前，對比昔日榮光與圍城慘景'
      }
    ].map(item => {
      const bm = bookMetaByName.get(item.book);
      return {
        ...item,
        abbr: (BOOK_META[item.book] && BOOK_META[item.book].abbr) || item.book.slice(0, 1),
        chIdx: bm ? bm.startIdx + (item.chapter - 1) : -1
      };
    }).filter(item => item.chIdx >= 0);

    const scribalChapterByIdx = new Map(SCRIBAL_CHAPTERS.map(item => [item.chIdx, item]));

    let state = {
      chapterIdx: 0,
      tocExpandedBook: null,
      tocTestament: 'all',
      tocFilter: '',
      theme: 'joy',
      layout: 'paragraph',
      size: 'md',
      showMotion: true,
      showVerses: true,
      showNotes: true,
      bgExpanded: false,
      bgTabId: null,
      bookmarks: [],
      highlights: {},
      activeNoteIndex: null
    };

    try {
      const saved = localStorage.getItem('tw_bible_unified_v4') || localStorage.getItem('tw_bible_unified_v3') || localStorage.getItem('tw_bible_unified_v2') || localStorage.getItem('tw_bible_unified_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed, activeNoteIndex: null };
        state.theme = (parsed.theme === 'dark' || parsed.theme === 'dark-joy') ? 'dark-joy' : 'joy';
        if (parsed.layout !== 'paragraph' && parsed.layout !== 'verse') state.layout = 'paragraph';
        if (typeof parsed.showMotion !== 'boolean') state.showMotion = true;
        if (typeof parsed.bgExpanded !== 'boolean') state.bgExpanded = false;
        if (!Array.isArray(parsed.bookmarks)) {
          state.bookmarks = [];
        } else {
          const seenBm = new Set();
          state.bookmarks = parsed.bookmarks.map(b => {
            if (typeof b === 'number' && Number.isInteger(b)) return { ch: b };
            if (b && typeof b === 'object' && Number.isInteger(Number(b.ch))) {
              const obj = { ch: Number(b.ch) };
              if (b.v != null && Number.isInteger(Number(b.v)) && Number(b.v) > 0) obj.v = Number(b.v);
              return obj;
            }
            return null;
          }).filter(b => {
            if (!b || b.ch < 0 || b.ch >= chaptersData.length) return false;
            const k = b.v ? `${b.ch}:${b.v}` : `${b.ch}`;
            if (seenBm.has(k)) return false;
            seenBm.add(k);
            return true;
          });
        }
        if (state.chapterIdx < 0 || state.chapterIdx >= chaptersData.length) state.chapterIdx = 0;
        state.tocExpandedBook = null;
      }
    } catch (e) {}

    function currentChapter() { return chaptersData[state.chapterIdx]; }

    function getBookAbbr(bookName) {
      return (BOOK_META[bookName] && BOOK_META[bookName].abbr) || bookName.slice(0, 1);
    }

    function savePrefs() {
      try {
        localStorage.setItem('tw_bible_unified_v4', JSON.stringify({
          chapterIdx: state.chapterIdx,
          theme: state.theme,
          layout: state.layout,
          size: state.size,
          showMotion: state.showMotion,
          showVerses: state.showVerses,
          showNotes: state.showNotes,
          bgExpanded: state.bgExpanded,
          bookmarks: state.bookmarks,
          highlights: state.highlights
        }));
      } catch (e) {}
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.remove('opacity-0');
      toast.classList.add('opacity-100');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100');
        toast.classList.add('opacity-0');
      }, 2400);
    }

    function copyText(text, successMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast(successMsg); }
      catch (e) { showToast('無法自動複製，請手動選取文字'); }
      document.body.removeChild(ta);
    }

    function bmKey(b) {
      return b.v ? `${b.ch}:${b.v}` : `${b.ch}`;
    }

    function isChapterBookmarked(chIdx) {
      return state.bookmarks.some(b => b.ch === chIdx && !b.v);
    }

    function isVerseBookmarked(chIdx, vNum) {
      return state.bookmarks.some(b => b.ch === chIdx && b.v === vNum);
    }

    function findVerseInChapter(chObj, vNum) {
      if (!chObj) return null;
      for (const sec of chObj.sections) {
        const hit = sec.verses.find(v => v.num === vNum);
        if (hit) return hit;
      }
      return null;
    }

    function updateBookmarkButton() {
      const isBookmarked = isChapterBookmarked(state.chapterIdx);
      const icon = document.getElementById('bookmarkChapterIcon');
      const btn = document.getElementById('bookmarkChapterBtn');
      if (icon) {
        icon.style.color = isBookmarked ? 'var(--accent)' : 'var(--text-muted)';
        icon.style.fill = isBookmarked ? 'var(--accent)' : 'none';
      }
      if (btn) {
        btn.setAttribute('aria-pressed', String(isBookmarked));
        btn.title = isBookmarked ? '已收藏本章（點擊取消）' : '收藏本章書籤';
      }
      const cnt = document.getElementById('tocBookmarkCount');
      if (cnt) cnt.textContent = String(state.bookmarks.length);
    }

    function refreshVerseBookmarkVisuals() {
      document.querySelectorAll('#scriptureContainer .verse-span').forEach(span => {
        const vNum = Number(span.id.replace('verse-', ''));
        if (!Number.isNaN(vNum)) {
          span.classList.toggle('verse-bookmarked', isVerseBookmarked(state.chapterIdx, vNum));
        }
      });
    }

    let activePopoverVerse = null;

    function closeVersePopover() {
      const pop = document.getElementById('verseActionPopover');
      if (pop) pop.classList.add('hidden');
      document.body.classList.remove('verse-popover-open');
      document.querySelectorAll('.verse-span.verse-popover-active').forEach(el => el.classList.remove('verse-popover-active'));
      activePopoverVerse = null;
    }

    function openVersePopover(anchorEl, vNum, clickEvent = null) {
      const pop = document.getElementById('verseActionPopover');
      if (!pop) return;
      const ch = currentChapter();
      document.querySelectorAll('.verse-span.verse-popover-active').forEach(el => el.classList.remove('verse-popover-active'));
      const verseSpan = anchorEl.closest ? anchorEl.closest('.verse-span') : null;
      if (verseSpan) verseSpan.classList.add('verse-popover-active');
      activePopoverVerse = { chIdx: state.chapterIdx, vNum };

      const bookmarked = isVerseBookmarked(state.chapterIdx, vNum);
      document.getElementById('versePopoverLabel').textContent = `${ch.book} ${ch.chapter}:${vNum}`;
      const bmBtn = document.getElementById('versePopoverBookmarkBtn');
      const bmText = document.getElementById('versePopoverBookmarkText');
      const bmIcon = document.getElementById('versePopoverBookmarkIcon');
      bmText.textContent = bookmarked ? '已收藏' : '收藏';
      const curHl = (state.highlights && state.highlights[`${state.chapterIdx}:${vNum}`]) || null;
      pop.querySelectorAll('.hl-dot').forEach(dot => {
        dot.classList.toggle('active', dot.dataset.hlColor === curHl);
      });
      bmBtn.style.backgroundColor = bookmarked ? 'var(--accent)' : 'var(--bg-subtle)';
      bmBtn.style.color = bookmarked ? 'var(--on-accent)' : 'var(--text-main)';
      if (bmIcon) bmIcon.style.fill = bookmarked ? 'currentColor' : 'none';

      pop.classList.remove('hidden');
      document.body.classList.add('verse-popover-open');
      if (window.innerWidth < 640) {
        pop.classList.add('mobile-docked');
        pop.style.left = '';
        pop.style.top = '';
        if (window.lucide) lucide.createIcons();
        return;
      }
      pop.classList.remove('mobile-docked');
      const popRect = pop.getBoundingClientRect();
      let anchorX, anchorTop, anchorBottom;
      if (clickEvent && typeof clickEvent.clientX === 'number' && (clickEvent.clientX > 0 || clickEvent.clientY > 0)) {
        anchorX = clickEvent.clientX;
        anchorTop = clickEvent.clientY - 12;
        anchorBottom = clickEvent.clientY + 14;
      } else {
        const rect = anchorEl.getBoundingClientRect();
        anchorX = rect.left + rect.width / 2;
        anchorTop = rect.top;
        anchorBottom = rect.bottom;
      }
      let left = anchorX - popRect.width / 2;
      left = Math.max(12, Math.min(left, window.innerWidth - popRect.width - 12));
      let top = anchorTop - popRect.height - 10;
      if (top < 64) top = anchorBottom + 10;
      pop.style.left = `${Math.round(left)}px`;
      pop.style.top = `${Math.round(top)}px`;
      if (window.lucide) lucide.createIcons();
    }

    function toggleVerseBookmark(chIdx, vNum) {
      const key = `${chIdx}:${vNum}`;
      const pos = state.bookmarks.findIndex(b => bmKey(b) === key);
      const ch = chaptersData[chIdx];
      if (pos === -1) {
        state.bookmarks.unshift({ ch: chIdx, v: vNum });
        showToast(`已收藏書籤：${ch.book} ${ch.chapter}:${vNum}`);
      } else {
        state.bookmarks.splice(pos, 1);
        showToast(`已取消書籤：${ch.book} ${ch.chapter}:${vNum}`);
      }
      updateBookmarkButton();
      refreshVerseBookmarkVisuals();
      savePrefs();
    }

    function applyVisualPrefs() {
      if (state.theme !== 'joy' && state.theme !== 'dark-joy') state.theme = 'joy';
      document.documentElement.setAttribute('data-theme', state.theme);
      document.body.classList.toggle('hide-verses', !state.showVerses);
      document.body.classList.toggle('hide-notes', !state.showNotes);
      document.body.classList.toggle('pause-motion', !state.showMotion);
      document.body.classList.toggle('layout-verse', state.layout === 'verse');

      if (!['sm', 'md', 'lg', 'xl'].includes(state.size)) state.size = 'md';
      document.documentElement.setAttribute('data-size', state.size);
      const container = document.getElementById('scriptureContainer');
      container.classList.remove('reading-sm', 'reading-md', 'reading-lg', 'reading-xl');
      container.classList.add('reading-' + state.size);

      const motionEl = document.getElementById('toggleMotion');
      if (motionEl) motionEl.checked = state.showMotion;
      document.getElementById('toggleVerses').checked = state.showVerses;
      document.getElementById('toggleNotes').checked = state.showNotes;

      document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.setTheme === state.theme);
      });
      document.querySelectorAll('.layout-btn').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.setLayout === state.layout);
      });

      const qLabel = document.getElementById('quickThemeLabel');
      const qDot = document.getElementById('quickThemeDot');
      if (qLabel && qDot) {
        if (state.theme === 'dark-joy') {
          qLabel.textContent = '黑色莊嚴';
          qDot.style.background = 'linear-gradient(135deg, #1b1e2e 15%, #f2ad63 62%, #f095ad 100%)';
        } else {
          qLabel.textContent = '暖陽晨光';
          qDot.style.background = 'linear-gradient(135deg, #f0c28c, #e69d85, #f5e6d3)';
        }
      }

      document.querySelectorAll('.size-btn').forEach(btn => {
        const active = btn.dataset.setSize === state.size;
        btn.style.backgroundColor = active ? 'var(--accent)' : 'transparent';
        btn.style.color = active ? 'var(--on-accent)' : 'var(--text-main)';
      });

      document.getElementById('bgContent').classList.toggle('hidden', !state.bgExpanded);
      document.getElementById('toggleBgLabel').textContent = state.bgExpanded ? '收合' : '展開';
      document.getElementById('toggleBgBtn').setAttribute('aria-expanded', String(state.bgExpanded));

      if (window._ambientEngine) window._ambientEngine.setTheme(state.theme, state.showMotion);
      syncScribalScrollHints();
    }

    // === Left Sideview Accordion Rendering with Testament Tabs & Categories ===
    function renderTocModal(scrollToExpanded = false) {
      const ch = currentChapter();
      const pct = ((chaptersData.length / 1189) * 100).toFixed(chaptersData.length === 1189 ? 0 : 2);
      document.getElementById('tocProgressText').textContent = `全書進度：${chaptersData.length} / 1,189 章（${pct}%）· 共 ${booksSummary.length} 卷`;
      document.getElementById('tocBookmarkCount').textContent = String(state.bookmarks.length);

      document.querySelectorAll('.toc-tab-btn').forEach(btn => {
        const active = btn.dataset.testament === state.tocTestament;
        btn.style.backgroundColor = active ? 'var(--accent)' : 'var(--bg-subtle)';
        btn.style.color = active ? 'var(--on-accent)' : 'var(--text-main)';
      });

      const acc = document.getElementById('tocBooksAccordion');
      const filterInput = document.getElementById('tocBookFilter');
      if (filterInput) {
        filterInput.placeholder = state.tocTestament === 'scribal'
          ? '篩選古卷版面（例如：海之歌、磚砌、離合詩）...'
          : '快速篩選書卷（例如：詩篇、約翰）...';
      }

      if (state.tocTestament === 'scribal') {
        const q = (state.tocFilter || '').trim().toLowerCase();
        const filtered = SCRIBAL_CHAPTERS.filter(item =>
          !q ||
          item.book.toLowerCase().includes(q) ||
          item.abbr.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          `${item.book}${item.chapter}`.toLowerCase().includes(q)
        );
        const bannerHtml = `<div class="px-2.5 py-2 rounded-xl text-[11px] leading-relaxed" style="background-color: var(--bg-subtle); color: var(--text-muted);">共 13 處經典經段（${SCRIBAL_CHAPTERS.length} 章、50 段落）保留馬所拉古卷抄寫體例與詩體結構，點擊直達該章專屬版面。</div>`;
        if (filtered.length === 0) {
          acc.innerHTML = bannerHtml + `<div class="text-xs text-center py-8" style="color: var(--text-muted);">找不到符合「${escapeHtml(state.tocFilter)}」的古卷版面</div>`;
        } else {
          acc.innerHTML = bannerHtml + filtered.map(item => {
            const isCurr = item.chIdx === state.chapterIdx;
            return `
              <button type="button" data-scribal-ch="${item.chIdx}" class="scribal-dir-card${isCurr ? ' is-current' : ''}">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-sm truncate" style="color: ${isCurr ? 'var(--accent)' : 'var(--text-main)'};">${item.book} ${item.chapter}:${item.range}</span>
                  <span class="scribal-dir-badge">${item.badge}</span>
                </div>
                <div class="flex items-center justify-between gap-2 mt-1">
                  <span class="text-xs font-medium truncate" style="color: var(--text-main);">${item.name}</span>
                  <span class="scribal-hebrew text-[11px] shrink-0" dir="rtl" style="color: var(--hebrew-color);">${item.hebrew}</span>
                </div>
                <p class="text-[0.72rem] leading-relaxed mt-1" style="color: var(--text-muted);">${item.desc}</p>
              </button>
            `;
          }).join('');
        }
      } else if (state.tocTestament === 'bookmarks') {
        if (state.bookmarks.length === 0) {
          acc.innerHTML = `<div class="text-xs text-center py-10 px-4 leading-relaxed" style="color: var(--text-muted);">尚未收藏任何書籤。<br/>點擊任一「節號」可收藏單節經文，或點擊上方書籤圖示收藏整章（如詩篇 23:1、約翰福音 3:16）。</div>`;
        } else {
          acc.innerHTML = state.bookmarks.map(b => {
            const c = chaptersData[b.ch];
            if (!c) return '';
            const key = bmKey(b);
            const isCurr = b.ch === state.chapterIdx;
            if (b.v) {
              const vObj = findVerseInChapter(c, b.v);
              const preview = vObj ? vObj.plain : (c.bgSub || c.title);
              return `
                <div class="rounded-2xl border p-3 flex items-start justify-between gap-2" style="background-color: var(--bg-card-solid); border-color: ${isCurr ? 'var(--accent)' : 'var(--border-line)'};">
                  <button type="button" data-toc-ch="${b.ch}" data-toc-verse="${b.v}" class="text-left flex-1 min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span class="font-semibold text-sm truncate" style="color: ${isCurr ? 'var(--accent)' : 'var(--text-main)'};">${c.book} ${c.chapter}:${b.v}</span>
                      <span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold shrink-0" style="background-color: var(--accent-soft); color: var(--accent);">單節</span>
                    </div>
                    <div class="text-[0.74rem] leading-relaxed line-clamp-2 mt-1" style="color: var(--text-muted);">${preview}</div>
                  </button>
                  <button type="button" data-remove-bm="${key}" aria-label="移除書籤" class="p-1.5 rounded-lg subtle-surface hover:opacity-80 transition shrink-0">
                    <i data-lucide="x" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              `;
            }
            return `
              <div class="rounded-2xl border p-3 flex items-center justify-between gap-2" style="background-color: var(--bg-card-solid); border-color: ${isCurr ? 'var(--accent)' : 'var(--border-line)'};">
                <button type="button" data-toc-ch="${b.ch}" class="text-left flex-1 min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-semibold text-sm truncate" style="color: ${isCurr ? 'var(--accent)' : 'var(--text-main)'};">${c.book} 第 ${c.chapter} 章</span>
                    <span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold shrink-0" style="background-color: var(--bg-subtle); color: var(--text-muted);">整章</span>
                  </div>
                  <div class="text-[0.72rem] truncate mt-0.5" style="color: var(--text-muted);">${c.bgSub || c.title}</div>
                </button>
                <button type="button" data-remove-bm="${key}" aria-label="移除書籤" class="p-1.5 rounded-lg subtle-surface hover:opacity-80 transition shrink-0">
                  <i data-lucide="x" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            `;
          }).join('');
        }
      } else {
        const q = (state.tocFilter || '').trim().toLowerCase();
        const renderBookCard = (b) => {
          const isExpanded = b.name === state.tocExpandedBook;
          const isCurrentBook = b.name === ch.book;
          const countLabel = b.total ? `${b.indices.length}/${b.total}` : `${b.indices.length}章`;
          const chaptersHtml = isExpanded
            ? `<div class="px-2.5 pb-2.5 pt-1.5 grid grid-cols-6 gap-1.5 border-t" style="border-color: var(--border-line);">
                ${b.indices.map(idx => {
                  const c = chaptersData[idx];
                  const isCurr = idx === state.chapterIdx;
                  const scItem = scribalChapterByIdx.get(idx);
                  const scCls = scItem ? ` toc-ch-has-scribal${isCurr ? ' toc-ch-is-curr' : ''}` : '';
                  const scTitle = scItem ? ` title="含古卷專屬版面：${scItem.name}（${scItem.badge}）"` : '';
                  return `<button type="button" data-toc-ch="${idx}"${scTitle} class="py-1.5 rounded-lg text-center text-xs font-semibold transition hover:opacity-85${scCls}" style="background-color: ${isCurr ? 'var(--accent)' : 'var(--bg-card-solid)'}; color: ${isCurr ? 'var(--on-accent)' : 'var(--text-main)'}; border: 1px solid ${isCurr ? 'var(--accent)' : 'var(--border-line)'};">${c.chapter}</button>`;
                }).join('')}
              </div>`
            : '';

          return `
            <div class="rounded-2xl overflow-hidden border transition ${isExpanded ? 'book-expanded' : ''}" data-book-row="${b.name}" style="background-color: ${isExpanded ? 'var(--bg-subtle)' : 'var(--bg-card-solid)'}; border-color: ${isCurrentBook ? 'var(--accent)' : 'var(--border-line)'};">
              <button type="button" data-toc-book="${b.name}" aria-expanded="${isExpanded}" class="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition hover:opacity-85">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color: ${isCurrentBook ? 'var(--accent)' : 'transparent'};"></span>
                  <span class="font-semibold text-sm truncate" style="color: ${isCurrentBook ? 'var(--accent)' : 'var(--text-main)'};">${b.name}</span>
                  <span class="text-[0.72rem] px-1.5 py-0.5 rounded-md opacity-80 shrink-0" style="background-color: var(--bg-drawer); color: var(--text-muted);">${countLabel}</span>
                </div>
                <i data-lucide="chevron-down" class="book-chevron w-4 h-4 opacity-60 shrink-0"></i>
              </button>
              ${chaptersHtml}
            </div>
          `;
        };

        let html = '';
        let matchCount = 0;
        for (const sec of BOOK_SECTIONS) {
          if (state.tocTestament !== 'all' && sec.testament !== state.tocTestament) continue;
          const secBooks = sec.books
            .map(name => bookSummaryMap.get(name))
            .filter(b => b && (!q || b.name.toLowerCase().includes(q) || b.abbr.toLowerCase().includes(q)));
          if (secBooks.length === 0) continue;
          matchCount += secBooks.length;
          html += `<div class="pt-2 pb-1 px-1 text-[0.72rem] font-bold tracking-wider uppercase" style="color: var(--text-muted);">${sec.label}</div>`;
          html += secBooks.map(renderBookCard).join('');
        }

        acc.innerHTML = matchCount === 0
          ? `<div class="text-xs text-center py-8" style="color: var(--text-muted);">找不到符合「${escapeHtml(state.tocFilter)}」的書卷</div>`
          : html;
      }

      if (window.lucide) lucide.createIcons();

      if (scrollToExpanded && state.tocTestament === 'scribal') {
        requestAnimationFrame(() => {
          const curCard = acc.querySelector('.scribal-dir-card.is-current');
          if (curCard) curCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      } else if (scrollToExpanded && state.tocTestament !== 'bookmarks') {
        const targetRowBook = state.tocExpandedBook || ch.book;
        if (targetRowBook) {
          requestAnimationFrame(() => {
            const row = acc.querySelector(`[data-book-row="${CSS.escape(targetRowBook)}"]`);
            if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
        }
      }
    }

    function renderScribalDirectory() {
      const grid = document.getElementById('scribalDirectoryGrid');
      if (!grid) return;
      grid.innerHTML = SCRIBAL_CHAPTERS.map(item => {
        const isCurr = item.chIdx === state.chapterIdx;
        return `
          <button type="button" data-scribal-ch="${item.chIdx}" class="scribal-dir-card${isCurr ? ' is-current' : ''}">
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold text-sm truncate" style="color: ${isCurr ? 'var(--accent)' : 'var(--text-main)'};">${item.book} ${item.chapter}:${item.range}</span>
              <span class="scribal-dir-badge">${item.badge}</span>
            </div>
            <div class="flex items-center justify-between gap-2 mt-1">
              <span class="text-xs font-medium truncate" style="color: var(--text-main);">${item.name}</span>
              <span class="scribal-hebrew text-[11px] shrink-0" dir="rtl" style="color: var(--hebrew-color);">${item.hebrew}</span>
            </div>
            <p class="text-[0.72rem] leading-snug mt-1 line-clamp-2" style="color: var(--text-muted);">${item.desc}</p>
          </button>
        `;
      }).join('');
    }

    function jumpToScribalChapter(chIdx) {
      const item = scribalChapterByIdx.get(chIdx);
      if (!item) return;
      state.chapterIdx = item.chIdx;
      closeTocDrawer();
      renderChapter(!item.focusSec && !item.focusVerse, {
        verse: item.focusVerse || null,
        sectionId: item.focusSec || null,
        forceScribal: true
      });
    }

    function openTocDrawer(expandBookName, initialTab = null) {
      closeNoteSheet();
      state.tocExpandedBook = expandBookName || null;
      if (initialTab) {
        state.tocTestament = initialTab;
      } else if (state.tocTestament === 'bookmarks' || state.tocTestament === 'scribal') {
        state.tocTestament = 'all';
      }
      state.tocFilter = '';
      document.getElementById('tocBookFilter').value = '';
      renderTocModal(true);
      document.getElementById('tocModal').classList.remove('drawer-closed');
      document.body.style.overflow = 'hidden';
    }

    function closeTocDrawer() {
      document.getElementById('tocModal').classList.add('drawer-closed');
      document.body.style.overflow = '';
    }

    
    // === Floating Top-Right Chapter Section Navigator ===
    function closeSectionNav() {
      const menu = document.getElementById('sectionNavMenu');
      const fab = document.getElementById('sectionNavFab');
      if (menu) menu.classList.add('nav-menu-closed');
      if (fab) fab.setAttribute('aria-expanded', 'false');
    }

    function highlightActiveSectionInNav() {
      const list = document.getElementById('sectionNavList');
      if (!list) return;
      const items = Array.from(list.querySelectorAll('[data-sec-jump]'));
      let currentId = items.length ? items[0].dataset.secJump : null;
      const offset = 130;
      for (const btn of items) {
        const el = document.getElementById(btn.dataset.secJump);
        if (el && el.getBoundingClientRect().top <= offset) {
          currentId = btn.dataset.secJump;
        }
      }
      items.forEach(btn => {
        btn.classList.toggle('active-sec', btn.dataset.secJump === currentId);
      });
    }

    function renderSectionNav() {
      const ch = currentChapter();
      const tag = document.getElementById('sectionNavChapterTag');
      const list = document.getElementById('sectionNavList');
      if (!list) return;
      if (tag) tag.textContent = `${ch.book} 第 ${ch.chapter} 章`;

      const rows = [
        `<button type="button" data-sec-jump="section-background" class="section-nav-item"><span class="text-[11px] font-mono opacity-60 mt-0.5 shrink-0">導讀</span><span class="flex-1">背景導讀</span></button>`,
        ...ch.sections.map((s, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          return `<button type="button" data-sec-jump="${s.id}" class="section-nav-item"><span class="text-[11px] font-mono opacity-60 mt-0.5 shrink-0">${num}</span><span class="flex-1">${s.label}</span></button>`;
        }),
        `<div class="my-1.5 border-t" style="border-color: var(--border-line);"></div>`,
        `<button type="button" data-sec-jump="section-glossary" class="section-nav-item"><span class="text-[11px] font-mono opacity-60 mt-0.5 shrink-0">註釋</span><span class="flex-1">本章原文註釋總覽（${ch.notes.length} 則）</span></button>`,
        `<button type="button" data-sec-jump="section-scribal-directory" class="section-nav-item"><span class="text-[11px] font-mono opacity-60 mt-0.5 shrink-0">古卷</span><span class="flex-1">古卷專屬版面一覽（${SCRIBAL_CHAPTERS.length} 章）</span></button>`
      ];
      list.innerHTML = rows.join('');
      closeSectionNav();
    }

    (function bindSectionNavEvents() {
      const wrap = document.getElementById('sectionNavWrap');
      const fab = document.getElementById('sectionNavFab');
      const menu = document.getElementById('sectionNavMenu');
      const list = document.getElementById('sectionNavList');
      if (!wrap || !fab || !menu || !list) return;

      fab.addEventListener('click', (e) => {
        e.stopPropagation();
        const isClosed = menu.classList.contains('nav-menu-closed');
        if (isClosed) {
          const sp = document.getElementById('settingsPanel');
          const sb = document.getElementById('settingsBtn');
          if (sp && !sp.classList.contains('hidden')) {
            sp.classList.add('hidden');
            if (sb) sb.setAttribute('aria-expanded', 'false');
            syncFloatingTop();
          }
          highlightActiveSectionInNav();
          menu.classList.remove('nav-menu-closed');
          fab.setAttribute('aria-expanded', 'true');
        } else {
          closeSectionNav();
        }
      });

      list.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sec-jump]');
        if (!btn) return;
        const target = document.getElementById(btn.dataset.secJump);
        closeSectionNav();
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      document.addEventListener('click', (e) => {
        if (!wrap.contains(e.target)) closeSectionNav();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeSectionNav();
      });
    })();
    // === End Floating Top-Right Chapter Section Navigator ===


    // === Masoretic Scribal Layout Renderer (Desktop & Mobile) ===
    const scribalPlainOverride = new Set();

    function splitVerseHtmlSafe(html, targetParts) {
      // Tokenize HTML tags vs plain text so we NEVER split inside <span class="note-trigger">...</span>
      const tokens = [];
      let i = 0;
      while (i < html.length) {
        if (html[i] === '<') {
          const end = html.indexOf('>', i);
          if (end === -1) { tokens.push({ type: 'text', val: html.slice(i) }); break; }
          const tag = html.slice(i, end + 1);
          tokens.push({ type: 'tag', val: tag });
          i = end + 1;
        } else {
          const nextTag = html.indexOf('<', i);
          const text = nextTag === -1 ? html.slice(i) : html.slice(i, nextTag);
          tokens.push({ type: 'text', val: text });
          i = nextTag === -1 ? html.length : nextTag;
        }
      }

      function collectChunks(punctChars, allowEmDash) {
        let depth = 0;
        const chunks = [];
        let cur = '';
        for (const tk of tokens) {
          if (tk.type === 'tag') {
            if (/^<span\b/i.test(tk.val)) depth++;
            else if (/^<\/span>/i.test(tk.val)) depth = Math.max(0, depth - 1);
            cur += tk.val;
          } else if (depth > 0) {
            cur += tk.val;
          } else {
            let buf = '';
            for (let k = 0; k < tk.val.length; k++) {
              const ch = tk.val[k];
              if (allowEmDash && ch === '—' && tk.val[k + 1] === '—') {
                buf += '——';
                k++;
                cur += buf;
                buf = '';
                if (cur.replace(/<[^>]+>/g, '').trim().length >= 3) {
                  chunks.push(cur.trim());
                  cur = '';
                }
                continue;
              }
              buf += ch;
              if (punctChars.includes(ch)) {
                // Include trailing closing quote if immediately following
                if (k + 1 < tk.val.length && '」』”）'.includes(tk.val[k + 1])) {
                  buf += tk.val[++k];
                }
                cur += buf;
                buf = '';
                if (cur.replace(/<[^>]+>/g, '').trim().length >= 3) {
                  chunks.push(cur.trim());
                  cur = '';
                }
              }
            }
            cur += buf;
          }
        }
        if (cur.replace(/<[^>]+>/g, '').trim()) {
          chunks.push(cur.trim());
        } else if (cur && chunks.length) {
          chunks[chunks.length - 1] += cur;
        }
        return chunks;
      }

      // Primary break points on main Chinese clause punctuation; fallback to em-dash / enumeration comma if needed
      let chunks = collectChunks('；！？。，：', false);
      if (chunks.length < 2) {
        chunks = collectChunks('；！？。，：、', true);
      }

      if (chunks.length <= 1) return [html];
      if (chunks.length <= targetParts) return chunks;

      // Merge chunks evenly into targetParts groups by visible character length
      const lens = chunks.map(c => c.replace(/<[^>]+>/g, '').length);
      const total = lens.reduce((a, b) => a + b, 0);
      const out = [];
      let acc = '';
      let accLen = 0;
      for (let idx = 0; idx < chunks.length; idx++) {
        acc += chunks[idx];
        accLen += lens[idx];
        const remainingParts = targetParts - out.length - 1;
        const remainingChunks = chunks.length - idx - 1;
        if (remainingParts > 0 && (accLen >= total / targetParts * 0.85 || remainingChunks <= remainingParts)) {
          out.push(acc);
          acc = '';
          accLen = 0;
        }
      }
      if (acc) {
        if (out.length < targetParts) out.push(acc);
        else out[out.length - 1] += acc;
      }
      return out;
    }

    function renderVerseSpan(v, customInner) {
      const inner = (customInner !== undefined ? customInner : (v.html || v.plain))
        .replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
      const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
      const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
      const hlCls = hlColor ? ` hl-${hlColor}` : '';
      return `<span id="verse-${v.num}" class="verse-span${bmCls}${hlCls}"><sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>${inner}</span>`;
    }

    function renderScribalHeader(sec, meta, isPlain) {
      return `
        <div class="scribal-header">
          <div class="scribal-badge-group">
            <div class="scribal-badge-title">
              <span>📜 古卷抄寫版面｜${meta.title}</span>
              <span class="scribal-hebrew">${meta.hebrew}</span>
            </div>
            <div class="scribal-desc">${meta.desc}</div>
          </div>
          <button type="button" class="scribal-toggle-btn" data-toggle-scribal="${sec.id}">
            ${isPlain ? '切換為古卷版面' : '切換為一般排版'}
          </button>
        </div>
      `;
    }

    function wrapScribalFullScroll(innerHtml, label) {
      return `
        <div class="scribal-scroll-wrap">
          <div class="scribal-scroll-hint" aria-hidden="true">↔ 左右滑動檢視原典${label}全幅版面</div>
          <div class="scribal-scroll-viewport">${innerHtml}</div>
        </div>
      `;
    }

    function syncScribalScrollHints() {
      document.querySelectorAll('#scriptureContainer .scribal-scroll-wrap').forEach(wrap => {
        const vp = wrap.querySelector('.scribal-scroll-viewport');
        if (!vp) return;
        wrap.classList.toggle('is-scrollable', vp.scrollWidth > vp.clientWidth + 2);
      });
    }

    function renderScribalBody(sec, meta) {
      const type = meta.type;
      if (type === 'brick-wall') {
        const rowsHtml = sec.verses.map((v, idx) => {
          const isThree = idx % 2 === 0;
          const rawInner = (v.html || v.plain).replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
          const parts = splitVerseHtmlSafe(rawInner, isThree ? 3 : 2);
          const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
          const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
          const hlCls = hlColor ? ` hl-${hlColor}` : '';
          const sup = `<sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>`;

          if (isThree && parts[2]) {
            return `<div id="verse-${v.num}" class="verse-span scribal-brick-row is-three${bmCls}${hlCls}"><div class="scribal-brick">${sup}${parts[0]}</div><div class="scribal-brick">${parts[1]}</div><div class="scribal-brick">${parts[2]}</div></div>`;
          }
          const p0 = parts[0] || '';
          const p1 = parts.slice(1).join('');
          if (!p1) {
            return `<div id="verse-${v.num}" class="verse-span scribal-brick-row is-single${bmCls}${hlCls}"><div class="scribal-brick">${sup}${p0}</div></div>`;
          }
          return `<div id="verse-${v.num}" class="verse-span scribal-brick-row is-two${bmCls}${hlCls}"><div class="scribal-brick">${sup}${p0}</div><div class="scribal-sea-gap" aria-hidden="true"></div><div class="scribal-brick">${p1}</div></div>`;
        }).join('');
        return wrapScribalFullScroll(`<div class="scribal-brick-wall font-reading">${rowsHtml}</div>`, '三欄磚砌');
      }

      if (type === 'two-columns') {
        const rowsHtml = sec.verses.map(v => {
          const rawInner = (v.html || v.plain).replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
          const parts = splitVerseHtmlSafe(rawInner, 2);
          const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
          const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
          const hlCls = hlColor ? ` hl-${hlColor}` : '';
          const sup = `<sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>`;
          const rightPart = parts.slice(1).join('');
          if (!rightPart) {
            return `<div id="verse-${v.num}" class="verse-span scribal-pillar-row is-single${bmCls}${hlCls}"><div class="scribal-pillar-cell is-left">${sup}${parts[0] || ''}</div></div>`;
          }
          return `<div id="verse-${v.num}" class="verse-span scribal-pillar-row${bmCls}${hlCls}"><div class="scribal-pillar-cell is-left">${sup}${parts[0] || ''}</div><div class="scribal-pillar-divider" aria-hidden="true"></div><div class="scribal-pillar-cell is-right">${rightPart}</div></div>`;
        }).join('');
        return wrapScribalFullScroll(`<div class="scribal-two-cols font-reading">${rowsHtml}</div>`, '雙柱對仗');
      }

      if (type === 'king-list' || type === 'haman-sons') {
        const rStart = meta.rangeStart || 1;
        const rEnd = meta.rangeEnd || 999;
        const before = sec.verses.filter(v => v.num < rStart);
        const target = sec.verses.filter(v => v.num >= rStart && v.num <= rEnd);
        const after = sec.verses.filter(v => v.num > rEnd);

        const parts = [];
        if (before.length) {
          parts.push(`<p class="verse-list text-left mb-3">${before.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        }

        const ledgerRows = [];
        if (type === 'king-list') {
          for (const v of target) {
            const rawInner = (v.html || v.plain).replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
            const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
            const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
            const hlCls = hlColor ? ` hl-${hlColor}` : '';
            const sup = `<sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>`;
            // Split each king entry ("耶利哥王，一位；伯特利旁邊的艾城王，一位；")
            const items = rawInner.split(/[；。]/).map(s => s.trim()).filter(Boolean);
            const subRows = items.map((item, idx) => {
              const mOne = item.match(/^(.*?)[，,]\s*(一位|共計.*)$/);
              const left = mOne ? mOne[1] : item;
              const right = mOne ? mOne[2] : '一位';
              return `<div class="scribal-ledger-row"><span>${idx === 0 ? sup : ''}${left}</span><span class="scribal-ledger-tag">${right}</span></div>`;
            }).join('');
            ledgerRows.push(`<div id="verse-${v.num}" class="verse-span${bmCls}${hlCls}">${subRows}</div>`);
          }
          parts.push(`<div class="scribal-ledger font-reading">${ledgerRows.join('')}<div class="scribal-ledger-footer">約旦河西擊敗諸王合計三十一位</div></div>`);
        } else {
          // haman-sons (Esther 9:7-9)
          for (const v of target) {
            const rawInner = (v.html || v.plain).replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
            const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
            const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
            const hlCls = hlColor ? ` hl-${hlColor}` : '';
            const sup = `<sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>`;
            const cleaned = rawInner.replace(/^並且處決了/, '').replace(/——$/, '');
            const names = cleaned.split(/[、和]/).map(s => s.trim()).filter(Boolean);
            const subRows = names.map((nm, idx) =>
              `<div class="scribal-ledger-row"><span>${idx === 0 ? sup : ''}${nm}</span><span class="scribal-ledger-tag">與（וְאֵת）</span></div>`
            ).join('');
            ledgerRows.push(`<div id="verse-${v.num}" class="verse-span${bmCls}${hlCls}">${subRows}</div>`);
          }
          parts.push(`<div class="scribal-ledger font-reading">${ledgerRows.join('')}<div class="scribal-ledger-footer">哈曼十子名錄（傳統於普珥節一口氣誦讀）</div></div>`);
        }

        if (after.length) {
          parts.push(`<p class="verse-list text-left mt-3">${after.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        }
        return parts.join('');
      }

      if (type === 'inverted-nun') {
        const rStart = meta.rangeStart || 35;
        const rEnd = meta.rangeEnd || 36;
        const before = sec.verses.filter(v => v.num < rStart);
        const target = sec.verses.filter(v => v.num >= rStart && v.num <= rEnd);
        const after = sec.verses.filter(v => v.num > rEnd);
        const parts = [];
        if (before.length) parts.push(`<p class="verse-list text-left mb-3">${before.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        parts.push(`<div class="scribal-nun-scroll font-reading"><div class="scribal-nun-marker is-top" aria-label="Inverted Nun opening"><span>׆</span><span class="scribal-nun-label">約櫃起行之歌</span></div><p class="verse-list text-left">${target.map(v => renderVerseSpan(v)).join(' ')}</p><div class="scribal-nun-marker is-bottom" aria-label="Inverted Nun closing"><span class="scribal-nun-label">倒置努恩括號</span><span>׆</span></div></div>`);
        if (after.length) parts.push(`<p class="verse-list text-left mt-3">${after.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        return parts.join('');
      }

      if (type === 'priestly-blessing') {
        const rStart = meta.rangeStart || 24;
        const rEnd = meta.rangeEnd || 26;
        const before = sec.verses.filter(v => v.num < rStart);
        const target = sec.verses.filter(v => v.num >= rStart && v.num <= rEnd);
        const after = sec.verses.filter(v => v.num > rEnd);
        const parts = [];
        if (before.length) parts.push(`<p class="verse-list text-left mb-2">${before.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        const lines = target.map((v, idx) => `<div class="scribal-pyramid-line tier-${Math.min(idx + 1, 3)}">${renderVerseSpan(v)}</div>`).join('');
        parts.push(`<div class="scribal-pyramid font-reading">${lines}</div>`);
        if (after.length) parts.push(`<p class="verse-list text-left mt-2">${after.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        return parts.join('');
      }

      if (type === 'litany-refrain') {
        const rows = sec.verses.map(v => {
          const rawInner = (v.html || v.plain).replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
          const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
          const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
          const hlCls = hlColor ? ` hl-${hlColor}` : '';
          const sup = `<sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>`;
          const splitIdx = rawInner.lastIndexOf('——');
          const callPart = splitIdx !== -1 ? rawInner.slice(0, splitIdx) : rawInner;
          const refPart = splitIdx !== -1 ? rawInner.slice(splitIdx + 2) : '';
          return `<div id="verse-${v.num}" class="verse-span scribal-litany-row${bmCls}${hlCls}"><div>${sup}${callPart}</div><div class="scribal-litany-refrain">${refPart}</div></div>`;
        }).join('');
        return wrapScribalFullScroll(`<div class="scribal-litany font-reading">${rows}</div>`, '雙欄對唱');
      }

      if (type === 'time-poem') {
        const rStart = meta.rangeStart || 2;
        const rEnd = meta.rangeEnd || 8;
        const before = sec.verses.filter(v => v.num < rStart);
        const target = sec.verses.filter(v => v.num >= rStart && v.num <= rEnd);
        const after = sec.verses.filter(v => v.num > rEnd);
        const parts = [];
        if (before.length) parts.push(`<p class="verse-list text-left mb-3">${before.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        const rows = [];
        for (const v of target) {
          const rawInner = (v.html || v.plain).replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
          const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
          const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
          const hlCls = hlColor ? ` hl-${hlColor}` : '';
          const sup = `<sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>`;
          const pairs = rawInner.split('；').map(s => s.replace(/。$/, '').trim()).filter(Boolean);
          const pairHtml = pairs.map((pr, idx) => {
            const sides = pr.split('，');
            const left = sides[0] || pr;
            const right = sides.slice(1).join('，') || '';
            return `<div class="scribal-time-pair"><div>${idx === 0 ? sup : ''}${left}</div><div class="scribal-time-sep" aria-hidden="true"></div><div>${right}</div></div>`;
          }).join('');
          rows.push(`<div id="verse-${v.num}" class="verse-span${bmCls}${hlCls}">${pairHtml}</div>`);
        }
        parts.push(wrapScribalFullScroll(`<div class="scribal-time-grid font-reading">${rows.join('')}</div>`, '雙欄對仗'));
        if (after.length) parts.push(`<p class="verse-list text-left mt-3">${after.map(v => renderVerseSpan(v)).join(' ')}</p>`);
        return parts.join('');
      }

      if (type === 'acrostic') {
        const letters = meta.letters || [];
        const startV = meta.startVerse || 1;
        const perL = meta.perLetter || 1;
        const stripBracket = !!meta.stripInlineBracket;
        const rows = sec.verses.map(v => {
          const relIdx = v.num - startV;
          const letterIdx = Math.floor(relIdx / perL);
          const isFirstOfLetter = relIdx >= 0 && (relIdx % perL === 0);
          const glyph = (letterIdx >= 0 && letterIdx < letters.length) ? letters[letterIdx] : '';
          const bmCls = isVerseBookmarked(state.chapterIdx, v.num) ? ' verse-bookmarked' : '';
          const hlColor = state.highlights && state.highlights[`${state.chapterIdx}:${v.num}`];
          const hlCls = hlColor ? ` hl-${hlColor}` : '';
          const sup = `<sup class="verse-num" tabindex="0" role="button" data-copy-verse="${v.num}" title="點擊收藏第 ${v.num} 節或複製經文">${v.num}</sup>`;
          let inner = (v.html || v.plain).replace(/class="note-trigger"/g, 'class="note-trigger" tabindex="0" role="button"');
          if (stripBracket) inner = inner.replace(/^【[א-ת]】\s*/, '');
          const glyphHtml = glyph
            ? `<div class="scribal-acrostic-glyph${isFirstOfLetter ? '' : ' is-cont'}" dir="rtl">${isFirstOfLetter ? glyph : '·'}</div>`
            : `<div class="scribal-acrostic-glyph is-cont">·</div>`;
          return `<div id="verse-${v.num}" class="verse-span scribal-acrostic-row${bmCls}${hlCls}">${glyphHtml}<div>${sup}${inner}</div></div>`;
        }).join('');
        return `<div class="scribal-acrostic font-reading">${rows}</div>`;
      }

      return `<p class="verse-list text-left">${sec.verses.map(v => renderVerseSpan(v)).join(' ')}</p>`;
    }

    let __renderSeq = 0;
    async function renderChapter(scrollTop = false, options = {}) {
      const { historyMode = 'push', verse = null, sectionId = null, forceScribal = false } = options;
      const seq = ++__renderSeq;
      closeNoteSheet();
      closeVersePopover();
      const ch = await ensureChapterLoaded(state.chapterIdx);
      if (seq !== __renderSeq || !ch) return;
      if (forceScribal) {
        ch.sections.forEach(s => { if (s.scribalLayout) scribalPlainOverride.delete(s.id); });
      }
      updateChapterContribLinks(ch);
      syncUrlForChapter(ch, historyMode, verse);
      updateDocumentMeta(ch);
      

      const isNTBook = getBookTestament(ch.book) === 'nt';
      const crestOtEl = document.getElementById('crestOT');
      const crestNtEl = document.getElementById('crestNT');
      if (crestOtEl && crestNtEl) {
        crestOtEl.style.display = isNTBook ? 'none' : 'block';
        crestNtEl.style.display = isNTBook ? 'block' : 'none';
      }
      const bgOtEl = document.getElementById('bgWatermarkOT');
      const bgNtEl = document.getElementById('bgWatermarkNT');
      if (bgOtEl && bgNtEl) {
        bgOtEl.classList.toggle('is-active', !isNTBook);
        bgNtEl.classList.toggle('is-active', isNTBook);
      }
      document.getElementById('navChapterLabel').textContent = `${ch.book} 第 ${ch.chapter} 章`;
      document.getElementById('heroBadge').textContent = ch.badge;

      const heroHeb = document.getElementById('heroHebrew');
      heroHeb.textContent = ch.hebrewTitle;
      heroHeb.setAttribute('dir', isRtlScript(ch.hebrewTitle) ? 'rtl' : 'ltr');

      document.getElementById('heroTitle').textContent = ch.title;
      document.getElementById('heroSubtitle').textContent = ch.subtitle;

      const bookBar = document.getElementById('bookSwitcherBar');
      if (!bookBar.dataset.built) {
        bookBar.innerHTML = booksSummary.map(b =>
          `<button type="button" data-switch-book="${b.name}" class="px-3 py-1 rounded-full text-xs font-semibold transition shrink-0" style="background-color: var(--bg-subtle); color: var(--text-muted);">${b.name} <span class="opacity-80">(${b.indices.length})</span></button>`
        ).join('');
        bookBar.dataset.built = '1';
      }
      const prevActivePill = bookBar.querySelector('[data-active-book="1"]');
      if (prevActivePill && prevActivePill.dataset.switchBook !== ch.book) {
        prevActivePill.removeAttribute('data-active-book');
        prevActivePill.style.backgroundColor = 'var(--bg-subtle)';
        prevActivePill.style.color = 'var(--text-muted)';
      }
      const curActivePill = bookBar.querySelector(`[data-switch-book="${CSS.escape(ch.book)}"]`);
      if (curActivePill) {
        curActivePill.setAttribute('data-active-book', '1');
        curActivePill.style.backgroundColor = 'var(--accent)';
        curActivePill.style.color = 'var(--on-accent)';
      }

      requestAnimationFrame(() => {
        const activePill = bookBar.querySelector(`[data-switch-book="${CSS.escape(ch.book)}"]`);
        if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });

      document.getElementById('bgCardTitle').textContent = ch.bgTitle;
      document.getElementById('bgCardSub').textContent = ch.bgSub;
      if (!ch.bgTabs.some(t => t.id === state.bgTabId)) {
        state.bgTabId = ch.bgTabs[0].id;
      }
      renderBgTabs();

      const container = document.getElementById('scriptureContainer');
      container.innerHTML = ch.sections.map(sec => {
        const meta = sec.scribalLayout;
        const isPlain = !meta || scribalPlainOverride.has(sec.id);
        const bodyHtml = isPlain
          ? `<p class="verse-list text-left">${sec.verses.map(v => renderVerseSpan(v)).join(' ')}</p>`
          : renderScribalBody(sec, meta);
        const headerHtml = meta ? renderScribalHeader(sec, meta, isPlain) : '';
        return `
          <section id="${sec.id}" class="scroll-mt-20">
            <div class="font-sans text-xs font-semibold tracking-wider uppercase mb-3 flex items-center gap-2" style="color: var(--accent);">
              <span class="w-1.5 h-1.5 rounded-full inline-block" style="background-color: var(--accent);"></span>
              <span>${sec.label}</span>
            </div>
            ${headerHtml}
            ${bodyHtml}
          </section>
        `;
      }).join('');
      container.querySelectorAll('[data-toggle-scribal]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.toggleScribal;
          if (scribalPlainOverride.has(sid)) scribalPlainOverride.delete(sid);
          else scribalPlainOverride.add(sid);
          renderChapter(false, { historyMode: 'none' });
        });
      });
      syncScribalScrollHints();
      requestAnimationFrame(syncScribalScrollHints);

      const prevBtn = document.getElementById('prevChapterBtn');
      const nextBtn = document.getElementById('nextChapterBtn');
      prevBtn.disabled = state.chapterIdx === 0;
      nextBtn.disabled = state.chapterIdx === chaptersData.length - 1;

      if (state.chapterIdx > 0) {
        const prevCh = chaptersData[state.chapterIdx - 1];
        const prevTxt = prevCh.book !== ch.book ? `上一章：${prevCh.book} 第 ${prevCh.chapter} 章` : `上一章：第 ${prevCh.chapter} 章`;
        prevBtn.title = prevTxt;
        prevBtn.setAttribute('aria-label', prevTxt);
      } else {
        prevBtn.title = '已是最前章';
        prevBtn.setAttribute('aria-label', '已是最前章');
      }

      if (state.chapterIdx < chaptersData.length - 1) {
        const nextCh = chaptersData[state.chapterIdx + 1];
        const nextTxt = nextCh.book !== ch.book ? `下一章：${nextCh.book} 第 ${nextCh.chapter} 章` : `下一章：第 ${nextCh.chapter} 章`;
        nextBtn.title = nextTxt;
        nextBtn.setAttribute('aria-label', nextTxt);
      } else {
        nextBtn.title = '已是最後章';
        nextBtn.setAttribute('aria-label', '已是最後章');
      }

      document.getElementById('noteSearch').value = '';
      document.getElementById('glossaryCount').textContent = `共 ${ch.notes.length} 則關鍵原詞解析，可搜尋關鍵字或跳回對應經文`;
      renderGlossary('');

      renderTocModal(false);
      renderScribalDirectory();
      renderSectionNav();
      updateBookmarkButton();
      savePrefs();
      if (window.lucide) lucide.createIcons();
      updateScrollUI();
      if (sectionId) {
        requestAnimationFrame(() => {
          const secEl = document.getElementById(sectionId);
          if (secEl) secEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else if (verse) {
        focusVerseInView(verse);
      } else if (scrollTop) {
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    }

    function renderBgTabs() {
      const ch = currentChapter();
      const bar = document.getElementById('bgTabBar');
      if (ch.bgTabs.length <= 1) {
        bar.innerHTML = '';
        bar.classList.add('hidden');
      } else {
        bar.classList.remove('hidden');
        bar.innerHTML = ch.bgTabs.map(t => {
          const active = t.id === state.bgTabId;
          return `<button type="button" data-bg-tab="${t.id}" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition" style="background-color: ${active ? 'var(--accent)' : 'var(--bg-subtle)'}; color: ${active ? 'var(--on-accent)' : 'var(--text-main)'};">${t.label}</button>`;
        }).join('');
      }
      const activeTab = ch.bgTabs.find(t => t.id === state.bgTabId) || ch.bgTabs[0];
      document.getElementById('bgTabBody').innerHTML = activeTab.html;
    }

    function renderGlossary(filter = '') {
      const ch = currentChapter();
      const abbr = getBookAbbr(ch.book);
      const q = filter.trim().toLowerCase();
      const filtered = ch.notes.filter(n =>
        !q || n.title.toLowerCase().includes(q) || n.translit.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.hebrew.includes(q)
      );

      const list = document.getElementById('glossaryList');
      if (filtered.length === 0) {
        list.innerHTML = `<div class="text-sm py-6 text-center" style="color: var(--text-muted);">找不到符合「${escapeHtml(filter)}」的原文註釋</div>`;
        return;
      }

      list.innerHTML = filtered.map(n => {
        const dir = isRtlScript(n.hebrew) ? 'rtl' : 'ltr';
        return `
          <div class="card-surface rounded-2xl p-4">
            <div class="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-xs font-semibold px-2 py-0.5 rounded subtle-surface" style="color: var(--accent);">${abbr} ${n.verse}</span>
                  <span class="font-bold text-sm">${n.title}</span>
                </div>
                <div class="flex items-baseline gap-2 mt-1 flex-wrap">
                  <span class="orig-lang-text text-xl font-semibold" dir="${dir}">${n.hebrew}</span>
                  <span class="text-xs italic" style="color: var(--text-muted);">${n.translit}</span>
                </div>
              </div>
              <button type="button" data-jump-verse="${n.verseNum}" class="jump-verse-btn text-xs px-2.5 py-1 rounded-lg subtle-surface hover:opacity-80 transition shrink-0 font-medium">
                回到第 ${n.verseNum} 節
              </button>
            </div>
            <p class="text-sm leading-relaxed mt-2.5" style="color: var(--text-muted);">${n.body}</p>
          </div>
        `;
      }).join('');
    }

    const noteSheetEl = document.getElementById('noteSheet');
    const noteSheetCardEl = document.getElementById('noteSheetCard');
    const sheetDragAreaEl = document.getElementById('sheetDragArea');
    const sheetBodyEl = document.getElementById('sheetBody');
    const backToTopBtn = document.getElementById('backToTopBtn');

    function ensureVerseVisibleAboveSheet(noteId, verseNum) {
      requestAnimationFrame(() => {
        const target = document.querySelector(`.note-trigger[data-note="${CSS.escape(noteId)}"]`) || document.getElementById('verse-' + verseNum);
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const sheetHeight = noteSheetCardEl.offsetHeight || 280;
        const safeBottom = window.innerHeight - sheetHeight - 32;
        if (rect.bottom > safeBottom || rect.top < 72) {
          const desiredTop = Math.max(88, Math.min(safeBottom - rect.height - 20, window.innerHeight * 0.28));
          window.scrollBy({ top: rect.top - desiredTop, behavior: 'smooth' });
        }
      });
    }

    function openNoteByIndex(idx, scrollToVerse = true) {
      const ch = currentChapter();
      const notes = ch.notes;
      if (idx < 0 || idx >= notes.length) return;
      state.activeNoteIndex = idx;
      const n = notes[idx];

      document.getElementById('sheetVerseTag').textContent = `${ch.book} ${n.verse}`;
      document.getElementById('sheetTitle').textContent = n.title;

      const sheetHeb = document.getElementById('sheetHebrew');
      sheetHeb.textContent = n.hebrew;
      sheetHeb.setAttribute('dir', isRtlScript(n.hebrew) ? 'rtl' : 'ltr');

      document.getElementById('sheetTranslit').textContent = n.translit;
      sheetBodyEl.textContent = n.body;
      sheetBodyEl.scrollTop = 0;
      document.getElementById('sheetCounter').textContent = `原文註釋 ${idx + 1} / ${notes.length}（可對照上方經文，點空白處或下滑關閉）`;

      document.getElementById('prevNoteBtn').disabled = idx === 0;
      document.getElementById('prevNoteBtn').style.opacity = idx === 0 ? '0.4' : '1';
      document.getElementById('nextNoteBtn').disabled = idx === notes.length - 1;
      document.getElementById('nextNoteBtn').style.opacity = idx === notes.length - 1 ? '0.4' : '1';

      document.querySelectorAll('.note-trigger').forEach(el => {
        el.classList.toggle('active-note', el.dataset.note === n.id);
      });

      document.body.classList.add('note-open');
      noteSheetEl.style.transform = '';
      noteSheetEl.style.opacity = '';
      noteSheetEl.classList.remove('sheet-dragging');
      noteSheetEl.classList.remove('sheet-hidden');
      backToTopBtn.classList.add('fab-hidden');

      updateNoteContribLinks(ch, n);
      if (scrollToVerse) ensureVerseVisibleAboveSheet(n.id, n.verseNum);
    }

    function closeNoteSheet() {
      if (state.activeNoteIndex === null && noteSheetEl.classList.contains('sheet-hidden')) return;
      state.activeNoteIndex = null;
      document.body.classList.remove('note-open');
      noteSheetEl.style.transform = '';
      noteSheetEl.style.opacity = '';
      noteSheetEl.classList.remove('sheet-dragging');
      noteSheetEl.classList.add('sheet-hidden');
      document.querySelectorAll('.note-trigger').forEach(el => el.classList.remove('active-note'));
      updateScrollUI();
    }

    // Click empty background outside noteSheet & note-triggers to dismiss smoothly
    document.addEventListener('click', (e) => {
      if (state.activeNoteIndex !== null) {
        if (!e.target.closest('#noteSheetCard') && !e.target.closest('.note-trigger') && !e.target.closest('#topHeader')) {
          closeNoteSheet();
        }
      }
    });

    // === Swipe-Down / Drag-Down to Dismiss Note Sheet ===
    (function setupSheetSwipeDismiss() {
      let dragging = false;
      let startY = 0;
      let startTime = 0;
      let currentDelta = 0;

      function onStart(clientY, target) {
        if (state.activeNoteIndex === null) return;
        if (target && target.closest('button')) return;
        const inDragArea = target && target.closest('#sheetDragArea');
        if (!inDragArea && sheetBodyEl.scrollTop > 0) return;
        dragging = true;
        startY = clientY;
        startTime = performance.now();
        currentDelta = 0;
        noteSheetEl.classList.add('sheet-dragging');
      }

      function onMove(clientY, preventFn) {
        if (!dragging) return;
        const delta = clientY - startY;
        if (delta > 0) {
          if (preventFn) preventFn();
          currentDelta = delta;
          noteSheetEl.style.transform = `translateY(${delta}px)`;
          noteSheetEl.style.opacity = String(Math.max(0.25, 1 - delta / 360));
        } else {
          currentDelta = 0;
          noteSheetEl.style.transform = `translateY(${Math.max(-12, delta * 0.14)}px)`;
          noteSheetEl.style.opacity = '1';
        }
      }

      function onEnd() {
        if (!dragging) return;
        dragging = false;
        noteSheetEl.classList.remove('sheet-dragging');
        const elapsed = Math.max(1, performance.now() - startTime);
        const velocity = currentDelta / elapsed;
        if (currentDelta > 70 || (currentDelta > 28 && velocity > 0.45)) {
          closeNoteSheet();
        } else {
          noteSheetEl.style.transform = '';
          noteSheetEl.style.opacity = '';
        }
      }

      sheetDragAreaEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return;
        onStart(e.clientY, e.target);
        if (dragging) sheetDragAreaEl.setPointerCapture(e.pointerId);
      });
      sheetDragAreaEl.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        onMove(e.clientY);
      });
      sheetDragAreaEl.addEventListener('pointerup', (e) => {
        if (e.pointerType === 'touch') return;
        onEnd();
      });
      sheetDragAreaEl.addEventListener('pointercancel', onEnd);

      noteSheetCardEl.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        onStart(e.touches[0].clientY, e.target);
      }, { passive: true });
      noteSheetCardEl.addEventListener('touchmove', (e) => {
        if (!dragging || e.touches.length !== 1) return;
        onMove(e.touches[0].clientY, () => { if (e.cancelable) e.preventDefault(); });
      }, { passive: false });
      noteSheetCardEl.addEventListener('touchend', onEnd, { passive: true });
      noteSheetCardEl.addEventListener('touchcancel', onEnd, { passive: true });
    })();

    function calcScriptureProgressPct() {
      const el = document.getElementById('scriptureContainer');
      if (!el) return 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const rect = el.getBoundingClientRect();
      const elTop = rect.top + scrollTop;
      const elBottom = elTop + el.offsetHeight;
      const startY = Math.max(0, elTop - 120);
      const endY = elBottom - window.innerHeight + 24;
      if (endY <= startY) {
        return elBottom <= window.innerHeight + 24 ? 100 : (scrollTop > 0 ? 100 : 0);
      }
      return Math.min(100, Math.max(0, ((scrollTop - startY) / (endY - startY)) * 100));
    }

    function updateScrollUI() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const bar = document.getElementById('readingProgressBar');
      if (bar) bar.style.width = calcScriptureProgressPct().toFixed(1) + '%';

      const shouldShowFab = scrollTop > 480 && state.activeNoteIndex === null;
      backToTopBtn.classList.toggle('fab-hidden', !shouldShowFab);
    }

    let _scrollRafPending = false;
    window.addEventListener('scroll', () => {
      if (!_scrollRafPending) {
        _scrollRafPending = true;
        requestAnimationFrame(() => { updateScrollUI(); _scrollRafPending = false; });
      }
    }, { passive: true });
    backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    async function buildAllMarkdown() {
      showToast('正在載入全書 66 卷資料以匯出 Markdown…');
      await loadAllBooks();
      const parts = [`# 原典直譯聖經（2026 台灣現代版）— 全書已譯合輯（共 ${chaptersData.length} 章）\n\n`];
      let lastBook = '';
      for (let i = 0; i < chaptersData.length; i++) {
        const ch = chaptersData[i];
        if (ch.book !== lastBook) {
          parts.push(`---\n\n# ${ch.book}\n\n`);
          lastBook = ch.book;
        }
        parts.push(`## ${ch.title}（${ch.hebrewTitle}）\n\n`);
        for (let s = 0; s < ch.sections.length; s++) {
          const sec = ch.sections[s];
          parts.push(`### ${sec.label}\n\n`, sec.verses.map(v => `**${v.num}** ${v.plain}`).join(' '), '\n\n');
        }
        parts.push('### 原文註釋\n\n');
        for (let n = 0; n < ch.notes.length; n++) {
          const note = ch.notes[n];
          parts.push(`- **${note.verse}｜${note.title}**（\`${note.hebrew}\` / *${note.translit}*）：${note.body}\n`);
        }
        parts.push('\n');
      }
      return parts.join('');
    }

    function buildPlainCurrentChapter() {
      const ch = currentChapter();
      const chUrl = buildShareUrl(ch);
      let txt = `【${ch.title}｜台灣原典直譯本 (TDV)】\n\n`;
      ch.sections.forEach(sec => {
        txt += `▍${sec.label}\n`;
        txt += sec.verses.map(v => `${v.num} ${v.plain}`).join('\n') + '\n\n';
      });
      txt += `— 台灣原典直譯本 (TDV) ${chUrl}`;
      return txt.trim();
    }

    // Event Listeners
    const topHeaderEl = document.getElementById('topHeader');
    const sectionNavWrapEl = document.getElementById('sectionNavWrap');
    function syncFloatingTop() {
      if (!topHeaderEl || !sectionNavWrapEl) return;
      const h = Math.ceil(topHeaderEl.getBoundingClientRect().height);
      const topOffset = h + 12;
      sectionNavWrapEl.style.top = topOffset + 'px';
      const menu = document.getElementById('sectionNavMenu');
      if (menu) {
        const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
        menu.style.maxHeight = Math.max(140, Math.floor(vh - topOffset - 64)) + 'px';
      }
    }
    if (typeof ResizeObserver !== 'undefined' && topHeaderEl) {
      new ResizeObserver(() => syncFloatingTop()).observe(topHeaderEl);
    }
    const handleViewportChange = () => {
      syncFloatingTop();
      updateScrollUI();
      syncScribalScrollHints();
    };
    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.addEventListener('orientationchange', () => {
      handleViewportChange();
      setTimeout(handleViewportChange, 150);
    }, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange, { passive: true });
    }
    requestAnimationFrame(syncFloatingTop);

    const settingsBtn = document.getElementById('settingsBtn');
    const settingsPanel = document.getElementById('settingsPanel');
    settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = settingsPanel.classList.contains('hidden');
      if (willOpen) closeSectionNav();
      settingsPanel.classList.toggle('hidden', !willOpen);
      settingsBtn.setAttribute('aria-expanded', String(willOpen));
      requestAnimationFrame(syncFloatingTop);
    });

    document.addEventListener('click', (e) => {
      if (!settingsPanel.classList.contains('hidden') && !e.target.closest('#topHeader')) {
        settingsPanel.classList.add('hidden');
        settingsBtn.setAttribute('aria-expanded', 'false');
        requestAnimationFrame(syncFloatingTop);
        requestAnimationFrame(syncFloatingTop);
      }
    });

    document.getElementById('bookmarkChapterBtn').addEventListener('click', () => {
      const idx = state.chapterIdx;
      const pos = state.bookmarks.findIndex(b => b.ch === idx && !b.v);
      const ch = currentChapter();
      if (pos === -1) {
        state.bookmarks.unshift({ ch: idx });
        showToast(`已收藏整章書籤：${ch.book} 第 ${ch.chapter} 章`);
      } else {
        state.bookmarks.splice(pos, 1);
        showToast(`已取消整章書籤：${ch.book} 第 ${ch.chapter} 章`);
      }
      updateBookmarkButton();
      savePrefs();
    });

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.theme = btn.dataset.setTheme;
    
    applyVisualPrefs();
        savePrefs();
      });
    });

    document.querySelectorAll('.layout-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.layout = btn.dataset.setLayout;
        applyVisualPrefs();
        savePrefs();
      });
    });

    document.getElementById('quickThemeBtn').addEventListener('click', () => {
      state.theme = state.theme === 'joy' ? 'dark-joy' : 'joy';
      applyVisualPrefs();
      savePrefs();
    });

    document.getElementById('toggleMotion').addEventListener('change', (e) => {
      state.showMotion = e.target.checked;
      applyVisualPrefs();
      savePrefs();
    });

    document.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.size = btn.dataset.setSize;
        applyVisualPrefs();
        savePrefs();
      });
    });

    document.getElementById('toggleVerses').addEventListener('change', (e) => {
      state.showVerses = e.target.checked;
      applyVisualPrefs();
      savePrefs();
    });

    document.getElementById('toggleNotes').addEventListener('change', (e) => {
      state.showNotes = e.target.checked;
      applyVisualPrefs();
      savePrefs();
    });

    document.getElementById('toggleBgBtn').addEventListener('click', () => {
      state.bgExpanded = !state.bgExpanded;
      applyVisualPrefs();
      savePrefs();
    });

    document.getElementById('bgTabBar').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bg-tab]');
      if (!btn) return;
      state.bgTabId = btn.dataset.bgTab;
      renderBgTabs();
    });

    document.getElementById('bookSwitcherBar').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-switch-book]');
      if (!btn) return;
      const targetBook = booksSummary.find(b => b.name === btn.dataset.switchBook);
      if (targetBook && currentChapter().book !== targetBook.name) {
        state.chapterIdx = targetBook.firstIdx;
        renderChapter(true);
      } else if (targetBook) {
        openTocDrawer(null);
      }
    });

    document.getElementById('prevChapterBtn').addEventListener('click', () => {
      if (state.chapterIdx > 0) { state.chapterIdx--; renderChapter(true); }
    });

    document.getElementById('nextChapterBtn').addEventListener('click', () => {
      if (state.chapterIdx < chaptersData.length - 1) { state.chapterIdx++; renderChapter(true); }
    });

    function handleScriptureInteract(target, event = null) {
      const noteEl = target.closest('.note-trigger');
      if (noteEl) {
        closeVersePopover();
        const idx = currentChapter().notes.findIndex(n => n.id === noteEl.dataset.note);
        if (idx !== -1) openNoteByIndex(idx, true);
        return;
      }
      if (event && event.type === 'click') {
        const sel = window.getSelection ? window.getSelection().toString().trim() : '';
        if (sel.length > 0) return;
      }
      const verseSpan = target.closest('.verse-span');
      if (verseSpan) {
        const verseNumEl = verseSpan.querySelector('.verse-num');
        const vNum = verseNumEl ? Number(verseNumEl.dataset.copyVerse) : Number(verseSpan.id.replace('verse-', ''));
        if (!vNum) return;
        if (activePopoverVerse && activePopoverVerse.chIdx === state.chapterIdx && activePopoverVerse.vNum === vNum) {
          closeVersePopover();
        } else {
          openVersePopover(verseNumEl || verseSpan, vNum, event);
        }
      }
    }

    document.getElementById('scriptureContainer').addEventListener('click', (e) => handleScriptureInteract(e.target, e));
    document.getElementById('scriptureContainer').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('.note-trigger, .verse-num')) {
          e.preventDefault();
          handleScriptureInteract(e.target, null);
        }
      }
    });

    document.getElementById('versePopoverBookmarkBtn').addEventListener('click', () => {
      if (!activePopoverVerse) return;
      const { chIdx, vNum } = activePopoverVerse;
      toggleVerseBookmark(chIdx, vNum);
      closeVersePopover();
    });

    document.querySelectorAll('#verseActionPopover .hl-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        if (!activePopoverVerse) return;
        const { chIdx, vNum } = activePopoverVerse;
        const key = `${chIdx}:${vNum}`;
        const color = dot.dataset.hlColor;
        if (!state.highlights || typeof state.highlights !== 'object') state.highlights = {};
        const ch = chaptersData[chIdx];
        if (state.highlights[key] === color) {
          delete state.highlights[key];
          showToast(`已取消 ${ch.book} ${ch.chapter}:${vNum} 劃線`);
        } else {
          state.highlights[key] = color;
          showToast(`已標記 ${ch.book} ${ch.chapter}:${vNum}`);
        }
        const span = document.getElementById('verse-' + vNum);
        if (span) {
          span.classList.remove('hl-amber', 'hl-sage', 'hl-sky');
          if (state.highlights[key]) span.classList.add('hl-' + state.highlights[key]);
        }
        savePrefs();
        closeVersePopover();
      });
    });

    function updateReadingProgress() {
      const bar = document.getElementById('readingProgressBar');
      if (!bar) return;
      bar.style.width = `${calcScriptureProgressPct().toFixed(1)}%`;
    }
    window.addEventListener('scroll', updateReadingProgress, { passive: true });
    window.addEventListener('resize', updateReadingProgress, { passive: true });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tocOpen = !document.getElementById('tocModal').classList.contains('drawer-closed');
      const searchEl = document.getElementById('searchModal');
      const searchOpen = searchEl && !searchEl.classList.contains('hidden');
      if (tocOpen || searchOpen || state.activeNoteIndex !== null) return;
      if (e.key === 'ArrowLeft' && state.chapterIdx > 0) {
        state.chapterIdx -= 1;
        renderChapter(true);
      } else if (e.key === 'ArrowRight' && state.chapterIdx < chaptersData.length - 1) {
        state.chapterIdx += 1;
        renderChapter(true);
      }
    });

    document.getElementById('versePopoverCopyBtn').addEventListener('click', () => {
      if (!activePopoverVerse) return;
      const { chIdx, vNum } = activePopoverVerse;
      const ch = chaptersData[chIdx];
      const found = findVerseInChapter(ch, vNum);
      if (found) {
        const verseUrl = buildShareUrl(ch, vNum);
        copyText(
          `「${found.plain}」（${ch.book} ${ch.chapter}:${vNum}）\n— 台灣原典直譯本 (TDV) ${verseUrl}`,
          `已複製 ${ch.book} ${ch.chapter}:${vNum}，可直接貼上分享！`
        );
      }
      closeVersePopover();
    });

    document.addEventListener('click', (e) => {
      const pop = document.getElementById('verseActionPopover');
      if (pop && !pop.classList.contains('hidden')) {
        if (!e.target.closest('#verseActionPopover') && !e.target.closest('.verse-span')) {
          closeVersePopover();
        }
      }
    });

    window.addEventListener('scroll', () => {
      if (activePopoverVerse) closeVersePopover();
    }, { passive: true });

    document.getElementById('closeSheetBtn').addEventListener('click', closeNoteSheet);
    document.getElementById('prevNoteBtn').addEventListener('click', () => {
      if (state.activeNoteIndex > 0) openNoteByIndex(state.activeNoteIndex - 1, true);
    });
    document.getElementById('nextNoteBtn').addEventListener('click', () => {
      if (state.activeNoteIndex < currentChapter().notes.length - 1) openNoteByIndex(state.activeNoteIndex + 1, true);
    });

    document.getElementById('noteSearch').addEventListener('input', (e) => {
      renderGlossary(e.target.value);
    });

    document.getElementById('glossaryList').addEventListener('click', (e) => {
      const btn = e.target.closest('.jump-verse-btn');
      if (!btn) return;
      const target = document.getElementById('verse-' + btn.dataset.jumpVerse);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('verse-flash');
        void target.offsetWidth;
        target.classList.add('verse-flash');
      }
    });

    // Left Sideview Drawer Events
    document.getElementById('tocBtn').addEventListener('click', () => openTocDrawer(null));
    document.getElementById('closeTocBtn').addEventListener('click', closeTocDrawer);
    document.getElementById('tocBackdrop').addEventListener('click', closeTocDrawer);

    document.getElementById('tocTestamentTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-testament]');
      if (!btn) return;
      state.tocTestament = btn.dataset.testament;
      renderTocModal(false);
    });

    document.getElementById('tocBookFilter').addEventListener('input', (e) => {
      state.tocFilter = e.target.value;
      if (state.tocTestament === 'bookmarks') state.tocTestament = 'all';
      renderTocModal(false);
    });

    const toggleScribalDirBtn = document.getElementById('toggleScribalDirBtn');
    if (toggleScribalDirBtn) {
      toggleScribalDirBtn.addEventListener('click', () => {
        const content = document.getElementById('scribalDirContent');
        const label = document.getElementById('toggleScribalDirLabel');
        if (!content) return;
        const willExpand = content.classList.contains('hidden');
        content.classList.toggle('hidden', !willExpand);
        toggleScribalDirBtn.setAttribute('aria-expanded', String(willExpand));
        if (label) label.textContent = willExpand ? '收合' : '展開';
      });
    }

    const scribalDirGrid = document.getElementById('scribalDirectoryGrid');
    if (scribalDirGrid) {
      scribalDirGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-scribal-ch]');
        if (!btn) return;
        jumpToScribalChapter(Number(btn.dataset.scribalCh));
      });
    }

    document.getElementById('tocBooksAccordion').addEventListener('click', (e) => {
      const scribalBtn = e.target.closest('[data-scribal-ch]');
      if (scribalBtn) {
        jumpToScribalChapter(Number(scribalBtn.dataset.scribalCh));
        return;
      }
      const removeBm = e.target.closest('[data-remove-bm]');
      if (removeBm) {
        const key = removeBm.dataset.removeBm;
        state.bookmarks = state.bookmarks.filter(b => bmKey(b) !== key);
        updateBookmarkButton();
        refreshVerseBookmarkVisuals();
        savePrefs();
        renderTocModal(false);
        return;
      }
      const chBtn = e.target.closest('[data-toc-ch]');
      if (chBtn) {
        const targetCh = Number(chBtn.dataset.tocCh);
        const targetVerse = chBtn.dataset.tocVerse ? Number(chBtn.dataset.tocVerse) : null;
        state.chapterIdx = targetCh;
        closeTocDrawer();
        renderChapter(!targetVerse, { verse: targetVerse });
        return;
      }
      const bookBtn = e.target.closest('[data-toc-book]');
      if (bookBtn) {
        const clickedBook = bookBtn.dataset.tocBook;
        state.tocExpandedBook = (state.tocExpandedBook === clickedBook) ? null : clickedBook;
        renderTocModal(false);
        if (state.tocExpandedBook) {
          requestAnimationFrame(() => {
            const row = document.getElementById('tocBooksAccordion').querySelector(`[data-book-row="${CSS.escape(clickedBook)}"]`);
            if (row) row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
        }
      }
    });

    document.getElementById('copyChapterBtn').addEventListener('click', () => {
      copyText(buildPlainCurrentChapter(), '已複製本章純文字（含直達連結），可直接貼到 LINE 或社群！');
    });

    function copyCurrentChapterLink() {
      const ch = currentChapter();
      const url = buildShareUrl(ch);
      copyText(url, `已複製 ${ch.book} 第 ${ch.chapter} 章直達連結！`);
    }

    const copyChapterLinkBtn = document.getElementById('copyChapterLinkBtn');
    if (copyChapterLinkBtn) copyChapterLinkBtn.addEventListener('click', copyCurrentChapterLink);
    const shareChapterLinkBtn = document.getElementById('shareChapterLinkBtn');
    if (shareChapterLinkBtn) shareChapterLinkBtn.addEventListener('click', copyCurrentChapterLink);

    document.getElementById('downloadMdBtn').addEventListener('click', async () => {
      const md = await buildAllMarkdown();
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bible_translation_all_${chaptersData.length}ch.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`已下載全書共 ${chaptersData.length} 章 Markdown 底稿！`);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeNoteSheet();
        closeVersePopover();
        closeTocDrawer();
        settingsPanel.classList.add('hidden');
        settingsBtn.setAttribute('aria-expanded', 'false');
      } else if (state.activeNoteIndex !== null) {
        if (e.key === 'ArrowLeft' && state.activeNoteIndex > 0) {
          openNoteByIndex(state.activeNoteIndex - 1, true);
        } else if (e.key === 'ArrowRight' && state.activeNoteIndex < currentChapter().notes.length - 1) {
          openNoteByIndex(state.activeNoteIndex + 1, true);
        }
      }
    });

    // === Whisper-Quiet Ambient Light Motes (Never Competes with Reading) ===
    (function setupAmbientCanvas() {
      const canvas = document.getElementById('ambientCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let width = 0, height = 0, dpr = 1;
      let currentTheme = state.theme;
      let running = state.showMotion && !prefersReduced;
      let rafId = null;
      let time = 0;

      const PALETTES = {
        joy: ['rgba(218, 166, 102, ', 'rgba(214, 152, 128, ', 'rgba(206, 178, 138, '],
        'dark-joy': ['rgba(242, 173, 99, ', 'rgba(217, 160, 91, ', 'rgba(250, 226, 156, ']
      };

      const particles = [];
      const PARTICLE_COUNT = 20;

      function createParticle(randomY = true) {
        return {
          x: Math.random() * (width || window.innerWidth),
          y: randomY ? Math.random() * (height || window.innerHeight) : (height || window.innerHeight) + 20,
          r: 1.5 + Math.random() * 2.8,
          vy: -(0.10 + Math.random() * 0.22),
          vx: (Math.random() - 0.5) * 0.14,
          swayAmp: 0.15 + Math.random() * 0.4,
          swayFreq: 0.003 + Math.random() * 0.006,
          phase: Math.random() * Math.PI * 2,
          colorIdx: Math.floor(Math.random() * 3),
          baseAlpha: 0.14 + Math.random() * 0.20
        };
      }

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (particles.length === 0) {
          for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(createParticle(true));
        }
      }

      const spriteCache = {};
      function getSprites(themeName) {
        if (spriteCache[themeName]) return spriteCache[themeName];
        const pal = PALETTES[themeName] || PALETTES.joy;
        spriteCache[themeName] = pal.map(col => {
          const c = document.createElement('canvas');
          c.width = 48; c.height = 48;
          const sctx = c.getContext('2d');
          const g = sctx.createRadialGradient(24, 24, 0, 24, 24, 24);
          g.addColorStop(0, col + '1)');
          g.addColorStop(1, col + '0)');
          sctx.fillStyle = g;
          sctx.fillRect(0, 0, 48, 48);
          return c;
        });
        return spriteCache[themeName];
      }

      function drawFrame() {
        ctx.clearRect(0, 0, width, height);
        const sprites = getSprites(currentTheme);
        const isDark = currentTheme === 'dark-joy';

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (running) {
            p.y += p.vy * 1.8;
            p.x += (p.vx + Math.sin(time * p.swayFreq + p.phase) * p.swayAmp) * 1.8;
            if (p.y < -30) { particles[i] = createParticle(false); continue; }
            if (p.x < -30) p.x = width + 24;
            if (p.x > width + 30) p.x = -24;
          }
          const twinkle = 0.65 + 0.35 * Math.sin(time * 0.036 + p.phase);
          const alpha = p.baseAlpha * twinkle * (isDark ? 1.0 : 0.72);
          const rad = p.r * 2.4;
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprites[p.colorIdx % sprites.length], p.x - rad, p.y - rad, rad * 2, rad * 2);
        }
        ctx.globalAlpha = 1;
      }

      let lastFrameTs = 0;
      function loop(ts) {
        if (!running || document.hidden) { rafId = null; return; }
        if (!lastFrameTs || ts - lastFrameTs >= 33) {
          lastFrameTs = ts;
          time += 1;
          drawFrame();
        }
        rafId = requestAnimationFrame(loop);
      }

      function start() {
        if (!rafId && running && !document.hidden) rafId = requestAnimationFrame(loop);
      }

      window.addEventListener('resize', () => { resize(); drawFrame(); });
      window.addEventListener('orientationchange', () => { setTimeout(() => { resize(); drawFrame(); }, 150); });
      document.addEventListener('visibilitychange', () => { if (!document.hidden && running) start(); });

      window._ambientEngine = {
        setTheme(themeName, allowMotion) {
          currentTheme = themeName;
          running = allowMotion && !prefersReduced;
          drawFrame();
          if (running) start();
        }
      };

      resize();
      drawFrame();
      if (running) start();
    })();


    // === Global Scripture Search & Quick Chapter Jump (Optimized + Bug-Fixed) ===
    (function setupGlobalSearch() {
      const modal = document.getElementById('searchModal');
      const input = document.getElementById('globalSearchInput');
      const list = document.getElementById('searchResultsList');
      const statusEl = document.getElementById('searchStatusText');
      const clearBtn = document.getElementById('clearSearchBtn');
      const openBtn = document.getElementById('globalSearchBtn');
      const closeBtn = document.getElementById('closeSearchBtn');
      if (!modal || !input || !list) return;

      let searchScope = 'all';
      let debounceTimer = null;
      let searchIndex = null;
      const defaultEmptyHtml = list.innerHTML;

      let searchIndexPromise = null;
      async function ensureSearchIndex() {
        if (searchIndex) return searchIndex;
        if (!searchIndexPromise) {
          searchIndexPromise = fetch('data/search-index.json')
            .then(r => { if (!r.ok) throw new Error('Failed to load search index'); return r.json(); })
            .then(rows => {
              searchIndex = rows.map(row => {
                const meta = chaptersData[row[0]];
                const plain = row[2] || '';
                return { chIdx: row[0], book: meta.book, chapter: meta.chapter, verse: row[1], isNt: getBookTestament(meta.book) === 'nt', plain, lower: plain.toLowerCase() };
              });
              return searchIndex;
            });
        }
        return searchIndexPromise;
      }

      function escapeHtml(s) {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      // Safe highlight: match on raw string BEFORE escaping HTML entities (prevents &amp; corruption & XSS)
      function highlightText(plain, q) {
        if (!q) return escapeHtml(plain);
        const lowerPlain = plain.toLowerCase();
        const lowerQ = q.toLowerCase();
        const qLen = q.length;
        let out = '';
        let pos = 0;
        let idx = lowerPlain.indexOf(lowerQ, pos);
        while (idx !== -1) {
          out += escapeHtml(plain.slice(pos, idx));
          out += '<mark class="search-hl">' + escapeHtml(plain.slice(idx, idx + qLen)) + '</mark>';
          pos = idx + qLen;
          idx = lowerPlain.indexOf(lowerQ, pos);
        }
        out += escapeHtml(plain.slice(pos));
        return out;
      }

      function updateScopeStyles() {
        document.querySelectorAll('.search-scope-btn').forEach(btn => {
          const active = btn.dataset.searchScope === searchScope;
          btn.style.backgroundColor = active ? 'var(--accent)' : 'var(--bg-subtle)';
          btn.style.color = active ? 'var(--on-accent)' : 'var(--text-muted)';
        });
      }

      function openSearch() {
        closeVersePopover();
        closeSectionNav();
        if (typeof settingsPanel !== 'undefined' && settingsPanel) {
          settingsPanel.classList.add('hidden');
          if (typeof settingsBtn !== 'undefined' && settingsBtn) settingsBtn.setAttribute('aria-expanded', 'false');
        }
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        updateScopeStyles();
        setTimeout(() => { input.focus(); input.select(); }, 30);
      }

      function closeSearch() {
        modal.classList.add('hidden');
        if (document.getElementById('tocModal').classList.contains('drawer-closed')) {
          document.body.style.overflow = '';
        }
      }

      async function jumpToResult(chIdx, verseNum) {
        closeSearch();
        state.chapterIdx = chIdx;
        await renderChapter(!verseNum, { verse: verseNum || null });
      }

      function parseRefQuery(raw) {
        const q = raw.trim().replace(/[：]/g, ':').replace(/第|章|篇|節/g, ' ').replace(/\s+/g, ' ').trim();
        const m = q.match(/^([\u4e00-\u9fff]+)\s*(\d+)(?:\s*[:\s]\s*(\d+))?$/);
        if (!m) return null;
        const bookPart = m[1];
        const chNum = parseInt(m[2], 10);
        const reqVNum = m[3] ? parseInt(m[3], 10) : null;
        let matchedBook = null;
        for (const [bName, meta] of Object.entries(BOOK_META)) {
          if (bName === bookPart || meta.abbr === bookPart) { matchedBook = bName; break; }
        }
        if (!matchedBook) {
          for (const bName of Object.keys(BOOK_META)) {
            if (bName.startsWith(bookPart) || bName.includes(bookPart)) { matchedBook = bName; break; }
          }
        }
        if (!matchedBook) return null;
        const chIdx = chaptersData.findIndex(c => c.book === matchedBook && c.chapter === chNum);
        if (chIdx === -1) return null;

        // Validate requested verse actually exists in this chapter
        let validVerse = null;
        let versePreview = null;
        let maxVerse = 0;
        if (reqVNum !== null) {
          const chObj = chaptersData[chIdx];
          if (chObj && !chObj._stub && chObj.sections) {
            for (const sec of chObj.sections) {
              for (const v of sec.verses) {
                if (v.num > maxVerse) maxVerse = v.num;
                if (v.num === reqVNum) { validVerse = reqVNum; versePreview = v.plain; }
              }
            }
          } else if (searchIndex) {
            for (const row of searchIndex) {
              if (row.chIdx === chIdx) {
                if (row.verse > maxVerse) maxVerse = row.verse;
                if (row.verse === reqVNum) { validVerse = reqVNum; versePreview = row.plain; }
              }
            }
          }
        }
        return {
          chIdx,
          book: matchedBook,
          chapter: chNum,
          verse: validVerse,
          invalidVerseRequested: reqVNum !== null && validVerse === null ? reqVNum : null,
          maxVerse,
          versePreview
        };
      }

      async function runSearch() {
        const raw = input.value.trim();
        clearBtn.classList.toggle('hidden', !raw);
        if (!raw) {
          statusEl.textContent = '輸入書卷名、章節或關鍵字即時搜尋';
          list.innerHTML = defaultEmptyHtml;
          if (window.lucide) lucide.createIcons();
          return;
        }

        const htmlParts = [];
        const directRef = parseRefQuery(raw);
        if (directRef) {
          const chObj = chaptersData[directRef.chIdx];
          const previewText = directRef.versePreview || chObj.subtitle || '';
          const refLabel = directRef.verse
            ? `${directRef.book} ${directRef.chapter}:${directRef.verse}`
            : `${directRef.book} 第 ${directRef.chapter} 章` + (directRef.invalidVerseRequested ? `（本章共 ${directRef.maxVerse} 節，無第 ${directRef.invalidVerseRequested} 節）` : '');
          htmlParts.push(`
            <button type="button" data-jump-ch="${directRef.chIdx}" data-jump-v="${directRef.verse || ''}" class="search-result-item w-full text-left p-3 rounded-xl flex flex-col gap-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold" style="color: var(--accent);">直達章節 · ${escapeHtml(refLabel)}</span>
                <span class="text-[11px] px-2 py-0.5 rounded-full shrink-0" style="background-color: var(--accent-soft); color: var(--accent);">Enter 前往</span>
              </div>
              <p class="text-xs leading-relaxed line-clamp-2" style="color: var(--text-main);">${escapeHtml(previewText)}</p>
            </button>
          `);
        }

        const kw = raw.toLowerCase();
        let totalMatches = 0;
        const MAX_SHOW = 80;
        const matches = [];

        if (!directRef || raw.length >= 2) {
          if (!searchIndex) statusEl.textContent = '載入全書搜尋索引中…';
          const idxArr = await ensureSearchIndex();
          for (let i = 0; i < idxArr.length; i++) {
            const item = idxArr[i];
            if (searchScope === 'ot' && item.isNt) continue;
            if (searchScope === 'nt' && !item.isNt) continue;
            if (item.lower.includes(kw)) {
              totalMatches++;
              if (matches.length < MAX_SHOW) matches.push(item);
            }
          }
        }

        for (let i = 0; i < matches.length; i++) {
          const item = matches[i];
          htmlParts.push(`
            <button type="button" data-jump-ch="${item.chIdx}" data-jump-v="${item.verse}" class="search-result-item w-full text-left p-3 rounded-xl flex flex-col gap-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold" style="color: var(--accent);">${escapeHtml(item.book)} ${item.chapter}:${item.verse}</span>
                <span class="text-[10px]" style="color: var(--text-muted);">${item.isNt ? '新約' : '舊約'}</span>
              </div>
              <p class="text-xs leading-relaxed" style="color: var(--text-main);">${highlightText(item.plain, raw)}</p>
            </button>
          `);
        }

        if (htmlParts.length === 0) {
          statusEl.textContent = '找不到相符經文';
          list.innerHTML = `<div class="text-center py-10 text-xs" style="color: var(--text-muted);">找不到包含「${escapeHtml(raw)}」的經文，試試其他關鍵字或章節格式（如：詩篇 23）。</div>`;
        } else {
          const moreNote = totalMatches > MAX_SHOW ? `（顯示前 ${MAX_SHOW} 筆）` : '';
          statusEl.textContent = directRef && totalMatches === 0
            ? '找到對應章節，點擊即可跳轉'
            : `共找到 ${totalMatches.toLocaleString()} 節相符經文${moreNote}`;
          list.innerHTML = htmlParts.join('');
        }
      }

      openBtn.addEventListener('click', openSearch);
      closeBtn.addEventListener('click', closeSearch);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeSearch(); });
      clearBtn.addEventListener('click', () => { input.value = ''; runSearch(); input.focus(); });

      input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(runSearch, 90);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const firstBtn = list.querySelector('[data-jump-ch]');
          if (firstBtn) {
            e.preventDefault();
            jumpToResult(Number(firstBtn.dataset.jumpCh), firstBtn.dataset.jumpV ? Number(firstBtn.dataset.jumpV) : null);
          }
        }
      });

      document.getElementById('searchScopeTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-search-scope]');
        if (!btn) return;
        searchScope = btn.dataset.searchScope;
        updateScopeStyles();
        runSearch();
      });

      list.addEventListener('click', (e) => {
        const openScribalBtn = e.target.closest('#searchOpenScribalBtn');
        if (openScribalBtn) {
          closeSearch();
          openTocDrawer(null, 'scribal');
          return;
        }
        const qBtn = e.target.closest('[data-quick-query]');
        if (qBtn) {
          input.value = qBtn.dataset.quickQuery;
          runSearch();
          input.focus();
          return;
        }
        const resBtn = e.target.closest('[data-jump-ch]');
        if (resBtn) {
          jumpToResult(Number(resBtn.dataset.jumpCh), resBtn.dataset.jumpV ? Number(resBtn.dataset.jumpV) : null);
        }
      });

      document.addEventListener('keydown', (e) => {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (modal.classList.contains('hidden')) openSearch(); else closeSearch();
        } else if (e.key === '/' && !inField && modal.classList.contains('hidden')) {
          e.preventDefault();
          openSearch();
        } else if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
          closeSearch();
        }
      });
    })();

    function handleRouteChange(fallbackIdx = null) {
      const link = parseDeepLinkFromLocation();
      const nextIdx = link ? link.chIdx : fallbackIdx;
      const targetVerse = link ? link.verse : null;
      if (nextIdx === null || nextIdx < 0 || nextIdx >= chaptersData.length) return;
      if (nextIdx !== state.chapterIdx) {
        state.chapterIdx = nextIdx;
        renderChapter(!targetVerse, { historyMode: 'none', verse: targetVerse });
      } else if (targetVerse) {
        focusVerseInView(targetVerse);
      }
    }

    window.addEventListener('hashchange', () => {
      handleRouteChange(null);
    });

    window.addEventListener('popstate', (e) => {
      const stateIdx = e.state && Number.isInteger(e.state.chapterIdx) ? e.state.chapterIdx : 0;
      handleRouteChange(stateIdx);
    });

    applyVisualPrefs();

    const initialDeepLink = parseDeepLinkFromLocation();
    if (initialDeepLink) {
      state.chapterIdx = initialDeepLink.chIdx;
      try {
        window.history.replaceState(
          { chapterIdx: state.chapterIdx, verse: initialDeepLink.verse || null },
          '',
          `${window.location.pathname}${window.location.search}${window.location.hash}`
        );
      } catch (e) {}
      renderChapter(false, { historyMode: 'none', verse: initialDeepLink.verse });
    } else {
      renderChapter(false, { historyMode: state.chapterIdx > 0 ? 'replace' : 'none' });
    }
  
    
})();
