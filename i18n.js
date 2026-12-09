/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 안건": "03 — Items",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"12행 · 9회의": "12 rows · 9 meetings",
"14일": "14 days",
"2027년 수집 계획": "Collection plan for 2027",
"3분의2 미달": "under two-thirds",
"75–90점": "75–90",
"75점 미만": "under 75",
"7일": "7 days",
"90점 이상": "90 or above",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Quorum 홈": "Quorum home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"가결": "passed",
"가장 낮은 안건": "lowest item",
"개인정보 포함 기록물 공개": "Disclosure of personal-data records",
"공개": "Minutes",
"공개 기한": "publication limit",
"공개 적시": "minutes on time",
"공고": "Notice",
"공고 7일, 회의록 14일": "Seven days' notice, fourteen for the minutes",
"공고 기한": "notice period",
"규칙": "Rules",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"대장": "Ledger",
"대장 넣기로 바로 가기": "Skip to the ledger input",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"막대 하나가 안건 하나이고, 길이는 그 안건의 점수입니다. 점수가 낮은 안건부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 안건은 표시를 붙였습니다.": "One bar is one agenda item and its length is that item's score. Fixing the lowest items first raises the whole ledger fastest. Items under 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 위원회, 회의일, 안건번호, 안건명, 재적, 출석, 찬성, 반대, 기권, 회피, 회피사유, 정족수, 가결기준, 공고일, 공고기한, 결과, 공개일. 열 이름이 조금 달라도 알아보고, 없는 열은 기본값으로 봅니다.": "Header example — committee, meeting date, item number, agenda title, members, present, for, against, abstain, recused, recusal reason, quorum, vote rule, notice date, notice days, result, published date. Column names may differ slightly; absent columns take the default.",
"머리글 한 줄과 안건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 정족수·가결기준 열이 없으면 재적 과반수 출석·유효표 과반수 찬성으로 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per agenda item is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Without quorum or vote-rule columns, a majority of members present and a majority of valid votes are assumed. The ledger is read in the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(안건 수, 회의 수, 적용한 정족수와 근거)을 함께 적습니다. 이 보고서는 의결을 대신하지 않고, 점검 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — item count, meeting count, the quorum applied and its basis. This report does not replace the decision; it leaves the evidence to bring to a review meeting.",
"문제 유형 필터": "Filter by problem type",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보존기간 영구 전환": "Retention to permanent",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 위원회·안건입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented committee and agenda from an invented institution.",
"비우기": "Clear",
"사용 안내": "User guide",
"성립": "quorate",
"성립 정족수는 재적위원의 과반수(7명이면 4명) 출석으로 봅니다. 가결 정족수는 유효표(찬성+반대)의 과반수 찬성이며, 기권과 회피는 유효표에서 빼고 셉니다. 정족수·가결기준 열에 3분의2처럼 다른 기준을 적으면 그 기준으로 계산하고, 결과 기재가 그 계산과 맞는지도 견줍니다.": "The quorum is a majority of the members present — four of seven. Passage needs a majority of the valid votes (for plus against); abstentions and recusals are left out. Where the quorum or vote-rule column says two-thirds, that rule is used, and the recorded outcome is checked against it.",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"심각도 필터": "Filter by severity",
"안건": "Items",
"안건 평균": "item average",
"안건과 표": "Items and votes",
"안건별 점수": "Score by item",
"어느 안건부터 손볼까": "Which item to fix first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"위원회 의결 대장": "Committee decision ledger",
"위원회 의결 대장에서 성립 정족수·가결 정족수·표 산술·회피·공고 기한·결과 기재·회의록 공개를 여덟 신호로 견주어, 의결이 성립하지 않은 안건과 늦은 공고·공개를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a committee decision ledger on the quorum, the passage threshold, vote arithmetic, recusal, notice, the recorded outcome and minutes publication, and points at the items that were not validly decided. It neither stores nor sends the ledger.",
"위원회 의결 대장을 그대로 넣으면 안건마다 여덟 신호 — 재적 대비 출석(성립 정족수), 유효표 대비 찬성(가결 정족수), 찬반기권의 산술, 회피자의 처리와 사유, 회의 전 공고 기한, 결과 기재와 표의 일치, 의결 뒤 회의록 공개, 안건·회의 식별 — 를 견주어 의결이 성립하지 않은 안건을 가려냅니다. 어긋난 행 번호와 늦은 날수를 함께 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the committee decision ledger as it is: for each item Quorum compares eight signals — attendance against the membership, the majority of valid votes, the arithmetic of for and against, the handling and reason of any recusal, the notice period before the meeting, the outcome recorded against the votes, publication of the minutes, and the identity of item and meeting — and shows which items were decided without a valid quorum. The row numbers and the days late are written beside it, with an order to fix them. The ledger is neither stored nor sent.",
"위원회 의결 판정": "Committee decision check",
"의결 대장을 그대로 넣으세요": "Paste the decision ledger as it is",
"의결 정합 점수": "Decision compliance score",
"이 대장의 의결은 성립하나": "Do these decisions hold",
"이 도구는 대장에 적힌 값만 봅니다. 회의록 원본과 서명, 위원의 실제 출석, 회피 사유의 타당성, 위원 자격, 규정의 개별 예외는 확인하지 못합니다. 기관의 위원회 운영 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot see the signed minutes, the members who actually attended, whether a recusal reason is sound, member eligibility, or individual exceptions in the rules. When an institution's own committee rules differ, follow those rules.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이 안건은": "Was this decision",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"적법하게 의결됐는가": "validly made",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(회의록 원본, 위원의 실제 출석, 회피 사유의 타당성, 규정의 개별 예외)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: the signed minutes, the members who actually attended, whether a recusal reason is sound, and individual exceptions in the rules.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 안건 수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same ledger in again and record how the score and the number of flagged items move.",
"정족수": "Quorum",
"정족수 미달": "below quorum",
"정족수는 재적과 유효표로 센다": "A quorum is counted from members and valid votes",
"주요 섹션": "Main sections",
"지적 11건": "11 findings",
"찬반 동수": "tied vote",
"찬성 · 반대 · 기권": "For · against · abstain",
"출석": "Present",
"출석 / 재적": "Present / members",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표 산술": "Vote count",
"표결": "Votes",
"표본 · 한빛공원관리공단 기록물평가심의회 2026년": "Sample · Hanbit Park Management Corporation Records Appraisal Committee, 2026",
"표본 — 손볼 곳이 많은 대장": "Sample — a ledger with many places to fix",
"표본 — 정족수를 갖춘 대장": "Sample — a ledger that meets the quorum",
"표본 의결 대장 판정 요약": "Sample decision ledger verdict summary",
"할 일": "To do",
"확인 목록": "Checklist",
"회의": "Meetings",
"회의는 개최 7일 전까지 공고하고, 회의록은 의결일부터 14일 안에 공개하는 것을 기본값으로 봅니다. 기관의 운영 규정이 다른 기한을 정하면 대장의 공고기한 열에 그 일수를 적으세요. 이 도구는 공고문이 실제로 게시됐는지, 회의록이 실제로 공개됐는지는 확인하지 못합니다.": "A meeting is noticed seven days ahead and its minutes are published within fourteen days of the decision, by default. If an institution's rules set another period, put those days in the notice-days column. This tool cannot tell whether a notice was actually posted or the minutes actually published.",
"회의일": "Meeting"
};
  var RULES = [];
  var TITLE_EN = "Quorum — was this decision validly made";
  var META_EN = {"og:locale": "en_US", "og:title": "Was this decision validly made", "og:description": "Members, attendance, votes, recusals, notice and publication on eight signals. Items that fail a quorum are named by row. The ledger is never sent.", "twitter:title": "Quorum — was this decision validly made", "twitter:description": "Quorum, vote arithmetic, recusal, notice and minutes on one screen. In the browser only.", "description": "Judge a committee decision ledger on quorum, the passage threshold, vote arithmetic, recusal, notice, the recorded outcome, minutes publication and identity, and see which items were decided without a valid quorum. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
