/*! 표본 — 모두 가상 기관(한빛공원관리공단 기록물평가심의회)의 가상 회의·안건이다. 실제 위원회·위원·안건이 아니다. */

export const SAMPLE_BAD_KO = `위원회,회의일,안건번호,안건명,재적,출석,찬성,반대,기권,회피,회피사유,정족수,가결기준,공고일,공고기한,결과,공개일
기록물평가심의회,2026-03-10,2026-01,2026년도 평가 대상 기록물 선정,7,6,5,1,0,0,,과반수,과반수,2026-03-05,7,가결,2026-03-20
기록물평가심의회,2026-03-10,2026-02,보존기간 30년 기록물 재분류,7,6,4,2,0,0,,과반수,과반수,2026-03-02,7,부결,2026-03-20
기록물평가심의회,2026-04-14,2026-03,개인정보 포함 기록물 공개 여부,7,3,3,0,0,0,,과반수,과반수,2026-04-08,7,가결,2026-04-30
기록물평가심의회,2026-04-14,2026-04,보존기간 만료 기록물 폐기 동의,7,6,3,2,1,0,,과반수,과반수,2026-04-08,7,가결,2026-04-22
기록물평가심의회,2026-05-12,2026-05,이해관계 위원 회피 안건,7,6,4,1,0,1,,과반수,과반수,2026-05-04,7,가결,2026-05-20
기록물평가심의회,2026-06-09,2026-06,평가 결과 이의신청,7,7,3,2,1,0,,과반수,과반수,2026-06-01,7,가결,
기록물평가심의회,2026-07-14,2026-07,보존기간 영구 전환,7,5,3,2,0,0,,3분의2,3분의2,2026-07-06,7,가결,2026-07-24
기록물평가심의회,2026-08-11,2026-08,처분 동의,7,6,4,0,2,0,,과반수,과반수,2026-08-05,7,,2026-08-19
기록물평가심의회,2026-09-08,2026-09,2027년 수집 계획,7,6,3,3,0,0,,과반수,과반수,2026-09-01,7,가결,2026-09-16
기록물평가심의회,2026-10-13,2026-10,기록관리 기준 개정,7,8,6,1,1,0,,과반수,과반수,2026-10-13,7,가결,2026-10-21
기록물평가심의회,2026-11-10,2026-11,평가 대상 기록물 추가 선정,7,6,4,2,0,0,,과반수,과반수,2026-11-02,7,가결,2026-12-01
기록물평가심의회,2026-11-10,2026-11,평가 대상 기록물 추가 선정,7,6,4,2,0,0,,과반수,과반수,2026-11-02,7,가결,2026-11-24
`;

export const SAMPLE_CLEAN_KO = `위원회,회의일,안건번호,안건명,재적,출석,찬성,반대,기권,회피,회피사유,정족수,가결기준,공고일,공고기한,결과,공개일
기록물평가심의회,2026-03-10,2026-21,2026년도 평가 대상 기록물 선정,7,6,5,1,0,0,,과반수,과반수,2026-03-02,7,가결,2026-03-18
기록물평가심의회,2026-03-10,2026-22,보존기간 30년 기록물 재분류,7,6,4,2,0,0,,과반수,과반수,2026-03-02,7,가결,2026-03-18
기록물평가심의회,2026-04-14,2026-23,개인정보 포함 기록물 공개 여부,7,7,6,1,0,0,,과반수,과반수,2026-04-06,7,가결,2026-04-22
기록물평가심의회,2026-05-12,2026-24,보존기간 만료 기록물 폐기 동의,7,6,6,0,0,0,,과반수,과반수,2026-05-04,7,가결,2026-05-20
기록물평가심의회,2026-06-09,2026-25,평가 결과 이의신청,7,5,3,2,0,0,,과반수,과반수,2026-06-01,7,가결,2026-06-17
기록물평가심의회,2026-07-14,2026-26,보존기간 영구 전환,7,6,4,1,1,0,,3분의2,3분의2,2026-07-06,7,가결,2026-07-22
기록물평가심의회,2026-08-11,2026-27,처분 동의,7,6,3,2,1,0,,과반수,과반수,2026-08-03,7,가결,2026-08-19
기록물평가심의회,2026-09-08,2026-28,2027년 수집 계획,7,7,5,1,1,0,,과반수,과반수,2026-08-31,7,가결,2026-09-16
기록물평가심의회,2026-10-13,2026-29,기록관리 기준 개정,7,6,4,2,0,0,,과반수,과반수,2026-10-05,7,가결,2026-10-21
기록물평가심의회,2026-11-10,2026-30,평가 대상 기록물 추가 선정,7,7,7,0,0,0,,과반수,과반수,2026-11-02,7,가결,2026-11-18
`;

export const SAMPLE_BAD_EN = `committee,meeting,item,title,total,present,yes,no,abstain,recused,reason,quorum,vote_rule,notice,notice_days,result,published
Records Appraisal Committee,2026-03-10,2026-01,Appraisal targets for 2026,7,6,5,1,0,0,,Majority,Majority,2026-03-05,7,Passed,2026-03-20
Records Appraisal Committee,2026-03-10,2026-02,Reclassifying records with a 30-year retention,7,6,4,2,0,0,,Majority,Majority,2026-03-02,7,Rejected,2026-03-20
Records Appraisal Committee,2026-04-14,2026-03,Disclosure of records containing personal data,7,3,3,0,0,0,,Majority,Majority,2026-04-08,7,Passed,2026-04-30
Records Appraisal Committee,2026-04-14,2026-04,Consent to destroy records past retention,7,6,3,2,1,0,,Majority,Majority,2026-04-08,7,Passed,2026-04-22
Records Appraisal Committee,2026-05-12,2026-05,An agenda with a member recused,7,6,4,1,0,1,,Majority,Majority,2026-05-04,7,Passed,2026-05-20
Records Appraisal Committee,2026-06-09,2026-06,Objection to an appraisal result,7,7,3,2,1,0,,Majority,Majority,2026-06-01,7,Passed,
Records Appraisal Committee,2026-07-14,2026-07,Converting retention to permanent,7,5,3,2,0,0,,Two-thirds,Two-thirds,2026-07-06,7,Passed,2026-07-24
Records Appraisal Committee,2026-08-11,2026-08,Consent to disposal,7,6,4,0,2,0,,Majority,Majority,2026-08-05,7,,2026-08-19
Records Appraisal Committee,2026-09-08,2026-09,Collection plan for 2027,7,6,3,3,0,0,,Majority,Majority,2026-09-01,7,Passed,2026-09-16
Records Appraisal Committee,2026-10-13,2026-10,Revision of records management standards,7,8,6,1,1,0,,Majority,Majority,2026-10-13,7,Passed,2026-10-21
Records Appraisal Committee,2026-11-10,2026-11,Additional appraisal targets,7,6,4,2,0,0,,Majority,Majority,2026-11-02,7,Passed,2026-12-01
Records Appraisal Committee,2026-11-10,2026-11,Additional appraisal targets,7,6,4,2,0,0,,Majority,Majority,2026-11-02,7,Passed,2026-11-24
`;

export const SAMPLE_CLEAN_EN = `committee,meeting,item,title,total,present,yes,no,abstain,recused,reason,quorum,vote_rule,notice,notice_days,result,published
Records Appraisal Committee,2026-03-10,2026-21,Appraisal targets for 2026,7,6,5,1,0,0,,Majority,Majority,2026-03-02,7,Passed,2026-03-18
Records Appraisal Committee,2026-03-10,2026-22,Reclassifying records with a 30-year retention,7,6,4,2,0,0,,Majority,Majority,2026-03-02,7,Passed,2026-03-18
Records Appraisal Committee,2026-04-14,2026-23,Disclosure of records containing personal data,7,7,6,1,0,0,,Majority,Majority,2026-04-06,7,Passed,2026-04-22
Records Appraisal Committee,2026-05-12,2026-24,Consent to destroy records past retention,7,6,6,0,0,0,,Majority,Majority,2026-05-04,7,Passed,2026-05-20
Records Appraisal Committee,2026-06-09,2026-25,Objection to an appraisal result,7,5,3,2,0,0,,Majority,Majority,2026-06-01,7,Passed,2026-06-17
Records Appraisal Committee,2026-07-14,2026-26,Converting retention to permanent,7,6,4,1,1,0,,Two-thirds,Two-thirds,2026-07-06,7,Passed,2026-07-22
Records Appraisal Committee,2026-08-11,2026-27,Consent to disposal,7,6,3,2,1,0,,Majority,Majority,2026-08-03,7,Passed,2026-08-19
Records Appraisal Committee,2026-09-08,2026-28,Collection plan for 2027,7,7,5,1,1,0,,Majority,Majority,2026-08-31,7,Passed,2026-09-16
Records Appraisal Committee,2026-10-13,2026-29,Revision of records management standards,7,6,4,2,0,0,,Majority,Majority,2026-10-05,7,Passed,2026-10-21
Records Appraisal Committee,2026-11-10,2026-30,Additional appraisal targets,7,7,7,0,0,0,,Majority,Majority,2026-11-02,7,Passed,2026-11-18
`;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}
