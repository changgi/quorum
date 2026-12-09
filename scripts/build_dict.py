#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Quorum 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Quorum — was this decision validly made",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Was this decision validly made",
        "og:description": "Members, attendance, votes, recusals, notice and publication on eight signals. Items that fail a quorum are named by row. The ledger is never sent.",
        "twitter:title": "Quorum — was this decision validly made",
        "twitter:description": "Quorum, vote arithmetic, recusal, notice and minutes on one screen. In the browser only.",
        "description": "Judge a committee decision ledger on quorum, the passage threshold, vote arithmetic, recusal, notice, the recorded outcome, minutes publication and identity, and see which items were decided without a valid quorum. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Quorum 홈": "Quorum home",
    "위원회 의결 판정": "Committee decision check",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "안건": "Items",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "대장 넣기로 바로 가기": "Skip to the ledger input",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 안건은": "Was this decision",
    "적법하게 의결됐는가": "validly made",
    "위원회 의결 대장을 그대로 넣으면 안건마다 여덟 신호 — 재적 대비 출석(성립 정족수), 유효표 대비 찬성(가결 정족수), 찬반기권의 산술, 회피자의 처리와 사유, 회의 전 공고 기한, 결과 기재와 표의 일치, 의결 뒤 회의록 공개, 안건·회의 식별 — 를 견주어 의결이 성립하지 않은 안건을 가려냅니다. 어긋난 행 번호와 늦은 날수를 함께 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the committee decision ledger as it is: for each item Quorum compares eight signals — attendance against the membership, the majority of valid votes, the arithmetic of for and against, the handling and reason of any recusal, the notice period before the meeting, the outcome recorded against the votes, publication of the minutes, and the identity of item and meeting — and shows which items were decided without a valid quorum. The row numbers and the days late are written beside it, with an order to fix them. The ledger is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "7일": "7 days",
    "공고 기한": "notice period",
    "14일": "14 days",
    "공개 기한": "publication limit",
    "전송": "sent",
    "표본 · 한빛공원관리공단 기록물평가심의회 2026년": "Sample · Hanbit Park Management Corporation Records Appraisal Committee, 2026",
    "12행 · 9회의": "12 rows · 9 meetings",
    "지적 11건": "11 findings",
    "정족수": "Quorum",
    "표 산술": "Vote count",
    "공고": "Notice",
    "공개": "Minutes",
    "출석": "Present",
    "개인정보 포함 기록물 공개": "Disclosure of personal-data records",
    "정족수 미달": "below quorum",
    "보존기간 영구 전환": "Retention to permanent",
    "3분의2 미달": "under two-thirds",
    "2027년 수집 계획": "Collection plan for 2027",
    "찬반 동수": "tied vote",
    "성립": "quorate",
    "가결": "passed",
    "공개 적시": "minutes on time",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "표본 의결 대장 판정 요약": "Sample decision ledger verdict summary",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Ledger",
    "의결 대장을 그대로 넣으세요": "Paste the decision ledger as it is",
    "머리글 한 줄과 안건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 정족수·가결기준 열이 없으면 재적 과반수 출석·유효표 과반수 찬성으로 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per agenda item is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Without quorum or vote-rule columns, a majority of members present and a majority of valid votes are assumed. The ledger is read in the browser only.",
    "위원회 의결 대장": "Committee decision ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 손볼 곳이 많은 대장": "Sample — a ledger with many places to fix",
    "표본 — 정족수를 갖춘 대장": "Sample — a ledger that meets the quorum",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 위원회, 회의일, 안건번호, 안건명, 재적, 출석, 찬성, 반대, 기권, 회피, 회피사유, 정족수, 가결기준, 공고일, 공고기한, 결과, 공개일. 열 이름이 조금 달라도 알아보고, 없는 열은 기본값으로 봅니다.": "Header example — committee, meeting date, item number, agenda title, members, present, for, against, abstain, recused, recusal reason, quorum, vote rule, notice date, notice days, result, published date. Column names may differ slightly; absent columns take the default.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장의 의결은 성립하나": "Do these decisions hold",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(회의록 원본, 위원의 실제 출석, 회피 사유의 타당성, 규정의 개별 예외)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: the signed minutes, the members who actually attended, whether a recusal reason is sound, and individual exceptions in the rules.",
    "의결 정합 점수": "Decision compliance score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Filter by severity",
    # ── 03 안건 ──────────────────────────────────────────────────
    "03 — 안건": "03 — Items",
    "어느 안건부터 손볼까": "Which item to fix first",
    "막대 하나가 안건 하나이고, 길이는 그 안건의 점수입니다. 점수가 낮은 안건부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 안건은 표시를 붙였습니다.": "One bar is one agenda item and its length is that item's score. Fixing the lowest items first raises the whole ledger fastest. Items under 90 are marked.",
    "안건별 점수": "Score by item",
    "90점 이상": "90 or above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "회의": "Meetings",
    "안건 평균": "item average",
    "가장 낮은 안건": "lowest item",
    "안건과 표": "Items and votes",
    "문제 유형 필터": "Filter by problem type",
    "표결": "Votes",
    "회의일": "Meeting",
    "출석 / 재적": "Present / members",
    "찬성 · 반대 · 기권": "For · against · abstain",
    "판정": "Verdict",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 안건 수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same ledger in again and record how the score and the number of flagged items move.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(안건 수, 회의 수, 적용한 정족수와 근거)을 함께 적습니다. 이 보고서는 의결을 대신하지 않고, 점검 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — item count, meeting count, the quorum applied and its basis. This report does not replace the decision; it leaves the evidence to bring to a review meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──────────────────────────────────────────────────
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "정족수는 재적과 유효표로 센다": "A quorum is counted from members and valid votes",
    "성립 정족수는 재적위원의 과반수(7명이면 4명) 출석으로 봅니다. 가결 정족수는 유효표(찬성+반대)의 과반수 찬성이며, 기권과 회피는 유효표에서 빼고 셉니다. 정족수·가결기준 열에 3분의2처럼 다른 기준을 적으면 그 기준으로 계산하고, 결과 기재가 그 계산과 맞는지도 견줍니다.": "The quorum is a majority of the members present — four of seven. Passage needs a majority of the valid votes (for plus against); abstentions and recusals are left out. Where the quorum or vote-rule column says two-thirds, that rule is used, and the recorded outcome is checked against it.",
    "공고 7일, 회의록 14일": "Seven days' notice, fourteen for the minutes",
    "회의는 개최 7일 전까지 공고하고, 회의록은 의결일부터 14일 안에 공개하는 것을 기본값으로 봅니다. 기관의 운영 규정이 다른 기한을 정하면 대장의 공고기한 열에 그 일수를 적으세요. 이 도구는 공고문이 실제로 게시됐는지, 회의록이 실제로 공개됐는지는 확인하지 못합니다.": "A meeting is noticed seven days ahead and its minutes are published within fourteen days of the decision, by default. If an institution's rules set another period, put those days in the notice-days column. This tool cannot tell whether a notice was actually posted or the minutes actually published.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 위원회·안건입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented committee and agenda from an invented institution.",
    "이 도구는 대장에 적힌 값만 봅니다. 회의록 원본과 서명, 위원의 실제 출석, 회피 사유의 타당성, 위원 자격, 규정의 개별 예외는 확인하지 못합니다. 기관의 위원회 운영 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot see the signed minutes, the members who actually attended, whether a recusal reason is sound, member eligibility, or individual exceptions in the rules. When an institution's own committee rules differ, follow those rules.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "위원회 의결 대장에서 성립 정족수·가결 정족수·표 산술·회피·공고 기한·결과 기재·회의록 공개를 여덟 신호로 견주어, 의결이 성립하지 않은 안건과 늦은 공고·공개를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a committee decision ledger on the quorum, the passage threshold, vote arithmetic, recusal, notice, the recorded outcome and minutes publication, and points at the items that were not validly decided. It neither stores nor sends the ledger.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
