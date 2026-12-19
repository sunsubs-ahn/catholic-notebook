/* 나의 가톨릭 수첩 — 매일미사 클라이언트 파서
 * app.py(Flask)의 굿뉴스 매일미사 조회·파싱 로직을 서버 없이 돌아가도록 JS로 옮긴 것.
 * 원본: https://maria.catholic.or.kr/mi_pr/missa/missa.asp?gomonth=YYYY-MM-DD
 */
(function (global) {
  'use strict';

  var COLOR_MAP = {
    '자': ['자색', '#8e6bb8'],
    '백': ['백색', '#d9d2c5'],
    '녹': ['녹색', '#4f8f6f'],
    '홍': ['홍색', '#c45b52'],
    '장': ['장미색', '#d4849a'],
    '흑': ['흑색', '#55505a']
  };

  var WEEKDAYS_KO = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];

  var GOODNEWS_URL = 'https://maria.catholic.or.kr/mi_pr/missa/missa.asp?gomonth=';

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function seoulDateStr(now) {
    var d = now || new Date();
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(d);
    } catch (e) {
      return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }
  }

  function parseDateUTC(dateStr) {
    var p = String(dateStr || '').split('-').map(Number);
    if (p.length !== 3 || p.some(function (v) { return isNaN(v); })) return null;
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return { y: p[0], m: p[1], d: p[2], dow: d.getUTCDay() };
  }

  function formatDateLabel(dateStr) {
    var p = parseDateUTC(dateStr);
    if (!p) return String(dateStr || '');
    var wd = WEEKDAYS_KO[(p.dow + 6) % 7];
    return p.y + '년 ' + p.m + '월 ' + p.d + '일 ' + wd;
  }

  var NAMED_ENTITIES = {
    nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
    hellip: '…', middot: '·', rsquo: '\u2019', lsquo: '\u2018',
    rdquo: '\u201d', ldquo: '\u201c', ndash: '\u2013', mdash: '\u2014'
  };

  function htmlUnescape(s) {
    return String(s).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, function (all, ent) {
      if (ent.charAt(0) === '#') {
        var code = (ent.charAt(1) === 'x' || ent.charAt(1) === 'X')
          ? parseInt(ent.slice(2), 16)
          : parseInt(ent.slice(1), 10);
        if (!isNaN(code)) {
          try { return String.fromCodePoint(code); } catch (e) { return all; }
        }
        return all;
      }
      var v = NAMED_ENTITIES[ent.toLowerCase()];
      return v === undefined ? all : v;
    });
  }

  function stripTags(s) {
    return String(s).replace(/<[^>]+>/g, '');
  }

  function toLines(text) {
    return String(text)
      .split(/\r?\n/)
      .map(function (ln) { return ln.trim(); })
      .filter(function (ln) { return ln.length > 0; });
  }

  function cleanRef(line) {
    var s = String(line).replace(/^[▥✠]\s*/, '').trim();
    s = s.replace(/^(.*?)의\s*말씀입니다\.\s*/, '$1 ');
    s = s.replace(/^(.*?)가\s*전한\s*거룩한\s*복음입니다\.\s*/, '$1 ');
    return s.trim();
  }

  function parseReadingBlock(lines, defaultResp) {
    var subtitle = '';
    var ref = '';
    var bodyLines = [];
    var respLines = [];

    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (!subtitle && ln.charAt(0) === '<' && ln.charAt(ln.length - 1) === '>') {
        subtitle = ln;
      } else if (!ref && (ln.charAt(0) === '▥' || ln.charAt(0) === '✠')) {
        ref = cleanRef(ln);
      } else if (ln.indexOf('주님의 말씀입니다.') === 0 || ln.indexOf('◎ 하느님, 감사합니다.') === 0 || ln.indexOf('◎ 그리스도님, 찬미합니다.') === 0) {
        respLines.push(ln);
      } else {
        bodyLines.push(ln);
      }
    }

    return {
      subtitle: subtitle,
      ref: ref,
      body: bodyLines.join('\n').trim(),
      resp: respLines.join(' ').trim() || defaultResp
    };
  }

  /* 굿뉴스 매일미사 HTML → 앱이 쓰는 JSON 구조 (app.py fetch_missa_from_goodnews 이식) */
  function parseMissaHtml(txt, dateStr) {
    if (!txt) return null;

    var mWt = /var\s+window_title\s*=\s*'([^']+)'/.exec(txt);
    var colorCode = '';
    var liturgyTitle = '';
    if (mWt) {
      var wt = mWt[1].replace(/^\s+|\s+$/g, '');
      wt = wt.replace(/-+$/, '').replace(/^\s+|\s+$/g, '');
      var mC = /\(([^)]+)\)\s*([\s\S]+)$/.exec(wt);
      if (mC) {
        colorCode = mC[1].replace(/^\s+|\s+$/g, '');
        liturgyTitle = mC[2].replace(/^\s+|\s+$/g, '');
      } else {
        liturgyTitle = wt;
      }
    }

    if (!mWt) {
      // CORS 중계(Jina Reader 등)가 렌더링한 DOM을 돌려주면 페이지 끝의 window_title 스크립트가 빠질 수 있다.
      // 그럴 때는 본문 머리의 [(자) 12월 19일] 표시에서 전례색과 제목을 읽는다.
      var mToday01 = /<p[^>]*class=["']m_t_today01["'][^>]*>([\s\S]*?)<\/p>/.exec(txt);
      var todayTxt = mToday01 ? htmlUnescape(stripTags(mToday01[1])).replace(/\s+/g, ' ').trim() : '';
      todayTxt = todayTxt.replace(/^\[|\]$/g, '').trim();
      var mCt = /^\(([^)]+)\)\s*(.+)$/.exec(todayTxt);
      if (mCt) {
        colorCode = mCt[1].trim();
        liturgyTitle = mCt[2].trim();
      } else if (todayTxt) {
        liturgyTitle = todayTxt;
      }
      if (!liturgyTitle) {
        var mToday = /<p[^>]*class=["']today["'][^>]*>([\s\S]*?)<\/p>/.exec(txt);
        if (mToday) liturgyTitle = htmlUnescape(stripTags(mToday[1])).replace(/\s+/g, ' ').trim();
      }
    }

    var sections = {};
    var pattern = /<h3[^>]*class="bd_tit[^"]*"[^>]*>([\s\S]*?)<\/h3>\s*<div[^>]*class="board_layout[^"]*"[^>]*>\s*<span>([\s\S]*?)<\/span>\s*<\/div>/g;
    var m;
    while ((m = pattern.exec(txt)) !== null) {
      var secName = stripTags(m[1]).replace(/^\s+|\s+$/g, '');
      var rawBody = m[2].replace(/<br\s*\/?>/gi, '\n');
      rawBody = stripTags(rawBody);
      var body = htmlUnescape(rawBody).replace(/^\s+|\s+$/g, '');
      var lines = toLines(body);
      if (lines.length) {
        sections[secName] = lines;
      }
    }

    if (!sections['복음'] && !sections['제1독서']) {
      return null;
    }

    var color = COLOR_MAP[colorCode] || ['전례색', '#8e6bb8'];
    var colorName = color[0];
    var colorHex = color[1];

    var subParts = [];
    if (sections['오늘 전례'] && sections['오늘 전례'].length) {
      var firstLit = sections['오늘 전례'][0];
      if (firstLit && firstLit !== liturgyTitle) subParts.push(firstLit);
    }
    if (sections['복음 환호송'] && sections['복음 환호송'].length >= 3) {
      var accl = sections['복음 환호송'][2].replace(/^[○◎]\s*/, '').trim();
      if (accl) subParts.push(accl);
    }

    var readings = [];

    if (sections['제1독서']) {
      var d1 = parseReadingBlock(sections['제1독서'], '주님의 말씀입니다. ◎ 하느님, 감사합니다.');
      readings.push({
        kind: '제1독서', tag_class: 'tag-lavender',
        subtitle: d1.subtitle, ref: d1.ref, body: d1.body, resp: d1.resp
      });
    }

    if (sections['제2독서']) {
      var d2 = parseReadingBlock(sections['제2독서'], '주님의 말씀입니다. ◎ 하느님, 감사합니다.');
      readings.push({
        kind: '제2독서', tag_class: 'tag-sage',
        subtitle: d2.subtitle, ref: d2.ref, body: d2.body, resp: d2.resp
      });
    }

    var psalmLines = sections['화답송'] || [];
    var acclLines = sections['복음 환호송'] || [];
    if (psalmLines.length || acclLines.length) {
      var psalmRef = psalmLines.length ? psalmLines[0].split('(')[0].trim() : '';
      var acclRef = acclLines.length ? acclLines[0].split('참조')[0].trim() : '';
      var refJoined = [psalmRef, acclRef].filter(function (x) { return !!x; }).join(' · ');
      var bodyParts = [];
      if (psalmLines.length > 1) bodyParts.push(psalmLines.slice(1).join('\n\n'));
      if (acclLines.length > 1) bodyParts.push(acclLines.slice(1).join('\n'));
      readings.push({
        kind: '화답송 · 복음 환호송',
        tag_class: 'tag-sky',
        ref: refJoined,
        subtitle: '',
        body: bodyParts.join('\n\n').trim(),
        resp: ''
      });
    }

    if (sections['복음']) {
      var dg = parseReadingBlock(sections['복음'], '주님의 말씀입니다. ◎ 그리스도님, 찬미합니다.');
      readings.push({
        kind: '오늘의 복음', tag_class: 'tag-rose',
        subtitle: dg.subtitle, ref: dg.ref, body: dg.body, resp: dg.resp
      });
    }

    return {
      date: dateStr,
      date_label: formatDateLabel(dateStr),
      color_name: colorName,
      color_hex: colorHex,
      liturgy_title: liturgyTitle || '오늘의 매일미사',
      liturgy_sub: subParts.join(' · '),
      readings: readings,
      source: '가톨릭 굿뉴스 매일미사'
    };
  }

  /* 주일 4주 목록 (app.py build_sundays 이식). titleLookup(dateStr)는 캐시된 전례명을 돌려준다. */
  function buildSundays(todayStr, titleLookup) {
    var today = parseDateUTC(todayStr);
    if (!today) return [];
    var wd = (today.dow + 6) % 7; // 월=0 ... 일=6
    var daysUntilSun = (6 - wd) % 7;
    var todayMs = Date.UTC(today.y, today.m - 1, today.d);
    var out = [];
    for (var i = 0; i < 4; i++) {
      var sMs = todayMs + (daysUntilSun - 7 * i) * 86400000;
      var sd = new Date(sMs);
      var y = sd.getUTCFullYear(), mo = sd.getUTCMonth() + 1, dd = sd.getUTCDate();
      var sStr = y + '-' + pad2(mo) + '-' + pad2(dd);
      var suffix;
      if (sStr === todayStr) suffix = ' (오늘 · 주일)';
      else if (i === 0 && daysUntilSun === 1) suffix = ' (내일 · 주일)';
      else suffix = ' (주일)';
      var lit = (titleLookup && titleLookup(sStr)) || '주일 미사';
      out.push({ date: sStr, label: mo + '월 ' + dd + '일' + suffix, lit: lit });
    }
    return out;
  }

  function defaultMysteryForDate(dateStr) {
    var p = parseDateUTC(dateStr);
    if (!p) return 'joyful';
    var dow = p.dow; // 0=일 ... 6=토
    if (dow === 0 || dow === 3) return 'glorious';
    if (dow === 1 || dow === 6) return 'joyful';
    if (dow === 2 || dow === 5) return 'sorrowful';
    return 'luminous';
  }

  function weekdayKo(dateStr) {
    var p = parseDateUTC(dateStr);
    if (!p) return '';
    return ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'][p.dow] || '';
  }

  var api = {
    GOODNEWS_URL: GOODNEWS_URL,
    COLOR_MAP: COLOR_MAP,
    seoulDateStr: seoulDateStr,
    formatDateLabel: formatDateLabel,
    parseMissaHtml: parseMissaHtml,
    parseReadingBlock: parseReadingBlock,
    buildSundays: buildSundays,
    defaultMysteryForDate: defaultMysteryForDate,
    weekdayKo: weekdayKo,
    htmlUnescape: htmlUnescape,
    missaUrl: function (dateStr) { return GOODNEWS_URL + encodeURIComponent(dateStr); }
  };

  global.MissaParser = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
