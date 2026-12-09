/*!
 * colophon.js — 간행물 발간등록 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준의 출처는 「공공기록물 관리에 관한 법률」 제22조, 같은 법 시행령 제55조,
 * 국가기록원 「간행물 발간등록 및 송부지침」의 발간등록번호 구성·발간주기 구분기호·송부 기한이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "number", ko: "번호 구성", en: "Number format", max: 20 },
  { key: "period", ko: "주기 기호", en: "Frequency code", max: 10 },
  { key: "unique", ko: "번호 고유·계속", en: "Unique & continued", max: 10 },
  { key: "ident", ko: "식별번호", en: "ISBN / ISSN", max: 15 },
  { key: "deposit", ko: "송부 기한", en: "Deposit deadline", max: 15 },
  { key: "fields", ko: "기재 항목", en: "Recorded fields", max: 10 },
  { key: "label", ko: "표기 명칭", en: "Label name", max: 10 },
  { key: "dates", ko: "일자 정합", en: "Date sanity", max: 10 },
];

/* 발간주기 구분기호 — 국가기록원 지침 붙임 2 */
export const PERIODS = {
  "01": { ko: "단행본", en: "Monograph", book: true },
  "02": { ko: "일간", en: "Daily" },
  "03": { ko: "주간", en: "Weekly" },
  "04": { ko: "격주간", en: "Fortnightly" },
  "05": { ko: "순간", en: "Every 10 days" },
  "06": { ko: "월간", en: "Monthly" },
  "07": { ko: "격월간", en: "Bimonthly" },
  "08": { ko: "계간", en: "Quarterly" },
  "09": { ko: "반년간", en: "Semiannual" },
  "10": { ko: "연간", en: "Annual" },
  "11": { ko: "격년간", en: "Biennial" },
  "12": { ko: "3년간", en: "Every 3 years" },
  "13": { ko: "5년간", en: "Every 5 years" },
  "14": { ko: "부정기", en: "Irregular" },
  "15": { ko: "4년간", en: "Every 4 years" },
};

export const DEPOSITS = [
  { key: "dep1", ko: "기록관", en: "Records centre" },
  { key: "dep2", ko: "영구기록물관리기관", en: "Permanent archive" },
  { key: "dep3", ko: "중앙기록물관리기관", en: "Central archive" },
];

export const DEADLINE_DAYS = 15;

const COLS = {
  title: ["간행물명", "제목", "간행물", "간행물명칭", "title", "publication"],
  publisher: ["발간기관", "발행기관", "publisher"],
  dept: ["발간부서", "담당부서", "부서", "department", "dept"],
  issued: ["발간일자", "발간일", "발행일", "발행일자", "issued", "date"],
  regno: ["발간등록번호", "등록번호", "regno", "gprn"],
  period: ["발간주기", "주기", "period", "frequency"],
  ident: ["isbn/issn", "isbn", "issn", "식별번호", "ident"],
  pages: ["쪽수", "면수", "페이지", "pages"],
  label: ["표기명칭", "표기", "표지표기", "label"],
  dep1: ["송부 기록관", "송부기록관", "기록관 송부일", "dep_archive"],
  dep2: ["송부 영구기록물관리기관", "송부영구", "영구기록물관리기관 송부일", "dep_permanent"],
  dep3: ["송부 중앙기록물관리기관", "송부중앙", "중앙기록물관리기관 송부일", "dep_central"],
  depAll: ["송부일자", "송부일", "송부", "deposited"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase()));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.title === undefined && map.regno === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      title: pick("title"),
      publisher: pick("publisher"),
      dept: pick("dept"),
      issuedRaw: pick("issued"),
      regno: pick("regno"),
      periodRaw: pick("period"),
      ident: pick("ident"),
      pages: pick("pages"),
      label: pick("label"),
      deposits: [
        { key: "dep1", raw: pick("dep1") || pick("depAll") },
        { key: "dep2", raw: pick("dep2") || pick("depAll") },
        { key: "dep3", raw: pick("dep3") || pick("depAll") },
      ],
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 날짜 ─────────────────────────────────────────────── */
export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})\.?$/);
  if (!m) m = s.match(/^(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?$/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function dateStyle(raw) {
  const s = norm(raw);
  if (/^\d{4}-\d{1,2}-\d{1,2}/.test(s)) return "dash";
  if (/^\d{4}\.\s?\d{1,2}\.\s?\d{1,2}/.test(s)) return "dot";
  if (/^\d{4}\/\d{1,2}\/\d{1,2}/.test(s)) return "slash";
  if (/^\d{4}\s*년/.test(s)) return "korean";
  return "other";
}

export function dayDiff(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

/* ── 번호 ─────────────────────────────────────────────── */
export function parseRegno(raw) {
  const s = norm(raw).replace(/\s+/g, "");
  if (!s) return { ok: false, reason: "missing" };
  const m = s.match(/^(\d{2})-(\d{7})-(\d{6})-(\d{2})$/);
  if (m) {
    const code = m[4];
    return {
      ok: true, raw: s, agency: m[1], org: m[2], serial: m[3], code,
      period: PERIODS[code] || null,
      keys: [m[1], m[2], m[3]].join("-"),
    };
  }
  if (/^\d{2}-\d{7}-\d{6}$/.test(s) || /^\d{4}-\d{7}-\d{6}$/.test(s)) {
    return { ok: false, reason: "old", raw: s };
  }
  if (/^\d{2}-\d{7}-\d{4,5}-\d{2}$/.test(s)) return { ok: false, reason: "serial", raw: s };
  return { ok: false, reason: "shape", raw: s };
}

export function isbn13Check(raw) {
  const s = String(raw || "").replace(/[^0-9Xx]/g, "").toUpperCase();
  if (s.length !== 13 || !/^\d{13}$/.test(s)) return { ok: false, reason: "shape", digits: s };
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(s[i]) * (i % 2 ? 3 : 1);
  const check = (10 - (sum % 10)) % 10;
  const good = check === Number(s[12]) && (s.startsWith("978") || s.startsWith("979"));
  return { ok: good, reason: good ? "" : s.startsWith("978") || s.startsWith("979") ? "checksum" : "prefix", digits: s, check, given: Number(s[12]) };
}

export function issnCheck(raw) {
  const s = String(raw || "").replace(/[^0-9Xx]/g, "").toUpperCase();
  if (s.length !== 8) return { ok: false, reason: "shape", digits: s };
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += Number(s[i]) * (8 - i);
  const r = sum % 11;
  const check = r === 0 ? 0 : 11 - r;
  const given = s[7] === "X" ? 10 : Number(s[7]);
  const ok = check === given;
  return { ok, reason: ok ? "" : "checksum", digits: s, check, given };
}

export function identKind(row) {
  const s = norm(row.ident).toUpperCase();
  const isbn = s.match(/(97[89][\d\s-]{10,20})/);
  const issn = s.match(/(\d{4}\s?-\s?\d{3}[\dX])/);
  return { isbn: isbn ? isbn[1] : "", issn: issn ? issn[1] : "", raw: s };
}

export function periodOfRow(row) {
  const s = norm(row.periodRaw);
  if (!s) return { code: "", name: "", known: false };
  const byName = Object.entries(PERIODS).find(([, v]) => v.ko === s || v.en.toLowerCase() === s.toLowerCase());
  if (byName) return { code: byName[0], name: byName[1].ko, en: byName[1].en, known: true };
  const byCode = PERIODS[s];
  if (byCode) return { code: s, name: byCode.ko, en: byCode.en, known: true };
  return { code: "", name: s, en: s, known: false };
}

/* ── 판정 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 95) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  /* 1 — 번호 구성 */
  let numberFail = 0;
  const parsed = new Map();
  for (const r of rows) {
    const p = parseRegno(r.regno);
    parsed.set(r.i, p);
    if (p.ok) continue;
    numberFail++;
    if (p.reason === "missing") add("regno_missing", "high", r.i);
    else if (p.reason === "old") add("regno_old", "high", r.i);
    else add("regno_shape", "high", r.i, { sample: p.raw });
  }

  /* 2 — 주기 기호 */
  let periodFail = 0;
  for (const r of rows) {
    const p = parsed.get(r.i);
    const cat = periodOfRow(r);
    if (!cat.known) { periodFail++; add("period_unknown", "high", r.i, { sample: cat.name || r.periodRaw }); continue; }
    if (!(p.ok && p.code)) {
      if (p.ok === false) periodFail++;
      continue;
    }
    if (!p.period) { periodFail++; add("period_code_unknown", "high", r.i, { code: p.code }); continue; }
    if (p.period.ko !== cat.name) {
      periodFail++;
      add("period_mismatch", "med", r.i, { ledger: cat.name, ledgerEn: cat.en || cat.name, code: `${p.code}`, codeName: p.period.ko, codeNameEn: p.period.en });
    }
  }

  /* 3 — 번호 고유·계속 */
  let uniqueFail = 0;
  const byReg = new Map();
  for (const r of rows) {
    const raw = norm(r.regno).replace(/\s+/g, "");
    if (!raw) continue;
    if (!byReg.has(raw)) byReg.set(raw, []);
    byReg.get(raw).push(r);
  }
  for (const [, list] of byReg) {
    if (list.length < 2) continue;
    const titles = new Set(list.map((r) => norm(r.title)));
    const periods = new Set(list.map((r) => periodOfRow(r).name));
    const allSerial = [...periods].every((p) => p && p !== "단행본");
    // 연속간행물이 같은 제목으로 최초 번호를 계속 쓰는 것은 올바른 사용이다.
    if (list.length >= 2 && allSerial && periods.size === 1) continue;
    const code = periods.has("단행본") || titles.size > 1 ? "dup_book" : "dup_regno";
    for (const r of list) { uniqueFail++; add(code, "high", r.i, { title: r.title }); }
  }
  const serialSeen = new Map();
  for (const r of rows) {
    const p = parsed.get(r.i);
    const cat = periodOfRow(r);
    if (!p.ok || cat.name === "단행본" || !cat.known) continue;
    const key = `${p.agency}-${p.org}|${cat.name}`;
    if (!serialSeen.has(key)) serialSeen.set(key, p.serial);
    else if (serialSeen.get(key) !== p.serial) {
      uniqueFail++;
      add("serial_reuse", "med", r.i, { first: serialSeen.get(key), now: p.serial });
    }
  }
  uniqueFail = Math.min(uniqueFail, rows.length);

  /* 4 — 식별번호 */
  let identFail = 0;
  const identTable = [];
  for (const r of rows) {
    const cat = periodOfRow(r);
    const kind = identKind(r);
    const expectsIssn = cat.known && cat.name !== "단행본";
    let status = "ok";
    let detail = "";
    const isbn = kind.isbn ? isbn13Check(kind.isbn) : null;
    const issn = kind.issn ? issnCheck(kind.issn) : null;
    if (isbn && !isbn.ok) { status = "bad"; detail = isbn.reason === "checksum" ? "isbn-check" : "isbn-shape"; add(detail === "isbn-check" ? "isbn_checksum" : "isbn_shape", "high", r.i, { sample: kind.isbn }); }
    if (issn && !issn.ok) { status = "bad"; detail = "issn-check"; add("issn_checksum", "high", r.i, { sample: kind.issn }); }
    if (!kind.isbn && !kind.issn) {
      if (expectsIssn) { status = "missing"; add("issn_missing", "med", r.i); }
      else { status = "missing"; add("isbn_missing", "med", r.i); }
    } else if (expectsIssn && !kind.issn && kind.isbn) {
      status = status === "bad" ? "bad" : "partial";
      add("issn_missing", "low", r.i);
    }
    if (status !== "ok") identFail++;
    identTable.push({
      i: r.i, title: r.title, period: cat.name || r.periodRaw,
      regno: r.regno, ident: r.ident, status, detail,
      isbn: kind.isbn, issn: kind.issn,
      isbnOk: isbn ? isbn.ok : null, issnOk: issn ? issn.ok : null,
    });
  }

  /* 5 — 송부 기한 */
  let depositFail = 0;
  let depositUnits = 0;
  const depositTable = [];
  for (const r of rows) {
    const issued = parseDate(r.issuedRaw);
    let okAll = 0;
    for (const d of r.deposits) {
      depositUnits++;
      const dep = parseDate(d.raw);
      const label = DEPOSITS.find((x) => x.key === d.key);
      if (!dep) {
        depositFail++;
        add("deposit_missing", "med", r.i, { place: label.ko, placeEn: label.en });
        continue;
      }
      if (!issued) { okAll++; continue; }
      const diff = dayDiff(issued, dep);
      if (diff < 0) { depositFail++; add("deposit_early", "med", r.i, { place: label.ko, placeEn: label.en, days: Math.abs(diff) }); }
      else if (diff > DEADLINE_DAYS) { depositFail++; add("deposit_late", "high", r.i, { place: label.ko, placeEn: label.en, days: diff }); }
      else okAll++;
    }
    depositTable.push({ i: r.i, title: r.title, onTime: okAll, places: r.deposits.map((d) => ({ key: d.key, raw: d.raw, day: parseDate(d.raw) })) });
  }

  /* 6 — 기재 항목 */
  let fieldFail = 0;
  const FIELD_MAX = 5;
  for (const r of rows) {
    const missing = [];
    if (!r.title) missing.push("title");
    if (!r.publisher) missing.push("publisher");
    if (!r.dept) missing.push("dept");
    if (!norm(r.issuedRaw)) missing.push("issued");
    if (!norm(r.pages).match(/\d/)) missing.push("pages");
    fieldFail += missing.length;
    if (missing.length) add("field_missing", missing.includes("title") ? "high" : "med", r.i, { fields: missing });
  }

  /* 7 — 표기 명칭 */
  let labelFail = 0;
  const labelOk = new Set(["발간등록번호", "gprn", "government publications registration number", "government publications registration number(gprn)"]);
  for (const r of rows) {
    const s = norm(r.label);
    if (!s) { labelFail++; add("label_missing", "med", r.i); continue; }
    if (!labelOk.has(s.toLowerCase())) {
      labelFail++;
      add("label_wrong", "high", r.i, { sample: s });
    }
  }

  /* 8 — 일자 정합 */
  const today = opts.today ? new Date(opts.today) : new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12));
  let dateFail = 0;
  const styles = new Set();
  for (const r of rows) {
    const d = parseDate(r.issuedRaw);
    if (!d) { dateFail++; add("date_unparsable", "high", r.i, { sample: r.issuedRaw }); continue; }
    styles.add(dateStyle(r.issuedRaw));
    if (d.getTime() > todayUtc.getTime() + 86400000) { dateFail++; add("date_future", "high", r.i, { sample: r.issuedRaw }); }
    else if (d.getUTCFullYear() < 2000) { dateFail++; add("date_old", "med", r.i, { sample: r.issuedRaw }); }
  }
  if (styles.size > 1) add("date_mixed", "low", null, { styles: [...styles] });

  /* 축 점수 */
  const den = {
    number: rows.length,
    period: rows.length,
    unique: rows.length,
    ident: rows.length,
    deposit: Math.max(1, depositUnits),
    fields: rows.length * FIELD_MAX,
    label: rows.length,
    dates: rows.length,
  };
  const fail = { number: numberFail, period: periodFail, unique: uniqueFail, ident: identFail, deposit: depositFail, fields: fieldFail, label: labelFail, dates: dateFail };
  const axes = {};
  for (const a of AXES) {
    const ratio = Math.min(1, fail[a.key] / den[a.key]);
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const p = parsed.get(r.i);
    const cat = periodOfRow(r);
    const ident = identTable.find((x) => x.i === r.i);
    let lost = 0;
    if (!p.ok) lost += 20;
    if (!cat.known || (p.ok && p.period && p.period.ko !== cat.name)) lost += 12;
    if (findings.some((f) => (f.code === "dup_book" || f.code === "dup_regno" || f.code === "serial_reuse") && f.rows.includes(r.i))) lost += 10;
    if (ident && ident.status !== "ok") lost += 12;
    const depFails = r.deposits.filter((d) => {
      const dep = parseDate(d.raw);
      const issued = parseDate(r.issuedRaw);
      if (!dep || !issued) return true;
      const diff = dayDiff(issued, dep);
      return diff < 0 || diff > DEADLINE_DAYS;
    }).length;
    lost += (depFails / 3) * 15;
    if (!r.title) lost += 3;
    if (!r.publisher) lost += 2;
    if (!r.dept) lost += 2;
    if (!norm(r.pages).match(/\d/)) lost += 2;
    if (norm(r.label) !== "발간등록번호" && !/^gprn$/i.test(norm(r.label))) lost += 10;
    if (!parseDate(r.issuedRaw)) lost += 8;
    rowScore.push({ i: r.i, title: r.title || `#${r.i}`, score: Math.max(0, round1(100 - lost)), lost: round1(lost) });
  }

  const severityOf = (f) => f.severity;
  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[severityOf(f)]++;

  const stats = {
    rows: rows.length,
    numbers: [...parsed.values()].filter((p) => p.ok).length,
    books: rows.filter((r) => periodOfRow(r).name === "단행본").length,
    serials: rows.filter((r) => { const c = periodOfRow(r); return c.known && c.name !== "단행본"; }).length,
    onTime: depositUnits - depositFail,
    depositUnits,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    dates: [...new Set(rows.map((r) => r.issuedRaw))].length,
    worst: rowScore.slice().sort((a, b) => a.score - b.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, identTable, depositTable, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Publication", "Frequency", "Registration no.", "Number check", "ISBN/ISSN", "Ident check", "Deposit on time", "Row score"]
    : ["행", "간행물명", "발간주기", "발간등록번호", "번호 판정", "ISBN/ISSN", "식별 판정", "송부 적시", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const ident = r.identTable.find((x) => x.i === row.i) || {};
    const p = parseRegno(row.regno);
    const dep = r.depositTable.find((x) => x.i === row.i) || { onTime: 0 };
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i),
      row.title,
      periodOfRow(row).name || row.periodRaw,
      row.regno,
      p.ok ? (en ? "ok" : "정상") : (en ? p.reason : { missing: "없음", old: "옛 번호", serial: "자릿수", shape: "형식" }[p.reason] || "형식"),
      row.ident,
      ident.status === "ok" ? (en ? "ok" : "정상") : ident.status === "missing" ? (en ? "missing" : "없음") : (en ? "check" : "확인"),
      `${dep.onTime}/3`,
      rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
