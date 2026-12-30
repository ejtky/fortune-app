'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BIRTH_DATE_STORAGE_KEY, useBirthDateStore } from '@/lib/stores/birthDate';
import { GENDER_STORAGE_KEY, isGender, useGenderStore } from '@/lib/stores/gender';
import type { Gender } from '@/types/fortune';

const NAV_LINKS = [
  { href: '/daily/direction',       label: '今日' },
  { href: '/monthly/direction',     label: '今月' },
  { href: '/yearly/direction',      label: '今年' },
  { href: '/search/direction',      label: '吉方位サーチ' },
  { href: '/about/kyusei_calendar', label: 'カレンダー' },
  { href: '/direction-map',         label: '開運マップ' },
];

function BirthDateControl({ onSaved }: { onSaved?: () => void }) {
  const birthDate = useBirthDateStore((state) => state.birthDate);
  const setBirthDate = useBirthDateStore((state) => state.setBirthDate);
  const clearBirthDate = useBirthDateStore((state) => state.clearBirthDate);
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(true);

  useEffect(() => {
    setDraft(birthDate);
    setEditing(!birthDate);
  }, [birthDate]);

  const handleSave = () => {
    if (!draft) return;
    setBirthDate(draft);
    setEditing(false);
    onSaved?.();
  };

  const handleClear = () => {
    clearBirthDate();
    setDraft('');
    setEditing(true);
  };

  if (birthDate && !editing) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-bold text-slate-500">生年月日:</span>
        <span className="font-bold text-purple-700">{birthDate}</span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="px-2 py-1 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          変更
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="px-2 py-1 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
        >
          クリア
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <label className="font-bold text-slate-500 whitespace-nowrap">生年月日</label>
      <input
        type="date"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="min-w-36 px-2 py-1.5 border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-500"
      />
      <button
        type="button"
        onClick={handleSave}
        disabled={!draft}
        className="px-3 py-1.5 rounded-md bg-purple-700 text-white font-bold hover:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        保存
      </button>
      {birthDate && (
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="px-2 py-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
        >
          戻る
        </button>
      )}
    </div>
  );
}

function GenderControl() {
  const gender = useGenderStore((state) => state.gender);
  const setGender = useGenderStore((state) => state.setGender);
  const clearGender = useGenderStore((state) => state.clearGender);

  const options: { value: Gender; label: string }[] = [
    { value: 'male', label: '男性' },
    { value: 'female', label: '女性' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="font-bold text-slate-500 whitespace-nowrap">性別</span>
      <div className="inline-flex rounded-md border border-slate-200 overflow-hidden">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setGender(option.value)}
            className={`px-3 py-1.5 font-bold transition-colors ${
              gender === option.value
                ? 'bg-purple-700 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50'
            }`}
            aria-pressed={gender === option.value}
          >
            {option.label}
          </button>
        ))}
      </div>
      {gender && (
        <button
          type="button"
          onClick={clearGender}
          className="px-2 py-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
        >
          クリア
        </button>
      )}
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const setBirthDate = useBirthDateStore((state) => state.setBirthDate);
  const setGender = useGenderStore((state) => state.setGender);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(BIRTH_DATE_STORAGE_KEY);
    if (saved) {
      setBirthDate(saved);
    }

    const savedGender = window.localStorage.getItem(GENDER_STORAGE_KEY);
    if (isGender(savedGender)) {
      setGender(savedGender);
    }
  }, [setBirthDate, setGender]);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* ロゴ */}
        <Link href="/" className="flex items-center gap-2 group flex-shrink-0" onClick={() => setOpen(false)}>
          <span className="text-xl pt-0.5">🕉️</span>
          <span className="text-base sm:text-lg font-bold text-gray-800 font-serif tracking-wide group-hover:text-purple-700 transition-colors">
            九星気学・方位学鑑定
          </span>
        </Link>

        {/* PC ナビ */}
        <div className="hidden xl:flex items-center gap-6">
          <nav className="flex gap-6 text-[11px] font-bold text-gray-500 uppercase tracking-widest">
            {NAV_LINKS.map(l => (
              <Link key={l.href} href={l.href} className="hover:text-purple-600 transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
          <BirthDateControl />
          <GenderControl />
        </div>

        {/* ハンバーガーボタン（xl未満で表示） */}
        <button
          className="xl:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          onClick={() => setOpen(v => !v)}
          aria-label="メニュー"
          aria-expanded={open}
        >
          {open ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* モバイルメニュー */}
      {open && (
        <div className="xl:hidden border-t border-gray-100 bg-white shadow-lg">
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="space-y-3">
              <BirthDateControl onSaved={() => setOpen(false)} />
              <GenderControl />
            </div>
          </div>
          <nav className="flex flex-col py-2">
            {NAV_LINKS.map(l => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
