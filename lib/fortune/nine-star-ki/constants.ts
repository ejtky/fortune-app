/**
 * 九星気学の定数定義
 */

// 九星の名称マッピング
export const STAR_NAMES: Record<number, string> = {
  1: '一白水星',
  2: '二黒土星',
  3: '三碧木星',
  4: '四緑木星',
  5: '五黄土星',
  6: '六白金星',
  7: '七赤金星',
  8: '八白土星',
  9: '九紫火星'
};

// 五行のマッピング
export const ELEMENT_MAP: Record<number, '水' | '土' | '木' | '金' | '火'> = {
  1: '水',
  2: '土',
  3: '木',
  4: '木',
  5: '土',
  6: '金',
  7: '金',
  8: '土',
  9: '火'
};

export type Wuxing = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type PalaceKey = 'kan' | 'kon' | 'shin' | 'son' | 'chu' | 'ken' | 'da' | 'gon' | 'ri';

// 九星の五行分類
export const WUXING_OF_STAR: Record<number, Wuxing> = {
  1: 'water',
  2: 'earth',
  3: 'wood',
  4: 'wood',
  5: 'earth',
  6: 'metal',
  7: 'metal',
  8: 'earth',
  9: 'fire'
};

// 五行ごとの九星
export const STARS_BY_WUXING: Record<Wuxing, number[]> = {
  wood: [3, 4],
  fire: [9],
  earth: [2, 5, 8],
  metal: [6, 7],
  water: [1]
};

// 五行の相生順
export const WUXING_NEXT: Record<Wuxing, Wuxing> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood'
};

export const WUXING_PREV: Record<Wuxing, Wuxing> = {
  wood: 'water',
  fire: 'wood',
  earth: 'fire',
  metal: 'earth',
  water: 'metal'
};

// ラッキーカラー
export const LUCKY_COLORS: Record<number, string[]> = {
  1: ['白', '黒', '青'],
  2: ['黄', '茶', '黒'],
  3: ['青', '緑', '水色'],
  4: ['緑', '青', '黄緑'],
  5: ['黄', '茶', 'オレンジ'],
  6: ['白', '金', '銀'],
  7: ['赤', 'ピンク', '金'],
  8: ['白', '黄', '茶'],
  9: ['紫', '赤', 'オレンジ']
};

// 性格の特徴
export const CHARACTERISTICS: Record<number, string[]> = {
  1: ['冷静', '思慮深い', '柔軟性がある', '秘密主義', '直感的'],
  2: ['誠実', '堅実', '母性的', '世話好き', '現実的'],
  3: ['行動的', '発展性がある', '明朗快活', 'せっかち', '正直'],
  4: ['社交的', '調和を重んじる', '優しい', '風のように自由', '迷いやすい'],
  5: ['リーダーシップがある', '中心的存在', '支配的', '決断力がある', '頑固'],
  6: ['完璧主義', '責任感が強い', '威厳がある', '正義感が強い', '頭脳明晰'],
  7: ['社交的', '楽天的', '経済感覚に優れる', '愛嬌がある', '器用'],
  8: ['保守的', '継続力がある', '努力家', '真面目', '変化を好まない'],
  9: ['情熱的', '芸術的センスがある', '直感的', '華やか', '感情的']
};

// 後天定位盤の宮と定位置星
export const PALACE_DEFAULT_STAR: Record<PalaceKey, number> = {
  kan: 1,
  kon: 2,
  shin: 3,
  son: 4,
  chu: 5,
  ken: 6,
  da: 7,
  gon: 8,
  ri: 9
};

// 本命星と月命星が同じ場合の中宮傾斜
export const CHUKYU_KEISHA: Record<number, { male?: PalaceKey; female?: PalaceKey; default?: PalaceKey }> = {
  1: { default: 'ri' },
  2: { default: 'ken' },
  3: { default: 'son' },
  4: { default: 'shin' },
  5: { male: 'da', female: 'ken' },
  6: { default: 'kon' },
  7: { default: 'gon' },
  8: { default: 'da' },
  9: { default: 'kan' }
};

// 宮の表示名
export const PALACE_DISPLAY: Record<PalaceKey, string> = {
  kan: '坎宮',
  kon: '坤宮',
  shin: '震宮',
  son: '巽宮',
  chu: '中宮',
  ken: '乾宮',
  da: '兌宮',
  gon: '艮宮',
  ri: '離宮'
};
