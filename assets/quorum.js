/*!
 * quorum.js — 위원회 의결 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준: 위원회 운영 규정이 정한 정족수(재적 과반수 출석·출석 과반수 찬성)를
 * 대장에 적힌 값으로 견준다. 규정이 3분의2처럼 다르면 대장의 정족수·가결기준 열에 적는다.
 * 이 도구는 회의록의 사실관계를 판정하지 않고, 적힌 숫자와 날짜가 규정에 맞는지만 본다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "quorum", ko: "성립 정족수", en: "Quorum", max: 18 },
  { key: "vote", ko: "가결 정족수", en: "Passage", max: 20 },
  { key: "count", ko: "표 산술", en: "Vote arithmetic", max: 12 },
  { key: "recusal", ko: "회피·제척", en: "Recusal", max: 10 },
  { key: "notice", ko: "공고 기한", en: "Notice", max: 12 },
  { key: "outcome", ko: "결과 기재", en: "Outcome", max: 10 },
  { key: "minutes", ko: "회의록 공개", en: "Minutes", max: 8 },
  { key: "identity", ko: "식별·일자", en: "Identity", max: 10 },
];

export const DEFAULT_NOTICE_DAYS = 7;
export const DEFAULT_MINUTES_DAYS = 14;

const COLS = {
  committee: ["위원회", "위원회명", "기관", "committee"],
  meeting: ["회의일", "개최일", "회의일자", "meeting", "meeting_date", "date"],
  item: ["안건번호", "안건", "안건no", "item", "agenda_no", "agenda"],
  title: ["안건명", "안건제목", "제목", "title", "agenda_title"],
  total: ["재적", "재적위원", "재적위원수", "총원", "members", "total"],
  present: ["출석", "출석위원", "출석위원수", "present"],
  yes: ["찬성", "찬성수", "yes", "for"],
  no: ["반대", "반대수", "no", "against"],
  abstain: ["기권", "기권수", "abstain"],
  recused: ["회피", "제척", "회피수", "recused"],
  reason: ["회피사유", "사유", "제척사유", "reason"],
  rule: ["정족수", "성립정족수", "정족수기준", "quorum"],
  voteRule: ["가결기준", "의결정족수", "가결정족수", "vote_rule"],
  notice: ["공고일", "공고", "회의공고일", "notice", "notice_date"],
  noticeDays: ["공고기한", "공고일수", "notice_days"],
  result: ["결과", "의결결과", "의결", "result", "outcome"],
  published: ["공개일", "회의록공개일", "공개", "published", "published_date"],
  note: ["비고", "메모", "note"],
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
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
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
  if (map.meeting === undefined || (map.item === undefined && map.title === undefined)) {
    return { ok: false, error: "header" };
  }
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      committee: pick("committee"),
      meetingRaw: pick("meeting"),
      item: pick("item"),
      title: pick("title"),
      totalRaw: pick("total"),
      presentRaw: pick("present"),
      yesRaw: pick("yes"),
      noRaw: pick("no"),
      abstainRaw: pick("abstain"),
      recusedRaw: pick("recused"),
      reason: pick("reason"),
      ruleRaw: pick("rule"),
      voteRuleRaw: pick("voteRule"),
      noticeRaw: pick("notice"),
      noticeDaysRaw: pick("noticeDays"),
      resultRaw: pick("result"),
      publishedRaw: pick("published"),
      note: pick("note"),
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

export function dayDiff(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function parseCount(raw) {
  const s = norm(raw).replace(/[, ]/g, "").replace(/(명|인|개)$/, "");
  if (!s) return null;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

export function ratioOf(raw) {
  const s = norm(raw).replace(/\s+/g, "");
  if (!s) return 0.5;
  if (/3분의2|2\/3|삼분의이|2분의3|two-?thirds?/i.test(s)) return 2 / 3;
  if (/3분의1|1\/3|삼분의일|one-?third/i.test(s)) return 1 / 3;
  return 0.5;
}

export function thresholds(total, present, ruleRaw, voteRuleRaw) {
  const r = ratioOf(ruleRaw);
  const v = ratioOf(voteRuleRaw);
  return {
    presentRatio: r,
    voteRatio: v,
    requiredPresent: r === 0.5 ? Math.floor(total / 2) + 1 : Math.ceil(total * r),
    requiredVote: (valid) => (v === 0.5 ? Math.floor(valid / 2) + 1 : Math.ceil(valid * v)),
  };
}

export function resultOf(raw) {
  const s = norm(raw);
  if (/가결|승인|의결|채택|통과|passed|approved|adopted/i.test(s)) return "pass";
  if (/부결|기각|불승인|부의|rejected|not approved|failed/i.test(s)) return "fail";
  if (/보류|유보|연기|held|deferred|tabled/i.test(s)) return "hold";
  return "";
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
  const today = opts.today ? new Date(opts.today) : new Date();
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
  };

  const seen = new Map();
  const rowScore = [];
  const items = [];
  let minutesOnTime = 0;
  let minutesCounted = 0;

  for (const row of rows) {
    const pts = { quorum: 0, vote: 0, count: 0, recusal: 0, notice: 0, outcome: 0, minutes: 0, identity: 0 };
    const total = parseCount(row.totalRaw);
    const present = parseCount(row.presentRaw);
    const yes = parseCount(row.yesRaw);
    const no = parseCount(row.noRaw);
    const abstain = parseCount(row.abstainRaw) ?? 0;
    const recused = parseCount(row.recusedRaw) ?? 0;
    const ruleRaw = row.ruleRaw;
    const meeting = parseDate(row.meetingRaw);
    const notice = parseDate(row.noticeRaw);
    const published = parseDate(row.publishedRaw);
    const noticeDays = parseCount(row.noticeDaysRaw) ?? DEFAULT_NOTICE_DAYS;

    /* 1. 성립 정족수 */
    if (total === null || present === null || total <= 0 || present < 0) {
      add("numbers_missing", "high", row.i, { n: 1 });
    } else {
      const th = thresholds(total, present, ruleRaw, row.voteRuleRaw);
      if (present > total) {
        add("present_over", "high", row.i, { n: 1, max: total });
      } else if (present < th.requiredPresent) {
        const f = findings.find((x) => x.code === "quorum_short");
        add("quorum_short", "high", row.i, { n: 1, need: th.requiredPresent });
        if (f) f.data.need = Math.max(f.data.need || 0, th.requiredPresent);
      } else {
        pts.quorum = 18;
      }
    }

    /* 2·3·4. 표 산술과 가결 정족수 */
    if (yes === null || no === null || abstain === null || recused === null) {
      add("numbers_missing", "high", row.i, { n: 1 });
    } else if (total !== null) {
      const valid = yes + no;
      const nonNegative = yes >= 0 && no >= 0 && abstain >= 0 && recused >= 0;
      const counted = yes + no + abstain;
      const voters = present === null ? null : present - recused;
      if (!nonNegative) {
        add("vote_negative", "high", row.i, { n: 1 });
      } else if (voters !== null && counted !== voters) {
        add("vote_sum", "high", row.i, { n: 1, diff: counted - voters });
        if (counted > (present || 0)) add("vote_over_present", "high", row.i, { n: 1 });
      } else {
        pts.count = 12;
      }
      const th = thresholds(total, present, ruleRaw, row.voteRuleRaw);
      const required = th.requiredVote(Math.max(1, valid));
      if (valid === 0) {
        add("vote_none", "med", row.i, { n: 1 });
      } else if (yes < required) {
        const claimsPass = resultOf(row.resultRaw) === "pass";
        add("vote_short", "high", row.i, { n: 1, need: required, claims: claimsPass ? 1 : 0 });
        if (claimsPass) add("outcome_mismatch", "high", row.i, { n: 1, said: "pass" });
      } else if (yes <= no) {
        add("vote_tie", "high", row.i, { n: 1 });
      } else {
        pts.vote = 20;
      }

      /* 4. 회피 */
      if (recused > 0) {
        if (recused > (present || 0)) {
          add("recusal_over", "high", row.i, { n: 1 });
        } else if (!norm(row.reason)) {
          add("recusal_reason", "med", row.i, { n: 1 });
        } else {
          pts.recusal = 10;
        }
      } else {
        pts.recusal = 10;
      }
    }

    /* 5. 공고 기한 */
    if (!notice) {
      add("notice_missing", "med", row.i, { n: 1 });
    } else if (!meeting) {
      add("notice_missing", "med", row.i, { n: 1 });
    } else {
      const days = dayDiff(notice, meeting);
      if (days < 0) add("notice_future", "high", row.i, { n: 1, days: Math.abs(days) });
      else if (days < noticeDays) add("notice_short", "high", row.i, { n: 1, days, need: noticeDays });
      else pts.notice = 12;
    }

    /* 6. 결과 기재 */
    if (!meeting) {
      /* 아래 identity 에서 잡는다 */
    } else if (yes === null || no === null) {
      /* numbers_missing 에서 잡는다 */
    } else {
      const said = resultOf(row.resultRaw);
      const valid = yes + no;
      const th = thresholds(total ?? 0, present ?? 0, ruleRaw, row.voteRuleRaw);
      const required = th.requiredVote(Math.max(1, valid));
      if (!said) add("outcome_missing", "med", row.i, { n: 1 });
      else if (said === "hold") {
        if (valid === 0) pts.outcome = 10;
        else add("outcome_mismatch", "med", row.i, { n: 1, said: "hold" });
      } else if (said === "pass") {
        if (yes >= required && yes > no) pts.outcome = 10;
        else add("outcome_mismatch", "high", row.i, { n: 1, said: "pass" });
      } else if (said === "fail") {
        if (!(yes >= required && yes > no)) pts.outcome = 10;
        else add("outcome_mismatch", "high", row.i, { n: 1, said: "fail" });
      }
    }

    /* 7. 회의록 공개 */
    if (!published) {
      add("minutes_missing", "low", row.i, { n: 1 });
    } else if (!meeting) {
      add("minutes_missing", "low", row.i, { n: 1 });
    } else {
      minutesCounted++;
      const days = dayDiff(meeting, published);
      if (days < 0) add("minutes_order", "med", row.i, { n: 1, days: Math.abs(days) });
      else if (days > DEFAULT_MINUTES_DAYS) add("minutes_late", "med", row.i, { n: 1, days, need: DEFAULT_MINUTES_DAYS });
      else { pts.minutes = 8; minutesOnTime++; }
    }

    /* 8. 식별·일자 */
    let identBad = 0;
    if (!norm(row.committee)) { add("committee_missing", "low", row.i, { n: 1 }); identBad++; }
    if (!norm(row.item)) { add("item_missing", "low", row.i, { n: 1 }); identBad++; }
    if (!norm(row.title)) { add("title_missing", "low", row.i, { n: 1 }); identBad++; }
    if (!meeting) {
      add("date_unparsable", "med", row.i, { n: 1, sample: row.meetingRaw });
      identBad++;
    } else {
      if (meeting.getTime() > today.getTime()) { add("date_future", "med", row.i, { n: 1 }); identBad++; }
      if (meeting.getUTCFullYear() < 2000) { add("date_old", "low", row.i, { n: 1 }); identBad++; }
    }
    if (norm(row.item) && meeting) {
      const key = `${norm(row.committee)}|${meeting.toISOString().slice(0, 10)}|${norm(row.item)}`;
      if (seen.has(key)) { add("item_dup", "med", row.i, { n: 1, other: seen.get(key) }); identBad++; }
      else seen.set(key, row.i);
    }
    if (!identBad) pts.identity = 10;

    const score = round1(Object.values(pts).reduce((a, b) => a + b, 0));
    const item = {
      i: row.i,
      title: norm(row.title) || `#${row.i}`,
      committee: norm(row.committee),
      meeting: meeting ? meeting.toISOString().slice(0, 10) : "",
      item: norm(row.item),
      total, present: present ?? 0, yes: yes ?? 0, no: no ?? 0, abstain, recused,
      votes: (yes ?? 0) + (no ?? 0) + abstain,
      result: resultOf(row.resultRaw),
      resultRaw: norm(row.resultRaw),
      noticeDays: notice && meeting ? dayDiff(notice, meeting) : null,
      publishDays: published && meeting ? dayDiff(meeting, published) : null,
      pts, score,
    };
    rowScore.push(item);
    items.push(item);
  }

  const axes = {};
  for (const a of AXES) {
    const earned = items.reduce((s, it) => s + it.pts[a.key], 0);
    axes[a.key] = Math.round((earned / Math.max(1, items.length)) * 10) / 10;
  }

  const counts = { high: 0, med: 0, low: 0 };
  const severityOf = (f) => (f.severity === "high" || f.severity === "med" || f.severity === "low" ? f.severity : "med");
  for (const f of findings) counts[severityOf(f)]++;

  let score = 0;
  for (const a of AXES) score += axes[a.key];
  score = Math.round(score * 10) / 10;

  const stats = {
    rows: items.length,
    committees: new Set(items.map((x) => x.committee).filter(Boolean)).size,
    meetings: new Set(items.map((x) => x.meeting).filter(Boolean)).size,
    passed: items.filter((x) => x.score >= 100).length,
    quorumOk: items.filter((x) => x.pts.quorum === 18).length,
    voteOk: items.filter((x) => x.pts.vote === 20).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    minutesOnTime,
    minutesCounted,
    worst: rowScore.slice().sort((a, b) => a.score - b.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[severityOf(a)] - order[severityOf(b)]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows: items, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Committee", "Meeting", "Item", "Agenda", "Members", "Present", "For", "Against", "Abstain", "Recused", "Result", "Notice days", "Publish days", "Row score"]
    : ["행", "위원회", "회의일", "안건번호", "안건명", "재적", "출석", "찬성", "반대", "기권", "회피", "결과", "공고일수", "공개일수", "행 점수"];
  const lines = [head.join(",")];
  const resName = (v) => (en ? { pass: "passed", fail: "rejected", hold: "held", "": "missing" }[v] : { pass: "가결", fail: "부결", hold: "보류", "": "없음" }[v]);
  for (const row of r.rows) {
    const cells = [
      String(row.i), row.committee, row.meeting, row.item, row.title,
      String(row.total ?? ""), String(row.present), String(row.yes), String(row.no), String(row.abstain), String(row.recused),
      resName(row.result), String(row.noticeDays ?? ""), String(row.publishDays ?? ""), row.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
