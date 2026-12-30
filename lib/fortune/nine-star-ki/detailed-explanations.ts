/**
 * 九星気学の詳細説明システム
 * 伝統的な教えに基づく本質的な解説
 * データベースの詳細な知識ベース（star_profiles）を活用
 */

import type { NineStarKiReading } from '@/types/fortune';
import { STAR_NAMES, ELEMENT_MAP, PALACE_DEFAULT_STAR, PALACE_DISPLAY } from './constants';
import type { PersonalityTraits } from '@/lib/fortune/database';

/**
 * 本命星・月命星の関係性の説明
 */
export interface StarRelationship {
  combination: string;
  harmony: 'excellent' | 'good' | 'neutral' | 'challenging';
  interpretation: string;
  strengths: string[];
  challenges: string[];
  advice: string;
}

/**
 * 傾斜宮と最大吉方の詳細説明
 */
export interface KeishaTokaiExplanation {
  keishakyuMeaning: string;
  keishakyuEffect: string;
  maxKippouMeaning: string;
  maxKippouEffect: string;
  combinedInterpretation: string;
  traditionalWisdom: string;
}

/**
 * 本命星と月命星の関係性を分析（拡張版）
 * データベースの詳細プロフィールを活用してより具体的な分析を提供
 */
export function analyzeHonmeiMonthRelationshipEnhanced(
  honmei: number,
  month: number,
  honmeiProfile: PersonalityTraits | null,
  monthProfile: PersonalityTraits | null
): StarRelationship {
  const honmeiElement = ELEMENT_MAP[honmei];
  const monthElement = ELEMENT_MAP[month];
  const honmeiName = STAR_NAMES[honmei];
  const monthName = STAR_NAMES[month];

  let harmony: StarRelationship['harmony'] = 'neutral';
  let interpretation = '';
  let strengths: string[] = [];
  let challenges: string[] = [];
  let advice = '';

  // 相生関係の判定
  const generationMap: Record<string, string> = {
    '木': '火', '火': '土', '土': '金', '金': '水', '水': '木'
  };

  // 相剋関係の判定
  const controllingMap: Record<string, string> = {
    '木': '土', '土': '水', '水': '火', '火': '金', '金': '木'
  };

  if (generationMap[honmeiElement] === monthElement) {
    // 本命星が月命星を生じる
    harmony = 'excellent';
    interpretation = honmeiProfile?.cosmic_principle
      ? `${honmeiName}（${honmeiProfile.cosmic_principle}）が${monthName}（内面）を生み出す理想的な関係です。${honmeiProfile.elemental_reason || '外に表れる性格が、内面の才能を自然に引き出します。'}`
      : `${honmeiName}（表面）が${monthName}（内面）を生み出す、理想的な関係です。外に表れる性格が、内面の才能を自然に引き出します。`;

    // データベースから実際の強みを使用
    strengths = honmeiProfile?.strengths
      ? [...(honmeiProfile.strengths.slice(0, 3) as string[]), '表面と内面が調和している']
      : ['表面と内面が調和している', '自然体で才能を発揮できる', '外向きのエネルギーが内なる力を育む'];

    challenges = honmeiProfile?.weaknesses?.slice(0, 2) as string[] || ['才能が溢れすぎて散漫になることも', '内面のエネルギーを使いすぎる傾向'];

    advice = honmeiProfile?.career_success
      ? `${honmeiProfile.career_success}を意識しながら、内面のエネルギーを適度に休ませることも忘れずに。`
      : '自然な流れを大切にしながら、内面のエネルギーを適度に休ませることも忘れずに。';

  } else if (generationMap[monthElement] === honmeiElement) {
    // 月命星が本命星を生じる
    harmony = 'good';
    interpretation = monthProfile?.inner_nature
      ? `${monthName}（${monthProfile.inner_nature}）が${honmeiName}（表面）を支える関係です。内なる才能が、外に表れる行動を後押しします。`
      : `${monthName}（内面）が${honmeiName}（表面）を支える関係です。内なる才能が、外に表れる行動を後押しします。`;

    strengths = monthProfile?.hidden_talents
      ? [...(monthProfile.hidden_talents.slice(0, 2) as string[]), '内面の力が外面を支える', '精神的な充実が行動力につながる']
      : ['内面の力が外面を支える', '隠れた才能が表の活動を助ける', '精神的な充実が行動力につながる'];

    challenges = ['内面の豊かさが外に伝わりにくい', '本当の自分を理解されにくい'];

    advice = honmeiProfile?.life_theme
      ? `${honmeiProfile.life_theme}を表現する工夫をすると、より理解されやすくなります。`
      : '内面の豊かさを言葉や行動で表現する工夫をすると、より理解されやすくなります。';

  } else if (controllingMap[honmeiElement] === monthElement) {
    // 本命星が月命星を剋する
    harmony = 'challenging';
    interpretation = `${honmeiName}（表面）が${monthName}（内面）を抑制する関係です。表に出る姿が、本来の才能を抑え込んでしまう傾向があります。`;

    strengths = honmeiProfile?.strengths?.slice(0, 2) as string[] || ['表面と内面のギャップが個性となる', '内面を守る強さがある'];

    challenges = monthProfile?.weaknesses
      ? [...(monthProfile.weaknesses.slice(0, 2) as string[]), '本当の自分を出しにくい', '表面と内面の葛藤がストレスに']
      : ['本当の自分を出しにくい', '才能を発揮する機会が限られる', '表面と内面の葛藤がストレスに'];

    advice = monthProfile?.hidden_talents
      ? `意識的に${monthProfile.hidden_talents[0]}などの才能を表現する場を作りましょう。信頼できる人の前では素の自分を出すことが大切です。`
      : '意識的に内面の才能を表現する場を作りましょう。信頼できる人の前では素の自分を出すことが大切です。';

  } else if (controllingMap[monthElement] === honmeiElement) {
    // 月命星が本命星を剋する
    harmony = 'challenging';
    interpretation = `${monthName}（内面）が${honmeiName}（表面）を抑える関係です。内面の思いが強すぎて、外への表現を難しくします。`;

    strengths = ['深い内省力', '表面的でない深い生き方', '簡単には動じない芯の強さ'];
    challenges = ['行動に移すのに時間がかかる', '内面で悩みすぎる傾向', '思っていることを表現しにくい'];

    advice = honmeiProfile?.work_style
      ? `${honmeiProfile.work_style}を意識して、考えすぎず小さなことから行動に移す習慣を。`
      : '考えすぎず、小さなことから行動に移す習慣を。内面の豊かさは宝ですが、外に出すことで初めて他者と共有できます。';

  } else if (honmeiElement === monthElement) {
    // 同じ五行
    harmony = 'good';
    interpretation = honmeiProfile?.core_essence
      ? `${honmeiName}と${monthName}は同じ${honmeiElement}の性質を持ちます。${honmeiProfile.core_essence}という本質が、表面と内面で統一されています。`
      : `${honmeiName}と${monthName}は同じ${honmeiElement}の性質を持ちます。表面と内面が統一され、一貫性のある人格を形成します。`;

    strengths = honmeiProfile?.strengths?.slice(0, 4) as string[] || ['表裏のない性格', '一貫性のある生き方', '自分の軸がぶれない', '周囲から信頼されやすい'];
    challenges = ['同じ性質が強すぎる場合も', '柔軟性に欠ける面がある', '偏りが生じやすい'];

    advice = `${honmeiElement}の長所を活かしつつ、他の五行の要素も意識的に取り入れるとバランスが良くなります。`;

  } else {
    // その他の関係
    harmony = 'neutral';
    interpretation = honmeiProfile?.inner_nature && monthProfile?.inner_nature
      ? `${honmeiName}（${honmeiProfile.inner_nature}）と${monthName}（${monthProfile.inner_nature}）は独立した関係です。多面的な人格を形成します。`
      : `${honmeiName}と${monthName}は独立した関係です。表面と内面が異なる個性を持ち、多面的な人格を形成します。`;

    strengths = [
      ...(honmeiProfile?.hidden_talents?.slice(0, 2) as string[] || ['多様な才能を持つ']),
      '状況に応じて使い分けられる'
    ];
    challenges = ['自分自身を理解するのに時間がかかる', '周囲から複雑に見られることも'];

    advice = honmeiProfile?.spiritual_path
      ? `${honmeiProfile.spiritual_path}を意識しながら、表面と内面の両方の良さを統合していきましょう。`
      : '表面と内面の両方の良さを認め、統合していくことで、より豊かな人生を送れます。';
  }

  return {
    combination: `${honmeiName} × ${monthName}`,
    harmony,
    interpretation,
    strengths,
    challenges,
    advice
  };
}

/**
 * 本命星と月命星の関係性を分析（従来版）
 * 後方互換性のために残す
 */
export function analyzeHonmeiMonthRelationship(honmei: number, month: number): StarRelationship {
  const honmeiElement = ELEMENT_MAP[honmei];
  const monthElement = ELEMENT_MAP[month];
  const honmeiName = STAR_NAMES[honmei];
  const monthName = STAR_NAMES[month];

  let harmony: StarRelationship['harmony'] = 'neutral';
  let interpretation = '';
  let strengths: string[] = [];
  let challenges: string[] = [];
  let advice = '';

  // 相生関係の判定
  const generationMap: Record<string, string> = {
    '木': '火', '火': '土', '土': '金', '金': '水', '水': '木'
  };

  // 相剋関係の判定
  const controllingMap: Record<string, string> = {
    '木': '土', '土': '水', '水': '火', '火': '金', '金': '木'
  };

  if (generationMap[honmeiElement] === monthElement) {
    // 本命星が月命星を生じる
    harmony = 'excellent';
    interpretation = `${honmeiName}（表面）が${monthName}（内面）を生み出す、理想的な関係です。外に表れる性格が、内面の才能を自然に引き出します。`;
    strengths = [
      '表面と内面が調和している',
      '自然体で才能を発揮できる',
      '外向きのエネルギーが内なる力を育む',
      '周囲から見た印象と本当の自分が一致しやすい'
    ];
    challenges = [
      '才能が溢れすぎて散漫になることも',
      '内面のエネルギーを使いすぎる傾向'
    ];
    advice = '自然な流れを大切にしながら、内面のエネルギーを適度に休ませることも忘れずに。';
  } else if (generationMap[monthElement] === honmeiElement) {
    // 月命星が本命星を生じる
    harmony = 'good';
    interpretation = `${monthName}（内面）が${honmeiName}（表面）を支える関係です。内なる才能が、外に表れる行動を後押しします。`;
    strengths = [
      '内面の力が外面を支える',
      '隠れた才能が表の活動を助ける',
      '精神的な充実が行動力につながる',
      '内から湧き出る力で生きられる'
    ];
    challenges = [
      '内面の豊かさが外に伝わりにくい',
      '本当の自分を理解されにくい'
    ];
    advice = '内面の豊かさを言葉や行動で表現する工夫をすると、より理解されやすくなります。';
  } else if (controllingMap[honmeiElement] === monthElement) {
    // 本命星が月命星を剋する
    harmony = 'challenging';
    interpretation = `${honmeiName}（表面）が${monthName}（内面）を抑制する関係です。表に出る姿が、本来の才能を抑え込んでしまう傾向があります。`;
    strengths = [
      '表面と内面のギャップが個性となる',
      '内面を守る強さがある',
      '簡単には本心を見せない慎重さ'
    ];
    challenges = [
      '本当の自分を出しにくい',
      '才能を発揮する機会が限られる',
      '表面と内面の葛藤がストレスに',
      '周囲に誤解されやすい'
    ];
    advice = '意識的に内面の才能を表現する場を作りましょう。信頼できる人の前では素の自分を出すことが大切です。';
  } else if (controllingMap[monthElement] === honmeiElement) {
    // 月命星が本命星を剋する
    harmony = 'challenging';
    interpretation = `${monthName}（内面）が${honmeiName}（表面）を抑える関係です。内面の思いが強すぎて、外への表現を難しくします。`;
    strengths = [
      '深い内省力',
      '表面的でない深い生き方',
      '簡単には動じない芯の強さ'
    ];
    challenges = [
      '行動に移すのに時間がかかる',
      '内面で悩みすぎる傾向',
      '思っていることを表現しにくい',
      '周囲からは控えめに見られる'
    ];
    advice = '考えすぎず、小さなことから行動に移す習慣を。内面の豊かさは宝ですが、外に出すことで初めて他者と共有できます。';
  } else if (honmeiElement === monthElement) {
    // 同じ五行
    harmony = 'good';
    interpretation = `${honmeiName}と${monthName}は同じ${honmeiElement}の性質を持ちます。表面と内面が統一され、一貫性のある人格を形成します。`;
    strengths = [
      '表裏のない性格',
      '一貫性のある生き方',
      '自分の軸がぶれない',
      '周囲から信頼されやすい'
    ];
    challenges = [
      '同じ性質が強すぎる場合も',
      '柔軟性に欠ける面がある',
      '偏りが生じやすい'
    ];
    advice = `${honmeiElement}の長所を活かしつつ、他の五行の要素も意識的に取り入れるとバランスが良くなります。`;
  } else {
    // その他の関係
    harmony = 'neutral';
    interpretation = `${honmeiName}と${monthName}は独立した関係です。表面と内面が異なる個性を持ち、多面的な人格を形成します。`;
    strengths = [
      '多様な才能を持つ',
      '状況に応じて使い分けられる',
      '豊かな人間性'
    ];
    challenges = [
      '自分自身を理解するのに時間がかかる',
      '周囲から複雑に見られることも'
    ];
    advice = '表面と内面の両方の良さを認め、統合していくことで、より豊かな人生を送れます。';
  }

  return {
    combination: `${honmeiName} × ${monthName}`,
    harmony,
    interpretation,
    strengths,
    challenges,
    advice
  };
}



/**
 * 傾斜宮と最大吉方の詳細説明を生成
 */
export function generateKeishaTokaiExplanation(reading: NineStarKiReading): KeishaTokaiExplanation {
  const honmeiName = STAR_NAMES[reading.honmei];
  const palaceName = PALACE_DISPLAY[reading.keishakyu];
  const palaceStarName = STAR_NAMES[PALACE_DEFAULT_STAR[reading.keishakyu]];
  const maxKippouNames = reading.maxKippou.map((star) => STAR_NAMES[star]).join('、') || '該当なし';

  const keishakyuMeaning = `傾斜宮とは、本命星（${honmeiName}）と月命星から導く内面の宮です。あなたの傾斜宮は${palaceName}で、後天定位では${palaceStarName}の性質を帯びます。`;

  const keishakyuEffect = `傾斜宮は、表に出る性格だけでは見えにくい内面の傾向や、自然と向かっていく方向性を示します。${palaceName}の性質を理解すると、無理なく伸ばせる才能や晩年に強まりやすいテーマを読み取りやすくなります。`;

  const maxKippouMeaning = `最大吉方とは、本命星と月命星の両方から見て活かしやすい吉の星です。あなたの場合は${maxKippouNames}が対象になります。`;

  const maxKippouEffect = `最大吉方の星を方位や時期の判断に重ねることで、日常の行動計画や移動先の選択に使いやすくなります。特に本命星・月命星とぶつからない星を優先するため、個人差を反映した吉方位判断の土台になります。`;

  const combinedInterpretation = `本命星${honmeiName}の基本性と、傾斜宮${palaceName}が示す内面の方向性を合わせて見ることで、表面と深層の両方から自分を整えられます。最大吉方（${maxKippouNames}）は、その性質を現実の行動へ落とし込むための手がかりです。`;

  const traditionalWisdom = `伝統的な九星気学では、本命星だけでなく月命星や傾斜宮を合わせて見ることで、性格・才能・行動の癖を立体的に判断します。最大吉方は、その判断を方位活用へつなげるための重要な基準です。`;

  return {
    keishakyuMeaning,
    keishakyuEffect,
    maxKippouMeaning,
    maxKippouEffect,
    combinedInterpretation,
    traditionalWisdom
  };
}

/**
 * 総合的な人生の解釈を生成（拡張版）
 * star_profilesの詳細データを活用してより具体的な人生解釈を提供
 */
export function generateLifeInterpretationEnhanced(
  reading: NineStarKiReading,
  profile?: PersonalityTraits | null
): {
  lifeTheme: string;
  lifePath: string;
  challenges: string[];
  opportunities: string[];
  spiritualGuidance: string;
} {
  if (!profile) {
    return {
      lifeTheme: '読み込み中...',
      lifePath: '読み込み中...',
      challenges: [],
      opportunities: [],
      spiritualGuidance: '読み込み中...'
    };
  }

  // データベースの詳細データから人生の道を構築
  const lifePath = [
    profile.life_direction,
    profile.cosmic_principle && `宇宙の原理として${profile.cosmic_principle}`,
    profile.elemental_reason && `五行的には${profile.elemental_reason}`
  ].filter(Boolean).join('。');

  const remedies = profile.remedies as { habits?: string[], avoidances?: string[] } | undefined;

  return {
    lifeTheme: profile.life_theme || '自己実現への道',
    lifePath: lifePath || '読み込み中...',
    challenges: [
      ...(profile.weaknesses || []).slice(0, 3),
      ...(remedies?.avoidances || []).slice(0, 2),
      '人生の前半と後半で課題が変化していく'
    ],
    opportunities: [
      ...(profile.hidden_talents || []),
      ...(remedies?.habits?.map(h => `習慣として：${h}`) || []).slice(0, 2),
      '傾斜宮の方向に進むことで新しい可能性が開ける'
    ],
    spiritualGuidance: profile.spiritual_path || profile.life_direction || '自分の道を歩むこと'
  };
}

/**
 * 総合的な人生の解釈を生成（従来版）
 * 後方互換性のために残す
 */
export function generateLifeInterpretation(
  reading: NineStarKiReading,
  traits?: PersonalityTraits | null
): {
  lifeTheme: string;
  lifePath: string;
  challenges: string[];
  opportunities: string[];
  spiritualGuidance: string;
} {
  if (!traits) {
    return {
      lifeTheme: '読み込み中...',
      lifePath: '読み込み中...',
      challenges: [],
      opportunities: [],
      spiritualGuidance: '読み込み中...'
    };
  }

  return {
    lifeTheme: traits.life_theme,
    lifePath: traits.life_direction,
    challenges: [
      ...(traits.weaknesses || []).slice(0, 3),
      '人生の前半と後半で課題が変化していく'
    ],
    opportunities: [
      ...(traits.hidden_talents || []),
      '傾斜宮の方向に進むことで新しい可能性が開ける'
    ],
    spiritualGuidance: traits.spiritual_path
  };
}
