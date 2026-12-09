import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, parseCount, ratioOf, thresholds,
  resultOf, gradeOf, toCsv, AXES, DEFAULT_NOTICE_DAYS, DEFAULT_MINUTES_DAYS, VERSION,
} from "../assets/quorum.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });
const code = (r, c) => r.findings.find((f) => f.code === c);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"가결, 보류",기록물평가심의회,2026-03-10', ",")).toEqual([
      "가결, 보류", "기록물평가심의회", "2026-03-10",
    ]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("위원회\t회의일\t안건번호\t안건명\n기록물평가심의회\t2026-03-10\t2026-01\t가");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].meetingRaw).toBe("2026-03-10");
    expect(t.rows[0].item).toBe("2026-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("위원회명,개최일,안건,안건제목,재적위원,출석위원,찬성수,반대수\n심의회,2026-03-10,01,가,7,6,5,1");
    expect(t.rows[0].committee).toBe("심의회");
    expect(t.rows[0].title).toBe("가");
    expect(t.rows[0].presentRaw).toBe("6");
  });
  it("정족수 열이 없으면 기본값을 쓴다", () => {
    const r = run("위원회,회의일,안건번호,안건명,재적,출석,찬성,반대,공고일,결과,공개일\n심의회,2026-03-10,01,가,7,4,3,1,2026-03-03,가결,2026-03-20");
    expect(r.ok).toBe(true);
    expect(DEFAULT_NOTICE_DAYS).toBe(7);
    expect(r.rows[0].noticeDays).toBe(7);
  });
});

describe("날짜·숫자", () => {
  it("여러 형식의 날짜를 읽는다", () => {
    expect(parseDate("2026-03-10").toISOString().slice(0, 10)).toBe("2026-03-10");
    expect(parseDate("2026.3.10.").toISOString().slice(0, 10)).toBe("2026-03-10");
    expect(parseDate("2026년 3월 10일").toISOString().slice(0, 10)).toBe("2026-03-10");
  });
  it("없는 날짜는 null", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("2025-13-01")).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(parseDate("삼월")).toBeNull();
  });
  it("숫자와 단위를 읽는다", () => {
    expect(parseCount("7")).toBe(7);
    expect(parseCount("7명")).toBe(7);
    expect(parseCount(" 6 ")).toBe(6);
    expect(parseCount("")).toBeNull();
    expect(parseCount("여섯")).toBeNull();
  });
  it("정족수 비율을 읽는다", () => {
    expect(ratioOf("")).toBe(0.5);
    expect(ratioOf("과반수")).toBe(0.5);
    expect(ratioOf("3분의2")).toBeCloseTo(2 / 3);
    expect(ratioOf("2/3")).toBeCloseTo(2 / 3);
    expect(ratioOf("Two-thirds")).toBeCloseTo(2 / 3);
  });
  it("정족수 문턱을 계산한다", () => {
    const th = thresholds(7, 0, "", "");
    expect(th.requiredPresent).toBe(4);
    expect(th.requiredVote(5)).toBe(3);
    expect(th.requiredVote(6)).toBe(4);
    const t2 = thresholds(7, 0, "3분의2", "3분의2");
    expect(t2.requiredPresent).toBe(5);
    expect(t2.requiredVote(5)).toBe(4);
    expect(t2.requiredVote(6)).toBe(4);
  });
  it("결과 표기를 읽는다", () => {
    expect(resultOf("가결")).toBe("pass");
    expect(resultOf("부결")).toBe("fail");
    expect(resultOf("보류")).toBe("hold");
    expect(resultOf("Passed")).toBe("pass");
    expect(resultOf("Rejected")).toBe("fail");
    expect(resultOf("")).toBe("");
  });
  it("등급을 나눈다", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
});

describe("표본 판정", () => {
  const bad = run(SAMPLE_BAD_KO);
  const clean = run(SAMPLE_CLEAN_KO);
  const badEn = run(SAMPLE_BAD_EN);
  const cleanEn = run(SAMPLE_CLEAN_EN);

  it("손볼 표본 — 80.8 B", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(80.8);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("partial");
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.meetings).toBe(9);
    expect(bad.stats.findings).toBe(11);
    expect(bad.stats.highCount).toBe(6);
    expect(bad.stats.medCount).toBe(4);
    expect(bad.stats.lowCount).toBe(1);
    expect(bad.stats.worst.i).toBe(3);
    expect(bad.stats.worst.score).toBe(62);
    expect(bad.stats.avgRow).toBe(80.7);
    expect(bad.stats.minutesOnTime).toBe(9);
    expect(bad.stats.minutesCounted).toBe(11);
  });

  it("정족수를 갖춘 표본 — 100 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.stats.rows).toBe(10);
    expect(clean.stats.quorumOk).toBe(10);
    expect(clean.stats.voteOk).toBe(10);
    expect(clean.stats.minutesOnTime).toBe(10);
    expect(clean.stats.worst.score).toBe(100);
  });

  it("성립 정족수 미달은 3행", () => {
    expect(code(bad, "quorum_short").rows).toEqual([3]);
    expect(bad.rows[2].pts.quorum).toBe(0);
  });
  it("출석이 재적보다 많은 10행", () => {
    expect(code(bad, "present_over").rows).toEqual([10]);
  });
  it("가결 정족수 미달은 7·9행", () => {
    expect(code(bad, "vote_short").rows).toEqual([7, 9]);
  });
  it("표의 합이 어긋난 6행", () => {
    expect(code(bad, "vote_sum").rows).toEqual([6]);
  });
  it("회피 사유가 빈 5행", () => {
    expect(code(bad, "recusal_reason").rows).toEqual([5]);
  });
  it("공고가 짧은 다섯 행", () => {
    expect(code(bad, "notice_short").rows).toEqual([1, 3, 4, 8, 10]);
  });
  it("회의록 공개가 늦은 행", () => {
    expect(code(bad, "minutes_late").rows).toEqual([3, 11]);
    expect(code(bad, "minutes_missing").rows).toEqual([6]);
  });
  it("결과 기재가 표와 다른 행", () => {
    expect(code(bad, "outcome_mismatch").rows).toEqual([2, 7, 9]);
    expect(code(bad, "outcome_missing").rows).toEqual([8]);
  });
  it("같은 안건번호가 두 번 있는 12행", () => {
    expect(code(bad, "item_dup").rows).toEqual([12]);
  });
  it("여덟 축의 합이 점수다", () => {
    const sum = AXES.reduce((s, a) => s + bad.axes[a.key], 0);
    expect(Math.round(sum * 10) / 10).toBe(bad.score);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("영문 표본도 같은 점수", () => {
    expect(badEn.score).toBe(bad.score);
    expect(cleanEn.score).toBe(clean.score);
    expect(badEn.findings.map((f) => f.code)).toEqual(bad.findings.map((f) => f.code));
  });
});

describe("CSV 내보내기", () => {
  const r = run(SAMPLE_BAD_KO);
  it("머리글과 12행을 쓴다", () => {
    const lines = toCsv(r, "ko").trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0]).toContain("위원회");
    expect(lines[0]).toContain("회의일");
  });
  it("영문 머리글", () => {
    expect(toCsv(r, "en").split("\n")[0]).toContain("Committee");
  });
  it("따옴표가 필요한 칸을 감싼다", () => {
    const t = run("위원회,회의일,안건번호,안건명,재적,출석,찬성,반대,공고일,결과\n심의회,2026-03-10,01,\"가, 나\",7,4,3,1,2026-03-03,가결");
    const line = toCsv(t, "ko").split("\n")[1];
    expect(line).toContain('"가, 나"');
  });
});

describe("메타", () => {
  it("버전과 기본값", () => {
    expect(VERSION).toBe("1.0.0");
    expect(DEFAULT_MINUTES_DAYS).toBe(14);
  });
});
