'use client';

import { create } from 'zustand';

export const LEFT_COLUMN_WIDTH_STORAGE_KEY = 'direction_map_left_width';

export const DEFAULT_LEFT_COLUMN_WIDTH = 288;
export const MIN_LEFT_COLUMN_WIDTH = 240;
export const MAX_LEFT_COLUMN_WIDTH = 640;

// 吉方位マップの右カラム（lg:w-56）と、線の帯（w-2）の幅。地図に残る幅の計算に使う
const RIGHT_COLUMN_WIDTH = 224;
const COLUMN_RESIZER_WIDTH = 8;
const MIN_MAP_WIDTH = 320;

interface LeftColumnWidthState {
  width: number;
  loadWidth: () => void;
  setWidth: (value: number) => void;
}

function saveLeftColumnWidth(value: number) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LEFT_COLUMN_WIDTH_STORAGE_KEY, String(value));
}

export function normalizeLeftColumnWidth(value: string | number | null): number {
  // Number('') と Number(null) は 0 になり、壊れた値が一番狭い幅に化けるので先に分ける
  const width = value === null || value === '' ? Number.NaN : Number(value);
  if (!Number.isFinite(width)) return DEFAULT_LEFT_COLUMN_WIDTH;
  return Math.round(Math.min(MAX_LEFT_COLUMN_WIDTH, Math.max(MIN_LEFT_COLUMN_WIDTH, width)));
}

export function clampLeftColumnWidth(width: number, containerWidth: number): number {
  const roomForLeft = Math.floor(containerWidth - RIGHT_COLUMN_WIDTH - COLUMN_RESIZER_WIDTH - MIN_MAP_WIDTH);
  const max = Math.max(MIN_LEFT_COLUMN_WIDTH, roomForLeft);
  return Math.min(max, normalizeLeftColumnWidth(width));
}

export const useLeftColumnWidth = create<LeftColumnWidthState>((set) => ({
  width: DEFAULT_LEFT_COLUMN_WIDTH,
  // 初期値で読むとサーバーの HTML と食い違うので、最初の表示の後に呼ぶ
  loadWidth: () => {
    if (typeof window === 'undefined') return;
    set({ width: normalizeLeftColumnWidth(window.localStorage.getItem(LEFT_COLUMN_WIDTH_STORAGE_KEY)) });
  },
  setWidth: (value: number) => {
    const width = normalizeLeftColumnWidth(value);
    set({ width });
    saveLeftColumnWidth(width);
  },
}));
