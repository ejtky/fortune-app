'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { STAR_NAMES } from '@/lib/fortune/nine-star-ki/constants';
import { generateDirectionalReading, type DirectionalReading } from '@/lib/fortune/directional/calculator';
import { getKigakuMonthRange, getKigakuYearMonth } from '@/lib/fortune/nine-star-ki/koyomi';
import { DIRECTION_COLOR_HEX, DIRECTION_FILL_COLOR_HEX } from '@/lib/fortune/directional/colors';
import StarSelector from '@/components/StarSelector';
import { Calendar, Compass, ArrowRight, Info, MapPin } from 'lucide-react';

type DisplayCategory = 'saikyou' | 'kichi' | 'kyou' | 'daikyou';
type DirectionGroups = Record<DisplayCategory, string[]>;
type DirectionTopCategory = DirectionalReading['directions'][number]['topCategory'];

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

function getGoodDirectionNames(groups: DirectionGroups) {
  return [...groups.saikyou, ...groups.kichi].slice(0, 2);
}

function buildMonthlyTrendText(starName: string, groups: DirectionGroups) {
  const goodDirections = getGoodDirectionNames(groups);
  const goodText = goodDirections.length > 0
    ? `${goodDirections.join('と')}に動くと運気が高まります`
    : '無理な移動より身近な環境を整えると運気が安定します';
  const avoidText = groups.daikyou[0]
    ? `注意したいのは${groups.daikyou[0]}方位です。`
    : '特に避けるべき方位はありません。';

  return `今月、${starName}の方は${goodText}。${avoidText}`;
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

export default function MonthlyDirectionPage() {
  const [selectedHonmei, setSelectedHonmei] = useState(1);
  const today = new Date();
  const { start, end } = getKigakuMonthRange(getKigakuYearMonth(today));
  const currentMonth = `${start.getFullYear()}年${start.getMonth() + 1}月（${start.getMonth() + 1}/${start.getDate()}〜${end.getMonth() + 1}/${end.getDate()}）`;

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20 space-y-12">
        
        {/* ヘッダーセクション */}
        <header className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-black tracking-widest uppercase">
            <Calendar className="w-3 h-3" /> Monthly Luck Directions
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-serif text-slate-800 tracking-tight">
            今月の吉方位
          </h1>
          <p className="text-slate-500 font-medium text-base sm:text-lg">
            {currentMonth} の月間開運方位
          </p>
        </header>

        {/* 本命星選択セクション */}
        <section className="bg-white p-4 sm:p-8 rounded-[2rem] shadow-sm border border-slate-100 space-y-6">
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

        {/* 月命星ごとのリスト表示 (八雲院スタイル) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((monthStar) => {
            const reading = generateDirectionalReading(today, selectedHonmei, monthStar, 'month');
            const directionGroups = groupDirections(reading.directions);

            return (
              <div 
                key={monthStar}
                className="group bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">月命星</span>
                    <h3 className="text-xl font-bold text-slate-800 font-serif">{STAR_NAMES[monthStar]}</h3>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <Compass className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 mb-1 font-bold">今月の運勢傾向</p>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {buildMonthlyTrendText(STAR_NAMES[selectedHonmei], directionGroups)}
                    </p>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-blue-500" /> 今月の方位
                    </div>
                    <div className="space-y-2 min-h-[5.5rem]">
                      <DirectionBadgeRows groups={directionGroups} />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50">
                  <Link 
                    href={`/search/direction?star=${selectedHonmei}&month=${monthStar}`}
                    className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    月間詳細カレンダーを見る <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* 下部メッセージ */}
        <div className="bg-slate-800 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px] -mr-32 -mt-32" />
          <h3 className="font-black font-serif text-blue-200 mb-4 tracking-widest text-lg">月の智慧</h3>
          <p className="text-slate-300 leading-loose text-sm font-serif italic">
            月盤の影響は、数ヶ月から一年にわたる中長期的な運勢に作用します。良縁を求めるなら、今月の月吉方位を意識してみましょう。
          </p>
        </div>

      </div>
    </div>
  );
}
