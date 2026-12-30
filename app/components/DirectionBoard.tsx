'use client';

import { Fragment } from 'react';
import type { DirectionAnalysis, DirectionBoardType } from '@/lib/fortune/directional/calculator';
import type { DirectionKey } from '@/lib/fortune/directional/constants';
import { DIRECTIONS } from '@/lib/fortune/directional/constants';
import type { DirectionCategory } from '@/lib/fortune/directional/colors';
import { DIRECTION_COLOR_HEX, isHiddenOnMap } from '@/lib/fortune/directional/colors';
import {
  DIRECTION_WORD_COLOR,
  getDirectionWords,
  type DirectionWord,
  type DirectionWordMode,
} from '@/lib/fortune/directional/direction-words';
import type { LoshuLayout } from '@/lib/fortune/directional/loshu';
import { useDirectionMode } from '@/lib/stores/directionMode';
import { STAR_NAMES } from '@/lib/fortune/nine-star-ki/constants';

type Props = {
  board: Record<string, number>;
  // generateDirectionalReading の判定結果をそのまま描く（ここでは計算し直さない）
  directions: DirectionAnalysis[];
  yearLabel: string;
  yearRange: string;
  boardType?: DirectionBoardType;
};

type BoardDirection = Exclude<DirectionKey, 'CENTER'>;

type LabelPlacement = {
  direction: BoardDirection;
  labelClass: string;
};

type DirectionItem = {
  direction: BoardDirection;
  star: number;
  shortName: string;
  angle: number;
  topCategory: DirectionCategory;
  fillColor: string;
  words: Record<DirectionWordMode, DirectionWord[]>;
};

const SVG_SIZE = 280;
const BOARD_CENTER = SVG_SIZE / 2;
const NONAGON_RADIUS = 92;
const NUMBER_RADIUS = 66;
const MAP_SINGLE_BOARD_FILL_OPACITY = 0.14;

const BOARD_TYPE_LABELS: Record<DirectionBoardType, string> = {
  year: '年盤',
  month: '月盤',
  day: '日盤',
  time: '時盤',
};

const BOARD_DIRECTIONS: BoardDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// 8セクター（中宮は別途中央に小円で描画）。コンパス・地図と同じく各方位を中心に45°均等
const SECTOR_DIRECTIONS: BoardDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const CENTER_INNER_RADIUS = 26;

const DIRECTION_ANGLES: Record<BoardDirection, number> = {
  N: 0,
  NE: 45,
  E: 90,
  SE: 135,
  S: 180,
  SW: 225,
  W: 270,
  NW: 315,
};

// 斜めと東西は、盤の外周の線にかからない幅と高さにして、語を次の行へ送る。南は行が増えても上の星の数字に届かないように広くする
const LABEL_PLACEMENTS: LabelPlacement[] = [
  { direction: 'N', labelClass: 'left-1/2 top-[1%] w-[150px] -translate-x-1/2 text-center' },
  { direction: 'NE', labelClass: 'right-[2%] top-[9%] w-[80px] text-right' },
  { direction: 'E', labelClass: 'right-0 top-1/2 w-[52px] -translate-y-1/2 text-right' },
  { direction: 'SE', labelClass: 'right-[2%] bottom-[10%] w-[88px] text-right' },
  { direction: 'S', labelClass: 'left-1/2 bottom-[1%] w-[150px] -translate-x-1/2 text-center' },
  { direction: 'SW', labelClass: 'left-[2%] bottom-[10%] w-[88px] text-left' },
  { direction: 'W', labelClass: 'left-0 top-1/2 w-[52px] -translate-y-1/2 text-left' },
  { direction: 'NW', labelClass: 'left-[2%] top-[9%] w-[80px] text-left' },
];

export default function DirectionBoard({
  board,
  directions,
  yearLabel,
  yearRange,
  boardType = 'year',
}: Props) {
  const mode = useDirectionMode((state) => state.mode);
  const displayMode = mode === 'all' ? 'both' : mode;
  const layout = board as unknown as LoshuLayout;
  const directionItems = BOARD_DIRECTIONS.map((direction) => {
    const star = layout[direction];
    const { categories, topCategory, houiShinNames } = directions.find((entry) => entry.direction === direction)!;
    const fillColor = DIRECTION_COLOR_HEX[topCategory];
    const wordsOf = (wordMode: DirectionWordMode) =>
      getDirectionWords({ boardType, categories, houiShinNames, mode: wordMode });

    return {
      direction,
      star,
      shortName: shortStarName(star),
      angle: DIRECTION_ANGLES[direction],
      topCategory,
      fillColor,
      words: { kichikyou: wordsOf('kichikyou'), houishin: wordsOf('houishin'), both: wordsOf('both') },
    };
  });
  const directionItemByDirection = new Map(directionItems.map((item) => [item.direction, item]));

  return (
    <section className="w-full max-w-[280px] mx-auto select-none">
      <div className="overflow-hidden rounded border border-slate-300 bg-white shadow-sm">
        <div className="grid grid-cols-[48px_1fr] border-b border-slate-200 bg-white text-center font-bold text-slate-900">
          <div className="border-r border-slate-200 py-1 text-[10px] flex items-center justify-center">
            {BOARD_TYPE_LABELS[boardType]}
          </div>
          <div className="py-1 leading-tight">
            <div className="text-[11px]">{yearLabel}</div>
            <div className="text-[8px] text-slate-500">({yearRange})</div>
          </div>
        </div>

        <div className="p-1">
          <div className="relative mx-auto aspect-square w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="absolute inset-0 h-full w-full"
              aria-label="9等分線入りの九角形方位盤"
              role="img"
            >
              {SECTOR_DIRECTIONS.map((direction, index) => {
                const item = directionItemByDirection.get(direction);
                return (
                  <path
                    key={`sector-${direction}`}
                    d={sectorPath(index)}
                    fill={item?.fillColor ?? '#ffffff'}
                    fillOpacity={item && !isHiddenOnMap(item.topCategory) ? MAP_SINGLE_BOARD_FILL_OPACITY : 0}
                  />
                );
              })}
              <polygon
                points={nonagonPoints()}
                fill="none"
                stroke="#111827"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {nonagonVertices().map((point, index) => (
                <line
                  key={`line-${index}`}
                  x1={BOARD_CENTER}
                  y1={BOARD_CENTER}
                  x2={point.x}
                  y2={point.y}
                  stroke="#334155"
                  strokeWidth="1"
                />
              ))}
              {directionItems.map((item) => {
                const point = pointFromCompass(item.angle, NUMBER_RADIUS);
                return (
                  <text
                    key={item.direction}
                    x={point.x}
                    y={point.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-serif text-[15px]"
                  >
                    {item.star}
                  </text>
                );
              })}
              {/* 中宮を視覚的に区別するため外周と同じ形状の小ポリゴンでマスク */}
              <polygon
                points={centerPolygonPoints()}
                fill="#ffffff"
                stroke="#111827"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <text
                x={BOARD_CENTER}
                y={BOARD_CENTER - 5}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-slate-950 font-serif text-[15px]"
              >
                {layout.CENTER}
              </text>
              <text
                x={BOARD_CENTER}
                y={BOARD_CENTER + 13}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-slate-500 text-[8px] font-bold"
              >
                中宮
              </text>
            </svg>

            {LABEL_PLACEMENTS.map((placement) => {
              const item = directionItems.find((entry) => entry.direction === placement.direction);
              if (!item) return null;

              return (
                <DirectionLabel
                  key={placement.direction}
                  item={item}
                  mode={displayMode}
                  labelClass={placement.labelClass}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function DirectionLabel({
  item,
  mode,
  labelClass,
}: {
  item: DirectionItem;
  mode: DirectionWordMode;
  labelClass: string;
}) {
  const words = item.words[mode];
  // 「すべて」は、吉凶の行と神の行に分ける
  const lines = mode === 'both'
    ? [words.filter((word) => word.tone === 'category'), words.filter((word) => word.tone !== 'category')]
    : [words];
  const toData = (list: DirectionWord[]) => list.map((word) => word.text).join('/');

  return (
    <div
      className={`absolute z-20 px-1 py-0.5 text-[10px] font-bold leading-[1.15] text-slate-800 ${labelClass}`}
      style={{ color: item.fillColor }}
      data-direction={DIRECTIONS[item.direction]}
      data-kichikyou={toData(item.words.kichikyou)}
      data-houi-shin={toData(item.words.houishin)}
      data-all={toData(item.words.both)}
    >
      <div className="text-[11px]">{DIRECTIONS[item.direction]}・{item.shortName}</div>
      {lines.filter((line) => line.length > 0).map((line) => (
        <div key={line[0].text} className={mode === 'both' && line[0].tone !== 'category' ? 'text-slate-600' : ''}>
          <DirectionWordsText words={line} separator=" / " />
        </div>
      ))}
    </div>
  );
}

/** 方位の語を区切りでつないで出す（盤・一覧で共通）。語の途中では改行しない */
export function DirectionWordsText({ words, separator }: { words: DirectionWord[]; separator: '・' | ' / ' }) {
  return (
    <>
      {words.map((word, index) => {
        const isLast = index === words.length - 1;
        return (
          <Fragment key={word.text}>
            <span className="inline-block whitespace-nowrap">
              <span style={{ color: DIRECTION_WORD_COLOR[word.tone] }}>{word.text}</span>
              {!isLast && separator.trimEnd()}
            </span>
            {!isLast && separator.endsWith(' ') && ' '}
          </Fragment>
        );
      })}
    </>
  );
}

// 8セクターの境界頂点。各セクターは方位(N=0°/NE=45°/...)を中心に±22.5°
// 頂点iはSVG角度 = -112.5° + 45°×i（コンパス角=337.5° + 45°×i = N=-22.5°境界, NE=22.5°境界, ...）
function nonagonVertices() {
  return Array.from({ length: 8 }, (_, index) => pointFromSvgAngle(-112.5 + index * 45, NONAGON_RADIUS));
}

function nonagonPoints() {
  return nonagonVertices().map((point) => `${point.x},${point.y}`).join(' ');
}

// 中央の小ポリゴン（外周と同じ8頂点形状を縮小したもの）
function centerPolygonPoints() {
  return Array.from({ length: 8 }, (_, index) =>
    pointFromSvgAngle(-112.5 + index * 45, CENTER_INNER_RADIUS)
  ).map((point) => `${point.x},${point.y}`).join(' ');
}

function sectorPath(index: number) {
  const vertices = nonagonVertices();
  const current = vertices[index];
  const next = vertices[(index + 1) % vertices.length];

  return [
    `M ${BOARD_CENTER} ${BOARD_CENTER}`,
    `L ${current.x} ${current.y}`,
    `L ${next.x} ${next.y}`,
    'Z',
  ].join(' ');
}

function pointFromCompass(angle: number, radius: number) {
  return pointFromSvgAngle(angle - 90, radius);
}

function pointFromSvgAngle(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return {
    x: roundPoint(BOARD_CENTER + Math.cos(rad) * radius),
    y: roundPoint(BOARD_CENTER + Math.sin(rad) * radius),
  };
}

function roundPoint(value: number) {
  return Math.round(value * 100) / 100;
}

function shortStarName(star: number): string {
  return STAR_NAMES[star]?.replace(/[水土木金火]星$/, '') ?? `${star}星`;
}
