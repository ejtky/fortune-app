'use client';

import { create } from 'zustand';

export const BIRTH_DATE_STORAGE_KEY = 'kyusei_birthDate';

interface BirthDateState {
  birthDate: string;
  setBirthDate: (value: string) => void;
  clearBirthDate: () => void;
}

function saveBirthDate(value: string) {
  if (typeof window === 'undefined') return;

  if (value) {
    window.localStorage.setItem(BIRTH_DATE_STORAGE_KEY, value);
  } else {
    window.localStorage.removeItem(BIRTH_DATE_STORAGE_KEY);
  }
}

export const useBirthDateStore = create<BirthDateState>((set) => ({
  birthDate: '',
  setBirthDate: (value: string) => {
    set({ birthDate: value });
    saveBirthDate(value);
  },
  clearBirthDate: () => {
    set({ birthDate: '' });
    saveBirthDate('');
  },
}));
