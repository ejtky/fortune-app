import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPersonalityTraits, getStarInfo, type PersonalityTraits } from './database';
import { getStarPersonalityEntry, KNOWLEDGE_ENTRIES } from './knowledge-entries';
import { TRADITIONAL_KNOWLEDGE } from './nine-star-ki/knowledge-base';
import { searchKnowledgeBase } from '../services/knowledge-search';

const STARS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

// NineStarDetailedProfile.tsx が画面に出す項目
function shownFields(traits: PersonalityTraits): Record<string, string | string[]> {
  return {
    core_essence: traits.core_essence,
    life_direction: traits.life_direction,
    inner_nature: traits.inner_nature,
    spiritual_path: traits.spiritual_path,
    element: traits.element,
    strengths: traits.strengths,
    weaknesses: traits.weaknesses,
    hidden_talents: traits.hidden_talents,
    life_theme: traits.life_theme,
    suitable_jobs: traits.suitable_jobs,
    work_style: traits.work_style,
    career_success: traits.career_success,
    love_style: traits.love_style,
    compatibility: traits.compatibility,
    family_life: traits.family_life,
    health_vulnerabilities: traits.health_vulnerabilities,
    health_recommendations: traits.health_recommendations,
    money_attitude: traits.money_attitude,
    wealth_building: traits.wealth_building,
    traditional_wisdom: traits.traditional_wisdom,
    youth: traits.life_cycles.youth,
    middle: traits.life_cycles.middle,
    elder: traits.life_cycles.elder,
    colors: traits.remedies.colors,
    directions: traits.remedies.directions,
    items: traits.remedies.items,
    habits: traits.remedies.habits,
  };
}

test('9つの星すべてで、詳しい鑑定に出す項目が空でない', () => {
  const empty: string[] = [];

  for (const star of STARS) {
    const traits = getPersonalityTraits(star)!;
    for (const [name, value] of Object.entries(shownFields(traits))) {
      if (!value?.length) empty.push(`${star} ${name}`);
    }
    if (!getStarInfo(star)?.symbolic_meanings?.length) empty.push(`${star} symbolic_meanings`);

    const { essence } = TRADITIONAL_KNOWLEDGE[star];
    assert.equal(traits.cosmic_principle, essence.cosmicPrinciple ?? '');
    assert.equal(traits.elemental_reason, essence.elementalReason ?? '');
  }

  assert.deepEqual(empty, []);
});

test('9つの星すべてに、性格の解説と、その星の解説2本以上がある', () => {
  for (const star of STARS) {
    const entry = getStarPersonalityEntry(TRADITIONAL_KNOWLEDGE[star].name);
    assert.ok(entry?.content, `${star} の性格の解説が無い`);
    assert.deepEqual(entry.relatedStars, [star]);
    assert.ok(KNOWLEDGE_ENTRIES.filter((item) => item.relatedStars?.includes(star)).length >= 2, `${star} の解説が2本未満`);
  }
});

test('チャット用の検索は解説を返し、ほかの星だけの解説を混ぜない', async () => {
  const results = await searchKnowledgeBase('性格を教えて', { honmei: 5, limit: 3, minScore: 0.5 });

  assert.ok(results.length >= 1);
  for (const result of results) {
    assert.ok(result.relatedStars === null || result.relatedStars.includes(5), result.title);
  }
});
