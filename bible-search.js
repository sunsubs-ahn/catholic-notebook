/* 나의 가톨릭 수첩 — 한국천주교주교회의(CBCK) 공식 가톨릭 성경 찾기 (73권: 구약 46권 · 신약 27권)
 * 저작권 보호를 위해 성경 전문은 저장소에 포함하지 않고, 조회 시 공식 페이지에서 실시간으로 불러옵니다.
 * 출처: 한국천주교주교회의 가톨릭 성경 (https://bible.cbck.or.kr/Knb)
 */
(function (global) {
  'use strict';

  var CBCK_BASE = 'https://bible.cbck.or.kr/Knb/';
  var CBCK_SEARCH_URL = 'https://bible.cbck.or.kr/Search';
  var JINA_PREFIX = 'https://r.jina.ai/';
  var BOOKMARK_KEY = 'catholic_bible_bookmarks_v1';

  // [code, test, group, name, abbr, chapters, aliases]
  var BOOKS = [
    // 구약 46권 — 오경
    ['Gn', 'OT', '오경', '창세기', '창세', 50, ['창', '창세', '창세기']],
    ['Ex', 'OT', '오경', '탈출기', '탈출', 40, ['탈', '탈출', '탈출기']],
    ['Lv', 'OT', '오경', '레위기', '레위', 27, ['레', '레위', '레위기']],
    ['Nm', 'OT', '오경', '민수기', '민수', 36, ['민', '민수', '민수기']],
    ['Dt', 'OT', '오경', '신명기', '신명', 34, ['신', '신명', '신명기']],
    // 역사서
    ['Jos', 'OT', '역사서', '여호수아기', '여호', 24, ['여호', '여호수아', '여호수아기']],
    ['Jgs', 'OT', '역사서', '판관기', '판관', 21, ['판', '판관', '판관기']],
    ['Ru', 'OT', '역사서', '룻기', '룻', 4, ['룻', '룻기']],
    ['1Sm', 'OT', '역사서', '사무엘기 상권', '1사무', 31, ['1사무', '사무상', '사무엘상', '사무엘기상권', '사무엘기상']],
    ['2Sm', 'OT', '역사서', '사무엘기 하권', '2사무', 24, ['2사무', '사무하', '사무엘하', '사무엘기하권', '사무엘기하']],
    ['1Kgs', 'OT', '역사서', '열왕기 상권', '1열왕', 22, ['1열왕', '열왕상', '열왕기상권', '열왕기상']],
    ['2Kgs', 'OT', '역사서', '열왕기 하권', '2열왕', 25, ['2열왕', '열왕하', '열왕기하권', '열왕기하']],
    ['1Chr', 'OT', '역사서', '역대기 상권', '1역대', 29, ['1역대', '역대상', '역대기상권', '역대기상']],
    ['2Chr', 'OT', '역사서', '역대기 하권', '2역대', 36, ['2역대', '역대하', '역대기하권', '역대기하']],
    ['Ezr', 'OT', '역사서', '에즈라기', '에즈', 10, ['에즈', '에즈라', '에즈라기']],
    ['Neh', 'OT', '역사서', '느헤미야기', '느헤', 13, ['느헤', '느헤미야', '느헤미야기']],
    ['Tb', 'OT', '역사서', '토빗기', '토빗', 14, ['토빗', '토빗기']],
    ['Jdt', 'OT', '역사서', '유딧기', '유딧', 16, ['유딧', '유딧기']],
    ['Est', 'OT', '역사서', '에스테르기', '에스', 10, ['에스', '에스테르', '에스테르기']],
    ['1Mc', 'OT', '역사서', '마카베오기 상권', '1마카', 16, ['1마카', '마카상', '마카베오상', '마카베오기상권', '마카베오기상']],
    ['2Mc', 'OT', '역사서', '마카베오기 하권', '2마카', 15, ['2마카', '마카하', '마카베오하', '마카베오기하권', '마카베오기하']],
    // 시서와 지혜서
    ['Jb', 'OT', '시서·지혜서', '욥기', '욥', 42, ['욥', '욥기']],
    ['Ps', 'OT', '시서·지혜서', '시편', '시편', 150, ['시', '시편']],
    ['Prv', 'OT', '시서·지혜서', '잠언', '잠언', 31, ['잠', '잠언']],
    ['Eccl', 'OT', '시서·지혜서', '코헬렛', '코헬', 12, ['코헬', '코헬렛']],
    ['Sng', 'OT', '시서·지혜서', '아가', '아가', 8, ['아가']],
    ['Wis', 'OT', '시서·지혜서', '지혜서', '지혜', 19, ['지혜', '지혜서']],
    ['Sir', 'OT', '시서·지혜서', '집회서', '집회', 51, ['집회', '집회서']],
    // 예언서
    ['Is', 'OT', '예언서', '이사야서', '이사', 66, ['이사', '이사야', '이사야서']],
    ['Jer', 'OT', '예언서', '예레미야서', '예레', 52, ['예레', '예레미야', '예레미야서']],
    ['Lam', 'OT', '예언서', '애가', '애가', 5, ['애가']],
    ['Bar', 'OT', '예언서', '바룩서', '바룩', 6, ['바룩', '바룩서']],
    ['Ez', 'OT', '예언서', '에제키엘서', '에제', 48, ['에제', '에제키엘', '에제키엘서']],
    ['Dn', 'OT', '예언서', '다니엘서', '다니', 14, ['다니', '다니엘', '다니엘서']],
    ['Hos', 'OT', '예언서', '호세아서', '호세', 14, ['호세', '호세아', '호세아서']],
    ['Jl', 'OT', '예언서', '요엘서', '요엘', 4, ['요엘', '요엘서']],
    ['Am', 'OT', '예언서', '아모스서', '아모', 9, ['아모', '아모스', '아모스서']],
    ['Ob', 'OT', '예언서', '오바드야서', '오바', 1, ['오바', '오바드야', '오바드야서']],
    ['Jon', 'OT', '예언서', '요나서', '요나', 4, ['요나', '요나서']],
    ['Mi', 'OT', '예언서', '미카서', '미카', 7, ['미카', '미카서']],
    ['Na', 'OT', '예언서', '나훔서', '나훔', 3, ['나훔', '나훔서']],
    ['Hb', 'OT', '예언서', '하바쿡서', '하바', 3, ['하바', '하바쿡', '하바쿡서']],
    ['Zep', 'OT', '예언서', '스바니야서', '스바', 3, ['스바', '스바니야', '스바니야서']],
    ['Hg', 'OT', '예언서', '하까이서', '하까', 2, ['하까', '하까이', '하까이서']],
    ['Zec', 'OT', '예언서', '즈카르야서', '즈카', 14, ['즈카', '즈카르야', '즈카르야서']],
    ['Mal', 'OT', '예언서', '말라키서', '말라', 3, ['말라', '말라키', '말라키서']],

    // 신약 27권 — 복음서
    ['Mt', 'NT', '복음서', '마태오 복음서', '마태', 28, ['마태', '마태오', '마태오복음', '마태오복음서', '마태복음']],
    ['Mk', 'NT', '복음서', '마르코 복음서', '마르', 16, ['마르', '마르코', '마르코복음', '마르코복음서']],
    ['Lk', 'NT', '복음서', '루카 복음서', '루카', 24, ['루카', '루카복음', '루카복음서']],
    ['Jn', 'NT', '복음서', '요한 복음서', '요한', 21, ['요한', '요한복음', '요한복음서']],
    // 사도행전
    ['Acts', 'NT', '사도행전', '사도행전', '사도', 28, ['사도', '사도행전']],
    // 서간
    ['Rom', 'NT', '서간', '로마 신자들에게 보낸 서간', '로마', 16, ['로마', '로마서', '로마신자들에게보낸서간']],
    ['1Cor', 'NT', '서간', '코린토 신자들에게 보낸 첫째 서간', '1코린', 16, ['1코린', '코린1', '코린토1', '코린토첫째', '코린토전서', '1고린']],
    ['2Cor', 'NT', '서간', '코린토 신자들에게 보낸 둘째 서간', '2코린', 13, ['2코린', '코린2', '코린토2', '코린토둘째', '코린토후서', '2고린']],
    ['Gal', 'NT', '서간', '갈라티아 신자들에게 보낸 서간', '갈라', 6, ['갈라', '갈라티아', '갈라티아서']],
    ['Eph', 'NT', '서간', '에페소 신자들에게 보낸 서간', '에페', 6, ['에페', '에페소', '에페소서']],
    ['Phil', 'NT', '서간', '필리피 신자들에게 보낸 서간', '필리', 4, ['필리', '필리피', '필리피서']],
    ['Col', 'NT', '서간', '콜로새 신자들에게 보낸 서간', '콜로', 4, ['콜로', '콜로새', '콜로새서']],
    ['1Thes', 'NT', '서간', '테살로니카 신자들에게 보낸 첫째 서간', '1테살', 5, ['1테살', '테살1', '테살로니카1', '테살로니카첫째']],
    ['2Thes', 'NT', '서간', '테살로니카 신자들에게 보낸 둘째 서간', '2테살', 3, ['2테살', '테살2', '테살로니카2', '테살로니카둘째']],
    ['1Tm', 'NT', '서간', '티모테오에게 보낸 첫째 서간', '1티모', 6, ['1티모', '티모1', '티모테오1', '티모테오첫째']],
    ['2Tm', 'NT', '서간', '티모테오에게 보낸 둘째 서간', '2티모', 4, ['2티모', '티모2', '티모테오2', '티모테오둘째']],
    ['Ti', 'NT', '서간', '티토에게 보낸 서간', '티토', 3, ['티토', '티토서']],
    ['Phlm', 'NT', '서간', '필레몬에게 보낸 서간', '필레', 1, ['필레', '필레몬', '필레몬서']],
    ['Heb', 'NT', '서간', '히브리인들에게 보낸 서간', '히브', 13, ['히브', '히브리', '히브리서']],
    ['Jas', 'NT', '서간', '야고보 서간', '야고', 5, ['야고', '야고보', '야고보서간']],
    ['1Pt', 'NT', '서간', '베드로의 첫째 서간', '1베드', 5, ['1베드', '베드1', '베드로1', '베드로첫째']],
    ['2Pt', 'NT', '서간', '베드로의 둘째 서간', '2베드', 3, ['2베드', '베드2', '베드로2', '베드로둘째']],
    ['1Jn', 'NT', '서간', '요한의 첫째 서간', '1요한', 5, ['1요한', '요한1', '요한첫째']],
    ['2Jn', 'NT', '서간', '요한의 둘째 서간', '2요한', 1, ['2요한', '요한2', '요한둘째']],
    ['3Jn', 'NT', '서간', '요한의 셋째 서간', '3요한', 1, ['3요한', '요한3', '요한셋째']],
    ['Jude', 'NT', '서간', '유다 서간', '유다', 1, ['유다', '유다서간']],
    // 묵시록
    ['Rv', 'NT', '묵시록', '요한 묵시록', '묵시', 22, ['묵시', '요한묵시', '요한묵시록', '묵시록']]
  ].map(function (b) {
    return {
      code: b[0],
      test: b[1],
      group: b[2],
      name: b[3],
      abbr: b[4],
      chapters: b[5],
      aliases: b[6]
    };
  });

  function findBook(code) {
    return BOOKS.find(function (b) { return b.code === code; }) || null;
  }

  function normBookInput(s) {
    return String(s || '')
      .replace(/\s+/g, '')
      .replace(/[.,·]/g, '')
      .toLowerCase();
  }

  // "마태 5", "마태오 5,3-12", "시편 23:1-6", "1코린 13장 4절" 등을 파싱
  function parseRef(raw) {
    var text = String(raw || '').trim();
    if (!text) return null;

    var m = text.match(/^([1-3]?\s*[가-힣a-zA-Z\s]+?)\s*(\d+)\s*(?:장)?\s*(?:[,:]\s*(\d+)(?:\s*[-~]\s*(\d+))?|\s+(\d+)\s*절?(?:\s*[-~]\s*(\d+)\s*절?)?)?$/);
    if (!m) {
      // 책 이름만 입력한 경우
      var keyOnly = normBookInput(text);
      var bookOnly = BOOKS.find(function (b) {
        return b.code.toLowerCase() === keyOnly ||
          b.aliases.some(function (a) { return normBookInput(a) === keyOnly; }) ||
          normBookInput(b.name) === keyOnly;
      });
      if (bookOnly) {
        return { book: bookOnly, chapter: 1, vStart: null, vEnd: null };
      }
      return null;
    }

    var bookPart = normBookInput(m[1]);
    var chapter = parseInt(m[2], 10);
    var vStart = m[3] ? parseInt(m[3], 10) : (m[5] ? parseInt(m[5], 10) : null);
    var vEnd = m[4] ? parseInt(m[4], 10) : (m[6] ? parseInt(m[6], 10) : vStart);

    // 1. 정확히 일치
    var book = BOOKS.find(function (b) {
      return b.code.toLowerCase() === bookPart ||
        b.aliases.some(function (a) { return normBookInput(a) === bookPart; }) ||
        normBookInput(b.name) === bookPart;
    });

    // 2. 부분 일치 (앞머리/포함)
    if (!book) {
      book = BOOKS.find(function (b) {
        return normBookInput(b.name).indexOf(bookPart) === 0 ||
          b.aliases.some(function (a) { return normBookInput(a).indexOf(bookPart) === 0; });
      });
    }

    if (!book || isNaN(chapter)) return null;
    if (chapter < 1) chapter = 1;
    if (chapter > book.chapters) chapter = book.chapters;

    return { book: book, chapter: chapter, vStart: vStart, vEnd: vEnd };
  }

  function parseCbckMarkdown(md) {
    var content = String(md || '');
    var marker = 'Markdown Content:';
    var idx = content.indexOf(marker);
    if (idx !== -1) content = content.slice(idx + marker.length);

    // 하단 저작권·푸터 컷 (주교회의 - 또는 * 목록 모두 처리)
    var footerIdx = content.search(/\n[-*]\s*어문 저작물|\n©\s*Catholic Conference|\*\s*어문 저작물/);
    if (footerIdx !== -1) content = content.slice(0, footerIdx);

    var lines = content.split(/\r?\n/);
    var blocks = [];
    var currentVerse = null;

    function flushVerse() {
      if (currentVerse) {
        currentVerse.text = currentVerse.text.trim();
        if (currentVerse.text) blocks.push(currentVerse);
        currentVerse = null;
      }
    }

    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (!ln) continue;
      if (ln.indexOf('### ') === 0 || ln.indexOf('## ') === 0) {
        flushVerse();
        blocks.push({ type: 'heading', text: ln.replace(/^#+\s*/, '').trim() });
        continue;
      }
      if (/^\d{1,3}$/.test(ln)) {
        flushVerse();
        currentVerse = { type: 'verse', num: parseInt(ln, 10), text: '' };
        continue;
      }
      // 1 한처음에... 형태 대응
      var inlineMatch = ln.match(/^(\d{1,3})\s+(.+)$/);
      if (inlineMatch && !currentVerse) {
        blocks.push({ type: 'verse', num: parseInt(inlineMatch[1], 10), text: inlineMatch[2].trim() });
        continue;
      }
      // 불필요한 링크/내비게이션 스킵
      if (/^\[.*?\]\(https?:\/\/bible\.cbck\.or\.kr/.test(ln)) continue;
      if (/^(\*\s*어문 저작물|메뉴$|성경$)/.test(ln)) break;

      if (currentVerse) {
        currentVerse.text += (currentVerse.text ? '\n' : '') + ln;
      }
    }
    flushVerse();
    return blocks;
  }

  async function fetchChapter(code, chapter) {
    var url = CBCK_BASE + code + '/' + chapter;
    var res = await fetch(JINA_PREFIX + url, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var md = await res.text();
    var blocks = parseCbckMarkdown(md);
    if (!blocks.length) throw new Error('EMPTY_CHAPTER');
    return { url: url, blocks: blocks };
  }

  function loadBookmarks() {
    try {
      var arr = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveBookmarks(list) {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(list));
  }

  global.CatholicBible = {
    CBCK_BASE: CBCK_BASE,
    CBCK_SEARCH_URL: CBCK_SEARCH_URL,
    BOOKS: BOOKS,
    findBook: findBook,
    parseRef: parseRef,
    fetchChapter: fetchChapter,
    loadBookmarks: loadBookmarks,
    saveBookmarks: saveBookmarks
  };
})(window);
