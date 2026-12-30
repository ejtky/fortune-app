'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { STAR_NAMES } from '@/lib/fortune/nine-star-ki/constants';
import { generateDirectionalReading, splitDirections, type DirectionalReading } from '@/lib/fortune/directional/calculator';
import { getKigakuYearMonth } from '@/lib/fortune/nine-star-ki/koyomi';
import { DIRECTION_COLOR_HEX, DIRECTION_FILL_COLOR_HEX } from '@/lib/fortune/directional/colors';
import StarSelector from '@/components/StarSelector';
import { Sparkles, ArrowRight, Info, MapPin, TrendingUp } from 'lucide-react';

type DisplayCategory = 'saikyou' | 'kichi' | 'kyou' | 'daikyou';
type DirectionGroups = Record<DisplayCategory, string[]>;
type DirectionTopCategory = DirectionalReading['directions'][number]['topCategory'];
type YearlySatsuCategory = Extract<DirectionTopCategory, 'gooh' | 'anken' | 'saiha'>;

const DISPLAY_CATEGORY_ORDER: DisplayCategory[] = ['saikyou', 'kichi', 'kyou', 'daikyou'];
const DISPLAY_CATEGORY_LABEL: Record<DisplayCategory, string> = {
  saikyou: '最大吉方',
  kichi: '吉',
  kyou: '凶',
  daikyou: '大凶',
};
const DISPLAY_CATEGORY_COLOR_KEY: Record<DisplayCategory, DirectionTopCategory> = {
  saikyou: 'max_kippou',
  kichi: 'kichi',
  kyou: 'honmei',
  daikyou: 'gooh',
};
const YEARLY_SATSU_ORDER: YearlySatsuCategory[] = ['gooh', 'anken', 'saiha'];
const YEARLY_SATSU_LABEL: Record<YearlySatsuCategory, string> = {
  gooh: '五黄殺',
  anken: '暗剣殺',
  saiha: '歳破',
};

function toDisplayCategory(category: DirectionTopCategory): DisplayCategory | null {
  const color = DIRECTION_COLOR_HEX[category];
  if (color === DIRECTION_COLOR_HEX.max_kippou) return 'saikyou';
  if (color === DIRECTION_COLOR_HEX.kichi) return 'kichi';
  if (color === DIRECTION_COLOR_HEX.honmei) return 'kyou';
  if (color === DIRECTION_COLOR_HEX.gooh) return 'daikyou';
  return null;
}

function groupDirections(directions: DirectionalReading['directions']): DirectionGroups {
  const out: DirectionGroups = { saikyou: [], kichi: [], kyou: [], daikyou: [] };
  for (const direction of directions) {
    const displayCategory = toDisplayCategory(direction.topCategory);
    if (!displayCategory) continue;
    out[displayCategory].push(direction.directionName);
  }
  return out;
}

function hasDisplayDirections(groups: DirectionGroups) {
  return DISPLAY_CATEGORY_ORDER.some(category => groups[category].length > 0);
}

function buildYearlyOverviewText(starName: string, reading: DirectionalReading) {
  const goodDirections = splitDirections(reading.directions).kichi.map(direction => direction.directionName);
  const opening = `${starName}の方にとって、今年は「変化と躍進」の周期に入ります。`;

  if (goodDirections.length === 0) {
    return `${opening}今年の年盤には、本命星に合う吉方位がありません。`;
  }

  return `${opening}年盤で本命星に合う方位は、${goodDirections.join('・')}です。月命星によっては凶になる方位もあるので、下の月命星の欄で確かめてください。`;
}

function findSatsuDirectionName(reading: DirectionalReading, category: YearlySatsuCategory) {
  return reading.directions.find(direction => direction.categories.includes(category))?.directionName;
}

function buildYearlySatsuText(reading: DirectionalReading) {
  const parts = YEARLY_SATSU_ORDER.map(category => {
    const directionName = findSatsuDirectionName(reading, category);
    return `${YEARLY_SATSU_LABEL[category]}（${directionName ?? '該当なし'}）`;
  });

  return `${parts.join('、')}は、すべての方にとって大きな移動（引っ越し、海外旅行）を避けるべき方位です。`;
}

function DirectionBadgeRows({ groups }: { groups: DirectionGroups }) {
  return (
    <>
      {DISPLAY_CATEGORY_ORDER.map(category => {
        const directions = groups[category];
        if (directions.length === 0) return null;

        const colorKey = DISPLAY_CATEGORY_COLOR_KEY[category];
        return (
          <div key={category} className="space-y-1">
            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
              {DISPLAY_CATEGORY_LABEL[category]}
            </div>
            <div className="flex flex-wrap gap-2">
              {directions.map(directionName => (
                <span
                  key={`${category}-${directionName}`}
                  className="px-3 py-1 border rounded-lg text-[10px] font-black"
                  style={{
                    color: DIRECTION_COLOR_HEX[colorKey],
                    backgroundColor: DIRECTION_FILL_COLOR_HEX[colorKey],
                    borderColor: DIRECTION_COLOR_HEX[colorKey],
                  }}
                >
                  {directionName}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      {!hasDisplayDirections(groups) && (
        <span className="text-[10px] text-slate-300 italic font-medium">表示対象の方位はありません</span>
      )}
    </>
  );
}

export default function YearlyDirectionPage() {
  const [selectedHonmei, setSelectedHonmei] = useState(1);
  const today = new Date();
  const currentYear = getKigakuYearMonth(today).year;
  const yearlyOverviewReading = generateDirectionalReading(today, selectedHonmei, undefined, 'year');
  const yearlyCommonSatsuReading = generateDirectionalReading(today, 1, 1, 'year');

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-900 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20 space-y-12">
        
        {/* ヘッダーセクション */}
        <header className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-black tracking-widest uppercase">
            <Sparkles className="w-3 h-3" /> Annual Luck Directions
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-serif text-slate-800 tracking-tight">
            今年の吉方位
          </h1>
          <p className="text-slate-600 font-medium text-base sm:text-lg">
            {currentYear}年 の年間総合開運方位
          </p>
        </header>

        {/* 本命星選択セクション */}
        <section className="bg-white p-4 sm:p-8 rounded-[2rem] shadow-sm border border-amber-100/50 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Info className="w-4 h-4" /> 本命星を選択してください
            </h2>
          </div>
          <StarSelector 
            selected={selectedHonmei} 
            onChange={setSelectedHonmei} 
            layout="grid" 
          />
        </section>

        {/* 年間メッセージ */}
        <section className="bg-white p-4 sm:p-8 md:p-10 rounded-[2.5rem] border border-stone-100 shadow-sm relative overflow-hidden group">
           <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500 group-hover:w-2.5 transition-all duration-500" />
           <div className="flex flex-col md:flex-row gap-8 items-center">
             <div className="w-24 h-24 rounded-full bg-amber-50 flex items-center justify-center text-4xl shrink-0">
               ✨
             </div>
             <div className="space-y-3">
               <h3 className="font-black font-serif text-slate-800 text-2xl tracking-widest flex items-center gap-3">
                 {currentYear}年の展望
               </h3>
               <p className="text-slate-500 leading-relaxed font-serif">
                 {buildYearlyOverviewText(STAR_NAMES[selectedHonmei], yearlyOverviewReading)}
               </p>
             </div>
           </div>
        </section>

        {/* 月命星ごとの年間吉方位 (八雲院スタイル) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((monthStar) => {
            const reading = generateDirectionalReading(today, selectedHonmei, monthStar, 'year');
            const directionGroups = groupDirections(reading.directions);

            return (
              <div 
                key={monthStar}
                className="group bg-white p-6 rounded-2xl shadow-sm border border-stone-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-black text-stone-400 uppercase tracking-tighter">月命星</span>
                    <h3 className="text-xl font-bold text-slate-800 font-serif">{STAR_NAMES[monthStar]}</h3>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" /> 今年の方位
                    </div>
                    <div className="space-y-2 min-h-[5.5rem]">
                      <DirectionBadgeRows groups={directionGroups} />
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Fortune Factor</div>
                    <div className="w-full h-1 bg-slate-50 rounded-full overflow-hidden">
                       <div className="h-full bg-amber-400 w-4/5" />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50">
                  <Link 
                    href={`/knowledge?star=${selectedHonmei}`}
                    className="text-xs font-bold text-amber-700 hover:underline flex items-center gap-1"
                  >
                    年間詳細バイオリズムを見る <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* 警告/注意点 */}
        <div className="bg-white p-6 rounded-2xl border border-red-100 flex gap-4 items-start">
           <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-500 shrink-0">
             ⚠️
           </div>
           <div>
             <h4 className="text-sm font-bold text-slate-800 mb-1">今年特に注意すべき凶方位（万人共通）</h4>
             <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
               {buildYearlySatsuText(yearlyCommonSatsuReading)}
             </p>
           </div>
        </div>

      </div>
    </div>
  );
}
