import { KNOWLEDGE_ENTRIES, type KnowledgeEntry } from '@/lib/fortune/knowledge-entries';

export interface KnowledgeSearchResult extends KnowledgeEntry {
  score: number; // 関連度スコア
}

export interface SearchOptions {
  honmei?: number;
  limit?: number;
  minScore?: number;
}

/**
 * 知識ベースから関連エントリを検索
 */
export async function searchKnowledgeBase(
  query: string,
  options: SearchOptions = {}
): Promise<KnowledgeSearchResult[]> {
  const { honmei, limit = 5, minScore = 0.3 } = options;

  // クエリからキーワードを抽出
  const keywords = extractKeywords(query);

  // 本命星でフィルタリング（該当する場合）
  const entries = honmei
    ? KNOWLEDGE_ENTRIES.filter(
        (entry) => entry.relatedStars === null || entry.relatedStars.includes(honmei)
      )
    : KNOWLEDGE_ENTRIES;

  // スコアリング
  const scoredResults = entries.map((entry) => ({
    ...entry,
    score: calculateRelevanceScore(entry, query, keywords, honmei),
  }));

  // スコアでソートし、最小スコア以上のものを返す
  return scoredResults
    .filter((result) => result.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * クエリからキーワードを抽出
 */
function extractKeywords(query: string): string[] {
  const lowerQuery = query.toLowerCase();
  
  const keywordMap: Record<string, string[]> = {
    性格: ['性格', '特徴', 'どんな人', '本質'],
    仕事: ['仕事', '職業', 'キャリア', '適職', '働き方'],
    恋愛: ['恋愛', '結婚', '相性', 'パートナー', '家庭'],
    健康: ['健康', '病気', '体調', '注意'],
    金運: ['金運', 'お金', '財運', '貯金', '収入'],
    開運: ['開運', '運気', '上げる', '高める', 'ラッキー'],
    方位: ['方位', '吉方位', '凶方位', '方角', '方向'],
    五行: ['五行', '陰陽', '相生', '相剋', '木火土金水'],
    歴史: ['歴史', '起源', '伝統', '由来'],
    風水: ['風水', '気の流れ', '環境'],
  };

  const extractedKeywords: string[] = [];
  
  for (const [category, patterns] of Object.entries(keywordMap)) {
    if (patterns.some((pattern) => lowerQuery.includes(pattern))) {
      extractedKeywords.push(category);
    }
  }

  return extractedKeywords.length > 0 ? extractedKeywords : ['一般'];
}

/**
 * 関連度スコアを計算
 */
function calculateRelevanceScore(
  entry: KnowledgeEntry,
  query: string,
  keywords: string[],
  honmei?: number
): number {
  let score = 0;
  const lowerQuery = query.toLowerCase();
  const lowerTitle = entry.title.toLowerCase();
  const lowerContent = entry.content.toLowerCase();

  // タイトルマッチ（高スコア）
  if (lowerTitle.includes(lowerQuery)) {
    score += 2.5; // スコアを大幅に上げる
  }

  // キーワードマッチ
  const matchedKeywords = keywords.filter((kw) =>
    entry.keywords.some((ek) => ek.includes(kw) || kw.includes(ek))
  );
  score += matchedKeywords.length * 0.5;

  // 内容への完全一致/部分一致
  if (lowerContent.includes(lowerQuery)) {
    score += 0.8;
  }

  // キーワードが本文に含まれるか
  keywords.forEach((keyword) => {
    if (lowerContent.includes(keyword) && keyword !== '一般') {
      score += 0.3;
    }
  });

  // 本命星マッチ（ボーナス）
  if (honmei && entry.relatedStars?.includes(honmei)) {
    score += 0.4;
  }

  // 重要度による重み付け
  score *= entry.importanceLevel / 5;

  return score;
}
