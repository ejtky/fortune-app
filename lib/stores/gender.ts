'use client';

import { create } from 'zustand';
import type { Gender } from '@/types/fortune';

export const GENDER_STORAGE_KEY = 'kyusei_gender';

interface GenderState {
  gender: Gender | null;
  setGender: (value: Gender) => void;
  clearGender: () => void;
}

export function isGender(value: string | null): value is Gender {
  return value === 'male' || value === 'female';
}

function saveGender(value: Gender | null) {
  if (typeof window === 'undefined') return;

  if (value) {
    window.localStorage.setItem(GENDER_STORAGE_KEY, value);
  } else {
    window.localStorage.removeItem(GENDER_STORAGE_KEY);
  }
}

export const useGenderStore = create<GenderState>((set) => ({
  gender: null,
  setGender: (value: Gender) => {
    set({ gender: value });
    saveGender(value);
  },
  clearGender: () => {
    set({ gender: null });
    saveGender(null);
  },
}));
