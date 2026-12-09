/*!
 * app.js — Quorum 화면. 셈은 quorum.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, DEFAULT_NOTICE_DAYS, DEFAULT_MINUTES_DAYS, parseDate, resultOf, VERSION, RULE_DATE } from "./quorum.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `안건 ${NF.format(s.stats.rows)}건 · 회의 ${NF.format(s.stats.meetings)}회 · 성립 ${NF.format(s.stats.quorumOk)}건 · 가결 ${NF.format(s.stats.voteOk)}건 · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 회의일(또는 안건) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 회의록 원본과 공고문을 눈으로 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      numbers_missing: { title: () => "숫자를 읽지 못했습니다", text: (d) => `${NF.format(d.n)}건의 재적·출석·찬반 가운데 숫자가 아니거나 비어 있습니다.` },
      present_over: { title: () => "출석이 재적보다 많습니다", text: (d) => `${NF.format(d.n)}건의 출석이 재적 ${NF.format(d.max || 0)}명을 넘습니다. 재적과 출석을 다시 세세요.` },
      quorum_short: { title: () => "성립 정족수에 못 미칩니다", text: (d) => `${NF.format(d.n)}건이 정족수 ${NF.format(d.need || 0)}명에 미달합니다. 이 안건의 의결은 성립하지 않습니다.` },
      vote_negative: { title: () => "표에 음수가 있습니다", text: (d) => `${NF.format(d.n)}건의 찬성·반대·기권·회피에 음수가 적혀 있습니다.` },
      vote_sum: { title: () => "표의 합이 출석과 다릅니다", text: (d) => `${NF.format(d.n)}건에서 찬성+반대+기권이 출석−회피와 ${NF.format(Math.abs(d.diff || 0))}표 어긋납니다.` },
      vote_over_present: { title: () => "표가 출석보다 많습니다", text: (d) => `${NF.format(d.n)}건의 표 합계가 출석 인원을 넘습니다.` },
      vote_none: { title: () => "표가 비어 있습니다", text: (d) => `${NF.format(d.n)}건에 찬성·반대가 없습니다. 보류라면 결과를 “보류”로 적으세요.` },
      vote_short: { title: () => "가결 정족수에 못 미칩니다", text: (d) => `${NF.format(d.n)}건이 유효표 기준 ${NF.format(d.need || 0)}표에 미달합니다${d.claims ? " — 그런데 결과는 가결로 적혀 있습니다" : ""}.` },
      vote_tie: { title: () => "찬반이 같습니다", text: (d) => `${NF.format(d.n)}건에서 찬성과 반대가 같아 가결되지 않습니다.` },
      recusal_over: { title: () => "회피가 출석보다 많습니다", text: (d) => `${NF.format(d.n)}건의 회피 인원이 출석 인원을 넘습니다.` },
      recusal_reason: { title: () => "회피 사유가 비었습니다", text: (d) => `${NF.format(d.n)}건에 회피한 위원이 있는데 사유가 적혀 있지 않습니다. 회의록에 사유를 남기세요.` },
      notice_missing: { title: () => "공고일이 없습니다", text: (d) => `${NF.format(d.n)}건에 회의 공고일이 비어 있습니다. 공고 기한을 견줄 수 없습니다.` },
      notice_future: { title: () => "공고일이 회의일보다 늦습니다", text: (d) => `${NF.format(d.n)}건의 공고일이 회의일보다 ${NF.format(d.days || 0)}일 늦습니다.` },
      notice_short: { title: () => "공고가 기한에 못 미칩니다", text: (d) => `${NF.format(d.n)}건이 회의 ${NF.format(d.days || 0)}일 전에 공고됐습니다. 기한은 ${NF.format(d.need || DEFAULT_NOTICE_DAYS)}일입니다.` },
      outcome_missing: { title: () => "결과가 적히지 않았습니다", text: (d) => `${NF.format(d.n)}건에 가결·부결·보류 가운데 무엇인지 적혀 있지 않습니다.` },
      outcome_mismatch: { title: () => "결과가 표와 다릅니다", text: (d) => `${NF.format(d.n)}건의 결과 기재가 표 계산과 다릅니다. 표를 고치거나 결과를 다시 적으세요.` },
      minutes_missing: { title: () => "회의록 공개일이 없습니다", text: (d) => `${NF.format(d.n)}건에 회의록 공개일이 비어 있습니다.` },
      minutes_order: { title: () => "공개일이 회의일보다 앞섭니다", text: (d) => `${NF.format(d.n)}건의 공개일이 회의일보다 ${NF.format(d.days || 0)}일 앞입니다.` },
      minutes_late: { title: () => "회의록 공개가 늦었습니다", text: (d) => `${NF.format(d.n)}건이 의결 뒤 ${NF.format(d.days || 0)}일 만에 공개됐습니다. 기한은 ${NF.format(d.need || DEFAULT_MINUTES_DAYS)}일입니다.` },
      committee_missing: { title: () => "위원회 이름이 없습니다", text: (d) => `${NF.format(d.n)}건에 위원회명이 비어 있습니다.` },
      item_missing: { title: () => "안건번호가 없습니다", text: (d) => `${NF.format(d.n)}건에 안건번호가 비어 있습니다. 회의록과 대조할 수 없습니다.` },
      title_missing: { title: () => "안건명이 없습니다", text: (d) => `${NF.format(d.n)}건에 안건명이 비어 있습니다.` },
      date_unparsable: { title: () => "회의일을 읽지 못했습니다", text: (d) => `${NF.format(d.n)}건: “${d.sample || "—"}”. 2026-03-10 또는 2026.03.10 형식으로 적어 주세요.` },
      date_future: { title: () => "회의일이 미래입니다", text: (d) => `${NF.format(d.n)}건의 회의일이 오늘 이후입니다.` },
      date_old: { title: () => "회의일이 2000년 이전입니다", text: (d) => `${NF.format(d.n)}건의 회의일이 2000년보다 앞입니다.` },
      item_dup: { title: () => "같은 안건번호가 두 번 있습니다", text: (d) => `${NF.format(d.n)}건이 같은 회의에서 같은 안건번호를 씁니다(먼저 나온 행 ${NF.format(d.other || 0)}).` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 회의록 원본과 공고문을 눈으로 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      quorum: "재적위원 수와 출석위원 수를 회의록 서명란에서 다시 세고, 정족수에 못 미친 안건은 재상정하세요.",
      vote: "유효표(찬성+반대)를 다시 세고, 가결 기준에 못 미친 안건은 결과를 부결로 고치거나 다시 의결하세요.",
      count: "찬성·반대·기권의 합이 출석에서 회피를 뺀 수와 같은지 맞추세요.",
      recusal: "회피한 위원과 사유를 회의록에 적고, 회피자를 유효표에서 빼고 세세요.",
      notice: "회의일에서 공고일을 뺀 일수가 기한 이상인지 확인하고, 늦었다면 사유를 남기세요.",
      outcome: "결과 칸에 가결·부결·보류를 적고, 표 계산과 같은지 확인하세요.",
      minutes: "의결일부터 14일 안에 회의록을 공개하고 공개일을 대장에 적으세요.",
      identity: "위원회·회의일·안건번호를 채우고, 같은 회의에서 안건번호가 겹치지 않게 하세요.",
    },
    report: (r) => [
      `안건 ${NF.format(r.stats.rows)}건(회의 ${NF.format(r.stats.meetings)}회)의 의결 기록을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `재적 과반수 출석을 갖춘 안건은 ${NF.format(r.stats.quorumOk)}건, 유효표 과반수 찬성을 얻은 안건은 ${NF.format(r.stats.voteOk)}건이며, 의결일부터 ${DEFAULT_MINUTES_DAYS}일 안에 공개된 회의록은 ${NF.format(r.stats.minutesOnTime)}/${NF.format(r.stats.minutesCounted)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 안건 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      "이 도구는 대장에 적힌 값만 봅니다. 회의록 원본과 서명, 위원의 실제 출석, 회피 사유의 타당성, 위원 자격, 규정의 개별 예외는 확인하지 못합니다. 기본값은 재적 과반수 출석·유효표 과반수 찬성, 공고 7일·회의록 공개 14일이며, 기관 규정이 다르면 그 기준을 따릅니다.",
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}건`,
    identNote: (n) => `${NF.format(n)}건`,
    identEmpty: "조건에 맞는 안건이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. 판정 칸의 이름이 그 안건이 어긴 첫 신호입니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 대장 — 남은 것은 회의록 원본 확인",
      partial: "손볼 안건이 있는 대장 — 점수가 낮은 안건부터",
      poor: "먼저 고칠 곳이 많은 대장 — 정족수와 공고",
    },
    verdict: { ok: "정상", quorum: "정족수", vote: "표결", count: "표 산술", recusal: "회피", notice: "공고", outcome: "결과", minutes: "공개", identity: "식별" },
    res: { pass: "가결", fail: "부결", hold: "보류", "": "—" },
    days: (n) => (n == null ? "—" : `${NF.format(n)}일`),
    itemCell: (r) => `${r.item || "—"} · ${r.title}`,
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} items · ${NF.format(s.stats.meetings)} meetings · ${NF.format(s.stats.quorumOk)} quorate · ${NF.format(s.stats.voteOk)} passed · rules ${s.ruleDate}`,
    empty: "Waiting for a ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No meeting (or item) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking the minutes and the notice by eye.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      numbers_missing: { title: () => "Numbers could not be read", text: (d) => `${NF.format(d.n)} rows have a non-numeric or empty member, attendance or vote count.` },
      present_over: { title: () => "More present than members", text: (d) => `${NF.format(d.n)} rows show more present than the ${NF.format(d.max || 0)} members. Count again.` },
      quorum_short: { title: () => "Below the quorum", text: (d) => `${NF.format(d.n)} items fall short of the quorum of ${NF.format(d.need || 0)}. The decision was not validly made.` },
      vote_negative: { title: () => "A negative vote count", text: (d) => `${NF.format(d.n)} rows carry a negative for, against, abstain or recused count.` },
      vote_sum: { title: () => "Votes do not add up", text: (d) => `In ${NF.format(d.n)} rows, for + against + abstain differs from present − recused by ${NF.format(Math.abs(d.diff || 0))}.` },
      vote_over_present: { title: () => "More votes than voters", text: (d) => `${NF.format(d.n)} rows count more votes than the members present.` },
      vote_none: { title: () => "No votes recorded", text: (d) => `${NF.format(d.n)} rows have no for or against count. If the item was held, record it as held.` },
      vote_short: { title: () => "Below the passage threshold", text: (d) => `${NF.format(d.n)} items fall short of ${NF.format(d.need || 0)} valid votes${d.claims ? " — yet the result says passed" : ""}.` },
      vote_tie: { title: () => "A tied vote", text: (d) => `${NF.format(d.n)} items have equal for and against, so they do not pass.` },
      recusal_over: { title: () => "More recused than present", text: (d) => `${NF.format(d.n)} rows recuse more members than are present.` },
      recusal_reason: { title: () => "No reason for the recusal", text: (d) => `${NF.format(d.n)} rows have a recused member with no reason recorded. Write the reason in the minutes.` },
      notice_missing: { title: () => "No notice date", text: (d) => `${NF.format(d.n)} rows have no meeting notice date, so the notice period cannot be checked.` },
      notice_future: { title: () => "Notice after the meeting", text: (d) => `${NF.format(d.n)} rows were noticed ${NF.format(d.days || 0)} days after the meeting.` },
      notice_short: { title: () => "Notice too short", text: (d) => `${NF.format(d.n)} meetings were noticed ${NF.format(d.days || 0)} days ahead. The minimum is ${NF.format(d.need || DEFAULT_NOTICE_DAYS)} days.` },
      outcome_missing: { title: () => "No outcome recorded", text: (d) => `${NF.format(d.n)} rows do not say whether the item passed, was rejected or was held.` },
      outcome_mismatch: { title: () => "Outcome contradicts the votes", text: (d) => `${NF.format(d.n)} rows record an outcome that the vote count does not support.` },
      minutes_missing: { title: () => "No minutes publication date", text: (d) => `${NF.format(d.n)} rows have no date for publishing the minutes.` },
      minutes_order: { title: () => "Minutes dated before the meeting", text: (d) => `${NF.format(d.n)} rows publish the minutes ${NF.format(d.days || 0)} days before the meeting.` },
      minutes_late: { title: () => "Minutes published late", text: (d) => `${NF.format(d.n)} sets of minutes appeared ${NF.format(d.days || 0)} days after the decision. The limit is ${NF.format(d.need || DEFAULT_MINUTES_DAYS)} days.` },
      committee_missing: { title: () => "No committee name", text: (d) => `${NF.format(d.n)} rows omit the committee.` },
      item_missing: { title: () => "No item number", text: (d) => `${NF.format(d.n)} rows omit the item number, so they cannot be matched to the minutes.` },
      title_missing: { title: () => "No agenda title", text: (d) => `${NF.format(d.n)} rows omit the agenda title.` },
      date_unparsable: { title: () => "The meeting date cannot be read", text: (d) => `${NF.format(d.n)} rows: “${d.sample || "—"}”. Write 2026-03-10 or 2026.03.10.` },
      date_future: { title: () => "The meeting date is in the future", text: (d) => `${NF.format(d.n)} rows are dated after today.` },
      date_old: { title: () => "The meeting date is before 2000", text: (d) => `${NF.format(d.n)} rows predate 2000.` },
      item_dup: { title: () => "The same item number twice", text: (d) => `${NF.format(d.n)} rows repeat an item number in one meeting (first on row ${NF.format(d.other || 0)}).` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the minutes and the notice by eye.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      quorum: "Recount members and attendance from the signature page; re-table any item decided without a quorum.",
      vote: "Recount the valid votes; correct the outcome to rejected, or decide the item again.",
      count: "Make for + against + abstain equal present minus recused.",
      recusal: "Record which member was recused and why, and count the valid votes without them.",
      notice: "Check that the days between notice and meeting reach the minimum; record a reason if not.",
      outcome: "Write passed, rejected or held in the outcome column and check it against the votes.",
      minutes: "Publish the minutes within 14 days of the decision and record the date.",
      identity: "Fill the committee, meeting date and item number, and keep item numbers unique within a meeting.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} agenda items across ${NF.format(r.stats.meetings)} meetings were judged on eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.quorumOk)} items had a quorum of the membership and ${NF.format(r.stats.voteOk)} won a majority of valid votes; ${NF.format(r.stats.minutesOnTime)} of ${NF.format(r.stats.minutesCounted)} sets of minutes appeared within ${DEFAULT_MINUTES_DAYS} days of the decision.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average item scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      "This tool sees only the values written in the ledger. It cannot see the signed minutes, the members who actually attended, whether a recusal reason is sound, member eligibility, or individual exceptions in the rules. Defaults are a majority of members present, a majority of valid votes, 7 days' notice and publication within 14 days; where an institution's rules differ, those rules govern.",
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} items`,
    identNote: (n) => `${NF.format(n)} items`,
    identEmpty: "No item matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} items shown. The name in the verdict column is the first signal the item breaks.` : "—"),
    band: {
      ready: "A ledger fit to keep — what remains is the signed minutes",
      partial: "Items to work on — start with the lowest score",
      poor: "Many places to fix first — quorum and notice",
    },
    verdict: { ok: "ok", quorum: "quorum", vote: "votes", count: "count", recusal: "recusal", notice: "notice", outcome: "outcome", minutes: "minutes", identity: "identity" },
    res: { pass: "passed", fail: "rejected", hold: "held", "": "—" },
    days: (n) => (n == null ? "—" : `${NF.format(n)}d`),
    itemCell: (r) => `${r.item || "—"} · ${r.title}`,
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-meetings"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-meetings").textContent = NF.format(r.stats.meetings);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? d1(worst.score) : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
}

function verdictOf(row) {
  if (row.pts.quorum === 0) return "quorum";
  if (row.pts.vote === 0) return "vote";
  if (row.pts.count === 0) return "count";
  if (row.pts.recusal === 0) return "recusal";
  if (row.pts.notice === 0) return "notice";
  if (row.pts.outcome === 0) return "outcome";
  if (row.pts.minutes === 0) return "minutes";
  if (row.pts.identity === 0) return "identity";
  return "ok";
}

function matchFilter(row, key) {
  if (key === "all") return true;
  if (key === "quorum") return row.pts.quorum === 0;
  if (key === "vote") return row.pts.vote === 0 || row.pts.count === 0;
  if (key === "notice") return row.pts.notice === 0;
  return row.pts.minutes === 0;
}

function renderTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => matchFilter(row, codeFilter));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const v = verdictOf(row);
    const cells = [
      [row.meeting || "—", ""],
      [t.itemCell(row), ""],
      [`${row.present} / ${row.total ?? "—"}`, row.pts.quorum === 0 ? "bad" : ""],
      [`${row.yes} · ${row.no} · ${row.abstain}`, row.pts.vote === 0 || row.pts.count === 0 ? "bad" : ""],
      [t.days(row.noticeDays), row.pts.notice === 0 ? "bad" : ""],
      [t.days(row.publishDays), row.pts.minutes === 0 ? "bad" : ""],
      [t.verdict[v], v === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Committee decision verdict — Quorum" : "위원회 의결 판정 — Quorum"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("quorum-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("quorum-ledger.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
