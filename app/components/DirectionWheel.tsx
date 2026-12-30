'use client';

import type { DirectionMode } from '@/lib/stores/directionMode';
import { useDirectionMode } from '@/lib/stores/directionMode';
import type { DirectionKey } from '@/lib/fortune/directional/constants';
import { DIRECTION_CATEGORY_LABEL, DIRECTION_FILL_COLOR_HEX, CATEGORY_PRIORITY, pickTopCategory } from '@/lib/fortune/directional/colors';
import type { DirectionCategory } from '@/lib/fortune/directional/colors';
import { classifyDirection } from '@/lib/fortune/directional/calculator';
import type { LoshuLayout } from '@/lib/fortune/directional/loshu';
import type { HouiShinName } from '@/lib/fortune/directional/houi-shin';
import { STAR_NAMES } from '@/lib/fortune/nine-star-ki/constants';

type Props = {
  board: Record<string, number>;
  honmei: number;
  getsumei: number;
  date: Date;
};

type Sector = {
  direction: DirectionKey;
  label: string;
  start: number;
  end: number;
  center: number;
};

const CENTER = 220;
const RADIUS = 200;
const LABEL_RADIUS = 122;

const SECTORS_30_60: Sector[] = [
  { direction: 'N', label: '北', start: 345, end: 15, center: 0 },
  { direction: 'NE', label: '北東', start: 15, end: 75, center: 45 },
  { direction: 'E', label: '東', start: 75, end: 105, center: 90 },
  { direction: 'SE', label: '南東', start: 105, end: 165, center: 135 },
  { direction: 'S', label: '南', start: 165, end: 195, center: 180 },
  { direction: 'SW', label: '南西', start: 195, end: 255, center: 225 },
  { direction: 'W', label: '西', start: 255, end: 285, center: 270 },
  { direction: 'NW', label: '北西', start: 285, end: 345, center: 315 },
];

const MODE_LABELS: Array<{ mode: DirectionMode; label: string }> = [
  { mode: 'kichikyou', label: '🎯 方位吉凶' },
  { mode: 'houishin', label: '🏛 方位神' },
  { mode: 'all', label: '📋 すべて' },
];

const HOUI_SHIN_FILL: Record<HouiShinName, string> = {
  太歳神: '#dbeafe',
  歳破神: '#fee2e2',
  大将軍: '#fee2e2',
  歳徳神: '#dcfce7',
  黄幡神: '#fef3c7',
  豹尾神: '#fef3c7',
  歳殺神: '#fef3c7',
  歳刑神: '#fef3c7',
  大陰神: '#fef3c7',
  歳禄神: '#dcfce7',
  天道: '#dcfce7',
  天徳: '#dcfce7',
  天徳合: '#dcfce7',
  月徳: '#dcfce7',
  月徳合: '#dcfce7',
  生気: '#dcfce7',
  月空: '#dcfce7',
};

const HOUI_SHIN_PRIORITY: Record<HouiShinName, number> = {
  歳破神: 600,
  大将軍: 600,
  黄幡神: 400,
  豹尾神: 400,
  歳殺神: 400,
  歳刑神: 400,
  大陰神: 400,
  太歳神: 300,
  歳徳神: 300,
  歳禄神: 300,
  天道: 300,
  天徳: 300,
  天徳合: 300,
  月徳: 300,
  月徳合: 300,
  生気: 300,
  月空: 300,
};

export default function DirectionWheel({ board, honmei, getsumei, date }: Props) {
  const mode = useDirectionMode((state) => state.mode);
  const layout = board as LoshuLayout;

  return (
    <div className="w-full max-w-[520px] mx-auto">
      <ModeToggle />
      <svg
        viewBox="0 0 440 440"
        role="img"
        aria-label="30/60非対称の円形8方位盤"
        className="w-full h-auto drop-shadow-sm"
      >
        {SECTORS_30_60.map((sec) => {
          const star = layout[sec.direction];
          const categories = classifyDirection({
            direction: sec.direction,
            honmei,
            getsumei,
            layout,
            boardType: 'year',
            date,
          });
          const topCategory = pickTopCategory(categories);
          const houiShinNames = categories.houiShinNames;
          const fill = pickFillColor(mode, topCategory, houiShinNames);
          const labelLines = formatLabel(mode, sec.label, star, topCategory, houiShinNames);
          const labelPoint = polarToCartesian(CENTER, CENTER, LABEL_RADIUS, sec.center);

          return (
            <g
              key={sec.direction}
              data-direction={sec.label}
              data-category={DIRECTION_CATEGORY_LABEL[topCategory]}
              data-houi-shin={formatHouiShinNames(houiShinNames)}
            >
              <path
                d={createSectorPath(sec.start, sec.end)}
                fill={fill}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={labelPoint.x}
                y={labelPoint.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="select-none fill-slate-900 font-bold"
                fontSize={labelLines.some((line) => line.length >= 8) ? 10 : 11}
              >
                {labelLines.map((line, index) => (
                  <tspan
                    key={`${sec.direction}-${index}`}
                    x={labelPoint.x}
                    dy={index === 0 ? -(labelLines.length - 1) * 7 : 14}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
        <circle cx={CENTER} cy={CENTER} r="54" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
        <text x={CENTER} y={CENTER - 6} textAnchor="middle" className="fill-slate-800 font-bold" fontSize="15">
          年盤
        </text>
        <text x={CENTER} y={CENTER + 15} textAnchor="middle" className="fill-slate-500" fontSize="11">
          30/60 方位
        </text>
      </svg>
    </div>
  );
}

function ModeToggle() {
  const mode = useDirectionMode((state) => state.mode);
  const setMode = useDirectionMode((state) => state.setMode);

  return (
    <div className="flex flex-wrap gap-2 mb-4 justify-center">
      {MODE_LABELS.map((item) => (
        <button
          key={item.mode}
          type="button"
          onClick={() => setMode(item.mode)}
          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
            mode === item.mode
              ? 'bg-slate-800 text-white'
              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function createSectorPath(startAngle: number, endAngle: number): string {
  const start = polarToCartesian(CENTER, CENTER, RADIUS, startAngle);
  const end = polarToCartesian(CENTER, CENTER, RADIUS, endAngle);
  const width = (endAngle - startAngle + 360) % 360;
  const largeArcFlag = width > 180 ? 1 : 0;

  return [
    `M ${CENTER} ${CENTER}`,
    `L ${start.x} ${start.y}`,
    `A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const angleRad = (angleDeg - 90) * Math.PI / 180;
  return {
    x: round(cx + radius * Math.cos(angleRad)),
    y: round(cy + radius * Math.sin(angleRad)),
  };
}

function pickFillColor(mode: DirectionMode, category: DirectionCategory, houiShinNames: HouiShinName[]): string {
  if (mode === 'kichikyou') return DIRECTION_FILL_COLOR_HEX[category];

  const topHouiShin = pickTopHouiShin(houiShinNames);
  if (!topHouiShin) {
    return mode === 'houishin' ? DIRECTION_FILL_COLOR_HEX.normal : DIRECTION_FILL_COLOR_HEX[category];
  }

  if (mode === 'houishin') return HOUI_SHIN_FILL[topHouiShin];

  return HOUI_SHIN_PRIORITY[topHouiShin] > CATEGORY_PRIORITY[category]
    ? HOUI_SHIN_FILL[topHouiShin]
    : DIRECTION_FILL_COLOR_HEX[category];
}

function pickTopHouiShin(houiShinNames: HouiShinName[]): HouiShinName | null {
  if (houiShinNames.length === 0) return null;
  return [...houiShinNames].sort((a, b) => HOUI_SHIN_PRIORITY[b] - HOUI_SHIN_PRIORITY[a])[0];
}

function formatLabel(
  mode: DirectionMode,
  directionLabel: string,
  star: number,
  category: DirectionCategory,
  houiShinNames: HouiShinName[]
): string[] {
  const categoryLabel = DIRECTION_CATEGORY_LABEL[category];
  const houiShinLabel = formatHouiShinNames(houiShinNames);

  if (mode === 'kichikyou') {
    return [directionLabel, categoryLabel, `（${shortStarName(star)}）`];
  }

  if (mode === 'houishin') {
    return [directionLabel, houiShinLabel || 'なし'];
  }

  return houiShinLabel
    ? [directionLabel, categoryLabel, houiShinLabel]
    : [directionLabel, categoryLabel];
}

function formatHouiShinNames(houiShinNames: HouiShinName[]): string {
  return houiShinNames.join('／');
}

function shortStarName(star: number): string {
  return STAR_NAMES[star]?.replace(/[水土木金火]星$/, '') ?? `${star}星`;
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
