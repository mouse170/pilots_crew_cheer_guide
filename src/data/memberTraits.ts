export interface MemberTraitDef {
  id: string;
  labelZh: string;
  labelKo: string;
  group: 'role' | 'league' | 'skill';
}

export const MEMBER_TRAITS: MemberTraitDef[] = [
  // Role & Era
  { id: 'captain', labelZh: '曾任隊長', labelKo: '주장 경력', group: 'role' },
  { id: 'mc', labelZh: '專任 MC', labelKo: '전담 MC', group: 'role' },
  { id: 'trainee_grad', labelZh: '實習空姐轉正', labelKo: '연습생 정식 승격', group: 'role' },
  { id: 'kr_seven', labelZh: '韓籍七仙女', labelKo: '한국인 7선녀', group: 'role' },
  { id: 'new_2627', labelZh: '2026-27 新加盟', labelKo: '2026-27 신규 합류', group: 'role' },

  // Cross-League Relationships
  { id: 'dragon_beauties', labelZh: '味全龍小龍女', labelKo: '웨이취안 드래곤즈', group: 'league' },
  { id: 'ace_viva', labelZh: '臺中連莊 ACE VIVA', labelKo: 'ACE VIVA', group: 'league' },
  { id: 'uni_girls_trainee', labelZh: 'Uni Girls 練習生', labelKo: 'Uni Girls 연습생', group: 'league' },
  { id: 'kbo_hanwha_past', labelZh: '曾效力 KBO 韓華鷹', labelKo: '전 KBO 한화 이글스', group: 'league' },
  { id: 'uni_girls', labelZh: '統一獅 Uni Girls', labelKo: '퉁이 라이온즈', group: 'league' },
  { id: 'tokki_cutie', labelZh: '伊斯特 Tokki Cutie', labelKo: '토키 큐티 (배구)', group: 'league' },
  { id: 'kbo_kia', labelZh: 'KBO 起亞虎', labelKo: 'KBO KIA 타이거즈', group: 'league' },
  { id: 'kbo_hanwha', labelZh: 'KBO 韓華鷹', labelKo: 'KBO 한화 이글스', group: 'league' },

  // Skill & Background
  { id: 'audition', labelZh: '選秀節目出身', labelKo: '오디션 프로그램', group: 'skill' },
  { id: 'dance_pro', labelZh: '舞蹈老師／舞團', labelKo: '댄스 강사·크루', group: 'skill' },
  { id: 'perf_arts', labelZh: '表演藝術科系', labelKo: '공연예술 전공', group: 'skill' },
];

export const MEMBER_TRAIT_MAP: Record<string, string[]> = {
  tanya: ['mc', 'perf_arts'],
  umia: ['captain', 'dance_pro'],
  shen: ['dragon_beauties', 'ace_viva'],
  ning: ['dragon_beauties', 'tokki_cutie', 'audition', 'perf_arts'],
  kelly: ['tokki_cutie', 'dance_pro', 'perf_arts'],
  yuna: ['uni_girls_trainee', 'perf_arts'],
  peichen: ['dragon_beauties', 'dance_pro', 'perf_arts', 'ace_viva'],
  eva: ['captain', 'audition', 'perf_arts'],
  yipei: ['audition', 'ace_viva'],
  zi: ['perf_arts'],
  saebyeol: ['kr_seven', 'tokki_cutie', 'kbo_hanwha_past'],
  baixuan: ['new_2627'],
  nabi: ['new_2627'],
  anqi: ['new_2627', 'uni_girls'],
  minseo: ['kr_seven', 'new_2627', 'kbo_kia', 'audition'],
  dabin: ['kr_seven', 'new_2627', 'kbo_kia'],
  seoyoon: ['kr_seven', 'new_2627', 'kbo_hanwha'],
  miji: ['kr_seven', 'new_2627'],
  hyohee: ['kr_seven', 'new_2627'],
  minsol: ['kr_seven', 'new_2627'],
  elsa: ['trainee_grad'],
  weiwei: ['trainee_grad'],
};

const TRAIT_DEF_BY_ID = new Map(MEMBER_TRAITS.map((t) => [t.id, t]));

export function getMemberTraits(memberId: string): MemberTraitDef[] {
  const ids = MEMBER_TRAIT_MAP[memberId] ?? [];
  return ids
    .map((id) => TRAIT_DEF_BY_ID.get(id))
    .filter((t): t is MemberTraitDef => Boolean(t));
}

export function getTraitById(traitId: string): MemberTraitDef | undefined {
  return TRAIT_DEF_BY_ID.get(traitId);
}
