/**
 * 占いデータ取得ユーティリティ
 * 外の保管場所につながらなくても説明が出るように、アプリの中の文から作る
 */

import { TRADITIONAL_KNOWLEDGE, type StarKnowledge } from './nine-star-ki/knowledge-base';

export interface PersonalityTraits {
  star_number: number;
  star_name: string;
  element: string;
  // 本質
  core_essence: string;
  cosmic_principle: string;
  elemental_reason: string;
  life_direction: string;
  inner_nature: string;
  spiritual_path: string;
  // 性格
  strengths: string[];
  weaknesses: string[];
  hidden_talents: string[];
  life_theme: string;
  // キャリア
  suitable_jobs: string[];
  work_style: string;
  career_success: string;
  // 恋愛・人間関係
  love_style: string;
  compatibility: string;
  family_life: string;
  // 健康
  health_vulnerabilities: string[];
  health_recommendations: string[];
  // 金運
  money_attitude: string;
  wealth_building: string;
  // 人生のサイクル
  life_cycles: StarKnowledge['lifeCycles'];
  // 開運法
  remedies: StarKnowledge['remedies'];
  // 伝統的教え
  traditional_wisdom: string[];
}

export interface StarInfo {
  id: number;
  name: string;
  element: string;
  home_direction: string;
  symbolic_meanings: string[];
}

// 定位と象意は TRADITIONAL_KNOWLEDGE に無いので、ここで持つ
const STAR_ATTRIBUTES: Record<number, Pick<StarInfo, 'home_direction' | 'symbolic_meanings'>> = {
  1: { home_direction: '北', symbolic_meanings: ['知恵', '流動性', '純粋', '秘密', '粘り強さ'] },
  2: { home_direction: '南西', symbolic_meanings: ['誠実', '勤勉', '責任感', '育成', '忍耐'] },
  3: { home_direction: '東', symbolic_meanings: ['行動力', '成長', '正直', '挑戦', '明朗'] },
  4: { home_direction: '南東', symbolic_meanings: ['調和', '社交', '柔軟', '自由', '信用'] },
  5: { home_direction: '中央', symbolic_meanings: ['リーダーシップ', '決断力', '支配', '権威', '不動'] },
  6: { home_direction: '北西', symbolic_meanings: ['完璧主義', '高潔', '正義', '秩序', '威厳'] },
  7: { home_direction: '西', symbolic_meanings: ['社交', '悦び', '経済', '実り', 'エンターテイメント'] },
  8: { home_direction: '北東', symbolic_meanings: ['山', '変革', '継続', '堅固', '貯蓄'] },
  9: { home_direction: '南', symbolic_meanings: ['知性', '情熱', '華やか', '美', '直感'] },
};

/**
 * 九星の基本情報を取得
 */
export function getStarInfo(starId: number): StarInfo | null {
  const knowledge = TRADITIONAL_KNOWLEDGE[starId];
  if (!knowledge) return null;

  return {
    id: starId,
    name: knowledge.name,
    element: knowledge.element,
    ...STAR_ATTRIBUTES[starId],
  };
}

/**
 * 九星の性格・特徴を取得
 */
export function getPersonalityTraits(starNumber: number): PersonalityTraits | null {
  const knowledge = TRADITIONAL_KNOWLEDGE[starNumber];
  if (!knowledge) return null;

  const { essence, personality, lifeAspects } = knowledge;
  const { career, relationships, health, wealth } = lifeAspects;

  return {
    star_number: starNumber,
    star_name: knowledge.name,
    element: knowledge.element,
    core_essence: essence.core,
    cosmic_principle: essence.cosmicPrinciple ?? '',
    elemental_reason: essence.elementalReason ?? '',
    life_direction: essence.lifeDirection,
    inner_nature: essence.innerNature,
    spiritual_path: essence.spiritualPath,
    strengths: personality.strengths,
    weaknesses: personality.weaknesses,
    hidden_talents: personality.hiddenTalents,
    life_theme: personality.lifeTheme,
    suitable_jobs: career.suitableJobs,
    work_style: career.workStyle,
    career_success: career.success,
    love_style: relationships.loveStyle,
    compatibility: relationships.compatibility,
    family_life: relationships.family,
    health_vulnerabilities: health.vulnerabilities,
    health_recommendations: health.recommendations,
    money_attitude: wealth.moneyAttitude,
    wealth_building: wealth.wealthBuilding,
    life_cycles: knowledge.lifeCycles,
    remedies: knowledge.remedies,
    traditional_wisdom: knowledge.traditionalWisdom,
  };
}
